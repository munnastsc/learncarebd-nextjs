import type { CefrLevel } from './spokenCurriculumHelpers';

export interface OxfordDialogueLine {
    speaker: 'A' | 'B';
    name: string;
    en: string;
    bn: string;
    whyThisPhraseBn: string;
}

export interface OxfordConversationQuiz {
    promptBn: string;
    options: string[];
    correctIndex: number;
    explanationBn: string;
}

export type HeadwayBookId = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadwayBookMeta {
    id: HeadwayBookId;
    name: string;
    cefr: string;
    badgeBn: string;
    focusBn: string;
}

export const HEADWAY_BOOKS: HeadwayBookMeta[] = [
    { id: 1, name: 'Headway Beginner', cefr: 'A1', badgeBn: 'বই ১ · Beginner (A1)', focusBn: 'পরিচয়, ক্যাফে অর্ডার, সংখ্যা, পরিবার ও দৈনন্দিন কথা' },
    { id: 2, name: 'Headway Elementary', cefr: 'A2', badgeBn: 'বই ২ · Elementary (A2)', focusBn: 'দৈনন্দিন রুটিন, পথের দিশা, কেনাকাটা ও সাপ্তাহিক ছুটি' },
    { id: 3, name: 'Headway Pre-Intermediate', cefr: 'A2–B1', badgeBn: 'বই ৩ · Pre-Int (A2–B1)', focusBn: 'ডাক্তার, রেস্তোরাঁ, ভ্রমণ-ট্রেন ও সমস্যা সমাধান' },
    { id: 4, name: 'Headway Intermediate', cefr: 'B1–B2', badgeBn: 'বই ৪ · Intermediate (B1–B2)', focusBn: 'ফোন কল, চাকরি, পরামর্শ ও ভবিষ্যৎ পরিকল্পনা' },
    { id: 5, name: 'Headway Upper-Intermediate', cefr: 'B2', badgeBn: 'বই ৫ · Upper-Int (B2)', focusBn: 'হোটেল আপগ্রেড, আবেগ-বিস্ময়, শর্তযুক্ত আলোচনা ও গল্প' },
    { id: 6, name: 'Headway Advanced', cefr: 'C1', badgeBn: 'বই ৬ · Advanced (C1)', focusBn: 'প্যানেল ডিবেট, কূটনৈতিক নেগোসিয়েশন ও সূক্ষ্ম রসবোধ' },
];

export interface OxfordConversationItem {
    id: string;
    number: number;
    level: CefrLevel;
    headwayBook?: HeadwayBookId;
    oxfordUnitRef: string;
    title: string;
    titleBn: string;
    situationBn: string;
    isFreePreview: boolean;
    lines: OxfordDialogueLine[];
    keyTakeawaysBn: string[];
    quizzes: OxfordConversationQuiz[];
}

export function getHeadwayBookId(item: Pick<OxfordConversationItem, 'headwayBook' | 'number'>): HeadwayBookId {
    if (item.headwayBook) return item.headwayBook;
    if (item.number <= 2) return 1;
    if (item.number <= 5) return 2;
    if (item.number <= 8) return 3;
    if (item.number <= 10) return 4;
    if (item.number <= 11) return 5;
    return 6;
}

export const OXFORD_CONVERSATIONS: OxfordConversationItem[] = [
    {
        id: 'ox-01-first-meeting',
        number: 1,
        level: 'A1',
        oxfordUnitRef: 'Oxford Headway Unit 1–2 · Everyday Greetings',
        title: 'First Meeting & Where Are You From?',
        titleBn: '১. প্রথম পরিচয় ও দেশ/শহরের খবর (Oxford Everyday English)',
        situationBn: 'নতুন ক্লাস বা সেমিনারে দুজন শিক্ষার্থীর প্রথম পরিচয় ও ভদ্রভাবে কথা এগিয়ে নেওয়া',
        isFreePreview: true,
        lines: [
            {
                speaker: 'A',
                name: 'Paola',
                en: 'Hello! I’m Paola. What’s your name?',
                bn: 'হ্যালো! আমি পাওলা। আপনার নাম কী?',
                whyThisPhraseBn: 'Oxford ইংরেজিতে সরাসরি “I am Paola” না বলে সংক্ষেপে “I’m Paola” এবং “What is” না বলে “What’s” বললে অনেক প্রাকৃতিক শোনায়।',
            },
            {
                speaker: 'B',
                name: 'Karim',
                en: 'Hi Paola! My name’s Karim. Nice to meet you.',
                bn: 'হাই পাওলা! আমার নাম করিম। আপনার সাথে পরিচিত হয়ে ভালো লাগল।',
                whyThisPhraseBn: 'পরিচয়ের সাথে সাথে “Nice to meet you” যোগ করলে আপনি যে বন্ধুত্বপূর্ণ ও ভদ্র তা প্রকাশ পায়।',
            },
            {
                speaker: 'A',
                name: 'Paola',
                en: 'Nice to meet you too! Where are you from, Karim?',
                bn: 'আপনার সাথেও পরিচিত হয়ে ভালো লাগল! করিম, আপনি কোথা থেকে এসেছেন?',
                whyThisPhraseBn: 'সঠিক প্রশ্নক্রম: Where + are + you + from? (কখনো “From where you come?” বলবেন না)।',
            },
            {
                speaker: 'B',
                name: 'Karim',
                en: 'I’m from Dhaka in Bangladesh. And how about you?',
                bn: 'আমি বাংলাদেশের ঢাকা থেকে। আর আপনি?',
                whyThisPhraseBn: 'একই প্রশ্ন “Where are you from?” বারবার না বলে সংক্ষেপে “And how about you?” বা “And you?” বলাটাই Oxford-এর স্মার্ট রীতি।',
            },
            {
                speaker: 'A',
                name: 'Paola',
                en: 'I’m from Rome, Italy. Welcome to our English course!',
                bn: 'আমি ইতালির রোম থেকে। আমাদের ইংরেজি কোর্সে স্বাগতম!',
                whyThisPhraseBn: 'শহরের আগে সবসময় “from [City], [Country]” এভাবে বলা হয়।',
            },
            {
                speaker: 'B',
                name: 'Karim',
                en: 'Thank you so much! It’s great to be here.',
                bn: 'অনেক ধন্যবাদ! এখানে আসতে পেরে দারুণ লাগছে।',
                whyThisPhraseBn: 'কেউ স্বাগত জানালে “Thank you so much” + “It’s great to be here” দিলে চমৎকার ছাপ পড়ে।',
            },
        ],
        keyTakeawaysBn: [
            'কথ্য ইংরেজিতে “I am / What is / It is”-কে সংক্ষেপে “I’m / What’s / It’s” বলবেন।',
            'অন্যের কথা জানতে পুরো প্রশ্ন পুনরাবৃত্তি না করে “And you?” বা “How about you?” বলুন।',
            'প্রথম দেখায় বলুন “Nice to meet you”, কিন্তু পরের দেখায় (পুরনো বন্ধু হলে) বলুন “Nice to see you again!”',
        ],
        quizzes: [
            {
                promptBn: 'অন্যজন কোথা থেকে এসেছে জানতে Oxford ইংরেজিতে সবচেয়ে সঠিক প্রশ্ন কোনটি?',
                options: ['From where you are?', 'Where are you from?', 'Where you coming from?', 'Which city your home?'],
                correctIndex: 1,
                explanationBn: 'Where + are + you + from? হলো একমাত্র সঠিক ও প্রাকৃতিক প্রশ্ন।',
            },
            {
                promptBn: 'করিম নিজের দেশ বলেছে — এখন পাওলার দেশ জানতে সবচেয়ে স্মার্ট সংক্ষিপ্ত প্রশ্ন কী?',
                options: ['Tell me your country!', 'And how about you?', 'Where you born?', 'Same to you!'],
                correctIndex: 1,
                explanationBn: 'আগেই একই প্রশ্ন হয়ে গেলে “And how about you?” বলা সবচেয়ে স্বাভাবিক।',
            },
        ],
    },
    {
        id: 'ox-02-cafe-coffee-order',
        number: 2,
        level: 'A1',
        oxfordUnitRef: 'Oxford Everyday English · Café & Polite Ordering',
        title: 'At a Coffee Shop: Ordering Politely',
        titleBn: '২. ক্যাফে বা রেস্তোরাঁয় ভদ্রভাবে অর্ডার করা (I’d like / Can I have)',
        situationBn: 'ব্রিটিশ স্টাইল ক্যাফেতে কফি ও স্ন্যাক্স অর্ডার করা এবং বসে খাওয়া নাকি পার্সেল তা বলা',
        isFreePreview: true,
        lines: [
            {
                speaker: 'A',
                name: 'Barista',
                en: 'Good morning! What can I get for you today?',
                bn: 'সুপ্রভাত! আজ আপনাকে কী দিতে পারি?',
                whyThisPhraseBn: 'Oxford/UK দোকানদাররা “What do you want?” না বলে সবসময় বলে “What can I get for you?” অথবা “How can I help?”।',
            },
            {
                speaker: 'B',
                name: 'Sara',
                en: 'Hi! Could I have a medium cappuccino and a cheese sandwich, please?',
                bn: 'হাই! দয়া করে আমাকে একটি মিডিয়াম ক্যাপুচিনো ও একটি চিজ স্যান্ডউইচ দেবেন?',
                whyThisPhraseBn: 'সরাসরি “Give me” বা “I want” রূঢ় শোনায় — Oxford-এ অর্ডারের সেরা বাক্য “Could I have... please?” বা “I’d like... please”।',
            },
            {
                speaker: 'A',
                name: 'Barista',
                en: 'Sure! Is that for here or to take away?',
                bn: 'অবশ্যই! এটি কি এখানে বসে খাবেন নাকি সাথে নিয়ে যাবেন?',
                whyThisPhraseBn: 'ব্রিটিশ ইংরেজিতে পার্সেলের জন্য “Take away”, আর আমেরিকান ইংরেজিতে “To go” বলা হয়।',
            },
            {
                speaker: 'B',
                name: 'Sara',
                en: 'To take away, please. Also, could you add less sugar?',
                bn: 'সাথে নিয়ে যাব, প্লিজ। আর চিনি একটু কম দেবেন কি?',
                whyThisPhraseBn: 'বাড়তি অনুরোধের শুরুতে “Also, could you...” বললে বারিস্তার বুঝতে সুবিধা হয়।',
            },
            {
                speaker: 'A',
                name: 'Barista',
                en: 'No problem at all. Anything else for you?',
                bn: 'কোনো সমস্যাই নেই। আর কিছু লাগবে আপনার?',
                whyThisPhraseBn: '“Anything else?” মানে আর কিছু নেবেন কিনা। চাইলে বলুন “Yes, please...” বা না চাইলে “That’s all, thanks!”।',
            },
            {
                speaker: 'B',
                name: 'Sara',
                en: 'No, that’s all, thank you! How much is that?',
                bn: 'না, এইটুকুই, ধন্যবাদ! মোট কত হলো?',
                whyThisPhraseBn: '“No, that’s all” মানে আর কিছু লাগবে না; এবং বিল জানতে “How much is that?”।',
            },
        ],
        keyTakeawaysBn: [
            'ক্যাফে বা দোকানে “I want” বাদ দিয়ে “Could I have... please?” বলুন।',
            'আর কিছু লাগবে না বোঝাতে “That’s all, thank you” একদম Oxford স্ট্যান্ডার্ড।',
            'পার্সেল নিতে ব্রিটিশ ইংরেজিতে “Take away”, আমেরিকানে “To go”।',
        ],
        quizzes: [
            {
                promptBn: 'ক্যাফেতে ভদ্রভাবে চা অর্ডার করার সেরা Oxford বাক্য কোনটি?',
                options: ['Give me one cup tea!', 'Could I have a cup of tea, please?', 'I am wanting tea now.', 'Bring tea fast.'],
                correctIndex: 1,
                explanationBn: 'Could I have... please? হলো সবচেয়ে ভদ্র ও স্বাভাবিক ব্রিটিশ রীতি।',
            },
            {
                promptBn: 'দোকানি জিজ্ঞেস করল “Anything else?” — আপনি আর কিছু নিতে না চাইলে কী বলবেন?',
                options: ['Stop it.', 'No, that’s all, thank you!', 'Nothing money.', 'Yes, no more.'],
                correctIndex: 1,
                explanationBn: '“No, that’s all, thank you!” অর্থ আর কিছু লাগবে না।',
            },
        ],
    },
    {
        id: 'ox-03-daily-routine-chat',
        number: 3,
        level: 'A2',
        oxfordUnitRef: 'Oxford Headway Unit 6 · Every Day',
        title: 'Talking About Daily Routine & Weekends',
        titleBn: '৩. প্রতিদিনের রুটিন ও ছুটির দিনের গল্প (Present Simple + Frequency)',
        situationBn: 'দুই সহকর্মীর সকালে কাজ শুরুর আগে প্রতিদিনের অভ্যাস ও শুক্র-শনিবার নিয়ে আড্ডা',
        isFreePreview: true,
        lines: [
            {
                speaker: 'A',
                name: 'David',
                en: 'So Tariq, what time do you usually get up on workdays?',
                bn: 'তাহলে তারিক, কাজের দিনগুলোতে আপনি সাধারণত কয়টায় ঘুম থেকে ওঠেন?',
                whyThisPhraseBn: 'রুটিন নিয়ে প্রশ্নে “what time do you usually...?” ব্যবহৃত হয় — “on workdays” মানে কাজের দিনগুলোতে (দিন-এর আগে on)।',
            },
            {
                speaker: 'B',
                name: 'Tariq',
                en: 'I normally wake up at half past six and go for a quick walk.',
                bn: 'আমি সাধারণত সাড়ে ছয়টায় ঘুম থেকে উঠি এবং চট করে একটু হাঁটতে বের হই।',
                whyThisPhraseBn: '“Half past six” মানে ৬:৩০। আর “quick walk” হলো সুন্দর Oxford collocation — হালকা ৩০ মিনিটের হাঁটা।',
            },
            {
                speaker: 'A',
                name: 'David',
                en: 'That sounds super healthy! Do you ever skip breakfast?',
                bn: 'এটা তো দারুণ স্বাস্থ্যকর! আপনি কি কখনো সকালের নাশতা বাদ দেন?',
                whyThisPhraseBn: '“Do you ever...?” দিয়ে জিজ্ঞেস করা হয় জীবনের অভ্যাস হিসেবে কখনো করেন কি না।',
            },
            {
                speaker: 'B',
                name: 'Tariq',
                en: 'Hardly ever! Even if I’m running late, I grab a banana and tea.',
                bn: 'প্রায় কখনোই না! এমনকি দেরি হয়ে গেলেও আমি একটা কলা আর চা খেয়ে নিই।',
                whyThisPhraseBn: '“Hardly ever” অর্থ খুবই কম বা প্রায় না-ই। “Running late” অর্থ হাতে সময় কম / দেরি হয়ে যাওয়া।',
            },
            {
                speaker: 'A',
                name: 'David',
                en: 'Smart habit! How do you unwind on the weekend?',
                bn: 'চমৎকার অভ্যাস! সপ্তাহান্তে কীভাবে বিশ্রাম নেন?',
                whyThisPhraseBn: 'Oxford-এ শুধু “relax” না বলে “unwind” (চাপ কাটিয়ে আরাম করা) প্রায়ই বলা হয়।',
            },
            {
                speaker: 'B',
                name: 'Tariq',
                en: 'Usually I sleep in till nine, then catch up with family and read.',
                bn: 'সাধারণত নয়টা পর্যন্ত একটু বেশি ঘুমাই, তারপর পরিবারের সাথে গল্প করি ও বই পড়ি।',
                whyThisPhraseBn: '“Sleep in” = ছুটির দিনে দেরি করে ঘুম থেকে ওঠা; “catch up with” = খোঁজখবর ও আড্ডা দেওয়া।',
            },
        ],
        keyTakeawaysBn: [
            '“Running late” মানে দেরি হয়ে যাচ্ছে — অত্যন্ত দরকারি কথ্য ফ্রেজ।',
            '“Hardly ever” = প্রায় কখনোই না; “Sleep in” = ছুটির দিনে বেশি ঘুমানো।',
            'সময়ের সাথে “at half past six”, কিন্তু দিনের আগে “on workdays / on the weekend”।',
        ],
        quizzes: [
            {
                promptBn: '“ছুটির দিনে দেরি পর্যন্ত ঘুমানো” — এর জন্য Oxford কথ্য ফ্রেজ কোনটি?',
                options: ['Sleep up', 'Sleep in', 'Sleep out', 'Sleep over'],
                correctIndex: 1,
                explanationBn: 'Sleep in = ছুটির সকালে স্বাভাবিকের চেয়ে বেশি সময় ঘুমানো।',
            },
            {
                promptBn: '“আমার একটু দেরি হয়ে যাচ্ছে” বলার সবচেয়ে প্রাকৃতিক উপায় কোনটি?',
                options: ['I am running late.', 'I am walking late.', 'My time is finish.', 'I late going.'],
                correctIndex: 0,
                explanationBn: '“I’m running late” — অফিস, বাস বা মিটিং সব জায়গায় দারুণ প্রাকৃতিক।',
            },
        ],
    },
    {
        id: 'ox-04-directions-in-town',
        number: 4,
        level: 'A2',
        oxfordUnitRef: 'Oxford Headway Unit 7 · Places I Like',
        title: 'Asking for & Giving Clear Directions',
        titleBn: '৪. শহরে পথ জিজ্ঞাসা ও সঠিক দিকনির্দেশনা দেওয়া',
        situationBn: 'নতুন শহরে একজন পথচারীকে লাইব্রেরি বা ব্যাংকের রাস্তা জিজ্ঞাসা করা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Visitor',
                en: 'Excuse me, is there a post office near here?',
                bn: 'মাফ করবেন, এখানকার আশেপাশে কি কোনো পোস্ট অফিস আছে?',
                whyThisPhraseBn: '“Excuse me” দিয়ে শুরু করলে অপরিচিত মানুষ খুশি হয়ে থেমে সাহায্য করে; অস্তিত্ব জানতে “Is there a...?”।',
            },
            {
                speaker: 'B',
                name: 'Local',
                en: 'Yes, there’s one on Station Road — about a five-minute walk.',
                bn: 'হ্যাঁ, স্টেশন রোডে একটা আছে — হেঁটে প্রায় পাঁচ মিনিটের পথ।',
                whyThisPhraseBn: 'পুরো “post office” দ্বিতীয়বার না বলে “there’s one” বলা হয়েছে — আর দূরত্ব সময়ে বললে (“five-minute walk”) বোঝা অনেক সহজ হয়।',
            },
            {
                speaker: 'A',
                name: 'Visitor',
                en: 'That’s handy! Could you tell me how to get there?',
                bn: 'খুব ভালো তো! ওখানে কীভাবে যাব একটু বলে দেবেন?',
                whyThisPhraseBn: '“How to get there?” হলো গন্তব্যে পৌঁছানোর উপায় জানার সবচেয়ে কমন প্রশ্ন (get = পৌঁছানো)।',
            },
            {
                speaker: 'B',
                name: 'Local',
                en: 'Sure! Go straight ahead past the traffic lights, then take the second left.',
                bn: 'নিশ্চয়ই! সোজা এগিয়ে ট্রাফিক সিগন্যাল পার হোন, তারপর দ্বিতীয় বাম গলিতে ঘুরুন।',
                whyThisPhraseBn: '“Go straight ahead” (সোজা যান) + “past...” (পার হয়ে) + “take the second left” (দ্বিতীয় বাম মোড় নিন)।',
            },
            {
                speaker: 'A',
                name: 'Visitor',
                en: 'Second left after the lights. Got it. Is it on the right or left?',
                bn: 'সিগন্যালের পর দ্বিতীয় বামে। বুঝেছি। ওটা কি ডান পাশে না বাম পাশে?',
                whyThisPhraseBn: 'শোনার পর সংক্ষেপে নিশ্চিত করা (“Second left... Got it”) ভুল হওয়ার ভয় কমায়।',
            },
            {
                speaker: 'B',
                name: 'Local',
                en: 'It’s right on your left, opposite the chemist. You can’t miss it!',
                bn: 'এটি ঠিক আপনার বাম পাশে, ফার্মেসির উল্টো দিকে। দেখলেই চিনতে পারবেন!',
                whyThisPhraseBn: 'ব্রিটিশ ইংরেজিতে ফার্মেসিকে প্রায়ই “chemist” বলে; এবং “You can’t miss it!” মানে এত স্পষ্ট যে খুঁজে পেতে একদম কষ্ট হবে না।',
            },
        ],
        keyTakeawaysBn: [
            'ব্রিটিশ/Oxford ইংরেজিতে “pharmacy”-কে প্রায়ই “chemist” বলে।',
            '“You can’t miss it” অর্থ জায়গাটা একদমই চোখের সামনে, সহজেই খুঁজে পাবেন।',
            'দূরত্ব বলতে মিটার-কিলোমিটারের বদলে “a five-minute walk” বললে দ্রুত বোঝা যায়।',
        ],
        quizzes: [
            {
                promptBn: 'কোনো রাস্তা বা দোকান সহজেই চোখে পড়বে বোঝাতে Oxford-এ কী বলা হয়?',
                options: ['You don’t lose it.', 'You can’t miss it.', 'You must catch it.', 'It is giant.'],
                correctIndex: 1,
                explanationBn: '“You can’t miss it” মানে জায়গাটি খুবই স্পষ্ট।',
            },
            {
                promptBn: '“সোজা গিয়ে প্রথম ডানে ঘুরুন” — সঠিক ইংরেজি কোনটি?',
                options: ['Go straight and take the first right.', 'Walk front and go right one.', 'Run straight to one right.', 'Straight left after first.'],
                correctIndex: 0,
                explanationBn: 'Take the first/second right/left হলো মোড় নেওয়ার প্রমিত প্রকাশ।',
            },
        ],
    },
    {
        id: 'ox-05-shopping-clothes',
        number: 5,
        level: 'A2',
        oxfordUnitRef: 'Oxford Headway Unit 12 · Shops & Fashion',
        title: 'Shopping for Clothes & Asking for Sizes',
        titleBn: '৫. কাপড়ের দোকানে সাইজ, ট্রায়াল ও কার্ড পেমেন্ট নিয়ে কথা',
        situationBn: 'শপিং মলে সেলস অ্যাসিস্ট্যান্টের সাথে শার্ট বা জ্যাকেট পছন্দ করা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Assistant',
                en: 'Hello there! Let me know if you need any help finding a size.',
                bn: 'হ্যালো! কোনো সাইজ খুঁজতে সাহায্য লাগলে আমাকে জানাবেন।',
                whyThisPhraseBn: 'Oxford দোকানে কর্মীরা প্রথমে সাহায্য অফার করেন; আপনি চাইলে বলুন “I’m just looking, thanks” যদি শুধু ঘুরে দেখতে চান!',
            },
            {
                speaker: 'B',
                name: 'Nadia',
                en: 'Thanks! Actually, do you have this blue blazer in a medium?',
                bn: 'ধন্যবাদ! আসলে এই নীল ব্লেজারটার মিডিয়াম সাইজ কি আপনাদের কাছে আছে?',
                whyThisPhraseBn: 'পোশাকের সাইজ জানতে সর্বদা “Do you have this in [medium / large / size 40]?” (in ব্যবহার হবে)।',
            },
            {
                speaker: 'A',
                name: 'Assistant',
                en: 'Let me check our stock... Yes, here you go! The fitting rooms are over there.',
                bn: 'আমি স্টক চেক করে দেখি... হ্যাঁ, এই নিন! ফিটিং রুম ওই দিকে।',
                whyThisPhraseBn: 'হাতে কোনো জিনিস দেওয়ার সময় “Here you go” বা “Here you are” বললে খুব ভদ্র শোনায়।',
            },
            {
                speaker: 'B',
                name: 'Nadia',
                en: 'Thank you. It looks great, though the sleeves feel slightly tight. Could I exchange it for a large?',
                bn: 'ধন্যবাদ। দেখতে দারুণ লাগছে, তবে হাতাটা একটু টাইট মনে হচ্ছে। লার্জ সাইজের সাথে বদলে নিতে পারি কি?',
                whyThisPhraseBn: '“Slightly tight” (হালকা টাইট) ও “exchange it for...” (বদলে নেওয়া) স্মার্ট শপিং ভাষা।',
            },
            {
                speaker: 'A',
                name: 'Assistant',
                en: 'Of course! This large fits you much better. Ready to pay at the till?',
                bn: 'অবশ্যই! এই লার্জ সাইজটা আপনাকে অনেক ভালো মানিয়েছে। ক্যাশ কাউন্টারে পেমেন্ট করবেন?',
                whyThisPhraseBn: 'ব্রিটিশ ইংরেজিতে দোকানের পেমেন্ট কাউন্টারকে “the till” বা “the checkout” বলা হয়।',
            },
            {
                speaker: 'B',
                name: 'Nadia',
                en: 'Yes, please! Do you take contactless cards? I’ll keep the receipt just in case.',
                bn: 'হ্যাঁ প্লিজ! আপনারা কি কন্টাক্টলেস কার্ড নেন? আর দরকার হতে পারে ভেবে রসিদটা রেখে দিচ্ছি।',
                whyThisPhraseBn: 'পেমেন্ট অপশন জানতে “Do you take cards?”; এবং “just in case” = যদি পরে বদলানোর দরকার হয় সেজন্য।',
            },
        ],
        keyTakeawaysBn: [
            'দোকানে শুধু ঘুরে দেখতে চাইলে বলুন: “I’m just browsing / just looking, thanks!”',
            'সাইজ চাইতে সর্বদা “in a medium / in a large” বলুন।',
            'ব্রিটিশ ইংরেজিতে ক্যাশ কাউন্টার = “till”, ট্রায়াল রুম = “fitting room” বা “changing room”।',
        ],
        quizzes: [
            {
                promptBn: 'দোকানি “Can I help you?” বললে আপনি যদি একা ঘুরে দেখতে চান, সেরা উত্তর কী?',
                options: ['No go away.', 'Thanks, I’m just looking for now!', 'Wait please no.', 'I don’t want shop.'],
                correctIndex: 1,
                explanationBn: '“I’m just looking, thanks” খুব ভদ্র ও বিশ্বজুড়ে প্রচলিত উত্তর।',
            },
            {
                promptBn: 'পোশাকের সাইজ চাওয়ার ক্ষেত্রে কোন Preposition বসে?',
                options: ['at medium', 'in a medium', 'on medium', 'for medium'],
                correctIndex: 1,
                explanationBn: '“Do you have this in a medium?” — সাইজ ও রঙ দুটোর আগেই “in” বসে।',
            },
        ],
    },
    {
        id: 'ox-06-weekend-holiday-story',
        number: 6,
        level: 'A2',
        oxfordUnitRef: 'Oxford Headway Unit 10 · Holiday Memories',
        title: 'Sharing Past Weekend & Holiday Stories',
        titleBn: '৬. অতীতের ভ্রমণ ও ছুটির গল্প বলা (Past Simple + Tag Questions)',
        situationBn: 'ছুটি কাটিয়ে অফিসে ফেরার পর বন্ধুর সাথে পাহাড়/সমুদ্র ভ্রমণের গল্প',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Jack',
                en: 'Welcome back, Millie! You went to Sylhet last weekend, didn’t you?',
                bn: 'স্বাগতম মিলি! গত সপ্তাহান্তে তুমি সিলেট গিয়েছিলে, তাই না?',
                whyThisPhraseBn: 'নিজের জানা তথ্য নিশ্চিত করতে শেষে Past ট্যাগ “didn’t you?” যোগ করা হয়েছে — কথা বলার দারুণ Oxford ছন্দ।',
            },
            {
                speaker: 'B',
                name: 'Millie',
                en: 'We did! Usually we stay in Dhaka, so this trip was a lovely change.',
                bn: 'হ্যাঁ গিয়েছিলাম! সাধারণত আমরা ঢাকাতেই থাকি, তাই এই ট্রিপটা দারুণ একটা পরিবর্তন ছিল।',
                whyThisPhraseBn: 'কেউ প্রশ্ন করলে শুধু “Yes” না বলে “We did!” (Short Auxiliary Reply) বলায় কথা খুব প্রাণবন্ত হয়েছে।',
            },
            {
                speaker: 'A',
                name: 'Jack',
                en: 'What was the weather like? Did it rain at all?',
                bn: 'আবহাওয়া কেমন ছিল? একটুও বৃষ্টি হয়েছিল কি?',
                whyThisPhraseBn: '“What was [something] like?” মানে কোনো জিনিস কেমন ছিল (আবহাওয়া, খাবার, মানুষ)। “At all” প্রশ্নের শেষে “একটুও কি?” বোঝায়।',
            },
            {
                speaker: 'B',
                name: 'Millie',
                en: 'Only on Saturday morning! On Sunday, the sun came out and we hiked through the tea gardens.',
                bn: 'শুধু শনিবার সকালে হয়েছিল! রবিবারে রোদ উঠল আর আমরা চা-বাগানের ভেতর দিয়ে ট্রেকিং করলাম।',
                whyThisPhraseBn: 'অতীতের গল্প পরপর বলতে দুটোই Past Simple: came out (উঠল) এবং hiked (হাঁটলাম)।',
            },
            {
                speaker: 'A',
                name: 'Jack',
                en: 'Sounds unforgettable! Did you buy any local tea before heading back?',
                bn: 'অবিশ্বাস্য সুন্দর মনে হচ্ছে! ফেরার আগে কি স্থানীয় চা কিনে এনেছ?',
                whyThisPhraseBn: '“Before heading back” = ফিরে আসার আগে (Before + V-ing)।',
            },
            {
                speaker: 'B',
                name: 'Millie',
                en: 'Of course! Let’s brew a pot right now — I brought a fresh packet for the office.',
                bn: 'অবশ্যই! চলো এখনই এক কেতলি বানাই — অফিসের সবার জন্য তাজা প্যাকেট এনেছি।',
                whyThisPhraseBn: '“Brew a pot (of tea)” অর্থ চা বানানো — খুব সুন্দর নেটিভ শব্দচয়ন।',
            },
        ],
        keyTakeawaysBn: [
            'আবহাওয়া বা অভিজ্ঞতা জানতে “How was...” ছাড়াও “What was the weather like?” বলুন।',
            '“Didn’t you? / We did!” ব্যবহার করে কথোপকথনে গতিশীলতা আনুন।',
            '“Before / After”-এর পর সরাসরি Verb দিলে সর্বদা V-ing হয় (“before heading back”)।',
        ],
        quizzes: [
            {
                promptBn: '“হোটেলটা কেমন ছিল?” — Oxford স্টাইলে “like” দিয়ে জিজ্ঞাসা কোনটি?',
                options: ['How did the hotel like?', 'What was the hotel like?', 'Did the hotel like?', 'What liked the hotel?'],
                correctIndex: 1,
                explanationBn: '“What + was/is + [noun] + like?” = জিনিসটা কেমন (বর্ণনা জানার প্রশ্ন)।',
            },
            {
                promptBn: '“You visited Cox’s Bazar last month, ___?” — সঠিক Tag?',
                options: ['wasn’t you', 'didn’t you', 'don’t you', 'haven’t you'],
                correctIndex: 1,
                explanationBn: 'Visited (Past Simple) থাকায় ট্যাগ হবে didn’t you?।',
            },
        ],
    },
    {
        id: 'ox-07-doctor-clinic',
        number: 7,
        level: 'B1',
        oxfordUnitRef: 'Oxford English File · Health & Clinic',
        title: 'At the Doctor’s: Symptoms & Prescription',
        titleBn: '৭. ডাক্তারের চেম্বারে উপসর্গ বলা ও পরামর্শ বোঝা',
        situationBn: 'সর্দি-জ্বর নিয়ে ডাক্তারের কাছে গিয়ে কতদিন ধরে অসুস্থ তা Present Perfect Continuous-এ বলা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Doctor',
                en: 'Come in, please. Have a seat. Now, what seems to be the trouble?',
                bn: 'ভেতরে আসুন, প্লিজ। বসুন। বলুন, কী সমস্যা হচ্ছে?',
                whyThisPhraseBn: 'অফিশিয়াল ক্লিনিকে ডাক্তাররা জিজ্ঞেস করেন “What seems to be the trouble?” বা “What brings you in today?”।',
            },
            {
                speaker: 'B',
                name: 'Patient',
                en: 'Hello, doctor. I’ve been feeling feverish and coughing heavily since Monday night.',
                bn: 'হ্যালো ডাক্তার। সোমবার রাত থেকে আমার জ্বর-জ্বর ভাব হচ্ছে এবং খুব কাশি হচ্ছে।',
                whyThisPhraseBn: 'অতীত (Monday night) থেকে এখনো চলছে তাই “I’ve been feeling + since Monday night” — এটাই সঠিক টেন্স!',
            },
            {
                speaker: 'A',
                name: 'Doctor',
                en: 'I see. Are you allergic to any antibiotics or painkillers?',
                bn: 'বুঝলাম। আপনার কি কোনো অ্যান্টিবায়োটিক বা ব্যথানাশক ওষুধে অ্যালার্জি আছে?',
                whyThisPhraseBn: 'Allergic-এর সাথে সর্বদা “to” বসে (allergic from নয়)।',
            },
            {
                speaker: 'B',
                name: 'Patient',
                en: 'Not that I know of. By the way, should I avoid cold water and heavy exercise?',
                bn: 'আমার জানামতে নেই। ভালো কথা, আমার কি ঠান্ডা পানি ও ভারী ব্যায়াম এড়িয়ে চলা উচিত?',
                whyThisPhraseBn: '“Not that I know of” = আমার জানামতে এমন কিছু নেই — অত্যন্ত মার্জিত উত্তর।',
            },
            {
                speaker: 'A',
                name: 'Doctor',
                en: 'Definitely! Drink warm fluids, get plenty of rest, and take this syrup twice daily after food.',
                bn: 'অবশ্যই! গরম তরল পান করুন, প্রচুর বিশ্রাম নিন, এবং এই সিরাপটি প্রতিদিন দুবার খাবারের পর খান।',
                whyThisPhraseBn: 'ওষুধ নেওয়ার ইংরেজি “eat medicine” নয় — সর্বদা বলুন “TAKE medicine / syrup”।',
            },
            {
                speaker: 'B',
                name: 'Patient',
                en: 'Thank you, doctor. If it doesn’t clear up in three days, should I come back for a follow-up?',
                bn: 'ধন্যবাদ ডাক্তার। তিন দিনের মধ্যে ভালো না হলে কি আবার ফলো-আপ দেখাতে আসব?',
                whyThisPhraseBn: 'সর্দি-কাশি বা র‍্যাশ কমে যাওয়া অর্থে “clear up” এবং পরবর্তী ভিজিট = “follow-up”।',
            },
        ],
        keyTakeawaysBn: [
            'ওষুধ খাওয়া কখনো “eat medicine” নয় — সবসময় “take medicine”।',
            'কতদিন ধরে অসুস্থ তা বলতে “I have been having / feeling... since/for” ব্যবহার করুন।',
            '“Not that I know of” = আমার জানা মতে না।',
        ],
        quizzes: [
            {
                promptBn: 'কোনো কিছুতে অ্যালার্জি আছে কিনা বলতে সঠিক Preposition কোনটি?',
                options: ['allergic with', 'allergic to', 'allergic from', 'allergic on'],
                correctIndex: 1,
                explanationBn: 'সর্বদা “allergic to [something]” ব্যবহৃত হয়।',
            },
            {
                promptBn: '“আমি দুই দিন ধরে জ্বরে ভুগছি” — ডাক্তারকে বলার সেরা শুদ্ধ বাক্য?',
                options: ['I suffer fever two days.', 'I’ve been feeling feverish for two days.', 'I am fever since two days.', 'I feel fever two days ago.'],
                correctIndex: 1,
                explanationBn: 'for two days চলমান অবস্থা তাই Present Perfect Continuous।',
            },
        ],
    },
    {
        id: 'ox-08-restaurant-complaint-polite',
        number: 8,
        level: 'B1',
        oxfordUnitRef: 'Oxford English File · Social Politeness',
        title: 'Handling a Mix-Up Politely at a Restaurant',
        titleBn: '৮. রেস্তোরাঁয় ভুল অর্ডার বা সমস্যা হলে ঝগড়া না করে ভদ্রভাবে সমাধান',
        situationBn: 'খাবার ঠান্ডা এলে বা অর্ডার উল্টোপাল্টা হলে ব্রিটিশ/অক্সফোর্ড ভদ্রতায় কথা বলা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Customer',
                en: 'Excuse me, sorry to bother you — I think there’s been a small mix-up with our order.',
                bn: 'মাফ করবেন, বিরক্ত করার জন্য দুঃখিত — মনে হয় আমাদের অর্ডারে একটু ভুল বোঝাবুঝি হয়েছে।',
                whyThisPhraseBn: '“You brought the wrong food!” বললে ওয়েটার রেগে যেতে পারে। Oxford রীতি: “Sorry to bother you — there’s been a small mix-up” (ভদ্র ও ঝামেলামুক্ত)।',
            },
            {
                speaker: 'B',
                name: 'Waiter',
                en: 'Oh, I do apologize! Let me check — what did you originally order?',
                bn: 'ওহ, আমি আন্তরিকভাবে ক্ষমাপ্রার্থী! একটু দেখি — আপনি মূলত কী অর্ডার করেছিলেন?',
                whyThisPhraseBn: '“I DO apologize” — এখানে “do” দিয়ে আন্তরিকতা ও দুঃখ প্রকাশে বিশেষ জোর দেওয়া হয়েছে।',
            },
            {
                speaker: 'A',
                name: 'Customer',
                en: 'I ordered grilled salmon with mashed potatoes, not fried fish, and my soup is lukewarm.',
                bn: 'আমি গ্রিলড স্যামন ও ম্যাশড পটেটো অর্ডার করেছিলাম, ফ্রাইড ফিশ নয়, আর আমার স্যুপটা প্রায় ঠান্ডা/কুসুম গরম।',
                whyThisPhraseBn: 'খাবার হালকা ঠান্ডা (যতটুকু গরম হওয়ার কথা ততটা না) বোঝাতে “lukewarm” চমৎকার শব্দ।',
            },
            {
                speaker: 'B',
                name: 'Waiter',
                en: 'Right away, sir. I’ll have the chef replace the main dish and warm up fresh soup immediately.',
                bn: 'এক্ষুনি স্যার। আমি শেফকে বলে মূল ডিশ বদলে দিচ্ছি এবং সাথে সাথে তাজা গরম স্যুপ আনছি।',
                whyThisPhraseBn: 'লক্ষ্য করুন Causative: “I’ll have the chef replace...” (আমি শেফকে দিয়ে বদলিয়ে দিচ্ছি)।',
            },
            {
                speaker: 'A',
                name: 'Customer',
                en: 'Thank you so much for sorting that out so quickly — we really appreciate it.',
                bn: 'এত দ্রুত বিষয়টি ঠিক করে দেওয়ার জন্য অনেক ধন্যবাদ — আমরা সত্যিই কৃতজ্ঞ।',
                whyThisPhraseBn: 'সমস্যা সমাধান করা = “sort out” (একটি অত্যন্ত জরুরি Phrasal Verb)।',
            },
        ],
        keyTakeawaysBn: [
            'ভুলের অভিযোগ নরমভাবে করতে বলুন: “Sorry to bother you, there seems to be a small mix-up.”',
            'সমস্যা মিটিয়ে দেওয়া = “sort out”; অর্ধ-ঠান্ডা খাবার = “lukewarm”।',
            '“I’ll have the chef replace it” — সুন্দর Causative (Have + ব্যক্তি + V1) এর বাস্তব উদাহরণ!',
        ],
        quizzes: [
            {
                promptBn: 'যেকোনো ভুল বোঝাবুঝি বা সমস্যা “সমাধান করে ফেলা” অর্থে কোন Phrasal Verb ব্যবহৃত হয়?',
                options: ['sort out', 'put off', 'run out', 'call off'],
                correctIndex: 0,
                explanationBn: 'Sort something out = জট খুলে সমস্যা মিটিয়ে দেওয়া।',
            },
            {
                promptBn: 'ওয়েটার বলেছেন “I do apologize” — এখানে “do” কেন বসল?',
                options: ['ভুল ইংরেজি', 'অতীত বোঝাতে', 'ক্ষমা চাওয়ায় বিশেষ আন্তরিকতা ও জোর দিতে', 'প্রশ্ন করতে'],
                correctIndex: 2,
                explanationBn: 'Emphatic “do” আন্তরিকতা বাড়াতে ব্যবহৃত হয়।',
            },
        ],
    },
    {
        id: 'ox-09-phone-reschedule',
        number: 9,
        level: 'B1',
        oxfordUnitRef: 'Oxford Business Result · Phoning & Scheduling',
        title: 'Professional Phone Call & Rescheduling a Meeting',
        titleBn: '৯. অফিশিয়াল ফোনে মিটিংয়ের সময় বদলানো ও বিনয়ী যোগাযোগ',
        situationBn: 'জরুরি কারণে বিকেলের মিটিং পরের দিন সকালে নেওয়ার জন্য সহকর্মীকে কল',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Reception',
                en: 'Good morning, Apex Digital. How may I direct your call?',
                bn: 'সুপ্রভাত, অ্যাপেক্স ডিজিটাল। আপনার কলটি কোন বিভাগে সংযুক্ত করব?',
                whyThisPhraseBn: 'রিসেপশনিস্টরা বলেন “How may I direct your call?” বা “Who would you like to speak to?”।',
            },
            {
                speaker: 'B',
                name: 'Sami',
                en: 'Hello, this is Sami Rahman calling from LearnCare. Could you put me through to Ms. Rina?',
                bn: 'হ্যালো, আমি লার্নকেয়ার থেকে সামি রহমান বলছি। দয়া করে মিস রিনার সাথে সংযোগ দেবেন?',
                whyThisPhraseBn: 'ফোনে নিজের পরিচয়ে সবসময় “This is [Name] speaking/calling” এবং লাইন ট্রান্সফারে “put me through to...”।',
            },
            {
                speaker: 'A',
                name: 'Rina',
                en: 'Hi Sami! Rina speaking. Everything alright with our four o’clock call?',
                bn: 'হাই সামি! রিনা বলছি। আমাদের চারটার কলের সবকিছু ঠিক আছে তো?',
                whyThisPhraseBn: 'ক্যাজুয়াল কর্পোরেটে “Is everything alright?” সংক্ষেপে “Everything alright?” বলা হয়।',
            },
            {
                speaker: 'B',
                name: 'Sami',
                en: 'Actually, something urgent just came up at our end. Would it be possible to move it to tomorrow at ten?',
                bn: 'আসলে আমাদের দিক থেকে হঠাৎ জরুরি একটি কাজ চলে এসেছে। এটি কি আগামীকাল সকাল দশটায় নেওয়া সম্ভব হবে?',
                whyThisPhraseBn: 'মিটিং পেছানোর চমৎকার কারণ: “Something urgent came up at our end” এবং বিনীত অনুরোধ: “Would it be possible to...?”।',
            },
            {
                speaker: 'A',
                name: 'Rina',
                en: 'Let me check my calendar... Tomorrow at ten works perfectly for me.',
                bn: 'ক্যালেন্ডারটা দেখে নিই... কাল সকাল দশটা আমার জন্য একদম ঠিক আছে।',
                whyThisPhraseBn: 'সময় পছন্দ হলে “Okay, fine” বলার বদলে Oxford/Business ভাষায় বলুন “Tomorrow at ten works for me!”।',
            },
            {
                speaker: 'B',
                name: 'Sami',
                en: 'Wonderful! I’ll send an updated calendar invite right away. Speak soon!',
                bn: 'চমৎকার! আমি এক্ষুনি আপডেটেড ক্যালেন্ডার ইনভাইট পাঠাচ্ছি। শীঘ্রই কথা হবে!',
                whyThisPhraseBn: 'বিদায় বেলায় “Speak soon!” বা “Talk to you tomorrow!” খুব প্রফেশনাল ও উষ্ণ।',
            },
        ],
        keyTakeawaysBn: [
            'হঠাৎ জরুরি কাজ পড়া = “Something urgent came up”।',
            'সময় ম্যাচ করলে বলুন: “That works for me!” বা “That suits me well.”।',
            'ফোনে কখনো “I am Sami” না বলে “This is Sami calling” বলুন।',
        ],
        quizzes: [
            {
                promptBn: 'প্রস্তাবিত সময় আপনার জন্য সুবিধাজনক বোঝাতে কর্পোরেট ফ্রেজ কোনটি?',
                options: ['Ten o’clock works for me.', 'Ten o’clock does me.', 'Ten o’clock is job.', 'Ten o’clock makes good.'],
                correctIndex: 0,
                explanationBn: '[Time] works for me = এই সময়টা আমার জন্য একদম সুবিধাজনক।',
            },
            {
                promptBn: 'হঠাৎ কোনো জরুরি কাজ এসে পড়া বোঝাতে কোন Phrasal Verb ব্যবহৃত হয়েছে?',
                options: ['came down', 'came up', 'went up', 'got off'],
                correctIndex: 1,
                explanationBn: 'Something came up = অনাকাঙ্ক্ষিত জরুরি কাজ বা সমস্যা উপস্থিত হওয়া।',
            },
        ],
    },
    {
        id: 'ox-10-airport-hotel-problem',
        number: 10,
        level: 'B2',
        oxfordUnitRef: 'Oxford Headway Upper-Int · Travel & Accommodation',
        title: 'Solving an Air Conditioning Issue at a Hotel',
        titleBn: '১০. হোটেলে রুম সমস্যা ও ভদ্রভাবে রুম বদলানোর অনুরোধ (B2 Causative + Politeness)',
        situationBn: 'হোটেল রুমের এসি নষ্ট থাকায় রিসেপশনে কথা বলে সমাধান বা নতুন রুম নেওয়া',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Guest',
                en: 'Excuse me, I checked into Room 405 an hour ago, and I’m having trouble with the air conditioning.',
                bn: 'মাফ করবেন, আমি এক ঘণ্টা আগে ৪০৫ নম্বর রুমে চেক-ইন করেছি, এবং এসি নিয়ে একটু সমস্যা হচ্ছে।',
                whyThisPhraseBn: '“Having trouble with...” হলো কোনো যন্ত্র বা সার্ভিস কাজ না করলে তা জানানোর ভদ্রতম উপায়।',
            },
            {
                speaker: 'B',
                name: 'Receptionist',
                en: 'I’m very sorry about that, sir. What seems to be happening?',
                bn: 'এর জন্য আমি আন্তরিকভাবে দুঃখিত, স্যার। কী সমস্যা হচ্ছে বলুন তো?',
                whyThisPhraseBn: 'সমস্যার বিস্তারিত জানতে “What seems to be happening?” ব্যবহার করা হয়।',
            },
            {
                speaker: 'A',
                name: 'Guest',
                en: 'It makes a loud rattling noise and won’t cool the room down. Could you have maintenance look at it?',
                bn: 'এটি জোরে শব্দ করছে এবং রুম ঠান্ডা হচ্ছে না। আপনি কি মেইনটেন্যান্স টিমকে দিয়ে এটা দেখাতে পারবেন?',
                whyThisPhraseBn: 'খেয়াল করুন ২টি জিনিস: ১) “won’t cool down” (কোনো যন্ত্র কাজ না করলে “won’t” বলা হয়), ২) Causative: “have maintenance look at it”!',
            },
            {
                speaker: 'B',
                name: 'Receptionist',
                en: 'Of course. Actually, since you have an early flight, would you rather I upgraded you to a quiet corner suite?',
                bn: 'অবশ্যই। আসলে সকালে আপনার ফ্লাইট থাকায় আমি কি আপনাকে বরং একটি নিরিবিলি কর্নার স্যুইটে আপগ্রেড করে দেব?',
                whyThisPhraseBn: '“Would you rather + Sub + Past (upgraded)” হলো B2 লেভেলের অত্যন্ত মার্জিত প্রস্তাব!',
            },
            {
                speaker: 'A',
                name: 'Guest',
                en: 'That would be fantastic, as long as there’s no extra charge, of course!',
                bn: 'তা তো দারুণ হবে, যদি অবশ্য কোনো বাড়তি চার্জ না লাগে!',
                whyThisPhraseBn: '“As long as...” = এই শর্তে যে... (শর্তসাপেক্ষে রাজি হওয়ার স্মার্ট ফ্রেজ)।',
            },
            {
                speaker: 'B',
                name: 'Receptionist',
                en: 'Complimentary, of course! Here’s your new key card. Enjoy your stay!',
                bn: 'অবশ্যই ফ্রি/কমপ্লিমেন্টারি! এই নিন আপনার নতুন চাবি কার্ড। শুভ অবস্থান!',
                whyThisPhraseBn: 'হোটেল ও এয়ারলাইন্সে ফ্রি সুবিধাকে “Free” না বলে ভদ্র ভাষায় “Complimentary” বলা হয়।',
            },
        ],
        keyTakeawaysBn: [
            'কোনো মেশিন কাজ না করলে বলে “It won’t turn on / won’t cool down” (Future অর্থে নয়, জেদ বা অচলতা অর্থে)।',
            'হোটেল/রেস্তোরাঁয় ফ্রি সেবা = “Complimentary”।',
            '“As long as there’s no extra charge” — বাড়তি টাকা ছাড়া বোঝাতে চমৎকার ব্যবহার।',
        ],
        quizzes: [
            {
                promptBn: 'কোনো যন্ত্র বা দরজা চেষ্টা করেও কাজ না করলে কোন ব্যবহারটি সঠিক?',
                options: ['The door won’t open!', 'The door isn’t opening yesterday.', 'The door not open.', 'Door refused opening.'],
                correctIndex: 0,
                explanationBn: 'যন্ত্র বা দরজা চালু/খুলতে না চাইলে “won’t + V1” খুবই স্বাভাবিক ইংরেজি।',
            },
            {
                promptBn: 'হোটেল ইন্ডাস্ট্রিতে “একদম ফ্রি (অতিথির সম্মানে)” বোঝাতে কোন শব্দটি ব্যবহৃত হয়?',
                options: ['Cheaply', 'Complimentary', 'Bonusless', 'Zeroed'],
                correctIndex: 1,
                explanationBn: 'Complimentary = অতিথি সেবার অংশ হিসেবে বিনামূল্যে দেওয়া।',
            },
        ],
    },
    {
        id: 'ox-11-giving-advice-conditionals',
        number: 11,
        level: 'B2',
        oxfordUnitRef: 'Oxford English File · Dilemmas & Conditionals',
        title: 'Giving Thoughtful Advice to a Friend (2nd Conditional)',
        titleBn: '১১. বন্ধুকে কঠিন সিদ্ধান্তে বুদ্ধিদীপ্ত পরামর্শ দেওয়া (If I were you & Had better)',
        situationBn: 'চাকরি ও বিদেশে উচ্চশিক্ষার মধ্যে দোটানায় পড়া বন্ধুকে পরামর্শ দেওয়া',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Farhan',
                en: 'I’m torn between taking this local bank job and preparing for a Master’s abroad. What would you do?',
                bn: 'স্থানীয় ব্যাংকের চাকরিটা নেব নাকি বিদেশে মাস্টার্সের প্রস্তুতি নেব — দোটানায় আছি। তুমি কী করতে?',
                whyThisPhraseBn: 'দুটো বিকল্পের মাঝে সিদ্ধান্ত নিতে না পারা = “I’m torn between A and B” — দারুণ B2/C1 এক্সপ্রেশন!',
            },
            {
                speaker: 'B',
                name: 'Zara',
                en: 'That’s a tough call! If I were in your shoes, I’d actually take the job for a year first.',
                bn: 'কঠিন সিদ্ধান্ত বটে! আমি তোমার জায়গায় হলে আসলে আগে এক বছরের জন্য চাকরিটা নিতাম।',
                whyThisPhraseBn: '“Tough call” = কঠিন সিদ্ধান্ত; এবং “If I were in your shoes” = “If I were you”-এর আরেকটি সুন্দর Oxford ইডিয়ম।',
            },
            {
                speaker: 'A',
                name: 'Farhan',
                en: 'Really? Won’t working full-time slow down my IELTS preparation?',
                bn: 'সত্যিই? ফুল-টাইম কাজ করলে কি আমার আইইএলটিএস প্রস্তুতি ধীর হয়ে যাবে না?',
                whyThisPhraseBn: 'নেগেটিভ প্রশ্ন “Won’t [something] slow down...?” দিয়ে আশঙ্কা প্রকাশ করা হয়েছে।',
            },
            {
                speaker: 'B',
                name: 'Zara',
                en: 'Not if you manage your evenings well! Plus, work experience makes your scholarship profile way stronger.',
                bn: 'সন্ধ্যাগুলো ঠিকমতো কাজে লাগালে মোটেও না! তাছাড়া কাজের অভিজ্ঞতা তোমার স্কলারশিপ প্রোফাইলকে অনেক শক্তিশালী করে।',
                whyThisPhraseBn: '“Not if you...” দিয়ে সংক্ষিপ্ত শর্তের উত্তর ও “way stronger” (অনেক বেশি শক্তিশালী) ব্যবহার দেখুন।',
            },
            {
                speaker: 'A',
                name: 'Farhan',
                en: 'Good point! And I’d save up some emergency funds before flying too.',
                bn: 'দারুণ যুক্তি! আর বিদেশে উড়াল দেওয়ার আগে কিছু জরুরি টাকাও জমাতে পারব।',
                whyThisPhraseBn: 'টাকা জমানো = “save up” (Phrasal Verb)।',
            },
            {
                speaker: 'B',
                name: 'Zara',
                en: 'Exactly! Look, you’d better reply to the HR email before five today so you don’t lose the offer.',
                bn: 'একদম ঠিক! দেখো, আজ পাঁচটার আগেই এইচআর ইমেইলের উত্তর দেওয়া তোমার জন্য ভালো হবে, নইলে অফারটা হারাতে পারো।',
                whyThisPhraseBn: 'সময় কম থাকায় সতর্কতামূলক পরামর্শ দিতে “you’d better reply... so you don’t lose...” ব্যবহৃত হয়েছে।',
            },
        ],
        keyTakeawaysBn: [
            'দুটো কঠিন পছন্দের মাঝে দোটানায় থাকলে বলুন: “I’m torn between A and B.”',
            '“If I were in your shoes” = “If I were you” (আমি তোমার অবস্থায় হলে)।',
            '“That’s a tough call” = আসলেই কঠিন সিদ্ধান্ত।',
        ],
        quizzes: [
            {
                promptBn: '“আমি দুটো ভালো সুযোগের মাঝে সিদ্ধান্ত নিতে হিমশিম খাচ্ছি” — সেরা ইডিয়ম?',
                options: ['I am broken between two.', 'I’m torn between the two options.', 'I am cut in two.', 'I split on options.'],
                correctIndex: 1,
                explanationBn: 'Be torn between A and B অর্থ দুটি বিষয়ের মাঝে দ্বিধায় থাকা।',
            },
            {
                promptBn: '“If I ___ in your shoes, I’d accept it.” — শূন্যস্থানে কী বসবে?',
                options: ['am', 'was', 'were', 'had'],
                correctIndex: 2,
                explanationBn: 'কাল্পনিক 2nd Conditional-এ “If I were...” বসে।',
            },
        ],
    },
    {
        id: 'ox-12-agreeing-disagreeing-debate',
        number: 12,
        level: 'C1',
        oxfordUnitRef: 'Oxford Academic & Business Discussion · Persuasion',
        title: 'Nuanced Discussion: Agreeing & Disagreeing Tactfully',
        titleBn: '১২. বুদ্ধিদীপ্ত আলোচনা — শালীনতা বজায় রেখে জোরালো যুক্তি ও দ্বিমত (C1 Debate)',
        situationBn: 'অফিস বা ইউনিভার্সিটি সেমিনারে রিমোট ওয়ার্ক বনাম অফিস ওয়ার্ক নিয়ে প্যানেল আলোচনা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Moderator',
                en: 'Let’s hear both sides: does working from home boost productivity or hurt team culture?',
                bn: 'চলুন দুই দিকই শুনি: বাসা থেকে কাজ করা কি উৎপাদনশীলতা বাড়ায় নাকি টিম কালচার নষ্ট করে?',
                whyThisPhraseBn: '“Let’s hear both sides” দিয়ে নিরপেক্ষভাবে প্যানেল আলোচনা শুরু করা হয়।',
            },
            {
                speaker: 'B',
                name: 'Arif',
                en: 'From a practical standpoint, eliminating a two-hour commute lets employees deliver far deeper focus.',
                bn: 'বাস্তবসম্মত দিক থেকে দেখলে, দুই ঘণ্টার যাতায়াত বাদ দিলে কর্মীরা অনেক গভীর মনোযোগ দিয়ে কাজ করতে পারেন।',
                whyThisPhraseBn: '“Eliminating... lets employees deliver...” — Gerund দিয়ে সাবজেক্ট তৈরি করা উচ্চস্তরের C1 বাক্য।',
            },
            {
                speaker: 'A',
                name: 'Maya',
                en: 'I see what Arif means, and I agree to some extent. However, creative sparks often happen face-to-face by the coffee machine.',
                bn: 'আরিফ কী বোঝাতে চাইছে আমি বুঝেছি, এবং কিছুটা একমত। তবে নতুন আইডিয়ার স্ফুলিঙ্গ প্রায়ই সামনাসামনি আড্ডায় তৈরি হয়।',
                whyThisPhraseBn: 'অসাধারণ C1 ভারসাম্য: প্রথমে প্রতিপক্ষের যুক্তি স্বীকার (“I see what... means”), তারপর “to some extent” + “However”!',
            },
            {
                speaker: 'B',
                name: 'Arif',
                en: 'Fair enough! Not only do new hires learn faster in person, but mentoring feels much warmer too.',
                bn: 'যুক্তিযুক্ত বটে! নতুন কর্মীরা সামনাসামনি শুধু দ্রুত শেখেই না, বরং মেন্টরিংও অনেক আন্তরিক লাগে।',
                whyThisPhraseBn: 'লক্ষ্য করুন Inversion: “Not only DO new hires learn...” — জোর দেওয়ার চমৎকার C1 প্রয়োগ।',
            },
            {
                speaker: 'A',
                name: 'Maya',
                en: 'So perhaps it isn’t an all-or-nothing choice. Ideally, a three-two hybrid model gives us the best of both worlds.',
                bn: 'তাহলে হয়তো এটি কেবল একতরফা কোনো পছন্দ নয়। আদর্শগতভাবে তিন-দুই হাইব্রিড মডেল আমাদের দুদিকেরই সেরা সুবিধা দেয়।',
                whyThisPhraseBn: '“Best of both worlds” = দুই দিক থেকেই সুবিধা পাওয়া; আর “all-or-nothing” = হয় সব না হয় কিছুই নয়।',
            },
        ],
        keyTakeawaysBn: [
            'তর্কে অপরের যুক্তিকে সম্মান দিয়ে বলুন: “I see what you mean; however...” বা “Fair enough!”',
            '“The best of both worlds” = দুটো ভিন্ন পদ্ধতির সেরা দিক একসাথে পাওয়া।',
            '“Not only do [Subject]... but also...” ব্যবহার করলে বক্তব্যে C1 গভীরতা আসে।',
        ],
        quizzes: [
            {
                promptBn: 'দুটো পদ্ধতিরই সেরা সুবিধা একসাথে পাওয়া বোঝাতে কোন ইডিয়মটি ব্যবহৃত হয়েছে?',
                options: ['all or nothing', 'best of both worlds', 'double trouble', 'fair trade'],
                correctIndex: 1,
                explanationBn: 'The best of both worlds = একই সাথে দুটি ভিন্ন অবস্থার সেরা সুবিধা উপভোগ করা।',
            },
            {
                promptBn: 'দ্বিমত পোষণের আগে অপরের কথাকে একটু সম্মান দেওয়ার সেরা C1 শুরু কোনটি?',
                options: ['You are blind!', 'I see what you mean to some extent; however...', 'Shut up, listen to me.', 'That is completely stupid.'],
                correctIndex: 1,
                explanationBn: 'Acknowledge → Hedge (“to some extent”) → Counter (“however”) হলো গোল্ডেন নিয়ম।',
            },
        ],
    },
    {
        id: 'ox-13-beginner-family-home',
        number: 13,
        level: 'A1',
        headwayBook: 1,
        oxfordUnitRef: 'Oxford Headway Beginner Unit 4 · Family & Friends',
        title: 'Talking About Family, Ages & Jobs',
        titleBn: '১৩. পরিবার, বয়স ও পেশার পরিচয় (Headway Beginner Book 1)',
        situationBn: 'ফোনের ছবি দেখিয়ে নতুন বন্ধুকে নিজের মা-বাবা ও ভাইবোনের পরিচয় দেওয়া',
        isFreePreview: true,
        lines: [
            {
                speaker: 'A',
                name: 'Ben',
                en: 'Is that a photo of your family on your phone,Tariq?',
                bn: 'তারিক, ওটা কি তোমার ফোনে পরিবারের ছবি?',
                whyThisPhraseBn: 'জিনিস দেখিয়ে পরিচয় জানতে “Is that a photo of...?” ব্যবহৃত হয়।',
            },
            {
                speaker: 'B',
                name: 'Tariq',
                en: 'Yes! This is my father — he’s fifty-two and he works as an accountant.',
                bn: 'হ্যাঁ! ইনি আমার বাবা — তাঁর বয়স ৫২ বছর এবং তিনি একজন অ্যাকাউন্ট্যান্ট হিসেবে কাজ করেন।',
                whyThisPhraseBn: 'বয়স বলতে “he IS fifty-two” (has নয়!) এবং পেশা বলতে “works AS an [job]” বা “is an [job]”।',
            },
            {
                speaker: 'A',
                name: 'Ben',
                en: 'He looks really kind! And who’s the young girl next to your mother?',
                bn: 'তাঁকে খুব সদয় দেখাচ্ছে! আর তোমার মায়ের পাশের ছোট মেয়েটি কে?',
                whyThisPhraseBn: 'চেহারা দেখে গুণ বোঝাতে “looks + Adjective” (looks kind)।',
            },
            {
                speaker: 'B',
                name: 'Tariq',
                en: 'That’s my younger sister, Zara. She’s nineteen and studies medicine.',
                bn: 'ও আমার ছোট বোন জারা। ওর বয়স ১৯ এবং সে মেডিকেলে পড়ে।',
                whyThisPhraseBn: 'দূরের/ছবির মানুষকে দেখাতে “That’s [Name]” এবং বর্তমান পড়াশোনায় “studies...”।',
            },
        ],
        keyTakeawaysBn: [
            'বয়স বলতে সবসময় “am/is/are + সংখ্যা”, কখনো “have 19 years” নয়।',
            '“Looks kind / looks happy” মানে দেখতে তেমন লাগছে।',
        ],
        quizzes: [
            {
                promptBn: '“আমার বোনের বয়স ১৯ বছর” — Headway Beginner নিয়মে সঠিক বাক্য?',
                options: ['My sister has nineteen years.', 'My sister is nineteen years old.', 'Sister age nineteen.', 'She having nineteen.'],
                correctIndex: 1,
                explanationBn: 'বয়স সর্বদা Be verb (is) দিয়ে বলা হয়।',
            },
        ],
    },
    {
        id: 'ox-14-preint-train-station-tickets',
        number: 14,
        level: 'B1',
        headwayBook: 3,
        oxfordUnitRef: 'Oxford Headway Pre-Intermediate · Going Places',
        title: 'Buying Train Tickets & Platform Enquiries',
        titleBn: '১৪. ট্রেন স্টেশনে রিটার্ন টিকিট কেনা ও প্ল্যাটফর্ম খোঁজা (Headway Pre-Int Book 3)',
        situationBn: 'রেলওয়ে টিকিট কাউন্টারে সময়সূচি ও ফিরতি টিকিট নিশ্চিত করা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Passenger',
                en: 'Excuse me, could I get an off-peak return ticket to Sylhet, please?',
                bn: 'মাফ করবেন, সিলেটের জন্য একটি অফ-পিক যাওয়া-আসার টিকিট পেতে পারি কি?',
                whyThisPhraseBn: 'Oxford/UK ট্রাভেলে “round-trip”-কে বলে “return ticket”, আর কম ভিড়ের সাশ্রয়ী টিকিটকে বলে “off-peak”।',
            },
            {
                speaker: 'B',
                name: 'Clerk',
                en: 'Certainly. When are you travelling out, and do you need a window seat?',
                bn: 'নিশ্চয়ই। আপনি কখন রওনা দিচ্ছেন, এবং আপনার কি জানালার পাশের সিট লাগবে?',
                whyThisPhraseBn: '“Travelling out” মানে যাওয়ার যাত্রা (আর ফেরাকে বলে “coming back”)।',
            },
            {
                speaker: 'A',
                name: 'Passenger',
                en: 'On the 2:15 express, please. By the way, do I have to change trains anywhere?',
                bn: 'দুপুর ২:১৫-র এক্সপ্রেসে দিন। ভালো কথা, আমাকে কি কোথাও ট্রেন বদলাতে হবে?',
                whyThisPhraseBn: '“Do I have to change trains?” মানে সরাসরি যাবে নাকি মাঝপথে ট্রেন বদলাতে হবে।',
            },
            {
                speaker: 'B',
                name: 'Clerk',
                en: 'No, it’s a direct service! It leaves from Platform 4 — better head over there now.',
                bn: 'না, এটি সরাসরি ট্রেন! এটি প্ল্যাটফর্ম ৪ থেকে ছাড়বে — এখনই ওদিকে যাওয়া ভালো।',
                whyThisPhraseBn: '“Better head over there” (আগে had বাদ দিয়ে কথ্য রূপ) মানে এখনই ওদিকে চলে যান।',
            },
        ],
        keyTakeawaysBn: [
            'যাওয়া-আসার টিকিট = “return ticket”, শুধু যাওয়ার টিকিট = “single / one-way ticket”।',
            'ট্রেন বদলানো = “change trains”; সরাসরি গেলে = “direct service”।',
        ],
        quizzes: [
            {
                promptBn: 'মাঝপথে নেমে অন্য ট্রেনে উঠতে হবে কি না জানতে কোন প্রশ্নটি সঠিক?',
                options: ['Do I have to change trains?', 'Must I exchange train?', 'Should I move trains?', 'Are trains replacing?'],
                correctIndex: 0,
                explanationBn: 'Change trains = এক ট্রেন থেকে নেমে সংযোগকারী অন্য ট্রেনে ওঠা।',
            },
        ],
    },
    {
        id: 'ox-15-intermediate-job-interview-prep',
        number: 15,
        level: 'B1',
        headwayBook: 4,
        oxfordUnitRef: 'Oxford Headway Intermediate · Working Life',
        title: 'Job Interview: Strengths, Experience & Motivation',
        titleBn: '১৫. ইন্টারভিউতে অভিজ্ঞতা ও আগ্রহ প্রকাশ (Headway Intermediate Book 4)',
        situationBn: 'টিম কো-অর্ডিনেটর পদের জন্য ম্যানেজারের সাথে সংক্ষিপ্ত সাক্ষাৎকার',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Interviewer',
                en: 'Thanks for coming in, Nadia! What made you apply for this coordinator role?',
                bn: 'আসার জন্য ধন্যবাদ নাদিয়া! এই কো-অর্ডিনেটর পদে আবেদন করতে আপনাকে কী অনুপ্রাণিত করল?',
                whyThisPhraseBn: '“What made you apply...?” হলো Causative প্রশ্ন — কেন আপনি আগ্রহী হলেন তা জানতে।',
            },
            {
                speaker: 'B',
                name: 'Nadia',
                en: 'I’ve been managing small student teams for two years, and I’d love to grow within a dynamic company like yours.',
                bn: 'আমি দুই বছর ধরে ছোট স্টুডেন্ট টিম পরিচালনা করছি, আর আপনাদের মতো গতিশীল প্রতিষ্ঠানে এগিয়ে যেতে চাই।',
                whyThisPhraseBn: 'অতীত থেকে চলমান অভিজ্ঞতায় “I’ve been managing... for two years” নিখুঁত টেন্স!',
            },
            {
                speaker: 'A',
                name: 'Interviewer',
                en: 'Great! How well do you cope when several deadlines clash at once?',
                bn: 'দারুণ! একসাথে কয়েকটি ডেডলাইন পড়ে গেলে আপনি কীভাবে সামলান?',
                whyThisPhraseBn: 'চাপ সামলানো = “cope with / handle pressure”; একসাথে পড়া = “clash”।',
            },
            {
                speaker: 'B',
                name: 'Nadia',
                en: 'I stay calm, prioritize urgent tasks first, and keep everyone updated so nobody misses a beat.',
                bn: 'আমি শান্ত থাকি, জরুরি কাজগুলো আগে ভাগ করি এবং সবাইকে আপডেটেড রাখি যাতে কোনো ছন্দপতন না হয়।',
                whyThisPhraseBn: '“Never miss a beat” একটি সুন্দর ইডিয়ম যার অর্থ তাল বা গতি না হারিয়ে নিখুঁতভাবে চালিয়ে যাওয়া।',
            },
        ],
        keyTakeawaysBn: [
            'চাপ বা কঠিন পরিস্থিতি সামলানো বোঝাতে “cope with” ব্যবহার করুন।',
            'নিজের কাজের সময়কাল বলতে Present Perfect Continuous (“I’ve been working for...”) বলুন।',
        ],
        quizzes: [
            {
                promptBn: 'কাজের চাপ সামলে চলা বোঝাতে Headway Intermediate-এ কোন Verb-Phrase ব্যবহৃত হয়?',
                options: ['cope with pressure', 'fight pressure', 'eat pressure', 'run pressure'],
                correctIndex: 0,
                explanationBn: 'Cope with = কঠিন পরিস্থিতি সফলভাবে সামলানো।',
            },
        ],
    },
    {
        id: 'ox-16-upperint-expressing-surprise-news',
        number: 16,
        level: 'B2',
        headwayBook: 5,
        oxfordUnitRef: 'Oxford Headway Upper-Intermediate · Everyday Attitudes',
        title: 'Reacting with Surprise, Sympathy & Exclamation',
        titleBn: '১৬. খবরে বিস্ময়, সহানুভূতি ও উচ্ছ্বাস দেখানো (Headway Upper-Int Book 5)',
        situationBn: 'বন্ধুর হঠাৎ পদোন্নতি ও ল্যাপটপ হারানোর দুই বিপরীত খবরে স্বাভাবিক Oxford প্রতিক্রিয়া',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Samir',
                en: 'You won’t believe what happened this morning — I actually got offered the scholarship!',
                bn: 'আজ সকালে কী হয়েছে বিশ্বাস করবে না — আমি সত্যিই স্কলারশিপটা পেয়ে গেছি!',
                whyThisPhraseBn: 'উত্তেজনাপূর্ণ খবর দেওয়ার শুরুর হুক: “You won’t believe what happened!”।',
            },
            {
                speaker: 'B',
                name: 'Rina',
                en: 'No way! Are you serious? What incredible news — you truly deserved it!',
                bn: 'তাই নাকি! সত্যি বলছ? কী অসাধারণ খবর — তুমি সত্যিই এর যোগ্য ছিলে!',
                whyThisPhraseBn: 'মনে রাখুন: “What + incredible news!” (news আনকাউন্টেবল তাই “What a news!” ভুল — “a” বসবে না!)।',
            },
            {
                speaker: 'A',
                name: 'Samir',
                en: 'Thanks! Though on the flip side, my luggage got delayed at the terminal last night.',
                bn: 'ধন্যবাদ! তবে উল্টো দিকে খারাপ খবর হলো, গত রাতে টার্মিনালে আমার লাগেজ দেরি হয়ে গেছে।',
                whyThisPhraseBn: '“On the flip side” মানে মুদ্রার অপর পিঠে / অন্যদিকে।',
            },
            {
                speaker: 'B',
                name: 'Rina',
                en: 'Oh, what a nightmare! How frustrating — let me know if you need to borrow a spare bag!',
                bn: 'ওহ, কী ভোগান্তি! কতটা বিরক্তিকর — বাড়তি ব্যাগ লাগলে অবশ্যই আমাকে জানিও!',
                whyThisPhraseBn: '“What a nightmare!” এবং “How frustrating!” হলো সহানুভূতি ও বিস্ময়ের আসল B2 Exclamation।',
            },
        ],
        keyTakeawaysBn: [
            'বিস্ময়সূচক নিয়ম: What + [Noun] (“What a pity!”, “What great news!” — news-এ a নেই!), কিন্তু শুধু Adjective থাকলে “How + [Adj]!” (“How awful!”)।',
            'সুখবরে বলুন “You truly deserved it!”; দুঃখবরে বলুন “What a shame / nightmare!”।',
        ],
        quizzes: [
            {
                promptBn: 'কোন বিস্ময়সূচক বাক্যটি ১০০% শুদ্ধ?',
                options: ['What a great news!', 'What great news!', 'How great news!', 'What a terrible weather!'],
                correctIndex: 1,
                explanationBn: 'News এবং Weather আনকাউন্টেবল, তাই এদের আগে “a” বসে না।',
            },
        ],
    },
    {
        id: 'ox-17-upperint-social-arrangements',
        number: 17,
        level: 'B2',
        headwayBook: 5,
        oxfordUnitRef: 'Oxford Headway Upper-Intermediate · Getting Together',
        title: 'Making Social Plans & Negotiating Schedules',
        titleBn: '১৭. ব্যস্ত শিডিউলের মাঝে দেখা করার সময় বের করা (Headway Upper-Int Book 5)',
        situationBn: 'দুজনের ব্যস্ত সপ্তাহ থেকে ডিনারের জন্য উপযুক্ত সময় ঠিক করা',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Tariq',
                en: 'We’ve been meaning to catch up for ages! Are you tied up all week?',
                bn: 'অনেক দিন ধরেই তোমার সাথে আড্ডা দেওয়ার কথা ভাবছি! পুরো সপ্তাহ কি খুব ব্যস্ত আছ?',
                whyThisPhraseBn: '“Mean to do” = অনেকদিন ধরে প্ল্যান করা; “tied up” = কাজে পুরোপুরি আটকে বা ব্যস্ত থাকা।',
            },
            {
                speaker: 'B',
                name: 'Mina',
                en: 'Tell me about it! Wednesday’s out, I’m afraid, as I’m attending a late seminar.',
                bn: 'আর বলো না! বুধবার সম্ভব নয় দুঃখিত, কারণ আমার একটা লম্বা সেমিনার আছে।',
                whyThisPhraseBn: '“Tell me about it!” মানে “একদম ঠিক বলেছ / আমারও একই অবস্থা”; “[Day]’s out” = ওই দিন সম্ভব না।',
            },
            {
                speaker: 'A',
                name: 'Tariq',
                en: 'How are you fixed for Thursday evening around seven thirty?',
                bn: 'বৃহস্পতিবার সন্ধ্যা সাড়ে সাতটার দিকে তোমার শিডিউল কেমন?',
                whyThisPhraseBn: '“How are you fixed for [time]?” হলো আসল Oxford/British উপায় জিজ্ঞাসা করার — ওই সময়ে ফ্রি আছেন কিনা!',
            },
            {
                speaker: 'B',
                name: 'Mina',
                en: 'Thursday sounds ideal! Let’s pencil it in for seven thirty and confirm on the day.',
                bn: 'বৃহস্পতিবার তো একদম পারফেক্ট! সাড়ে সাতটা ধরে রাখি এবং সেদিন সকালে কনফার্ম করব।',
                whyThisPhraseBn: '“Pencil it in” = আপাতত পেন্সিলে সময়টা লিখে/ধরে রাখা (পরে প্রয়োজনে বদলানো যাবে)।',
            },
        ],
        keyTakeawaysBn: [
            '“Tied up” = খুব ব্যস্ত; “How are you fixed for Thursday?” = বৃহস্পতিবার কেমন ফ্রি আছ?',
            '“Pencil it in” = আপাতত খসড়া শিডিউল ঠিক করে রাখা।',
        ],
        quizzes: [
            {
                promptBn: '“আপাতত ক্যালেন্ডারে সময়টা ধরে রাখা (চূড়ান্ত না হওয়া পর্যন্ত)” — কোন ফ্রেজটি Oxford-এ ব্যবহৃত?',
                options: ['Pen it hard', 'Pencil it in', 'Draw it out', 'Erase it up'],
                correctIndex: 1,
                explanationBn: 'Pencil something in = অস্থায়ীভাবে অ্যাপয়েন্টমেন্ট ঠিক রাখা।',
            },
        ],
    },
    {
        id: 'ox-18-advanced-diplomatic-negotiation',
        number: 18,
        level: 'C1',
        headwayBook: 6,
        oxfordUnitRef: 'Oxford Headway Advanced · Rhetorical Diplomacy',
        title: 'Diplomatic Softening, Humour & Persuasion',
        titleBn: '১৮. উচ্চপর্যায়ের কূটনীতি ও কৌশলী রাজি করানো (Headway Advanced Book 6)',
        situationBn: 'সিনিয়র পার্টনারের অবাস্তব ডেডলাইন প্রস্তাব ভদ্র রসবোধ ও যুক্তিতে নরমভাবে বদলানো',
        isFreePreview: false,
        lines: [
            {
                speaker: 'A',
                name: 'Director',
                en: 'Ideally, we’d love all fifty video modules scripted, recorded, and live by next Monday!',
                bn: 'সবচেয়ে ভালো হতো যদি আগামী সোমবারের মধ্যেই ৫০টি ভিডিওর স্ক্রিপ্ট, রেকর্ডিং ও লাইভ সব হয়ে যেত!',
                whyThisPhraseBn: 'সিনিয়র যখন অবাস্তব চাহিদা দেন, তখন “Ideally...” বা “We’d love...” বলে চাপ দেন।',
            },
            {
                speaker: 'B',
                name: 'Lead',
                en: 'I admire the ambition! Though to be completely candid, Monday might be pushing our luck on quality.',
                bn: 'আপনার উচ্চাকাঙ্ক্ষা দারুণ! তবে একদম খোলাখুলি বললে, সোমবার মান বজায় রেখে সব শেষ করাটা একটু বেশি ঝুঁকি হয়ে যাবে।',
                whyThisPhraseBn: '“To be completely candid” = একদম সৎভাবে বললে; “pushing our luck” = সাধ্যের অতিরিক্ত ঝুঁকি নেওয়া (চমৎকার নরম ভঙ্গি!)।',
            },
            {
                speaker: 'A',
                name: 'Director',
                en: 'I hear you — nobody wants a rushed launch. What’s a realistic compromise in your eyes?',
                bn: 'বুঝতে পারছি — তাড়াহুড়োর লঞ্চ কেউ চায় না। আপনার দৃষ্টিতে বাস্তবসম্মত সমঝোতা কী হতে পারে?',
                whyThisPhraseBn: '“In your eyes” মানে আপনার দৃষ্টিতে।',
            },
            {
                speaker: 'B',
                name: 'Lead',
                en: 'Were we to launch twenty polished units on Monday and release ten daily after, we’d build momentum without cutting corners.',
                bn: 'আমরা যদি সোমবার ঝকঝকে ২০টি ইউনিট চালু করি এবং তারপর প্রতিদিন ১০টি করে রিলিজ করি, তবে মান নষ্ট না করেই দারুণ গতি পাব।',
                whyThisPhraseBn: 'অসাধারণ C1 Inversion Conditional: “Were we to launch...” (= If we launched) + ইডিয়ম “cutting corners”!',
            },
        ],
        keyTakeawaysBn: [
            'সিনিয়রদের “Impossible!” না বলে ব্যবহার করুন: “To be completely candid, that might be pushing our luck.”',
            '“Were we to [V1]...” = If-এর বদলে অত্যন্ত মার্জিত C1 কন্ডিশনাল।',
        ],
        quizzes: [
            {
                promptBn: 'বাস্তবতার বাইরে গিয়ে বাড়তি ঝুঁকি নেওয়া বোঝাতে কোন ইডিয়মটি ব্যবহৃত হয়েছে?',
                options: ['pushing our luck', 'pulling our chair', 'breaking our glass', 'saving our pocket'],
                correctIndex: 0,
                explanationBn: 'Push one’s luck = সীমা ছাড়িয়ে বেশি ঝুঁকি নেওয়া।',
            },
        ],
    },
];
