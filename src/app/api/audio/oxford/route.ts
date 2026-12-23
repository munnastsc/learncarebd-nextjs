import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface CachedAudio {
    buffer: Uint8Array;
    contentType: string;
}

const MAX_CACHE_ENTRIES = 600;
const AUDIO_MEM_CACHE = new Map<string, CachedAudio>();

function getCached(key: string): CachedAudio | null {
    const hit = AUDIO_MEM_CACHE.get(key);
    if (!hit) return null;
    // Refresh LRU order
    AUDIO_MEM_CACHE.delete(key);
    AUDIO_MEM_CACHE.set(key, hit);
    return hit;
}

function setCached(key: string, entry: CachedAudio): void {
    if (AUDIO_MEM_CACHE.has(key)) AUDIO_MEM_CACHE.delete(key);
    else if (AUDIO_MEM_CACHE.size >= MAX_CACHE_ENTRIES) {
        const oldest = AUDIO_MEM_CACHE.keys().next().value;
        if (oldest) AUDIO_MEM_CACHE.delete(oldest);
    }
    AUDIO_MEM_CACHE.set(key, entry);
}

function toResponse(entry: CachedAudio): Response {
    return new Response(Buffer.from(entry.buffer), {
        status: 200,
        headers: {
            'Content-Type': entry.contentType || 'audio/mpeg',
            'Cache-Control': 'public, max-age=604800, immutable',
        },
    });
}

function buildOxfordUrl(word: string): string {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    const l1 = w.slice(0, 1);
    const l3 = w.slice(0, 3).padEnd(3, '_');
    const l5 = w.slice(0, 5).padEnd(5, '_');
    return `https://www.oxfordlearnersdictionaries.com/media/english/us_pron/${l1}/${l3}/${l5}/${w}__us_1.mp3`;
}

function pathSafeFilename(name: string): string {
    const clean = name.split('/').pop()?.split('?')[0]?.trim() || '';
    return /^[a-zA-Z0-9_.-]+\.mp3$/i.test(clean) ? clean : '';
}

async function fetchValidAudio(url: string, timeoutMs: number): Promise<CachedAudio> {
    const headers: Record<string, string> = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    };
    if (url.includes('oxfordlearnersdictionaries.com')) {
        headers.Referer = 'https://www.oxfordlearnersdictionaries.com/';
    }
    const res = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('audio') && !ct.includes('mpeg') && !ct.includes('octet-stream')) {
        throw new Error(`Invalid content-type ${ct}`);
    }
    const ab = await res.arrayBuffer();
    if (ab.byteLength <= 200) throw new Error('Audio buffer too small');
    return {
        buffer: new Uint8Array(ab),
        contentType: ct.includes('audio') ? ct : 'audio/mpeg',
    };
}

async function raceAudioSources(urls: string[], timeoutMs: number): Promise<CachedAudio | null> {
    if (urls.length === 0) return null;
    try {
        return await Promise.any(urls.map((u) => fetchValidAudio(u, timeoutMs)));
    } catch {
        return null;
    }
}

export async function GET(request: NextRequest) {
    const word = request.nextUrl.searchParams.get('word')?.trim() || '';
    const fileParam = request.nextUrl.searchParams.get('file')?.trim() || '';
    if (!word && !fileParam) {
        return NextResponse.json({ error: 'word or file param required' }, { status: 400 });
    }

    const safeFile = fileParam ? pathSafeFilename(fileParam) : '';
    const spokenText = (word || safeFile.replace(/\.mp3$/i, '').replace(/_/g, ' ')).trim();
    const cacheKey = `${safeFile.toLowerCase()}::${spokenText.toLowerCase()}`;

    const cached = getCached(cacheKey);
    if (cached) {
        return toResponse(cached);
    }

    const isMultiWordPhrase = /\s/.test(spokenText) && !safeFile;
    const sanitized = word.toLowerCase().replace(/[^a-z\-]/g, '');
    const underscored = word.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_.-]/g, '');
    const resolvedFile = safeFile || (underscored ? `${underscored}.mp3` : sanitized ? `${sanitized}.mp3` : '');

    // Fast path for full sentences/phrases: skip single-word dictionary CDNs immediately and race TTS
    if (!isMultiWordPhrase) {
        const fastCdnUrls: string[] = [];
        if (resolvedFile) {
            const enc = encodeURIComponent(resolvedFile);
            fastCdnUrls.push(
                `https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/${enc}`,
                `https://munnastsc.github.io/oxford-3000-dictionary/audio/${enc}`,
                `https://raw.githubusercontent.com/munnastsc/oxford-3000-dictionary/main/audio/${enc}`
            );
        }
        if (sanitized && `${sanitized}.mp3` !== resolvedFile) {
            const encSan = encodeURIComponent(`${sanitized}.mp3`);
            fastCdnUrls.push(
                `https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/${encSan}`,
                `https://munnastsc.github.io/oxford-3000-dictionary/audio/${encSan}`
            );
        }
        if (sanitized && sanitized.length >= 2) {
            fastCdnUrls.push(
                `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${sanitized}--_gb_1.mp3`,
                `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${sanitized}--_us_1.mp3`,
                buildOxfordUrl(sanitized)
            );
        }

        const stage1 = await raceAudioSources(fastCdnUrls, 2000);
        if (stage1) {
            setCached(cacheKey, stage1);
            return toResponse(stage1);
        }
    }

    // Stage 2: Fast English TTS fallback without invalid Referer headers
    if (spokenText) {
        const ttsUrls = [
            `https://translate.google.com/translate_tts?ie=UTF-8&tl=en-GB&client=tw-ob&q=${encodeURIComponent(spokenText)}`,
            `https://translate.google.com/translate_tts?ie=UTF-8&tl=en-US&client=tw-ob&q=${encodeURIComponent(spokenText)}`,
        ];
        const stage2 = await raceAudioSources(ttsUrls, 2600);
        if (stage2) {
            setCached(cacheKey, stage2);
            return toResponse(stage2);
        }
    }

    return NextResponse.json({ error: `Pronunciation not found: ${spokenText || resolvedFile}` }, { status: 404 });
}
