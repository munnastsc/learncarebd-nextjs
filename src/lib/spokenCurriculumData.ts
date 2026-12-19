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
        badge: '🟢 A1 · Beginner (1–12)',
        titleBn: 'শূন্য থেকে শব্দ, POS ও প্রথম বাক্যের ভিত্তি',
        subtitleBn: 'Pronouns, সব ৮টি POS, am/is/are, was/were, Articles, S+V+O, Have/There, WH-প্রশ্ন, সময়-দিক ও আত্মপরিচয়',
        accentBg: 'from-emerald-600 to-teal-600',
        accentText: 'text-emerald-700',
        border: 'border-emerald-200',
    },
    {
        id: 'A2',
        badge: '🔵 A2 · Elementary (13–24)',
        titleBn: 'মূল টেন্স, রুটিন, তুলনা ও দৈনন্দিন বাস্তব পরিস্থিতি',
        subtitleBn: 'Present Simple/Continuous, Past Simple (V2/Did), Will vs Going to, Quantifiers, Degrees, শপিং-হোটেল-ডাক্তার-ফোন',
        accentBg: 'from-sky-600 to-blue-600',
        accentText: 'text-sky-700',
        border: 'border-sky-200',
    },
    {
        id: 'B1',
        badge: '🟣 B1 · Intermediate (25–36)',
        titleBn: '১২ টেন্সের পূর্ণতা, MPTW ও অফিস/ক্লায়েন্ট ইংরেজি',
        subtitleBn: 'Past Continuous, Present/Past/Future Perfect, Since/For, Should/Must, MPTW সূত্র, কমন ভুল শোধন ও অফিস কল',
        accentBg: 'from-indigo-600 to-violet-600',
        accentText: 'text-indigo-700',
        border: 'border-indigo-200',
    },
    {
        id: 'B2',
        badge: '🟠 B2 · Upper-Intermediate (37–48)',
        titleBn: 'নেটিভ স্ট্রাকচার, কজেটিভ, প্যাসিভ ও Phrasal Verbs',
        subtitleBn: 'Used to vs Be used to, Modal Perfects, Make/Get/Let, Get-Passive, All 4 Conditionals, Wishes, Reported Speech, Tags & Phrasal Verbs',
        accentBg: 'from-amber-500 to-orange-600',
        accentText: 'text-amber-700',
        border: 'border-amber-200',
    },
    {
        id: 'C1',
        badge: '🔴 C1 · Advanced Mastery (49–60)',
        titleBn: 'ইডিয়মস, ডিপ্লোম্যাসি, ইন্টারভিউ, ডিবেট ও Band 8+ ফ্লুয়েন্সি',
        subtitleBn: 'Idioms, Collocations, Hedging, Inversion, Cleft Emphasis, Negotiation, STAR Interviews, Immigration, IELTS Upgrades & PREP Capstone',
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
