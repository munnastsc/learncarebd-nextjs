export type PosTagKey =
    | 'noun'
    | 'pronoun'
    | 'verb'
    | 'adjective'
    | 'adverb'
    | 'preposition'
    | 'conjunction'
    | 'interjection'
    | 'article';

export interface PosStyleMeta {
    key: PosTagKey;
    label: string;
    labelBn: string;
    bg: string;
    border: string;
    text: string;
    badge: string;
    cube3d: string;
}

export const POS_STYLES: Record<PosTagKey, PosStyleMeta> = {
    noun: {
        key: 'noun',
        label: 'Noun',
        labelBn: 'বিশেষ্য (নাম)',
        bg: 'bg-blue-50',
        border: 'border-blue-300',
        text: 'text-blue-900',
        badge: 'bg-blue-600 text-white',
        cube3d: 'from-blue-500 to-indigo-600 shadow-blue-200',
    },
    pronoun: {
        key: 'pronoun',
        label: 'Pronoun',
        labelBn: 'সর্বনাম',
        bg: 'bg-indigo-50',
        border: 'border-indigo-300',
        text: 'text-indigo-900',
        badge: 'bg-indigo-600 text-white',
        cube3d: 'from-indigo-500 to-violet-600 shadow-indigo-200',
    },
    verb: {
        key: 'verb',
        label: 'Verb',
        labelBn: 'ক্রিয়া (কাজ)',
        bg: 'bg-rose-50',
        border: 'border-rose-300',
        text: 'text-rose-900',
        badge: 'bg-rose-600 text-white',
        cube3d: 'from-rose-500 to-pink-600 shadow-rose-200',
    },
    adjective: {
        key: 'adjective',
        label: 'Adjective',
        labelBn: 'বিশেষণ (গুণ/দোষ)',
        bg: 'bg-amber-50',
        border: 'border-amber-300',
        text: 'text-amber-950',
        badge: 'bg-amber-500 text-slate-950',
        cube3d: 'from-amber-400 to-orange-500 shadow-amber-200',
    },
    adverb: {
        key: 'adverb',
        label: 'Adverb',
        labelBn: 'ক্রিয়া-বিশেষণ (ধরন/সময়)',
        bg: 'bg-emerald-50',
        border: 'border-emerald-300',
        text: 'text-emerald-950',
        badge: 'bg-emerald-600 text-white',
        cube3d: 'from-emerald-500 to-teal-600 shadow-emerald-200',
    },
    preposition: {
        key: 'preposition',
        label: 'Preposition',
        labelBn: 'অবস্থান/সংযোগ শব্দ',
        bg: 'bg-purple-50',
        border: 'border-purple-300',
        text: 'text-purple-950',
        badge: 'bg-purple-600 text-white',
        cube3d: 'from-purple-500 to-fuchsia-600 shadow-purple-200',
    },
    conjunction: {
        key: 'conjunction',
        label: 'Conjunction',
        labelBn: 'সংযোজক (ব্রিজ)',
        bg: 'bg-cyan-50',
        border: 'border-cyan-300',
        text: 'text-cyan-950',
        badge: 'bg-cyan-600 text-white',
        cube3d: 'from-cyan-500 to-sky-600 shadow-cyan-200',
    },
    interjection: {
        key: 'interjection',
        label: 'Interjection',
        labelBn: 'আবেগসূচক শব্দ',
        bg: 'bg-pink-50',
        border: 'border-pink-300',
        text: 'text-pink-950',
        badge: 'bg-pink-600 text-white',
        cube3d: 'from-pink-500 to-rose-500 shadow-pink-200',
    },
    article: {
        key: 'article',
        label: 'Article / Det.',
        labelBn: 'নির্দেশক (a/an/the)',
        bg: 'bg-slate-100',
        border: 'border-slate-300',
        text: 'text-slate-800',
        badge: 'bg-slate-700 text-white',
        cube3d: 'from-slate-500 to-slate-700 shadow-slate-200',
    },
};

export interface PosPillarDetail {
    key: PosTagKey;
    icon: string;
    nameEn: string;
    nameBn: string;
    simpleHookBn: string;
    wordClueBn: string;
    sentenceClueBn: string;
    examples: Array<{ word: string; bn: string; sampleEn: string }>;
    spokenUseBn: string;
    ieltsUseBn: string;
}

export const POS_8_PILLARS: PosPillarDetail[] = [
    {
        key: 'noun',
        icon: '📦',
        nameEn: 'Noun',
        nameBn: 'যেকোনো নাম, বস্তু, স্থান বা ধারণা',
        simpleHookBn: 'চোখে যা দেখো বা অনুভব করো যার নাম আছে — সেটাই Noun!',
        wordClueBn: '-tion, -sion, -ment, -ness, -ity, -ance, -ence, -er/-or, -ship, -hood থাকলে প্রায়ই Noun হয়।',
        sentenceClueBn: 'Subject/Object স্থানে অথবা Article (a/an/the), Possessive (my/his) ও Preposition-এর পর বসে।',
        examples: [
            { word: 'Decision', bn: 'সিদ্ধান্ত', sampleEn: 'Good preparation leads to success.' },
            { word: 'Confidence', bn: 'আত্মবিশ্বাস', sampleEn: 'Her confidence impressed everyone.' },
            { word: 'Teacher', bn: 'শিক্ষক', sampleEn: 'Our teacher explains clearly.' },
        ],
        spokenUseBn: 'I need advice (Noun) — "I need advise" নয়!',
        ieltsUseBn: 'IELTS Writing Task 1-এ Verb-কে Noun-এ নিলে (rose → a rise) Band 7.5+ স্কোর দ্রুত বাড়ে।',
    },
    {
        key: 'pronoun',
        icon: '🪪',
        nameEn: 'Pronoun',
        nameBn: 'Noun-এর বদলে বসা শর্টকাট শব্দ',
        simpleHookBn: 'বারবার রহিম-করিম না বলে I, You, He, She, They, It, Mine, Who বলাই Pronoun!',
        wordClueBn: 'I, me, my, mine, myself | he, him, his | they, them, their | who, which, someone।',
        sentenceClueBn: 'Verb-এর ঠিক আগে (Subject: He) অথবা Verb/Preposition-এর ঠিক পরে (Object: him/us) বসে।',
        examples: [
            { word: 'Theirs', bn: 'তাদেরটা', sampleEn: 'This notebook is mine, not yours.' },
            { word: 'Herself', bn: 'নিজেই (সে)', sampleEn: 'She prepared the slide herself.' },
            { word: 'Everything', bn: 'সবকিছু', sampleEn: 'Everything depends on your effort.' },
        ],
        spokenUseBn: '"Give I" নয়, Verb-এর পর সবসময় Object Pronoun ("Give me") বলতে হয়।',
        ieltsUseBn: 'Cohesion & Reference-এ একই Noun না পুনরাবৃত্তি করে it/they/these ব্যবহারে ভালো মার্ক আসে।',
    },
    {
        key: 'verb',
        icon: '⚡',
        nameEn: 'Verb',
        nameBn: 'কাজ করা, হওয়া বা অবস্থা বোঝানো (Sentence-এর ইঞ্জিন)',
        simpleHookBn: 'বাক্যের প্রাণ হলো Verb! কোনো কাজ (speak, write) বা হওয়া (am, is, became) মানেই Verb।',
        wordClueBn: '-ate (create), -ize/-ise (organize), -ify (beautify), -en (strengthen) এবং V1/V2/V3/V-ing রূপ থাকে।',
        sentenceClueBn: 'Subject-এর ঠিক পরে, Auxiliary/Modal (can/will/should)-এর পরে অথবা "to + ___"-এ বসে।',
        examples: [
            { word: 'Organize', bn: 'সাজানো', sampleEn: 'Please organize your study routine.' },
            { word: 'Simplify', bn: 'সহজ করা', sampleEn: 'Examples simplify hard rules.' },
            { word: 'Achieve', bn: 'অর্জন করা', sampleEn: 'Consistent work helps us achieve goals.' },
        ],
        spokenUseBn: 'সময় (Tense) পাল্টাতে হলে শুধু Verb Slot বদলালেই (do → did → will do) ৯০% কথা বলা যায়!',
        ieltsUseBn: 'Academic Verbs (demonstrate, illustrate, indicate) ব্যবহারে Writing ও Speaking সমৃদ্ধ হয়।',
    },
    {
        key: 'adjective',
        icon: '🎨',
        nameEn: 'Adjective',
        nameBn: 'Noun/Pronoun কেমন, কতটা বা কোন রঙের তা বোঝায়',
        simpleHookBn: 'Noun-কে প্রশ্ন করো "কেমন?" — যে উত্তর পাবে সেটাই Adjective (smart, fluent, big)!',
        wordClueBn: '-ful (useful), -less (careless), -ous (famous), -ive (active), -able (reliable), -al (natural), -ic (basic)।',
        sentenceClueBn: 'Article ও Noun-এর মাঝখানে (a [smart] boy) অথবা Be/Feel/Look Verb-এর পরে (She looks [happy])।',
        examples: [
            { word: 'Fluency vs Fluent', bn: 'সাবলীল (Adj)', sampleEn: 'She is a fluent English speaker.' },
            { word: 'Remarkable', bn: 'অসাধারণ', sampleEn: 'Karim showed remarkable progress.' },
            { word: 'Essential', bn: 'অত্যাবশ্যক', sampleEn: 'Daily practice is essential for learners.' },
        ],
        spokenUseBn: '"She is beauty" নয়, Be Verb-এর পর "She is beautiful" (Adjective) বলতে হয়!',
        ieltsUseBn: 'Good/Bad-এর বদলে Remarkable, Crucial, Substantial ব্যবহারে IELTS Band 8+ ওঠে।',
    },
    {
        key: 'adverb',
        icon: '⏱️',
        nameEn: 'Adverb',
        nameBn: 'কাজটা কীভাবে, কখন বা কতটুকু হচ্ছে তা বলে',
        simpleHookBn: 'Verb-কে প্রশ্ন করো "কীভাবে / কখন / কোথায়?" — উত্তর মানেই Adverb (quickly, daily, very)!',
        wordClueBn: 'সাধারণত Adjective + ly (fluent + ly = fluently), অথবা always, often, very, too, quite, yesterday।',
        sentenceClueBn: 'Verb-এর পর (speaks [fluently]), Adjective-এর আগে ([very] smart), অথবা Sentence-এর শুরুতে ([Actually], I agree)।',
        examples: [
            { word: 'Fluently', bn: 'সাবলীলভাবে', sampleEn: 'Nadia speaks English fluently.' },
            { word: 'Dramatically', bn: 'নাটকীয়ভাবে / ব্যাপকহারে', sampleEn: 'Scores improved dramatically this month.' },
            { word: 'Extremely', bn: 'অত্যন্ত', sampleEn: 'That exercise was extremely helpful.' },
        ],
        spokenUseBn: '"He drives careful" নয় — Verb-কে বর্ণনা করতে "drives carefully" (Adverb) বলতে হবে!',
        ieltsUseBn: 'Writing Task 1-এ "increased steadily / sharply / slightly" লিখলে ট্রেন্ড বর্ণনা নিখুঁত হয়।',
    },
    {
        key: 'preposition',
        icon: '📍',
        nameEn: 'Preposition',
        nameBn: 'স্থান, সময় ও দিকের সম্পর্ক যুক্তকারী শব্দ',
        simpleHookBn: 'Noun কোথায়, কখন বা কোন দিকে আছে তার ঠিকানা বলে দেয় (in, on, at, under, to, from)!',
        wordClueBn: 'ছোট অবস্থানসূচক শব্দ: in, on, at, into, onto, through, across, beside, between, during, since, for।',
        sentenceClueClue: '',
        sentenceClueBn: 'সবসময় একটি Noun বা Pronoun (অথবা V-ing)-এর ঠিক আগে বসে সম্পর্ক তৈরি করে।',
        examples: [
            { word: 'Through', bn: 'ভেতর দিয়ে', sampleEn: 'The train passed through the tunnel.' },
            { word: 'Between', bn: 'দুয়ের মাঝে', sampleEn: 'Sit between Tariq and Rafi.' },
            { word: 'During', bn: 'চলাকালীন', sampleEn: 'Stay calm during the interview.' },
        ],
        spokenUseBn: 'ভুল Preposition (in vs on vs at) ঠিক হলেই Sentence-এর অর্থ একদম পরিষ্কার শোনায়।',
        ieltsUseBn: 'IELTS Task 1-এ "rose from 20% to 65% by 2024" নির্ভুল Grammar-এর মূল চাবিকাঠি।',
    } as unknown as PosPillarDetail,
    {
        key: 'conjunction',
        icon: '🔗',
        nameEn: 'Conjunction',
        nameBn: 'দুই শব্দ বা দুটি বাক্যকে যুক্ত করে (বাক্যের ব্রিজ)',
        simpleHookBn: 'ছোট ছোট বাক্যকে লম্বা ও স্মার্ট বাক্যে জুড়ে দেওয়ার সেতুই Conjunction (and, but, because, although)!',
        wordClueBn: 'FANBOYS (for, and, nor, but, or, yet, so) এবং because, although, though, unless, while, if, since।',
        sentenceClueBn: 'দুটি Sentence বা দুটি সমান Word-এর মাঝখানে বসে অথবা Complex Clause-এর শুরুতে বসে।',
        examples: [
            { word: 'Although', bn: 'যদিও', sampleEn: 'Although it rained, we reached on time.' },
            { word: 'Because', bn: 'কারণ', sampleEn: 'Practice daily because fluency takes time.' },
            { word: 'Unless', bn: 'যদি না', sampleEn: 'You will forget unless you revise.' },
        ],
        spokenUseBn: 'ছোট বাক্য জোড়া দিয়ে টানা ৩০ সেকেন্ড–১ মিনিট কথা বলার গোপন অস্ত্র হলো Conjunction!',
        ieltsUseBn: 'IELTS Writing & Speaking-এ Complex Sentence ছাড়া Band 7+ পাওয়া অসম্ভব।',
    },
    {
        key: 'interjection',
        icon: '📢',
        nameEn: 'Interjection',
        nameBn: 'হঠাৎ মনের আবেগ, আনন্দ বা বিস্ময় প্রকাশের শব্দ',
        simpleHookBn: 'খুশি, অবাক বা দুঃখের ঝটপট প্রতিক্রিয়াই Interjection (Wow!, Oh!, Alas!, Bravo!)।',
        wordClueBn: 'সাধারণত শেষে বিস্ময়সূচক চিহ্ন (!) বা কমা (,) থাকে: Wow!, Hey!, Oops!, Hurrah!, Well!।',
        sentenceClueBn: 'সবসময় Sentence-এর একেবারে শুরুতে স্বাধীনভাবে বসে, বাকি Grammar-এর সাথে জড়ায় না।',
        examples: [
            { word: 'Wow!', bn: 'বাহ! দারুণ!', sampleEn: 'Wow! Your pronunciation improved fast.' },
            { word: 'Oops!', bn: 'ইশ! ভুল হলো!', sampleEn: 'Oops! I forgot my notebook.' },
            { word: 'Bravo!', bn: 'সাবাশ!', sampleEn: 'Bravo! You completed all 100 modules!' },
        ],
        spokenUseBn: 'কথোপকথনে প্রাণ আনে — রোবটের মতো না বলে Wow!, Honestly!, Wait! দিয়ে শুরু করলে Native শোনায়।',
        ieltsUseBn: 'Speaking Part 1-এ "Well, honestly speaking..." ব্যবহার করে Natural Response শুরু করা যায়।',
    },
];

// Clean up any accidental unused property from object literal above
POS_8_PILLARS.forEach((p) => {
    delete (p as unknown as Record<string, unknown>).sentenceClueClue;
});

export interface WordSuffixRule {
    pos: PosTagKey;
    endings: string[];
    trickBn: string;
    examples: string[];
    trapWarningBn?: string;
}

export const WORD_SUFFIX_RULES: WordSuffixRule[] = [
    {
        pos: 'noun',
        endings: ['-tion / -sion', '-ment', '-ness', '-ity', '-ance / -ence', '-er / -or / -ist', '-ship / -hood'],
        trickBn: 'শব্দের শেষে এই চিহ্নগুলো দেখলেই বুঝবেন ৯৫% ক্ষেত্রে এটি একটি নাম বা ধারণা (Noun)!',
        examples: ['education', 'decision', 'development', 'happiness', 'creativity', 'confidence', 'speaker', 'friendship'],
    },
    {
        pos: 'verb',
        endings: ['-ate', '-ize / -ise', '-ify', '-en', '+ -ing / -ed / -s forms'],
        trickBn: 'এই Suffix দেখলেই বুঝবেন শব্দটি কোনো "কাজ করা বা করানো" বোঝাচ্ছে (Verb)!',
        examples: ['create', 'motivate', 'organize', 'simplify', 'strengthen', 'sharpen', 'improved', 'speaking'],
    },
    {
        pos: 'adjective',
        endings: ['-ful', '-less', '-ous', '-ive', '-able / -ible', '-al', '-ic', '-ish', '-y'],
        trickBn: 'কোনো Noun-এর গুণ/অবস্থা/যোগ্যতা বোঝাতে শব্দের শেষে এগুলো বসে (Adjective)!',
        examples: ['useful', 'careless', 'famous', 'creative', 'reliable', 'natural', 'scientific', 'sunny', 'friendly'],
        trapWarningBn: '⚠️ সতর্কতা: Noun + ly (friendly, lovely, lonely, monthly) দেখতে -ly মনে হলেও আসলে Adjective, Adverb নয়!',
    },
    {
        pos: 'adverb',
        endings: ['Adjective + ly', '-ward(s)', '-wise'],
        trickBn: 'Adjective-এর সাথে -ly যোগ হলে ("কীভাবে" বোঝালে) সেটি Adverb হয়ে যায়!',
        examples: ['fluently', 'quickly', 'confidently', 'dramatically', 'forward', 'otherwise'],
        trapWarningBn: '⚠️ ব্যতিক্রম: fast, hard, well, late — এদের শেষে -ly না থাকলেও Adverb হিসেবে বসে ("He works hard / runs fast")!',
    },
];

export interface WordFamilyRow {
    rootBn: string;
    noun: string;
    verb: string;
    adjective: string;
    adverb: string;
    ieltsTipBn: string;
}

export const WORD_FAMILY_TRANSFORMERS: WordFamilyRow[] = [
    {
        rootBn: 'সৃষ্টি / তৈরি',
        noun: 'Creation / Creator',
        verb: 'Create',
        adjective: 'Creative',
        adverb: 'Creatively',
        ieltsTipBn: 'Think creatively (V+Adv) ↔ Use creative thinking (Adj+N)',
    },
    {
        rootBn: 'উন্নতি / বিকাশ',
        noun: 'Development',
        verb: 'Develop',
        adjective: 'Developed / Developing',
        adverb: 'Developmentally',
        ieltsTipBn: 'Develop rapidly ↔ Rapid development',
    },
    {
        rootBn: 'সফলতা',
        noun: 'Success',
        verb: 'Succeed',
        adjective: 'Successful',
        adverb: 'Successfully',
        ieltsTipBn: 'Succeed completely ↔ Complete success',
    },
    {
        rootBn: 'সৌন্দর্য',
        noun: 'Beauty',
        verb: 'Beautify',
        adjective: 'Beautiful',
        adverb: 'Beautifully',
        ieltsTipBn: 'Spoken ভুল এড়ান: She looks beautiful (Adj), not "beauty"!',
    },
    {
        rootBn: 'শিক্ষা',
        noun: 'Education',
        verb: 'Educate',
        adjective: 'Educational',
        adverb: 'Educationally',
        ieltsTipBn: 'Educate people ↔ Provide educational support',
    },
    {
        rootBn: 'বিশ্লেষণ',
        noun: 'Analysis',
        verb: 'Analyze',
        adjective: 'Analytical',
        adverb: 'Analytically',
        ieltsTipBn: 'Analyze carefully ↔ Detailed analysis',
    },
    {
        rootBn: 'সিদ্ধান্ত',
        noun: 'Decision',
        verb: 'Decide',
        adjective: 'Decisive',
        adverb: 'Decisively',
        ieltsTipBn: 'Decide quickly ↔ Make a quick decision',
    },
    {
        rootBn: 'শক্তি / দৃঢ়তা',
        noun: 'Strength',
        verb: 'Strengthen',
        adjective: 'Strong',
        adverb: 'Strongly',
        ieltsTipBn: 'I strongly believe (Speaking Part 3) ↔ Strong belief',
    },
];

export interface SentenceSlotRule {
    slotTitle: string;
    formula: string;
    targetPos: PosTagKey;
    exampleEn: string;
    highlightWord: string;
    bnExplain: string;
    examHackBn: string;
}

export const SENTENCE_SLOT_RULES: SentenceSlotRule[] = [
    {
        slotTitle: 'Slot 1: Article / Possessive + [___] + Preposition/Verb',
        formula: 'The / A / My + [NOUN] + of / in / is',
        targetPos: 'noun',
        exampleEn: 'The improvement of our class shocked everyone.',
        highlightWord: 'improvement',
        bnExplain: '"The" এবং "of"-এর মাঝখানে কোনো ১টি শব্দ বসলে সেটি ১০০% Noun হবে!',
        examHackBn: 'School/HSC Suffix-Prefix প্রশ্নে এটা সবচেয়ে কমন কৌশল।',
    },
    {
        slotTitle: 'Slot 2: Article + [___] + Noun',
        formula: 'A / An / The + [ADJECTIVE] + Noun',
        targetPos: 'adjective',
        exampleEn: 'She gave a brilliant presentation yesterday.',
        highlightWord: 'brilliant',
        bnExplain: 'Article ("a") ও মূল Noun ("presentation")-এর মাঝের শব্দটি অবশ্যই Adjective হবে।',
        examHackBn: 'Spoken ও IELTS Essay-তে Noun-এর ঠিক আগে ভালো Adjective বসালে মান অনেক বাড়ে।',
    },
    {
        slotTitle: 'Slot 3: Subject / Modal / "To" + [___]',
        formula: 'We / Can / Should / To + [VERB (V1)]',
        targetPos: 'verb',
        exampleEn: 'Every learner can improve their fluency quickly.',
        highlightWord: 'improve',
        bnExplain: 'can, should, will, must বা "to"-এর ঠিক পরে মূল Verb (V1) বসে।',
        examHackBn: 'Right Form of Verbs-এ এটি জানা থাকলে ৫০% ভুল কমে যায়।',
    },
    {
        slotTitle: 'Slot 4: [Verb] + Object + [___] বা [___] + [Adjective]',
        formula: 'Verb + ... + [ADVERB]  অথবা  [ADVERB] + Adjective',
        targetPos: 'adverb',
        exampleEn: 'He answered every question very calmly.',
        highlightWord: 'calmly',
        bnExplain: 'কাজটি কীভাবে হলো বোঝাতে Verb-এর শেষে কিংবা Adjective ("calm")-এর ঠিক আগে Adverb বসে।',
        examHackBn: 'Spoken-এ "Speak fluent" নয়, "Speak fluently" বলুন।',
    },
    {
        slotTitle: 'Slot 5: Linking Verb (am/is/was/feel/look/seem) + [___]',
        formula: 'Subject + is/looks/feels + [ADJECTIVE]',
        targetPos: 'adjective',
        exampleEn: 'The coffee smells amazing this morning.',
        highlightWord: 'amazing',
        bnExplain: 'Be, feel, look, smell, taste, sound-এর পর সাধারণত Adverb নয়, Adjective বসে!',
        examHackBn: 'I feel badly ❌ → I feel bad ✅ | It tastes deliciously ❌ → delicious ✅',
    },
];

export interface ChameleonWordCase {
    word: string;
    meaningIntroBn: string;
    uses: Array<{
        pos: PosTagKey;
        sentenceEn: string;
        sentenceBn: string;
        proofBn: string;
    }>;
}

export const CHAMELEON_WORDS: ChameleonWordCase[] = [
    {
        word: 'Water',
        meaningIntroBn: 'একই "Water" শব্দ অবস্থান অনুযায়ী কখনো পানি (Noun), কখনো পানি দেওয়া (Verb), কখনো পানির (Adjective)!',
        uses: [
            { pos: 'noun', sentenceEn: 'Drink clean water daily.', sentenceBn: 'প্রতিদিন বিশুদ্ধ পানি পান করো।', proofBn: 'Verb "Drink"-এর Object হিসেবে বসেছে → Noun।' },
            { pos: 'verb', sentenceEn: 'I water the garden every morning.', sentenceBn: 'আমি প্রতিদিন সকালে বাগানে পানি দিই।', proofBn: 'Subject "I"-এর ঠিক পরেই কাজের জায়গায় বসেছে → Verb।' },
            { pos: 'adjective', sentenceEn: 'Pass me the water bottle.', sentenceBn: 'আমাকে পানির বোতলটি দাও।', proofBn: 'Noun ("bottle")-এর আগে বসে তার ধরন বলছে → Adjective।' },
        ],
    },
    {
        word: 'Fast',
        meaningIntroBn: '"Fast" এমন এক শব্দ যার -ly যুক্ত কোনো রূপ নেই — অবস্থান দেখেই POS ধরতে হয়!',
        uses: [
            { pos: 'adjective', sentenceEn: 'He drives a fast car.', sentenceBn: 'সে একটি দ্রুতগতির গাড়ি চালায়।', proofBn: 'Noun ("car")-এর আগে তার গুণ বলছে → Adjective।' },
            { pos: 'adverb', sentenceEn: 'Do not speak too fast.', sentenceBn: 'খুব দ্রুত কথা বলো না।', proofBn: 'Verb ("speak") কীভাবে হচ্ছে বলছে → Adverb।' },
            { pos: 'verb', sentenceEn: 'Muslims fast during Ramadan.', sentenceBn: 'মুসলমানরা রমজান মাসে রোজা রাখে।', proofBn: 'Subject-এর পর কাজ বোঝাচ্ছে → Verb।' },
        ],
    },
    {
        word: 'Book',
        meaningIntroBn: '"Book" মানে শুধু বই নয় — টিকিট/হোটেল বুক করাও!',
        uses: [
            { pos: 'noun', sentenceEn: 'This English book is helpful.', sentenceBn: 'এই ইংরেজি বইটি খুব উপকারী।', proofBn: '"English" Adjective-এর পরে বসেছে → Noun।' },
            { pos: 'verb', sentenceEn: 'Let us book the flight tonight.', sentenceBn: 'চলো আজ রাতে ফ্লাইট বুক করি।', proofBn: '"Let us"-এর পর কাজ বোঝাচ্ছে → Verb।' },
            { pos: 'adjective', sentenceEn: 'The book fair starts tomorrow.', sentenceBn: 'আগামীকাল বইমেলা শুরু হবে।', proofBn: 'Noun ("fair")-এর আগে বসেছে → Adjective।' },
        ],
    },
    {
        word: 'Work',
        meaningIntroBn: 'অর্থ ও জায়গা বদলালে "Work" কখনো Noun, কখনো Verb!',
        uses: [
            { pos: 'verb', sentenceEn: 'These smart strategies work well.', sentenceBn: 'এই Smart কৌশলগুলো ভালো কাজ করে।', proofBn: 'Subject ("strategies")-এর পর Verb Slot-এ বসেছে → Verb।' },
            { pos: 'noun', sentenceEn: 'Hard work brings real confidence.', sentenceBn: 'কঠোর পরিশ্রম আসল আত্মবিশ্বাস আনে।', proofBn: '"Hard" Adjective-এর পরে Subject হিসেবে বসেছে → Noun।' },
        ],
    },
    {
        word: 'Light',
        meaningIntroBn: 'অবস্থান ভেদে "Light"-এর ৩ রূপ: আলো (Noun), জ্বালানো (Verb), হালকা (Adjective)!',
        uses: [
            { pos: 'noun', sentenceEn: 'Turn off the light before sleeping.', sentenceBn: 'ঘুমানোর আগে আলো নিভিয়ে দাও।', proofBn: 'Article "the"-এর পরে বসেছে → Noun।' },
            { pos: 'verb', sentenceEn: 'Please light the candle.', sentenceBn: 'দয়া করে মোমবাতিটি জ্বালাও।', proofBn: '"Please"-এর পর আদেশমূলক কাজে → Verb।' },
            { pos: 'adjective', sentenceEn: 'Carry a light bag when traveling.', sentenceBn: 'ভ্রমণের সময় হালকা ব্যাগ নিয়ো।', proofBn: 'Noun ("bag")-এর আগে বসেছে → Adjective।' },
        ],
    },
];

export interface DissectedToken {
    word: string;
    pos: PosTagKey;
    roleBn: string;
    whyBn: string;
}

export interface DissectedSentenceShowcase {
    id: string;
    levelTag: string;
    sentenceEn: string;
    sentenceBn: string;
    tokens: DissectedToken[];
}

export const DISSECTED_SHOWCASES: DissectedSentenceShowcase[] = [
    {
        id: 'd1',
        levelTag: 'Everyday Spoken Formula',
        sentenceEn: 'The smart student speaks English fluently in class.',
        sentenceBn: 'বুদ্ধিমান শিক্ষার্থীটি ক্লাসে সাবলীলভাবে ইংরেজি বলে।',
        tokens: [
            { word: 'The', pos: 'article', roleBn: 'নির্দেশক (Article)', whyBn: 'পরবর্তী Noun ("student")-কে নির্দিষ্ট করছে।' },
            { word: 'smart', pos: 'adjective', roleBn: 'গুণবাচক শব্দ (Adjective)', whyBn: '"The" এবং "student"-এর মাঝে বসে শিক্ষার্থীর গুণ বলছে।' },
            { word: 'student', pos: 'noun', roleBn: 'Subject (Noun)', whyBn: 'বাক্যের মূল কর্তা ও ব্যক্তি বোঝাচ্ছে।' },
            { word: 'speaks', pos: 'verb', roleBn: 'Main Verb', whyBn: 'কাজ ("বলে") বোঝাচ্ছে; Singular Subject হওয়ায় -s যুক্ত।' },
            { word: 'English', pos: 'noun', roleBn: 'Object (Noun)', whyBn: '"কী বলে?" প্রশ্নের উত্তর — ভাষার নাম (Noun)।' },
            { word: 'fluently', pos: 'adverb', roleBn: 'কীভাবে? (Adverb)', whyBn: 'Fluent (Adj) + ly = "কীভাবে বলে?" বোঝাচ্ছে।' },
            { word: 'in', pos: 'preposition', roleBn: 'অবস্থান (Preposition)', whyBn: 'কথার জায়গা যুক্ত করছে।' },
            { word: 'class.', pos: 'noun', roleBn: 'Place Noun', whyBn: 'Preposition "in"-এর পর স্থানের নাম বসেছে।' },
        ],
    },
    {
        id: 'd2',
        levelTag: 'IELTS Band 8+ Upgrade',
        sentenceEn: 'Careful preparation dramatically improves your final performance.',
        sentenceBn: 'সতর্ক প্রস্তুতি আপনার চূড়ান্ত পারফরম্যান্স নাটকীয়ভাবে উন্নত করে।',
        tokens: [
            { word: 'Careful', pos: 'adjective', roleBn: 'Adjective (-ful)', whyBn: '-ful থাকায় Noun ("preparation")-কে বর্ণনা করছে।' },
            { word: 'preparation', pos: 'noun', roleBn: 'Subject Noun (-tion)', whyBn: 'শব্দের শেষে -tion আছে এবং Subject হিসেবে বসেছে।' },
            { word: 'dramatically', pos: 'adverb', roleBn: 'Adverb (-ly)', whyBn: 'Verb "improves"-এর ঠিক আগে বসে তার মাত্রা বাড়াচ্ছে।' },
            { word: 'improves', pos: 'verb', roleBn: 'Action Verb', whyBn: 'উন্নত করা কাজ বোঝাচ্ছে।' },
            { word: 'your', pos: 'pronoun', roleBn: 'Possessive Pronoun', whyBn: 'অধিকার বোঝাতে Noun ফ্রেজের আগে বসেছে।' },
            { word: 'final', pos: 'adjective', roleBn: 'Adjective (-al)', whyBn: '"performance" Noun-এর ঠিক আগে বসেছে।' },
            { word: 'performance.', pos: 'noun', roleBn: 'Object Noun (-ance)', whyBn: 'শেষে -ance থাকায় এটি Noun এবং বাক্যের Object।' },
        ],
    },
    {
        id: 'd3',
        levelTag: 'Conjunction & Real Life',
        sentenceEn: 'Wow! She worked hard, so she passed easily.',
        sentenceBn: 'বাহ! সে কঠোর পরিশ্রম করেছিল, তাই সে সহজেই পাস করেছে।',
        tokens: [
            { word: 'Wow!', pos: 'interjection', roleBn: 'আবেগ (Interjection)', whyBn: 'বিস্ময় বোঝাচ্ছে এবং (!) চিহ্ন নিয়ে শুরুতে বসেছে।' },
            { word: 'She', pos: 'pronoun', roleBn: 'Subject Pronoun', whyBn: 'ব্যক্তির নামের বদলে Subject হিসেবে বসেছে।' },
            { word: 'worked', pos: 'verb', roleBn: 'Past Verb (V2)', whyBn: 'অতীতের কাজ বোঝাচ্ছে।' },
            { word: 'hard,', pos: 'adverb', roleBn: 'Adverb (ব্যতিক্রম!)', whyBn: 'এখানে Verb "worked" কেমন হলো তা বলছে — "hardly" নয়!' },
            { word: 'so', pos: 'conjunction', roleBn: 'Conjunction Bridge', whyBn: 'কারণ ও ফলাফলের দুটি Clause যুক্ত করেছে।' },
            { word: 'she', pos: 'pronoun', roleBn: 'Pronoun', whyBn: 'দ্বিতীয় Clause-এর Subject।' },
            { word: 'passed', pos: 'verb', roleBn: 'Past Verb', whyBn: 'উত্তীর্ণ হওয়া কাজ বোঝাচ্ছে।' },
            { word: 'easily.', pos: 'adverb', roleBn: 'Adverb (easy → easily)', whyBn: 'Adjective "easy" + ly হয়ে Verb-কে বর্ণনা করছে।' },
        ],
    },
];

export interface TrackImpactCard {
    track: string;
    badge: string;
    accent: string;
    whyBn: string;
    examples: Array<{ wrongOrWeak: string; strong: string; noteBn: string }>;
}

export const POS_TRACK_IMPACT: TrackImpactCard[] = [
    {
        track: 'Spoken English-এ সরাসরি ব্যবহার',
        badge: '🗣️ Natural Fluency',
        accent: 'from-emerald-600 to-teal-700',
        whyBn: 'কথা বলার সময় বাঙালিদের ৭০% ভুল হয় Verb, Adjective ও Adverb গুলিয়ে ফেলায়। সঠিক Word Form জানলে আটকে যাওয়া ছাড়াই স্মার্ট ইংরেজি বের হয়।',
        examples: [
            {
                wrongOrWeak: '❌ He is success in his life.',
                strong: '✅ He is successful (Adj) / He succeeded (Verb).',
                noteBn: 'Be verb (is)-এর পর Noun নয়, Adjective (successful) বসে।',
            },
            {
                wrongOrWeak: '❌ Explain it simple, please.',
                strong: '✅ Explain it simply (Adverb), please.',
                noteBn: '"Explain" একটি Verb — একে বর্ণনা করতে Adverb (simply) লাগে।',
            },
        ],
    },
    {
        track: 'School / College / Admission ও Job Exam-এ',
        badge: '🏫 Full Marks Hack',
        accent: 'from-blue-600 to-indigo-700',
        whyBn: 'SSC, HSC (Prefix-Suffix / Cloze Test with Clues), University Admission ও BCS পরীক্ষায় Sentence Slot সূত্র ও Suffix X-Ray দিয়ে প্রশ্ন দেখেই সঠিক উত্তর ধরে ফেলা যায়।',
        examples: [
            {
                wrongOrWeak: '❓ The _____ (important) of English is huge.',
                strong: '✅ The importance (Noun) of English...',
                noteBn: 'The + ___ + of দেখে ১০০% নিশ্চিত যে এখানে -ance যুক্ত Noun বসবে!',
            },
            {
                wrongOrWeak: '❓ Technology makes learning _____ (ease).',
                strong: '✅ Technology makes learning easy (Adjective).',
                noteBn: 'Make + Object + Adjective গঠন অনুযায়ী "easy" হবে।',
            },
        ],
    },
    {
        track: 'IELTS Band 7.5 – 8.5 স্কোর করার গোপন কৌশল',
        badge: '🎓 Lexical Paraphrase',
        accent: 'from-purple-600 to-violet-700',
        whyBn: 'IELTS Reading ও Writing-এ প্রশ্ন হুবহু কপি না করে Word-এর Parts of Speech বদলে (Verb+Adverb ↔ Adjective+Noun) লিখলে Lexical Resource ও Grammatical Range দুটিতেই উচ্চ ব্যান্ড আসে।',
        examples: [
            {
                wrongOrWeak: 'Task 1 Basic: Online sales increased rapidly.',
                strong: 'Band 8+: There was a rapid increase in online sales.',
                noteBn: 'Verb ("increased") + Adverb ("rapidly") → Adjective ("rapid") + Noun ("increase")!',
            },
            {
                wrongOrWeak: 'Task 2 Weak: Governments must act very strict.',
                strong: 'Band 8+: Strict action / act strictly is urgently needed.',
                noteBn: 'সঠিক Collocation-এ POS বদলে Academic Tone আনা হয়।',
            },
        ],
    },
];

export interface WordMarkDrill {
    id: string;
    targetPos: PosTagKey;
    promptBn: string;
    words: string[];
    correctIndices: number[];
    explanationBn: string;
    impactTag: 'Spoken' | 'School/Exam' | 'IELTS';
}

export const WORD_MARK_DRILLS: WordMarkDrill[] = [
    {
        id: 'wm1',
        targetPos: 'adverb',
        promptBn: 'এই Sentence-এ যে Word-টি "কীভাবে" বোঝাচ্ছে সেই Adverb-টি ক্লিক করে Mark করুন:',
        words: ['The', 'young', 'learner', 'speaks', 'English', 'confidently.'],
        correctIndices: [5],
        explanationBn: '"confidently" = confident (Adj) + ly। এটি Verb "speaks"-কে বর্ণনা করছে বলে Adverb!',
        impactTag: 'Spoken',
    },
    {
        id: 'wm2',
        targetPos: 'adjective',
        promptBn: 'এই Sentence থেকে Noun-এর গুণ বোঝানো Adjective-টি Mark করুন:',
        words: ['A', 'reliable', 'friend', 'always', 'supports', 'you.'],
        correctIndices: [1],
        explanationBn: '"reliable" (-able যুক্ত) Noun "friend"-এর আগে বসে তার গুণ বলছে → Adjective। ("always" হলো Adverb)।',
        impactTag: 'School/Exam',
    },
    {
        id: 'wm3',
        targetPos: 'verb',
        promptBn: '"Water" শব্দটি এই দুটি Sentence-এর মধ্যে কোথায় Verb হিসেবে বসেছে? এই Sentence-এর Verb-টি Mark করুন:',
        words: ['Every', 'morning,', 'we', 'water', 'the', 'green', 'plants.'],
        correctIndices: [3],
        explanationBn: 'Subject "we"-এর ঠিক পরে কাজের জায়গায় বসে "পানি দেওয়া" বোঝাচ্ছে → "water" এখানে Verb!',
        impactTag: 'School/Exam',
    },
    {
        id: 'wm4',
        targetPos: 'noun',
        promptBn: 'The + ___ + of সূত্র অনুযায়ী এই Sentence-এর মূল Subject Noun-টি Mark করুন:',
        words: ['The', 'development', 'of', 'renewable', 'energy', 'helps', 'cities.'],
        correctIndices: [1],
        explanationBn: '"The" ও "of"-এর মাঝে এবং শেষে "-ment" থাকায় "development" মূল Subject Noun।',
        impactTag: 'IELTS',
    },
    {
        id: 'wm5',
        targetPos: 'preposition',
        promptBn: 'সময় বা স্থানের সম্পর্ক তৈরি করা Preposition-টি Mark করুন:',
        words: ['Our', 'team', 'finished', 'the', 'project', 'before', 'midnight.'],
        correctIndices: [5],
        explanationBn: '"before" Noun ("midnight")-এর আগে বসে সময়ের সম্পর্ক যুক্ত করছে → Preposition।',
        impactTag: 'Spoken',
    },
    {
        id: 'wm6',
        targetPos: 'conjunction',
        promptBn: 'দুটি বিপরীত ধারণাকে যুক্ত করা Conjunction-টি ক্লিক করে Mark করুন:',
        words: ['Although', 'the', 'exam', 'was', 'tough,', 'Tariq', 'smiled.'],
        correctIndices: [0],
        explanationBn: '"Although" (যদিও) দুটি Clause-কে সুন্দরভাবে যুক্ত করেছে → Conjunction!',
        impactTag: 'IELTS',
    },
    {
        id: 'wm7',
        targetPos: 'adverb',
        promptBn: 'সাবধান! নিচের Sentence-এ থাকা আসল Adverb-টি Mark করুন (-ly ফাঁদে পা দেবেন না!):',
        words: ['Our', 'friendly', 'driver', 'drove', 'very', 'fast.'],
        correctIndices: [4, 5],
        explanationBn: 'দারুণ! "friendly" হলো Adjective (Noun+ly), কিন্তু "very" ও "fast" হলো Adverb কারণ এগুলো "drove" কাজের ধরন ও মাত্রা বলছে!',
        impactTag: 'School/Exam',
    },
    {
        id: 'wm8',
        targetPos: 'noun',
        promptBn: 'IELTS Task 1 Paraphrase: এই Sentence থেকে "-tion / -se" জাতীয় মূল Noun-টি Mark করুন:',
        words: ['There', 'was', 'a', 'sharp', 'increase', 'in', 'online', 'sales.'],
        correctIndices: [4],
        explanationBn: 'Article "a" + Adjective "sharp"-এর পর বসেছে "increase" → Noun! (Verb নয়!)।',
        impactTag: 'IELTS',
    },
    {
        id: 'wm9',
        targetPos: 'verb',
        promptBn: 'Verb-টি Mark করুন (কোন Word-টি "-ize" দিয়ে তৈরি কাজ বোঝাচ্ছে?):',
        words: ['Smart', 'apps', 'organize', 'your', 'daily', 'schedule.'],
        correctIndices: [2],
        explanationBn: '"organize" (-ize Suffix)-ই বাক্যের মূল Action Verb। ("daily" হলো Adjective)।',
        impactTag: 'Spoken',
    },
    {
        id: 'wm10',
        targetPos: 'pronoun',
        promptBn: 'অধিকার বোঝানো Possessive Pronoun-টি Mark করুন:',
        words: ['That', 'blue', 'umbrella', 'under', 'the', 'chair', 'is', 'theirs.'],
        correctIndices: [7],
        explanationBn: '"theirs" Noun ছাড়াই একা "তাদেরটি" বোঝাচ্ছে → Possessive Pronoun।',
        impactTag: 'Spoken',
    },
    {
        id: 'wm11',
        targetPos: 'adjective',
        promptBn: 'Linking Verb ("tastes")-এর পরে বসা Adjective-টি Mark করুন:',
        words: ['This', 'fresh', 'mango', 'juice', 'tastes', 'wonderful.'],
        correctIndices: [1, 5],
        explanationBn: '"fresh" (Noun "mango"-এর আগে) এবং "wonderful" ("tastes" Linking Verb-এর পরে) উভয়ই Adjective!',
        impactTag: 'Spoken',
    },
    {
        id: 'wm12',
        targetPos: 'interjection',
        promptBn: 'হঠাৎ অনুভূতি প্রকাশ করা Interjection Word-টি Mark করুন:',
        words: ['Bravo!', 'You', 'solved', 'every', 'difficult', 'question.'],
        correctIndices: [0],
        explanationBn: '"Bravo!" (!) চিহ্ন নিয়ে Sentence-এর শুরুতে বসে প্রশংসা ও আবেগ প্রকাশ করছে → Interjection।',
        impactTag: 'Spoken',
    },
    {
        id: 'wm13',
        targetPos: 'adverb',
        promptBn: 'IELTS Writing-এ Verb "rose"-কে বদলানো Adverb-টি Mark করুন:',
        words: ['University', 'enrollment', 'rose', 'steadily', 'over', 'five', 'years.'],
        correctIndices: [3],
        explanationBn: '"steadily" (steady + ly) কীভাবে বাড়ল বোঝাচ্ছে → Adverb। IELTS Task 1-এ অপরিহার্য!',
        impactTag: 'IELTS',
    },
    {
        id: 'wm14',
        targetPos: 'adjective',
        promptBn: 'এখানে "Book" শব্দটি কোথায় Adjective হিসেবে কাজ করছে? সেই Word-টি Mark করুন:',
        words: ['We', 'visited', 'the', 'annual', 'book', 'fair', 'yesterday.'],
        correctIndices: [3, 4],
        explanationBn: '"book" এখানে আরেকটি Noun ("fair")-এর আগে বসে "বই-সংক্রান্ত" মেলা বোঝাচ্ছে → Noun Adjunct / Adjective, আর "annual"ও Adjective!',
        impactTag: 'School/Exam',
    },
    {
        id: 'wm15',
        targetPos: 'noun',
        promptBn: '"-ness" Suffix যুক্ত Abstract Noun-টি ক্লিক করে Mark করুন:',
        words: ['True', 'happiness', 'comes', 'from', 'daily', 'gratitude.'],
        correctIndices: [1],
        explanationBn: 'Happy (Adj) + ness = "happiness" (Noun)। এছাড়াও "True" Adjective-এর পর Subject স্থানে বসেছে!',
        impactTag: 'School/Exam',
    },
    {
        id: 'wm16',
        targetPos: 'conjunction',
        promptBn: 'শর্ত বা বিকল্প বোঝানো Conjunction-টি Mark করুন:',
        words: ['Practice', 'out', 'loud', 'unless', 'you', 'want', 'hesitation.'],
        correctIndices: [3],
        explanationBn: '"unless" (যদি না) দুটি Clause যুক্ত করা Subordinating Conjunction।',
        impactTag: 'IELTS',
    },
];

export interface PosQuizItem {
    id: string;
    category: 'word-xray' | 'sentence-slot' | 'real-impact';
    categoryLabel: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    explanationBn: string;
}

export const POS_MASTERY_QUIZZES: PosQuizItem[] = [
    {
        id: 'pq1',
        category: 'word-xray',
        categoryLabel: '🔍 Word দেখে POS শনাক্ত',
        prompt: '"Creativity" Word-টির শেষে "-ity" দেখে আপনি কী বুঝবেন? এটি কোন POS?',
        options: ['Noun (নাম/ধারণা)', 'Verb (কাজ)', 'Adjective (গুণ)', 'Adverb (ধরন)'],
        correctIndex: 0,
        explanationBn: 'শব্দের শেষে -ity, -tion, -ment, -ness থাকলে সেটি Noun হয় (Creative = Adj, Creativity = Noun)।',
    },
    {
        id: 'pq2',
        category: 'word-xray',
        categoryLabel: '⚠️ Suffix Trap!',
        prompt: '"Friendly" শব্দটির শেষে -ly আছে — বাক্যে "She is very friendly" দিলে এটি কোন POS?',
        options: ['Adverb', 'Adjective', 'Verb', 'Preposition'],
        correctIndex: 1,
        explanationBn: 'সতর্ক হোন! Friend (Noun) + ly = Adjective। তাছাড়া "is" (Be Verb) ও "very"-এর পর Adjective বসে!',
    },
    {
        id: 'pq3',
        category: 'word-xray',
        categoryLabel: '🔍 Word দেখে Verb শনাক্ত',
        prompt: 'নিচের কোন শব্দটি "-ify" Suffix যুক্ত থাকার কারণে একটি Verb?',
        options: ['Beautiful', 'Clarity', 'Simplify', 'Clearly'],
        correctIndex: 2,
        explanationBn: '-ify (Simplify = সহজ করা, Beautify = সুন্দর করা) মানেই Verb!',
    },
    {
        id: 'pq4',
        category: 'word-xray',
        categoryLabel: '🔍 Word দেখে Adjective শনাক্ত',
        prompt: 'নিচের কোন Group-এর সবগুলো Word-ই Adjective Suffix (-ous, -ful, -ive) বহন করছে?',
        options: ['Famous, Useful, Active', 'Fame, Use, Action', 'Organize, Create, Simplify', 'Quickly, Fluently, Loudly'],
        correctIndex: 0,
        explanationBn: '-ous (Famous), -ful (Useful), -ive (Active) — তিনটিই খাঁটি Adjective Suffix।',
    },
    {
        id: 'pq5',
        category: 'sentence-slot',
        categoryLabel: '🧩 Sentence-এর জায়গা দেখে POS',
        prompt: '"I booked a front seat." — এখানে "booked" কোন Parts of Speech?',
        options: ['Noun', 'Verb', 'Adjective', 'Adverb'],
        correctIndex: 1,
        explanationBn: 'Subject "I"-এর পর কাজ ("বুক করেছিলাম") বোঝাতে বসেছে → Verb।',
    },
    {
        id: 'pq6',
        category: 'sentence-slot',
        categoryLabel: '🧩 Slot Rule',
        prompt: 'School Exam: "The _____ (improve) of this village amazed us." — শূন্যস্থানে কোন POS বসবে?',
        options: ['improve (Verb)', 'improvement (Noun)', 'improved (Adj)', 'improvingly (Adv)'],
        correctIndex: 1,
        explanationBn: '"The + ___ + of" এই পজিশনে সবসময় Noun ("improvement") বসে!',
    },
    {
        id: 'pq7',
        category: 'sentence-slot',
        categoryLabel: '🧩 Linking Verb Rule',
        prompt: 'Spoken Test: কোন Sentence-টি ১০০% সঠিক?',
        options: ['Your voice sounds clearly.', 'Your voice sounds clear.', 'Your voice sounds clarity.', 'Your voice clear sounds.'],
        correctIndex: 1,
        explanationBn: 'Sound, look, feel, smell, taste-এর পর Adverb নয়, Adjective ("clear") বসে।',
    },
    {
        id: 'pq8',
        category: 'sentence-slot',
        categoryLabel: '🧩 Chameleon Word',
        prompt: '"He runs fast to catch the fast train." — প্রথম ও দ্বিতীয় "fast" যথাক্রমে কী?',
        options: ['Adjective ও Adverb', 'Adverb ও Adjective', 'Verb ও Noun', 'Noun ও Adverb'],
        correctIndex: 1,
        explanationBn: '১ম "fast" Verb "runs"-কে বলছে → Adverb। ২য় "fast" Noun "train"-এর আগে → Adjective।',
    },
    {
        id: 'pq9',
        category: 'real-impact',
        categoryLabel: '🗣️ Spoken English Fix',
        prompt: 'Spoken-এ ভুল এড়ান: "সে খুব সাবলীলভাবে ইংরেজি বলে" — কোনটি সঠিক?',
        options: ['She speaks English fluent.', 'She speaks English fluency.', 'She speaks English fluently.', 'She speaks fluently English.'],
        correctIndex: 2,
        explanationBn: 'Verb "speaks" কেমন করে বলে বোঝাতে শেষে Adverb ("fluently") বসবে।',
    },
    {
        id: 'pq10',
        category: 'real-impact',
        categoryLabel: '🎓 IELTS Band 8+ Paraphrase',
        prompt: '"Technology developed rapidly." বাক্যটিকে IELTS Writing-এ Adj + Noun দিয়ে কীভাবে Paraphrase করবেন?',
        options: [
            'There was a rapid development in technology.',
            'There was a rapidly develop in technology.',
            'Technology was development rapid.',
            'Rapidly technology developed.',
        ],
        correctIndex: 0,
        explanationBn: 'Verb ("developed") → Noun ("development") এবং Adverb ("rapidly") → Adjective ("rapid") হয়ে Band 8+ Paraphrase তৈরি হয়!',
    },
    {
        id: 'pq11',
        category: 'real-impact',
        categoryLabel: '🏫 Admission & Job Prep',
        prompt: '"He tried _____ (hard) to win the match." — এখানে কী বসবে?',
        options: ['hardly (কদাচিৎ)', 'hard (কঠোরভাবে)', 'hardness (কঠিনতা)', 'harder than'],
        correctIndex: 1,
        explanationBn: '"hardly" মানে "প্রায় না" (নেগেটিভ)! কঠোরভাবে চেষ্টা বোঝাতে Adverb হিসেবে "hard" বসে।',
    },
    {
        id: 'pq12',
        category: 'real-impact',
        categoryLabel: '🎓 IELTS Speaking Lexical Boost',
        prompt: 'Speaking-এ একই কথা ঘুরিয়ে বলতে "Decide" (Verb)-এর চার POS সঠিকভাবে কোন সিরিয়ালে সাজানো আছে?',
        options: [
            'Decision (N) → Decide (V) → Decisive (Adj) → Decisively (Adv)',
            'Decide (N) → Decision (V) → Decisively (Adj) → Decisive (Adv)',
            'Decisive (N) → Decide (V) → Decision (Adj) → Decided (Adv)',
            'Decision (N) → Decisive (V) → Decide (Adj) → Deciding (Adv)',
        ],
        correctIndex: 0,
        explanationBn: 'Decision (-sion = Noun), Decide (Verb), Decisive (-ive = Adj), Decisively (-ly = Adv)!',
    },
];
