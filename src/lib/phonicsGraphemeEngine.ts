export interface PhonemeStep {
    grapheme: string;
    soundKey: string;
    folder: 'sounds' | 'blends';
    ipa: string;
}

export interface WordChipMeta {
    word: string;
    banglaPron: string;
    meaningBn: string;
    rawCell: string;
    phonemes: PhonemeStep[];
}

const SOUND_IPA_MAP: Record<string, string> = {
    a: '/æ/', ai: '/eɪ/', ar: '/ɑː/', b: '/b/', ch: '/tʃ/', d: '/d/',
    e: '/e/', ee: '/iː/', er: '/ɜː/', f: '/f/', g: '/g/', h: '/h/',
    i: '/ɪ/', ie: '/aɪ/', j: '/dʒ/', k: '/k/', l: '/l/', m: '/m/',
    n: '/n/', ng: '/ŋ/', o: '/ɒ/', oa: '/əʊ/', oi: '/ɔɪ/',
    oo_long: '/uː/', oo_short: '/ʊ/', or: '/ɔː/', ou: '/aʊ/',
    p: '/p/', qu: '/kw/', r: '/r/', s: '/s/', sh: '/ʃ/', t: '/t/',
    th_hard: '/ð/', th_soft: '/θ/', u: '/ʌ/', ue: '/juː/', v: '/v/',
    w: '/w/', x: '/ks/', y: '/j/', z: '/z/',
};

const KNOWN_BLENDS = new Set([
    'scr', 'spl', 'spr', 'str', 'squ', 'thr',
    'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'ft', 'gl', 'gr',
    'ld', 'lk', 'lt', 'mp', 'nd', 'nk', 'nt', 'pl', 'pr', 'sc',
    'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sw', 'tr',
]);

const HARD_TH_WORDS = new Set([
    'the', 'this', 'that', 'these', 'those', 'they', 'them', 'their', 'there',
    'then', 'than', 'though', 'although', 'thus', 'mother', 'father', 'brother',
    'weather', 'feather', 'leather', 'gather', 'together', 'breathe', 'bathe', 'smooth',
]);

const SHORT_OO_WORDS = new Set([
    'book', 'look', 'cook', 'took', 'hook', 'good', 'wood', 'hood', 'stood',
    'foot', 'wool', 'shook', 'brook', 'crook',
]);

const MAGIC_E_EXCLUSIONS = new Set([
    'come', 'some', 'done', 'none', 'gone', 'love', 'dove', 'glove', 'above',
    'give', 'live', 'have', 'were', 'here', 'there', 'where', 'one', 'are',
]);

const MAGIC_E_MAP: Record<string, { soundKey: string; ipa: string }> = {
    a: { soundKey: 'ai', ipa: '/eɪ/' },
    e: { soundKey: 'ee', ipa: '/iː/' },
    i: { soundKey: 'ie', ipa: '/aɪ/' },
    o: { soundKey: 'oa', ipa: '/əʊ/' },
    u: { soundKey: 'ue', ipa: '/juː/' },
};

const HARD_G_BEFORE_E_I = new Set(['get', 'girl', 'give', 'gift', 'gear', 'geese', 'giggle']);

function step(grapheme: string, soundKey: string, folder: 'sounds' | 'blends' = 'sounds'): PhonemeStep {
    return {
        grapheme,
        soundKey,
        folder,
        ipa: folder === 'blends' ? `/${soundKey}/` : (SOUND_IPA_MAP[soundKey] || `/${soundKey}/`),
    };
}

/**
 * Decomposes an English word (2-11 letters) into ordered British Phonics grapheme-phoneme steps
 * backed by `/phonics-assets/sounds/*.mp3` and `/phonics-assets/blends/*.mp3`.
 */
export function decomposeWordToPhonemes(rawWord: string): PhonemeStep[] {
    const clean = rawWord.toLowerCase().replace(/[^a-z]/g, '');
    if (clean.length < 2 || clean.length > 11) return [];

    const out: PhonemeStep[] = [];
    let magicEVowelIdx = -1;
    let magicEVowelChar = '';

    // Detect silent final 'e' (CVe / CCVe) pattern
    if (
        clean.length >= 4 &&
        clean.endsWith('e') &&
        !clean.endsWith('ee') &&
        !clean.endsWith('le') &&
        !MAGIC_E_EXCLUSIONS.has(clean)
    ) {
        const pre = clean.slice(0, -1);
        const lastIdx = pre.length - 1;
        // Consonant before final e, preceded by single vowel
        if (!'aeiou'.includes(pre[lastIdx]) && lastIdx >= 1 && 'aeiou'.includes(pre[lastIdx - 1])) {
            const beforeV = lastIdx >= 2 ? pre[lastIdx - 2] : '';
            if (!'aeiou'.includes(beforeV)) {
                magicEVowelIdx = lastIdx - 1;
                magicEVowelChar = pre[lastIdx - 1];
            }
        }
    }

    const effectiveLen = magicEVowelIdx >= 0 ? clean.length - 1 : clean.length;
    let i = 0;

    while (i < effectiveLen) {
        const rem = clean.slice(i, effectiveLen);

        // Magic-E vowel gets long diphthong/vowel sound
        if (i === magicEVowelIdx && magicEVowelChar in MAGIC_E_MAP) {
            const m = MAGIC_E_MAP[magicEVowelChar];
            out.push({ grapheme: `${magicEVowelChar}_e`, soundKey: m.soundKey, folder: 'sounds', ipa: m.ipa });
            i++;
            continue;
        }

        // Trigraphs
        if (rem.startsWith('igh')) {
            out.push(step('igh', 'ie'));
            i += 3;
            continue;
        }

        // 3-letter consonant blends at onset
        if (i === 0 && rem.length >= 4) {
            const tri = rem.slice(0, 3);
            if (KNOWN_BLENDS.has(tri)) {
                out.push(step(tri, tri, 'blends'));
                i += 3;
                continue;
            }
        }

        // Digraphs & Vowel Teams (2-char)
        if (rem.length >= 2) {
            const pair = rem.slice(0, 2);

            if (pair === 'sh') { out.push(step('sh', 'sh')); i += 2; continue; }
            if (pair === 'ch') { out.push(step('ch', 'ch')); i += 2; continue; }
            if (pair === 'th') {
                out.push(step('th', HARD_TH_WORDS.has(clean) ? 'th_hard' : 'th_soft'));
                i += 2; continue;
            }
            if (pair === 'ng') { out.push(step('ng', 'ng')); i += 2; continue; }
            if (pair === 'qu') { out.push(step('qu', 'qu')); i += 2; continue; }
            if (pair === 'ck') { out.push(step('ck', 'k')); i += 2; continue; }
            if (pair === 'ph') { out.push(step('ph', 'f')); i += 2; continue; }
            if (pair === 'wh') { out.push(step('wh', 'w')); i += 2; continue; }
            if (pair === 'kn' && i === 0) { out.push(step('kn', 'n')); i += 2; continue; }
            if (pair === 'wr' && i === 0) { out.push(step('wr', 'r')); i += 2; continue; }

            if (pair === 'ai' || pair === 'ay') { out.push(step(pair, 'ai')); i += 2; continue; }
            if (pair === 'ee' || pair === 'ea') { out.push(step(pair, 'ee')); i += 2; continue; }
            if (pair === 'oa' || (pair === 'ow' && rem.length === 2 && !['cow', 'how', 'now', 'bow', 'owl'].includes(clean))) {
                out.push(step(pair, 'oa')); i += 2; continue;
            }
            if (pair === 'ou' || pair === 'ow') { out.push(step(pair, 'ou')); i += 2; continue; }
            if (pair === 'oi' || pair === 'oy') { out.push(step(pair, 'oi')); i += 2; continue; }
            if (pair === 'oo') {
                out.push(step('oo', SHORT_OO_WORDS.has(clean) ? 'oo_short' : 'oo_long'));
                i += 2; continue;
            }
            if (pair === 'ue' || pair === 'ew') { out.push(step(pair, 'ue')); i += 2; continue; }
            if (pair === 'ie') { out.push(step('ie', 'ie')); i += 2; continue; }
            if (pair === 'ar') { out.push(step('ar', 'ar')); i += 2; continue; }
            if (pair === 'or') { out.push(step('or', 'or')); i += 2; continue; }
            if (pair === 'er' || pair === 'ir' || pair === 'ur') { out.push(step(pair, 'er')); i += 2; continue; }

            // 2-letter consonant blends (onset or coda)
            if (KNOWN_BLENDS.has(pair) && (i === 0 || i + 2 === effectiveLen)) {
                out.push(step(pair, pair, 'blends'));
                i += 2; continue;
            }

            // Double consonants (bell, class, puff, egg, buzz)
            if (pair[0] === pair[1] && !'aeiou'.includes(pair[0]) && pair[0] in SOUND_IPA_MAP) {
                const key = pair[0] === 'c' ? 'k' : pair[0];
                out.push(step(pair, key));
                i += 2; continue;
            }
        }

        // Single letters
        const ch = clean[i];
        const nextCh = i + 1 < clean.length ? clean[i + 1] : '';

        if (ch === 'c') {
            out.push(step('c', 'eiy'.includes(nextCh) ? 's' : 'k'));
        } else if (ch === 'g') {
            const isSoft = 'eiy'.includes(nextCh) && !HARD_G_BEFORE_E_I.has(clean);
            out.push(step('g', isSoft ? 'j' : 'g'));
        } else if (ch === 'y') {
            if (i === 0) out.push(step('y', 'y'));
            else out.push(step('y', clean.length <= 3 ? 'ie' : 'ee'));
        } else if (ch in SOUND_IPA_MAP) {
            out.push(step(ch, ch));
        }
        i++;
    }

    return out;
}

/**
 * Parses a cell like "Cap (খ্যাপ) (টুপি)" or "Rain (রেইন - বৃষ্টি), Day (ডেই - দিন)"
 * into clickable word chips with Bengali pronunciation, meaning, and phonics phoneme breakdown.
 */
export function parseInteractiveWordChips(cellText: string): WordChipMeta[] {
    const raw = cellText.trim();
    if (!raw || raw.length > 260) return [];

    // Ignore formula / breakdown expression cells like "c + a + t" or "b্ + ল"
    if (/\s\+\s/.test(raw) || raw.includes('= Word') || raw.includes('US:') || raw.includes('UK:')) {
        return [];
    }

    // Split comma-separated lists like "City (সিটি - শহর), Center (সেন্টার - কেন্দ্র)"
    const segments = raw.includes('),') ? raw.split(/\)\s*,\s*/).map((s, idx, arr) => (idx < arr.length - 1 ? s + ')' : s)) : [raw];
    const results: WordChipMeta[] = [];

    for (const seg of segments) {
        const s = seg.trim();
        const m = s.match(/^([A-Za-z][A-Za-z'-]{1,20})(?:\s*\(([^)]+)\))?(?:\s*\(([^)]+)\))?$/);
        if (!m) continue;

        const word = m[1].trim();
        const p1 = (m[2] || '').trim();
        const p2 = (m[3] || '').trim();

        let banglaPron = '';
        let meaningBn = '';

        if (p1 && p2) {
            banglaPron = p1;
            meaningBn = p2;
        } else if (p1) {
            if (p1.includes(' - ')) {
                const [left, ...rest] = p1.split(' - ');
                banglaPron = left.trim();
                meaningBn = rest.join(' - ').trim();
            } else {
                meaningBn = p1;
            }
        }

        results.push({
            word,
            banglaPron,
            meaningBn,
            rawCell: s,
            phonemes: decomposeWordToPhonemes(word),
        });
    }

    return results;
}

/**
 * Checks whether a table looks like a multi-column Phonics Word Grid (e.g. Ch 2 Practice Room)
 * where every cell is a self-contained word card rather than key-value rule columns.
 */
export function isWordGridTable(rows: string[][]): boolean {
    if (!rows || rows.length < 2) return false;
    const cols = rows[0]?.length || 0;
    if (cols < 3) return false;

    const firstRow = rows[0].map((c) => c.trim());
    // Case 1: Explicit multi-column Word grid header where ALL columns start with "Word"
    const allWordHeaders = firstRow.every((c) => /^word(\b|\s*\()/i.test(c));
    if (allWordHeaders) return true;

    // Case 2: Headerless word grid (e.g. Cap | Map | Tap | Gap, Dumb | Knot | Wrap | Where)
    const firstRowAllChips = firstRow.every((c) => c.length > 0 && parseInteractiveWordChips(c).length === 1);
    if (!firstRowAllChips) return false;

    const sampleRows = rows.slice(0, Math.min(3, rows.length));
    let cellCount = 0;
    let chipMatchCount = 0;
    for (const r of sampleRows) {
        for (const c of r) {
            if (!c.trim()) continue;
            cellCount++;
            if (parseInteractiveWordChips(c).length === 1) chipMatchCount++;
        }
    }
    return cellCount >= 6 && chipMatchCount / cellCount >= 0.75;
}
