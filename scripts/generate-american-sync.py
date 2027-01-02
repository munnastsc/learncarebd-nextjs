import argparse
import concurrent.futures
import difflib
import json
import os
import re
import subprocess
import time

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

LESSONS_DIR = r"f:\Arena api\english app iltes iste\learncare-source\public\data\american-pronunciation\lessons"
STAGE_DIR = r"E:\Pronunciation\git-media-stage"
CACHE_PATH = r"f:\Arena api\english app iltes iste\learncare-source\scripts\american-sync-whisper-cache.json"

_WORKER_MODEL = None


def norm_word(s: str) -> str:
    return re.sub(r"[^a-z0-9']+", "", s.lower()).strip("'")


def phonetic_norm(s: str) -> str:
    w = norm_word(s)
    w = w.replace("th", "D").replace("dh", "D").replace("ph", "f")
    w = re.sub(r"^[vz](?=[aeiou])", "D", w)
    w = re.sub(r"^[tdsz](?=[aeiou])", "D", w)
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

    # Pure acoustic 1:1 check when intro is clearly 1 chunk before N drill chunks
    if len(speech_intervals) == n_t + 1 and len(speech_intervals) >= 3:
        first_dur = speech_intervals[0][1] - speech_intervals[0][0]
        rest_avg = sum(b - a for a, b in speech_intervals[1:]) / max(1, len(speech_intervals) - 1)
        if first_dur > rest_avg * 1.30:
            out = [
                {
                    "t": round(speech_intervals[i + 1][0], 2),
                    "e": round(speech_intervals[i + 1][1], 2),
                    "keys": tgt["keys"],
                    "tab": tgt["tab"],
                }
                for i, tgt in enumerate(targets)
            ]
            return out, float(n_t)

    tgt_tokens = []
    for tgt in targets:
        toks = [norm_word(x) for x in tgt["text"].split() if norm_word(x)]
        tgt_tokens.append(toks if toks else [norm_word(tgt["text"])])

    # Find spoken intro boundary using Whisper
    intro_skip = 0
    if w_words:
        for wi, ww in enumerate(w_words[:30]):
            if ww["s"] > 28.0:
                break
            if len(tgt_tokens[0]) >= 2:
                span_w = [w_words[k]["w"] for k in range(wi, min(len(w_words), wi + len(tgt_tokens[0]) + 2))]
                hits = sum(1 for t in tgt_tokens[0][:5] if any(sim_word(t, sw) >= 0.72 for sw in span_w))
                if hits >= min(2, len(tgt_tokens[0])):
                    intro_skip = wi
                    break
            else:
                # Look for first target OR second target shortly after to avoid false match inside intro title
                sc0 = sim_word(tgt_tokens[0][0], ww["w"])
                if sc0 >= 0.78:
                    # Confirm we are not inside the first intro burst unless it's isolated
                    if wi >= 2 or len(w_words) <= n_t + 2:
                        intro_skip = wi
                        break
        if intro_skip == 0 and speech_intervals and (speech_intervals[0][1] - speech_intervals[0][0]) >= 1.8:
            intro_end = speech_intervals[0][1]
            for wi, ww in enumerate(w_words[:22]):
                if ww["s"] > intro_end + 0.15:
                    intro_skip = wi
                    break

    stream = w_words[intro_skip:] if (w_words and intro_skip < len(w_words)) else (w_words or [])
    m_w = len(stream)

    # Check if VAD chunks after intro match n_t almost exactly (handles whispered/misheard isolated words like 'thee', 'thy')
    intro_end_t = stream[0]["s"] - 0.15 if stream else (speech_intervals[0][1] + 0.05 if len(speech_intervals) > n_t else 0.0)
    post_intro_vad = [iv for iv in speech_intervals if iv[1] > intro_end_t]
    if len(post_intro_vad) == n_t and n_t >= 3:
        # Check average duration isn't huge coaching block
        durs = [b - a for a, b in post_intro_vad]
        avg_d = sum(durs) / len(durs)
        is_single_word_lesson = all(len(t) <= 2 for t in tgt_tokens)
        if not is_single_word_lesson or avg_d <= 2.4:
            out = [
                {
                    "t": round(post_intro_vad[i][0], 2),
                    "e": round(post_intro_vad[i][1], 2),
                    "keys": tgt["keys"],
                    "tab": tgt["tab"],
                }
                for i, tgt in enumerate(targets)
            ]
            return out, float(n_t) * 0.98

    if m_w == 0:
        # Fallback cleanly over VAD intervals if available
        if len(post_intro_vad) >= n_t:
            step_f = len(post_intro_vad) / n_t
            return [
                {
                    "t": round(post_intro_vad[int(i * step_f)][0], 2),
                    "e": round(post_intro_vad[int(i * step_f)][1], 2),
                    "keys": tgt["keys"],
                    "tab": tgt["tab"],
                }
                for i, tgt in enumerate(targets)
            ], 0.5
        start_t = post_intro_vad[0][0] if post_intro_vad else 2.0
        end_t = post_intro_vad[-1][1] if post_intro_vad else max(5.0, total_dur)
        span = max(1.0, end_t - start_t)
        return [
            {
                "t": round(start_t + (i / n_t) * span, 2),
                "e": round(start_t + ((i + 0.8) / n_t) * span, 2),
                "keys": tgt["keys"],
                "tab": tgt["tab"],
            }
            for i, tgt in enumerate(targets)
        ], 0.0

    # Dynamic Programming alignment across Whisper word stream
    NEG_INF = -1e9
    SKIP_W = -0.015
    SKIP_T = -0.22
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
                second_sc = sim_word(toks[1], w_tok) if len(toks) > 1 else 0.0
                anchor_ok = sc >= 0.70 or second_sc >= 0.78
                if anchor_ok:
                    end_j = min(m_w, j - 1 + len(toks) + 2)
                    span_words = [stream[k]["w"] for k in range(j - 1, end_j)]
                    hits = sum(1.0 for t in toks[:6] if any(sim_word(t, sw) >= 0.72 for sw in span_words))
                    multi_sc = hits / max(1, min(6, len(toks)))
                    sc = max(sc * 0.45, multi_sc)
                else:
                    sc = 0.0
            if sc >= 0.52:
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

    def snap_to_vad(t_start: float, t_end: float, is_single_word: bool):
        for va, vb in speech_intervals:
            if va - 0.35 <= t_start <= vb + 0.35:
                # Only snap full VAD chunk if it's not a long multi-sentence coaching monologue
                if is_single_word and (vb - va) > 3.2:
                    return (t_start, max(t_start + 0.5, t_end))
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
            limit_j = min(next_mj, mj + len(toks) + 1)
            if limit_j - 1 > mj:
                # Cap span so runaway coaching words right after target aren't swallowed
                e_t = max(e_t, min(stream[limit_j - 1]["e"], s_t + max(3.5, len(toks) * 0.7)))
        va, vb = snap_to_vad(s_t, e_t, len(toks) <= 2)
        prev_idx = next((k for k in range(idx - 1, -1, -1) if raw_times[k] is not None), None)
        if prev_idx is not None and va < raw_times[prev_idx][1] - 0.12:
            va = s_t
            vb = max(e_t, s_t + 0.45)
        raw_times[idx] = (va, max(e_t, vb))

    first_valid_start = speech_intervals[1][0] if len(speech_intervals) > 1 else (stream[0]["s"] if stream else 1.5)
    last_valid_end = speech_intervals[-1][1] if speech_intervals else max(5.0, total_dur - 0.5)

    # Interpolate any missed words cleanly onto unclaimed intermediate VAD bursts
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
        elif len(inner_vad) > count:
            step_f = len(inner_vad) / count
            for k in range(count):
                iv = inner_vad[min(len(inner_vad) - 1, int(k * step_f))]
                raw_times[run_start + k] = iv
        else:
            step = (next_start - prev_end) / count
            for k in range(count):
                st = prev_end + k * step
                en = st + max(0.35, min(1.5, step * 0.72))
                raw_times[run_start + k] = (round(st, 2), round(en, 2))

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


def build_live_captions(w_words, sync_items, lesson):
    """Builds clean video-style subtitle captions from Whisper word stream + audioSync cues."""
    if not w_words:
        return []

    first_target_t = sync_items[0]["t"] if sync_items else 9999.0

    # Group Whisper words into natural spoken subtitle phrases split by > 0.65s gaps or > 11 words
    chunks = []
    cur = []
    for w in w_words:
        if not cur:
            cur = [w]
            continue
        gap = w["s"] - cur[-1]["e"]
        if gap > 0.65 or len(cur) >= 11:
            chunks.append(cur)
            cur = [w]
        else:
            cur.append(w)
    if cur:
        chunks.append(cur)

    # Map keys to display text for clean subtitle rendering on target cues
    key_text_map = {}
    for p_idx, p in enumerate(lesson.get("minimalPairs", []) or []):
        key_text_map[f"pair-{p_idx}-left"] = p.get("left", "")
        key_text_map[f"pair-{p_idx}-right"] = p.get("right", "")
    for w_idx, w in enumerate(lesson.get("practiceWords", []) or []):
        key_text_map[f"word-{w_idx}"] = w
    for s_idx, s in enumerate(lesson.get("practiceSentences", []) or []):
        key_text_map[f"sent-{s_idx}"] = s

    captions = []
    for ch in chunks:
        cs, ce = round(ch[0]["s"], 2), round(ch[-1]["e"], 2)
        raw_txt = " ".join(x["w"] for x in ch).strip()
        raw_txt = re.sub(r"\s+", " ", raw_txt)
        if not raw_txt:
            continue

        # Check overlap with any sync_item
        matched_sync = None
        best_ov = 0.0
        for si in sync_items:
            ov = min(ce, si["e"]) - max(cs, si["t"])
            if ov > best_ov and ov > 0.08:
                best_ov = ov
                matched_sync = si

        if matched_sync:
            clean_label = next((key_text_map.get(k) for k in matched_sync["keys"] if key_text_map.get(k)), raw_txt)
            # Only treat as pure 'target' if caption is close in length to target (otherwise it also holds coach talk!)
            if len(raw_txt.split()) <= len(clean_label.split()) + 3:
                captions.append({
                    "t": cs,
                    "e": ce,
                    "text": clean_label,
                    "kind": "target",
                    "keys": matched_sync["keys"],
                })
            else:
                captions.append({
                    "t": cs,
                    "e": ce,
                    "text": raw_txt,
                    "kind": "coach",
                    "keys": matched_sync["keys"],
                })
        elif ce <= first_target_t + 0.1:
            captions.append({"t": cs, "e": ce, "text": raw_txt, "kind": "intro"})
        else:
            captions.append({"t": cs, "e": ce, "text": raw_txt, "kind": "coach"})

    return captions


def best_lesson_sync(lesson, w_words, sp, dur):
    cands = build_candidate_target_lists(lesson)
    if not cands:
        return [], []
    best_sync = None
    best_score = -1.0
    for name, tgts in cands:
        sync_items, score = align_targets_with_whisper_and_vad(tgts, w_words, sp, dur)
        if name == "words_only" and score >= 0.85:
            score += 0.08
        if name == "sentences_only" and "sentence" in (lesson.get("title") or "").lower():
            score += 0.15
        if score > best_score:
            best_score = score
            best_sync = sync_items
    sync_out = best_sync or []
    captions_out = build_live_captions(w_words, sync_out, lesson)
    return sync_out, captions_out


def init_whisper_worker(model_name: str):
    global _WORKER_MODEL
    from faster_whisper import WhisperModel
    _WORKER_MODEL = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=2)


def whisper_transcribe_worker(task):
    key, mp3_path, existing_vad, existing_dur = task
    global _WORKER_MODEL
    import whisper

    sp, dur = (existing_vad, existing_dur) if existing_vad else detect_speech_ffmpeg(mp3_path)
    audio = whisper.load_audio(mp3_path)
    segs, _ = _WORKER_MODEL.transcribe(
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
    return key, sp, dur, w_words


def vad_only_worker(task):
    key, mp3_path = task
    sp, dur = detect_speech_ffmpeg(mp3_path)
    return key, sp, dur


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--modules", default="", help="Comma-separated module IDs e.g. m001,m002")
    parser.add_argument("--all", action="store_true", help="Process all modules")
    parser.add_argument("--model", default="tiny.en", help="Whisper model (tiny.en or base.en)")
    parser.add_argument("--workers", type=int, default=3, help="Parallel worker processes for Whisper")
    parser.add_argument("--force-whisper", action="store_true", help="Re-run Whisper even on vadOnly cache entries")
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
    module_datas = {}
    vad_todo = []
    whisper_todo = []
    seen_keys = set()

    for fn in files:
        fpath = os.path.join(LESSONS_DIR, fn)
        with open(fpath, encoding="utf-8") as f:
            data = json.load(f)
        module_datas[fn] = data
        for l in data.get("lessons", []):
            key = l.get("audioR2Key")
            if not key or key in seen_keys:
                continue
            seen_keys.add(key)
            mp3_path = os.path.join(STAGE_DIR, key)
            if not os.path.exists(mp3_path):
                continue
            c = cache.get(key)
            has_words = bool(c and c.get("words"))
            if not c or not c.get("vad"):
                vad_todo.append((key, mp3_path))
                whisper_todo.append((key, mp3_path, None, 0.0))
            elif not has_words and (args.force_whisper or c.get("vadOnly")):
                whisper_todo.append((key, mp3_path, c.get("vad"), c.get("dur", 0.0)))

    print(f"Total audio keys={len(seen_keys)} | need_vad={len(vad_todo)} | need_whisper={len(whisper_todo)} (model={args.model}, workers={args.workers})", flush=True)

    if whisper_todo:
        with concurrent.futures.ProcessPoolExecutor(
            max_workers=args.workers,
            initializer=init_whisper_worker,
            initargs=(args.model,),
        ) as ex:
            done_cnt = 0
            for key, sp, dur, w_words in ex.map(whisper_transcribe_worker, whisper_todo):
                cache[key] = {"vad": sp, "dur": dur, "words": w_words, "vadOnly": False}
                done_cnt += 1
                if done_cnt % 15 == 0 or done_cnt == len(whisper_todo):
                    with open(CACHE_PATH, "w", encoding="utf-8") as cf:
                        json.dump(cache, cf)
                    print(f"  Whisper {done_cnt}/{len(whisper_todo)} done ({time.time()-t_start:.1f}s)", flush=True)

    updated_modules = 0
    total_synced_lessons = 0
    total_captioned = 0
    for fn, data in module_datas.items():
        changed = False
        for l in data.get("lessons", []):
            key = l.get("audioR2Key")
            if not key or key not in cache:
                continue
            entry = cache[key]
            sync_items, captions_items = best_lesson_sync(l, entry.get("words") or [], entry.get("vad") or [], entry.get("dur") or 0.0)
            if sync_items:
                l["audioSync"] = sync_items
                l["audioCaptions"] = captions_items
                changed = True
                total_synced_lessons += 1
                if captions_items:
                    total_captioned += 1
        if changed:
            with open(os.path.join(LESSONS_DIR, fn), "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            updated_modules += 1

    with open(CACHE_PATH, "w", encoding="utf-8") as cf:
        json.dump(cache, cf)
    print(f"ALL DONE in {time.time()-t_start:.1f}s | modules={updated_modules} | synced={total_synced_lessons} | captioned={total_captioned}", flush=True)


if __name__ == "__main__":
    main()
