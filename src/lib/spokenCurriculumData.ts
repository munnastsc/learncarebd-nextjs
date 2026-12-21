import type { CefrLevel, SpokenCurriculumUnit } from './spokenCurriculumHelpers';
import { SPOKEN_UNITS_A1 } from './spokenCurriculumA1';
import { SPOKEN_UNITS_A2 } from './spokenCurriculumA2';
import { SPOKEN_UNITS_B1 } from './spokenCurriculumB1';
import { SPOKEN_UNITS_B2 } from './spokenCurriculumB2';
import { SPOKEN_UNITS_C1 } from './spokenCurriculumC1';

export interface CefrLevelMeta {
    id: CefrLevel;
    badge: string;
    titleBn: string;
    subtitleBn: string;
    accentBg: string;
    accentText: string;
    border: string;
}

export const CEFR_LEVELS: CefrLevelMeta[] = [
    {
        id: 'A1',
        badge: '🟢 A1 · Beginner (1–20)',
        titleBn: 'শূন্য থেকে শব্দ, POS, সর্বনাম ও প্রথম বাক্যের ভিত্তি',
        subtitleBn: 'Pronouns, সব ৮টি POS, am/is/are, was/were, Articles, S+V+O, Have/There, WH-প্রশ্ন, সময়-দিক, অনুভূতি, Oxford পরিচয়-ক্যাফে ও A1 ৩-সময়',
        accentBg: 'from-emerald-600 to-teal-600',
        accentText: 'text-emerald-700',
        border: 'border-emerald-200',
    },
    {
        id: 'A2',
        badge: '🔵 A2 · Elementary (21–40)',
        titleBn: 'মূল Tense, ⭐ ১ Verb-এ ৯ Tense, ও বাস্তব পরিস্থিতি',
        subtitleBn: 'Present Simple/Continuous, Past Simple (V2/Did), Will/Going to, ⭐ ১-শব্দে ৯ Tense SVO, Quantifiers, Degrees, শপিং-হোটেল-ডাক্তার-শখ',
        accentBg: 'from-sky-600 to-blue-600',
        accentText: 'text-sky-700',
        border: 'border-sky-200',
    },
    {
        id: 'B1',
        badge: '🟣 B1 · Intermediate (41–60)',
        titleBn: '১২ Tense পূর্ণতা, MPTW, কমন ভুল শোধন ও অফিস/গল্প',
        subtitleBn: 'Past Continuous, Present/Past/Future Perfect, ⭐ ১-শব্দে ১২ Tense, Modals of Certainty, Fixed Prepositions, Connectors, Detox ও অফিস কল',
        accentBg: 'from-indigo-600 to-violet-600',
        accentText: 'text-indigo-700',
        border: 'border-indigo-200',
    },
    {
        id: 'B2',
        badge: '🟠 B2 · Upper-Intermediate (61–80)',
        titleBn: 'Causative, Passive, Conditional, Phrasal Verbs ও Native গতি',
        subtitleBn: 'Used to, Modal Perfects, Make/Get/Let, Get-Passive, All/Mixed Conditionals, Wishes, Indirect Questions, Subjunctive, Ellipsis ও Phrasal Verbs',
        accentBg: 'from-amber-500 to-orange-600',
        accentText: 'text-amber-700',
        border: 'border-amber-200',
    },
    {
        id: 'C1',
        badge: '🔴 C1 · Advanced Mastery (81–100)',
        titleBn: 'Idioms, ডিপ্লোম্যাসি, ডেটা, Interview, ডিবেট ও ১০০-Unit সমাপনী',
        subtitleBn: 'Idioms 1–2, Collocations, Conflict Resolution, Executive Data, Critical Thinking, Inversion, Cleft, STAR Interviews, Immigration & IELTS Band 8+',
        accentBg: 'from-rose-600 to-pink-600',
        accentText: 'text-rose-700',
        border: 'border-rose-200',
    },
];

export const SPOKEN_CURRICULUM_UNITS: SpokenCurriculumUnit[] = [
    ...SPOKEN_UNITS_A1,
    ...SPOKEN_UNITS_A2,
    ...SPOKEN_UNITS_B1,
    ...SPOKEN_UNITS_B2,
    ...SPOKEN_UNITS_C1,
];
