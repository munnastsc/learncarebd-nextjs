import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Oxford Learner's Dictionary audio URL pattern:
// /media/english/us_pron/[l1]/[l3]/[l5]/[word]__us_1.mp3
function buildOxfordUrl(word: string): string {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    const l1 = w.slice(0, 1);
    const l3 = w.slice(0, 3).padEnd(3, '_');
    const l5 = w.slice(0, 5).padEnd(5, '_');
    return `https://www.oxfordlearnersdictionaries.com/media/english/us_pron/${l1}/${l3}/${l5}/${w}__us_1.mp3`;
}

// Fallback: Free Dictionary API has pronunciation audio too
function buildFreeDictUrl(word: string): string {
    return `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${word.toLowerCase()}--_us_1.mp3`;
}

export async function GET(request: NextRequest) {
    const word = request.nextUrl.searchParams.get('word')?.trim() || '';
    const fileParam = request.nextUrl.searchParams.get('file')?.trim() || '';
    if (!word && !fileParam) {
        return NextResponse.json({ error: 'word or file param required' }, { status: 400 });
    }

    const sanitized = word.toLowerCase().replace(/[^a-z\-]/g, '');
    const underscored = word.toLowerCase().trim().replace(/\s+/g, '_').replace(/[^a-z0-9_.-]/g, '');
    const safeFile = fileParam
        ? pathSafeFilename(fileParam)
        : underscored
            ? `${underscored}.mp3`
            : sanitized
                ? `${sanitized}.mp3`
                : '';

    const sources: string[] = [];

    if (safeFile) {
        const enc = encodeURIComponent(safeFile);
        sources.push(
            `https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/${enc}`,
            `https://munnastsc.github.io/oxford-3000-dictionary/audio/${enc}`,
            `https://raw.githubusercontent.com/munnastsc/oxford-3000-dictionary/main/audio/${enc}`
        );
    }

    if (sanitized && `${sanitized}.mp3` !== safeFile) {
        const encSan = encodeURIComponent(`${sanitized}.mp3`);
        sources.push(
            `https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/${encSan}`,
            `https://munnastsc.github.io/oxford-3000-dictionary/audio/${encSan}`
        );
    }

    if (sanitized) {
        sources.push(
            buildOxfordUrl(sanitized),
            `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${sanitized}--_us_1.mp3`
        );
    }

    const spokenText = (word || safeFile.replace(/\.mp3$/i, '').replace(/_/g, ' ')).trim();
    if (spokenText) {
        sources.push(
            `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(spokenText)}&type=2`,
            `https://translate.google.com/translate_tts?ie=UTF-8&tl=en-GB&client=tw-ob&q=${encodeURIComponent(spokenText)}`
        );
    }

    for (const url of sources) {
        try {
            const res = await fetch(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Referer': 'https://www.oxfordlearnersdictionaries.com/',
                },
                signal: AbortSignal.timeout(8000),
            });

            if (res.ok) {
                const ct = res.headers.get('content-type') || '';
                if (ct.includes('audio') || ct.includes('mpeg') || ct.includes('octet-stream')) {
                    const buffer = await res.arrayBuffer();
                    if (buffer.byteLength > 200) {
                        return new Response(buffer, {
                            status: 200,
                            headers: {
                                'Content-Type': 'audio/mpeg',
                                'Cache-Control': 'public, max-age=604800',
                            },
                        });
                    }
                }
            }
        } catch {
            // try next source
        }
    }

    return NextResponse.json({ error: `Pronunciation not found: ${spokenText || safeFile}` }, { status: 404 });
}

function pathSafeFilename(name: string): string {
    const clean = name.split('/').pop()?.split('?')[0]?.trim() || '';
    return /^[a-zA-Z0-9_.-]+\.mp3$/i.test(clean) ? clean : '';
}
