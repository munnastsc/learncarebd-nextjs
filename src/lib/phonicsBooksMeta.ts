export type PhonicsBookId = 'level1' | 'level2' | 'level3' | 'level4';

export interface PhonicsBookMeta {
    id: PhonicsBookId;
    badge: string;
    levelLabel: string;
    title: string;
    titleBn: string;
    subtitleBn: string;
    totalPages: number;
    freePages: number;
    highlights: string[];
    accentGradient: string;
    coverImg?: string;
}

export const PHONICS_FREE_PAGES_LIMIT = 10;
export const PHONICS_REGULAR_PRICE = 999;
export const PHONICS_OFFER_PRICE = 199;

export const PHONICS_BOOKS: PhonicsBookMeta[] = [
    {
        id: 'level1',
        badge: 'Book 1 · Foundation',
        levelLabel: 'Level 1',
        title: 'Phonics Level 1 — Foundation',
        titleBn: 'শূন্য থেকে ৪২টি ধ্বনি, Short Vowels ও Blending',
        subtitleBn: '৪২টি খাঁটি ব্রিটিশ ধ্বনি, ২৩টি Short Vowel ফ্যামিলি, ৬০টি Tricky Words ও Tracing',
        totalPages: 53,
        freePages: PHONICS_FREE_PAGES_LIMIT,
        highlights: ['42 British Sounds', 'Live /b/-/i/-/t/ Blending', '23 Vowel Families', '60 Tricky Words'],
        accentGradient: 'from-rose-600 to-orange-500',
        coverImg: '/phonics-assets/illustrations/cover_l1.png',
    },
    {
        id: 'level2',
        badge: 'Book 2 · Blends & Digraphs',
        levelLabel: 'Level 2',
        title: 'Phonics Level 2 — Advanced Blending',
        titleBn: 'L/R/S Blends, Digraphs, Magic-E ও দীর্ঘ ধ্বনি',
        subtitleBn: 'Consonant Blends (bl, cr, st), Vowel Teams (ai, ee, oa), গল্প ও উচ্চারণ Audio',
        totalPages: 85,
        freePages: PHONICS_FREE_PAGES_LIMIT,
        highlights: ['L/R/S Consonant Blends', 'Digraphs & Diphthongs', 'Magic-E Rules', 'Reading Stories'],
        accentGradient: 'from-indigo-600 to-blue-600',
        coverImg: '/phonics-assets/illustrations/cover_l2.png',
    },
    {
        id: 'level3',
        badge: 'Book 3 · Segmenting & Spelling',
        levelLabel: 'Level 3',
        title: 'Phonics Level 3 — Segmenting & Spelling',
        titleBn: 'শব্দ ভেঙে বানান শেখা (Elkonin Boxes & Ear Training)',
        subtitleBn: 'শব্দ শুনে প্রথম/মাঝের/শেষ ধ্বনি ধরা, বানানের সব নিয়ম ও Interactive Check Spelling Quiz',
        totalPages: 66,
        freePages: PHONICS_FREE_PAGES_LIMIT,
        highlights: ['Elkonin Sound Boxes', 'Listening Ear Trainer', 'Spelling Rules', '60+ Interactive Drills'],
        accentGradient: 'from-amber-600 to-orange-600',
    },
    {
        id: 'level4',
        badge: 'Book 4 · Vocab & Easy Grammar',
        levelLabel: 'Level 4',
        title: 'Phonics Level 4 — Visual Vocabulary & Grammar',
        titleBn: 'দৈনন্দিন Visual Vocabulary ও ধাপে ধাপে Easy Grammar',
        subtitleBn: 'পরিবার, শরীর, খাবার, প্রকৃতি ও রোজকার কথায় Grammar ব্যবহারের ছবিসহ ৬৬ পৃষ্ঠার বই',
        totalPages: 66,
        freePages: PHONICS_FREE_PAGES_LIMIT,
        highlights: ['Visual Topic Vocab', '141 Audio Vocab Cards', 'Step-by-Step Grammar', 'Sentence Reading'],
        accentGradient: 'from-emerald-600 to-teal-600',
    },
];

export function isValidPhonicsBookId(id: string): id is PhonicsBookId {
    return id === 'level1' || id === 'level2' || id === 'level3' || id === 'level4';
}

export function isPhonicsPageAccessible(pageNumber: number, hasUnlockedSubscription: boolean): boolean {
    if (hasUnlockedSubscription) return true;
    return pageNumber >= 1 && pageNumber <= PHONICS_FREE_PAGES_LIMIT;
}

export function getSubscriptionDurationDays(plan: string | null | undefined): number {
    if (
        plan === 'starter_combo' ||
        plan === 'accent_reading_bundle' ||
        plan === 'phonics' ||
        plan === 'how_to_read' ||
        plan === 'oxford_3000' ||
        plan === 'reading_pronunciation' ||
        plan === 'kids_english' ||
        plan === 'ipa_phonetics' ||
        plan === 'american_pronunciation'
    ) {
        return 3650; // 10 years (One-Time Lifetime access)
    }
    if (plan === 'spoken_3m' || plan === 'ielts_spoken_3m') {
        return 90;
    }
    return 30;
}
