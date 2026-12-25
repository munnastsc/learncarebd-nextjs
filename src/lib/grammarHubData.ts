import { ACADEMY_LABS_DATA, type AcademyLabItem } from './academyLabsData';

export type GrammarStepId = 1 | 2 | 3 | 4;

export type GrammarTopicId =
    | 'all'
    | 'pos'
    | 'preposition'
    | 'tense'
    | 'modals'
    | 'voice'
    | 'causative'
    | 'sentences'
    | 'mistakes'
    | 'tests';

export interface GrammarResourceItem {
    id: string;
    step: GrammarStepId;
    orderLabel: string;
    title: string;
    titleBn: string;
    subtitleBn: string;
    highlights: string[];
    audienceBn: string;
    badge: string;
    ctaLabel: string;
    href: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
    topics: Exclude<GrammarTopicId, 'all'>[];
    forSpoken: boolean;
    forIelts: boolean;
    featured?: boolean;
    accent: 'indigo' | 'emerald' | 'blue' | 'violet' | 'cyan' | 'teal' | 'rose' | 'amber';
}

export interface GrammarPdfSheet {
    id: string;
    titleBn: string;
    subtitleBn: string;
    badge: string;
    href: string;
    category: 'Preposition' | 'Tense' | 'Modals';
}

export interface GrammarCourseOverview {
    no: number;
    title: string;
    titleBn: string;
    slidesCount: number;
    highlights: string;
    href: string;
}

export interface GrammarStepMeta {
    step: GrammarStepId;
    tag: string;
    titleBn: string;
    goalBn: string;
    accentClass: string;
}

export interface QuickTopicDirectoryItem {
    no: string;
    topicBn: string;
    subtextBn: string;
    href: string;
    tag: string;
}

export const GRAMMAR_STEPS_META: GrammarStepMeta[] = [
    {
        step: 1,
        tag: 'ধাপ ১ · একদম শুরু (Foundation)',
        titleBn: 'শব্দ চেনা, Preposition ও বাক্য তৈরির আসল সূত্র',
        goalBn: 'ইংরেজি দুর্বল হলে এখান থেকেই শুরু করুন — আগে শব্দ, Preposition ও সহজ বাক্য গঠনের ফর্মুলা বুঝুন।',
        accentClass: 'from-emerald-600 to-teal-700',
    },
    {
        step: 2,
        tag: 'ধাপ ২ · কাল, ক্রিয়া ও বিশেষ গঠন',
        titleBn: '১২ Tense, ২২ Modal Verbs, Causative ও Passive Voice',
        goalBn: 'বাক্যের সময় (Tense), মোডাল (Can/Should/Must), অন্যকে দিয়ে কাজ করানো (Causative) ও Passive আয়ত্ত করুন।',
        accentClass: 'from-amber-600 to-orange-700',
    },
    {
        step: 3,
        tag: 'ধাপ ৩ · সম্পূর্ণ গ্রামার বই ও ৮৫ লেকচার',
        titleBn: '১০ কোর্সের ভিজ্যুয়াল পোর্টাল ও ১৪৫ ইউনিট সম্পূর্ণ বই',
        goalBn: 'একটার পর একটা সম্পূর্ণ কোর্স, স্লাইড, Grammar in Use বই ও IELTS Writing/Speaking কাঠামো শিখুন।',
        accentClass: 'from-blue-600 to-indigo-700',
    },
    {
        step: 4,
        tag: 'ধাপ ৪ · পরীক্ষা, প্রিন্ট PDF ও AI চেক',
        titleBn: '১,০০০ কুইজ, ১০০ নম্বরের লাইভ পরীক্ষা, PDF ও AI Checker',
        goalBn: 'কতটুকু শিখলেন তা পরীক্ষা দিয়ে যাচাই করুন, দুর্বলতা দেখুন, PDF ডাউনলোড করুন ও AI দিয়ে লেখা চেক করুন।',
        accentClass: 'from-violet-600 to-purple-700',
    },
];

export const GRAMMAR_TOPIC_FILTERS: { id: GrammarTopicId; label: string }[] = [
    { id: 'all', label: 'সব টপিক' },
    { id: 'pos', label: '🧊 POS ও Verbs' },
    { id: 'preposition', label: '🖼️ Preposition (১০০)' },
    { id: 'tense', label: '⏳ Tense (৯/১২)' },
    { id: 'modals', label: '🛡️ ২২ Modal Verbs' },
    { id: 'causative', label: '⚡ Causative' },
    { id: 'voice', label: '🔄 Voice ও Narration' },
    { id: 'sentences', label: '🧩 বাক্য ও Paraphrase' },
    { id: 'mistakes', label: '🚫 কমন ভুল ফিক্স' },
    { id: 'tests', label: '🎯 টেস্ট ও AI' },
];

export const GRAMMAR_QUICK_TOPIC_INDEX: QuickTopicDirectoryItem[] = [
    {
        no: '01',
        topicBn: 'Parts of Speech (Noun, Verb, Adj, Adv...)',
        subtextBn: '3D চিত্র, Word X-Ray ও Sentence Mark',
        href: '/dashboard/spoken-english/pos-mastery',
        tag: 'ভিত্তি',
    },
    {
        no: '02',
        topicBn: 'Preposition (In, On, At, Into... ১০০ শিট)',
        subtextBn: '১০০ রঙিন A4 শিট + সম্পূর্ণ PDF বই',
        href: '/dashboard/spoken-english/preposition-sheets',
        tag: '১০০ শিট',
    },
    {
        no: '03',
        topicBn: 'Article (A, An, The & Zero Article)',
        subtextBn: 'Sound Magic Trick ও ব্যতিক্রমসমূহ (৮ লেকচার)',
        href: '/dashboard/grammar/editions?edition=portal',
        tag: 'কোর্স ২',
    },
    {
        no: '04',
        topicBn: '9 / 12 Tense SVO (১ শব্দে সব Tense)',
        subtextBn: 'Verb-এর জায়গা বদলে বাংলা অর্থসহ ১২ Tense',
        href: '/dashboard/spoken-english?tab=tense',
        tag: 'সুপার ট্রিক',
    },
    {
        no: '05',
        topicBn: 'Right Form of Verbs & ৫০০ Verb ফর্ম',
        subtextBn: '২০ গোল্ডেন রুল + ৪০ Irregular Verb + V1–V5',
        href: '/dashboard/spoken-english/academy-labs/view?file=Master_All_Tenses_Mega_Interactive_Practice_Lab.html',
        tag: 'Verb ল্যাব',
    },
    {
        no: '06',
        topicBn: '22 Modal Verbs (Can, Could, Must, Had better...)',
        subtextBn: '২২টি Modal-এর বিশ্বকোষ + আলাদা প্র্যাকটিস শিট',
        href: '/dashboard/spoken-english/academy-labs/view?file=Master_All_Modal_Verbs_Mega_Encyclopedia.html',
        tag: '২২ Modal',
    },
    {
        no: '07',
        topicBn: 'Causative Verbs (Make, Have, Get, Let, Help)',
        subtextBn: '৬০ সহজ উদাহরণ, ৮ সেশন ও ৫০ টেস্ট',
        href: '/dashboard/spoken-english/causative-verbs',
        tag: '৮ সেশন',
    },
    {
        no: '08',
        topicBn: 'Passive Voice & Get-Passive (৮ Tense)',
        subtextBn: 'Spoken + IELTS Writing-এর Passive ও ৫০ টেস্ট',
        href: '/dashboard/spoken-english/passive-voice',
        tag: 'Passive',
    },
    {
        no: '09',
        topicBn: 'Narration (Direct ↔ Indirect + SON Rule)',
        subtextBn: '৫ ধরনের Sentence-এর সহজ পরিবর্তন সূত্র',
        href: '/dashboard/grammar/editions?edition=portal',
        tag: 'কোর্স ৭',
    },
    {
        no: '10',
        topicBn: 'Transformation (Simple-Complex-Compound)',
        subtextBn: 'Affirmative/Negative ও Sentence Connectors',
        href: '/dashboard/grammar/editions?edition=portal',
        tag: 'কোর্স ৮',
    },
    {
        no: '11',
        topicBn: 'Prefix, Suffix, Punctuation & Tag/WH',
        subtextBn: 'বানান, যতিচিহ্ন, Gerund/Participle ও প্রশ্ন তৈরি',
        href: '/dashboard/grammar/editions?edition=portal',
        tag: 'কোর্স ৬ ও ৯',
    },
    {
        no: '12',
        topicBn: '24 Spoken & Written Sentence Formulas',
        subtextBn: 'I feel like, Looking forward to সহ ২৪ কাঠামো',
        href: '/dashboard/spoken-english/patterns',
        tag: '২৪ সূত্র',
    },
    {
        no: '13',
        topicBn: 'Common Grammar Mistakes Detox (২৫+ ভুল)',
        subtextBn: 'বাঙালিদের নিত্যদিনের ভুল ও সঠিক ব্যবহার',
        href: '/dashboard/spoken-english/common-mistakes',
        tag: 'ভুল সংশোধন',
    },
    {
        no: '14',
        topicBn: 'IELTS Paraphrase & Band 7+ Structure',
        subtextBn: 'Synonyms, Sentence Variety ও Quiz',
        href: '/dashboard/paraphrase',
        tag: 'IELTS',
    },
    {
        no: '15',
        topicBn: '1,000 Grammar Quiz + 100-Mark Live Exam',
        subtextBn: 'টাইমার পরীক্ষা, মার্কস ও দুর্বলতা বিশ্লেষণ',
        href: '/dashboard/grammar-practice',
        tag: 'পরীক্ষা',
    },
    {
        no: '16',
        topicBn: 'AI Grammar Checker (ভুল ধরে বাংলা ব্যাখ্যা)',
        subtextBn: 'নিজের লেখা ইংরেজি টেস্ট করে Band Score দেখুন',
        href: '/dashboard/grammar?tab=ai',
        tag: 'AI চেকার',
    },
];

export const GRAMMAR_PORTAL_10_COURSES: GrammarCourseOverview[] = [
    {
        no: 1,
        title: 'Preposition Full Course',
        titleBn: 'প্রিপজিশন সম্পূর্ণ কোর্স',
        slidesCount: 13,
        highlights: 'In/On/At, Confusions ও Appropriate Preposition',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 2,
        title: 'Article Full Course',
        titleBn: 'আর্টিকেল (A, An, The & Zero)',
        slidesCount: 8,
        highlights: 'Sound Magic Trick, Uses of The ও ব্যতিক্রম',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 3,
        title: '12 Tenses + Confusions',
        titleBn: '১২ টেন্স ও কনফিউশন দূর',
        slidesCount: 22,
        highlights: 'Since/For, Has/Have/Had, Mega Cheat Sheet',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 4,
        title: 'Parts of Speech & Sentences',
        titleBn: 'পার্টস অব স্পিচ ও বাক্য',
        slidesCount: 6,
        highlights: 'Noun-Pronoun ট্রিক, Degree ও Subject-Verb Agreement',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 5,
        title: 'Right Form of Verbs',
        titleBn: 'রাইট ফর্ম অব ভার্বস',
        slidesCount: 6,
        highlights: '২০ গোল্ডেন রুল, ৪০ Irregular Verb, Active vs Passive',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 6,
        title: 'Modals, Tags & WH-Questions',
        titleBn: 'মোডাল, ট্যাগ ও WH প্রশ্ন',
        slidesCount: 6,
        highlights: 'Modals Map, Can/Could/Must ও প্রশ্ন তৈরির নিয়ম',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 7,
        title: 'Voice Change & Narration',
        titleBn: 'ভয়েস চেঞ্জ ও ন্যারেশন',
        slidesCount: 8,
        highlights: '৫-ধাপে Voice সূত্র ও SON Rule Narration',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 8,
        title: 'Transformation & Connectors',
        titleBn: 'ট্রান্সফরমেশন ও কানেক্টর',
        slidesCount: 6,
        highlights: 'Simple-Complex-Compound ও Completing Sentences',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 9,
        title: 'Prefix, Suffix & Punctuation',
        titleBn: 'প্রিফিক্স-সাফিক্স ও যতিচিহ্ন',
        slidesCount: 5,
        highlights: 'Gerund/Participle, Capitalization ও Spelling',
        href: '/dashboard/grammar/editions?edition=portal',
    },
    {
        no: 10,
        title: '30-Day Roadmap & Model Exams',
        titleBn: 'রোডম্যাপ ও ৩টি মডেল টেস্ট',
        slidesCount: 5,
        highlights: '৩০-দিনের স্টাডি প্ল্যান ও উত্তরপত্রসহ মডেল পরীক্ষা',
        href: '/dashboard/grammar/editions?edition=portal',
    },
];

export const GRAMMAR_RESOURCES: GrammarResourceItem[] = [
    // STEP 1: FOUNDATIONS
    {
        id: 'pos-3d',
        step: 1,
        orderLabel: '১.১',
        title: '3D Parts of Speech & Word-Mark Lab',
        titleBn: '৩D Parts of Speech ও শব্দ চেনার X-Ray ল্যাব',
        subtitleBn: 'বাক্যের কোন শব্দ Noun, Verb, Adjective বা Adverb তা চোখে আঙুল দিয়ে চেনার কৌশল।',
        highlights: ['৮টি POS-এর 3D ডায়াগ্রাম', 'Sentence Mark অনুশীলন', 'Spoken ও IELTS প্রয়োগ'],
        audienceBn: 'শুরু করার ১নং ধাপ',
        badge: '🧊 3D + Word Mark',
        ctaLabel: 'POS ল্যাব খুলুন',
        href: '/dashboard/spoken-english/pos-mastery',
        level: 'Beginner',
        topics: ['pos', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'emerald',
    },
    {
        id: 'preposition-100',
        step: 1,
        orderLabel: '১.২',
        title: 'Preposition 100-Sheet Visual Masterbook',
        titleBn: 'Preposition ১০০ রঙিন ভিজ্যুয়াল শিট + PDF বই',
        subtitleBn: 'In, On, At, Into, Through-এর ছবি ও বাংলা বিভক্তিসহ ৮ অধ্যায়ে ১০০টি A4 শিট।',
        highlights: ['১–১০ পাতা ফ্রি প্রিভিউ', 'Preposition Circle সূত্র', '১০০ পাতার PDF ডাউনলোড'],
        audienceBn: 'ছবি দেখে সহজ শিক্ষা',
        badge: '🖼️ ১০০ A4 শিট',
        ctaLabel: 'Preposition শিট পড়ুন',
        href: '/dashboard/spoken-english/preposition-sheets',
        level: 'All Levels',
        topics: ['preposition', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'indigo',
    },
    {
        id: 'sentence-patterns-24',
        step: 1,
        orderLabel: '১.৩',
        title: '24 Spoken & Written Sentence Formulas',
        titleBn: 'বাক্য গঠনের ২৪টি স্মার্ট ফর্মুলা (Bangla ↔ English)',
        subtitleBn: 'মুখস্থ ছাড়াই বড় ও সুন্দর ইংরেজি বাক্য বানানোর ২৪টি রেডিমেড ফর্মুলা।',
        highlights: ['I feel like / Looking forward to', 'ইন্টারঅ্যাক্টিভ Sentence Builder', 'অডিও উচ্চারণসহ উদাহরণ'],
        audienceBn: 'দ্রুত বাক্য তৈরির সূত্র',
        badge: '🧩 ২৪ ফর্মুলা',
        ctaLabel: '২৪ সূত্র দেখুন',
        href: '/dashboard/spoken-english/patterns',
        level: 'Intermediate',
        topics: ['sentences', 'pos'],
        forSpoken: true,
        forIelts: true,
        accent: 'amber',
    },
    {
        id: 'common-mistakes-25',
        step: 1,
        orderLabel: '১.৪',
        title: 'Common Mistakes Detox Lab',
        titleBn: 'বাঙালিদের ২৫+ কমন গ্রামার ভুল সংশোধন ল্যাব',
        subtitleBn: 'I am agree, didn’t knew, told to me — এমন ভুল কেন হয় এবং সঠিক কী হবে তার সহজ ব্যাখ্যা।',
        highlights: ['❌ ভুল বনাম ✅ সঠিক তুলনা', 'বাংলায় কারণ ব্যাখ্যা', 'দ্রুত সংশোধন Quiz'],
        audienceBn: 'ভুল এড়ানোর গাইড',
        badge: '🚫 ২৫+ ভুল ফিক্স',
        ctaLabel: 'ভুল সংশোধন করুন',
        href: '/dashboard/spoken-english/common-mistakes',
        level: 'All Levels',
        topics: ['mistakes', 'pos', 'preposition', 'tense'],
        forSpoken: true,
        forIelts: true,
        accent: 'rose',
    },

    // STEP 2: TENSE, MODALS, CAUSATIVE & VOICE
    {
        id: 'tense-svo-9',
        step: 2,
        orderLabel: '২.১',
        title: '9/12 Tense SVO Matrix (1-Word Method)',
        titleBn: '১ শব্দে ৯/১২ Tense বাংলা ফিল ও SVO ইঞ্জিন',
        subtitleBn: 'I do (করি) → I am doing (করছি) → I have done (করেছি) — মাত্র ১টি শব্দ বদলেই সব Tense!',
        highlights: ['৯টি কোর + ১২টি পূর্ণ Tense', 'বাংলা অর্থ ফিল করার কৌশল', 'Subject-Verb-Object চাকা'],
        audienceBn: 'Tense মনে রাখার জাদু',
        badge: '⭐ ৯-Tense ফর্মুলা',
        ctaLabel: '৯-Tense স্টুডিও খুলুন',
        href: '/dashboard/spoken-english?tab=tense',
        level: 'Beginner',
        topics: ['tense', 'sentences'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'amber',
    },
    {
        id: 'tenses-500-verbs',
        step: 2,
        orderLabel: '২.২',
        title: 'All Tenses Mega Lab & 500 Verbs Builder',
        titleBn: '১২ Tense মেগা প্র্যাকটিস ল্যাব ও ৫০০ Verbs বিল্ডার',
        subtitleBn: '৫০০টি প্রয়োজনীয় Verb-এর V1–V5 রূপান্তর ও ১২টি Tense-এ বাক্য বানানোর ওয়ার্কশপ।',
        highlights: ['৫০০ Verbs কনজুগেশন', 'Positive / Negative / Question', 'বাস্তব অনুশীলন কার্ড'],
        audienceBn: 'Verb ও Tense মাস্টারি',
        badge: '🎯 ১২ Tense + ৫০০ Verbs',
        ctaLabel: 'Tense ল্যাব ওপেন করুন',
        href: '/dashboard/spoken-english/academy-labs/view?file=Master_All_Tenses_Mega_Interactive_Practice_Lab.html',
        level: 'All Levels',
        topics: ['tense', 'pos'],
        forSpoken: true,
        forIelts: true,
        accent: 'blue',
    },
    {
        id: 'modals-22-encyclopedia',
        step: 2,
        orderLabel: '২.৩',
        title: '22 Modal Verbs Mega Encyclopedia',
        titleBn: '২২টি Modal Verbs বিশ্বকোষ ও তুলনা',
        subtitleBn: 'Can, Could, Should, Must, Have to, Used to, Had better, Would rather — সব Modal একসাথে।',
        highlights: ['২২টি Modal ও Semi-Modal', 'May vs Might ও Should vs Must', 'Should have / Could have + V3'],
        audienceBn: 'Modals-এর পূর্ণ গাইড',
        badge: '🛡️ ২২ Modal Verbs',
        ctaLabel: 'Modal বিশ্বকোষ দেখুন',
        href: '/dashboard/spoken-english/academy-labs/view?file=Master_All_Modal_Verbs_Mega_Encyclopedia.html',
        level: 'All Levels',
        topics: ['modals'],
        forSpoken: true,
        forIelts: true,
        accent: 'indigo',
    },
    {
        id: 'causative-verbs',
        step: 2,
        orderLabel: '২.৪',
        title: 'Causative Verbs Master Lab',
        titleBn: 'Causative Verbs (Make, Have, Get, Let, Help)',
        subtitleBn: 'নিজে না করে অন্যকে দিয়ে কাজ করানোর সহজ বাংলা সূত্র, ৬০টি ছোট বাক্য ও ৮ প্র্যাকটিস সেশন।',
        highlights: ['Active ও Passive সূত্র', '৮টি আলাদা প্র্যাকটিস সেশন', '৫০ নম্বরের ওয়ার্কবুক টেস্ট'],
        audienceBn: 'Spoken ও পরীক্ষা',
        badge: '⚡ ৮ সেশন + ৫০ টেস্ট',
        ctaLabel: 'Causative অনুশীলন করুন',
        href: '/dashboard/spoken-english/causative-verbs',
        level: 'Intermediate',
        topics: ['causative', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        accent: 'cyan',
    },
    {
        id: 'passive-voice-lab',
        step: 2,
        orderLabel: '২.৫',
        title: 'Spoken & Academic Passive Voice Lab',
        titleBn: '৮ Tense Passive ও Get-Passive মাস্টার ল্যাব',
        subtitleBn: 'কথায় ও IELTS Writing Task 1/2-এ Passive Voice ব্যবহারের সহজ ধাপ ও ৫০ টেস্ট।',
        highlights: ['৮ Tense-এর Active ↔ Passive', 'ইনফরমাল Get-Passive ব্যবহার', '৫০ প্রশ্নের লাইভ স্কোরবোর্ড'],
        audienceBn: 'Writing + Spoken',
        badge: '🔄 ৮ Tense Passive',
        ctaLabel: 'Passive ল্যাব খুলুন',
        href: '/dashboard/spoken-english/passive-voice',
        level: 'Intermediate',
        topics: ['voice', 'tense', 'tests'],
        forSpoken: true,
        forIelts: true,
        accent: 'teal',
    },

    // STEP 3: FULL BOOKS & 10-COURSE PORTAL
    {
        id: 'portal-85',
        step: 3,
        orderLabel: '৩.১',
        title: 'LearnCare Grammar Interactive Portal',
        titleBn: '১০ সম্পূর্ণ কোর্স: ৮৫ ভিজ্যুয়াল লেকচার + ২০০ টেস্ট',
        subtitleBn: 'নোটবুক-স্টাইল ৮৫টি পরিষ্কার স্লাইড, ১৬০ MCQ + ৪০ লিখে প্র্যাকটিস, বাংলা আড়াল ও লাইভ ক্লাস মোড।',
        highlights: ['Preposition, Article, Tense, RFV', 'Voice, Narration, Transformation', 'Prefix-Suffix ও ৩ মডেল টেস্ট'],
        audienceBn: 'স্কুল–কলেজ থেকে চাকুরি',
        badge: '📚 ৮৫ লেকচার + ২০০ টেস্ট',
        ctaLabel: '৮৫ লেকচার পোর্টাল খুলুন',
        href: '/dashboard/grammar/editions?edition=portal',
        level: 'All Levels',
        topics: ['pos', 'preposition', 'tense', 'modals', 'voice', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'blue',
    },
    {
        id: 'giu-145',
        step: 3,
        orderLabel: '৩.২',
        title: 'English Grammar in Use (145 Units)',
        titleBn: 'English Grammar in Use (১৪৫ ইউনিট সম্পূর্ণ বই)',
        subtitleBn: 'বিশ্বসেরা Grammar বইয়ের ১৪৫টি ইউনিটের বাংলা ব্যাখ্যা, ইনস্ট্যান্ট সার্চ ও Eye-Comfort থিম।',
        highlights: ['১৪৫টি পূর্ণাঙ্গ ইউনিট', 'ইউনিট সার্চ ও অগ্রগতি ট্র্যাকার', 'Off-White ও Night রিডিং মোড'],
        audienceBn: 'সেলফ-স্টাডি মূল বই',
        badge: '📘 ১৪৫ ইউনিট বই',
        ctaLabel: '১৪৫ ইউনিট বই পড়ুন',
        href: '/dashboard/grammar/editions?edition=giu',
        level: 'All Levels',
        topics: ['tense', 'modals', 'preposition', 'voice', 'sentences'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'emerald',
    },
    {
        id: 'grammar-academy-12',
        step: 3,
        orderLabel: '৩.৩',
        title: 'Grammar Academy (12 IELTS Chapters)',
        titleBn: 'Grammar Academy (১২ অধ্যায় + অনুবাদ ও Mic ল্যাব)',
        subtitleBn: 'Sentence-Making রুলস, ওয়ার্ড-টাইল সাজানো এবং মাইকে ইংরেজি বলে প্র্যাকটিস করার ১২ অধ্যায়।',
        highlights: ['১২ অধ্যায়ের নোট ও ফর্মুলা', 'Duolingo-স্টাইল বাক্য সাজানো', 'AI মাইক উচ্চারণ পরীক্ষা'],
        audienceBn: 'IELTS + Spoken সমন্বয়',
        badge: '🎓 ১২ অধ্যায় + Mic',
        ctaLabel: 'অ্যাকাডেমি অধ্যায় দেখুন',
        href: '/dashboard/spoken-english/grammar-academy',
        level: 'Intermediate',
        topics: ['tense', 'voice', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'violet',
    },
    {
        id: 'paraphrase-master',
        step: 3,
        orderLabel: '৩.৪',
        title: 'IELTS Paraphrase & Complex Sentence Lab',
        titleBn: 'IELTS Paraphrase ও Complex বাক্য মাস্টার',
        subtitleBn: 'IELTS Writing ও Speaking-এ একই কথাকে স্মার্ট ও Band 7+ বাক্যে রূপান্তরের ট্রেনিং।',
        highlights: ['Academic Synonyms ব্যাংক', 'বাক্য রূপান্তর অনুশীলন', 'Band 7+ Vocabulary Quiz'],
        audienceBn: 'IELTS Band 7+ টার্গেট',
        badge: '🚀 IELTS Band 7+',
        ctaLabel: 'Paraphrase ল্যাব খুলুন',
        href: '/dashboard/paraphrase',
        level: 'Intermediate',
        topics: ['sentences', 'mistakes'],
        forSpoken: false,
        forIelts: true,
        accent: 'blue',
    },

    // STEP 4: EXAMS, QUIZZES & CHECKER
    {
        id: 'grammar-practice-1000',
        step: 4,
        orderLabel: '৪.১',
        title: '1,000 Grammar Test & Quiz Bank',
        titleBn: '১,০০০ গ্রামার প্রশ্ন ব্যাংক (Easy → Medium → Hard)',
        subtitleBn: 'টপিক ও কঠিনতা অনুযায়ী বাছাই করে Quiz দিন — প্রতিটি প্রশ্নে ভুল হলে বাংলা Rule দেখাবে।',
        highlights: ['১,০০০ বাছাইকৃত প্রশ্ন', 'টপিক ও লেভেল ফিল্টার', 'প্রতি উত্তরে বাংলায় Rule'],
        audienceBn: 'সবচেয়ে বড় Quiz ব্যাংক',
        badge: '🏆 ১,০০০ প্রশ্ন',
        ctaLabel: 'Quiz শুরু করুন',
        href: '/dashboard/grammar-practice',
        level: 'All Levels',
        topics: ['tests', 'tense', 'preposition', 'pos', 'modals', 'voice'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'indigo',
    },
    {
        id: 'live-exam-100',
        step: 4,
        orderLabel: '৪.২',
        title: '100-Mark Live Exam (Tenses & Modals)',
        titleBn: '১০০ নম্বরের লাইভ পরীক্ষা (৩০ মিনিট + দুর্বলতা রিপোর্ট)',
        subtitleBn: '৩০ মিনিটের টাইমারে ১০০ প্রশ্নের পরীক্ষা দিয়ে জেনে নিন কোন Tense বা Modal-এ আপনার দুর্বলতা।',
        highlights: ['৩০ মিনিটের রিয়েল টাইমার', 'সাবমিটের সাথে সাথে মার্কস', 'কোন বিষয়ে ভুল তার রিপোর্ট'],
        audienceBn: 'পূর্ণাঙ্গ মূল্যায়ন',
        badge: '⏱️ ১০০ মার্কস • ৩০ মি.',
        ctaLabel: 'লাইভ পরীক্ষা দিন',
        href: '/dashboard/spoken-english/online-test',
        level: 'All Levels',
        topics: ['tests', 'tense', 'modals'],
        forSpoken: true,
        forIelts: true,
        accent: 'violet',
    },
];

export const GRAMMAR_PDF_SHEETS: GrammarPdfSheet[] = [
    {
        id: 'pdf-preposition-100',
        titleBn: 'Preposition ১০০ পাতার পূর্ণাঙ্গ ভিজ্যুয়াল বই',
        subtitleBn: 'সার্কেল ডায়াগ্রাম, বাংলা বিভক্তি, সময়, স্থান ও Appropriate Preposition',
        badge: '১০০ পাতা PDF',
        href: '/academy-labs/pdfs/LearnCare_Academy_100_Preposition_Visual_Masterbook.pdf',
        category: 'Preposition',
    },
    {
        id: 'pdf-tenses-been-being',
        titleBn: 'Present Simple, Perfect & Been vs Being লেকচার শিট',
        subtitleBn: 'Spoken ও Grammar-এর সবচেয়ে জরুরি পার্থক্যগুলোর মাস্টার নোট',
        badge: 'Master Sheet PDF',
        href: '/academy-labs/pdfs/Master English Lecture Sheet_ Present Simple, Present Perfect & Been vs Being.pdf',
        category: 'Tense',
    },
    {
        id: 'pdf-modals-masterbook',
        titleBn: 'Daily Spoken Modal Verbs Mega Masterbook',
        subtitleBn: '২২টি Modal ও Semi-Modal-এর ব্যবহারিক উদাহরণসহ মেগা পিডিএফ',
        badge: 'Modal Mega PDF',
        href: '/academy-labs/pdfs/LearnCare Academy - Daily Spoken Modal Verbs Mega Masterbook.pdf',
        category: 'Modals',
    },
    {
        id: 'pdf-present-indefinite',
        titleBn: 'Present Indefinite Tense Master Sheet',
        subtitleBn: 'অভ্যাস, সত্য ও 3rd Person নিয়মসহ প্রিন্ট-রেডি শিট',
        badge: 'Tense PDF',
        href: '/academy-labs/pdfs/LearnCare Academy - Present Indefinite Master Sheet.pdf',
        category: 'Tense',
    },
    {
        id: 'pdf-past-indefinite',
        titleBn: 'Past Indefinite Tense Master Sheet',
        subtitleBn: 'V2 Verb ও Did দিয়ে প্রশ্ন-উত্তর প্র্যাকটিস শিট',
        badge: 'Tense PDF',
        href: '/academy-labs/pdfs/LearnCare Academy - Past Indefinite Master Sheet.pdf',
        category: 'Tense',
    },
    {
        id: 'pdf-future-indefinite',
        titleBn: 'Future Indefinite Tense Master Sheet',
        subtitleBn: 'Will বনাম Be going to ব্যবহারের প্রিন্টেবল নোট',
        badge: 'Tense PDF',
        href: '/academy-labs/pdfs/LearnCare Academy - Future Indefinite Master Sheet.pdf',
        category: 'Tense',
    },
    {
        id: 'pdf-modal-can',
        titleBn: "Modal 'Can' Master Sheet",
        subtitleBn: 'সামর্থ্য ও অনুমতি প্রকাশের বিস্তারিত নোট',
        badge: 'Modal PDF',
        href: '/academy-labs/pdfs/LearnCare Academy - Modal \'Can\' Master Sheet.pdf',
        category: 'Modals',
    },
];

export function getGrammarTensesSheets(): AcademyLabItem[] {
    return ACADEMY_LABS_DATA.filter((item) => item.category === 'tenses');
}

export function getGrammarModalsSheets(): AcademyLabItem[] {
    return ACADEMY_LABS_DATA.filter((item) => item.category === 'modals');
}
