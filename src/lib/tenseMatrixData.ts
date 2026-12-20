export type TenseId =
    | 'present_simple'
    | 'present_continuous'
    | 'present_perfect'
    | 'present_perfect_continuous'
    | 'past_simple'
    | 'past_continuous'
    | 'past_perfect'
    | 'past_perfect_continuous'
    | 'future_simple'
    | 'future_continuous'
    | 'future_perfect'
    | 'future_perfect_continuous';

export type MatrixSubject = 'I' | 'We' | 'You' | 'They' | 'He' | 'She';

export interface MatrixVerbSpec {
    id: string;
    labelBn: string;
    v1: string;
    v2: string;
    v3: string;
    ving: string;
    vs: string;
    objectEn: string;
    objectBn: string;
    /** Exact Bengali stems for 1st person (আমি/আমরা), 2nd person (তুমি), 3rd person (সে/তারা) */
    bnForms: Record<'p1' | 'p2' | 'p3', Record<TenseId, string>>;
}

export interface TenseMeta {
    id: TenseId;
    order: number;
    isCore9: boolean;
    group: 'Present' | 'Past' | 'Future';
    nameEn: string;
    nameBn: string;
    feelBn: string;
    timeMarkerEn: string;
    colorClass: string;
}

export const TENSE_META_LIST: TenseMeta[] = [
    {
        id: 'present_simple',
        order: 1,
        isCore9: true,
        group: 'Present',
        nameEn: 'Present Simple',
        nameBn: 'সাধারণ বর্তমান (নিত্য/অভ্যাস)',
        feelBn: 'রোজ করি / আমার অভ্যাস / সাধারণ সত্য',
        timeMarkerEn: 'every day',
        colorClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    },
    {
        id: 'present_continuous',
        order: 2,
        isCore9: true,
        group: 'Present',
        nameEn: 'Present Continuous',
        nameBn: 'চলমান বর্তমান (এখনই করছি)',
        feelBn: 'ঠিক এই মুহূর্তে চোখের সামনে চলছে',
        timeMarkerEn: 'right now',
        colorClass: 'bg-teal-50 border-teal-200 text-teal-900',
    },
    {
        id: 'present_perfect',
        order: 3,
        isCore9: true,
        group: 'Present',
        nameEn: 'Present Perfect',
        nameBn: 'পুরাঘটিত বর্তমান (সদ্য করেছি)',
        feelBn: 'কাজ মাত্র শেষ, ফলাফল এখনো আছে',
        timeMarkerEn: 'already',
        colorClass: 'bg-cyan-50 border-cyan-200 text-cyan-900',
    },
    {
        id: 'present_perfect_continuous',
        order: 4,
        isCore9: false,
        group: 'Present',
        nameEn: 'Present Perfect Continuous',
        nameBn: 'সময় ধরে চলমান বর্তমান',
        feelBn: 'আগে শুরু হয়ে নির্দিষ্ট সময় ধরে এখনো চলছে',
        timeMarkerEn: 'for an hour',
        colorClass: 'bg-sky-50 border-sky-200 text-sky-900',
    },
    {
        id: 'past_simple',
        order: 5,
        isCore9: true,
        group: 'Past',
        nameEn: 'Past Simple',
        nameBn: 'সাধারণ অতীত (করলাম/করেছিলাম)',
        feelBn: 'অতীতে একসময় কাজটি শেষ হয়ে গেছে',
        timeMarkerEn: 'yesterday',
        colorClass: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    },
    {
        id: 'past_continuous',
        order: 6,
        isCore9: true,
        group: 'Past',
        nameEn: 'Past Continuous',
        nameBn: 'চলমান অতীত (করছিলাম)',
        feelBn: 'অতীতের একটি মুহূর্তে কাজটি চলছিল',
        timeMarkerEn: 'at that moment',
        colorClass: 'bg-violet-50 border-violet-200 text-violet-900',
    },
    {
        id: 'past_perfect',
        order: 7,
        isCore9: true,
        group: 'Past',
        nameEn: 'Past Perfect',
        nameBn: 'পুরাঘটিত অতীত (আগেই করেছিলাম)',
        feelBn: 'অতীতের অন্য কাজের আগেই এটি শেষ হয়েছিল',
        timeMarkerEn: 'before you came',
        colorClass: 'bg-purple-50 border-purple-200 text-purple-900',
    },
    {
        id: 'past_perfect_continuous',
        order: 8,
        isCore9: false,
        group: 'Past',
        nameEn: 'Past Perfect Continuous',
        nameBn: 'অতীতে সময় ধরে চলছিল',
        feelBn: 'অতীতে কোনো ঘটনার আগ পর্যন্ত একটানা চলছিল',
        timeMarkerEn: 'for two hours before',
        colorClass: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900',
    },
    {
        id: 'future_simple',
        order: 9,
        isCore9: true,
        group: 'Future',
        nameEn: 'Future Simple',
        nameBn: 'সাধারণ ভবিষ্যৎ (করব)',
        feelBn: 'আগামীতে করব / এখনই সিদ্ধান্ত নিলাম',
        timeMarkerEn: 'tomorrow',
        colorClass: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    {
        id: 'future_continuous',
        order: 10,
        isCore9: true,
        group: 'Future',
        nameEn: 'Future Continuous',
        nameBn: 'চলমান ভবিষ্যৎ (করতে থাকব)',
        feelBn: 'ভবিষ্যতের নির্দিষ্ট সময়ে কাজটি চলতে থাকবে',
        timeMarkerEn: 'this time tomorrow',
        colorClass: 'bg-orange-50 border-orange-200 text-orange-900',
    },
    {
        id: 'future_perfect',
        order: 11,
        isCore9: true,
        group: 'Future',
        nameEn: 'Future Perfect',
        nameBn: 'পুরাঘটিত ভবিষ্যৎ (করে ফেলব)',
        feelBn: 'ভবিষ্যতের নির্দিষ্ট সময়ের আগেই শেষ হয়ে থাকবে',
        timeMarkerEn: 'by 8 PM tomorrow',
        colorClass: 'bg-rose-50 border-rose-200 text-rose-900',
    },
    {
        id: 'future_perfect_continuous',
        order: 12,
        isCore9: false,
        group: 'Future',
        nameEn: 'Future Perfect Continuous',
        nameBn: 'ভবিষ্যতে সময় ধরে চলতে থাকবে',
        feelBn: 'ভবিষ্যতের কোনো মুহূর্ত পর্যন্ত নির্দিষ্ট সময় ধরে চলবে',
        timeMarkerEn: 'for two hours by noon',
        colorClass: 'bg-pink-50 border-pink-200 text-pink-900',
    },
];

export const SUBJECT_OPTIONS: Array<{ id: MatrixSubject; bn: string; person: 'p1' | 'p2' | 'p3' }> = [
    { id: 'I', bn: 'আমি', person: 'p1' },
    { id: 'We', bn: 'আমরা', person: 'p1' },
    { id: 'You', bn: 'তুমি', person: 'p2' },
    { id: 'They', bn: 'তারা', person: 'p3' },
    { id: 'He', bn: 'সে (ছেলে)', person: 'p3' },
    { id: 'She', bn: 'সে (মেয়ে)', person: 'p3' },
];

export const MATRIX_VERBS: MatrixVerbSpec[] = [
    {
        id: 'do',
        labelBn: 'করা (Do)',
        v1: 'do',
        v2: 'did',
        v3: 'done',
        ving: 'doing',
        vs: 'does',
        objectEn: 'my work',
        objectBn: 'আমার কাজ',
        bnForms: {
            p1: {
                present_simple: 'করি',
                present_continuous: 'করছি',
                present_perfect: 'করেছি',
                present_perfect_continuous: 'সময় ধরে করছি',
                past_simple: 'করলাম / করেছিলাম',
                past_continuous: 'করছিলাম',
                past_perfect: 'আগেই করেছিলাম',
                past_perfect_continuous: 'সময় ধরে করছিলাম',
                future_simple: 'করব',
                future_continuous: 'করতে থাকব',
                future_perfect: 'করে ফেলব',
                future_perfect_continuous: 'সময় ধরে করতে থাকব',
            },
            p2: {
                present_simple: 'করো',
                present_continuous: 'করছ',
                present_perfect: 'করেছ',
                present_perfect_continuous: 'সময় ধরে করছ',
                past_simple: 'করলে / করেছিলে',
                past_continuous: 'করছিলে',
                past_perfect: 'আগেই করেছিলে',
                past_perfect_continuous: 'সময় ধরে করছিলে',
                future_simple: 'করবে',
                future_continuous: 'করতে থাকবে',
                future_perfect: 'করে ফেলবে',
                future_perfect_continuous: 'সময় ধরে করতে থাকবে',
            },
            p3: {
                present_simple: 'করে',
                present_continuous: 'করছে',
                present_perfect: 'করেছে',
                present_perfect_continuous: 'সময় ধরে করছে',
                past_simple: 'করল / করেছিল',
                past_continuous: 'করছিল',
                past_perfect: 'আগেই করেছিল',
                past_perfect_continuous: 'সময় ধরে করছিল',
                future_simple: 'করবে',
                future_continuous: 'করতে থাকবে',
                future_perfect: 'করে ফেলবে',
                future_perfect_continuous: 'সময় ধরে করতে থাকবে',
            },
        },
    },
    {
        id: 'eat',
        labelBn: 'খাওয়া (Eat)',
        v1: 'eat',
        v2: 'ate',
        v3: 'eaten',
        ving: 'eating',
        vs: 'eats',
        objectEn: 'rice',
        objectBn: 'ভাত',
        bnForms: {
            p1: {
                present_simple: 'খাই',
                present_continuous: 'খাচ্ছি',
                present_perfect: 'খেয়েছি',
                present_perfect_continuous: 'সময় ধরে খাচ্ছি',
                past_simple: 'খেলাম / খেয়েছিলাম',
                past_continuous: 'খাচ্ছিলাম',
                past_perfect: 'আগেই খেয়েছিলাম',
                past_perfect_continuous: 'সময় ধরে খাচ্ছিলাম',
                future_simple: 'খাব',
                future_continuous: 'খেতে থাকব',
                future_perfect: 'খেয়ে ফেলব',
                future_perfect_continuous: 'সময় ধরে খেতে থাকব',
            },
            p2: {
                present_simple: 'খাও',
                present_continuous: 'খাচ্ছ',
                present_perfect: 'খেয়েছ',
                present_perfect_continuous: 'সময় ধরে খাচ্ছ',
                past_simple: 'খেলে / খেয়েছিলে',
                past_continuous: 'খাচ্ছিলে',
                past_perfect: 'আগেই খেয়েছিলে',
                past_perfect_continuous: 'সময় ধরে খাচ্ছিলে',
                future_simple: 'খাবে',
                future_continuous: 'খেতে থাকবে',
                future_perfect: 'খেয়ে ফেলবে',
                future_perfect_continuous: 'সময় ধরে খেতে থাকবে',
            },
            p3: {
                present_simple: 'খায়',
                present_continuous: 'খাচ্ছে',
                present_perfect: 'খেয়েছে',
                present_perfect_continuous: 'সময় ধরে খাচ্ছে',
                past_simple: 'খেল / খেয়েছিল',
                past_continuous: 'খাচ্ছিল',
                past_perfect: 'আগেই খেয়েছিল',
                past_perfect_continuous: 'সময় ধরে খাচ্ছিল',
                future_simple: 'খাবে',
                future_continuous: 'খেতে থাকবে',
                future_perfect: 'খেয়ে ফেলবে',
                future_perfect_continuous: 'সময় ধরে খেতে থাকবে',
            },
        },
    },
    {
        id: 'go',
        labelBn: 'যাওয়া (Go)',
        v1: 'go',
        v2: 'went',
        v3: 'gone',
        ving: 'going',
        vs: 'goes',
        objectEn: 'to office',
        objectBn: 'অফিসে',
        bnForms: {
            p1: {
                present_simple: 'যাই',
                present_continuous: 'যাচ্ছি',
                present_perfect: 'গিয়েছি',
                present_perfect_continuous: 'সময় ধরে যাচ্ছি',
                past_simple: 'গেলাম / গিয়েছিলাম',
                past_continuous: 'যাচ্ছিলাম',
                past_perfect: 'আগেই গিয়েছিলাম',
                past_perfect_continuous: 'সময় ধরে যাচ্ছিলাম',
                future_simple: 'যাব',
                future_continuous: 'যেতে থাকব',
                future_perfect: 'চলে যাব / পৌঁছে থাকব',
                future_perfect_continuous: 'সময় ধরে যেতে থাকব',
            },
            p2: {
                present_simple: 'যাও',
                present_continuous: 'যাচ্ছ',
                present_perfect: 'গিয়েছ',
                present_perfect_continuous: 'সময় ধরে যাচ্ছ',
                past_simple: 'গেলে / গিয়েছিলে',
                past_continuous: 'যাচ্ছিলে',
                past_perfect: 'আগেই গিয়েছিলে',
                past_perfect_continuous: 'সময় ধরে যাচ্ছিলে',
                future_simple: 'যাবে',
                future_continuous: 'যেতে থাকবে',
                future_perfect: 'পৌঁছে থাকবে',
                future_perfect_continuous: 'সময় ধরে যেতে থাকবে',
            },
            p3: {
                present_simple: 'যায়',
                present_continuous: 'যাচ্ছে',
                present_perfect: 'গিয়েছে',
                present_perfect_continuous: 'সময় ধরে যাচ্ছে',
                past_simple: 'গেল / গিয়েছিল',
                past_continuous: 'যাচ্ছিল',
                past_perfect: 'আগেই গিয়েছিল',
                past_perfect_continuous: 'সময় ধরে যাচ্ছিল',
                future_simple: 'যাবে',
                future_continuous: 'যেতে থাকবে',
                future_perfect: 'পৌঁছে থাকবে',
                future_perfect_continuous: 'সময় ধরে যেতে থাকবে',
            },
        },
    },
    {
        id: 'speak',
        labelBn: 'বলা (Speak)',
        v1: 'speak',
        v2: 'spoke',
        v3: 'spoken',
        ving: 'speaking',
        vs: 'speaks',
        objectEn: 'English',
        objectBn: 'ইংরেজি',
        bnForms: {
            p1: {
                present_simple: 'বলি',
                present_continuous: 'বলছি',
                present_perfect: 'বলেছি',
                present_perfect_continuous: 'সময় ধরে বলছি',
                past_simple: 'বললাম / বলেছিলাম',
                past_continuous: 'বলছিলাম',
                past_perfect: 'আগেই বলেছিলাম',
                past_perfect_continuous: 'সময় ধরে বলছিলাম',
                future_simple: 'বলব',
                future_continuous: 'বলতে থাকব',
                future_perfect: 'বলে ফেলব',
                future_perfect_continuous: 'সময় ধরে বলতে থাকব',
            },
            p2: {
                present_simple: 'বলো',
                present_continuous: 'বলছ',
                present_perfect: 'বলেছ',
                present_perfect_continuous: 'সময় ধরে বলছ',
                past_simple: 'বললে / বলেছিলে',
                past_continuous: 'বলছিলে',
                past_perfect: 'আগেই বলেছিলে',
                past_perfect_continuous: 'সময় ধরে বলছিলে',
                future_simple: 'বলবে',
                future_continuous: 'বলতে থাকবে',
                future_perfect: 'বলে ফেলবে',
                future_perfect_continuous: 'সময় ধরে বলতে থাকবে',
            },
            p3: {
                present_simple: 'বলে',
                present_continuous: 'বলছে',
                present_perfect: 'বলেছে',
                present_perfect_continuous: 'সময় ধরে বলছে',
                past_simple: 'বলল / বলেছিল',
                past_continuous: 'বলছিল',
                past_perfect: 'আগেই বলেছিল',
                past_perfect_continuous: 'সময় ধরে বলছিল',
                future_simple: 'বলবে',
                future_continuous: 'বলতে থাকবে',
                future_perfect: 'বলে ফেলবে',
                future_perfect_continuous: 'সময় ধরে বলতে থাকবে',
            },
        },
    },
    {
        id: 'read',
        labelBn: 'পড়া (Read)',
        v1: 'read',
        v2: 'read',
        v3: 'read',
        ving: 'reading',
        vs: 'reads',
        objectEn: 'a book',
        objectBn: 'একটি বই',
        bnForms: {
            p1: {
                present_simple: 'পড়ি',
                present_continuous: 'পড়ছি',
                present_perfect: 'পড়েছি',
                present_perfect_continuous: 'সময় ধরে পড়ছি',
                past_simple: 'পড়লাম / পড়েছিলাম',
                past_continuous: 'পড়ছিলাম',
                past_perfect: 'আগেই পড়েছিলাম',
                past_perfect_continuous: 'সময় ধরে পড়ছিলাম',
                future_simple: 'পড়ব',
                future_continuous: 'পড়তে থাকব',
                future_perfect: 'পড়ে ফেলব',
                future_perfect_continuous: 'সময় ধরে পড়তে থাকব',
            },
            p2: {
                present_simple: 'পড়ো',
                present_continuous: 'পড়ছ',
                present_perfect: 'পড়েছ',
                present_perfect_continuous: 'সময় ধরে পড়ছ',
                past_simple: 'পড়লে / পড়েছিলে',
                past_continuous: 'পড়ছিলে',
                past_perfect: 'আগেই পড়েছিলে',
                past_perfect_continuous: 'সময় ধরে পড়ছিলে',
                future_simple: 'পড়বে',
                future_continuous: 'পড়তে থাকবে',
                future_perfect: 'পড়ে ফেলবে',
                future_perfect_continuous: 'সময় ধরে পড়তে থাকবে',
            },
            p3: {
                present_simple: 'পড়ে',
                present_continuous: 'পড়ছে',
                present_perfect: 'পড়েছে',
                present_perfect_continuous: 'সময় ধরে পড়ছে',
                past_simple: 'পড়ল / পড়েছিল',
                past_continuous: 'পড়ছিল',
                past_perfect: 'আগেই পড়েছিল',
                past_perfect_continuous: 'সময় ধরে পড়ছিল',
                future_simple: 'পড়বে',
                future_continuous: 'পড়তে থাকবে',
                future_perfect: 'পড়ে ফেলবে',
                future_perfect_continuous: 'সময় ধরে পড়তে থাকবে',
            },
        },
    },
    {
        id: 'write',
        labelBn: 'লেখা (Write)',
        v1: 'write',
        v2: 'wrote',
        v3: 'written',
        ving: 'writing',
        vs: 'writes',
        objectEn: 'an email',
        objectBn: 'একটি ইমেইল',
        bnForms: {
            p1: {
                present_simple: 'লিখি',
                present_continuous: 'লিখছি',
                present_perfect: 'লিখেছি',
                present_perfect_continuous: 'সময় ধরে লিখছি',
                past_simple: 'লিখলাম / লিখেছিলাম',
                past_continuous: 'লিখছিলাম',
                past_perfect: 'আগেই লিখেছিলাম',
                past_perfect_continuous: 'সময় ধরে লিখছিলাম',
                future_simple: 'লিখব',
                future_continuous: 'লিখতে থাকব',
                future_perfect: 'লিখে ফেলব',
                future_perfect_continuous: 'সময় ধরে লিখতে থাকব',
            },
            p2: {
                present_simple: 'লিখো',
                present_continuous: 'লিখছ',
                present_perfect: 'লিখেছ',
                present_perfect_continuous: 'সময় ধরে লিখছ',
                past_simple: 'লিখলে / লিখেছিলে',
                past_continuous: 'লিখছিলে',
                past_perfect: 'আগেই লিখেছিলে',
                past_perfect_continuous: 'সময় ধরে লিখছিলে',
                future_simple: 'লিখবে',
                future_continuous: 'লিখতে থাকবে',
                future_perfect: 'লিখে ফেলবে',
                future_perfect_continuous: 'সময় ধরে লিখতে থাকবে',
            },
            p3: {
                present_simple: 'লিখে',
                present_continuous: 'লিখছে',
                present_perfect: 'লিখেছে',
                present_perfect_continuous: 'সময় ধরে লিখছে',
                past_simple: 'লিখল / লিখেছিল',
                past_continuous: 'লিখছিল',
                past_perfect: 'আগেই লিখেছিল',
                past_perfect_continuous: 'সময় ধরে লিখছিল',
                future_simple: 'লিখবে',
                future_continuous: 'লিখতে থাকবে',
                future_perfect: 'লিখে ফেলবে',
                future_perfect_continuous: 'সময় ধরে লিখতে থাকবে',
            },
        },
    },
    {
        id: 'learn',
        labelBn: 'শেখা (Learn)',
        v1: 'learn',
        v2: 'learned',
        v3: 'learned',
        ving: 'learning',
        vs: 'learns',
        objectEn: 'new words',
        objectBn: 'নতুন শব্দ',
        bnForms: {
            p1: {
                present_simple: 'শিখি',
                present_continuous: 'শিখছি',
                present_perfect: 'শিখেছি',
                present_perfect_continuous: 'সময় ধরে শিখছি',
                past_simple: 'শিখলাম / শিখেছিলাম',
                past_continuous: 'শিখছিলাম',
                past_perfect: 'আগেই শিখেছিলাম',
                past_perfect_continuous: 'সময় ধরে শিখছিলাম',
                future_simple: 'শিখব',
                future_continuous: 'শিখতে থাকব',
                future_perfect: 'শিখে ফেলব',
                future_perfect_continuous: 'সময় ধরে শিখতে থাকব',
            },
            p2: {
                present_simple: 'শেখো',
                present_continuous: 'শিখছ',
                present_perfect: 'শিখেছ',
                present_perfect_continuous: 'সময় ধরে শিখছ',
                past_simple: 'শিখলে / শিখেছিলে',
                past_continuous: 'শিখছিলে',
                past_perfect: 'আগেই শিখেছিলে',
                past_perfect_continuous: 'সময় ধরে শিখছিলে',
                future_simple: 'শিখবে',
                future_continuous: 'শিখতে থাকবে',
                future_perfect: 'শিখে ফেলবে',
                future_perfect_continuous: 'সময় ধরে শিখতে থাকবে',
            },
            p3: {
                present_simple: 'শেখে',
                present_continuous: 'শিখছে',
                present_perfect: 'শিখেছে',
                present_perfect_continuous: 'সময় ধরে শিখছে',
                past_simple: 'শিখল / শিখেছিল',
                past_continuous: 'শিখছিল',
                past_perfect: 'আগেই শিখেছিল',
                past_perfect_continuous: 'সময় ধরে শিখছিল',
                future_simple: 'শিখবে',
                future_continuous: 'শিখতে থাকবে',
                future_perfect: 'শিখে ফেলবে',
                future_perfect_continuous: 'সময় ধরে শিখতে থাকবে',
            },
        },
    },
    {
        id: 'make',
        labelBn: 'বানানো (Make)',
        v1: 'make',
        v2: 'made',
        v3: 'made',
        ving: 'making',
        vs: 'makes',
        objectEn: 'fresh tea',
        objectBn: 'তাজা চা',
        bnForms: {
            p1: {
                present_simple: 'বানাই',
                present_continuous: 'বানাচ্ছি',
                present_perfect: 'বানিয়েছি',
                present_perfect_continuous: 'সময় ধরে বানাচ্ছি',
                past_simple: 'বানালাম / বানিয়েছিলাম',
                past_continuous: 'বানাচ্ছিলাম',
                past_perfect: 'আগেই বানিয়েছিলাম',
                past_perfect_continuous: 'সময় ধরে বানাচ্ছিলাম',
                future_simple: 'বানাব',
                future_continuous: 'বানাতে থাকব',
                future_perfect: 'বানিয়ে ফেলব',
                future_perfect_continuous: 'সময় ধরে বানাতে থাকব',
            },
            p2: {
                present_simple: 'বানাও',
                present_continuous: 'বানাচ্ছ',
                present_perfect: 'বানিয়েছ',
                present_perfect_continuous: 'সময় ধরে বানাচ্ছ',
                past_simple: 'বানালে / বানিয়েছিলে',
                past_continuous: 'বানাচ্ছিলে',
                past_perfect: 'আগেই বানিয়েছিলে',
                past_perfect_continuous: 'সময় ধরে বানাচ্ছিলে',
                future_simple: 'বানাবে',
                future_continuous: 'বানাতে থাকবে',
                future_perfect: 'বানিয়ে ফেলবে',
                future_perfect_continuous: 'সময় ধরে বানাতে থাকবে',
            },
            p3: {
                present_simple: 'বানায়',
                present_continuous: 'বানাচ্ছে',
                present_perfect: 'বানিয়েছে',
                present_perfect_continuous: 'সময় ধরে বানাচ্ছে',
                past_simple: 'বানাল / বানিয়েছিল',
                past_continuous: 'বানাচ্ছিল',
                past_perfect: 'আগেই বানিয়েছিল',
                past_perfect_continuous: 'সময় ধরে বানাচ্ছিল',
                future_simple: 'বানাবে',
                future_continuous: 'বানাতে থাকবে',
                future_perfect: 'বানিয়ে ফেলবে',
                future_perfect_continuous: 'সময় ধরে বানাতে থাকবে',
            },
        },
    },
];

export interface TenseConjugatedSentence {
    tenseId: TenseId;
    subjectEn: string;
    verbSlotEn: string;
    objectEn: string;
    fullEn: string;
    subjectBn: string;
    objectBn: string;
    verbSlotBn: string;
    fullBn: string;
}

/**
 * Produces an exact SVO sentence with isolated Verb Slot transformation for any Subject, Verb, Tense, and Polarity.
 */
export function buildSvoTenseSentence(
    subject: MatrixSubject,
    verb: MatrixVerbSpec,
    tenseId: TenseId,
    polarity: 'affirmative' | 'negative' | 'question' = 'affirmative',
): TenseConjugatedSentence {
    const subjMeta = SUBJECT_OPTIONS.find(s => s.id === subject) || SUBJECT_OPTIONS[0];
    const isSingular3rd = subject === 'He' || subject === 'She';
    const isI = subject === 'I';

    let verbSlotEn = '';
    switch (tenseId) {
        case 'present_simple':
            if (polarity === 'affirmative') verbSlotEn = isSingular3rd ? verb.vs : verb.v1;
            else verbSlotEn = isSingular3rd ? `doesn't ${verb.v1}` : `don't ${verb.v1}`;
            break;
        case 'present_continuous': {
            const aux = isI ? 'am' : isSingular3rd ? 'is' : 'are';
            if (polarity === 'affirmative') verbSlotEn = `${aux} ${verb.ving}`;
            else verbSlotEn = isI ? `am not ${verb.ving}` : `${aux === 'is' ? "isn't" : "aren't"} ${verb.ving}`;
            break;
        }
        case 'present_perfect': {
            const aux = isSingular3rd ? 'has' : 'have';
            if (polarity === 'affirmative') verbSlotEn = `${aux} ${verb.v3}`;
            else verbSlotEn = `${aux === 'has' ? "hasn't" : "haven't"} ${verb.v3}`;
            break;
        }
        case 'present_perfect_continuous': {
            const aux = isSingular3rd ? 'has' : 'have';
            if (polarity === 'affirmative') verbSlotEn = `${aux} been ${verb.ving}`;
            else verbSlotEn = `${aux === 'has' ? "hasn't" : "haven't"} been ${verb.ving}`;
            break;
        }
        case 'past_simple':
            if (polarity === 'affirmative') verbSlotEn = verb.v2;
            else verbSlotEn = `didn't ${verb.v1}`;
            break;
        case 'past_continuous': {
            const aux = (isI || isSingular3rd) ? 'was' : 'were';
            if (polarity === 'affirmative') verbSlotEn = `${aux} ${verb.ving}`;
            else verbSlotEn = `${aux === 'was' ? "wasn't" : "weren't"} ${verb.ving}`;
            break;
        }
        case 'past_perfect':
            verbSlotEn = polarity === 'affirmative' ? `had ${verb.v3}` : `hadn't ${verb.v3}`;
            break;
        case 'past_perfect_continuous':
            verbSlotEn = polarity === 'affirmative' ? `had been ${verb.ving}` : `hadn't been ${verb.ving}`;
            break;
        case 'future_simple':
            verbSlotEn = polarity === 'affirmative' ? `will ${verb.v1}` : `won't ${verb.v1}`;
            break;
        case 'future_continuous':
            verbSlotEn = polarity === 'affirmative' ? `will be ${verb.ving}` : `won't be ${verb.ving}`;
            break;
        case 'future_perfect':
            verbSlotEn = polarity === 'affirmative' ? `will have ${verb.v3}` : `won't have ${verb.v3}`;
            break;
        case 'future_perfect_continuous':
            verbSlotEn = polarity === 'affirmative' ? `will have been ${verb.ving}` : `won't have been ${verb.ving}`;
            break;
    }

    let fullEn = `${subject} ${verbSlotEn} ${verb.objectEn}.`;
    if (polarity === 'question') {
        const lowerSub = subject === 'I' ? 'I' : subject.toLowerCase();
        switch (tenseId) {
            case 'present_simple':
                fullEn = `${isSingular3rd ? 'Does' : 'Do'} ${lowerSub} ${verb.v1} ${verb.objectEn}?`;
                verbSlotEn = `${isSingular3rd ? 'Does' : 'Do'} ... ${verb.v1}`;
                break;
            case 'present_continuous': {
                const aux = isI ? 'Am' : isSingular3rd ? 'Is' : 'Are';
                fullEn = `${aux} ${lowerSub} ${verb.ving} ${verb.objectEn}?`;
                verbSlotEn = `${aux} ... ${verb.ving}`;
                break;
            }
            case 'present_perfect': {
                const aux = isSingular3rd ? 'Has' : 'Have';
                fullEn = `${aux} ${lowerSub} ${verb.v3} ${verb.objectEn}?`;
                verbSlotEn = `${aux} ... ${verb.v3}`;
                break;
            }
            case 'present_perfect_continuous': {
                const aux = isSingular3rd ? 'Has' : 'Have';
                fullEn = `${aux} ${lowerSub} been ${verb.ving} ${verb.objectEn}?`;
                verbSlotEn = `${aux} ... been ${verb.ving}`;
                break;
            }
            case 'past_simple':
                fullEn = `Did ${lowerSub} ${verb.v1} ${verb.objectEn}?`;
                verbSlotEn = `Did ... ${verb.v1}`;
                break;
            case 'past_continuous': {
                const aux = (isI || isSingular3rd) ? 'Was' : 'Were';
                fullEn = `${aux} ${lowerSub} ${verb.ving} ${verb.objectEn}?`;
                verbSlotEn = `${aux} ... ${verb.ving}`;
                break;
            }
            case 'past_perfect':
                fullEn = `Had ${lowerSub} ${verb.v3} ${verb.objectEn}?`;
                verbSlotEn = `Had ... ${verb.v3}`;
                break;
            case 'past_perfect_continuous':
                fullEn = `Had ${lowerSub} been ${verb.ving} ${verb.objectEn}?`;
                verbSlotEn = `Had ... been ${verb.ving}`;
                break;
            case 'future_simple':
                fullEn = `Will ${lowerSub} ${verb.v1} ${verb.objectEn}?`;
                verbSlotEn = `Will ... ${verb.v1}`;
                break;
            case 'future_continuous':
                fullEn = `Will ${lowerSub} be ${verb.ving} ${verb.objectEn}?`;
                verbSlotEn = `Will ... be ${verb.ving}`;
                break;
            case 'future_perfect':
                fullEn = `Will ${lowerSub} have ${verb.v3} ${verb.objectEn}?`;
                verbSlotEn = `Will ... have ${verb.v3}`;
                break;
            case 'future_perfect_continuous':
                fullEn = `Will ${lowerSub} have been ${verb.ving} ${verb.objectEn}?`;
                verbSlotEn = `Will ... have been ${verb.ving}`;
                break;
        }
    }

    const baseVerbBn = verb.bnForms[subjMeta.person][tenseId];
    const verbSlotBn = polarity === 'negative'
        ? `${baseVerbBn} না`
        : polarity === 'question'
            ? `কি ${baseVerbBn}?`
            : baseVerbBn;

    const fullBn = polarity === 'question'
        ? `${subjMeta.bn} কি ${verb.objectBn} ${baseVerbBn}?`
        : `${subjMeta.bn} ${verb.objectBn} ${verbSlotBn}।`;

    return {
        tenseId,
        subjectEn: subject,
        verbSlotEn,
        objectEn: verb.objectEn,
        fullEn,
        subjectBn: subjMeta.bn,
        objectBn: verb.objectBn,
        verbSlotBn,
        fullBn,
    };
}
