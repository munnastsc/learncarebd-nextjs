'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import {
    CheckCircle2,
    Lock,
    Mic,
    BookOpen,
    Bot,
    Radio,
    MessageSquare,
    ChevronLeft,
    Infinity as InfinityIcon,
    Layers,
    Sparkles,
    Crown,
    ShieldCheck,
} from 'lucide-react';

type CategoryTab = 'lifetime' | 'spoken_grammar' | 'ielts_all';

const PLANS = {
    accent_reading_bundle: {
        id: 'accent_reading_bundle',
        category: 'lifetime' as CategoryTab,
        name: 'Complete Reading + Accent + ৩০০০ শব্দ',
        price: 599,
        original: 995,
        periodLabel: '/একবার (Lifetime)',
        badge: '🔥 মেগা সেভার · ৳৩৯৬ সাশ্রয়',
        featured: true,
        features: [
            { icon: BookOpen, text: 'Starter ৩-ইন-১ (Phonics ৪ বই + ৪৪ IPA + How to Read)' },
            { icon: Mic, text: 'American Pronunciation (১১০ মডিউল + ৩৬৫ অডিও + ৭১ ভিডিও)' },
            { icon: Layers, text: 'Oxford 3000™ Audio Word App + Voice Check' },
            { icon: Sparkles, text: 'একবার পেমেন্টে ৫টি ডিজিটাল প্যাক আজীবন আনলক!' },
        ],
        notIncluded: ['Spoken Pro ১০০ Modules', 'IELTS AI Evaluator'],
    },
    starter_combo: {
        id: 'starter_combo',
        category: 'lifetime' as CategoryTab,
        name: 'Starter ৩-ইন-১ কম্বো প্যাক',
        price: 399,
        original: 547,
        periodLabel: '/একবার (Lifetime)',
        badge: '⭐ সবচেয়ে জনপ্রিয় · ৳১৪৮ সাশ্রয়',
        featured: true,
        features: [
            { icon: BookOpen, text: 'Phonics ৪-বই ডিজিটাল প্যাক (২৭০ পাতা + ১,৩৫০+ Audio)' },
            { icon: Mic, text: 'IPA 44 Sounds & Phonetics (3D চিত্র + ৫ গেম + ৭৮ পাতা)' },
            { icon: Layers, text: 'How to Read English (২৪ অধ্যায় + UK/US + ২০০ বাক্য)' },
            { icon: Sparkles, text: 'একবার ৳৩৯৯ পেমেন্টেই ৩টি স্টার্টার প্যাক আজীবন!' },
        ],
        notIncluded: ['American Pronunciation', 'IELTS AI Tutor'],
    },
    phonics: {
        id: 'phonics',
        category: 'lifetime' as CategoryTab,
        name: 'Phonics 4-Books Digital Pack',
        price: 199,
        original: 999,
        periodLabel: '/একবার (Lifetime)',
        badge: '৮০% ছাড় · One-Time',
        featured: false,
        features: [
            { icon: BookOpen, text: 'সব ৪টি Phonics বই (২৭০ পৃষ্ঠা · Level 1–4)' },
            { icon: Mic, text: '১,৩৫০+ ব্রিটিশ MP3 + Live Blending' },
            { icon: Layers, text: 'Elkonin Spelling Boxes, গল্প ও Quiz' },
        ],
        notIncluded: ['IPA 44 3D Studio', 'IELTS AI Tutor'],
    },
    ipa_phonetics: {
        id: 'ipa_phonetics',
        category: 'lifetime' as CategoryTab,
        name: 'IPA 44 Sounds & Phonetics',
        price: 199,
        original: 550,
        periodLabel: '/একবার (Lifetime)',
        badge: '44 IPA + 3D Studio',
        featured: false,
        features: [
            { icon: BookOpen, text: '৭৮ পৃষ্ঠার IPA ও British Phonetics বই (অডিওসহ)' },
            { icon: Mic, text: '৪৪টি ৩D মুখ-জিহ্বা চিত্র + ৮৮০ UK স্টুডিও অডিও' },
            { icon: Layers, text: 'IPA Classifier + ৫টি লাইভ প্র্যাকটিস গেম' },
        ],
        notIncluded: ['Phonics ৪ বই', 'IELTS AI Tutor'],
    },
    how_to_read: {
        id: 'how_to_read',
        category: 'lifetime' as CategoryTab,
        name: 'How to Read English Pack',
        price: 149,
        original: 450,
        periodLabel: '/একবার (Lifetime)',
        badge: '২৪ অধ্যায় + UK/US Audio',
        featured: false,
        features: [
            { icon: BookOpen, text: '১২৫ পাতা ও ২৪ অধ্যায় (Magic E, Bossy R, Schwa)' },
            { icon: Mic, text: 'প্রতিটি শব্দ ও ২০০ মাস্টার বাক্যে 🇬🇧 UK ও 🇺🇸 US অডিও' },
            { icon: Layers, text: 'Top 50 ভুল উচ্চারণ ও সমাধান (আজীবন Access)' },
        ],
        notIncluded: ['Phonics ৪ বই', 'IELTS AI Tutor'],
    },
    american_pronunciation: {
        id: 'american_pronunciation',
        category: 'lifetime' as CategoryTab,
        name: 'American Pronunciation Mastery',
        price: 299,
        original: 1200,
        periodLabel: '/একবার (Lifetime)',
        badge: '১১০ মডিউল + ৭১ ভিডিও',
        featured: false,
        features: [
            { icon: Mic, text: '৩৬৫টি আসল নেটিভ Audio + ৭১টি মাউথ-ভিডিও' },
            { icon: BookOpen, text: '৯,৫০০+ শব্দ ও ২,৭০০+ Interactive বাক্য' },
            { icon: MessageSquare, text: 'AI Voice Shadowing (আজীবন Access)' },
        ],
        notIncluded: ['Phonics ৪ বই', 'IELTS Mock Tests'],
    },
    oxford_3000: {
        id: 'oxford_3000',
        category: 'lifetime' as CategoryTab,
        name: 'Oxford 3000™ Audio Word App',
        price: 149,
        original: 400,
        periodLabel: '/একবার (Lifetime)',
        badge: 'Lifetime Word App',
        featured: false,
        features: [
            { icon: BookOpen, text: '৩,০০০ প্রয়োজনীয় শব্দ + ৫০০ Verb ও POS' },
            { icon: Mic, text: 'অফিশিয়াল Oxford ব্রিটিশ অডিও + Voice Check' },
            { icon: Layers, text: 'Flashcard, Quiz, ২-লাইন সংলাপ ও SRS রিভিশন' },
        ],
        notIncluded: ['Spoken Pro ১০০ Modules', 'IELTS AI Tutor'],
    },
    spoken_3m: {
        id: 'spoken_3m',
        category: 'spoken_grammar' as CategoryTab,
        name: 'Spoken + Grammar ৩-মাস সেভার',
        price: 499,
        original: 597,
        periodLabel: '/৩ মাস (৯০ দিন)',
        badge: '🔥 ৩ মাসে ৳৯৮ সাশ্রয়',
        featured: true,
        features: [
            { icon: BookOpen, text: 'Spoken Pro ১০০ ইউনিট + Grammar Portal (৮৫ লেকচার + ১৪৫ বই)' },
            { icon: Mic, text: '১ শব্দে ৯/১২ Tense SVO + Preposition ১০০ শিট + Oxford সংলাপ' },
            { icon: Radio, text: 'Oxford 3000™ Audio Word App + ১,১০০+ Grammar Quiz ফ্রি!' },
            { icon: Sparkles, text: 'টানা ৯০ দিন ঝামেলামুক্ত এক্সেস + দিনে ১২টি AI সাহায্য' },
        ],
        notIncluded: ['Cambridge IELTS Mock Tests'],
    },
    spoken: {
        id: 'spoken',
        category: 'spoken_grammar' as CategoryTab,
        name: 'Spoken + Grammar Monthly Pro',
        price: 199,
        original: 399,
        periodLabel: '/মাস (৩০ দিন)',
        badge: 'বেস্ট ভ্যালু · Spoken + Grammar',
        featured: false,
        features: [
            { icon: BookOpen, text: 'A1→C1 ১০০ ইউনিট Spoken + ১০,০০০+ প্র্যাকটিস ড্রিল' },
            { icon: Layers, text: 'সম্পূর্ণ Grammar Portal (৮৫ লেকচার + ১৪৫ ইউনিট বই) ফ্রি!' },
            { icon: Mic, text: 'Oxford 3000™ Word App + ৫০ Roleplay + ২৪ সূত্র' },
        ],
        notIncluded: ['IELTS AI Writing/Speaking Evaluator'],
    },
    ielts_spoken_3m: {
        id: 'ielts_spoken_3m',
        category: 'ielts_all' as CategoryTab,
        name: 'IELTS + Spoken ৩-মাস Pro কম্বো',
        price: 1199,
        original: 1497,
        periodLabel: '/৩ মাস (৯০ দিন)',
        badge: '🏆 ৳২৯৮ সাশ্রয় · ৩ মাস এক্সাম প্রিপ',
        featured: true,
        features: [
            { icon: Bot, text: 'AI Writing & Speaking Evaluator + AI Tutor (দিনে ২৫টি প্রশ্ন)' },
            { icon: Radio, text: 'Cambridge Books 9–20 + ১০টি Full Mock Tests' },
            { icon: BookOpen, text: 'Spoken Pro + Grammar + Starter ৩-ইন-১ + Oxford 3000 সব আনলক' },
            { icon: Sparkles, text: 'টানা ৯০ দিনের পূর্ণাঙ্গ IELTS ও Spoken কমপ্লিট প্রস্তুতি!' },
        ],
        notIncluded: [],
    },
    ielts_spoken: {
        id: 'ielts_spoken',
        category: 'ielts_all' as CategoryTab,
        name: 'IELTS + Spoken All-Access',
        price: 499,
        original: 999,
        periodLabel: '/মাস (৩০ দিন)',
        badge: 'সেরা মাসিক প্যাক',
        featured: false,
        features: [
            { icon: Bot, text: 'AI Tutor + Writing/Speaking Evaluator (দিনে ২৫টি AI কল)' },
            { icon: MessageSquare, text: 'AI Conversation Practice (১৫টি IELTS টপিক)' },
            { icon: BookOpen, text: 'Cambridge 9–20 + Mock Tests + Spoken + Grammar + Starter' },
        ],
        notIncluded: ['দিনে ১০০ AI কল ও American Accent'],
    },
    unlimited_chat: {
        id: 'unlimited_chat',
        category: 'ielts_all' as CategoryTab,
        name: 'IELTS VIP · High-AI & All Books',
        price: 799,
        original: 1499,
        periodLabel: '/মাস (৩০ দিন)',
        badge: '∞ VIP · সব কোর্স + High AI',
        featured: false,
        features: [
            { icon: InfinityIcon, text: 'High-Quota AI Tutor & Evaluators (দিনে ১০০টি পর্যন্ত AI কল)' },
            { icon: Bot, text: 'ছবি আপলোড + ভয়েস ইন/আউট Writing ও Speaking মূল্যায়ন' },
            { icon: Radio, text: 'সব কোর্স + সব বই + American Pronunciation (১১০ মডিউল) আনলক' },
        ],
        notIncluded: [],
    },
} as const;

type PlanId = keyof typeof PLANS;

const TABS: Array<{ id: CategoryTab; label: string; sub: string }> = [
    { id: 'lifetime', label: '🔥 এককালীন প্যাক (Lifetime)', sub: 'Phonics · IPA · Reading · American · ৩০০০ শব্দ' },
    { id: 'spoken_grammar', label: '🗣️ Spoken ও Grammar', sub: 'মাসিক ও ৩-মাসের স্পোকেন + গ্রামার' },
    { id: 'ielts_all', label: '🎓 IELTS AI ও অল-ইন-ওয়ান', sub: 'Cambridge 9–20 + AI Evaluator + সব কোর্স' },
];

function resolveInitialPlan(param: string | null): PlanId {
    if (param && param in PLANS) return param as PlanId;
    if (param === 'grammar_pro') return 'spoken';
    return 'starter_combo';
}

function PaymentContent() {
    const searchParams = useSearchParams();
    const required = searchParams.get('required');
    const planParam = searchParams.get('plan');

    const initialPlan = resolveInitialPlan(planParam || required);
    const [selectedPlan, setSelectedPlan] = useState<PlanId>(initialPlan);
    const [activeTab, setActiveTab] = useState<CategoryTab>(PLANS[initialPlan].category);
    const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('error');

    const plan = PLANS[selectedPlan];
    const visiblePlans = (Object.values(PLANS) as Array<(typeof PLANS)[PlanId]>).filter(
        (p) => p.category === activeTab
    );

    const handleTabChange = (tab: CategoryTab) => {
        setActiveTab(tab);
        const firstInTab = (Object.values(PLANS) as Array<(typeof PLANS)[PlanId]>).find(
            (p) => p.category === tab
        );
        if (firstInTab && PLANS[selectedPlan].category !== tab) {
            setSelectedPlan(firstInTab.id);
        }
    };

    const submitPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const res = await fetch('/api/payment/eps/init', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    kind: 'subscription',
                    plan: selectedPlan,
                    amount: plan.price,
                    customerName: form.name,
                    customerEmail: form.email,
                    customerPhone: form.phone || '01700000000',
                    password: form.password,
                    productName: plan.name,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.redirectUrl) {
                setMessageType('error');
                setMessage(data.error || 'EPS পেমেন্ট গেটওয়ে চালু করা যায়নি।');
                return;
            }
            window.location.href = data.redirectUrl;
        } catch {
            setMessageType('error');
            setMessage('Network সমস্যা। আবার চেষ্টা করুন।');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <Navbar dark />

            {/* Crimson + Deep Navy Header */}
            <div className="bg-gradient-to-br from-slate-950 via-[#220911] to-red-950 px-4 sm:px-6 py-8 sm:py-10 border-b border-red-900/40">
                <div className="mx-auto max-w-5xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                            href="/starter"
                            className="inline-flex items-center gap-1.5 text-red-200 hover:text-white text-xs font-bold transition"
                        >
                            <ChevronLeft size={15} /> Starter / হোম
                        </Link>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/25 border border-red-400/40 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-red-200">
                            <ShieldCheck size={12} /> Verified EPS Auto-Activation
                        </span>
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                        সহজ ৩ ধাপে সঠিক{' '}
                        <span className="text-red-400">প্যাকেজ ও মূল্য</span> বেছে নিন
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                        bKash, Nagad, Rocket বা Card-এ অনলাইন পেমেন্ট সফল হওয়ার সাথে সাথেই আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি ও কোর্স অটো আনলক হয়ে যাবে।
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
                {required && (
                    <div className="rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-bold text-red-900 flex items-center gap-2">
                        <Lock size={16} className="text-red-600 shrink-0" />
                        <span>এই প্রিমিয়াম ফিচারটি আনলক করতে নিচ থেকে আপনার পছন্দের প্যাকটি সিলেক্ট করুন।</span>
                    </div>
                )}

                {/* 3 Clean Category Tabs */}
                <div className="grid sm:grid-cols-3 gap-2.5">
                    {TABS.map((t) => {
                        const isActive = activeTab === t.id;
                        return (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => handleTabChange(t.id)}
                                className={`text-left rounded-2xl border-2 p-3.5 sm:p-4 transition cursor-pointer ${
                                    isActive
                                        ? 'border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/20'
                                        : 'border-slate-200 bg-white hover:border-red-300 text-slate-900'
                                }`}
                            >
                                <p className="text-xs sm:text-sm font-black">{t.label}</p>
                                <p
                                    className={`text-[11px] font-medium mt-0.5 ${
                                        isActive ? 'text-red-100' : 'text-slate-500'
                                    }`}
                                >
                                    {t.sub}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {/* Visible Plan Cards for Selected Category */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {visiblePlans.map((p) => {
                        const isSelected = selectedPlan === p.id;
                        return (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => setSelectedPlan(p.id)}
                                className={`text-left rounded-3xl border-2 p-5 transition flex flex-col justify-between cursor-pointer ${
                                    isSelected
                                        ? 'border-red-600 bg-red-50/60 ring-2 ring-red-500/30 shadow-md'
                                        : 'border-slate-200 bg-white hover:border-red-300'
                                }`}
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        {p.badge && (
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                                                    p.featured
                                                        ? 'bg-red-600 text-white'
                                                        : 'bg-red-100 text-red-800'
                                                }`}
                                            >
                                                {p.featured && <Crown size={10} />}
                                                {p.badge}
                                            </span>
                                        )}
                                        <div
                                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                                isSelected ? 'border-red-600 bg-red-600' : 'border-slate-300'
                                            }`}
                                        >
                                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                                        </div>
                                    </div>

                                    <p className="font-black text-slate-900 text-base sm:text-lg leading-snug">
                                        {p.name}
                                    </p>
                                    <div className="mt-1.5 flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-red-600">৳{p.price}</span>
                                        <span className="text-slate-700 text-xs font-bold">{p.periodLabel}</span>
                                        <span className="text-slate-400 text-xs line-through">৳{p.original}</span>
                                    </div>

                                    <ul className="mt-4 space-y-2">
                                        {p.features.map((f, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                                                <CheckCircle2 size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                                                <span>{f.text}</span>
                                            </li>
                                        ))}
                                        {p.notIncluded.map((f, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
                                                <Lock size={12} className="mt-0.5 shrink-0" />
                                                <span>{f}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div
                                    className={`mt-4 w-full rounded-xl py-2 text-center text-xs font-black transition ${
                                        isSelected
                                            ? 'bg-red-600 text-white'
                                            : 'bg-slate-100 text-slate-700'
                                    }`}
                                >
                                    {isSelected ? '✓ নির্বাচিত হয়েছে' : 'এটি সিলেক্ট করুন'}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Checkout + Payment Info */}
                <div className="grid gap-5 lg:grid-cols-2 pt-2">
                    {/* Summary & EPS */}
                    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-full bg-red-600 text-white text-xs font-black flex items-center justify-center">
                                ১
                            </span>
                            <h3 className="font-black text-slate-900">নির্বাচিত প্যাকেজ ও পেমেন্ট মাধ্যম</h3>
                        </div>

                        <div className="rounded-2xl bg-red-50/70 border border-red-200 p-4 space-y-2">
                            <div className="flex justify-between text-xs sm:text-sm">
                                <span className="text-slate-600 font-bold">প্যাকেজ:</span>
                                <span className="font-black text-slate-900 text-right">{plan.name}</span>
                            </div>
                            <div className="flex justify-between text-xs sm:text-sm">
                                <span className="text-slate-600 font-bold">মেয়াদ:</span>
                                <span className="font-bold text-slate-800">{plan.periodLabel.replace('/', '')}</span>
                            </div>
                            <div className="flex justify-between items-baseline pt-2 border-t border-red-200">
                                <span className="text-sm font-black text-slate-900">মোট প্রদেয়:</span>
                                <span className="text-2xl font-black text-red-600">৳{plan.price}</span>
                            </div>
                        </div>

                        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5 text-xs text-emerald-950">
                            <p className="font-black text-emerald-800 text-sm">
                                ⚡ ইনস্ট্যান্ট অটো-অ্যাক্টিভেশন (EPS Gateway)
                            </p>
                            <p>
                                Visa, Mastercard, bKash, Nagad, Rocket বা ব্যাংক দিয়ে পেমেন্ট সম্পন্ন হওয়ার সাথে সাথেই কোর্স আনলক হয়ে যাবে!
                            </p>
                            <img
                                src="/images/eps/checkout-pay-with-eps.png"
                                alt="Pay securely with EPS"
                                className="w-full max-w-xs h-auto rounded-lg border border-emerald-200 bg-white p-1"
                            />
                        </div>
                    </div>

                    {/* Account & Checkout Form */}
                    <form onSubmit={submitPayment} className="rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-6 space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-full bg-red-600 text-white text-xs font-black flex items-center justify-center">
                                ২
                            </span>
                            <h3 className="font-black text-slate-900">আপনার তথ্য দিয়ে পেমেন্ট করুন</h3>
                        </div>

                        <div className="space-y-3">
                            <input
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                placeholder="আপনার সম্পূর্ণ নাম *"
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                required
                            />
                            <input
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                placeholder="মোবাইল / WhatsApp নম্বর *"
                                type="tel"
                                value={form.phone}
                                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                                required
                            />
                            <input
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                placeholder="আপনার Email (এটিই লগইন আইডি হবে) *"
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                                required
                            />
                            <input
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                placeholder="অ্যাকাউন্ট পাসওয়ার্ড (নতুন হলে কমপক্ষে ৬ অক্ষর) *"
                                type="password"
                                value={form.password}
                                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                                required
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-2xl px-4 py-3.5 text-sm font-black text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-600/25 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer transition active:scale-[0.99]"
                            >
                                {loading ? 'প্রসেস হচ্ছে...' : `⚡ ৳${plan.price} অনলাইন পেমেন্ট করুন →`}
                            </button>
                        </div>

                        {message && (
                            <div
                                className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-bold ${
                                    messageType === 'success'
                                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                        : 'bg-rose-50 border border-rose-200 text-rose-700'
                                }`}
                            >
                                {message}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function PaymentPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-red-700 text-sm font-black">
                    প্যাকেজ তালিকা লোড হচ্ছে...
                </div>
            }
        >
            <PaymentContent />
        </Suspense>
    );
}
