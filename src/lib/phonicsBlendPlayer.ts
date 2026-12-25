import { decomposeWordToPhonemes, type PhonemeStep } from './phonicsGraphemeEngine';
import { playFastAudio, stopFastAudio } from './fastAudioPlayer';

let blendSeqToken = 0;
let sharedBlendAudio: HTMLAudioElement | null = null;
const mp3BlobCache = new Map<string, string>();
const mp3Inflight = new Map<string, Promise<string | null>>();

function getAudioEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!sharedBlendAudio) {
        sharedBlendAudio = new Audio();
        sharedBlendAudio.preload = 'auto';
    }
    return sharedBlendAudio;
}

async function fetchMp3Cached(url: string): Promise<string | null> {
    if (mp3BlobCache.has(url)) return mp3BlobCache.get(url) || null;
    const inflight = mp3Inflight.get(url);
    if (inflight) return inflight;
    const p = fetch(url)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => {
            if (!b || b.size < 80) return null;
            const obj = URL.createObjectURL(b);
            mp3BlobCache.set(url, obj);
            return obj;
        })
        .catch(() => null)
        .finally(() => mp3Inflight.delete(url));
    mp3Inflight.set(url, p);
    return p;
}

function playSingleMp3(url: string, seq: number, rate = 1): Promise<boolean> {
    return new Promise((resolve) => {
        if (seq !== blendSeqToken) return resolve(false);
        const audio = getAudioEl();
        if (!audio) return resolve(false);

        let settled = false;
        const finish = (ok: boolean) => {
            if (settled) return;
            settled = true;
            audio.onended = null;
            audio.onerror = null;
            resolve(ok);
        };

        audio.onended = () => finish(true);
        audio.onerror = () => finish(false);

        const cached = mp3BlobCache.get(url);
        if (!cached) void fetchMp3Cached(url);

        audio.src = cached || url;
        audio.playbackRate = rate;
        const pr = audio.play();
        if (pr && typeof pr.catch === 'function') {
            pr.catch(() => finish(false));
        }
        window.setTimeout(() => finish(true), 2400);
    });
}

function waitSeq(ms: number, seq: number): Promise<boolean> {
    return new Promise((resolve) => {
        window.setTimeout(() => resolve(seq === blendSeqToken), ms);
    });
}

function speakTts(text: string, accent: 'en-GB' | 'en-US', rate: number, seq: number): Promise<void> {
    return new Promise((resolve) => {
        if (seq !== blendSeqToken || typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return resolve();
        }
        try {
            window.speechSynthesis.cancel();
        } catch {}

        window.setTimeout(() => {
            if (seq !== blendSeqToken) return resolve();
            try {
                const u = new SpeechSynthesisUtterance(text);
                u.lang = accent;
                u.rate = rate;
                const voices = window.speechSynthesis.getVoices();
                const match =
                    voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()) && /natural|google|libby|sonia|aria|jenny/i.test(v.name)) ||
                    voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()));
                if (match) u.voice = match;
                let done = false;
                const fin = () => {
                    if (done) return;
                    done = true;
                    resolve();
                };
                u.onend = fin;
                u.onerror = fin;
                window.speechSynthesis.speak(u);
                window.setTimeout(fin, Math.max(2200, text.length * 100));
            } catch {
                resolve();
            }
        }, 45);
    });
}

export function stopAllPhonicsBlendAudio(): void {
    blendSeqToken++;
    try {
        if (sharedBlendAudio) {
            sharedBlendAudio.pause();
            sharedBlendAudio.currentTime = 0;
            sharedBlendAudio.onended = null;
            sharedBlendAudio.onerror = null;
        }
    } catch {}
    stopFastAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
            window.speechSynthesis.cancel();
        } catch {}
    }
}

export async function playSinglePhonemeClip(soundKey: string, folder: 'sounds' | 'blends' = 'sounds'): Promise<void> {
    stopAllPhonicsBlendAudio();
    const seq = ++blendSeqToken;
    await playSingleMp3(`/phonics-assets/${folder}/${encodeURIComponent(soundKey)}.mp3`, seq, 1);
}

export interface BlendPlaybackOptions {
    blendMode: boolean;
    accent: 'en-GB' | 'en-US';
    slowMode: boolean;
    phonemes?: PhonemeStep[];
    onStep?: (stepIndex: number) => void;
    onWhole?: () => void;
    onDone?: () => void;
}

/**
 * Plays an English word using step-by-step British Phonics phoneme blending
 * (`/k/ -> /æ/ -> /t/ -> cat!`) when Blend Mode is active, or direct speech/word MP3.
 */
export async function playInteractiveSpeechOrBlend(
    rawText: string,
    options: BlendPlaybackOptions
): Promise<void> {
    const clean = rawText.trim();
    if (!clean) return;

    stopAllPhonicsBlendAudio();
    const seq = ++blendSeqToken;
    const rate = options.slowMode ? 0.72 : 0.94;
    const isSingleWord = /^[A-Za-z][A-Za-z'-]{1,20}$/.test(clean);
    const wordSlug = clean.toLowerCase().replace(/[^a-z]/g, '');

    const phonemes = options.phonemes && options.phonemes.length > 0
        ? options.phonemes
        : isSingleWord
          ? decomposeWordToPhonemes(clean)
          : [];

    if (options.blendMode && isSingleWord && phonemes.length >= 2 && phonemes.length <= 7) {
        for (let i = 0; i < phonemes.length; i++) {
            if (seq !== blendSeqToken) return;
            options.onStep?.(i);
            const p = phonemes[i];
            const ok = await playSingleMp3(
                `/phonics-assets/${p.folder}/${encodeURIComponent(p.soundKey)}.mp3`,
                seq,
                options.slowMode ? 0.88 : 1.0
            );
            if (!ok && seq === blendSeqToken) {
                await speakTts(p.grapheme.replace('_e', ''), options.accent, 0.85, seq);
            }
            if (seq !== blendSeqToken) return;
            await waitSeq(options.slowMode ? 170 : 105, seq);
        }
        if (seq !== blendSeqToken) return;
        options.onWhole?.();
        await waitSeq(130, seq);
    } else {
        options.onWhole?.();
    }

    if (seq !== blendSeqToken) return;

    if (isSingleWord && wordSlug) {
        if (options.accent === 'en-GB' && !options.slowMode) {
            const localOk = await playSingleMp3(`/phonics-assets/words/${encodeURIComponent(wordSlug)}.mp3`, seq, 1);
            if (localOk) {
                if (seq === blendSeqToken) options.onDone?.();
                return;
            }
            await new Promise<void>((res) => {
                playFastAudio({
                    text: clean,
                    lang: 'en-GB',
                    rate,
                    onEnd: () => res(),
                });
                window.setTimeout(res, 1800);
            });
            if (seq === blendSeqToken) options.onDone?.();
            return;
        }
    }

    await speakTts(clean, options.accent, rate, seq);
    if (seq === blendSeqToken) options.onDone?.();
}
