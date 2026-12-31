export type ProductId =
    | 'starter_combo'
    | 'accent_reading_bundle'
    | 'phonics'
    | 'how_to_read'
    | 'oxford_3000'
    | 'spoken'
    | 'spoken_3m'
    | 'grammar_pro'
    | 'ielts_spoken'
    | 'ielts_spoken_3m'
    | 'unlimited_chat'
    | 'reading_pronunciation'
    | 'kids_english'
    | 'ipa_phonetics'
    | 'american_pronunciation';

export interface ProductMeta {
    id: ProductId;
    title: string;
    titleBn: string;
    price: number;
    originalPrice?: number;
    billingLabel: string;
    href: string;
    gradient: string;
    descriptionBn: string;
}

export const PRODUCT_CATALOG: Record<ProductId, ProductMeta> = {
    starter_combo: {
        id: 'starter_combo',
        title: 'Starter 3-in-1 Combo Pack',
        titleBn: 'Starter ৩-ইন-১ কম্বো (Phonics ৪ বই + IPA 44 + How to Read)',
        price: 399,
        originalPrice: 547,
        billingLabel: 'Lifetime',
        href: '/starter',
        gradient: 'from-red-600 via-rose-600 to-indigo-700',
        descriptionBn: 'Phonics ৪ বই (৳১৯৯) + IPA 44 3D মাস্টার (৳১৯৯) + How to Read English (৳১৪৯) একসাথে মাত্র ৳৩৯৯!',
    },
    accent_reading_bundle: {
        id: 'accent_reading_bundle',
        title: 'Complete Reading + Accent + 3000 Bundle',
        titleBn: 'অল-ইন-ওয়ান Reading, Accent ও ৩০০০ শব্দ (Lifetime)',
        price: 599,
        originalPrice: 995,
        billingLabel: 'Lifetime',
        href: '/starter',
        gradient: 'from-red-600 via-rose-700 to-amber-600',
        descriptionBn: 'Starter ৩-ইন-১ + American Pronunciation (১১০ মডিউল) + Oxford 3000 অ্যাপ — সব আজীবন আনলক!',
    },
    phonics: {
        id: 'phonics',
        title: 'Phonics 4-Books Digital Pack',
        titleBn: 'Phonics ৪-বই ডিজিটাল প্যাক (২৭০ পৃষ্ঠা + ১,৩৫০+ Audio)',
        price: 199,
        originalPrice: 999,
        billingLabel: 'Lifetime',
        href: '/dashboard/spoken-english/phonics-books',
        gradient: 'from-rose-600 to-amber-500',
        descriptionBn: '৪টি রঙিন বই, ব্রিটিশ ধ্বনি ও Live Blending প্র্যাকটিস।',
    },
    how_to_read: {
        id: 'how_to_read',
        title: 'How to Read English Digital Pack',
        titleBn: 'How to Read English — সম্পূর্ণ ডিজিটাল প্যাক (২৪ অধ্যায় + Audio)',
        price: 149,
        originalPrice: 450,
        billingLabel: 'Lifetime',
        href: '/dashboard/books/how-to-read-english',
        gradient: 'from-slate-800 to-indigo-700',
        descriptionBn: '৪৪ IPA, Silent E, Bossy R, US vs UK ও ২০০ মাস্টার বাক্য Audio-সহ।',
    },
    oxford_3000: {
        id: 'oxford_3000',
        title: 'Oxford 3000™ Audio Word Pack',
        titleBn: 'Oxford 3000™ শব্দ, IPA ও Speaking App',
        price: 149,
        originalPrice: 400,
        billingLabel: 'Lifetime',
        href: '/3000-words',
        gradient: 'from-indigo-600 to-purple-600',
        descriptionBn: '৩,০০০ প্রয়োজনীয় শব্দ, অডিও, Flashcard, Quiz ও Voice Check।',
    },
    spoken: {
        id: 'spoken',
        title: 'Spoken English Pro',
        titleBn: 'Spoken English Pro (১০০ Unit + ৪৮ Lab)',
        price: 199,
        originalPrice: 399,
        billingLabel: 'Monthly',
        href: '/dashboard/spoken-english',
        gradient: 'from-emerald-600 to-teal-600',
        descriptionBn: 'A1–C1 ১০০ ইউনিট, ৯/১২ Tense SVO, Oxford সংলাপ ও সব Grammar Lab।',
    },
    spoken_3m: {
        id: 'spoken_3m',
        title: 'Spoken + Grammar 3-Month Saver',
        titleBn: 'Spoken + Grammar ৩-মাস সেভার প্যাক (সকল ল্যাব)',
        price: 499,
        originalPrice: 597,
        billingLabel: '3 Months',
        href: '/dashboard/spoken-english',
        gradient: 'from-red-600 to-emerald-700',
        descriptionBn: '৯০ দিন মেয়াদে Spoken ১০০ ইউনিট + ৮৫ লেকচার Grammar + ১৪৫ ইউনিট বই + Oxford 3000!',
    },
    grammar_pro: {
        id: 'grammar_pro',
        title: 'Grammar Mastery Edition',
        titleBn: 'Grammar Portal (৮৫ লেকচার + Grammar in Use ১৪৫ ইউনিট)',
        price: 199,
        originalPrice: 499,
        billingLabel: 'Monthly',
        href: '/dashboard/grammar/editions',
        gradient: 'from-blue-600 to-indigo-700',
        descriptionBn: '৮৫ লেকচার + ২০০ টেস্ট, Grammar in Use (১৪৫ ইউনিট) ও ১,০০০ Quiz।',
    },
    ielts_spoken: {
        id: 'ielts_spoken',
        title: 'IELTS + Spoken English All-Access',
        titleBn: 'IELTS + Spoken English কম্বো প্যাক',
        price: 499,
        originalPrice: 999,
        billingLabel: 'Monthly',
        href: '/dashboard',
        gradient: 'from-blue-600 to-violet-600',
        descriptionBn: 'Cambridge 9–20, Mock Tests, AI Tutor + সম্পূর্ণ Spoken, Grammar ও Phonics।',
    },
    ielts_spoken_3m: {
        id: 'ielts_spoken_3m',
        title: 'IELTS + Spoken 3-Month Pro',
        titleBn: 'IELTS + Spoken ৩-মাস প্রো কম্বো (৳৩০০ সাশ্রয়)',
        price: 1199,
        originalPrice: 1497,
        billingLabel: '3 Months',
        href: '/dashboard',
        gradient: 'from-red-600 via-indigo-700 to-violet-700',
        descriptionBn: 'টানা ৯০ দিন IELTS AI, Cambridge 9–20, Mock Tests + Spoken, Grammar ও Starter সব প্যাক!',
    },
    unlimited_chat: {
        id: 'unlimited_chat',
        title: 'Unlimited AI Chat & All Books',
        titleBn: 'Unlimited AI Tutor + সব কোর্স ও বই',
        price: 799,
        originalPrice: 1499,
        billingLabel: 'Monthly',
        href: '/dashboard',
        gradient: 'from-violet-600 to-fuchsia-600',
        descriptionBn: 'আনলিমিটেড AI প্রশ্ন, সব IELTS ও Spoken কোর্স এবং সব বই আনলক।',
    },
    reading_pronunciation: {
        id: 'reading_pronunciation',
        title: 'English Reading & Pronunciation Live Course',
        titleBn: 'English Reading & Pronunciation লাইভ ব্যাচ',
        price: 1500,
        originalPrice: 3000,
        billingLabel: 'Full Course',
        href: '/starter',
        gradient: 'from-emerald-600 to-indigo-700',
        descriptionBn: 'Phonics, Phonetics, ৪৪ IPA ও Standard Reading লাইভ কোর্স + পোর্টাল অ্যাক্সেস।',
    },
    kids_english: {
        id: 'kids_english',
        title: 'Kids English Course (Phonics, Reading & Spoken)',
        titleBn: 'Kids English Course (শিশুদের সম্পূর্ণ ইংরেজি কোর্স)',
        price: 5000,
        originalPrice: 8000,
        billingLabel: 'Full Course',
        href: '/courses/kids-english',
        gradient: 'from-red-600 via-rose-500 to-amber-500',
        descriptionBn: 'শিশুদের জন্য Phonics ৪-বই, রিডিং, মজার স্পোকেন, অডিও গেমস ও Basic Grammar সম্পূর্ণ কোর্স।',
    },
    ipa_phonetics: {
        id: 'ipa_phonetics',
        title: 'IPA 44 Sounds & Phonetics Master',
        titleBn: 'IPA ৪৪ Sounds ও British Phonetics মাস্টার (৭৮ পাতা + 3D Audio)',
        price: 199,
        originalPrice: 550,
        billingLabel: 'Lifetime',
        href: '/dashboard/ipa-phonetics',
        gradient: 'from-red-600 to-rose-700',
        descriptionBn: '৪৪ ব্রিটিশ IPA ধ্বনি, ৩-ধাপের 3D মুখ-জিহ্বা চিত্র, ৮৮০ শব্দ, Stress ও ৭৮ পৃষ্ঠার বই।',
    },
    american_pronunciation: {
        id: 'american_pronunciation',
        title: 'American Pronunciation Practice Mastery',
        titleBn: 'American Pronunciation প্র্যাকটিস মাস্টার (১১০ মডিউল + ৩৭৪ লেসন + Audio/Video)',
        price: 299,
        originalPrice: 1200,
        billingLabel: 'Lifetime',
        href: '/dashboard/american-pronunciation',
        gradient: 'from-blue-700 via-indigo-700 to-rose-600',
        descriptionBn: '১১০টি আমেরিকান উচ্চারণ মডিউল, ৩৭৪ PDF লেসন, ৩৬৫ অডিও, ৭১ মাউথ-ভিডিও ও AI Voice Shadowing।',
    },
};

/**
 * Resolves which digital product IDs a user can access from their active plans/entitlements.
 */
export function expandProductAccess(ownedIds: Iterable<string>): Set<ProductId> {
    const out = new Set<ProductId>();
    for (const raw of ownedIds) {
        const id = raw as ProductId;
        if (id in PRODUCT_CATALOG) out.add(id);
        if (id === 'starter_combo') {
            out.add('phonics');
            out.add('ipa_phonetics');
            out.add('how_to_read');
        }
        if (id === 'accent_reading_bundle') {
            out.add('starter_combo');
            out.add('phonics');
            out.add('ipa_phonetics');
            out.add('how_to_read');
            out.add('american_pronunciation');
            out.add('oxford_3000');
        }
        if (id === 'spoken' || id === 'spoken_3m') {
            out.add('spoken');
            out.add('grammar_pro');
            out.add('oxford_3000');
        }
        if (id === 'ielts_spoken' || id === 'ielts_spoken_3m' || id === 'unlimited_chat') {
            out.add('ielts_spoken');
            out.add('starter_combo');
            out.add('spoken');
            out.add('grammar_pro');
            out.add('phonics');
            out.add('how_to_read');
            out.add('oxford_3000');
            out.add('ipa_phonetics');
            if (id === 'unlimited_chat') {
                out.add('accent_reading_bundle');
                out.add('american_pronunciation');
            }
        }
        if (id === 'reading_pronunciation' || id === 'kids_english') {
            out.add('starter_combo');
            out.add('phonics');
            out.add('how_to_read');
            out.add('ipa_phonetics');
        }
    }
    return out;
}

/**
 * Infers which free digital pack accompanies a printed book by slug or title.
 */
export function inferBookDigitalPack(slugOrTitle?: string | null): ProductId | null {
    const s = (slugOrTitle || '').toLowerCase();
    if (!s) return null;
    if (s.includes('phonics')) return 'phonics';
    if (s.includes('american') || s.includes('accent')) return 'american_pronunciation';
    if (s.includes('ipa') || s.includes('phonetics')) return 'ipa_phonetics';
    if (s.includes('how-to-read') || s.includes('how to read') || s.includes('reading & pronunciation')) return 'how_to_read';
    if (s.includes('3000') || s.includes('oxford') || s.includes('শব্দ')) return 'oxford_3000';
    return null;
}
