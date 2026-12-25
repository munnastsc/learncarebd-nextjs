import { ACADEMY_LABS_DATA, type AcademyLabItem } from './academyLabsData';

export type GrammarTrack = 'books' | 'foundations' | 'tenses-verbs' | 'tests';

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
    title: string;
    titleBn: string;
    subtitleBn: string;
    badge: string;
    href: string;
    track: GrammarTrack;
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

export const GRAMMAR_TOPIC_FILTERS: { id: GrammarTopicId; label: string }[] = [
    { id: 'all', label: 'সকল টপিক' },
    { id: 'tense', label: '⏳ Tense (৯/১২ সূত্র)' },
    { id: 'modals', label: '🛡️ ২২ Modal Verbs' },
    { id: 'preposition', label: '🖼️ Preposition (১০০ শিট)' },
    { id: 'pos', label: '🧊 Parts of Speech & Verbs' },
    { id: 'voice', label: '🔄 Voice & Narration' },
    { id: 'causative', label: '⚡ Causative Verbs' },
    { id: 'sentences', label: '🧩 Sentence & Paraphrase' },
    { id: 'mistakes', label: '🚫 Common Mistakes' },
    { id: 'tests', label: '🎯 টেস্ট ও AI Checker' },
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
    {
        id: 'portal-85',
        title: 'LearnCare Grammar Interactive Portal',
        titleBn: '৮৫ লেকচার + ২০০ টেস্ট (১০ সম্পূর্ণ কোর্স)',
        subtitleBn:
            'Article, Preposition, 12 Tense, Right Form of Verbs, Voice, Narration, Transformation ও Model Test — বাংলা আড়াল ও লাইভ ক্লাস মোডসহ।',
        badge: '৮৫ লেকচার + ২০০ টেস্ট',
        href: '/dashboard/grammar/editions?edition=portal',
        track: 'books',
        level: 'All Levels',
        topics: ['pos', 'preposition', 'tense', 'modals', 'voice', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'blue',
    },
    {
        id: 'giu-145',
        title: 'English Grammar in Use (145 Units)',
        titleBn: '১৪৫ ইউনিট সম্পূর্ণ ডিজিটাল বই',
        subtitleBn:
            'বিশ্ববিখ্যাত Grammar in Use-এর ১৪৫টি ইউনিটের বাংলা ব্যাখ্যা, ইনস্ট্যান্ট সার্চ, Eye-Comfort থিম ও অনুশীলনী।',
        badge: '১৪৫ ইউনিট বই',
        href: '/dashboard/grammar/editions?edition=giu',
        track: 'books',
        level: 'All Levels',
        topics: ['tense', 'modals', 'preposition', 'voice', 'sentences'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'emerald',
    },
    {
        id: 'grammar-academy-12',
        title: 'Grammar Academy (12 IELTS Chapters)',
        titleBn: '১২টি গ্রামার ও বাক্য-গঠন অধ্যায়',
        subtitleBn:
            'Sentence-Making Formulas, Duolingo-স্টাইল অনুবাদ, ওয়ার্ড-টাইল এবং স্পিকিং-মাইক প্র্যাকটিস ল্যাব।',
        badge: '১২ অধ্যায় + Mic',
        href: '/dashboard/spoken-english/grammar-academy',
        track: 'books',
        level: 'Intermediate',
        topics: ['tense', 'voice', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'violet',
    },
    {
        id: 'tense-svo-9',
        title: '9/12 Tense SVO Matrix (1-Word Method)',
        titleBn: '১ শব্দে ৯/১২ Tense বাংলা ফিল ও SVO ইঞ্জিন',
        subtitleBn:
            'শুধু Verb-এর জায়গা বদলে (I do / I am doing / I have done / I did...) মুহূর্তেই সব Tense ও বাংলা অর্থ আয়ত্ত করুন।',
        badge: '⭐ ৯-Tense ফর্মুলা',
        href: '/dashboard/spoken-english?tab=tense',
        track: 'tenses-verbs',
        level: 'Beginner',
        topics: ['tense', 'sentences'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'amber',
    },
    {
        id: 'pos-3d',
        title: '3D Parts of Speech & Word-Mark Lab',
        titleBn: '3D Parts of Speech (শব্দ ও বাক্য X-Ray)',
        subtitleBn:
            'শব্দ বা বাক্য দেখেই Noun, Verb, Adjective, Adverb চেনার জাদু, 3D ডায়াগ্রাম এবং IELTS/Spoken-এ প্রয়োগ।',
        badge: '3D + Word Mark',
        href: '/dashboard/spoken-english/pos-mastery',
        track: 'foundations',
        level: 'Beginner',
        topics: ['pos', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'emerald',
    },
    {
        id: 'preposition-100',
        title: 'Preposition 100-Sheet Visual Masterbook',
        titleBn: 'Preposition ১০০ ভিজ্যুয়াল শিট + PDF',
        subtitleBn:
            'ছবি, Preposition Circle ও বাংলা বিভক্তিসহ ৮ অধ্যায়ে সাজানো ১০০টি রঙিন A4 শিট ও পূর্ণাঙ্গ PDF বই।',
        badge: '১০০ A4 শিট',
        href: '/dashboard/spoken-english/preposition-sheets',
        track: 'foundations',
        level: 'All Levels',
        topics: ['preposition', 'tests'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'indigo',
    },
    {
        id: 'sentence-patterns-24',
        title: '24 Spoken & Written Sentence Formulas',
        titleBn: 'বাক্য গঠনের ২৪টি স্মার্ট ফর্মুলা',
        subtitleBn:
            'I feel like, Looking forward to, There is no point in, Likely to-এর মতো ২৪টি হাই-ইমপ্যাক্ট বাক্য কাঠামো।',
        badge: '২৪ ফর্মুলা',
        href: '/dashboard/spoken-english/patterns',
        track: 'foundations',
        level: 'Intermediate',
        topics: ['sentences', 'pos'],
        forSpoken: true,
        forIelts: true,
        accent: 'amber',
    },
    {
        id: 'common-mistakes-25',
        title: 'Common Mistakes Detox Lab',
        titleBn: 'বাঙালিদের ২৫+ কমন গ্রামার ভুল সংশোধন',
        subtitleBn:
            'I am agree, didn’t knew, told to me-এর মতো প্রচলিত ভুলগুলো কেন হয় ও সঠিক রূপ কী — বাংলা ব্যাখ্যা ও অডিওসহ।',
        badge: '২৫+ ভুল ফিক্স',
        href: '/dashboard/spoken-english/common-mistakes',
        track: 'foundations',
        level: 'All Levels',
        topics: ['mistakes', 'pos', 'preposition', 'tense'],
        forSpoken: true,
        forIelts: true,
        accent: 'rose',
    },
    {
        id: 'tenses-500-verbs',
        title: 'All Tenses Mega Lab & 500 Verbs Builder',
        titleBn: '১২ Tense মেগা ল্যাব ও ৫০০ Verbs বিল্ডার',
        subtitleBn:
            'V1–V5 কনজুগেশন, প্রশ্ন ও না-বোধক রূপান্তরসহ ১২টি Tense-এর পূর্ণাঙ্গ ইন্টারঅ্যাক্টিভ ল্যাব।',
        badge: '১২ Tense + ৫০০ Verbs',
        href: '/dashboard/spoken-english/academy-labs/view?file=Master_All_Tenses_Mega_Interactive_Practice_Lab.html',
        track: 'tenses-verbs',
        level: 'All Levels',
        topics: ['tense', 'pos'],
        forSpoken: true,
        forIelts: true,
        accent: 'blue',
    },
    {
        id: 'modals-22-encyclopedia',
        title: '22 Modal Verbs Mega Encyclopedia',
        titleBn: '২২টি Modal Verbs বিশ্বকোষ ও তুলনা',
        subtitleBn:
            'Can, Could, Should, Must, Have to, Would rather, Had better ও Perfect Modals-এর তুলনামূলক গাইড।',
        badge: '২২ Modal Verbs',
        href: '/dashboard/spoken-english/academy-labs/view?file=Master_All_Modal_Verbs_Mega_Encyclopedia.html',
        track: 'tenses-verbs',
        level: 'All Levels',
        topics: ['modals'],
        forSpoken: true,
        forIelts: true,
        accent: 'indigo',
    },
    {
        id: 'causative-verbs',
        title: 'Causative Verbs Master Lab',
        titleBn: 'Causative Verbs (Make, Have, Get, Let, Help)',
        subtitleBn:
            'অন্যকে দিয়ে কাজ করানোর Active/Passive রুলস, ৬০টি সহজ উদাহরণ, ৮ প্র্যাকটিস সেশন ও ৫০ নম্বরের ওয়ার্কবুক।',
        badge: '৮ সেশন + ৫০ টেস্ট',
        href: '/dashboard/spoken-english/causative-verbs',
        track: 'tenses-verbs',
        level: 'Intermediate',
        topics: ['causative', 'sentences', 'tests'],
        forSpoken: true,
        forIelts: true,
        accent: 'cyan',
    },
    {
        id: 'passive-voice-lab',
        title: 'Spoken & Academic Passive Voice Lab',
        titleBn: '৮ Tense Passive ও Get-Passive মাস্টার ল্যাব',
        subtitleBn:
            'IELTS Writing Task 1/2 এবং বাস্তব কথায় Passive Voice-এর ব্যবহার, ৫০টি প্র্যাকটিস ও স্কোরবোর্ড।',
        badge: '৮ Tense Passive',
        href: '/dashboard/spoken-english/passive-voice',
        track: 'tenses-verbs',
        level: 'Intermediate',
        topics: ['voice', 'tense', 'tests'],
        forSpoken: true,
        forIelts: true,
        accent: 'teal',
    },
    {
        id: 'grammar-practice-1000',
        title: '1,000 Grammar Test & Quiz Bank',
        titleBn: '১,০০০ গ্রামার প্রশ্ন (Easy → Hard)',
        subtitleBn:
            'টপিক ও লেভেল অনুযায়ী ফিল্টার করে প্র্যাকটিস বা Quiz দিন — প্রতিটি উত্তরের সাথে বাংলা রুল ও ব্যাখ্যা।',
        badge: '১,০০০ প্রশ্ন',
        href: '/dashboard/grammar-practice',
        track: 'tests',
        level: 'All Levels',
        topics: ['tests', 'tense', 'preposition', 'pos', 'modals', 'voice'],
        forSpoken: true,
        forIelts: true,
        featured: true,
        accent: 'indigo',
    },
    {
        id: 'live-exam-100',
        title: '100-Mark Live Exam (Tenses & Modals)',
        titleBn: '১০০ নম্বরের লাইভ পরীক্ষা (৩০ মিনিট)',
        subtitleBn:
            'টাইমারসহ ১০০টি প্রশ্ন, সাবমিট করার পর স্বয়ংক্রিয় মার্কস, কমপ্লিমেন্ট ও কোথায় ভুল হয়েছে তার Weakness Report।',
        badge: '১০০ মার্কস • ৩০ মি.',
        href: '/dashboard/spoken-english/online-test',
        track: 'tests',
        level: 'All Levels',
        topics: ['tests', 'tense', 'modals'],
        forSpoken: true,
        forIelts: true,
        accent: 'violet',
    },
    {
        id: 'paraphrase-master',
        title: 'IELTS Paraphrase & Complex Sentence Lab',
        titleBn: 'IELTS Paraphrase ও বাক্য রূপান্তর',
        subtitleBn:
            'Band 7+ Writing ও Speaking-এর জন্য সমার্থক শব্দ, Sentence Transformation ও Quiz।',
        badge: 'IELTS Band 7+',
        href: '/dashboard/paraphrase',
        track: 'foundations',
        level: 'Intermediate',
        topics: ['sentences', 'mistakes'],
        forSpoken: false,
        forIelts: true,
        accent: 'blue',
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
