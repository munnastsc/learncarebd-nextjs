'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    Compass,
    ExternalLink,
    KeyRound,
    Lock,
    Sparkles,
    Volume2,
} from 'lucide-react';
import IpaCoursePreviewWidget from '../../../components/IpaCoursePreviewWidget';
import IpaPaymentSection from '../../../components/IpaPaymentSection';

type TabKey = 'studio' | 'explorer' | 'book';

const TAB_CONFIG: Record<TabKey, { label: string; src: string }> = {
    studio: {
        label: '🎙️ ৪৪ IPA 3D Studio ও ৫ গেম',
        src: '/ipa-master/index.html',
    },
    explorer: {
        label: '🧩 44 IPA Classifier',
        src: '/ipa-master/ipa-explorer.html',
    },
    book: {
        label: '📖 ৭৮ পৃষ্ঠার বই (Audio)',
        src: '/ipa-master/LearnCare-IPA-44-Phonetics-Master-Book.html',
    },
};

export default function IpaPhoneticsDashboardPage() {
    const [loading, setLoading] = useState(true);
    const [unlocked, setUnlocked] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>('studio');

    useEffect(() => {
        fetch('/api/account/me', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then((acc) => {
                if (acc?.loggedIn) {
                    const activeIds: string[] = acc.activeProductIds || [];
                    if (activeIds.includes('ipa_phonetics')) {
                        setUnlocked(true);
                    }
                    const pendingPay = (acc.payments || []).some(
                        (p: any) => p.plan === 'ipa_phonetics' && p.status === 'PENDING'
                    );
                    const pendingBook = (acc.bookOrders || []).some(
                        (b: any) => b.digitalProductId === 'ipa_phonetics' && !b.digitalUnlocked
                    );
                    setIsPending(pendingPay || pendingBook);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center gap-3 text-slate-700">
                <div className="w-9 h-9 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-bold text-slate-600">IPA Phonetics Master কোর্স লোড হচ্ছে...</p>
            </div>
        );
    }

    if (unlocked) {
        const current = TAB_CONFIG[activeTab];
        return (
            <div className="flex flex-col h-[100dvh] w-full bg-[#FAF9F6] overflow-hidden">
                <header className="flex-shrink-0 border-b border-red-100 bg-[#FAF9F6] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <Link
                            href="/dashboard/account"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-red-700 hover:border-red-300 transition shrink-0"
                        >
                            <ArrowLeft size={14} />
                            <span className="hidden sm:inline">অ্যাকাউন্ট</span>
                        </Link>
                        <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 uppercase">
                                <CheckCircle2 size={11} /> Lifetime Unlocked
                            </span>
                            <h1 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                                IPA 44 Sounds &amp; British Phonetics Master
                            </h1>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {(Object.keys(TAB_CONFIG) as TabKey[]).map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveTab(key)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                                    activeTab === key
                                        ? 'bg-red-600 text-white shadow-xs'
                                        : 'bg-white border border-slate-200 text-slate-700 hover:border-red-300 hover:text-red-700'
                                }`}
                            >
                                {TAB_CONFIG[key].label}
                            </button>
                        ))}
                        <a
                            href={current.src}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-red-700 hover:border-red-300 transition"
                            title="নতুন ফুল স্ক্রিন ট্যাবে খুলুন"
                        >
                            <ExternalLink size={14} />
                        </a>
                    </div>
                </header>

                <div className="relative flex-1 w-full bg-[#FAF9F6]">
                    <iframe
                        key={current.src}
                        src={current.src}
                        title={current.label}
                        className="w-full h-full border-0"
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-20">
            <header className="border-b border-red-100 bg-white px-4 sm:px-6 py-3">
                <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/courses/ipa-phonetics-master"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-700 transition"
                        >
                            <ArrowLeft size={14} />
                            <span>কোর্স পেজ</span>
                        </Link>
                        <div>
                            <p className="text-[10px] font-black text-red-600 uppercase">Preview Mode · ৬টি ধ্বনি ফ্রি</p>
                            <h1 className="text-sm sm:text-base font-black text-slate-900">
                                IPA 44 Sounds &amp; British Phonetics Master
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/dashboard/account"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black hover:bg-amber-100 transition"
                        >
                            <KeyRound size={13} /> কোড রিডিম
                        </Link>
                        <a
                            href="#buy"
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black transition shadow-xs"
                        >
                            🔓 আনলক (৳১৯৯)
                        </a>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 space-y-6">
                {isPending && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm font-bold text-amber-900">
                        ⏳ আপনার IPA Phonetics Master পেমেন্ট/বই অর্ডারটি অ্যাপ্রুভাল প্রক্রিয়াধীন আছে। কনফার্ম হওয়ার সাথে সাথেই পূর্ণ ৪৪টি ধ্বনি, 44 Classifier ও ৭৮ পৃষ্ঠার বই এখানে আনলক হয়ে যাবে!
                    </div>
                )}

                <div className="rounded-3xl bg-gradient-to-r from-slate-950 via-[#450A0A] to-[#88131B] text-white p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-black text-amber-200 uppercase">
                            <Lock size={11} /> প্রিভিউ মোড চালু (৬/৪৪ IPA ফ্রি)
                        </span>
                        <h2 className="text-lg sm:text-2xl font-black">
                            সম্পূর্ণ ৪৪টি IPA, ৮৮০ শব্দ, ৫টি গেম ও ৭৮ পাতার বই আনলক করুন!
                        </h2>
                        <p className="text-xs text-red-100">
                            অনলাইন Lifetime প্যাক মাত্র ৳১৯৯ টাকা অথবা ৭৮ পৃষ্ঠার প্রিন্টেড বই ৳৫৫০ টাকায় অর্ডার করলে পুরো কোর্স ফ্রি আনলক হয়।
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                        <a
                            href="#buy"
                            className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 text-xs font-black transition"
                        >
                            এখনই পেমেন্ট ও আনলক (৳১৯৯) ↓
                        </a>
                        <Link
                            href="/dashboard/payment?plan=ipa_phonetics"
                            className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-2.5 text-xs font-black transition"
                        >
                            মেইন পেমেন্ট পেজ
                        </Link>
                    </div>
                </div>

                {/* Module Summary Cards */}
                <div className="grid sm:grid-cols-3 gap-3.5">
                    <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
                        <Volume2 className="text-red-600 shrink-0" size={22} />
                        <div>
                            <p className="text-xs font-black text-slate-900">৪৪টি IPA 3D Studio</p>
                            <p className="text-[11px] text-slate-500 font-semibold">আগে → সময় → পর 3D চিত্র + ৮৮০ শব্দ</p>
                        </div>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
                        <Compass className="text-teal-700 shrink-0" size={22} />
                        <div>
                            <p className="text-xs font-black text-slate-900">44 IPA Classifier + ৫ গেম</p>
                            <p className="text-[11px] text-slate-500 font-semibold">Same Pairs, Voiced/Voiceless ও Decoder</p>
                        </div>
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
                        <BookOpen className="text-amber-600 shrink-0" size={22} />
                        <div>
                            <p className="text-xs font-black text-slate-900">৭৮ পৃষ্ঠার মাস্টার Book</p>
                            <p className="text-[11px] text-slate-500 font-semibold">ক্লিক-অডিও ও প্রিন্ট রেডি A4 সংস্করণ</p>
                        </div>
                    </div>
                </div>

                <IpaCoursePreviewWidget buyHref="#buy" />

                <IpaPaymentSection onUnlocked={() => setUnlocked(true)} />
            </main>
        </div>
    );
}
