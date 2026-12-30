import argparse
import concurrent.futures
import difflib
import json
import os
import re
import subprocess
import time

import whisper
from faster_whisper import WhisperModel

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

LESSONS_DIR = r"f:\Arena api\english app iltes iste\learncare-source\public\data\american-pronunciation\lessons"
STAGE_DIR = r"E:\Pronunciation\git-media-stage"
CACHE_PATH = r"f:\Arena api\english app iltes iste\learncare-source\scripts\american-sync-whisper-cache.json"


def norm_word(s: str) -> str:
    return re.sub(r"[^a-z0-9']+", "", s.lower()).strip("'")


def phonetic_norm(s: str) -> str:
    w = norm_word(s)
    w = w.replace("th", "D").replace("dh", "D").replace("ph", "f")
    w = re.sub(r"^[vz](?=[aeiou])", "D", w)
    w = re.sub(r"^(d|t)(?=[aeiou])", "D", w)
    return w


def sim_word(target: str, spoken: str) -> float:
    a, b = norm_word(target), norm_word(spoken)
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    pa, pb = phonetic_norm(a), phonetic_norm(b)
    r1 = difflib.SequenceMatcher(None, a, b).ratio()
    r2 = difflib.SequenceMatcher(None, pa, pb).ratio()
    rhyme = 0.25 if len(a) >= 2 and len(b) >= 2 and a[-2:] == b[-2:] else 0.0
    return min(1.0, max(r1, r2 * 0.92 + rhyme * 0.4))


def detect_speech_ffmpeg(mp3_path: str, noise_db: int = -35, min_sil: float = 0.30):
    p = subprocess.run(
        ["ffmpeg", "-i", mp3_path, "-af", f"silencedetect=noise={noise_db}dB:d={min_sil}", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", p.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", p.stderr)]
    dur_m = re.search(r"Duration:\s*(\d+):(\d+):([0-9.]+)", p.stderr)
    total_dur = (
        int(dur_m.group(1)) * 3600 + int(dur_m.group(2)) * 60 + float(dur_m.group(3))
        if dur_m
        else 0.0
    )
    silences = []
    si, ei = 0, 0
    if ends and (not starts or ends[0] < starts[0]):
        silences.append((0.0, ends[0]))
        ei = 1
    while si < len(starts):
        s = starts[si]
        e = ends[ei] if ei < len(ends) else total_dur
        silences.append((s, e))
        si += 1
        ei += 1
    speech = []
    prev = 0.0
    for s, e in silences:
        if s - prev >= 0.08:
            speech.append((round(prev, 2), round(s, 2)))
        prev = e
    if total_dur - prev >= 0.08:
        speech.append((round(prev, 2), round(total_dur, 2)))
    return speech, round(total_dur, 2)


def build_candidate_target_lists(lesson: dict):
    """
    Returns candidate ordered sequences:
    - full (pairs+words + sentences, or words + sentences)
    - sentences_only (when title/audio only reads practiceSentences, e.g. Sentence lessons whose PDF also listed short words)
    - words_only (when PDF had a caption parsed as a 1-item sentence)
    """
    words_list = lesson.get("practiceWords", []) or []
    word_idx_map = {}
    for idx, w in enumerate(words_list):
        word_idx_map.setdefault(w.lower(), []).append(idx)

    word_targets = []
    used_word_indices = set()
    pairs = lesson.get("minimalPairs", []) or []
    if pairs:
        for p_idx, pair in enumerate(pairs):
            for side in ("left", "right"):
                txt = (pair.get(side) or "").strip()
                if not txt:
                    continue
                keys = [f"pair-{p_idx}-{side}"]
                for wi in word_idx_map.get(txt.lower(), []):
                    keys.append(f"word-{wi}")
                    used_word_indices.add(wi)
                word_targets.append({"text": txt, "keys": keys, "tab": "practice"})
        for w_idx, w in enumerate(words_list):
            if w_idx not in used_word_indices and w.strip():
                word_targets.append({"text": w.strip(), "keys": [f"word-{w_idx}"], "tab": "practice"})
    else:
        for w_idx, w in enumerate(words_list):
            if w.strip():
                word_targets.append({"text": w.strip(), "keys": [f"word-{w_idx}"], "tab": "practice"})

    sent_targets = []
    for s_idx, s in enumerate(lesson.get("practiceSentences", []) or []):
        if s.strip():
            sent_targets.append({"text": s.strip(), "keys": [f"sent-{s_idx}"], "tab": "sentences"})

    candidates = []
    if word_targets and sent_targets:
        # Prefer sentences_only if title is clearly Sentences and sentences >= 4
        if "sentence" in (lesson.get("title") or "").lower() and len(sent_targets) >= 3:
            candidates.append(("sentences_only", sent_targets))
            candidates.append(("full", word_targets + sent_targets))
        else:
            candidates.append(("full", word_targets + sent_targets))
            if len(sent_targets) <= 2:
                candidates.append(("words_only", word_targets))
            if len(sent_targets) >= 3:
                candidates.append(("sentences_only", sent_targets))
    elif word_targets:
        candidates.append(("words_only", word_targets))
    elif sent_targets:
        candidates.append(("sentences_only", sent_targets))
    return candidates


def align_targets_with_whisper_and_vad(targets, w_words, speech_intervals, total_dur):
    n_t = len(targets)
    if n_t == 0:
        return [], 0.0

    # Pure FFmpeg exact 1:1 check
    if len(speech_intervals) == n_t + 1 and len(speech_intervals) >= 3:
        first_dur = speech_intervals[0][1] - speech_intervals[0][0]
        rest_avg = sum(b - a for a, b in speech_intervals[1:]) / max(1, len(speech_intervals) - 1)
        if first_dur > rest_avg * 1.35:
            out = [
                {"t": round(speech_intervals[i + 1][0], 2), "e": round(speech_intervals[i + 1][1], 2), "keys": tgt["keys"], "tab": tgt["tab"]}
                for i, tgt in enumerate(targets)
            ]
            return out, float(n_t)

    if not w_words:
        if len(speech_intervals) > 1:
            start_t = speech_intervals[1][0] if len(speech_intervals) > n_t else speech_intervals[0][0]
            end_t = speech_intervals[-1][1]
        else:
            start_t, end_t = 2.0, max(5.0, total_dur)
        span = max(1.0, end_t - start_t)
        return [
            {
                "t": round(start_t + (i / n_t) * span, 2),
                "e": round(start_t + ((i + 0.85) / n_t) * span, 2),
                "keys": tgt["keys"],
                "tab": tgt["tab"],
            }
            for i, tgt in enumerate(targets)
        ], 0.0

    tgt_tokens = []
    for tgt in targets:
        toks = [norm_word(x) for x in tgt["text"].split() if norm_word(x)]
        tgt_tokens.append(toks if toks else [norm_word(tgt["text"])])

    # Skip spoken intro (e.g. "Voiced TH, beginning of sentences.")
    intro_skip = 0
    for wi, ww in enumerate(w_words[:25]):
        if ww["s"] > 22.0:
            break
        score0 = max((sim_word(t, ww["w"]) for t in tgt_tokens[0][:3]), default=0.0)
        # If target 0 is multi-word sentence, check stronger 2-token sequence hit
        if len(tgt_tokens[0]) >= 2:
            span_w = [w_words[k]["w"] for k in range(wi, min(len(w_words), wi + len(tgt_tokens[0]) + 1))]
            hits = sum(1 for t in tgt_tokens[0][:4] if any(sim_word(t, sw) >= 0.78 for sw in span_w))
            if hits >= min(2, len(tgt_tokens[0])):
                intro_skip = wi
                break
        elif score0 >= 0.75:
            intro_skip = wi
            break
    if intro_skip == 0 and speech_intervals and (speech_intervals[0][1] - speech_intervals[0][0]) >= 2.0:
        intro_end = speech_intervals[0][1]
        for wi, ww in enumerate(w_words[:18]):
            if ww["s"] > intro_end + 0.1:
                intro_skip = wi
                break

    stream = w_words[intro_skip:] if intro_skip < len(w_words) else w_words
    m_w = len(stream)

    NEG_INF = -1e9
    SKIP_W = -0.02
    SKIP_T = -0.18
    dp = [[NEG_INF] * (m_w + 1) for _ in range(n_t + 1)]
    back = [[0] * (m_w + 1) for _ in range(n_t + 1)]
    for j in range(m_w + 1):
        dp[0][j] = j * SKIP_W
        back[0][j] = 1
    for i in range(1, n_t + 1):
        dp[i][0] = dp[i - 1][0] + SKIP_T
        back[i][0] = 2

    for i in range(1, n_t + 1):
        toks = tgt_tokens[i - 1]
        head_tok = toks[0]
        is_multi = len(toks) > 1
        for j in range(1, m_w + 1):
            best = dp[i][j - 1] + SKIP_W
            b = 1
            v2 = dp[i - 1][j] + SKIP_T
            if v2 > best:
                best = v2
                b = 2
            w_tok = stream[j - 1]["w"]
            sc = sim_word(head_tok, w_tok)
            if is_multi:
                # Require start token (or 2nd token) to actually anchor near stream[j-1] so sentences don't leak into prior sentence
                second_sc = sim_word(toks[1], w_tok) if len(toks) > 1 else 0.0
                anchor_ok = sc >= 0.72 or second_sc >= 0.80
                if anchor_ok:
                    end_j = min(m_w, j - 1 + len(toks) + 1)
                    span_words = [stream[k]["w"] for k in range(j - 1, end_j)]
                    hits = sum(1.0 for t in toks[:6] if any(sim_word(t, sw) >= 0.72 for sw in span_words))
                    multi_sc = hits / max(1, min(6, len(toks)))
                    sc = max(sc * 0.45, multi_sc)
                else:
                    sc = 0.0
            if sc >= 0.50:
                v3 = dp[i - 1][j - 1] + sc
                if v3 > best:
                    best = v3
                    b = 3
            dp[i][j] = best
            back[i][j] = b

    matched = [None] * n_t
    i, j = n_t, m_w
    while i > 0 and j > 0:
        b = back[i][j]
        if b == 3:
            matched[i - 1] = j - 1
            i -= 1
            j -= 1
        elif b == 2:
            i -= 1
        else:
            j -= 1

    match_count = sum(1 for x in matched if x is not None)
    coverage_score = match_count / max(1, n_t) + 0.01 * match_count

    def snap_to_vad(t_start: float, t_end: float):
        for va, vb in speech_intervals:
            if va - 0.30 <= t_start <= vb + 0.30:
                return (va, max(vb, t_end))
        return (t_start, max(t_start + 0.45, t_end))

    raw_times = [None] * n_t
    for idx in range(n_t):
        mj = matched[idx]
        if mj is None:
            continue
        toks = tgt_tokens[idx]
        s_t = stream[mj]["s"]
        e_t = stream[mj]["e"]
        if len(toks) > 1:
            next_mj = next((matched[k] for k in range(idx + 1, n_t) if matched[k] is not None), m_w)
            limit_j = min(next_mj, mj + len(toks))
            if limit_j - 1 > mj:
                e_t = max(e_t, stream[limit_j - 1]["e"])
        va, vb = snap_to_vad(s_t, e_t)
        # Do not let snapped VAD interval overlap previous matched sentence/word end
        prev_idx = next((k for k in range(idx - 1, -1, -1) if raw_times[k] is not None), None)
        if prev_idx is not None and va < raw_times[prev_idx][1] - 0.15:
            va = s_t
            vb = max(e_t, s_t + 0.45)
        raw_times[idx] = (va, max(e_t, vb))

    first_valid_start = speech_intervals[1][0] if len(speech_intervals) > 1 else (stream[0]["s"] if stream else 1.5)
    last_valid_end = speech_intervals[-1][1] if speech_intervals else max(5.0, total_dur - 0.5)

    idx = 0
    while idx < n_t:
        if raw_times[idx] is not None:
            idx += 1
            continue
        run_start = idx
        while idx < n_t and raw_times[idx] is None:
            idx += 1
        run_end = idx
        prev_end = raw_times[run_start - 1][1] + 0.25 if run_start > 0 else first_valid_start
        next_start = raw_times[run_end][0] - 0.25 if run_end < n_t else last_valid_end
        if next_start <= prev_end:
            next_start = prev_end + (run_end - run_start) * 0.8
        count = run_end - run_start
        inner_vad = [iv for iv in speech_intervals if iv[0] >= prev_end - 0.35 and iv[1] <= next_start + 0.35]
        if len(inner_vad) == count:
            for k in range(count):
                raw_times[run_start + k] = inner_vad[k]
        else:
            step = (next_start - prev_end) / count
            for k in range(count):
                st = prev_end + k * step
                en = st + max(0.35, step * 0.72)
                raw_times[run_start + k] = (round(st, 2), round(en, 2))

    # Ensure strict monotonicity with zero overlap between adjacent entries
    out = []
    last_t = 0.0
    for idx, tgt in enumerate(targets):
        s, e = raw_times[idx]
        if s < last_t:
            s = round(last_t + 0.04, 2)
        if e <= s:
            e = round(s + 0.40, 2)
        if out and out[-1]["e"] >= s:
            out[-1]["e"] = round(max(out[-1]["t"] + 0.15, s - 0.03), 2)
        last_t = s
        out.append({"t": round(s, 2), "e": round(e, 2), "keys": tgt["keys"], "tab": tgt["tab"]})
    return out, coverage_score


def best_lesson_sync(lesson, w_words, sp, dur):
    cands = build_candidate_target_lists(lesson)
    if not cands:
        return []
    best_sync = None
    best_score = -1.0
    for name, tgts in cands:
        sync_items, score = align_targets_with_whisper_and_vad(tgts, w_words, sp, dur)
        # Prefer dropping unspoken 1-item PDF captions when words_only achieved near-total coverage
        if name == "words_only" and score >= 0.85:
            score += 0.08
        if name == "sentences_only" and "sentence" in (lesson.get("title") or "").lower():
            score += 0.15
        if score > best_score:
            best_score = score
            best_sync = sync_items
    return best_sync or []


def transcribe_one_worker(task):
    key, mp3_path, n_t = task
    sp, dur = detect_speech_ffmpeg(mp3_path)
    need_whisper = True
    if len(sp) == n_t + 1 and len(sp) >= 3:
        first_dur = sp[0][1] - sp[0][0]
        rest_avg = sum(b - a for a, b in sp[1:]) / max(1, len(sp) - 1)
        if first_dur > rest_avg * 1.35:
            need_whisper = False
    return key, sp, dur, need_whisper


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--modules", default="", help="Comma-separated module IDs e.g. m001,m002")
    parser.add_argument("--all", action="store_true", help="Process all modules")
    parser.add_argument("--vad-only", action="store_true", help="Fast acoustic FFmpeg VAD pass without running Whisper")
    args = parser.parse_args()

    cache = {}
    if os.path.exists(CACHE_PATH):
        with open(CACHE_PATH, encoding="utf-8") as f:
            cache = json.load(f)

    files = sorted(f for f in os.listdir(LESSONS_DIR) if f.endswith(".json"))
    if args.modules:
        allow = set(x.strip() for x in args.modules.split(",") if x.strip())
        files = [f for f in files if f[:-5] in allow]

    t_start = time.time()

    # Step 1: Collect MP3 tasks not yet in cache
    vad_tasks = []
    module_datas = {}
    for fn in files:
        fpath = os.path.join(LESSONS_DIR, fn)
        with open(fpath, encoding="utf-8") as f:
            data = json.load(f)
        module_datas[fn] = data
        for l in data.get("lessons", []):
            key = l.get("audioR2Key")
            if not key:
                continue
            mp3_path = os.path.join(STAGE_DIR, key)
            if not os.path.exists(mp3_path):
                continue
            cands = build_candidate_target_lists(l)
            if not cands:
                continue
            if key not in cache or cache[key].get("words") is None or (not args.vad_only and cache[key].get("vadOnly")):
                vad_tasks.append((key, mp3_path, len(cands[0][1])))

    # Run FFmpeg VAD in parallel across 6 threads (~25s for 364 MP3s!)
    whisper_todo = []
    if vad_tasks:
        print(f"Running parallel FFmpeg VAD on {len(vad_tasks)} uncached MP3s...", flush=True)
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
            for key, sp, dur, need_w in ex.map(transcribe_one_worker, vad_tasks):
                mp3_path = os.path.join(STAGE_DIR, key)
                if not need_w:
                    cache[key] = {"vad": sp, "dur": dur, "words": [], "vadOnly": False}
                elif args.vad_only:
                    cache[key] = {"vad": sp, "dur": dur, "words": [], "vadOnly": True}
                else:
                    cache[key] = {"vad": sp, "dur": dur, "words": None, "vadOnly": False}
                    whisper_todo.append((key, mp3_path))
        print(f"FFmpeg done ({time.time()-t_start:.1f}s) | exact_vad={len(vad_tasks)-len(whisper_todo)} | need_whisper={len(whisper_todo)}", flush=True)

    # Step 2: Run faster-whisper base.en INT8 sequentially/checkpointed on whisper_todo
    if whisper_todo:
        print(f"Loading faster-whisper base.en INT8 for {len(whisper_todo)} MP3s...", flush=True)
        model = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4)
        for idx, (key, mp3_path) in enumerate(whisper_todo, 1):
            audio = whisper.load_audio(mp3_path)
            segs, _ = model.transcribe(
                audio,
                word_timestamps=True,
                vad_filter=True,
                condition_on_previous_text=False,
                beam_size=1,
            )
            w_words = [
                {"s": round(float(w.start), 2), "e": round(float(w.end), 2), "w": w.word.strip()}
                for s in segs
                for w in (s.words or [])
                if w.word.strip()
            ]
            cache[key]["words"] = w_words
            if idx % 10 == 0 or idx == len(whisper_todo):
                with open(CACHE_PATH, "w", encoding="utf-8") as cf:
                    json.dump(cache, cf)
                print(f"  Whisper {idx}/{len(whisper_todo)} done ({time.time()-t_start:.1f}s elapsed)", flush=True)

    # Step 3: Write best audioSync into all lesson JSONs
    updated_modules = 0
    total_synced_lessons = 0
    for fn, data in module_datas.items():
        changed = False
        for l in data.get("lessons", []):
            key = l.get("audioR2Key")
            if not key or key not in cache or cache[key].get("words") is None:
                continue
            entry = cache[key]
            sync_items = best_lesson_sync(l, entry["words"], entry["vad"], entry["dur"])
            if sync_items:
                l["audioSync"] = sync_items
                changed = True
                total_synced_lessons += 1
        if changed:
            with open(os.path.join(LESSONS_DIR, fn), "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            updated_modules += 1

    with open(CACHE_PATH, "w", encoding="utf-8") as cf:
        json.dump(cache, cf)
    print(f"ALL DONE in {time.time()-t_start:.1f}s | updated_modules={updated_modules} | synced_lessons={total_synced_lessons}")


if __name__ == "__main__":
    main()
