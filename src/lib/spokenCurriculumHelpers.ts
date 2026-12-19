export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface UnitWordItem {
    word: string;
    ipa: string;
    pos: 'noun' | 'pronoun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'phrase';
    bn: string;
    exampleEn: string;
    exampleBn: string;
}

export interface TileBuilderItem {
    promptBn: string;
    targetEn: string;
    hintBn: string;
    distractors?: string[];
}

export interface TranslationChallenge {
    direction: 'bn-to-en' | 'en-to-bn' | 'fill-gap';
    prompt: string;
    options: string[];
    correctIndex: number;
    explanationBn: string;
}

export interface SpeakingDrillItem {
    contextBn: string;
    partnerLineEn?: string;
    partnerLineBn?: string;
    targetEn: string;
    targetBn: string;
    tipBn: string;
}

export interface SpokenCurriculumUnit {
    id: string;
    unitNumber: number;
    level: CefrLevel;
    trackBadge: string;
    title: string;
    titleBn: string;
    subtitleBn: string;
    isFreePreview: boolean;
    deepLabHref: string;
    deepLabLabel: string;
    vocab: UnitWordItem[];
    grammarGuide: {
        titleBn: string;
        formula: string;
        bnExplanation: string;
        bnVsEnOrder: string;
        commonMistakeBn: string;
    };
    tileBuilders: TileBuilderItem[];
    translations: TranslationChallenge[];
    speakingDrills: SpeakingDrillItem[];
}

/**
 * Strips punctuation and normalizes whitespace for sentence comparison.
 */
export function normalizeSentence(text: string): string {
    return text
        .toLowerCase()
        .replace(/[.,!?;:"'’`()-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Tokenizes a target sentence and merges optional distractors deterministically.
 */
export function buildScrambledTiles(
    targetEn: string,
    extraDistractors: string[] = [],
): string[] {
    const tokens = targetEn
        .replace(/[.,!?;:]/g, '')
        .split(/\s+/)
        .map(t => t.trim())
        .filter(Boolean);

    const combined = [...tokens, ...extraDistractors.filter(d => d.trim().length > 0)];
    // Deterministic index-mix hash so SSR/client render stays consistent without hydration drift
    return combined
        .map((token, idx) => ({
            token,
            key: idx,
            sortWeight: ((idx * 37 + token.length * 13 + token.charCodeAt(0) * 7) % 97),
        }))
        .sort((a, b) => a.sortWeight - b.sortWeight || a.key - b.key)
        .map(item => item.token);
}

/**
 * Checks whether user-selected word tiles match the target English sentence.
 */
export function checkTileSentence(selectedTokens: string[], targetEn: string): boolean {
    if (selectedTokens.length === 0) return false;
    return normalizeSentence(selectedTokens.join(' ')) === normalizeSentence(targetEn);
}

export interface SpokenWordMatch {
    word: string;
    matched: boolean;
}

export interface SpokenScoreResult {
    score: number;
    wordResults: SpokenWordMatch[];
    feedbackBn: string;
}

/**
 * Scores a user's spoken transcript word-by-word against the target English phrase.
 */
export function scoreSpokenMatch(spokenTranscript: string, targetEn: string): SpokenScoreResult {
    const cleanTargetWords = targetEn
        .split(/\s+/)
        .map(w => w.trim())
        .filter(Boolean);

    const spokenNormSet = new Set(
        normalizeSentence(spokenTranscript)
            .split(' ')
            .filter(Boolean),
    );

    if (cleanTargetWords.length === 0) {
        return { score: 0, wordResults: [], feedbackBn: 'টার্গেট বাক্য পাওয়া যায়নি।' };
    }

    const wordResults: SpokenWordMatch[] = cleanTargetWords.map((rawWord) => {
        const normWord = normalizeSentence(rawWord);
        return {
            word: rawWord,
            matched: normWord.length > 0 && spokenNormSet.has(normWord),
        };
    });

    const matchedCount = wordResults.filter(r => r.matched).length;
    const score = Math.round((matchedCount / cleanTargetWords.length) * 100);

    let feedbackBn = 'আরেকবার স্পষ্টভাবে বলার চেষ্টা করুন।';
    if (score >= 90) {
        feedbackBn = 'অসাধারণ! প্রায় নেটিভদের মতোই স্পষ্ট উচ্চারণ হয়েছে!';
    } else if (score >= 70) {
        feedbackBn = 'খুব ভালো হয়েছে! লাল রঙের শব্দগুলো আরেকটু পরিষ্কার বলুন।';
    } else if (score >= 45) {
        feedbackBn = 'ভালো চেষ্টা! আগে ব্রিটিশ অডিও শুনে আবার মুখে বলুন।';
    }

    return { score, wordResults, feedbackBn };
}

/**
 * Checks whether a spoken curriculum unit can be opened given trial/subscription status.
 */
export function isUnitAccessible(unit: Pick<SpokenCurriculumUnit, 'isFreePreview'>, isTrial: boolean): boolean {
    if (!isTrial) return true;
    return unit.isFreePreview;
}

/**
 * Summarizes completion statistics across all CEFR levels (A1 -> C1).
 */
export function getCefrStats(
    units: Array<Pick<SpokenCurriculumUnit, 'id' | 'level'>>,
    completedIds: string[],
): Record<CefrLevel | 'ALL', { total: number; completed: number; pct: number }> {
    const done = new Set(completedIds);
    const levels: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const result: Record<string, { total: number; completed: number; pct: number }> = {
        ALL: { total: units.length, completed: 0, pct: 0 },
    };

    for (const lvl of levels) {
        const slice = units.filter(u => u.level === lvl);
        const comp = slice.filter(u => done.has(u.id)).length;
        result[lvl] = {
            total: slice.length,
            completed: comp,
            pct: slice.length > 0 ? Math.round((comp / slice.length) * 100) : 0,
        };
        result.ALL.completed += comp;
    }

    result.ALL.pct = units.length > 0 ? Math.round((result.ALL.completed / units.length) * 100) : 0;
    return result as Record<CefrLevel | 'ALL', { total: number; completed: number; pct: number }>;
}
