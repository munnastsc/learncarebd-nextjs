export interface Expression100Item {
    num: number;
    chapter: number;
    chapterTitleBn: string;
    expression: string;
    tag: string;
    meaningBn: string;
    literalBn: string;
    explanationBn: string;
    dialogueAEn: string;
    dialogueABn: string;
    dialogueBEn: string;
    dialogueBBn: string;
    alternatives: string[];
}

export interface ExpressionChapter {
    id: number;
    range: string;
    titleBn: string;
    subtitleEn: string;
}

export const EXPRESSION_CHAPTERS: ExpressionChapter[] = [
    { id: 1, range: '01–10', titleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর', subtitleEn: 'Everyday Icebreakers' },
    { id: 2, range: '11–20', titleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ', subtitleEn: 'Work, Study & Smart Habits' },
    { id: 3, range: '21–30', titleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ', subtitleEn: 'Emotions & Feelings' },
    { id: 4, range: '31–40', titleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি', subtitleEn: 'Clarity, Secrets & Thinking' },
    { id: 5, range: '41–50', titleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ', subtitleEn: 'Money, Shopping & Value' },
    { id: 6, range: '51–60', titleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা', subtitleEn: 'Time, Urgency & Prudence' },
    { id: 7, range: '61–70', titleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত', subtitleEn: 'Action, Risk & Courage' },
    { id: 8, range: '71–80', titleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক', subtitleEn: 'People & Relationships' },
    { id: 9, range: '81–90', titleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো', subtitleEn: 'Turning Points & Growth' },
    { id: 10, range: '91–100', titleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি', subtitleEn: 'Native Praise & Finale' },
];

export const EXPRESSIONS_100: Expression100Item[] = [
    {
        num: 1, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'Break a leg!', tag: 'INFORMAL • ENCOURAGING',
        meaningBn: 'শুভকামনা! দারুণ করে দেখাও!', literalBn: 'পা ভাঙো (থিয়েটারের কুসংস্কার থেকে আসা)',
        explanationBn: 'কাউকে পরীক্ষা, স্পিচ বা ইন্টারভিউয়ের আগে "Good luck" না বলে আরও স্মার্টভাবে উৎসাহ দিতে এটি ব্যবহৃত হয়।',
        dialogueAEn: 'I am so nervous about my speech!', dialogueABn: 'আমি আমার বক্তৃতা নিয়ে খুব নার্ভাস!',
        dialogueBEn: "You'll be amazing. Break a leg!", dialogueBBn: 'তুমি দারুণ করবে। শুভকামনা!',
        alternatives: ['Good luck!', 'Best of luck!', "Knock 'em dead!"]
    },
    {
        num: 2, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'A piece of cake', tag: 'INFORMAL • EVERYDAY',
        meaningBn: 'পানির মতো সহজ / একদম সহজ কাজ', literalBn: 'এক টুকরো কেক',
        explanationBn: 'কোনো পরীক্ষা বা কাজ যখন একদম সহজ মনে হয়, তখন Very easy না বলে A piece of cake বলা হয়।',
        dialogueAEn: 'How was the English exam?', dialogueABn: 'ইংরেজি পরীক্ষা কেমন হয়েছিল?',
        dialogueBEn: 'Oh, it was a piece of cake!', dialogueBBn: 'ওহ, ওটা তো পানির মতো সহজ ছিল!',
        alternatives: ['Easy as pie', 'A breeze', "Child's play", 'Walk in the park']
    },
    {
        num: 3, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'Fingers crossed!', tag: 'INFORMAL • HOPEFUL',
        meaningBn: 'আশা করছি ভালো কিছুই হবে!', literalBn: 'আঙুল আড়াআড়ি রাখা',
        explanationBn: 'রেজাল্ট, ভিসা বা কোনো ভালো খবরের অপেক্ষায় থাকলে শুভ প্রত্যাশা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'My visa result comes out tomorrow.', dialogueABn: 'আগামীকাল আমার ভিসার রেজাল্ট বের হবে।',
        dialogueBEn: 'Fingers crossed! You will get it.', dialogueBBn: 'দোয়া রইল! তুমি অবশ্যই পাবে।',
        alternatives: ['Keep your fingers crossed', 'Hopefully', 'Wishing for the best']
    },
    {
        num: 4, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'Long story short', tag: 'CONVERSATIONAL • SMART',
        meaningBn: 'সংক্ষেপে বলতে গেলে / আসল কথা হলো', literalBn: 'লম্বা গল্প ছোট করে',
        explanationBn: 'দীর্ঘ কাহিনী না বলে মূল কথাটি দ্রুত বুঝিয়ে দিতে কথার শুরুতে এটি ব্যবহার করা হয়।',
        dialogueAEn: 'Why did you miss the train?', dialogueABn: 'তুমি ট্রেন মিস করলে কেন?',
        dialogueBEn: 'Long story short, my alarm never went off.', dialogueBBn: 'সংক্ষেপে বলি, আমার অ্যালার্মটা একদমই বাজেনি।',
        alternatives: ['In short', 'Basically', 'To cut a long story short']
    },
    {
        num: 5, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'Works for me!', tag: 'CASUAL • POLITE',
        meaningBn: 'আমার কোনো আপত্তি নেই / চলবে!', literalBn: 'আমার জন্য কাজ করে',
        explanationBn: 'সময়, জায়গা বা প্ল্যান নিয়ে সম্মতি জানাতে Yes, I agree-এর বদলে এটি দারুণ প্রাকৃতিক শোনায়।',
        dialogueAEn: 'Shall we meet at 6 PM near Dhanmondi?', dialogueABn: 'আমরা কি সন্ধ্যা ৬টায় ধানমন্ডির কাছে দেখা করব?',
        dialogueBEn: 'Sure, 6 PM works for me.', dialogueBBn: 'অবশ্যই, সন্ধ্যা ৬টা আমার জন্য একদম ঠিক আছে।',
        alternatives: ['Sounds good!', "I'm fine with that", 'Count me in!']
    },
    {
        num: 6, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'Better late than never', tag: 'PROVERB • WARM',
        meaningBn: 'একেবারে না হওয়ার চেয়ে দেরিতে হওয়া ভালো', literalBn: 'না হওয়ার চেয়ে দেরি ভালো',
        explanationBn: 'কেউ দেরি করে এলে বা কোনো কাজ দেরিতে শুরু করলে তাকে স্বস্তি দিতে এটি বলা হয়।',
        dialogueAEn: "Sorry I'm 30 minutes late!", dialogueABn: 'দুঃখিত, আমি ৩০ মিনিট দেরি করে ফেললাম!',
        dialogueBEn: 'No worries, better late than never!', dialogueBBn: 'চিন্তা নেই, না আসার চেয়ে দেরিতে আসা ভালো!',
        alternatives: ['Never too late', 'Good thing you made it']
    },
    {
        num: 7, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'No big deal', tag: 'CASUAL • REASSURING',
        meaningBn: 'এমন কিছু বড় ব্যাপার না / ঠিক আছে', literalBn: 'বড় কোনো ব্যাপার নয়',
        explanationBn: 'কেউ দুঃখ প্রকাশ করলে বা ধন্যবাদ দিলে ভদ্রভাবে "সমস্যা নেই" বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'I accidentally spilled water on the desk, sorry!', dialogueABn: 'ভুল করে টেবিলে পানি ফেলে দিয়েছি, সরি!',
        dialogueBEn: "No big deal, I'll wipe it.", dialogueBBn: 'কোনো ব্যাপার না, আমি মুছে ফেলছি।',
        alternatives: ['No worries', "Don't mention it", 'Never mind']
    },
    {
        num: 8, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'So far, so good', tag: 'CONVERSATIONAL • POSITIVE',
        meaningBn: 'এখন পর্যন্ত সব ঠিকঠাক চলছে', literalBn: 'এতদূর পর্যন্ত বেশ ভালো',
        explanationBn: 'নতুন চাকরি, কোর্স বা প্রজেক্টের অগ্রগতি কেমন চলছে জিজ্ঞেস করলে এটি বলা হয়।',
        dialogueAEn: 'How is your new job going?', dialogueABn: 'তোমার নতুন চাকরি কেমন চলছে?',
        dialogueBEn: 'So far, so good! Everyone is friendly.', dialogueBBn: 'এখন পর্যন্ত দারুণ! সবাই বেশ মিশুক।',
        alternatives: ['Everything is going smoothly', 'All good up to now']
    },
    {
        num: 9, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'By the way', tag: 'EVERYDAY • ESSENTIAL',
        meaningBn: 'ওহ ভালো কথা / প্রসঙ্গক্রমে', literalBn: 'পথের ধারে / কথা প্রসঙ্গে',
        explanationBn: 'কথোপকথনের মাঝখানে হঠাৎ নতুন কোনো বিষয় যোগ করতে এটি ব্যবহার করা হয়।',
        dialogueAEn: 'The meeting ends at four.', dialogueABn: 'মিটিং বিকেল ৪টায় শেষ হবে।',
        dialogueBEn: 'By the way, did you check my email?', dialogueBBn: 'ভালো কথা, তুমি কি আমার ইমেইলটা দেখেছ?',
        alternatives: ['Incidentally', 'Speaking of which', 'Oh, before I forget']
    },
    {
        num: 10, chapter: 1, chapterTitleBn: 'অধ্যায় ১: দৈনন্দিন শুভেচ্ছা ও স্মার্ট উত্তর',
        expression: 'Make up your mind!', tag: 'DIRECT • EVERYDAY',
        meaningBn: 'সিদ্ধান্ত নাও! / এক মত হও!', literalBn: 'মন স্থির করো',
        explanationBn: 'কেউ বারবার সিদ্ধান্ত বদলালে বা দোটানায় ভুগলে দ্রুত স্থির হতে বলতে এটি ব্যবহৃত হয়।',
        dialogueAEn: 'Should I wear the blue shirt or black?', dialogueABn: 'আমি কি নীল শার্ট পরব নাকি কালো?',
        dialogueBEn: 'We are late—make up your mind!', dialogueBBn: 'আমাদের দেরি হয়ে যাচ্ছে—দ্রুত সিদ্ধান্ত নাও!',
        alternatives: ['Decide!', 'Choose one!', 'Come to a decision']
    },
    {
        num: 11, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Call it a day', tag: 'OFFICE & DAILY • VERY COMMON',
        meaningBn: 'আজকের মতো কাজ শেষ করা', literalBn: 'এটাকে একটা দিন বলা',
        explanationBn: 'অফিস বা পড়াশোনা যথেষ্ট হয়েছে, এখন থামব—এমন অর্থে নেটিভরা এটি নিয়মিত বলেন।',
        dialogueAEn: "We've been coding for ten hours.", dialogueABn: 'আমরা দশ ঘণ্টা ধরে কোডিং করছি।',
        dialogueBEn: "Let's save the files and call it a day.", dialogueBBn: 'চলো ফাইল সেভ করে আজকের মতো শেষ করি।',
        alternatives: ['Wrap up for today', 'Stop working', 'Call it a night']
    },
    {
        num: 12, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Back to square one', tag: 'OFFICE & PROBLEM • COMMON',
        meaningBn: 'আবার শূন্য থেকে শুরু করা', literalBn: 'প্রথম ঘরে ফিরে আসা',
        explanationBn: 'কোনো পরিকল্পনা পুরোপুরি ব্যর্থ হলে আবার প্রথম থেকে শুরু করতে হলে এটি বলা হয়।',
        dialogueAEn: 'Did the client approve the design?', dialogueABn: 'ক্লায়েন্ট কি ডিজাইনটা পছন্দ করেছে?',
        dialogueBEn: 'No, we are back to square one.', dialogueBBn: 'না, আমাদের আবার শূন্য থেকে শুরু করতে হবে।',
        alternatives: ['Start from scratch', 'Back to the drawing board']
    },
    {
        num: 13, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'On the same page', tag: 'PROFESSIONAL • TEAM',
        meaningBn: 'একই মতে থাকা / সব বিষয় পরিষ্কার থাকা', literalBn: 'একই পৃষ্ঠায় থাকা',
        explanationBn: 'টিম বা দুজন মানুষ একই পরিকল্পনা বা সিদ্ধান্ত সম্পর্কে পুরোপুরি একমত কি না বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Let us confirm the deadline.', dialogueABn: 'চলো ডেডলাইনটা নিশ্চিত করি।',
        dialogueBEn: 'Yes, I want everyone on the same page.', dialogueBBn: 'হ্যাঁ, আমি চাই সবার মাঝে যেন স্পষ্ট একমত থাকে।',
        alternatives: ['In agreement', 'See eye to eye', 'Think alike']
    },
    {
        num: 14, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Cut corners', tag: 'WORK • CRITICAL',
        meaningBn: 'খরচ বা সময় বাঁচাতে মান নষ্ট করা', literalBn: 'কোণা কেটে দেওয়া',
        explanationBn: 'তাড়াহুড়ো বা কম খরচে কোনো কাজ দায়সারাভাবে করা বোঝাতে এটি ব্যবহৃত হয়।',
        dialogueAEn: 'Why did the roof leak so soon?', dialogueABn: 'ছাদ এত তাড়াতাড়ি চুইয়ে পড়ল কেন?',
        dialogueBEn: 'Because the builder cut corners.', dialogueBBn: 'কারণ ঠিকাদার কাজে ফাঁকি দিয়েছিল।',
        alternatives: ['Take shortcuts', 'Do a sloppy job', 'Skimp on quality']
    },
    {
        num: 15, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Get the hang of it', tag: 'FRIENDLY • LEARNING',
        meaningBn: 'ধীরে ধীরে কৌশলটা ধরে ফেলা / অভ্যস্ত হওয়া', literalBn: 'ঝুলে থাকার কায়দা বোঝা',
        explanationBn: 'নতুন কোনো সফটওয়্যার, গাড়ি চালানো বা ইংরেজি বলা ধীরে ধীরে সহজ লাগা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Is driving manual hard at first?', dialogueABn: 'শুরুতে কি ম্যানুয়াল গাড়ি চালানো কঠিন?',
        dialogueBEn: "Yes, but you'll soon get the hang of it.", dialogueBBn: 'হ্যাঁ, কিন্তু কয়েক দিনেই হাত চলে আসবে।',
        alternatives: ['Master it', 'Figure it out', 'Learn the ropes']
    },
    {
        num: 16, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Think outside the box', tag: 'CREATIVE • BUSINESS',
        meaningBn: 'গতানুগতিক চিন্তার বাইরে নতুন কিছু ভাবা', literalBn: 'বাক্সের বাইরে চিন্তা করা',
        explanationBn: 'সাধারণ নিয়মের বাইরে গিয়ে সৃজনশীল সমাধান বের করার পরামর্শ দিতে ব্যবহৃত হয়।',
        dialogueAEn: 'Sales are flat this month.', dialogueABn: 'এই মাসে বিক্রি বাড়ছে না।',
        dialogueBEn: 'We need to think outside the box.', dialogueBBn: 'আমাদের একটু ব্যতিক্রমীভাবে ভাবতে হবে।',
        alternatives: ['Be creative', 'Think differently', 'Innovate']
    },
    {
        num: 17, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Burn the midnight oil', tag: 'STUDY & WORK • CLASSIC',
        meaningBn: 'অনেক রাত জেগে পড়াশোনা বা কাজ করা', literalBn: 'মাঝরাতের তেল পোড়ানো',
        explanationBn: 'পরীক্ষা বা ডেডলাইনের আগে গভীর রাত পর্যন্ত পরিশ্রম করা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'You look tired today!', dialogueABn: 'আজ তোমাকে ক্লান্ত দেখাচ্ছে!',
        dialogueBEn: 'I burned the midnight oil for IELTS.', dialogueBBn: 'আইএলটিএসের জন্য অনেক রাত জেগে পড়েছি।',
        alternatives: ['Pull an all-nighter', 'Stay up late working']
    },
    {
        num: 18, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Pull your weight', tag: 'TEAMWORK • DIRECT',
        meaningBn: 'নিজের ভাগের দায়িত্ব ঠিকমতো পালন করা', literalBn: 'নিজের ওজন টানা',
        explanationBn: 'দলগত কাজে সবাই সমান পরিশ্রম করবে—কাউকে নিজের দায়িত্ব নিতে বলার সময় এটি ব্যবহার হয়।',
        dialogueAEn: 'Rafi never joins our group prep.', dialogueABn: 'রাফি কখনো আমাদের গ্রুপ কাজে আসে না।',
        dialogueBEn: 'Everyone has to pull their weight here.', dialogueBBn: 'এখানে সবাইকে নিজের অংশের কাজ করতে হবে।',
        alternatives: ['Do your fair share', 'Contribute equally']
    },
    {
        num: 19, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Hit the books', tag: 'STUDENT • INFORMAL',
        meaningBn: 'মন দিয়ে পড়াশোনা শুরু করা', literalBn: 'বইয়ের ওপর আঘাত করা',
        explanationBn: 'আড্ডা বাদ দিয়ে পড়াশোনায় বসার সময় স্টুডেন্টরা দারুণভাবে এটি ব্যবহার করে।',
        dialogueAEn: 'Are you coming to play cricket?', dialogueABn: 'তুমি কি ক্রিকেট খেলতে আসছ?',
        dialogueBEn: 'Sorry bro, I need to hit the books.', dialogueBBn: 'সরি ভাই, আমার এখন পড়তে বসতে হবে।',
        alternatives: ['Study hard', 'Crack open the books']
    },
    {
        num: 20, chapter: 2, chapterTitleBn: 'অধ্যায় ২: অফিস, পড়াশোনা ও দলগত কাজ',
        expression: 'Ahead of the curve', tag: 'SMART • MODERN',
        meaningBn: 'সময়ের চেয়ে এগিয়ে থাকা', literalBn: 'বাঁকের আগে থাকা',
        explanationBn: 'অন্যদের চেয়ে আগে নতুন দক্ষতা বা প্রযুক্তি শিখে এগিয়ে থাকা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Why are you learning AI tools now?', dialogueABn: 'তুমি এখন থেকেই এআই টুলস শিখছ কেন?',
        dialogueBEn: 'I want to stay ahead of the curve.', dialogueBBn: 'আমি সবার চেয়ে এগিয়ে থাকতে চাই।',
        alternatives: ['Ahead of the game', 'Cutting-edge', 'Leading the pack']
    },
    {
        num: 21, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Under the weather', tag: 'DAILY • POLITE',
        meaningBn: 'শরীরটা একটু খারাপ লাগা / অসুস্থ বোধ করা', literalBn: 'আবহাওয়ার নিচে',
        explanationBn: 'হালকা জ্বর, সর্দি বা ক্লান্তি বোধ করলে I am sick-এর বদলে ভদ্রভাবে এটি বলা হয়।',
        dialogueAEn: 'Are you joining the dinner tonight?', dialogueABn: 'তুমি কি আজ রাতের ডিনারে আসছ?',
        dialogueBEn: "I'm feeling a bit under the weather today.", dialogueBBn: 'আজ শরীরটা একটু খারাপ লাগছে।',
        alternatives: ['Feeling unwell', 'Not feeling 100%', 'Out of sorts']
    },
    {
        num: 22, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Over the moon', tag: 'JOYFUL • EXPRESSIVE',
        meaningBn: 'আনন্দে আত্মহারা হওয়া / মহাখুশি', literalBn: 'চাঁদের ওপরে',
        explanationBn: 'অপ্রত্যাশিত কোনো সাফল্য বা সুখবরে ভীষণ খুশি হলে এটি ব্যবহার করা হয়।',
        dialogueAEn: 'Did she get the scholarship?', dialogueABn: 'সে কি স্কলারশিপ পেয়েছে?',
        dialogueBEn: 'Yes! She is over the moon!', dialogueBBn: 'হ্যাঁ! সে আনন্দে আত্মহারা!',
        alternatives: ['On cloud nine', 'Thrilled to bits', 'Walking on air']
    },
    {
        num: 23, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Down in the dumps', tag: 'INFORMAL • EMOTIONAL',
        meaningBn: 'মন মরা হয়ে থাকা / ভীষণ মন খারাপ', literalBn: 'ময়লার স্তূপে পড়ে থাকা',
        explanationBn: 'কারও মন ভীষণ খারাপ থাকলে বা বিষণ্ণ দেখলে এই ইডিয়মটি ব্যবহৃত হয়।',
        dialogueAEn: "Why hasn't Tariq spoken all morning?", dialogueABn: 'তারিক সকাল থেকে কথা বলছে না কেন?',
        dialogueBEn: "He's down in the dumps after the match.", dialogueBBn: 'ম্যাচ হারার পর ওর মন ভীষণ খারাপ।',
        alternatives: ['Feeling blue', 'Low-spirited', 'Heartbroken']
    },
    {
        num: 24, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Lose your cool', tag: 'CONVERSATIONAL • DRAMATIC',
        meaningBn: 'মাথা গরম করে ফেলা / ধৈর্য হারানো', literalBn: 'নিজের ঠান্ডা ভাব হারানো',
        explanationBn: 'রাগের মাথায় নিজেকে নিয়ন্ত্রণ রাখতে না পারা বোঝাতে এটি ব্যবহৃত হয়।',
        dialogueAEn: 'The customer shouted at me twice.', dialogueABn: 'কাস্টমার আমার ওপর দুবার চিৎকার করেছে।',
        dialogueBEn: "Stay calm, don't lose your cool.", dialogueBBn: 'শান্ত থাকো, মাথা গরম কোরো না।',
        alternatives: ['Lose your temper', 'Blow up', 'Snap at someone']
    },
    {
        num: 25, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Butterflies in my stomach', tag: 'VIVID • EVERYDAY',
        meaningBn: 'উত্তেজনা বা ভয়ে পেটের ভেতর গুড়গুড় করা', literalBn: 'পেটে প্রজাপতি ওড়া',
        explanationBn: 'মঞ্চে ওঠা, ইন্টারভিউ বা প্রথম ডেটের আগে মিষ্টি নার্ভাসনেস বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Ready for your first live class?', dialogueABn: 'প্রথম লাইভ ক্লাসের জন্য প্রস্তুত?',
        dialogueBEn: 'I have butterflies in my stomach!', dialogueBBn: 'ভয় আর উত্তেজনায় আমার বুক ধড়ফড় করছে!',
        alternatives: ['Nervous', 'Jittery', 'On edge']
    },
    {
        num: 26, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Back on your feet', tag: 'ENCOURAGING • RECOVERY',
        meaningBn: 'অসুস্থতা বা বিপদ কাটিয়ে আবার ঘুরে দাঁড়ানো', literalBn: 'আবার নিজের পায়ে দাঁড়ানো',
        explanationBn: 'রোগ বা আর্থিক ক্ষতির পর সুস্থ হয়ে স্বাভাবিক জীবনে ফেরা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'How is your father after the fever?', dialogueABn: 'জ্বরের পর তোমার বাবা এখন কেমন আছেন?',
        dialogueBEn: "He's much better and back on his feet.", dialogueBBn: 'অনেক ভালো আছেন, আবার হাঁটাচলা করছেন।',
        alternatives: ['Recover', 'Bounce back', 'Up and running']
    },
    {
        num: 27, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Peace of mind', tag: 'CALM • DEEP',
        meaningBn: 'মনের প্রশান্তি / দুশ্চিন্তামুক্ত অবস্থা', literalBn: 'মনের শান্তি',
        explanationBn: 'নিরাপত্তা বা স্বস্তির কারণে যে মানসিক শান্তি পাওয়া যায়, তা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Why do you keep backups of everything?', dialogueABn: 'তুমি সবকিছুর ব্যাকআপ রাখো কেন?',
        dialogueBEn: 'Just for my own peace of mind.', dialogueBBn: 'শুধু নিজের মনের প্রশান্তির জন্য।',
        alternatives: ['Serenity', 'Calmness', 'Stress-free feeling']
    },
    {
        num: 28, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Drive someone crazy', tag: 'INFORMAL • EXPRESSIVE',
        meaningBn: 'কাউকে বিরক্ত করে পাগলপ্রায় করে তোলা', literalBn: 'কাউকে পাগল বানিয়ে চালানো',
        explanationBn: 'বারবার একই শব্দ বা আচরণে ভীষণ বিরক্ত হলে এই এক্সপ্রেশন ব্যবহার করা হয়।',
        dialogueAEn: 'Why did you close the window?', dialogueABn: 'জানালাটা বন্ধ করলে কেন?',
        dialogueBEn: 'The street noise was driving me crazy!', dialogueBBn: 'রাস্তার শব্দে আমার মাথা খারাপ হয়ে যাচ্ছিল!',
        alternatives: ['Drive me nuts', 'Get on my nerves', 'Irritate me']
    },
    {
        num: 29, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'Keep your chin up!', tag: 'WARM • MOTIVATIONAL',
        meaningBn: 'হতাশ হয়ো না! মন শক্ত রাখো!', literalBn: 'থুতনি উঁচু রাখো',
        explanationBn: 'খারাপ সময়ে বন্ধুকে সাহস জোগাতে ও মাথা উঁচু করে লড়তে অনুপ্রাণিত করতে বলা হয়।',
        dialogueAEn: "I didn't pass the test this time.", dialogueABn: 'আমি এবার পরীক্ষায় পাস করতে পারিনি।',
        dialogueBEn: 'Keep your chin up! Next time is yours.', dialogueBBn: 'মন খারাপ কোরো না! পরের বার তোমারই হবে।',
        alternatives: ['Stay strong!', "Don't give up!", 'Hang in there!']
    },
    {
        num: 30, chapter: 3, chapterTitleBn: 'অধ্যায় ৩: আবেগ, আনন্দ ও মন-মেজাজ',
        expression: 'On cloud nine', tag: 'HAPPY • IDIOMATIC',
        meaningBn: 'সপ্তম স্বর্গে / চরম আনন্দের শিখরে', literalBn: 'নবম মেঘের ওপর',
        explanationBn: 'বড় স্বপ্ন পূরণ হলে মানুষ যেমন আনন্দে ভাসে, ঠিক তেমন অনুভূতি বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'How did you feel winning the award?', dialogueABn: 'পুরস্কার জিতে তোমার কেমন লেগেছিল?',
        dialogueBEn: 'Honestly, I was on cloud nine all week!', dialogueBBn: 'সত্যি বলতে, পুরো সপ্তাহ আমি খুশিতে ভাসছিলাম!',
        alternatives: ['Over the moon', 'On top of the world', 'Ecstatic']
    },
    {
        num: 31, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Spill the beans', tag: 'PLAYFUL • COMMON',
        meaningBn: 'গোপন কথা ফাঁস করে দেওয়া', literalBn: 'শিমের বীজ ছড়িয়ে ফেলা',
        explanationBn: 'মজা করে কোনো সারপ্রাইজ বা গোপন তথ্য বলে দিতে বললে এটি ব্যবহার করা হয়।',
        dialogueAEn: 'We planned a gift for Mom.', dialogueABn: 'আমরা আম্মুর জন্য একটা সারপ্রাইজ প্ল্যান করেছি।',
        dialogueBEn: "Shh! Don't spill the beans!", dialogueBBn: 'চুপ! আগেভাগে ফাঁস করে দিও না যেন!',
        alternatives: ['Let the cat out of the bag', 'Give the secret away']
    },
    {
        num: 32, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Let the cat out of the bag', tag: 'CONVERSATIONAL • CLASSIC',
        meaningBn: 'ভুলে বা অসাবধানতাবশত গোপন কথা বলে ফেলা', literalBn: 'থলে থেকে বিড়াল বের করে দেওয়া',
        explanationBn: 'কোনো গোপন পরিকল্পনা মুখ ফসকে বের হয়ে গেলে এটি বলা হয়।',
        dialogueAEn: 'How does Nabil know about the party?', dialogueABn: 'নাবিল পার্টির কথা জানল কী করে?',
        dialogueBEn: 'Oops, Samir let the cat out of the bag.', dialogueBBn: 'ইশ, সামির মুখ ফসকে বলে ফেলেছে।',
        alternatives: ['Spill the beans', 'Leak the secret', 'Blurt out']
    },
    {
        num: 33, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Hit the nail on the head', tag: 'SMART • PRAISE',
        meaningBn: 'একদম সঠিক কথাটা ধরা / নিশানায় লাগা', literalBn: 'পেরেকের মাথায় আঘাত করা',
        explanationBn: 'কেউ কোনো সমস্যার আসল কারণটি একদম নির্ভুলভাবে ধরে ফেললে প্রশংসা করতে ব্যবহৃত হয়।',
        dialogueAEn: 'Students fear speaking because of shyness.', dialogueABn: 'লজ্জার কারণেই ছাত্ররা কথা বলতে ভয় পায়।',
        dialogueBEn: 'You hit the nail on the head!', dialogueBBn: 'একদম আসল কথাটাই ধরেছ!',
        alternatives: ['Spot on!', 'You nailed it!', 'Exactly right!']
    },
    {
        num: 34, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Read between the lines', tag: 'SMART • ANALYTICAL',
        meaningBn: 'না বলা কথার অন্তর্নিহিত অর্থ বোঝা', literalBn: 'দুই লাইনের মাঝখানটা পড়া',
        explanationBn: 'সরাসরি না বললেও কথার আড়ালের আসল ইঙ্গিত বুঝে নেওয়া অর্থে ব্যবহৃত হয়।',
        dialogueAEn: 'He wrote "we will see next year" in the email.', dialogueABn: 'উনি ইমেইলে লিখেছেন "আগামী বছর দেখা যাবে"।',
        dialogueBEn: 'Read between the lines—that means a polite no.', dialogueBBn: 'গভীরভাবে ভাবো—এর মানে হলো ভদ্রভাবে না করে দেওয়া।',
        alternatives: ['See the hidden meaning', 'Take the hint']
    },
    {
        num: 35, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Beat around the bush', tag: 'DIRECT • CONVERSATIONAL',
        meaningBn: 'আসল কথা বাদ দিয়ে ঘুরিয়ে পেঁচিয়ে কথা বলা', literalBn: 'ঝোপের চারপাশে পেটানো',
        explanationBn: 'সরাসরি মূল পয়েন্টে না এসে অযথা সময় নষ্ট করলে এটি বলা হয়।',
        dialogueAEn: 'Just tell me the final cost.', dialogueABn: 'আমাকে সরাসরি চূড়ান্ত খরচটা বলো।',
        dialogueBEn: "Stop beating around the bush and say it!", dialogueBBn: 'কথা না ঘুরিয়ে সরাসরি বলে ফেলো!',
        alternatives: ['Talk in circles', 'Avoid the main point']
    },
    {
        num: 36, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Ring a bell', tag: 'MEMORY • EVERYDAY',
        meaningBn: 'চেনা চেনা লাগা / কোথাও শুনেছি বলে মনে হওয়া', literalBn: 'ঘণ্টা বাজানো',
        explanationBn: 'কোনো নাম বা জায়গা হালকা মনে পড়লে কিন্তু পুরোটা মনে না এলে ব্যবহৃত হয়।',
        dialogueAEn: 'Do you remember Dr. Karim?', dialogueABn: 'তোমার কি ডক্টর করিমের কথা মনে আছে?',
        dialogueBEn: 'The name rings a bell, where did we meet?', dialogueBBn: 'নামটা বেশ চেনা লাগছে, কোথায় দেখা হয়েছিল?',
        alternatives: ['Sound familiar', 'Jog my memory']
    },
    {
        num: 37, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Get the picture', tag: 'CONVERSATIONAL • CLEAR',
        meaningBn: 'পুরো পরিস্থিতি পরিষ্কারভাবে বুঝে ফেলা', literalBn: 'ছবিটা পাওয়া',
        explanationBn: 'বেশি ব্যাখ্যার আগেই মূল বিষয়টি ধরে ফেলা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Prices rose, salaries stayed the same.', dialogueABn: 'দাম বেড়েছে, কিন্তু বেতন একই আছে।',
        dialogueBEn: 'Say no more, I get the picture.', dialogueBBn: 'আর বলতে হবে না, আমি ব্যাপারটা বুঝেছি।',
        alternatives: ['Understand the situation', 'Get the idea', 'Catch on']
    },
    {
        num: 38, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Miss the point', tag: 'DISCUSSION • CLEAR',
        meaningBn: 'মূল কথা বা আসল উদ্দেশ্য বুঝতে না পারা', literalBn: 'পয়েন্টটি মিস করা',
        explanationBn: 'আলোচনার আসল বিষয় ছেড়ে অন্য দিকে চলে গেলে এটি ব্যবহার করা হয়।',
        dialogueAEn: 'So English is just about memorizing rules?', dialogueABn: 'তাহলে ইংরেজি মানেই কি শুধু নিয়ম মুখস্থ করা?',
        dialogueBEn: 'You completely missed the point—practice matters!', dialogueBBn: 'তুমি আসল কথাই বোঝোনি—অনুশীলনই আসল!',
        alternatives: ['Misunderstand', 'Not get it', 'Bark up the wrong tree']
    },
    {
        num: 39, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Wrap your head around', tag: 'MODERN NATIVE • VERY COMMON',
        meaningBn: 'জটিল কোনো বিষয় পুরোপুরি হজম করা বা বোঝা', literalBn: 'চারপাশে মাথা পেঁচিয়ে নেওয়া',
        explanationBn: 'নতুন বা জটিল কোনো ধারণা মেনে নিতে বা বুঝতে সময় লাগলে ব্যবহৃত হয়।',
        dialogueAEn: 'Did you understand that quantum theory?', dialogueABn: 'তুমি কি ওই কোয়ান্টাম থিওরিটা বুঝেছ?',
        dialogueBEn: "I still can't wrap my head around it.", dialogueBBn: 'আমি এখনো বিষয়টা মাথায় ঢোকাতে পারছি না।',
        alternatives: ['Understand', 'Grasp', 'Fathom', 'Make sense of']
    },
    {
        num: 40, chapter: 4, chapterTitleBn: 'অধ্যায় ৪: কথার মারপ্যাঁচ, রহস্য ও বুদ্ধি',
        expression: 'Word of mouth', tag: 'BUSINESS & DAILY • SMART',
        meaningBn: 'মানুষের মুখে মুখে প্রচার হওয়া', literalBn: 'মুখের কথা',
        explanationBn: 'বিজ্ঞাপন ছাড়াই সন্তুষ্ট মানুষের প্রশংসায় পরিচিতি ছড়িয়ে পড়া বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'How did this small cafe get so famous?', dialogueABn: 'এই ছোট ক্যাফেটা এত বিখ্যাত হলো কীভাবে?',
        dialogueBEn: 'Purely by word of mouth!', dialogueBBn: 'সম্পূর্ণ মানুষের মুখে মুখে প্রশংসার মাধ্যমে!',
        alternatives: ['Personal recommendation', 'Buzz', 'Spreading the word']
    },
    {
        num: 41, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Cost an arm and a leg', tag: 'FUNNY • SUPER COMMON',
        meaningBn: 'আকাশছোঁয়া দাম হওয়া / অনেক বেশি টাকা খরচ হওয়া', literalBn: 'একটা হাত আর পায়ের সমান দাম',
        explanationBn: 'কোনো কিছু অবিশ্বাস্য রকমের ব্যয়বহুল হলে Very expensive-এর বদলে এটি দারুণ মজার শোনায়।',
        dialogueAEn: 'Did you buy that new laptop?', dialogueABn: 'তুমি কি ওই নতুন ল্যাপটপটা কিনেছ?',
        dialogueBEn: 'No, it costs an arm and a leg!', dialogueBBn: 'না, ওটার দাম তো আকাশছোঁয়া!',
        alternatives: ['Break the bank', 'Pricey', 'Cost a fortune']
    },
    {
        num: 42, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Break the bank', tag: 'MONEY • IDIOMATIC',
        meaningBn: 'সব জমানো টাকা ফুরিয়ে ফেলা / সামর্থ্যের বাইরে খরচ', literalBn: 'ব্যাংক ভেঙে দেওয়া',
        explanationBn: 'বাজেটের ভেতর ভালো কিছু খুঁজতে গিয়ে "এত খরচ না করেও হবে" বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Can we upgrade our English skills online?', dialogueABn: 'আমরা কি অনলাইনে ইংরেজি দক্ষতা বাড়াতে পারি?',
        dialogueBEn: "Yes, quality learning shouldn't break the bank.", dialogueBBn: 'হ্যাঁ, ভালো শিক্ষায় সব টাকা উড়িয়ে দেওয়ার দরকার নেই।',
        alternatives: ['Spend a fortune', 'Empty your wallet', 'Cost too much']
    },
    {
        num: 43, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Worth every penny', tag: 'POSITIVE • SHOPPING',
        meaningBn: 'প্রতিটি পয়সা উসুল হওয়া', literalBn: 'প্রতিটি পয়সার যোগ্য',
        explanationBn: 'দাম একটু বেশি হলেও মান এতই ভালো যে খরচ করে একদম ঠকেননি—এটা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Was that headphone really good?', dialogueABn: 'ওই হেডফোনটা কি সত্যিই ভালো ছিল?',
        dialogueBEn: 'Amazing sound—worth every penny!', dialogueBBn: 'দুর্দান্ত সাউন্ড—প্রতিটি টাকা উসুল!',
        alternatives: ['Great value for money', 'Money well spent']
    },
    {
        num: 44, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'A rip-off', tag: 'INFORMAL • WARNING',
        meaningBn: 'ডাকাতি দাম / পুরোপুরি ঠকানো', literalBn: 'টেনে ছিঁড়ে নেওয়া',
        explanationBn: 'ন্যায্য মূল্যের চেয়ে অনেক বেশি টাকা দাবি করলে বা মান অনুযায়ী দাম প্রতারণা মনে হলে বলা হয়।',
        dialogueAEn: 'They charged 800 taka for one coffee!', dialogueABn: 'এক কাপ কফির জন্য ৮০০ টাকা নিয়েছে!',
        dialogueBEn: 'What? That is a total rip-off!', dialogueBBn: 'কী! ওটা তো পুরোপুরি ডাকাতি!',
        alternatives: ['Overpriced', 'A scam', 'Daylight robbery']
    },
    {
        num: 45, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Make ends meet', tag: 'LIFE • REALISTIC',
        meaningBn: 'আয়-রোজগার দিয়ে কোনোমতে সংসার চালানো', literalBn: 'দুই প্রান্ত একসঙ্গে মেলা',
        explanationBn: 'বেতন দিয়ে মাস শেষে জরুরি খরচগুলো সামলে চলা অর্থে ব্যবহৃত হয়।',
        dialogueAEn: 'Why do you work a part-time job too?', dialogueABn: 'তুমি পার্ট-টাইম কাজও করো কেন?',
        dialogueBEn: 'To help my family make ends meet.', dialogueBBn: 'পরিবারের খরচ সামলে চলতে সাহায্য করার জন্য।',
        alternatives: ['Get by', 'Pay the bills', 'Survive financially']
    },
    {
        num: 46, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Save for a rainy day', tag: 'WISE • FINANCIAL',
        meaningBn: 'বিপদের বা দুর্দিনের জন্য সঞ্চয় করে রাখা', literalBn: 'বৃষ্টির দিনের জন্য বাঁচানো',
        explanationBn: 'ভবিষ্যতের জরুরি প্রয়োজনের কথা ভেবে টাকা জমিয়ে রাখা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Why not spend the whole bonus today?', dialogueABn: 'আজই পুরো বোনাস খরচ করছ না কেন?',
        dialogueBEn: 'Smart people save for a rainy day.', dialogueBBn: 'বুদ্ধিমান মানুষ দুর্দিনের জন্য কিছু সঞ্চয় করে রাখে।',
        alternatives: ['Build an emergency fund', 'Put money aside']
    },
    {
        num: 47, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'On the house', tag: 'RESTAURANT • DELIGHTFUL',
        meaningBn: 'দোকান বা রেস্টুরেন্টের পক্ষ থেকে ফ্রি', literalBn: 'ঘরের (মালিকের) খরচে',
        explanationBn: 'হোটেল বা ক্যাফে যখন খাবারের বিল নেয় না—অতিথি আপ্যায়ন হিসেবে ফ্রি দেয়।',
        dialogueAEn: 'Excuse me, we did not order dessert.', dialogueABn: 'শুনুন, আমরা তো মিষ্টি অর্ডার করিনি।',
        dialogueBEn: 'Enjoy it—today dessert is on the house!', dialogueBBn: 'উপভোগ করুন—আজ মিষ্টি আমাদের পক্ষ থেকে একদম ফ্রি!',
        alternatives: ['Free of charge', 'Complimentary', 'My treat']
    },
    {
        num: 48, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Foot the bill', tag: 'CONVERSATIONAL • MONEY',
        meaningBn: 'সবার বিল বা পুরো খরচ একা বহন করা', literalBn: 'বিলের নিচে পা রাখা',
        explanationBn: 'বড় ডিনার, ক্ষতিপূরণ বা প্রজেক্টের পুরো খরচ কাউকে পরিশোধ করতে হলে বলা হয়।',
        dialogueAEn: 'Who paid for the team dinner?', dialogueABn: 'টিম ডিনারের টাকা কে দিয়েছে?',
        dialogueBEn: 'Our manager kindly footed the bill.', dialogueBBn: 'আমাদের ম্যানেজার সানন্দে পুরো বিল দিয়েছেন।',
        alternatives: ['Pick up the tab', 'Pay for everything', 'Bear the cost']
    },
    {
        num: 49, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Pay the price', tag: 'SERIOUS • MORAL',
        meaningBn: 'নিজের ভুলের বা সিদ্ধান্তের ফল ভোগ করা', literalBn: 'দাম চোকানো',
        explanationBn: 'ভুল বা আলস্যের কারণে পরবর্তীতে বড় খেসারত দিতে হলে ব্যবহৃত হয়।',
        dialogueAEn: 'He never slept before midnight all year.', dialogueABn: 'সে সারা বছর রাত বারোটার আগে ঘুমায়নি।',
        dialogueBEn: 'Now his health is paying the price.', dialogueBBn: 'এখন তার শরীরকে এর খেসারত দিতে হচ্ছে।',
        alternatives: ['Face the consequences', 'Suffer the results']
    },
    {
        num: 50, chapter: 5, chapterTitleBn: 'অধ্যায় ৫: টাকাপয়সা, বাজার ও হিসাব-নিকাশ',
        expression: 'Dirt cheap', tag: 'INFORMAL • SHOPPING',
        meaningBn: 'পানির দামে / একদম সস্তায়', literalBn: 'ধুলোবালির মতো সস্তা',
        explanationBn: 'কোনো জিনিস অবিশ্বাস্য রকম কম দামে পাওয়া গেলে ব্যবহৃত হয়।',
        dialogueAEn: 'Where did you get those winter jackets?', dialogueABn: 'ওই শীতের জ্যাকেটগুলো কোথা থেকে পেলে?',
        dialogueBEn: 'At the clearance sale—they were dirt cheap!', dialogueBBn: 'ডিসকাউন্ট সেল থেকে—একদম পানির দামে পেয়েছি!',
        alternatives: ['Super cheap', 'Next to nothing', 'A steal']
    },
    {
        num: 51, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Once in a blue moon', tag: 'POETIC • VERY COMMON',
        meaningBn: 'কাঁদা-পাঁকে কখনো একবার / ঈদের চাঁদের মতো কদাচিৎ', literalBn: 'নীল চাঁদের রাতে একবার',
        explanationBn: 'যে ঘটনা খুবই কম ঘটে বা বহু বছর পরপর দেখা হয়, তা বোঝাতে Very rarely-এর বদলে বলা হয়।',
        dialogueAEn: 'Do you still go to your village home?', dialogueABn: 'তুমি কি এখনো গ্রামের বাড়ি যাও?',
        dialogueBEn: 'Sadly, only once in a blue moon.', dialogueBBn: 'দুঃখজনকভাবে, শুধু কদাচিৎ যাওয়া হয়।',
        alternatives: ['Very rarely', 'Hardly ever', 'Few and far between']
    },
    {
        num: 52, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Out of the blue', tag: 'STORYTELLING • SURPRISING',
        meaningBn: 'হঠাৎ করে / বিনা মেঘে বজ্রপাতের মতো অপ্রত্যাশিতভাবে', literalBn: 'নীল আকাশ থেকে',
        explanationBn: 'কোনো পূর্বাভাস ছাড়াই হুট করে কেউ ফোন করলে বা কিছু ঘটলে এটি ব্যবহৃত হয়।',
        dialogueAEn: 'Have you heard from Tanvir recently?', dialogueABn: 'সম্প্রতি তানভীরের কোনো খবর পেয়েছ?',
        dialogueBEn: 'Yes! He called me out of the blue yesterday.', dialogueBBn: 'হ্যাঁ! গতকাল হঠাৎ করেই ও আমাকে ফোন দিয়েছিল।',
        alternatives: ['All of a sudden', 'Unexpectedly', 'Out of nowhere']
    },
    {
        num: 53, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'In the nick of time', tag: 'EXCITING • TIME',
        meaningBn: 'ঠিক শেষ মুহূর্তে / একটুর জন্য সময়মতো', literalBn: 'সময়ের শেষ দাগটায়',
        explanationBn: 'আর কয়েক সেকেন্ড দেরি হলেই বিপদ হতো—এমন মুহূর্তে কোনোমতে কাজ সেরে ফেলা।',
        dialogueAEn: 'Did you catch the bus before it left?', dialogueABn: 'বাস ছাড়ার আগে কি ধরতে পেরেছিলে?',
        dialogueBEn: 'Yes, I arrived in the nick of time!', dialogueBBn: 'হ্যাঁ, একদম শেষ মুহূর্তে পৌঁছে গিয়েছি!',
        alternatives: ['Just in time', 'At the last second', 'By a hair']
    },
    {
        num: 54, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Around the clock', tag: 'WORK • INTENSIVE',
        meaningBn: 'দিনরাত ২৪ ঘণ্টা / বিরতিহীনভাবে', literalBn: 'ঘড়ির চারপাশে',
        explanationBn: 'কোনো জরুরি সেবা বা প্রজেক্টের কাজ একটানা দিনরাত চলা বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Is the hospital pharmacy open at night?', dialogueABn: 'হাসপাতালের ফার্মেসি কি রাতে খোলা থাকে?',
        dialogueBEn: 'Yes, they work around the clock.', dialogueBBn: 'হ্যাঁ, ওরা দিনরাত ২৪ ঘণ্টা কাজ করে।',
        alternatives: ['24/7', 'Day and night', 'Non-stop']
    },
    {
        num: 55, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Time flies!', tag: 'REFLECTIVE • EVERYDAY',
        meaningBn: 'সময় কীভাবে উড়ে চলে যায়! / দেখতে দেখতে সময় ফুরিয়ে গেল!', literalBn: 'সময় ওড়ে',
        explanationBn: 'আনন্দের সময় বা বছরের পর বছর খুব দ্রুত কেটে গেলে অবাক হয়ে বলা হয়।',
        dialogueAEn: 'Can you believe it is already December?', dialogueABn: 'বিশ্বাস হয় এরই মধ্যে ডিসেম্বর চলে এসেছে?',
        dialogueBEn: 'Seriously, time flies when you stay busy!', dialogueBBn: 'সত্যিই, ব্যস্ত থাকলে সময় চোখের পলকে কেটে যায়!',
        alternatives: ['Time goes by so fast', 'Years fly by']
    },
    {
        num: 56, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Call it quits', tag: 'DIRECT • DECISION',
        meaningBn: 'একেবারে হাল ছেড়ে দেওয়া বা সমাপ্তি টানা', literalBn: 'ছেড়ে দেওয়া ঘোষণা করা',
        explanationBn: 'কোনো কাজ, খেলা বা অংশীদারিত্ব স্থায়ীভাবে বন্ধ করে দেওয়ার সিদ্ধান্ত বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Are they still running the shop?', dialogueABn: 'তারা কি এখনো দোকানটা চালাচ্ছে?',
        dialogueBEn: 'No, after two tough years they called it quits.', dialogueBBn: 'না, দুই বছর কষ্টের পর তারা দোকান বন্ধ করে দিয়েছে।',
        alternatives: ['Give up', 'End it', 'Stop for good']
    },
    {
        num: 57, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'In the long run', tag: 'WISE • FORMAL/INFORMAL',
        meaningBn: 'দীর্ঘমেয়াদে / পরিণামে / শেষ পর্যন্ত', literalBn: 'লম্বা দৌড়ে',
        explanationBn: 'আজকের ছোট পরিশ্রম বা খরচ ভবিষ্যতে বড় লাভ এনে দেবে—এমন দূরদর্শী কথায় ব্যবহৃত হয়।',
        dialogueAEn: 'Why practice pronunciation every single day?', dialogueABn: 'প্রতিদিন উচ্চারণ অনুশীলন করার দরকার কী?',
        dialogueBEn: 'It saves confusion in the long run.', dialogueBBn: 'দীর্ঘমেয়াদে এটা অনেক ভুল বোঝাবুঝি থেকে বাঁচাবে।',
        alternatives: ['Eventually', 'Over time', 'In the end']
    },
    {
        num: 58, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'At the eleventh hour', tag: 'DRAMATIC • EXAM/NEWS',
        meaningBn: 'একেবারে শেষ মুহূর্তে (সময় শেষ হওয়ার ঠিক আগে)', literalBn: 'এগারোতম ঘণ্টায়',
        explanationBn: 'ডেডলাইন বা ম্যাচ শেষ হওয়ার ঠিক আগমুহূর্তে কোনো সিদ্ধান্ত বা বদল এলে বলা হয়।',
        dialogueAEn: 'When did the venue change?', dialogueABn: 'ভেন্যু বদলাল কখন?',
        dialogueBEn: 'They announced the change at the eleventh hour.', dialogueBBn: 'তারা একদম শেষ মুহূর্তে পরিবর্তনের ঘোষণা দিয়েছে।',
        alternatives: ['At the last minute', 'Just before the deadline']
    },
    {
        num: 59, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Kill time', tag: 'CASUAL • TRAVEL',
        meaningBn: 'অপেক্ষার সময় কাটানো', literalBn: 'সময় হত্যা করা',
        explanationBn: 'বাস, ফ্লাইট বা বন্ধুর জন্য অপেক্ষা করতে করতে বই পড়ে বা চা খেয়ে সময় পার করা।',
        dialogueAEn: 'The train is delayed by one hour.', dialogueABn: 'ট্রেন এক ঘণ্টা দেরি করছে।',
        dialogueBEn: "Let's grab tea and read to kill time.", dialogueBBn: 'চলো সময় কাটাতে একটু চা খাই আর বই পড়ি।',
        alternatives: ['Pass the time', 'While away the time']
    },
    {
        num: 60, chapter: 6, chapterTitleBn: 'অধ্যায় ৬: সময়, তাড়া ও সতর্কতার কথা',
        expression: 'Better safe than sorry', tag: 'PROVERB • PRACTICAL',
        meaningBn: 'পরে পস্তানোর চেয়ে আগে থেকে সাবধান থাকা ভালো', literalBn: 'দুঃখ পাওয়ার চেয়ে নিরাপদ থাকা ভালো',
        explanationBn: 'ছাতা নেওয়া, পাসওয়ার্ড সেভ রাখা বা হেলমেট পরার মতো সতর্কতামূলক পরামর্শে ব্যবহৃত হয়।',
        dialogueAEn: 'Why bring a jacket in sunny weather?', dialogueABn: 'রোদের মধ্যে জ্যাকেট নিচ্ছ কেন?',
        dialogueBEn: 'It may get cold at night—better safe than sorry!', dialogueBBn: 'রাতে ঠান্ডা পড়তে পারে—আগে থেকেই সাবধান থাকা ভালো!',
        alternatives: ['Play it safe', 'Prevention is better than cure']
    },
    {
        num: 61, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Bite the bullet', tag: 'COURAGEOUS • CLASSIC',
        meaningBn: 'কঠিন বা অপছন্দের কাজটি দাঁতে দাঁত চেপে সাহসের সাথে সেরে ফেলা', literalBn: 'গুলিতে কামড় দেওয়া',
        explanationBn: 'ভয় বা কষ্টের কাজ বারবার না পিছিয়ে এখনই মুখোমুখি হয়ে শেষ করে ফেলা।',
        dialogueAEn: 'I hate calling strict clients.', dialogueABn: 'কড়া ক্লায়েন্টদের ফোন দিতে আমার খুব অস্বস্তি লাগে।',
        dialogueBEn: 'Just bite the bullet and call right now.', dialogueBBn: 'সাহস করে এখনই ফোনটা করে ফেলো।',
        alternatives: ['Face it bravely', 'Get it over with', 'Suck it up']
    },
    {
        num: 62, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Jump on the bandwagon', tag: 'SOCIAL • TREND',
        meaningBn: 'হুজুগে গা ভাসানো / সবাই যা করছে তাতে যোগ দেওয়া', literalBn: 'ব্যান্ডের গাড়িতে লাফিয়ে ওঠা',
        explanationBn: 'নিজের বিচার ছাড়া জনপ্রিয় ট্রেন্ড দেখেই দল বেঁধে অংশ নেওয়া বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Why is everyone buying that gadget?', dialogueABn: 'সবাই ওই গ্যাজেটটা কিনছে কেন?',
        dialogueBEn: 'People love jumping on the bandwagon.', dialogueBBn: 'মানুষ হুজুগে গা ভাসাতে পছন্দ করে।',
        alternatives: ['Follow the crowd', 'Join the trend']
    },
    {
        num: 63, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Play it by ear', tag: 'FLEXIBLE • SUPER COMMON',
        meaningBn: 'আগে থেকে প্ল্যান না করে পরিস্থিতি বুঝে সিদ্ধান্ত নেওয়া', literalBn: 'কান দিয়ে শুনে বাজানো (স্বরলিপি ছাড়া)',
        explanationBn: 'ভ্রমণ বা প্রোগ্রামে নির্দিষ্ট ছকে না বেঁধে সময়মতো অবস্থা দেখে ঠিক করা।',
        dialogueAEn: "What's the plan for Friday?", dialogueABn: 'শুক্রবারের প্ল্যান কী?',
        dialogueBEn: "Not sure yet, let's play it by ear.", dialogueBBn: 'এখনো ঠিক নেই, পরিস্থিতি বুঝে ঠিক করব।',
        alternatives: ['Improvise', 'Go with the flow', 'Decide as we go']
    },
    {
        num: 64, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Cross that bridge when we come to it', tag: 'CALM • WISE',
        meaningBn: 'ভবিষ্যতের সমস্যা যখন আসবে তখনই সামলানো যাবে', literalBn: 'সেতুর কাছে এলে তবেই পার হওয়া',
        explanationBn: 'অকারণে বহু দূরের বিপদ ভেবে এখনই দুশ্চিন্তা না করার পরামর্শ দিতে ব্যবহৃত হয়।',
        dialogueAEn: 'What if it rains next month?', dialogueABn: 'আগামী মাসে যদি বৃষ্টি হয় তাহলে কী হবে?',
        dialogueBEn: "Relax! We'll cross that bridge when we come to it.", dialogueBBn: 'শান্ত হও! সময় এলে তখন ওটা দেখা যাবে।',
        alternatives: ['Deal with it later', "Don't borrow trouble"]
    },
    {
        num: 65, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Go the extra mile', tag: 'PRAISE • PROFESSIONAL',
        meaningBn: 'প্রত্যাশার চেয়েও বাড়তি পরিশ্রম ও আন্তরিকতা দেখানো', literalBn: 'বাড়তি এক মাইল হাঁটা',
        explanationBn: 'চাকরি, সেবা বা বন্ধুত্বে দায়িত্বের বাইরে গিয়েও সাহায্য করাকে প্রশংসা করতে বলা হয়।',
        dialogueAEn: 'Why do students love this academy?', dialogueABn: 'ছাত্ররা এই একাডেমি এত পছন্দ করে কেন?',
        dialogueBEn: 'Teachers here always go the extra mile.', dialogueBBn: 'এখানের শিক্ষকেরা সবসময় সাধ্যের বাইরেও যত্ন নেন।',
        alternatives: ['Go above and beyond', 'Put in extra effort']
    },
    {
        num: 66, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Take it with a grain of salt', tag: 'SMART • CRITICAL',
        meaningBn: 'পুরোপুরি বিশ্বাস না করে যাচাই করে নেওয়া', literalBn: 'এক চিমটি লবণ দিয়ে গ্রহণ করা',
        explanationBn: 'গুজব বা বাড়িয়ে বলা কোনো কথা পুরো সত্য না ভেবে সতর্কতার সাথে শোনা।',
        dialogueAEn: 'Hasan claimed he learned fluency in 3 days!', dialogueABn: 'হাসান দাবি করল সে নাকি ৩ দিনেই ফ্লুয়েন্সি শিখেছে!',
        dialogueBEn: 'Take his story with a grain of salt.', dialogueBBn: 'ওর কথা একটু সন্দেহের চোখেই নিও।',
        alternatives: ['Be skeptical', "Don't take it literally"]
    },
    {
        num: 67, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Put all your eggs in one basket', tag: 'WISE • STRATEGY',
        meaningBn: 'এক জায়গায় সব ঝুঁকি বা পুঁজি বিনিয়োগ করা', literalBn: 'সব ডিম এক ঝুড়িতে রাখা',
        explanationBn: 'সাধারণত সতর্ক করতে ব্যবহৃত হয়—সব আশা এক চাকরি বা এক ব্যবসায় আটকে না রাখতে।',
        dialogueAEn: 'Should I apply to only one university?', dialogueABn: 'আমার কি শুধু একটা ভার্সিটিতে আবেদন করা উচিত?',
        dialogueBEn: "No, don't put all your eggs in one basket.", dialogueBBn: 'না, সব আশা শুধু এক জায়গায় আটকে রেখো না।',
        alternatives: ['Have a backup plan', 'Diversify', 'Keep options open']
    },
    {
        num: 68, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Sit on the fence', tag: 'DECISION • DEBATE',
        meaningBn: 'কোনো পক্ষ না নিয়ে মাঝখানে চুপ থাকা / দোটানায় থাকা', literalBn: 'বেড়ার ওপর বসে থাকা',
        explanationBn: 'বিতর্কে কোনো দিকেই স্পষ্ট মতামত না দিয়ে নিরপেক্ষ বা দ্বিধাগ্রস্ত থাকার সমালোচনায় ব্যবহৃত হয়।',
        dialogueAEn: 'Do you support our new office timing?', dialogueABn: 'তুমি কি নতুন অফিসের সময়সূচি সমর্থন করো?',
        dialogueBEn: "Don't sit on the fence—tell us clearly!", dialogueBBn: 'চুপ করে থেকো না—পরিষ্কার করে তোমার মত বলো!',
        alternatives: ['Stay neutral', 'Remain undecided', 'Hedge your bets']
    },
    {
        num: 69, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Bite off more than you can chew', tag: 'WARNING • REALISTIC',
        meaningBn: 'নিজের সামর্থ্যের চেয়ে বেশি দায়িত্ব ঘাড়ে নেওয়া', literalBn: 'চিবানোর ক্ষমতার চেয়ে বড় কামড় দেওয়া',
        explanationBn: 'একসাথে অনেক বেশি প্রজেক্ট বা কোর্স নিয়ে হিমশিম খাওয়া বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'You took four part-time jobs this semester!', dialogueABn: 'তুমি এই সেমিস্টারে চারটা পার্ট-টাইম কাজ নিয়েছ!',
        dialogueBEn: 'I know, I bit off more than I could chew.', dialogueBBn: 'হ্যাঁ, আমি নিজের সামর্থ্যের চেয়ে বেশি বোঝা নিয়ে ফেলেছি।',
        alternatives: ['Overcommit', 'Take on too much', 'Stretch yourself too thin']
    },
    {
        num: 70, chapter: 7, chapterTitleBn: 'অধ্যায় ৭: সাহস, ঝুঁকি ও বড় সিদ্ধান্ত',
        expression: 'Take the plunge', tag: 'BOLD • INSPIRING',
        meaningBn: 'অনেক ভাবনার পর সাহস করে নতুন কাজে ঝাঁপিয়ে পড়া', literalBn: 'জলে ডুব দেওয়া',
        explanationBn: 'নতুন ব্যবসা, বিদেশ যাত্রা বা ইংরেজি শেখার চ্যালেঞ্জ শুরু করার সাহসী পদক্ষেপ বোঝাতে বলা হয়।',
        dialogueAEn: 'Still scared to launch your YouTube channel?', dialogueABn: 'এখনো ইউটিউব চ্যানেল খুলতে ভয় পাচ্ছ?',
        dialogueBEn: 'No more fear—this week I take the plunge!', dialogueBBn: 'আর ভয় নয়—এই সপ্তাহেই আমি সাহস করে শুরু করছি!',
        alternatives: ['Go for it', 'Make the leap', 'Dive right in']
    },
    {
        num: 71, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Break the ice', tag: 'SOCIAL • FRIENDLY',
        meaningBn: 'প্রাথমিক জড়তা কাটিয়ে কথা শুরু করা', literalBn: 'বরফ ভাঙা',
        explanationBn: 'নতুন মানুষদের আড্ডায় বা মিটিংয়ে নীরবতা ভেঙে সহজ পরিবেশ তৈরি করা।',
        dialogueAEn: 'Everyone in the seminar room is so quiet.', dialogueABn: 'সেমিনার কক্ষের সবাই তো বেশ চুপচাপ।',
        dialogueBEn: 'Let me tell a short joke to break the ice.', dialogueBBn: 'জড়তা কাটাতে আমি একটা ছোট গল্প বলে শুরু করি।',
        alternatives: ['Get things started', 'Warm up the room', 'Start chatting']
    },
    {
        num: 72, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Hit it off', tag: 'FRIENDSHIP • WARM',
        meaningBn: 'প্রথম দেখাতেই দারুণ জমে যাওয়া', literalBn: 'তালে তালে আঘাত করা',
        explanationBn: 'দুজন মানুষের প্রথম পরিচয়েই মন মিলে যাওয়া ও বন্ধুত্ব হওয়া বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'How did Karim get along with your cousin?', dialogueABn: 'তোমার কাজিনের সাথে করিমের কেমন জমল?',
        dialogueBEn: 'Oh, they hit it off immediately!', dialogueBBn: 'আরে, ওদের তো প্রথম দেখাতেই দারুণ জমে গেছে!',
        alternatives: ['Click immediately', 'Get along great', 'Become instant friends']
    },
    {
        num: 73, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'See eye to eye', tag: 'AGREEMENT • COMMON',
        meaningBn: 'পুরোপুরি একমত হওয়া / একই দৃষ্টিভঙ্গি থাকা', literalBn: 'চোখে চোখ মেলা',
        explanationBn: 'কোনো বিষয়ে দুই ব্যক্তি একইভাবে চিন্তা করেন কি না বোঝাতে ব্যবহৃত হয় (বিশেষত নেতিবাচক বাক্যে: don’t see eye to eye)।',
        dialogueAEn: 'Do you and your partner share the same goal?', dialogueABn: 'তুমি ও তোমার পার্টনার কি একই লক্ষ্য রাখো?',
        dialogueBEn: 'Mostly yes, we see eye to eye on quality.', dialogueBBn: 'বেশিরভাগ ক্ষেত্রেই হ্যাঁ, মানের বিষয়ে আমরা একমত।',
        alternatives: ['Agree completely', 'Be on the same page']
    },
    {
        num: 74, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Give someone a hand', tag: 'POLITE • HELPFUL',
        meaningBn: 'কাউকে একটু সাহায্য করা (বা হাততালি দেওয়া)', literalBn: 'কাউকে হাত বাড়িয়ে দেওয়া',
        explanationBn: 'ভদ্রভাবে কারও সাহায্য চাইতে বা নিজে সাহায্যের প্রস্তাব দিতে খুবই ভদ্র একটি বাক্যাংশ।',
        dialogueAEn: 'These grocery bags are super heavy!', dialogueABn: 'বাজারের ব্যাগগুলো ভীষণ ভারী!',
        dialogueBEn: 'Wait, let me give you a hand.', dialogueBBn: 'দাঁড়াও, আমি তোমাকে একটু সাহায্য করি।',
        alternatives: ['Lend a hand', 'Help someone out']
    },
    {
        num: 75, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Keep in touch', tag: 'FRIENDLY • ESSENTIAL',
        meaningBn: 'যোগাযোগ রেখো / খোঁজখবর নিও', literalBn: 'স্পর্শে থাকা',
        explanationBn: 'বিদায় নেওয়ার সময় বন্ধু বা সহকর্মীকে সুন্দরভাবে সম্পর্ক বজায় রাখার কথা বলতে ব্যবহৃত হয়।',
        dialogueAEn: 'My flight to London leaves tonight.', dialogueABn: 'আজ রাতে আমার লন্ডনের ফ্লাইট।',
        dialogueBEn: 'Safe travels, and please keep in touch!', dialogueBBn: 'নিরাপদ যাত্রা হোক, আর অবশ্যই যোগাযোগ রেখো!',
        alternatives: ['Stay in touch', 'Keep in contact', "Don't be a stranger"]
    },
    {
        num: 76, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: "Behind someone's back", tag: 'WARNING • SOCIAL',
        meaningBn: 'কারও অনুপস্থিতিতে বা আড়ালে পরচর্চা/গোপনে কাজ করা', literalBn: 'কারও পিঠের পেছনে',
        explanationBn: 'সামনে ভালো সেজে পেছনে বদনাম করা বা লুকিয়ে কোনো সিদ্ধান্ত নেওয়া বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'If you have an issue with me, say it openly.', dialogueABn: 'আমার কোনো ভুল হলে সরাসরি বলো।',
        dialogueBEn: 'Agreed, nobody likes talk behind their back.', dialogueBBn: 'একদম ঠিক, পেছনে কথা বলা কেউ পছন্দ করে না।',
        alternatives: ['In secret', 'Without someone knowing', 'Gossip about']
    },
    {
        num: 77, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Have a heart of gold', tag: 'PRAISE • WARM',
        meaningBn: 'সোনার মতো খাঁটি ও দয়ালু মনের অধিকারী হওয়া', literalBn: 'সোনার হৃদয় থাকা',
        explanationBn: 'অত্যন্ত পরোপকারী, সৎ ও মমতাময়ী মানুষের প্রশংসা করতে এটি ব্যবহৃত হয়।',
        dialogueAEn: 'Grandma cooks extra meals for stray cats.', dialogueABn: 'দাদিমা রাস্তার বিড়ালদের জন্যও আলাদা খাবার রান্না করেন।',
        dialogueBEn: 'Truly, she has a heart of gold.', dialogueBBn: 'সত্যিই, ওনার মনটা সোনার মতো খাঁটি।',
        alternatives: ['Kind-hearted', 'Generous soul', 'Pure-hearted']
    },
    {
        num: 78, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Give the cold shoulder', tag: 'EMOTIONAL • SOCIAL',
        meaningBn: 'উপেক্ষা করা / ইচ্ছা করে এড়িয়ে যাওয়া', literalBn: 'শীতল কাঁধ দেখানো',
        explanationBn: 'রাগ বা অভিমানের কারণে কাউকে না চেনার ভান করে বা কথা না বলে এড়িয়ে চলা।',
        dialogueAEn: 'Why did Nadia ignore my hello?', dialogueABn: 'নাদিয়া আমার সালামের উত্তর দিল না কেন?',
        dialogueBEn: "She's giving you the cold shoulder after yesterday.", dialogueBBn: 'গতকালের ঘটনার পর ও তোমাকে এড়িয়ে চলছে।',
        alternatives: ['Ignore', 'Brush off', 'Freeze someone out']
    },
    {
        num: 79, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'A fair-weather friend', tag: 'PROVERB • WISE',
        meaningBn: 'সুখের বন্ধু (বিপদে পাশে না থাকা স্বার্থপর বন্ধু)', literalBn: 'ভালো আবহাওয়ার বন্ধু',
        explanationBn: 'সুদিনে কাছে থাকে কিন্তু দুঃসময়ে হারিয়ে যায়—এমন মানুষকে বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'He disappeared when I lost my job.', dialogueABn: 'চাকরি চলে যাওয়ার পর সে আর খোঁজই নেয়নি।',
        dialogueBEn: 'Forget him; he was just a fair-weather friend.', dialogueBBn: 'ওকে ভুলে যাও; ও শুধু সুদিনের বন্ধু ছিল।',
        alternatives: ['False friend', 'Opportunist', 'Friend in name only']
    },
    {
        num: 80, chapter: 8, chapterTitleBn: 'অধ্যায় ৮: মানুষ, বন্ধুত্ব ও সামাজিক সম্পর্ক',
        expression: 'Birds of a feather flock together', tag: 'PROVERB • CLASSIC',
        meaningBn: 'সমমনা মানুষেরা একসাথেই থাকে / চোরে চোরে মাসতুতো ভাই', literalBn: 'একই পালকের পাখি এক ঝাঁকে উড়ে',
        explanationBn: 'সমান আগ্রহ, স্বভাব বা লক্ষ্যের মানুষেরা স্বাভাবিকভাবেই একদল হয়ে মিশে থাকে।',
        dialogueAEn: 'All five friends love photography and travel.', dialogueABn: 'ওই পাঁচ বন্ধু সবাই ফটোগ্রাফি আর ভ্রমণ ভালোবাসে।',
        dialogueBEn: 'Well, birds of a feather flock together!', dialogueBBn: 'হ্যাঁ তো, একই মনের মানুষেরা একসাথেই থাকে!',
        alternatives: ['Like attracts like', 'Similar minds stick together']
    },
    {
        num: 81, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'A blessing in disguise', tag: 'POSITIVE • INSPIRING',
        meaningBn: 'খারাপের আড়ালে লুকানো বড় কল্যাণ', literalBn: 'ছদ্মবেশে আশীর্বাদ',
        explanationBn: 'প্রথমে যে ঘটনা ক্ষতি বা দুঃখের মনে হয়েছিল, পরে দেখা যায় সেটাই ভালো কিছু বয়ে এনেছে।',
        dialogueAEn: 'Missing that flight felt awful at first.', dialogueABn: 'ফ্লাইট মিস করে প্রথমে খুব খারাপ লেগেছিল।',
        dialogueBEn: 'Meeting your co-founder there was a blessing in disguise!', dialogueBBn: 'ওখানে তোমার সহ-প্রতিষ্ঠাতার সাথে দেখা হওয়াটা তো শাপে বর হলো!',
        alternatives: ['Silver lining', 'Good came out of bad']
    },
    {
        num: 82, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Every cloud has a silver lining', tag: 'PROVERB • HOPEFUL',
        meaningBn: 'প্রতিটি বিপদের মাঝেও আশার আলো থাকে', literalBn: 'প্রতিটি কালো মেঘের ধারে রূপালি রেখা থাকে',
        explanationBn: 'কঠিন সময়ে আশাবাদী থাকতে উৎসাহ জোগাতে এই সুন্দর প্রবাদটি ব্যবহার করা হয়।',
        dialogueAEn: 'Our outdoor picnic got rained out.', dialogueABn: 'বৃষ্টিতে আমাদের পিকনিকটা পণ্ড হয়ে গেল।',
        dialogueBEn: "Every cloud has a silver lining—let's play indoor games!", dialogueBBn: 'খারাপের মধ্যেও ভালো আছে—চলো ভেতরে বসে খেলা করি!',
        alternatives: ['Look on the bright side', 'Hope in dark times']
    },
    {
        num: 83, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Add fuel to the fire', tag: 'WARNING • VIVID',
        meaningBn: 'আগুনে ঘি ঢালা / খারাপ পরিস্থিতি আরও বাড়িয়ে দেওয়া', literalBn: 'আগুনে জ্বালানি যোগ করা',
        explanationBn: 'ঝগড়া বা রাগের সময় ভুল কথা বলে পরিস্থিতি আরও জটিল করা অর্থে ব্যবহৃত হয়।',
        dialogueAEn: 'Should I remind him of his mistake right now?', dialogueABn: 'এখনই কি ওকে ওর ভুলটা মনে করিয়ে দেব?',
        dialogueBEn: "No! That'll only add fuel to the fire.", dialogueBBn: 'না! ওতে শুধু আগুনে ঘি ঢালা হবে।',
        alternatives: ['Make matters worse', 'Pour oil on the fire', 'Fan the flames']
    },
    {
        num: 84, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: "Don't cry over spilled milk", tag: 'PROVERB • PRACTICAL',
        meaningBn: 'যা হয়ে গেছে তা নিয়ে অযথা আফসোস কোরো না', literalBn: 'পড়ে যাওয়া দুধ নিয়ে কেঁদো না',
        explanationBn: 'অতীতের যে ভুল আর বদলানো যাবে না, তা নিয়ে মন খারাপ না করে সামনে এগোতে বলা হয়।',
        dialogueAEn: 'I broke my favorite mug by accident.', dialogueABn: 'ভুল করে আমার প্রিয় মগটা ভেঙে ফেলেছি।',
        dialogueBEn: "Don't cry over spilled milk, we'll get another one.", dialogueBBn: 'যা গেছে তা নিয়ে ভেবো না, আমরা আরেকটা কিনে নেব।',
        alternatives: ['Move on', "What's done is done", 'Let bygones be bygones']
    },
    {
        num: 85, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Bite your tongue', tag: 'SELF-CONTROL • EVERYDAY',
        meaningBn: 'জোর করে নিজেকে থামিয়ে চুপ থাকা / মুখ চেপে রাখা', literalBn: 'জিভে কামড় দেওয়া',
        explanationBn: 'মনের ভেতর কড়া উত্তর দিতে ইচ্ছা করলেও ঝগড়া এড়াতে কথা গিলে নেওয়া অর্থে ব্যবহৃত হয়।',
        dialogueAEn: 'How did you stay silent during that rude remark?', dialogueABn: 'অমন বাজে কথার পরও তুমি চুপ ছিলে কীভাবে?',
        dialogueBEn: 'I had to bite my tongue to keep peace.', dialogueBBn: 'শান্তি বজায় রাখতে আমাকে জোর করে মুখ বন্ধ রাখতে হয়েছে।',
        alternatives: ['Hold back', 'Keep quiet', 'Bite your lip']
    },
    {
        num: 86, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Backfire', tag: 'DRAMATIC • SINGLE-WORD IDIOM',
        meaningBn: 'হিতে বিপরীত হওয়া / উল্টো ফল হওয়া', literalBn: 'পেছনের দিকে গুলি ছোড়া',
        explanationBn: 'ভালো উদ্দেশ্যে বা চালাকি করে নেওয়া কোনো পদক্ষেপ উল্টো ক্ষতি ডেকে আনলে ব্যবহৃত হয়।',
        dialogueAEn: 'Did the sudden price hike boost profits?', dialogueABn: 'হঠাৎ দাম বাড়ানোতে কি লাভ বেড়েছে?',
        dialogueBEn: 'No, it backfired and customers left.', dialogueBBn: 'না, বরং হিতে বিপরীত হয়েছে—কাস্টমাররা চলে গেছে।',
        alternatives: ['Go wrong', 'Blow up in your face', 'Boomerang']
    },
    {
        num: 87, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Off the hook', tag: 'RELIEVED • INFORMAL',
        meaningBn: 'ঝামেলা বা শাস্তি থেকে বেঁচে যাওয়া', literalBn: 'বড়শি থেকে মুক্ত হওয়া',
        explanationBn: 'বড় কোনো ভুল বা কঠিন দায়িত্ব থেকে অল্পের জন্য রেহাই পাওয়া বোঝাতে ব্যবহৃত হয়।',
        dialogueAEn: 'Is the strict boss still angry with us?', dialogueABn: 'কড়া বস কি এখনো আমাদের ওপর রেগে আছেন?',
        dialogueBEn: 'No, he accepted our apology—we are off the hook!', dialogueBBn: 'না, উনি ক্ষমা করেছেন—আমরা এবার বেঁচে গেছি!',
        alternatives: ['In the clear', 'Let off', 'Free from trouble']
    },
    {
        num: 88, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Drop the ball', tag: 'WORK & SPORTS • COMMON',
        meaningBn: 'জরুরি মুহূর্তে ভুল করা বা দায়িত্বে গাফিলতি করা', literalBn: 'হাতের বল ফেলে দেওয়া',
        explanationBn: 'খেলা বা অফিসের জরুরি সময়ে বড় সুযোগ নষ্ট করে ফেললে ব্যবহৃত হয়।',
        dialogueAEn: 'Did we send the invoice to the client?', dialogueABn: 'আমরা কি ক্লায়েন্টকে ইনভয়েস পাঠিয়েছি?',
        dialogueBEn: 'Oh no, I completely dropped the ball on that!', dialogueBBn: 'ওহ না, ওটায় আমি একদম ভুল করে ফেলেছি!',
        alternatives: ['Make a mistake', 'Mess up', 'Let someone down']
    },
    {
        num: 89, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Face the music', tag: 'BOLD • CLASSIC',
        meaningBn: 'নিজের কৃতকর্মের পরিণাম বা বকাঝকা মেনে নেওয়া', literalBn: 'সুরের (বাজনার) মুখোমুখি হওয়া',
        explanationBn: 'পালিয়ে না থেকে সাহস করে নিজের ভুলের দায় ও সমালোচনা গ্রহণ করা।',
        dialogueAEn: 'I failed to submit the report on time.', dialogueABn: 'আমি সময়মতো রিপোর্ট জমা দিতে পারিনি।',
        dialogueBEn: "Go tell your manager and face the music.", dialogueBBn: 'গিয়ে ম্যানেজারকে সত্যিটা বলো এবং ফল মেনে নাও।',
        alternatives: ['Accept responsibility', 'Take the blame', 'Pay the price']
    },
    {
        num: 90, chapter: 9, chapterTitleBn: 'অধ্যায় ৯: ভুল, শিক্ষা ও জীবনের মোড় ঘোরানো',
        expression: 'Turn over a new leaf', tag: 'INSPIRING • POSITIVE',
        meaningBn: 'নতুন অধ্যায় শুরু করা / পুরোনো বদঅভ্যাস ছেড়ে ভালো হওয়া', literalBn: 'বইয়ের নতুন পাতা ওল্টানো',
        explanationBn: 'ভুল থেকে শিখে জীবন বা রুটিন নতুনভাবে সুন্দর করে গড়ে তোলার অঙ্গীকার বোঝায়।',
        dialogueAEn: 'You have been waking up at 6 AM all month!', dialogueABn: 'তুমি তো পুরো মাস সকাল ৬টায় ঘুম থেকে উঠছ!',
        dialogueBEn: 'Yes, I decided to turn over a new leaf.', dialogueBBn: 'হ্যাঁ, আমি নতুনভাবে ভালো রুটিনে জীবন শুরু করেছি।',
        alternatives: ['Start fresh', 'Change for the better', 'Make a fresh start']
    },
    {
        num: 91, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: "That's the spirit!", tag: 'MOTIVATIONAL • NATIVE',
        meaningBn: 'একদম ঠিক মানসিকতা! / সাবাশ!', literalBn: 'এটাই আসল উদ্দীপনা',
        explanationBn: 'কেউ হার না মেনে উদ্যম দেখালে তাকে প্রাণখুলে উৎসাহ দিতে এটি বলা হয়।',
        dialogueAEn: "I failed, so I'll practice twice as hard!", dialogueABn: 'ব্যর্থ হয়েছি তো কী, দ্বিগুণ অনুশীলন করব!',
        dialogueBEn: "That's the spirit! Nothing can stop you.", dialogueBBn: 'এই তো চাই! তোমাকে কেউ থামাতে পারবে না।',
        alternatives: ['Way to go!', 'Good attitude!', 'Keep it up!']
    },
    {
        num: 92, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'Easier said than done', tag: 'REALISTIC • SUPER COMMON',
        meaningBn: 'বলা যত সহজ, করা তত কঠিন', literalBn: 'করার চেয়ে বলা সহজ',
        explanationBn: 'কেউ খুব সহজ উপদেশ দিলে বাস্তবে কাজটা যে কঠিন, তা বিনয়ের সাথে বোঝাতে বলা হয়।',
        dialogueAEn: 'Just stop worrying about exams!', dialogueABn: 'পরীক্ষা নিয়ে চিন্তা করা একদম বন্ধ করে দাও!',
        dialogueBEn: 'Easier said than done, my friend!', dialogueBBn: 'বলা সহজ ভাই, করাটাই কঠিন!',
        alternatives: ['Harder than it looks', 'Not as easy as it sounds']
    },
    {
        num: 93, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'Speak of the devil!', tag: 'PLAYFUL • SURPRISE',
        meaningBn: 'নাম নিতে নিতেই হাজির! / শয়তানের নাম না নিতেই হাজির (মজা করে)', literalBn: 'শয়তানের কথা বলো',
        explanationBn: 'যাঁর কথা হচ্ছিল, ঠিক তখনই তিনি এসে হাজির হলে হাসিমুখে মজা করে বলা হয়।',
        dialogueAEn: 'Was Mahim joining us for tea?', dialogueABn: 'মাহিম কি আমাদের সাথে চা খেতে আসছে?',
        dialogueBEn: 'Speak of the devil—look who just walked in!', dialogueBBn: 'নাম নিতেই হাজির—দেখো কে দরজা দিয়ে ঢুকল!',
        alternatives: ["Look who's here!", 'Talk of the devil']
    },
    {
        num: 94, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'You nailed it!', tag: 'MODERN PRAISE • SUPER POPULAR',
        meaningBn: 'তুমি ফাটিয়ে দিয়েছ! / একদম নিখুঁত হয়েছে!', literalBn: 'তুমি পেরেকটা নিখুঁত গেঁথেছ',
        explanationBn: 'অসাধারণ প্রেজেন্টেশন, উচ্চারণ বা পারফরম্যান্সের পর আধুনিক নেটিভ প্রশংসা।',
        dialogueAEn: 'Did I pronounce "comfortable" right?', dialogueABn: 'আমি কি "comfortable" ঠিকমতো উচ্চারণ করেছি?',
        dialogueBEn: 'One hundred percent—you nailed it!', dialogueBBn: 'শতভাগ ঠিক—তুমি একদম ফাটিয়ে দিয়েছ!',
        alternatives: ['Crushed it!', 'Killed it!', 'Spot on!']
    },
    {
        num: 95, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'Fair enough', tag: 'POLITE • CONVERSATIONAL',
        meaningBn: 'যৌক্তিক কথা / ঠিক আছে, মেনে নিলাম', literalBn: 'যথেষ্ট ন্যায্য',
        explanationBn: 'কারও যুক্তি শুনে শান্তভাবে ও ভদ্রভাবে মেনে নিতে খুব চমৎকার একটি উত্তর।',
        dialogueAEn: "I can't come because I have an exam tomorrow.", dialogueABn: 'আগামীকাল পরীক্ষা আছে বলে আসতে পারছি না।',
        dialogueBEn: 'Fair enough, study well!', dialogueBBn: 'একদম যুক্তিসংগত, মন দিয়ে পড়ো!',
        alternatives: ['Makes sense', "That's reasonable", 'I get it']
    },
    {
        num: 96, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'Not my cup of tea', tag: 'POLITE • BRITISH CLASSIC',
        meaningBn: 'এটা আমার পছন্দের জিনিস নয় / আমার ধরনে খাপ খায় না', literalBn: 'আমার চায়ের কাপ নয়',
        explanationBn: 'কোনো খাবার, সিনেমা বা শখ অপছন্দ হলে "I hate it" না বলে ভদ্র ব্রিটিশ ঢঙে না বলা।',
        dialogueAEn: 'Do you enjoy horror movies?', dialogueABn: 'তুমি কি ভয়ের সিনেমা পছন্দ করো?',
        dialogueBEn: "Honestly, horror movies aren't my cup of tea.", dialogueBBn: 'সত্যি বলতে, ভয়ের সিনেমা আমার ঠিক পছন্দ না।',
        alternatives: ['Not my thing', "Doesn't appeal to me", 'Not a fan of']
    },
    {
        num: 97, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'Up in the air', tag: 'UNCERTAIN • COMMON',
        meaningBn: 'এখনো ঝুলে থাকা / চূড়ান্ত সিদ্ধান্ত না হওয়া', literalBn: 'বাতাসে ভেসে থাকা',
        explanationBn: 'কোনো ট্যুর, পরীক্ষার তারিখ বা চাকরির অফার এখনো অনিশ্চিত অবস্থায় থাকলে ব্যবহৃত হয়।',
        dialogueAEn: 'Have you booked the Cox’s Bazar trip?', dialogueABn: 'কক্সবাজার ট্যুরের বুকিং দিয়েছ?',
        dialogueBEn: 'Not yet, our leave dates are still up in the air.', dialogueBBn: 'এখনো না, আমাদের ছুটির তারিখ এখনো ঝুলে আছে।',
        alternatives: ['Uncertain', 'Undecided', 'Still open']
    },
    {
        num: 98, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'Take it easy', tag: 'FRIENDLY • EVERYDAY',
        meaningBn: 'চাপ নিও না / শান্ত হও / ভালো থেকো', literalBn: 'সহজভাবে নাও',
        explanationBn: 'দুশ্চিন্তাগ্রস্ত কাউকে শান্ত করতে অথবা বন্ধুকে বিদায় দেওয়ার সময় আন্তরিকভাবে বলা হয়।',
        dialogueAEn: 'I am stressed about tomorrow’s presentation!', dialogueABn: 'আগামীকালের প্রেজেন্টেশন নিয়ে খুব চাপে আছি!',
        dialogueBEn: 'Take it easy—you already prepared well.', dialogueBBn: 'চাপ নিও না—তুমি তো আগেই দারুণ প্রস্তুতি নিয়েছ।',
        alternatives: ['Relax!', 'Calm down', 'Take care!']
    },
    {
        num: 99, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'At the end of the day', tag: 'SMART • REFLECTIVE',
        meaningBn: 'সবশেষে / দিনশেষে আসল সত্যি হলো', literalBn: 'দিনের শেষে',
        explanationBn: 'অনেক আলোচনার পর চূড়ান্ত ও সবচেয়ে গুরুত্বপূর্ণ সত্যিটি তুলে ধরতে ব্যবহৃত হয়।',
        dialogueAEn: 'Which English method works fastest?', dialogueABn: 'ইংরেজির কোন পদ্ধতিটা সবচেয়ে দ্রুত কাজ করে?',
        dialogueBEn: 'At the end of the day, daily speaking wins.', dialogueBBn: 'দিনশেষে প্রতিদিন মুখে বলার অভ্যাসই জেতে।',
        alternatives: ['Ultimately', 'All things considered', 'When all is said and done']
    },
    {
        num: 100, chapter: 10, chapterTitleBn: 'অধ্যায় ১০: নেটিভ প্রশংসা, রসবোধ ও সমাপ্তি',
        expression: 'The sky is the limit!', tag: 'INSPIRING • GRAND FINALE',
        meaningBn: 'চেষ্টা করলে সফলতার কোনো সীমা নেই!', literalBn: 'আকাশই একমাত্র সীমা',
        explanationBn: 'কারও সম্ভাবনাকে অসীম হিসেবে উৎসাহ দিতে ও অনুপ্রেরণামূলক সমাপ্তিতে ব্যবহৃত হয়।',
        dialogueAEn: 'If I master all 100 modules, what next?', dialogueABn: 'সব ১০০টি মডিউল শিখে ফেললে এরপর কী হবে?',
        dialogueBEn: 'With fluent English, the sky is the limit!', dialogueBBn: 'সাবলীল ইংরেজি জানলে তোমার সফলতার কোনো সীমা থাকবে না!',
        alternatives: ['No limits!', 'Anything is possible!', 'Endless possibilities']
    }
];
