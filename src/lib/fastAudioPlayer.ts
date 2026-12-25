// Fast Dictionary & Vocabulary Audio Engine (Edge-CDN first + Blob Cache + Persistent Unlocked Audio Element)

export const OXFORD_CDN_BASE = 'https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/';
export const OXFORD_PAGES_BASE = 'https://munnastsc.github.io/oxford-3000-dictionary/audio/';
export const GSTATIC_OXFORD_BASE = 'https://ssl.gstatic.com/dictionary/static/sounds/oxford/';

const MAX_BLOB_CACHE = 150;
const blobCache = new Map<string, string>();
const inFlightPrefetch = new Map<string, Promise<string | null>>();

let sharedPlayer: HTMLAudioElement | null = null;
let activeToken = 0;

function getPlayer(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!sharedPlayer) {
        sharedPlayer = new Audio();
        sharedPlayer.preload = 'auto';
    }
    return sharedPlayer;
}

export function cleanSpokenText(raw: string): string {
    return raw.split('/')[0].replace(/[0-9]+$/g, '').trim();
}

export function buildAudioCandidates(wordOrText: string, audioFile?: string, lang?: string): string[] {
    const clean = cleanSpokenText(wordOrText);
    const candidates: string[] = [];
    const singleAlpha = clean.toLowerCase().replace(/[^a-z]/g, '');
    const isSingleWord = Boolean(clean) && !/\s/.test(clean) && singleAlpha.length >= 2 && singleAlpha.length === clean.replace(/[^a-zA-Z]/g, '').length;

    // 1. Google Oxford Edge CDN responds in ~120-200ms directly in browser for single words
    if (isSingleWord) {
        const gb = `${GSTATIC_OXFORD_BASE}${singleAlpha}--_gb_1.mp3`;
        const us = `${GSTATIC_OXFORD_BASE}${singleAlpha}--_us_1.mp3`;
        if (lang && lang.toLowerCase().startsWith('en-us')) {
            candidates.push(us, gb);
        } else {
            candidates.push(gb, us);
        }
    }

    // 2. Fast Vercel-cached Oxford proxy (works for both words & full sentences)
    if (clean || audioFile) {
        candidates.push(
            `/api/audio/oxford?${audioFile ? `file=${encodeURIComponent(audioFile)}&` : ''}word=${encodeURIComponent(clean || audioFile || '')}`
        );
    }

    // 3. GitHub jsDelivr direct mirror fallback if explicit audioFile exists
    if (audioFile) {
        const enc = encodeURIComponent(audioFile);
        candidates.push(`${OXFORD_CDN_BASE}${enc}`);
    }

    return candidates;
}

function getCacheKey(text: string, audioFile?: string): string {
    return `${(audioFile || '').toLowerCase()}::${text.toLowerCase().trim()}`;
}

export async function prefetchAudio(wordOrText: string, audioFile?: string): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    const clean = cleanSpokenText(wordOrText);
    if (!clean && !audioFile) return null;

    const key = getCacheKey(clean, audioFile);
    const existing = blobCache.get(key);
    if (existing) return existing;

    const inflight = inFlightPrefetch.get(key);
    if (inflight) return inflight;

    const candidates = buildAudioCandidates(clean, audioFile);
    if (candidates.length === 0) return null;

    const promise = (async () => {
        for (const url of candidates.slice(0, 3)) {
            try {
                const controller = new AbortController();
                const timer = window.setTimeout(() => controller.abort(), 1800);
                const res = await fetch(url, { mode: 'cors', signal: controller.signal });
                window.clearTimeout(timer);
                if (!res.ok) continue;
                const ct = res.headers.get('content-type') || '';
                if (!ct.includes('audio') && !ct.includes('mpeg') && !ct.includes('octet-stream')) continue;
                const blob = await res.blob();
                if (blob.size < 200) continue;
                const objectUrl = URL.createObjectURL(blob);
                if (blobCache.size >= MAX_BLOB_CACHE) {
                    const oldestKey = blobCache.keys().next().value;
                    if (oldestKey) {
                        const oldUrl = blobCache.get(oldestKey);
                        if (oldUrl) URL.revokeObjectURL(oldUrl);
                        blobCache.delete(oldestKey);
                    }
                }
                blobCache.set(key, objectUrl);
                return objectUrl;
            } catch {
                // try next candidate
            }
        }
        return null;
    })().finally(() => {
        inFlightPrefetch.delete(key);
    });

    inFlightPrefetch.set(key, promise);
    return promise;
}

export function stopFastAudio(): void {
    activeToken++;
    if (sharedPlayer) {
        try {
            sharedPlayer.onended = null;
            sharedPlayer.onerror = null;
            sharedPlayer.oncanplaythrough = null;
            sharedPlayer.pause();
            sharedPlayer.currentTime = 0;
        } catch {
            /* ignore */
        }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
            window.speechSynthesis.cancel();
        } catch {
            /* ignore */
        }
    }
}

export function speakTts(
    text: string,
    opts?: { lang?: string; rate?: number; onDone?: () => void }
): void {
    const clean = cleanSpokenText(text);
    if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        opts?.onDone?.();
        return;
    }
    try {
        window.speechSynthesis.cancel();
    } catch {
        /* ignore */
    }
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = opts?.lang || 'en-GB';
    u.rate = opts?.rate ?? 0.92;
    let settled = false;
    const fin = () => {
        if (settled) return;
        settled = true;
        opts?.onDone?.();
    };
    u.onend = fin;
    u.onerror = fin;
    try {
        window.speechSynthesis.speak(u);
        window.setTimeout(fin, Math.max(2200, clean.length * 95));
    } catch {
        fin();
    }
}

export function playFastAudio(options: {
    text: string;
    audioFile?: string;
    lang?: string;
    rate?: number;
    onEnd?: () => void;
    onFallbackTts?: () => void;
}): () => void {
    const clean = cleanSpokenText(options.text);
    const token = ++activeToken;
    stopFastAudio();
    activeToken = token;

    if (!clean && !options.audioFile) {
        options.onEnd?.();
        return () => {};
    }

    const player = getPlayer();
    if (!player) {
        speakTts(clean, { lang: options.lang, rate: options.rate, onDone: options.onEnd });
        return () => {
            if (activeToken === token) stopFastAudio();
        };
    }

    const key = getCacheKey(clean, options.audioFile);
    const cachedBlob = blobCache.get(key);
    const rawCandidates = buildAudioCandidates(clean, options.audioFile, options.lang);
    const queue = cachedBlob ? [cachedBlob, ...rawCandidates] : rawCandidates;

    const tryIdx = (idx: number) => {
        if (activeToken !== token) return;
        if (idx >= queue.length) {
            options.onFallbackTts?.();
            speakTts(clean, { lang: options.lang, rate: options.rate, onDone: options.onEnd });
            return;
        }

        const src = queue[idx];
        let moved = false;
        let stallTimer = 0;

        const clearTimers = () => {
            if (stallTimer) window.clearTimeout(stallTimer);
        };

        const advance = () => {
            if (moved || activeToken !== token) return;
            moved = true;
            clearTimers();
            tryIdx(idx + 1);
        };

        player.oncanplaythrough = () => {
            clearTimers();
        };
        player.onended = () => {
            clearTimers();
            if (activeToken === token) {
                player.onended = null;
                player.onerror = null;
                player.oncanplaythrough = null;
                options.onEnd?.();
            }
        };
        player.onerror = advance;
        player.src = src;
        player.playbackRate = options.rate && options.rate > 0 ? Math.min(1.5, Math.max(0.6, options.rate)) : 1.0;

        // Guard against slow CDN stall: skip quickly to next fast source or instant Web Speech TTS
        if (!src.startsWith('blob:')) {
            stallTimer = window.setTimeout(() => {
                if (activeToken === token && player.readyState < 2 && player.currentTime === 0) {
                    advance();
                }
            }, 1500);
        }

        const p = player.play();
        if (p && typeof p.catch === 'function') {
            p.catch(advance);
        }
    };

    tryIdx(0);

    return () => {
        if (activeToken === token) stopFastAudio();
    };
}
