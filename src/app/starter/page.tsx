import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Crown,
    GraduationCap,
    Headphones,
    Layers,
    Mic,
    Sparkles,
    Volume2,
} from 'lucide-react';

export const metadata: Metadata = {
    title: 'Starter ৩-প্যাকেজ: Phonics, 44 IPA Phonetics & How to Read English | LearnCare Academy',
    description:
        'শূন্য থেকে ইংরেজি পড়া, ব্রিটিশ ৪৪ IPA উচ্চারণ ও স্ট্যান্ডার্ড Reading শেখার ৩টি পূর্ণাঙ্গ ডিজিটাল প্যাকেজ ও ৩-ইন-১ কম্বো।',
};

const STARTER_PACKAGES = [
    {
        step: 'ধাপ ১ · একদম শূন্য থেকে',
        id: 'phonics',
        badge: '🔥 ৮০% ছাড় · ফ্রি ১০ পাতা প্রতিটি বইয়ে',
        title: 'Phonics ৪-বই ডিজিটাল প্যাক',
        subtitle: 'বর্ণের আসল ধ্বনি, Blending ও শব্দ ভেঙে বানান শেখা (Level 1–4)',
        price: 199,
        originalPrice: 999,
        printedNote: 'প্রিন্টেড ৪ বই কম্বো ৳১,৭০০ (ফ্রি ডিজিটাল প্যাকসহ)',
        coverSrc: '/phonics-assets/illustrations/cover_l1.png',
        coverAlt: 'Phonics Level 1 Book Cover',
        freePreviewHref: '/dashboard/spoken-english/phonics-books',
        freePreviewLabel: 'ফ্রি ১০ পাতা পড়ুন',
        unlockHref: '/dashboard/payment?plan=phonics',
        printedHref: '/books/phonics-4-books',
        accentBorder: 'border-rose-300 hover:border-rose-500',
        topBar: 'bg-gradient-to-r from-rose-600 to-amber-500',
        badgeStyle: 'bg-rose-100 text-rose-800',
        ctaStyle: 'bg-rose-600 hover:bg-rose-700 text-white',
        highlights: [
            '৪টি রঙিন বই (২৭০ পৃষ্ঠা) — Level 1 থেকে Level 4 সম্পূর্ণ',
            '১,৩৫০+ আসল ব্রিটিশ MP3 Audio ও Live /b/-/i/-/t/ Blending',
            'Elkonin Spelling Boxes, গল্প, Visual Vocabulary ও Quiz',
            'একবার পেমেন্টে আজীবন (Lifetime) ব্যবহারের সুবিধা',
        ],
        whoFor: 'যারা ইংরেজি অক্ষর দিয়ে ছোট-বড় শব্দ বানান করে পড়তে পারেন না বা বাচ্চাদের শুরু করাতে চান।',
    },
    {
        step: 'ধাপ ২ · শুদ্ধ ব্রিটিশ উচ্চারণ',
        id: 'ipa_phonetics',
        badge: '🎙️ ৩D মুখ-জিহ্বা চিত্র + ৫টি গেম',
        title: 'Phonetics: ৪৪ IPA Sounds মাস্টার',
        subtitle: '৪৪টি ব্রিটিশ IPA ধ্বনি, ৩D আর্টিকুলেশন চিত্র ও ৭৮ পাতার বই',
        price: 199,
        originalPrice: 550,
        printedNote: 'কোর্স + ৭৮ পৃষ্ঠার প্রিন্টেড ও অডিও গাইড',
        coverSrc: '/ipa-master/assets/mouth_3d/anatomy_master.png',
        coverAlt: 'IPA 44 Sounds 3D Mouth Anatomy',
        freePreviewHref: '/dashboard/ipa-phonetics',
        freePreviewLabel: 'ফ্রি 3D ডেমো ও গেম',
        unlockHref: '/dashboard/payment?plan=ipa_phonetics',
        printedHref: '/courses/ipa-phonetics-master',
        accentBorder: 'border-red-300 hover:border-red-600',
        topBar: 'bg-gradient-to-r from-red-600 to-rose-600',
        badgeStyle: 'bg-red-100 text-red-800',
        ctaStyle: 'bg-red-600 hover:bg-red-700 text-white',
        highlights: [
            '৪৪টি ব্রিটিশ IPA ধ্বনি — ৩-ধাপের ৩D মুখ, ঠোঁট ও জিহ্বার পজিশন',
            '৮৮০+ স্টুডিও Audio শব্দ ও 44 IPA Interactive Classifier',
            '৫টি মজার Phonetics প্র্যাকটিস গেম ও Word Stress মাস্টারি',
            '৭৮ পৃষ্ঠার পূর্ণাঙ্গ Audio বই — একবার পেমেন্টে আজীবন Access',
        ],
        whoFor: 'যারা ডিকশনারির `/ˈbjuːtɪfəl/` চিহ্ন দেখে নির্ভুল ব্রিটিশ উচ্চারণ নিজেই পড়তে চান।',
    },
    {
        step: 'ধাপ ৩ · সাবলীল বই পড়া',
        id: 'how_to_read',
        badge: '📖 ২৪ অধ্যায় · UK ও US Audio',
        title: 'How to Read English (ডিজিটাল প্যাক)',
        subtitle: 'Silent E, Bossy R, Schwa, দীর্ঘ শব্দ ভাঙা ও ২০০ মাস্টার বাক্য',
        price: 149,
        originalPrice: 450,
        printedNote: 'প্রিন্টেড ১২৫ পাতার বই মাত্র ৳৪৫০ (ডিজিটাল প্যাক ফ্রি!)',
        coverSrc: '/images/how-to-read-cover.jpg',
        coverAlt: 'How to Read English Book Cover',
        freePreviewHref: '/dashboard/books/how-to-read-english',
        freePreviewLabel: 'ফ্রি অধ্যায় পড়ুন',
        unlockHref: '/dashboard/payment?plan=how_to_read',
        printedHref: '/books/how-to-read-english',
        accentBorder: 'border-indigo-300 hover:border-indigo-600',
        topBar: 'bg-gradient-to-r from-slate-900 to-indigo-700',
        badgeStyle: 'bg-indigo-100 text-indigo-800',
        ctaStyle: 'bg-indigo-700 hover:bg-indigo-800 text-white',
        highlights: [
            '২৪টি ধাপে সাজানো অধ্যায় — ইংরেজি পড়ার সব অলিখিত নিয়ম বাংলায়',
            'প্রতিটি শব্দ ও ২০০টি মাস্টার বাক্যে ক্লিক করে 🇬🇧 UK ও 🇺🇸 US অডিও',
            'বাঙালিদের সাধারণ Top 50 ভুল উচ্চারণ ও সঠিক সমাধান',
            'প্রিন্টেড বই ৳৪৫০ নিলে এই ডিজিটাল প্যাকটি সম্পূর্ণ ফ্রি পাওয়া যায়',
        ],
        whoFor: 'যারা ইংরেজি বই, সংবাদপত্র ও প্যাসেজ আটকে না গিয়ে স্ট্যান্ডার্ড স্টাইলে পড়তে চান।',
    },
];

export default function StarterHubPage() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col">
            <Navbar />

            {/* Dark Premium Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#111827] to-[#2a0a14] text-white py-10 sm:py-14 px-4 sm:px-6 border-b border-red-900/30">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600/20 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none" />

                <div className="mx-auto max-w-6xl relative z-10 space-y-6">
                    <div className="text-center max-w-3xl mx-auto space-y-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 px-3.5 py-1 text-[11px] font-black text-red-200">
                            <Sparkles size={13} className="text-amber-300" />
                            STEP 1 · শূন্য থেকে ইংরেজি পড়া ও উচ্চারণের ৩টি পূর্ণাঙ্গ প্যাকেজ
                        </span>
                        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
                            Phonics, Phonetics ও{' '}
                            <span className="bg-gradient-to-r from-red-400 via-amber-300 to-emerald-300 bg-clip-text text-transparent">
                                How to Read English
                            </span>
                        </h1>
                        <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
                            অসম্পূর্ণ সাধারণ লেসনের বদলে একদম শুরু থেকে ধাপে ধাপে ইংরেজি পড়া, বানান করা এবং ব্রিটিশ-আমেরিকান শুদ্ধ উচ্চারণ শেখার ৩টি স্বয়ংসম্পূর্ণ ইন্টারঅ্যাকটিভ প্যাকেজ।
                        </p>
                    </div>

                    {/* 3-Step Visual Progression Bar */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-4xl mx-auto">
                        {[
                            { n: '১', t: 'Phonics ৪-বই', d: 'A–Z ধ্বনি + শব্দ বানান', href: '#pkg-phonics' },
                            { n: '২', t: 'IPA ৪৪ Phonetics', d: '৩D মুখ-চিত্র + ৮৮০ শব্দ', href: '#pkg-ipa_phonetics' },
                            { n: '৩', t: 'How to Read English', d: '২৪ অধ্যায় + ২০০ বাক্য', href: '#pkg-how_to_read' },
                        ].map((s) => (
                            <a
                                key={s.n}
                                href={s.href}
                                className="rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-3 flex items-center gap-3 transition"
                            >
                                <span className="h-9 w-9 rounded-xl bg-red-600 text-white font-black flex items-center justify-center shrink-0">
                                    {s.n}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-black text-white truncate">{s.t}</p>
                                    <p className="text-[11px] font-semibold text-slate-300 truncate">{s.d}</p>
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* Highlighted 3-in-1 Starter Combo Offer */}
                    <div className="rounded-3xl border-2 border-amber-400/60 bg-gradient-to-r from-amber-500/15 via-rose-600/20 to-indigo-600/20 p-5 sm:p-6 backdrop-blur-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 text-slate-950 px-3 py-0.5 text-[11px] font-black uppercase">
                                    <Crown size={12} /> সেরা স্টার্টার কম্বো · ১৪৮ টাকা সাশ্রয়!
                                </span>
                                <span className="text-xs font-bold text-emerald-300">
                                    আলাদা নিলে ৳১৯৯ + ৳১৯৯ + ৳১৪৯ = ৳৫৪৭
                                </span>
                            </div>
                            <h2 className="text-lg sm:text-2xl font-black text-white">
                                Starter ৩-ইন-১ কম্বো প্যাক — মাত্র <span className="text-amber-300">৳৩৯৯</span> (Lifetime)
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-200">
                                একবার পেমেন্টেই আপনার অ্যাকাউন্টে **Phonics ৪-বই + IPA 44 Sounds 3D + How to Read English** ৩টি প্যাকেজ আজীবনের জন্য আনলক হয়ে যাবে।
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
                            <Link
                                href="/dashboard/payment?plan=starter_combo"
                                className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-3 text-xs sm:text-sm font-black shadow-lg transition active:scale-95"
                            >
                                <span>৳৩৯৯ কম্বো আনলক করুন</span>
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3 Core Starter Packages */}
            <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-10 space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {STARTER_PACKAGES.map((pkg) => (
                        <article
                            key={pkg.id}
                            id={`pkg-${pkg.id}`}
                            className={`scroll-mt-24 rounded-3xl border-2 ${pkg.accentBorder} bg-white shadow-md hover:shadow-xl transition overflow-hidden flex flex-col`}
                        >
                            <div className={`h-2 w-full ${pkg.topBar}`} />

                            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-1.5">
                                            <span className="inline-block text-[10px] font-black uppercase tracking-wider text-slate-500">
                                                {pkg.step}
                                            </span>
                                            <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                                                {pkg.title}
                                            </h2>
                                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black ${pkg.badgeStyle}`}>
                                                {pkg.badge}
                                            </span>
                                        </div>
                                        <img
                                            src={pkg.coverSrc}
                                            alt={pkg.coverAlt}
                                            className="h-24 w-20 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1 shadow-xs shrink-0"
                                        />
                                    </div>

                                    <p className="text-xs font-bold text-slate-600 leading-relaxed">
                                        {pkg.subtitle}
                                    </p>

                                    <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-3.5 space-y-2">
                                        {pkg.highlights.map((item) => (
                                            <div key={item} className="flex items-start gap-2 text-xs font-semibold text-slate-700">
                                                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                                                <span>{item}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3 py-2 text-[11px] font-bold text-amber-950">
                                        <span className="text-amber-700 font-black">কাদের জন্য: </span>
                                        {pkg.whoFor}
                                    </div>
                                </div>

                                <div className="space-y-3 pt-2 border-t border-slate-100">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <div>
                                            <span className="text-2xl font-black text-slate-900">৳{pkg.price}</span>{' '}
                                            <span className="text-xs font-bold text-slate-400 line-through">৳{pkg.originalPrice}</span>
                                            <span className="ml-1.5 text-[11px] font-black text-emerald-700">· Lifetime</span>
                                        </div>
                                    </div>
                                    <p className="text-[11px] font-bold text-slate-500">{pkg.printedNote}</p>

                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            href={pkg.freePreviewHref}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 py-2.5 px-3 text-xs font-black transition"
                                        >
                                            <BookOpen size={14} />
                                            <span>{pkg.freePreviewLabel}</span>
                                        </Link>
                                        <Link
                                            href={pkg.unlockHref}
                                            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-black shadow-xs transition ${pkg.ctaStyle}`}
                                        >
                                            <span>৳{pkg.price} আনলক</span>
                                            <ArrowRight size={14} />
                                        </Link>
                                    </div>

                                    <Link
                                        href={pkg.printedHref}
                                        className="block text-center text-[11px] font-black text-indigo-700 hover:text-indigo-900 underline underline-offset-2 pt-0.5"
                                    >
                                        প্রিন্টেড বই / বিস্তারিত কোর্স দেখুন →
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {/* Simple Comparison Guide */}
                <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900">
                                কোন ধাপের পর কোনটি করবেন? (সহজ গাইড)
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                                একদম শুরু থেকে IELTS পর্যন্ত আপনার পুরো শেখার ক্রম নিচে দেওয়া হলো
                            </p>
                        </div>
                        <Link
                            href="/study-plan"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-indigo-800 text-white px-4 py-2 text-xs font-black transition"
                        >
                            ৩০-দিনের Study Roadmap →
                        </Link>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {[
                            {
                                step: '১. Phonics ও Reading',
                                title: 'এই ৩টি Starter প্যাকেজ',
                                desc: 'বর্ণ, ধ্বনি, ৪৪ IPA ও পড়ার নিয়ম শিখে বই দেখে পড়া শুরু করুন।',
                                href: '/dashboard/spoken-english/phonics-books',
                                color: 'border-rose-200 bg-rose-50/50 text-rose-800',
                            },
                            {
                                step: '২. ফ্রি বই রিডিং',
                                title: 'Rich Dad Poor Dad Studio',
                                desc: 'আসল ইংরেজি বই ও বাংলা ভাবানুবাদ শুনে Reading fluency গড়ুন।',
                                href: '/book-reading/rich-dad-poor-dad',
                                color: 'border-amber-200 bg-amber-50/60 text-amber-900',
                            },
                            {
                                step: '৩. Spoken ও শব্দ',
                                title: 'Spoken Pro + Oxford 3000',
                                desc: '১০০ ইউনিট, ১ শব্দে ৯/১২ Tense ও ৩,০০০ শব্দ দিয়ে কথা বলা শুরু।',
                                href: '/dashboard/spoken-english',
                                color: 'border-emerald-200 bg-emerald-50/60 text-emerald-800',
                            },
                            {
                                step: '৪. American Accent / IELTS',
                                title: '১১০ মডিউল ও IELTS AI',
                                desc: 'আমেরিকান উচ্চারণ ও Cambridge 9–20 AI দিয়ে Band 7.5+ টার্গেট।',
                                href: '/dashboard/american-pronunciation',
                                color: 'border-indigo-200 bg-indigo-50/60 text-indigo-800',
                            },
                        ].map((step) => (
                            <Link
                                key={step.step}
                                href={step.href}
                                className={`group rounded-2xl border p-4 space-y-1.5 transition hover:shadow-md ${step.color}`}
                            >
                                <span className="text-[10px] font-black uppercase tracking-wider">{step.step}</span>
                                <h3 className="text-sm font-black text-slate-900 group-hover:underline">{step.title}</h3>
                                <p className="text-xs font-medium text-slate-600 leading-relaxed">{step.desc}</p>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
