'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    CheckCircle2,
    Crown,
    Download,
    Layers,
    Search,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';

type ServiceCategory = 'all' | 'starter' | 'spoken_grammar' | 'ielts' | 'books' | 'courses';

export interface UnifiedServiceItem {
    id: string;
    category: Exclude<ServiceCategory, 'all'>;
    categoryLabel: string;
    title: string;
    priceLabel: string;
    originalPrice?: string;
    badge?: string;
    image?: string;
    bullets: string[];
    openHref: string;
    openLabel: string;
    buyHref?: string;
    buyLabel?: string;
    highlight?: boolean;
}

interface DynamicCourse {
    id: string;
    title: string;
    price: string;
    originalPrice?: string | null;
    image?: string;
    url?: string;
}

interface DynamicBook {
    id: string;
    title: string;
    slug: string;
    price: number;
    originalPrice?: number | null;
    imageUrl?: string | null;
    features?: string[];
}

const STATIC_SERVICES: UnifiedServiceItem[] = [
    // 1. STARTER & PRONUNCIATION
    {
        id: 'starter-combo',
        category: 'starter',
        categoryLabel: 'Starter · ৩-ইন-১ কম্বো',
        title: 'Starter ৩-ইন-১ কম্বো (Phonics + ৪৪ IPA + How to Read)',
        priceLabel: '৳৩৯৯ Lifetime',
        originalPrice: '৳৫৪৭',
        badge: '🔥 ৳১৪৮ সাশ্রয় · Best Start',
        image: '/images/reading-pronunciation-cover.jpg',
        bullets: [
            'Phonics ৪-বই ডিজিটাল প্যাক (২৭০ পাতা + ১,৩৫০+ Audio)',
            'IPA 44 Sounds 3D মুখ-জিহ্বা চিত্র + ৫ গেম + ৭৮ পাতার বই',
            'How to Read English ২৪ অধ্যায় + UK/US অডিও + ২০০ বাক্য',
        ],
        openHref: '/starter',
        openLabel: 'বিস্তারিত ও ফ্রি প্রিভিউ',
        buyHref: '/dashboard/payment?plan=starter_combo',
        buyLabel: '৳৩৯৯ আনলক',
        highlight: true,
    },
    {
        id: 'phonics-pack',
        category: 'starter',
        categoryLabel: 'Starter · Phonics',
        title: 'Phonics ৪-বই ডিজিটাল প্যাক (Level 1–4)',
        priceLabel: '৳১৯৯ Lifetime',
        originalPrice: '৳৯৯৯',
        badge: 'প্রতি বইয়ে ১০ পাতা ফ্রি',
        image: '/phonics-assets/illustrations/cover_l1.png',
        bullets: [
            '৪টি রঙিন বই (২৭০ পৃষ্ঠা) ও ১,৩৫০+ আসল ব্রিটিশ MP3 Audio',
            'Live /b/-/i/-/t/ Blending, Digraphs ও Elkonin বানান বক্স',
            'একবার পেমেন্টেই আজীবন আনলক (প্রিন্টেড বই ৳১,৭০০)',
        ],
        openHref: '/dashboard/spoken-english/phonics-books',
        openLabel: 'ফ্রি ১০ পাতা পড়ুন',
        buyHref: '/dashboard/payment?plan=phonics',
        buyLabel: '৳১৯৯ আনলক',
    },
    {
        id: 'ipa-phonetics',
        category: 'starter',
        categoryLabel: 'Starter · Phonetics',
        title: 'IPA 44 Sounds & British Phonetics Master',
        priceLabel: '৳১৯৯ Lifetime',
        originalPrice: '৳৫৫০',
        badge: '3D Studio + ৫টি গেম',
        image: '/ipa-master/assets/mouth_3d/anatomy_master.png',
        bullets: [
            '৪৪টি ব্রিটিশ IPA ধ্বনির ৩-ধাপের ৩D মুখ, ঠোঁট ও জিহ্বা চিত্র',
            '৮৮০+ শব্দ অডিও, IPA Classifier ও ৫টি ইন্টারেক্টিভ গেম',
            '৭৮ পৃষ্ঠার পূর্ণাঙ্গ অডিও-সহ ডিজিটাল গাইড বই',
        ],
        openHref: '/dashboard/ipa-phonetics',
        openLabel: 'ফ্রি 3D ডেমো',
        buyHref: '/dashboard/payment?plan=ipa_phonetics',
        buyLabel: '৳১৯৯ আনলক',
    },
    {
        id: 'how-to-read-digital',
        category: 'starter',
        categoryLabel: 'Starter · Reading',
        title: 'How to Read English (২৪ অধ্যায় ডিজিটাল প্যাক)',
        priceLabel: '৳১৪৯ Lifetime',
        originalPrice: '৳৪৫০',
        badge: 'UK & US Audio',
        image: '/images/how-to-read-cover.jpg',
        bullets: [
            '১২৫ পাতা ও ২৪ অধ্যায়: Silent E, Bossy R, Schwa ও Word Breaking',
            'প্রতিটি শব্দ ও ২০০ মাস্টার বাক্যে 🇬🇧 UK এবং 🇺🇸 US উচ্চারণ',
            'বাঙালিদের Top 50 ভুল উচ্চারণ ও সঠিক সমাধান',
        ],
        openHref: '/dashboard/books/how-to-read-english',
        openLabel: 'ফ্রি অধ্যায় পড়ুন',
        buyHref: '/dashboard/payment?plan=how_to_read',
        buyLabel: '৳১৪৯ আনলক',
    },
    {
        id: 'american-pron',
        category: 'starter',
        categoryLabel: 'Accent & Pronunciation',
        title: 'American Pronunciation Studio (১১০ মডিউল)',
        priceLabel: '৳২৯৯ Lifetime',
        originalPrice: '৳১,২০০',
        badge: '🇺🇸 ৩৬৫ MP3 + ৭১ ভিডিও',
        image: '/images/american-pronunciation-cover.jpg',
        bullets: [
            '১১০ মডিউল, ৩৭৪ PDF লেসন, ৩৬৫ অডিও ও ৭১ মাউথ-ভিডিও',
            'আসল অডিওর সাথে ওয়ার্ড-সিঙ্ক এবং Single Word Clip প্লেব্যাক',
            'TH, V/W, R/L, T-Flap ও AI ভয়েস শ্যাডোয়িং (৩ মডিউল ফ্রি)',
        ],
        openHref: '/dashboard/american-pronunciation',
        openLabel: 'ফ্রি ৩ মডিউল',
        buyHref: '/dashboard/payment?plan=american_pronunciation',
        buyLabel: '৳২৯৯ আনলক',
        highlight: true,
    },

    // 2. SPOKEN, GRAMMAR & VOCAB APPS
    {
        id: 'spoken-hub',
        category: 'spoken_grammar',
        categoryLabel: 'Spoken · A1 থেকে C1',
        title: 'Spoken English Pro Hub (১০০ ইউনিট + ৪৮ ল্যাব)',
        priceLabel: '৳১৯৯/মাস',
        originalPrice: '৳৩৯৯',
        badge: 'Grammar + Oxford 3000 ফ্রি!',
        image: '/images/bootcamp-cover.jpg',
        bullets: [
            'A1 থেকে C1 পর্যন্ত ১০০টি সম্পূর্ণ Spoken ইউনিট ও ১০,০০০+ ড্রিল',
            '১ শব্দে ৯/১২ Tense SVO স্টুডিও, Oxford সংলাপ ও ৫০ Roleplay',
            '৩-মাসের সেভার প্যাক ৳৪৯৯-এ (Grammar + Oxford 3000-সহ)',
        ],
        openHref: '/dashboard/spoken-english',
        openLabel: 'Spoken Hub খুলুন',
        buyHref: '/dashboard/payment?plan=spoken',
        buyLabel: '৳১৯৯ সাবস্ক্রাইব',
        highlight: true,
    },
    {
        id: 'grammar-hub',
        category: 'spoken_grammar',
        categoryLabel: 'Grammar Mastery',
        title: 'সম্পূর্ণ Grammar হাব (৮৫ লেকচার + ১৪৫ ইউনিট বই)',
        priceLabel: '৳১৯৯/মাস',
        originalPrice: '৳৪৯৯',
        badge: '১,১০০+ Quiz ও ১০০ নং পরীক্ষা',
        bullets: [
            '১০ কোর্সে ৮৫টি সম্পূর্ণ লেকচার + ২০০ Interactive টেস্ট',
            'সম্পূর্ণ English Grammar in Use (১৪৫ ইউনিট) ডিজিটাল বই',
            'Preposition ১০০ রঙিন A4 শিট, ৩D POS ও AI Grammar Checker',
        ],
        openHref: '/dashboard/grammar',
        openLabel: 'Grammar হাব দেখুন',
        buyHref: '/dashboard/payment?plan=spoken_3m',
        buyLabel: '৩-মাস ৳৪৯৯ প্যাক',
    },
    {
        id: 'oxford-3000-app',
        category: 'spoken_grammar',
        categoryLabel: 'Vocabulary & Android App',
        title: 'Oxford 3000™ Audio Word App (+ Android APK)',
        priceLabel: '৳১৪৯ Lifetime',
        originalPrice: '৳৪০০',
        badge: '📱 Android App ডাউনলোডযোগ্য',
        image: '/images/oxford-3000-cover.jpg',
        bullets: [
            '৩,০০০ প্রয়োজনীয় শব্দ, IPA, বাংলা অর্থ ও ২-লাইনের বাস্তব সংলাপ',
            '৫০০ Verb (V1–V5), Flashcard, দৈনিক Quiz ও মাইক্রোফোন টেস্ট',
            'Spaced Repetition স্মার্ট রিভিশন + ২০ শব্দ ফ্রি ডেমো',
        ],
        openHref: '/3000-words',
        openLabel: 'Word App খুলুন',
        buyHref: '/dashboard/payment?plan=oxford_3000',
        buyLabel: '৳১৪৯ আনলক',
    },
    {
        id: 'rich-dad-reader',
        category: 'spoken_grammar',
        categoryLabel: 'Interactive Book Reading',
        title: 'Rich Dad Poor Dad Interactive Reader Studio',
        priceLabel: 'সম্পূর্ণ ফ্রি',
        badge: '🎧 ১,৪০১+ স্টুডিও Audio',
        bullets: [
            '৪,৬০৯টি বাক্য — যেকোনো বাক্যে ক্লিক করলেই সহজ বাংলা ভাব ও অর্থ',
            'রঙিন Chunking (অংশ ভেঙে পড়া), Tense ও Vocabulary বিশ্লেষণ',
            'Slow (0.7x) ও Normal (1.0x) আসল অডিও + Pause/Resume',
        ],
        openHref: '/book-reading/rich-dad-poor-dad',
        openLabel: 'ফ্রি পড়া শুরু করুন',
    },
    {
        id: 'spoken-special-labs',
        category: 'spoken_grammar',
        categoryLabel: 'Spoken Practice Labs',
        title: 'Headway Dictation, Solo Speech ও ৫০০ Fluency বাক্য',
        priceLabel: 'Spoken প্যাক-সহ',
        badge: '৪৮+ বিশেষ ল্যাব',
        bullets: [
            'Headway ব্রিটিশ সংলাপ Audio Dictation ও শ্যাডোয়িং মোড',
            '১-মিনিট Solo Speech Jam ও ২৪টি বাক্য গঠনের সূত্র (Patterns)',
            'বাঙালিদের ২৫+ কমন ভুল, Causative Verbs ও Spoken Passive',
        ],
        openHref: '/dashboard/spoken-english/academy-labs',
        openLabel: 'সব ৪৮+ Lab দেখুন',
        buyHref: '/dashboard/spoken-english/headway',
        buyLabel: 'Headway Audio →',
    },

    // 3. IELTS AI & EXAM APPS
    {
        id: 'ielts-workspace',
        category: 'ielts',
        categoryLabel: 'IELTS · Band 7.5+ AI',
        title: 'IELTS AI Workspace (Cambridge Books 9–20)',
        priceLabel: '৳৪৯৯/মাস',
        originalPrice: '৳৯৯৯',
        badge: '৪৮ টেস্ট + ১০ Full Mock',
        image: '/images/mentorship-cover.jpg',
        bullets: [
            'Cambridge Books 9–20 Official Listening Audio & Reading Tests',
            '১০টি রিয়েল-টাইম Full Mock Tests + Band Score Predictor',
            'সাথে Spoken Pro + Grammar + Starter ৩-ইন-১ সম্পূর্ণ আনলক!',
        ],
        openHref: '/dashboard',
        openLabel: 'IELTS Hub খুলুন',
        buyHref: '/dashboard/payment?plan=ielts_spoken',
        buyLabel: '৳৪৯৯/মাস আনলক',
        highlight: true,
    },
    {
        id: 'ielts-ai-writing-speaking',
        category: 'ielts',
        categoryLabel: 'AI Evaluators & Tutor',
        title: 'AI Writing & Speaking Evaluator + AI Voice Coach',
        priceLabel: 'IELTS প্যাক-সহ',
        badge: '🤖 রিয়েল-টাইম ব্যান্ড স্কোরিং',
        bullets: [
            'Writing Task 1 (ছবিসহ) ও Task 2 দিলে বাংলায় ভুল ধরিয়ে ব্যান্ড স্কোর',
            'Speaking Part 1–3 ভয়েস রেকর্ড + ট্রান্সক্রিপ্ট + Band 8 মডেল উত্তর',
            'AI Tutor (২৪/৭ প্রশ্নোত্তর) ও Paraphrase চেকার (ফ্রি ট্রায়াল চালু)',
        ],
        openHref: '/dashboard/writing',
        openLabel: 'AI Writing দেখুন',
        buyHref: '/dashboard/speaking',
        buyLabel: 'AI Speaking →',
    },
    {
        id: 'level-test-roadmap',
        category: 'ielts',
        categoryLabel: 'ফ্রি অ্যাসেসমেন্ট ও রোডম্যাপ',
        title: 'ফ্রি English Level Test ও ৩০-দিনের Study Roadmap',
        priceLabel: 'সম্পূর্ণ ফ্রি',
        badge: '✨ স্মার্ট ডায়াগনস্টিক',
        bullets: [
            'Grammar, Phonics, Reading ও Listening যাচাই করে তাৎক্ষণিক রেজাল্ট',
            'আপনার স্কোর অনুযায়ী পার্সোনালাইজড ট্র্যাক ও ৩০ দিনের রুটিন',
            'কোর্স শেষে ভেরিফায়েড ডিজিটাল ও হার্ডকপি সার্টিফিকেট সুবিধা',
        ],
        openHref: '/level-test',
        openLabel: 'ফ্রি Level Test দিন',
        buyHref: '/study-plan',
        buyLabel: '৩০-দিনের Roadmap →',
    },

    // 5. COMBOS & BUNDLES
    {
        id: 'accent-reading-mega',
        category: 'courses',
        categoryLabel: '🔥 মেগা বান্ডিল (Lifetime)',
        title: 'Complete Reading + Accent + ৩০০০ শব্দ মেগা প্যাক',
        priceLabel: '৳৫৯৯ Lifetime',
        originalPrice: '৳৯৯৫',
        badge: '৳৩৯৬ সাশ্রয় · ৫টি ডিজিটাল প্যাক',
        bullets: [
            'Phonics ৪ বই + IPA 44 Sounds 3D + How to Read English (২৪ অধ্যায়)',
            'American Pronunciation (১১০ মডিউল) + Oxford 3000™ Audio App',
            'একবার ৳৫৯৯ পেমেন্টে ইংরেজি রিডিং ও উচ্চারণের সম্পূর্ণ সমাধান আজীবন!',
        ],
        openHref: '/dashboard/payment?plan=accent_reading_bundle',
        openLabel: 'মেগা প্যাক আনলক করুন',
        highlight: true,
    },
    {
        id: 'ielts-vip',
        category: 'courses',
        categoryLabel: '👑 VIP All-Access',
        title: 'IELTS + Spoken VIP · সব কোর্স ও High AI কোটা',
        priceLabel: '৳৭৯৯/মাস',
        originalPrice: '৳১,৪৯৯',
        badge: 'দিনে ১০০ AI কল + সব বই',
        bullets: [
            'সাইটের সব কোর্স, বই, Spoken, Grammar, Starter ও American Accent',
            'দিনে ১০০টি AI Tutor / Writing / Speaking মূল্যায়ন কোটা',
            '৩-মাস সেভার IELTS + Spoken প্যাক মাত্র ৳১,১৯৯ (৳২৯৮ সাশ্রয়)',
        ],
        openHref: '/dashboard/payment?plan=unlimited_chat',
        buyLabel: '৳৭৯৯ VIP আনলক',
        openLabel: 'প্যাকেজ বিস্তারিত →',
    },
];

const CATEGORY_TABS: Array<{ id: ServiceCategory; label: string }> = [
    { id: 'all', label: '🌟 সবকিছু (এক নজরে)' },
    { id: 'starter', label: '🔤 Starter ও উচ্চারণ' },
    { id: 'spoken_grammar', label: '🗣️ Spoken ও Grammar' },
    { id: 'ielts', label: '🎓 IELTS AI ও পরীক্ষা' },
    { id: 'books', label: '📚 প্রিন্টেড ও ডিজিটাল বই' },
    { id: 'courses', label: '🔥 লাইভ কোর্স ও কম্বো' },
];

export default function ServicesShowcaseClient({
    dynamicCourses,
    dynamicBooks,
}: {
    dynamicCourses: DynamicCourse[];
    dynamicBooks: DynamicBook[];
}) {
    const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const allItems = useMemo<UnifiedServiceItem[]>(() => {
        const bookItems: UnifiedServiceItem[] = [
            {
                id: 'book-how-to-read',
                category: 'books',
                categoryLabel: 'প্রিন্টেড বই + ফ্রি ডিজিটাল',
                title: 'How to Read English (১২৫ পাতার প্রিন্টেড বই)',
                priceLabel: '৳৪৫০ (সারা দেশে ডেলিভারি)',
                badge: '🎁 ৳১৪৯ ডিজিটাল প্যাক ফ্রি!',
                image: '/images/how-to-read-cover.jpg',
                bullets: [
                    '২৪ অধ্যায়ে ইংরেজি পড়ার নিয়ম, ৪৪ IPA ও বাংলায় সহজ ব্যাখ্যা',
                    'বই অর্ডার করলেই ওয়েবসাইটের Interactive Audio প্যাক সম্পূর্ণ ফ্রি',
                    'একদম নতুন ও ছাত্রছাত্রীদের জন্য হাতে রেখে পড়ার সেরা বই',
                ],
                openHref: '/books/how-to-read-english',
                openLabel: 'বিস্তারিত ও অর্ডার',
                buyHref: '/books/how-to-read-english#checkout',
                buyLabel: '৳৪৫০ অর্ডার করুন',
            },
            {
                id: 'book-phonics-4',
                category: 'books',
                categoryLabel: '৪-বই রঙিন কম্বো',
                title: 'Phonics ৪-বই রঙিন প্রিন্টেড কম্বো (২৭০ পাতা)',
                priceLabel: '৳১,৭০০ (৪টি বই)',
                badge: '🎁 ১,৩৫০+ Audio প্যাক ফ্রি!',
                image: '/phonics-assets/illustrations/cover_l1.png',
                bullets: [
                    'Level 1 থেকে Level 4 সম্পূর্ণ রঙিন অফসেট প্রিন্টেড ৪টি বই',
                    'কিনলেই ৳১৯৯ মূল্যের অনলাইন Audio ও Blending পোর্টাল ফ্রি',
                    'সারা বাংলাদেশে হোম ডেলিভারি সুবিধা',
                ],
                openHref: '/books/phonics-4-books',
                openLabel: 'বইয়ের পাতা দেখুন',
                buyHref: '/books/phonics-4-books#checkout',
                buyLabel: '৳১,৭০০ অর্ডার',
            },
            {
                id: 'book-ipa-44',
                category: 'books',
                categoryLabel: 'IPA ও Phonetics বই',
                title: 'IPA 44 Sounds & British Phonetics Book (৭৮ পাতা)',
                priceLabel: '৳৫৫০',
                badge: '🎁 ফ্রি 3D IPA Online Course!',
                image: '/ipa-master/assets/mouth_3d/anatomy_master.png',
                bullets: [
                    '৪৪ ব্রিটিশ IPA ধ্বনি, ৩-ধাপের মুখ-জিহ্বা চিত্র ও ৮৮০ শব্দ',
                    'প্রিন্টেড বই নিলেই ৳১৯৯ মূল্যের অনলাইন 3D IPA স্টুডিও ফ্রি',
                    'Stress, Intonation ও উচ্চারণের বৈজ্ঞানিক নিয়ম বাংলায়',
                ],
                openHref: '/books/ipa-phonetics-master',
                openLabel: 'বিস্তারিত ও ডেমো',
                buyHref: '/books/ipa-phonetics-master#checkout',
                buyLabel: '৳৫৫০ অর্ডার',
            },
            {
                id: 'book-3000-words',
                category: 'books',
                categoryLabel: 'ভোকাবুলারি প্রিন্টেড বই',
                title: 'শিখতেই হবে ৩০০০+ শব্দ (Oxford Book + App)',
                priceLabel: '৳৪০০',
                badge: '📱 App অ্যাক্সেস কোডসহ',
                image: '/book-cover.png',
                bullets: [
                    'Oxford 3000+ শব্দ, বাংলা অর্থ, উচ্চারণ ও বাস্তব উদাহরণ',
                    'সাথে ৫০০ গুরুত্বপূর্ণ Verb ও Parts of Speech চার্ট',
                    'বইয়ের সাথে Android App ও ওয়েব অডিও প্যাক অ্যাক্টিভেশন কোড',
                ],
                openHref: '/books/3000-words',
                openLabel: 'বই ও অ্যাপ দেখুন',
                buyHref: '/books',
                buyLabel: 'বই অর্ডার →',
            },
                    ...dynamicBooks
                .filter(
                    (b) =>
                        !['how-to-read-english', 'phonics-4-books', '3000-words', 'ipa-phonetics-master'].includes(
                            (b.slug || '').toLowerCase()
                        )
                )
                .map((b) => ({
                    id: `db-book-${b.id}`,
                    category: 'books' as const,
                    categoryLabel: 'প্রিন্টেড বই',
                    title: b.title,
                    priceLabel: `৳${b.price}`,
                    originalPrice: b.originalPrice ? `৳${b.originalPrice}` : undefined,
                    image: b.imageUrl || '/images/how-to-read-cover.jpg',
                    bullets:
                        Array.isArray(b.features) && b.features.length > 0
                            ? b.features.slice(0, 3)
                            : [
                                  'সারা বাংলাদেশে কুরিয়ার হোম ডেলিভারি',
                                  'ছাত্রছাত্রীদের জন্য সহজ বাংলা ব্যাখ্যাসহ সাজানো',
                              ],
                    openHref: `/books/${b.slug || b.id}`,
                    openLabel: 'বই দেখুন ও অর্ডার করুন',
                })),
        ];

        const liveCourses: UnifiedServiceItem[] = [
            {
                id: 'course-reading-live',
                category: 'courses',
                categoryLabel: '🔥 লাইভ ব্যাচ · ২১ জানুয়ারি',
                title: 'English Reading & Pronunciation Full Course',
                priceLabel: '৳১,৫০০ (৫০% ছাড়)',
                originalPrice: '৳৩,০০০',
                badge: 'লাইভ ক্লাস + সব ডিজিটাল প্যাক ফ্রি',
                image: '/images/reading-pronunciation-cover.jpg',
                bullets: [
                    'Phonics, Phonetics, Pronunciation, ৪৪ IPA ও Standard Reading',
                    'যারা ইংরেজি রিডিং পড়তে বা শুদ্ধ উচ্চারণ করতে পারেন না তাদের জন্য',
                    'ভর্তি হলেই Phonics + IPA 44 + How to Read অনলাইন অ্যাক্সেস ফ্রি!',
                ],
                openHref: '/courses/reading-pronunciation',
                openLabel: 'বিস্তারিত ও ভর্তি',
                highlight: true,
            },
            ...dynamicCourses.map((c) => ({
                id: `dyn-course-${c.id}`,
                category: 'courses' as const,
                categoryLabel: 'প্রিমিয়াম কোর্স',
                title: c.title,
                priceLabel: `৳${c.price}`,
                originalPrice: c.originalPrice ? `৳${c.originalPrice}` : undefined,
                image: c.image,
                bullets: [
                    'ধাপে ধাপে গাইডেড কারিকুলাম ও অনুশীলন শিট',
                    'সরাসরি ভর্তি, প্রগ্রেস ট্র্যাকিং ও সাপোর্ট',
                ],
                openHref: c.url || '/courses',
                openLabel: 'কোর্স দেখুন ও ভর্তি হন',
            })),
        ];

        return [...STATIC_SERVICES, ...liveCourses, ...bookItems];
    }, [dynamicCourses, dynamicBooks]);

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return allItems.filter((item) => {
            if (activeCategory !== 'all' && item.category !== activeCategory) return false;
            if (!q) return true;
            return (
                item.title.toLowerCase().includes(q) ||
                item.categoryLabel.toLowerCase().includes(q) ||
                item.bullets.some((b) => b.toLowerCase().includes(q))
            );
        });
    }, [allItems, activeCategory, searchQuery]);

    return (
        <main className="flex-1">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#1f0811] to-red-950 text-white py-10 sm:py-14 px-4 sm:px-6 border-b border-red-900/40">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/25 rounded-full blur-[120px] pointer-events-none" />
                <div className="mx-auto max-w-6xl relative z-10 space-y-6">
                    <div className="text-center max-w-3xl mx-auto space-y-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/40 bg-red-600/25 px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-red-100">
                            <Crown size={13} className="text-amber-300" />
                            Our Services · সম্পূর্ণ LearnCare প্ল্যাটফর্ম এক পাতায়
                        </span>
                        <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black leading-tight">
                            সব কোর্স, বই, ল্যাব ও AI অ্যাপ —{' '}
                            <span className="text-amber-300">এক নজরে সম্পূর্ণ গাইড</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            শূন্য থেকে ইংরেজি পড়া ও উচ্চারণ, Spoken Fluency, Grammar, Oxford 3000, বই রিডিং ও IELTS Band 7.5+ — এই পেজে সাইটের সব সার্ভিস, ভেতরে কী পাবেন এবং মূল্য সব পরিষ্কার দেওয়া আছে।
                        </p>
                    </div>

                    {/* Quick Jump Actions */}
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <Link
                            href="/level-test"
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white px-4 py-2.5 text-xs font-black shadow-lg transition"
                        >
                            <Sparkles size={14} /> ফ্রি Level Test দিয়ে পথ জানুন
                        </Link>
                        <Link
                            href="/dashboard/payment"
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 text-xs font-black shadow-lg transition"
                        >
                            <Layers size={14} /> সব প্যাকেজ ও পেমেন্ট (৳১৪৯+)
                        </Link>
                        <a
                            href="/downloads/LearnCare-Oxford-3000.apk"
                            download="LearnCare-Oxford-3000.apk"
                            className="inline-flex items-center gap-1.5 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 text-xs font-black transition"
                        >
                            <Download size={14} /> Android App (.apk)
                        </a>
                    </div>

                    {/* 4-Step Guided Finder ("আপনি কোনটি নেবেন?") */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                        {[
                            {
                                step: 'ধাপ ১ · একদম নতুন?',
                                title: 'Starter ৩-প্যাকেজ',
                                desc: 'অক্ষর, ধ্বনি, ৪৪ IPA ও পড়ার নিয়ম শিখুন',
                                cat: 'starter' as ServiceCategory,
                            },
                            {
                                step: 'ধাপ ২ · কথা বলতে চান?',
                                title: 'Spoken ও Grammar',
                                desc: '১০০ ইউনিট, Tense ও ৩০০০ শব্দ অ্যাপ',
                                cat: 'spoken_grammar' as ServiceCategory,
                            },
                            {
                                step: 'ধাপ ৩ · বই পড়ে শেখা?',
                                title: 'বই সম্ভার ও রিডার',
                                desc: 'প্রিন্টেড বই + ফ্রি অডিও ডিজিটাল প্যাক',
                                cat: 'books' as ServiceCategory,
                            },
                            {
                                step: 'ধাপ ৪ · IELTS টার্গেট?',
                                title: 'Cambridge ও AI কোচ',
                                desc: 'Mock Tests, AI Writing & Speaking',
                                cat: 'ielts' as ServiceCategory,
                            },
                        ].map((g) => (
                            <button
                                key={g.step}
                                type="button"
                                onClick={() => setActiveCategory(g.cat)}
                                className={`text-left rounded-2xl border p-3.5 transition cursor-pointer ${
                                    activeCategory === g.cat
                                        ? 'border-amber-400 bg-red-600/35 ring-1 ring-amber-300'
                                        : 'border-white/15 bg-white/5 hover:bg-white/10'
                                }`}
                            >
                                <span className="text-[10px] font-black uppercase text-amber-300">{g.step}</span>
                                <p className="text-sm font-black text-white mt-0.5">{g.title}</p>
                                <p className="text-[11px] text-slate-300 mt-0.5">{g.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Filter Bar & Search */}
            <section className="sticky top-14 sm:top-16 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-red-200/70 px-4 sm:px-6 py-3">
                <div className="mx-auto max-w-6xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {CATEGORY_TABS.map((tab) => {
                            const active = activeCategory === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveCategory(tab.id)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                                        active
                                            ? 'bg-red-600 text-white shadow-sm'
                                            : 'bg-white border border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-700'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative w-full lg:w-64 shrink-0">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="কোর্স, বই বা টপিক খুঁজুন..."
                            className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-red-500"
                        />
                    </div>
                </div>
            </section>

            {/* Unified Cards Grid */}
            <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
                <div className="flex items-center justify-between">
                    <p className="text-xs sm:text-sm font-black text-slate-700">
                        দেখানো হচ্ছে: <span className="text-red-600">{filteredItems.length}টি</span> সার্ভিস / কোর্স / বই
                    </p>
                    {activeCategory !== 'all' && (
                        <button
                            type="button"
                            onClick={() => {
                                setActiveCategory('all');
                                setSearchQuery('');
                            }}
                            className="text-xs font-black text-red-600 hover:underline cursor-pointer"
                        >
                            সব দেখুন ↺
                        </button>
                    )}
                </div>

                {filteredItems.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-3">
                        <p className="text-base font-black text-slate-800">কোনো মিল পাওয়া যায়নি</p>
                        <button
                            type="button"
                            onClick={() => {
                                setActiveCategory('all');
                                setSearchQuery('');
                            }}
                            className="rounded-xl bg-red-600 text-white px-4 py-2 text-xs font-black cursor-pointer"
                        >
                            সব সার্ভিস দেখান
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredItems.map((item) => (
                            <article
                                key={item.id}
                                className={`rounded-3xl border-2 bg-white shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col justify-between ${
                                    item.highlight
                                        ? 'border-red-400 ring-1 ring-red-200'
                                        : 'border-slate-200 hover:border-red-400'
                                }`}
                            >
                                <div>
                                    {item.image && (
                                        <div className="relative aspect-video w-full bg-slate-950 overflow-hidden border-b border-slate-100">
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="w-full h-full object-cover"
                                            />
                                            {item.badge && (
                                                <span className="absolute top-2.5 left-2.5 rounded-full bg-red-600 text-white px-2.5 py-0.5 text-[10px] font-black shadow">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <div className="p-5 space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="rounded-full bg-red-50 border border-red-200 text-red-700 px-2.5 py-0.5 text-[10px] font-black uppercase">
                                                {item.categoryLabel}
                                            </span>
                                            {!item.image && item.badge && (
                                                <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-[10px] font-black">
                                                    {item.badge}
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="text-base sm:text-lg font-black text-slate-950 leading-snug border-l-4 border-red-600 pl-3 bg-gradient-to-r from-red-50/70 to-transparent py-1 rounded-r-lg">
                                            {item.title}
                                        </h2>

                                        <ul className="space-y-1.5 pt-1">
                                            {item.bullets.map((b, i) => (
                                                <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                                                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                                                    <span>{b}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-lg sm:text-xl font-black text-red-600">
                                            {item.priceLabel}
                                        </span>
                                        {item.originalPrice && (
                                            <span className="text-xs font-bold text-slate-400 line-through">
                                                {item.originalPrice}
                                            </span>
                                        )}
                                    </div>

                                    <div className={item.buyHref ? 'grid grid-cols-2 gap-2' : ''}>
                                        <Link
                                            href={item.openHref}
                                            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2.5 px-3 text-xs font-black transition ${
                                                item.buyHref
                                                    ? 'border border-slate-300 bg-[#FAF9F6] hover:bg-slate-100 text-slate-800'
                                                    : 'w-full bg-red-600 hover:bg-red-700 text-white shadow-sm'
                                            }`}
                                        >
                                            <span>{item.openLabel}</span>
                                        </Link>

                                        {item.buyHref && item.buyLabel && (
                                            <Link
                                                href={item.buyHref}
                                                className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-600 hover:bg-red-700 text-white py-2.5 px-3 text-xs font-black shadow-sm transition"
                                            >
                                                <span>{item.buyLabel}</span>
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* Bottom Platform Guarantee Strip */}
            <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-12">
                <div className="rounded-3xl border-2 border-red-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xs">
                    <div className="space-y-2 max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-0.5 text-[10px] font-black uppercase">
                            <ShieldCheck size={12} /> Verified LearnCare Advantage
                        </span>
                        <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                            পেমেন্ট করা মাত্র অটো আনলক — কোনো ঝামেলা ছাড়াই শেখা শুরু করুন
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            প্রতিটি প্যাকের সাথে পাচ্ছেন ২৪/৭ অনলাইন পোর্টাল, EPS (bKash/Nagad/Card) ইনস্ট্যান্ট অ্যাক্টিভেশন এবং সরাসরি WhatsApp (০১৭১৪৭৪০৪৩০) সাপোর্ট।
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 shrink-0">
                        <Link
                            href="/dashboard/account"
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 text-xs font-black transition"
                        >
                            আমার অ্যাকাউন্ট <ArrowRight size={14} />
                        </Link>
                        <Link
                            href="/dashboard/payment"
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white px-5 py-3 text-xs font-black shadow-md transition"
                        >
                            প্যাকেজ কিনুন <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
