'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    CheckCircle2,
    Crown,
    Layers,
    Search,
    ShieldCheck,
} from 'lucide-react';

type ServiceCategory = 'all' | 'courses' | 'digital' | 'books';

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

const PAID_LIVE_COURSES: UnifiedServiceItem[] = [
    {
        id: 'kids-english',
        category: 'courses',
        categoryLabel: 'নতুন · শিশুদের স্পেশাল কোর্স',
        title: 'Kids English Course (Phonics, Reading & Spoken)',
        priceLabel: '৳৫,০০০',
        originalPrice: '৳৮,০০০',
        badge: '🎨 ৫–১৩ বছর · নতুন কোর্স',
        image: '/images/kids-english-cover.jpg',
        bullets: [
            'A–Z ধ্বনি, ৪২টি Phonics ও শব্দ ভেঙে নিজে রিডিং পড়া',
            'দৈনন্দিন Kids Spoken, Basic Grammar ও মজার Quiz গেম',
            'ভর্তিতেই ৳১৯৯ মূল্যের Phonics ৪-বই ডিজিটাল প্যাক সম্পূর্ণ ফ্রি!',
        ],
        openHref: '/courses/kids-english',
        openLabel: 'কোর্স বিস্তারিত',
        buyHref: '/courses/kids-english#enroll-kids',
        buyLabel: '৳৫,০০০ ভর্তি',
        highlight: true,
    },
    {
        id: 'one-on-one-mentorship',
        category: 'courses',
        categoryLabel: '১-টু-১ পার্সোনাল মেন্টরশিপ',
        title: 'One-on-One English Mentorship Program',
        priceLabel: '৳৫০,০০০',
        badge: '👑 ডেডিকেটেড মেন্টর',
        image: '/images/mentorship-cover.jpg',
        bullets: [
            'ব্যক্তিগত কেয়ার ও সরাসরি ১-টু-১ Speaking, Reading ও Writing ক্লাস',
            'আপনার দুর্বলতা অনুযায়ী কাস্টম স্টাডি প্ল্যান ও লাইভ ফিডব্যাক',
            'IELTS / প্রফেশনাল ইংলিশের সম্পূর্ণ হাতে-কলমে প্রস্তুতি',
        ],
        openHref: '/courses/mentorship',
        openLabel: 'বিস্তারিত দেখুন',
        buyHref: '/courses/mentorship',
        buyLabel: 'আবেদন ও ভর্তি →',
        highlight: true,
    },
    {
        id: 'spoken-english-bootcamp',
        category: 'courses',
        categoryLabel: '৯০-দিনের স্পোকেন ও উচ্চারণ',
        title: 'Spoken English & Pronunciation Bootcamp (90 Days)',
        priceLabel: '৳১০,০০০',
        originalPrice: '৳১৫,০০০',
        badge: '🗣️ ৯০ দিনের লাইভ চ্যালেঞ্জ',
        image: '/images/bootcamp-cover.jpg',
        bullets: [
            '৯০ দিনের চ্যালেঞ্জে স্ট্যান্ডার্ড ব্রিটিশ উচ্চারণ ও স্মার্ট স্পোকেন ইংলিশ',
            'দৈনন্দিন কথোপকথন, Tense SVO, Roleplay ও পাবলিক স্পিকিং ড্রিল',
            'ডিজিটাল Spoken Pro ও উচ্চারণ ল্যাব অ্যাক্সেস অন্তর্ভুক্ত',
        ],
        openHref: '/courses/bootcamp',
        openLabel: 'বিস্তারিত দেখুন',
        buyHref: '/courses/bootcamp',
        buyLabel: '৳১০,০০০ ভর্তি →',
    },
    {
        id: 'reading-pronunciation-live',
        category: 'courses',
        categoryLabel: 'লাইভ ব্যাচ · ৫০% ছাড়',
        title: 'English Reading & Pronunciation Full Course',
        priceLabel: '৳১,৫০০',
        originalPrice: '৳৩,০০০',
        badge: '🔥 ২১ জানুয়ারি নতুন ব্যাচ',
        image: '/images/reading-pronunciation-cover.jpg',
        bullets: [
            'Phonics, Phonetics, ৪৪ IPA ও স্ট্যান্ডার্ড স্টাইলে বই পড়া',
            'যারা ইংরেজি রিডিং পড়তে বা শুদ্ধ উচ্চারণ করতে পারেন না তাদের জন্য',
            'ভর্তিতেই Phonics + IPA 44 + How to Read অনলাইন প্যাক ফ্রি!',
        ],
        openHref: '/courses/reading-pronunciation',
        openLabel: 'বিস্তারিত দেখুন',
        buyHref: '/courses/reading-pronunciation',
        buyLabel: '৳১,৫০০ ভর্তি',
    },
];

const PAID_DIGITAL_PACKS: UnifiedServiceItem[] = [
    {
        id: 'starter-combo',
        category: 'digital',
        categoryLabel: 'Lifetime ৩-ইন-১ কম্বো',
        title: 'Starter ৩-ইন-১ কম্বো (Phonics + ৪৪ IPA + How to Read)',
        priceLabel: '৳৩৯৯ Lifetime',
        originalPrice: '৳৫৪৭',
        badge: '🔥 ৳১৪৮ সাশ্রয় · Best Start',
        image: '/images/how-to-read-cover.jpg',
        bullets: [
            'Phonics ৪-বই ডিজিটাল প্যাক (২৭০ পাতা + ১,৩৫০+ Audio)',
            'IPA 44 Sounds 3D চিত্র + ৫টি গেম + ৭৮ পাতার অডিও বই',
            'How to Read English ২৪ অধ্যায় + UK/US Audio ও ২০০ বাক্য',
        ],
        openHref: '/starter',
        openLabel: 'প্যাকেজ দেখুন',
        buyHref: '/dashboard/payment?plan=starter_combo',
        buyLabel: '৳৩৯৯ আনলক',
        highlight: true,
    },
    {
        id: 'accent-reading-mega',
        category: 'digital',
        categoryLabel: 'Lifetime ৫-প্যাক মেগা বান্ডিল',
        title: 'Complete Reading + Accent + ৩০০০ শব্দ মেগা প্যাক',
        priceLabel: '৳৫৯৯ Lifetime',
        originalPrice: '৳৯৯৫',
        badge: '⭐ ৳৩৯৬ সাশ্রয় · অল-ইন-ওয়ান',
        image: '/images/american-pronunciation-cover.jpg',
        bullets: [
            'Starter ৩-ইন-১ (Phonics ৪ বই + ৪৪ IPA + How to Read English)',
            'American Pronunciation (১১০ মডিউল + ৩৬৫ অডিও + ৭১ ভিডিও)',
            'Oxford 3000™ Audio Word App + Voice Check আজীবন আনলক',
        ],
        openHref: '/starter',
        openLabel: 'বিস্তারিত দেখুন',
        buyHref: '/dashboard/payment?plan=accent_reading_bundle',
        buyLabel: '৳৫৯৯ আনলক',
        highlight: true,
    },
    {
        id: 'phonics-pack',
        category: 'digital',
        categoryLabel: 'Phonics ডিজিটাল বই',
        title: 'Phonics ৪-বই ডিজিটাল প্যাক (Level 1–4)',
        priceLabel: '৳১৯৯ Lifetime',
        originalPrice: '৳৯৯৯',
        badge: '৮০% ছাড় · ২৭০ পৃষ্ঠা',
        image: '/phonics-assets/illustrations/cover_l1.png',
        bullets: [
            '৪টি রঙিন বই (২৭০ পৃষ্ঠা) ও ১,৩৫০+ আসল ব্রিটিশ MP3 Audio',
            'Live /b/-/i/-/t/ Blending, Digraphs ও Elkonin বানান বক্স',
            'একবার পেমেন্টেই আজীবন আনলক',
        ],
        openHref: '/dashboard/spoken-english/phonics-books',
        openLabel: 'পোর্টাল দেখুন',
        buyHref: '/dashboard/payment?plan=phonics',
        buyLabel: '৳১৯৯ আনলক',
    },
    {
        id: 'ipa-phonetics',
        category: 'digital',
        categoryLabel: 'British IPA Studio',
        title: 'IPA 44 Sounds & British Phonetics Master',
        priceLabel: '৳১৯৯ Lifetime',
        originalPrice: '৳৫৫০',
        badge: '3D চিত্র + ৫টি গেম',
        image: '/ipa-master/assets/mouth_3d/anatomy_master.png',
        bullets: [
            '৪৪টি ব্রিটিশ IPA ধ্বনির ৩-ধাপের ৩D মুখ, ঠোঁট ও জিহ্বা চিত্র',
            '৮৮০+ শব্দ অডিও, IPA Classifier ও ৫টি ইন্টারেক্টিভ গেম',
            '৭৮ পৃষ্ঠার পূর্ণাঙ্গ অডিও গাইড বই আজীবনের জন্য',
        ],
        openHref: '/dashboard/ipa-phonetics',
        openLabel: 'পোর্টাল দেখুন',
        buyHref: '/dashboard/payment?plan=ipa_phonetics',
        buyLabel: '৳১৯৯ আনলক',
    },
    {
        id: 'how-to-read-digital',
        category: 'digital',
        categoryLabel: 'Reading ডিজিটাল প্যাক',
        title: 'How to Read English (২৪ অধ্যায় + UK/US Audio)',
        priceLabel: '৳১৪৯ Lifetime',
        originalPrice: '৳৪৫০',
        badge: '১২৫ পাতা + ২০০ বাক্য',
        bullets: [
            '২৪ অধ্যায়ে Silent E, Bossy R, Schwa ও শব্দ ভেঙে পড়ার নিয়ম',
            'প্রতিটি শব্দ ও ২০০ মাস্টার বাক্যে 🇬🇧 UK এবং 🇺🇸 US অডিও',
            'বাঙালিদের Top 50 ভুল উচ্চারণ ও সঠিক সমাধান',
        ],
        openHref: '/dashboard/books/how-to-read-english',
        openLabel: 'পোর্টাল দেখুন',
        buyHref: '/dashboard/payment?plan=how_to_read',
        buyLabel: '৳১৪৯ আনলক',
    },
    {
        id: 'american-pron',
        category: 'digital',
        categoryLabel: 'American Accent Studio',
        title: 'American Pronunciation Mastery (১১০ মডিউল)',
        priceLabel: '৳২৯৯ Lifetime',
        originalPrice: '৳১,২০০',
        badge: '🇺🇸 ৩৬৫ MP3 + ৭১ ভিডিও',
        bullets: [
            '১১০ মডিউল, ৩৭৪ PDF লেসন, ৩৬৫ অডিও ও ৭১ মাউথ-ভিডিও',
            'আসল অডিওর সাথে ওয়ার্ড-সিঙ্ক এবং Single Word Clip প্লেব্যাক',
            'TH, V/W, R/L, T-Flap ও AI ভয়েস শ্যাডোয়িং',
        ],
        openHref: '/dashboard/american-pronunciation',
        openLabel: 'স্টুডিও দেখুন',
        buyHref: '/dashboard/payment?plan=american_pronunciation',
        buyLabel: '৳২৯৯ আনলক',
    },
    {
        id: 'oxford-3000-app',
        category: 'digital',
        categoryLabel: 'Vocabulary & Android App',
        title: 'Oxford 3000™ Audio Word App (+ Android APK)',
        priceLabel: '৳১৪৯ Lifetime',
        originalPrice: '৳৪০০',
        badge: '📱 ওয়েব + Android অ্যাপ',
        image: '/images/oxford-3000-cover.jpg',
        bullets: [
            '৩,০০০ প্রয়োজনীয় শব্দ, IPA, বাংলা অর্থ ও ২-লাইনের বাস্তব সংলাপ',
            '৫০০ Verb (V1–V5), Flashcard, দৈনিক Quiz ও মাইক্রোফোন টেস্ট',
            'Spaced Repetition স্মার্ট রিভিশন — আজীবন আনলক',
        ],
        openHref: '/3000-words',
        openLabel: 'অ্যাপ দেখুন',
        buyHref: '/dashboard/payment?plan=oxford_3000',
        buyLabel: '৳১৪৯ আনলক',
    },
    {
        id: 'spoken-grammar-pro',
        category: 'digital',
        categoryLabel: 'Spoken + Grammar অল-ইন-ওয়ান',
        title: 'Spoken English + Grammar Mastery Pro',
        priceLabel: '৳১৯৯/মাস · ৳৪৯৯/৩-মাস',
        originalPrice: '৳৩৯৯',
        badge: '১০০ ইউনিট + ১৪৫ বই + ৪৮ ল্যাব',
        bullets: [
            'A1–C1 ১০০ Spoken ইউনিট, ৯/১২ Tense SVO ও Oxford সংলাপ',
            '৮৫ লেকচার Grammar + ১৪৫ ইউনিট বই + Preposition ১০০ শিট',
            'সাথে Oxford 3000™ App + ১,১০০+ Quiz + ১০০ নং Live Exam',
        ],
        openHref: '/dashboard/spoken-english',
        openLabel: 'Spoken Hub',
        buyHref: '/dashboard/payment?plan=spoken',
        buyLabel: 'প্যাকেজ নিন',
    },
    {
        id: 'ielts-spoken-pro',
        category: 'digital',
        categoryLabel: 'IELTS + Spoken + AI',
        title: 'IELTS AI Workspace + Spoken All-Access',
        priceLabel: '৳৪৯৯/মাস · ৳১,১৯৯/৩-মাস',
        originalPrice: '৳৯৯৯',
        badge: 'Cambridge 9–20 + AI Coach',
        bullets: [
            'Cambridge Books 9–20 Listening & Reading + ১০ Full Mock Tests',
            'AI Writing, Speaking Evaluator, AI Tutor (দিনে ২৫টি প্রশ্ন)',
            'সাথে Spoken Pro + Grammar + Starter ৩-ইন-১ সম্পূর্ণ আনলক!',
        ],
        openHref: '/dashboard',
        openLabel: 'IELTS Hub',
        buyHref: '/dashboard/payment?plan=ielts_spoken',
        buyLabel: '৳৪৯৯ আনলক',
    },
    {
        id: 'ielts-vip-unlimited',
        category: 'digital',
        categoryLabel: '👑 VIP অল-ইন-ওয়ান',
        title: 'IELTS VIP · সব কোর্স, বই ও High AI কোটা',
        priceLabel: '৳৭৯৯/মাস',
        originalPrice: '৳১,৪৯৯',
        badge: 'দিনে ১০০ AI কল + American Accent',
        bullets: [
            'সাইটের সব কোর্স, Spoken, Grammar, Starter ও American Accent',
            'দিনে ১০০টি AI Writing, Speaking ও AI Tutor মূল্যায়ন',
            'সম্পূর্ণ প্ল্যাটফর্ম আনলক করার প্রিমিয়াম মেম্বারশিপ',
        ],
        openHref: '/dashboard',
        openLabel: 'IELTS Hub',
        buyHref: '/dashboard/payment?plan=unlimited_chat',
        buyLabel: '৳৭৯৯ VIP আনলক',
    },
];

const CATEGORY_TABS: Array<{ id: ServiceCategory; label: string }> = [
    { id: 'all', label: '🌟 সব পেইড সার্ভিস' },
    { id: 'courses', label: '🎓 লাইভ, ১-টু-১, Spoken ও Kids' },
    { id: 'digital', label: '💻 ডিজিটাল প্যাক ও IELTS AI' },
    { id: 'books', label: '📚 প্রিন্টেড বইসম্ভার' },
];

const BUILTIN_COURSE_IDS = new Set([
    'mentorship',
    'bootcamp',
    'oxford3000-mastery',
    'kids-english',
    'reading-pronunciation',
]);

function ServiceCard({ item }: { item: UnifiedServiceItem }) {
    return (
        <article
            className={`rounded-2xl border-2 bg-white shadow-2xs hover:shadow-lg transition overflow-hidden flex flex-col justify-between ${
                item.highlight
                    ? 'border-red-400 ring-1 ring-red-100'
                    : 'border-slate-200 hover:border-red-400'
            }`}
        >
            <div>
                {item.image && (
                    <div className="relative h-32 sm:h-36 w-full bg-slate-950 overflow-hidden border-b border-slate-100">
                        <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover"
                        />
                        {item.badge && (
                            <span className="absolute top-2 left-2 rounded-full bg-red-600 text-white px-2 py-0.5 text-[9px] font-black shadow">
                                {item.badge}
                            </span>
                        )}
                    </div>
                )}

                <div className="p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="rounded-full bg-red-50 border border-red-200 text-red-700 px-2 py-0.5 text-[9px] font-black uppercase">
                            {item.categoryLabel}
                        </span>
                        {!item.image && item.badge && (
                            <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-[9px] font-black">
                                {item.badge}
                            </span>
                        )}
                    </div>

                    <h3 className="text-sm sm:text-[15px] font-black text-slate-950 leading-snug border-l-4 border-red-600 pl-2.5 bg-gradient-to-r from-red-50/70 to-transparent py-0.5 rounded-r-md line-clamp-2">
                        {item.title}
                    </h3>

                    <ul className="space-y-1 pt-0.5">
                        {item.bullets.slice(0, 2).map((b, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-[11px] font-medium text-slate-600 leading-snug">
                                <CheckCircle2 size={12} className="text-emerald-600 shrink-0 mt-0.5" />
                                <span className="line-clamp-2">{b}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-100 space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base sm:text-lg font-black text-red-600">
                        {item.priceLabel}
                    </span>
                    {item.originalPrice && (
                        <span className="text-[11px] font-bold text-slate-400 line-through">
                            {item.originalPrice}
                        </span>
                    )}
                </div>

                <div className={item.buyHref ? 'grid grid-cols-2 gap-1.5' : ''}>
                    <Link
                        href={item.openHref}
                        className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 px-2.5 text-[11px] font-black transition ${
                            item.buyHref
                                ? 'border border-slate-300 bg-[#FAF9F6] hover:bg-slate-100 text-slate-800'
                                : 'w-full bg-red-600 hover:bg-red-700 text-white shadow-xs'
                        }`}
                    >
                        <span>{item.openLabel}</span>
                    </Link>

                    {item.buyHref && item.buyLabel && (
                        <Link
                            href={item.buyHref}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-600 hover:bg-red-700 text-white py-2 px-2.5 text-[11px] font-black shadow-xs transition"
                        >
                            <span>{item.buyLabel}</span>
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}

export default function ServicesShowcaseClient({
    dynamicCourses,
    dynamicBooks,
}: {
    dynamicCourses: DynamicCourse[];
    dynamicBooks: DynamicBook[];
}) {
    const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const { courseItems, digitalItems, bookItems } = useMemo(() => {
        const extraCourses: UnifiedServiceItem[] = dynamicCourses
            .filter((c) => !BUILTIN_COURSE_IDS.has(c.id))
            .map((c) => ({
                id: `dyn-course-${c.id}`,
                category: 'courses' as const,
                categoryLabel: 'প্রিমিয়াম কোর্স',
                title: c.title,
                priceLabel: `৳${c.price}`,
                originalPrice: c.originalPrice ? `৳${c.originalPrice}` : undefined,
                image: c.image,
                bullets: [
                    'ধাপে ধাপে গাইডেড কারিকুলাম ও অনুশীলন শিট',
                    'সরাসরি ভর্তি ও সাপোর্ট',
                ],
                openHref: c.url || '/courses',
                openLabel: 'বিস্তারিত ও ভর্তি',
            }));

        const books: UnifiedServiceItem[] = [
            {
                id: 'book-how-to-read',
                category: 'books',
                categoryLabel: 'প্রিন্টেড বই + ফ্রি ডিজিটাল',
                title: 'How to Read English (১২৫ পাতার প্রিন্টেড বই)',
                priceLabel: '৳৪৫০',
                badge: '🎁 ৳১৪৯ ডিজিটাল প্যাক ফ্রি!',
                image: '/images/how-to-read-cover.jpg',
                bullets: [
                    '২৪ অধ্যায়ে ইংরেজি পড়ার নিয়ম, ৪৪ IPA ও বাংলায় সহজ ব্যাখ্যা',
                    'বই অর্ডার করলেই Interactive Audio প্যাক সম্পূর্ণ ফ্রি',
                    'সারা বাংলাদেশে কুরিয়ার হোম ডেলিভারি',
                ],
                openHref: '/books/how-to-read-english',
                openLabel: 'বই দেখুন',
                buyHref: '/books/how-to-read-english#checkout',
                buyLabel: '৳৪৫০ অর্ডার',
            },
            {
                id: 'book-phonics-4',
                category: 'books',
                categoryLabel: '৪-বই রঙিন কম্বো',
                title: 'Phonics ৪-বই রঙিন প্রিন্টেড কম্বো (২৭০ পাতা)',
                priceLabel: '৳১,৭০০',
                badge: '🎁 ১,৩৫০+ Audio প্যাক ফ্রি!',
                image: '/phonics-assets/illustrations/cover_l1.png',
                bullets: [
                    'Level 1 থেকে Level 4 সম্পূর্ণ রঙিন অফসেট প্রিন্টেড ৪টি বই',
                    'কিনলেই ৳১৯৯ মূল্যের অনলাইন Audio ও Blending পোর্টাল ফ্রি',
                    'শিশু ও একদম নতুনদের জন্য হাতে রেখে পড়ার সেরা কম্বো',
                ],
                openHref: '/books/phonics-4-books',
                openLabel: 'বই দেখুন',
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
                openLabel: 'বই দেখুন',
                buyHref: '/books/ipa-phonetics-master#checkout',
                buyLabel: '৳৫৫০ অর্ডার',
            },
            {
                id: 'book-3000-words',
                category: 'books',
                categoryLabel: 'ভোকাবুলারি বই + App কোড',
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
                openLabel: 'বই ও অ্যাপ',
                buyHref: '/books/3000-words',
                buyLabel: '৳৪০০ অর্ডার →',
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
                    openLabel: 'বই দেখুন ও অর্ডার',
                })),
        ];

        const q = searchQuery.trim().toLowerCase();
        const match = (item: UnifiedServiceItem) =>
            !q ||
            item.title.toLowerCase().includes(q) ||
            item.categoryLabel.toLowerCase().includes(q) ||
            item.bullets.some((b) => b.toLowerCase().includes(q));

        return {
            courseItems: [...PAID_LIVE_COURSES, ...extraCourses].filter(match),
            digitalItems: PAID_DIGITAL_PACKS.filter(match),
            bookItems: books.filter(match),
        };
    }, [dynamicCourses, dynamicBooks, searchQuery]);

    const showCourses = (activeCategory === 'all' || activeCategory === 'courses') && courseItems.length > 0;
    const showDigital = (activeCategory === 'all' || activeCategory === 'digital') && digitalItems.length > 0;
    const showBooks = (activeCategory === 'all' || activeCategory === 'books') && bookItems.length > 0;
    const totalVisible =
        (showCourses ? courseItems.length : 0) +
        (showDigital ? digitalItems.length : 0) +
        (showBooks ? bookItems.length : 0);

    return (
        <main className="flex-1">
            {/* Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#1f0811] to-red-950 text-white py-10 sm:py-14 px-4 sm:px-6 border-b border-red-900/40">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/25 rounded-full blur-[120px] pointer-events-none" />
                <div className="mx-auto max-w-6xl relative z-10 space-y-6">
                    <div className="text-center max-w-3xl mx-auto space-y-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/40 bg-red-600/25 px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-red-100">
                            <Crown size={13} className="text-amber-300" />
                            Our Services · Paid Courses, Digital Packs &amp; Books
                        </span>
                        <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black leading-tight">
                            সব পেইড কোর্স, ডিজিটাল প্যাক ও বই —{' '}
                            <span className="text-amber-300">এক পাতায় সম্পূর্ণ গাইড</span>
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            শিশুদের **Kids English**, ব্যক্তিগত **One-on-One Mentorship**, **Spoken English Bootcamp**, ডিজিটাল পোর্টাল প্যাক ও প্রিন্টেড বই — কোনটিতে কী পাবেন ও কত ফি, সব পরিষ্কার নিচে দেওয়া হলো।
                        </p>
                    </div>

                    {/* 3 Clear Section Jump Cards */}
                    <div className="grid sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
                        {[
                            {
                                cat: 'courses' as ServiceCategory,
                                tag: '১. লাইভ ও পার্সোনাল কোর্স',
                                title: 'Kids (৳৫,০০০) · ১-টু-১ · Spoken · Reading',
                            },
                            {
                                cat: 'digital' as ServiceCategory,
                                tag: '২. ডিজিটাল পোর্টাল প্যাক',
                                title: 'Starter · Spoken · Grammar · IELTS (৳১৪৯+)',
                            },
                            {
                                cat: 'books' as ServiceCategory,
                                tag: '৩. প্রিন্টেড বইসম্ভার',
                                title: 'How to Read · Phonics ৪ বই · IPA · ৩০০০ শব্দ',
                            },
                        ].map((box) => (
                            <button
                                key={box.cat}
                                type="button"
                                onClick={() => setActiveCategory(box.cat)}
                                className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                                    activeCategory === box.cat
                                        ? 'border-amber-400 bg-red-600/40 ring-1 ring-amber-300'
                                        : 'border-white/15 bg-white/5 hover:bg-white/10'
                                }`}
                            >
                                <span className="text-[10px] font-black uppercase text-amber-300">{box.tag}</span>
                                <p className="text-xs sm:text-sm font-black text-white mt-1 leading-snug">{box.title}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Filter Tabs & Search */}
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
                                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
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
                            placeholder="Kids, Mentorship, Spoken, বই..."
                            className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-red-500"
                        />
                    </div>
                </div>
            </section>

            {/* Organized Titled Sections */}
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-12">
                {totalVisible === 0 && (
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
                            সব পেইড সার্ভিস দেখান
                        </button>
                    </div>
                )}

                {showCourses && (
                    <section className="space-y-5">
                        <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-red-200 pb-3">
                            <div>
                                <span className="inline-block rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    ধাপ ১ · সরাসরি ও স্পেশাল কোর্স
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-950 mt-1">
                                    লাইভ, One-to-One Mentorship, Spoken ও Kids English কোর্স
                                </h2>
                            </div>
                            <span className="text-xs font-black text-red-700">{courseItems.length}টি কোর্স</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {courseItems.map((item) => (
                                <ServiceCard key={item.id} item={item} />
                            ))}
                        </div>
                    </section>
                )}

                {showDigital && (
                    <section className="space-y-5">
                        <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-red-200 pb-3">
                            <div>
                                <span className="inline-block rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    ধাপ ২ · ২৪/৭ ডিজিটাল লার্নিং পোর্টাল
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-950 mt-1">
                                    ডিজিটাল সেলফ-পেসড প্যাক, কম্বো ও IELTS AI সাবস্ক্রিপশন
                                </h2>
                            </div>
                            <Link
                                href="/dashboard/payment"
                                className="inline-flex items-center gap-1 text-xs font-black text-red-600 hover:underline"
                            >
                                <Layers size={13} /> সব প্যাকেজ তুলনা দেখুন →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {digitalItems.map((item) => (
                                <ServiceCard key={item.id} item={item} />
                            ))}
                        </div>
                    </section>
                )}

                {showBooks && (
                    <section className="space-y-5">
                        <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-red-200 pb-3">
                            <div>
                                <span className="inline-block rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    ধাপ ৩ · প্রিন্টেড বইসম্ভার
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-950 mt-1">
                                    সারা বাংলাদেশে কুরিয়ার বই (সাথে ফ্রি অডিও ডিজিটাল প্যাক!)
                                </h2>
                            </div>
                            <Link
                                href="/books"
                                className="text-xs font-black text-red-600 hover:underline"
                            >
                                বই Store খুলুন →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {bookItems.map((item) => (
                                <ServiceCard key={item.id} item={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Bottom Guarantee */}
            <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-12">
                <div className="rounded-3xl border-2 border-red-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xs">
                    <div className="space-y-2 max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-0.5 text-[10px] font-black uppercase">
                            <ShieldCheck size={12} /> Verified LearnCare Auto-Activation
                        </span>
                        <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                            bKash, Nagad, Rocket বা Card-এ পেমেন্ট করা মাত্রই অ্যাকাউন্ট আনলক!
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            কোর্স বা ডিজিটাল প্যাক নেওয়ার সাথে সাথেই ২৪/৭ অনলাইন পোর্টাল চালু হয়ে যাবে। সরাসরি পরামর্শ বা ভর্তির সহায়তার জন্য WhatsApp: ০১৭১৪৭৪০৪৩০।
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
                            এখনই এনরোল করুন <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
