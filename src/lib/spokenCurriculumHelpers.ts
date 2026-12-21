export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface UnitWordItem {
    word: string;
    ipa: string;
    pos: 'noun' | 'pronoun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'phrase' | string;
    bn?: string;
    bnMeaning?: string;
    bnPron?: string;
    exampleEn: string;
    exampleBn: string;
}

export interface UnitLecturePatternRow {
    form: string;
    formula: string;
    en: string;
    bn: string;
}

export interface UnitLectureExample {
    en: string;
    bn: string;
    situationBn: string;
}

export interface UnitMistakeItem {
    wrongEn: string;
    correctEn: string;
    whyBn: string;
}

export interface UnitWordXRayToken {
    word: string;
    pos: 'noun' | 'pronoun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'interjection' | 'article';
    roleBn: string;
}

export interface UnitWordXRaySentence {
    en: string;
    bn: string;
    tokens: UnitWordXRayToken[];
}

export interface UnitWordMarkDrill {
    promptBn: string;
    targetPos: string;
    words: string[];
    correctIndices: number[];
    explanationBn: string;
}

export interface UnitRealWorldUse {
    spokenBn: string;
    schoolExamBn: string;
    ieltsBn: string;
}

export interface UnitSubRuleCard {
    title: string;
    badge: string;
    ruleBn: string;
    exampleEn: string;
    exampleBn: string;
}

export interface UnitContrastRow {
    thinkBn: string;
    naturalEn: string;
    whyBn: string;
}

export interface UnitLectureSheet {
    overviewBn: string;
    whenToUseBn: string;
    patterns4Way: UnitLecturePatternRow[];
    examples: UnitLectureExample[];
    mistakes: UnitMistakeItem[];
    relatedLabs: Array<{ label: string; href: string }>;
    realWorldUse?: UnitRealWorldUse;
    wordXRay?: UnitWordXRaySentence[];
    wordMarkDrills?: UnitWordMarkDrill[];
    tipsAndTricks?: string[];
    subRules?: UnitSubRuleCard[];
    bnVsEnContrast?: UnitContrastRow[];
}

export interface ExpandedUnitPayload {
    unitNumber: number;
    lectureSheet: UnitLectureSheet;
    vocab: UnitWordItem[];
    tileBuilders: TileBuilderItem[];
    translations: TranslationChallenge[];
    speakingDrills: SpeakingDrillItem[];
}

export interface TileBuilderItem {
    promptBn: string;
    targetEn: string;
    hintBn: string;
    distractors?: string[];
}

export interface TranslationChallenge {
    direction: 'bn-to-en' | 'en-to-bn' | 'fill-gap' | 'fix-mistake';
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
        return { score: 0, wordResults: [], feedbackBn: 'Target বাক্য পাওয়া যায়নি।' };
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
        feedbackBn = 'অসাধারণ! প্রায় Native-দের মতোই স্পষ্ট উচ্চারণ হয়েছে!';
    } else if (score >= 70) {
        feedbackBn = 'খুব ভালো হয়েছে! লাল রঙের শব্দগুলো আরেকটু পরিষ্কার বলুন।';
    } else if (score >= 45) {
        feedbackBn = 'ভালো চেষ্টা! আগে ব্রিটিশ Audio শুনে আবার মুখে বলুন।';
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
    return {
        ALL: result.ALL,
        A1: result.A1,
        A2: result.A2,
        B1: result.B1,
        B2: result.B2,
        C1: result.C1,
    };
}

const CONTRACTION_MAP: Array<[RegExp, string]> = [
    [/\bi['’]m\b/gi, 'i am'],
    [/\byou['’]re\b/gi, 'you are'],
    [/\bwe['’]re\b/gi, 'we are'],
    [/\bthey['’]re\b/gi, 'they are'],
    [/\bhe['’]s\b/gi, 'he is'],
    [/\bshe['’]s\b/gi, 'she is'],
    [/\bit['’]s\b/gi, 'it is'],
    [/\bthat['’]s\b/gi, 'that is'],
    [/\bthere['’]s\b/gi, 'there is'],
    [/\bdon['’]t\b/gi, 'do not'],
    [/\bdoesn['’]t\b/gi, 'does not'],
    [/\bdidn['’]t\b/gi, 'did not'],
    [/\bisn['’]t\b/gi, 'is not'],
    [/\baren['’]t\b/gi, 'are not'],
    [/\bwasn['’]t\b/gi, 'was not'],
    [/\bweren['’]t\b/gi, 'were not'],
    [/\bhaven['’]t\b/gi, 'have not'],
    [/\bhasn['’]t\b/gi, 'has not'],
    [/\bhadn['’]t\b/gi, 'had not'],
    [/\bwon['’]t\b/gi, 'will not'],
    [/\bcan['’]t\b|\bcannot\b/gi, 'can not'],
    [/\bcouldn['’]t\b/gi, 'could not'],
    [/\bshouldn['’]t\b/gi, 'should not'],
    [/\bwouldn['’]t\b/gi, 'would not'],
    [/\bmustn['’]t\b/gi, 'must not'],
    [/\blet['’]s\b/gi, 'let us'],
    [/\bi['’]ll\b/gi, 'i will'],
    [/\byou['’]ll\b/gi, 'you will'],
    [/\bwe['’]ll\b/gi, 'we will'],
    [/\bi['’]d\b/gi, 'i would'],
    [/\bi['’]ve\b/gi, 'i have'],
    [/\byou['’]ve\b/gi, 'you have'],
    [/\bwe['’]ve\b/gi, 'we have'],
];

/**
 * Expands common English contractions and normalizes whitespace/punctuation for typed answers.
 */
export function normalizeTypedSentence(text: string): string {
    let out = text.trim();
    for (const [pattern, replacement] of CONTRACTION_MAP) {
        out = out.replace(pattern, replacement);
    }
    return normalizeSentence(out);
}

/**
 * Compares user-typed English sentence with target English sentence tolerating contractions & punctuation.
 */
export function checkTypedSentence(userInput: string, targetEn: string): boolean {
    const cleanInput = normalizeTypedSentence(userInput);
    const cleanTarget = normalizeTypedSentence(targetEn);
    if (!cleanInput || !cleanTarget) return false;
    return cleanInput === cleanTarget;
}

export interface PracticePoolItem<T> {
    unitId: string;
    unitNumber: number;
    level: CefrLevel;
    unitTitleBn: string;
    item: T;
}

export interface PracticePool {
    vocab: Array<PracticePoolItem<UnitWordItem>>;
    tiles: Array<PracticePoolItem<TileBuilderItem>>;
    quizzes: Array<PracticePoolItem<TranslationChallenge>>;
    speaking: Array<PracticePoolItem<SpeakingDrillItem>>;
}

/**
 * Builds filtered, subscription-aware pools of interactive drills for the Mega Practice Arena.
 */
export function buildPracticePool(
    units: SpokenCurriculumUnit[],
    isTrial: boolean,
    levelFilter: CefrLevel | 'ALL' = 'ALL',
): PracticePool {
    const eligible = units.filter(
        u => isUnitAccessible(u, isTrial) && (levelFilter === 'ALL' || u.level === levelFilter),
    );

    const vocab: PracticePool['vocab'] = [];
    const tiles: PracticePool['tiles'] = [];
    const quizzes: PracticePool['quizzes'] = [];
    const speaking: PracticePool['speaking'] = [];

    for (const u of eligible) {
        for (const item of u.vocab) {
            vocab.push({ unitId: u.id, unitNumber: u.unitNumber, level: u.level, unitTitleBn: u.titleBn, item });
        }
        for (const item of u.tileBuilders) {
            tiles.push({ unitId: u.id, unitNumber: u.unitNumber, level: u.level, unitTitleBn: u.titleBn, item });
        }
        for (const item of u.translations) {
            quizzes.push({ unitId: u.id, unitNumber: u.unitNumber, level: u.level, unitTitleBn: u.titleBn, item });
        }
        for (const item of u.speakingDrills) {
            speaking.push({ unitId: u.id, unitNumber: u.unitNumber, level: u.level, unitTitleBn: u.titleBn, item });
        }
    }

    return { vocab, tiles, quizzes, speaking };
}

export interface CurriculumTotals {
    units: number;
    vocabCount: number;
    tileCount: number;
    quizCount: number;
    speakingCount: number;
    totalExercises: number;
}

/**
 * Computes exact live counts of units, words, sentence builders, quizzes, and speaking drills.
 */
export function getCurriculumTotals(units: SpokenCurriculumUnit[]): CurriculumTotals {
    let vocabCount = 0;
    let tileCount = 0;
    let quizCount = 0;
    let speakingCount = 0;
    for (const u of units) {
        vocabCount += u.vocab.length;
        tileCount += u.tileBuilders.length;
        quizCount += u.translations.length;
        speakingCount += u.speakingDrills.length;
    }
    return {
        units: units.length,
        vocabCount,
        tileCount,
        quizCount,
        speakingCount,
        totalExercises: vocabCount + tileCount + quizCount + speakingCount,
    };
}

/**
 * Merges an on-demand ExpandedUnitPayload (/spoken-units/uN.json) into a base SpokenCurriculumUnit
 * without mutating the base array.
 */
export function mergeExpandedUnit(
    unit: SpokenCurriculumUnit,
    expanded: ExpandedUnitPayload | null
): SpokenCurriculumUnit & { lectureSheet?: UnitLectureSheet } {
    if (!expanded || expanded.unitNumber !== unit.unitNumber) {
        return unit;
    }
    return {
        ...unit,
        vocab: expanded.vocab?.length ? expanded.vocab : unit.vocab,
        tileBuilders: expanded.tileBuilders?.length ? expanded.tileBuilders : unit.tileBuilders,
        translations: expanded.translations?.length ? expanded.translations : unit.translations,
        speakingDrills: expanded.speakingDrills?.length ? expanded.speakingDrills : unit.speakingDrills,
        lectureSheet: expanded.lectureSheet,
    };
}

/**
 * Computes how many Set chunks exist for a given practice list size (default 10 per set).
 */
export function getSetCount(totalItems: number, setSize = 10): number {
    return Math.max(1, Math.ceil(totalItems / setSize));
}
