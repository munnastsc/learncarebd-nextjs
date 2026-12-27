'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import IpaCoursePreviewWidget from '../../../components/IpaCoursePreviewWidget';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Gamepad2,
    GraduationCap,
    Headphones,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';

type BuyOption = 'online_course' | 'printed_book';

const COURSE_MODULES = [
    {
        num: 'Module 01',
        title: 'Phonics vs Phonetics & 3D Vocal Anatomy',
        titleBn: 'আন্তর্জাতিক ধ্বনিতত্ত্ব, বাকযন্ত্রের 3D গঠন, Voiced বনাম Voiceless ও ১৩ বর্ণের ভুল সংশোধন',
        pages: 'Pages 5–8',
    },
    {
        num: 'Module 02',
        title: '12 Pure Vowels (Monophthongs) + 240 Words',
        titleBn: '১২টি একক স্বরধ্বনি (/iː, ɪ, ʊ, uː, e, ə, ɜː, ɔː, æ, ʌ, ɑː, ɒ/) ও ২৪০টি অডিও শব্দ',
        pages: 'Pages 9–20',
    },
    {
        num: 'Module 03',
        title: '8 Diphthongs (Gliding Vowels) + 160 Words',
        titleBn: '৮টি যৌগিক স্বরধ্বনি (/ɪə, eɪ, ʊə, ɔɪ, əʊ, eə, aɪ, aʊ/) ও ১৬০টি অডিও শব্দ',
        pages: 'Pages 21–28',
    },
    {
        num: 'Module 04',
        title: '24 Consonants (Plosives, Fricatives & Glides)',
        titleBn: '৬ Plosive, ২ Affricate, ৯ Fricative (/f, v, θ, ð, ʃ, ʒ/), ৩ Nasal ও ৪ Glide + ৪৮০ শব্দ',
        pages: 'Pages 29–52',
    },
    {
        num: 'Module 05–06',
        title: 'Bengali Traps, Aspiration & Word/Sentence Stress',
        titleBn: 'বাঙালিদের কমন ভুল, /pʰ, tʰ, kʰ/ ফুঁ, -ed/-s সূত্র, Noun-Verb Stress ও Weak Forms',
        pages: 'Pages 53–68',
    },
    {
        num: 'Module 07–08',
        title: 'Connected Speech, UK vs US & Intonation',
        titleBn: 'Linking, Elision, Glottal Stop, ব্রিটিশ বনাম আমেরিকান পার্থক্য, Rising/Falling সুর ও ফাইনাল টেস্ট',
        pages: 'Pages 69–78',
    },
];

export default function IpaPhoneticsLandingClient() {
    const [buyOption, setBuyOption] = useState<BuyOption>('online_course');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const handlePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!name.trim() || !phone.trim() || !email.trim()) {
            setErrorMsg('আপনার নাম, মোবাইল নম্বর এবং ইমেইল অবশ্যই পূরণ করুন।');
            return;
        }

        if (buyOption === 'online_course' && !transactionId.trim()) {
            setErrorMsg('০১৭১৪৭৪০৪৩০ নম্বরে ৳১৯৯ টাকা পেমেন্ট করে Transaction ID (TxID) দিন।');
            return;
        }

        if (buyOption === 'printed_book' && !address.trim()) {
            setErrorMsg('৭৮ পৃষ্ঠার প্রিন্টেড বই কুরিয়ারের সম্পূর্ণ ঠিকানা লিখুন।');
            return;
        }

        setSubmitting(true);
        try {
            if (buyOption === 'online_course') {
                const res = await fetch('/api/subscription/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        transactionId: transactionId.trim().toUpperCase(),
                        amount: 199,
                        plan: 'ipa_phonetics',
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'অর্ডার জমা দেওয়া যায়নি।');
                } else {
                    setSuccessMsg(
                        data.instantActivation
                            ? '🎉 পেমেন্ট ভেরিফাই হয়েছে! আপনার IPA 44 Sounds & Phonetics কোর্স আনলক হয়ে গেছে!'
                            : '✅ আপনার পেমেন্ট অনুরোধ জমা হয়েছে ও অ্যাকাউন্ট লগইন হয়েছে! অ্যাপ্রুভ হওয়ার সাথে সাথেই সম্পূর্ণ IPA কোর্স আনলক হবে।'
                    );
                }
            } else {
                const res = await fetch('/api/book-orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        bookId: '',
                        bookSlug: 'ipa-phonetics-master',
                        bookTitle: 'IPA 44 Sounds & British Phonetics Master Book (78 Pages + Free Online Course)',
                        digitalProductId: 'ipa_phonetics',
                        customerName: name.trim(),
                        phone: phone.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        address: address.trim(),
                        totalAmount: 550,
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'বই অর্ডার করা যায়নি।');
                } else {
                    setSuccessMsg(
                        '✅ ৭৮ পৃষ্ঠার প্রিন্টেড বইয়ের অর্ডার সফল হয়েছে ও অ্যাকাউন্ট লগইন হয়েছে! বই ডেলিভারির সাথে সাথে অনলাইন 3D IPA কোর্স ও অডিও পোর্টাল ফ্রি আনলক হবে।'
                    );
                }
            }
        } catch {
            setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            {/* Top Offer Strip */}
            <div className="bg-gradient-to-r from-red-700 via-rose-600 to-amber-600 text-white px-4 py-2 text-center text-xs sm:text-sm font-black shadow-xs">
                🎙️ নতুন লঞ্চ অফার: অনলাইন IPA ৪৪ কোর্স + ৭৮ পাতার ইন্টারেক্টিভ বই ৳৫৫০ → মাত্র ৳১৯৯ (Lifetime Access)
            </div>

            {/* Crimson-Slate Pro Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#3B0A10] to-[#0F3D3E] text-white px-4 sm:px-6 py-10 sm:py-16 border-b border-red-900/40">
                <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-red-600/20 rounded-full blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl" />

                <div className="mx-auto max-w-7xl grid lg:grid-cols-12 gap-8 items-center relative z-10">
                    <div className="lg:col-span-7 space-y-5">
                        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-red-500/20 px-3.5 py-1 text-[11px] font-black text-amber-200 uppercase">
                            <Sparkles size={13} className="text-amber-300" />
                            <span>44 British RP Sounds • 3D Mouth Diagrams • 78-Page Course</span>
                        </div>

                        <h1 className="text-2xl sm:text-5xl font-black leading-[1.15]">
                            IPA 44 Sounds &amp;{' '}
                            <span className="bg-gradient-to-r from-amber-300 via-rose-300 to-teal-300 bg-clip-text text-transparent">
                                British Phonetics Master Course
                            </span>
                        </h1>

                        <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                            ডিকশনারির যেকোনো শব্দের IPA সিম্বল পড়ে নিজেই খাঁটি ব্রিটিশ উচ্চারণে কথা বলুন! ৪৪টি ধ্বনি, প্রতিটি ধ্বনির ৩-ধাপের 3D মুখ-জিহ্বা চিত্র, ৮৮০টি স্টুডিও অডিও শব্দ, Stress, Intonation ও ৫টি Practice গেম।
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                                href="#buy"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white px-5 py-3.5 text-xs sm:text-sm font-black shadow-lg shadow-red-950/50 transition"
                            >
                                💳 কোর্স / বই অর্ডার করুন (৳১৯৯ / ৳৫৫০) <ArrowRight size={15} />
                            </a>
                            <a
                                href="#demo"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white text-slate-950 hover:bg-amber-50 px-5 py-3.5 text-xs sm:text-sm font-black shadow-md transition"
                            >
                                🧪 ৬টি ধ্বনির ফ্রি ডেমো দেখুন
                            </a>
                            <Link
                                href="/dashboard/ipa-phonetics"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-3.5 text-xs sm:text-sm font-black transition"
                            >
                                <GraduationCap size={16} /> কোর্স ওয়ার্কস্পেস
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                            {[
                                { k: '৪৪ IPA', v: '১২ Mono • ৮ Diph • ২৪ Cons' },
                                { k: '৪৪টি 3D আর্ট', v: 'আগে → সময় → পর চিত্র' },
                                { k: '৮৮০ শব্দ', v: 'খাঁটি UK স্টুডিও অডিও' },
                                { k: '৭৮ পৃষ্ঠা', v: '৮ মডিউল + ৫ Practice গেম' },
                            ].map((st) => (
                                <div key={st.k} className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5">
                                    <p className="text-base sm:text-xl font-black text-amber-300 leading-none">{st.k}</p>
                                    <p className="text-[10px] sm:text-[11px] font-bold text-slate-200 mt-1">{st.v}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Hero Faceless 3D Vocal Anatomy Visual */}
                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border-2 border-red-400/35 bg-white p-3.5 shadow-2xl space-y-2.5">
                            <img
                                src="/ipa-master/assets/mouth_3d/anatomy_master.png"
                                alt="3D Human Speech Organs Anatomy for IPA 44 Sounds"
                                className="w-full rounded-2xl object-contain bg-[#FAF9F6] border border-slate-200"
                            />
                            <div className="flex items-center justify-between px-2 text-xs font-black text-slate-800">
                                <span>👄 3D Speech Organ Articulation</span>
                                <span className="text-red-600">৳১৯৯ Online · ৳৫৫০ Print</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-3.5 sm:px-6 py-10 space-y-12">
                {/* 8-Module Course Curriculum */}
                <section className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <span className="inline-block rounded-full bg-red-50 border border-red-200 text-red-700 px-3 py-0.5 text-[11px] font-black uppercase">
                                📚 সম্পূর্ণ ৮-মডিউল কারিকুলাম (৭৮ পৃষ্ঠা)
                            </span>
                            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mt-1">
                                এই কোর্সে যা যা শিখবেন
                            </h2>
                        </div>
                        <span className="text-xs font-bold text-slate-500">
                            স্কুল-কলেজ-ভার্সিটি, IELTS ও Spoken English শিক্ষার্থীদের জন্য
                        </span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {COURSE_MODULES.map((m) => (
                            <div
                                key={m.num}
                                className="rounded-2xl border border-slate-200 hover:border-red-300 bg-white p-5 shadow-2xs space-y-2 transition"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-lg bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 text-[11px] font-black">
                                        {m.num}
                                    </span>
                                    <span className="text-[11px] font-bold text-teal-700">{m.pages}</span>
                                </div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">{m.title}</h3>
                                <p className="text-xs font-medium text-slate-600 leading-relaxed">{m.titleBn}</p>
                            </div>
                        ))}
                    </div>

                    {/* Feature Highlight Bar */}
                    <div className="grid sm:grid-cols-3 gap-3.5">
                        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                                <Headphones size={20} />
                            </div>
                            <div>
                                <p className="text-xs sm:text-sm font-black text-slate-900">৪৪ ধ্বনি + ৮৮০ শব্দ Audio</p>
                                <p className="text-[11px] font-semibold text-slate-500">খাঁটি ব্রিটিশ স্টুডিও MP3 উচ্চারণ</p>
                            </div>
                        </div>
                        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                                <Gamepad2 size={20} />
                            </div>
                            <div>
                                <p className="text-xs sm:text-sm font-black text-slate-900">৫টি Interactive Practice গেম</p>
                                <p className="text-[11px] font-semibold text-slate-500">Minimal Pairs, IPA Decoder, Stress &amp; UK/US</p>
                            </div>
                        </div>
                        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                                <BookOpen size={20} />
                            </div>
                            <div>
                                <p className="text-xs sm:text-sm font-black text-slate-900">৭৮ পৃষ্ঠার প্রিন্টেড ও ডিজিটাল বই</p>
                                <p className="text-[11px] font-semibold text-slate-500">বই কিনলে অনলাইন কোর্স সম্পূর্ণ ফ্রি!</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Embedded Live Free Preview Section */}
                <section id="demo" className="scroll-mt-20">
                    <IpaCoursePreviewWidget buyHref="#buy" />
                </section>

                {/* Payment & Order Section */}
                <section id="buy" className="scroll-mt-20 rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-8 shadow-md">
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-5 space-y-5">
                            <div>
                                <span className="inline-block rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    💳 সরাসরি পেমেন্ট ও ভর্তি
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                                    প্যাকেজ নির্বাচন ও অর্ডার করুন
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                    অর্ডার করার সাথে সাথেই আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি ও লগইন হয়ে যাবে।
                                </p>
                            </div>

                            <div className="space-y-3">
                                <button
                                    type="button"
                                    onClick={() => setBuyOption('online_course')}
                                    className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                        buyOption === 'online_course'
                                            ? 'border-red-600 bg-red-50/50 shadow-sm'
                                            : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black text-slate-900">
                                            🎙️ Online IPA 44 Master Course (Lifetime)
                                        </span>
                                        <div className="text-right">
                                            <span className="text-xs line-through text-slate-400 mr-1.5">৳৫৫০</span>
                                            <span className="text-xl font-black text-red-600">৳১৯৯</span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">
                                        ৪৪ ধ্বনি 3D স্টুডিও, ৪৪ IPA Classifier, ৮৮০ শব্দ অডিও, ৫টি কুইজ গেম ও ৭৮ পৃষ্ঠার ইন্টারেক্টিভ ডিজিটাল বই।
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setBuyOption('printed_book')}
                                    className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                        buyOption === 'printed_book'
                                            ? 'border-teal-700 bg-teal-50/50 shadow-sm'
                                            : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black text-slate-900">
                                            📕 ৭৮ পৃষ্ঠার রঙিন প্রিন্টেড বই + ফ্রি অনলাইন কোর্স
                                        </span>
                                        <span className="text-xl font-black text-teal-700">৳৫৫০</span>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">
                                        সারা বাংলাদেশে কুরিয়ারে ৭৮ পৃষ্ঠার রঙিন বই ডেলিভারি + অনলাইন 3D IPA ল্যাব ও অডিও সম্পূর্ণ ফ্রি!
                                    </p>
                                </button>
                            </div>

                            {buyOption === 'online_course' && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
                                    <p className="font-black">📲 পেমেন্ট নম্বর (bKash / Nagad / Rocket):</p>
                                    <p className="text-lg font-black text-red-700 tracking-wide">01714740430</p>
                                    <p>
                                        ৳১৯৯ টাকা Send Money করে নিচের ফর্মে <strong>Transaction ID (TxID)</strong> দিন। অ্যাডমিন যাচাইয়ের পরপরই কোর্স আনলক হবে (বা Webhook ম্যাচ করলে সাথে সাথেই আনলক)।
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="lg:col-span-7 bg-[#FAF9F6] rounded-3xl border border-slate-200 p-5 sm:p-7">
                            {successMsg ? (
                                <div className="text-center py-6 space-y-4">
                                    <CheckCircle2 size={56} className="text-emerald-600 mx-auto" />
                                    <h3 className="text-lg sm:text-xl font-black text-slate-900">{successMsg}</h3>
                                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                                        <Link
                                            href="/dashboard/ipa-phonetics"
                                            className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-3 text-xs font-black transition"
                                        >
                                            IPA 44 কোর্স ওয়ার্কস্পেস খুলুন →
                                        </Link>
                                        <Link
                                            href="/dashboard/account"
                                            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 text-xs font-black transition"
                                        >
                                            আমার অ্যাকাউন্ট দেখুন →
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handlePurchase} className="space-y-4">
                                    <h3 className="text-lg font-black text-slate-900">
                                        {buyOption === 'online_course'
                                            ? 'এনরোল ফর্ম — Online IPA 44 Master Course (৳১৯৯)'
                                            : 'অর্ডার ফর্ম — ৭৮ পৃষ্ঠার প্রিন্টেড বই + ফ্রি কোর্স (৳৫৫০)'}
                                    </h3>

                                    {errorMsg && (
                                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700">
                                            {errorMsg}
                                        </div>
                                    )}

                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">আপনার নাম *</label>
                                            <input
                                                type="text"
                                                required
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="যেমন: Tanvir Hasan"
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল / WhatsApp নম্বর *</label>
                                            <input
                                                type="tel"
                                                required
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                placeholder="017XXXXXXXX"
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">ইমেইল (লগইন আইডি) *</label>
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="student@gmail.com"
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">অ্যাকাউন্ট পাসওয়ার্ড *</label>
                                            <input
                                                type="password"
                                                required
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="কমপক্ষে ৬ অক্ষর"
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            />
                                        </div>
                                    </div>

                                    {buyOption === 'online_course' ? (
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                bKash / Nagad / Rocket Transaction ID (TxID) *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={transactionId}
                                                onChange={(e) => setTransactionId(e.target.value)}
                                                placeholder="যেমন: BKA8X92K10"
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold uppercase outline-none focus:border-red-500"
                                            />
                                        </div>
                                    ) : (
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                কুরিয়ার ডেলিভারি ঠিকানা (জেলা, থানা ও বাসা/রাস্তা) *
                                            </label>
                                            <textarea
                                                rows={3}
                                                required
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder="পুরো ঠিকানা লিখুন..."
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                                            />
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full rounded-2xl bg-red-600 hover:bg-red-700 text-white py-3.5 text-sm font-black shadow-md transition cursor-pointer disabled:opacity-60"
                                    >
                                        {submitting
                                            ? 'প্রসেস হচ্ছে...'
                                            : buyOption === 'online_course'
                                              ? '✅ ৳১৯৯ পেমেন্ট কনফার্ম ও কোর্স নিন →'
                                              : '📦 ৳৫৫০ প্রিন্টেড বই + ফ্রি কোর্স অর্ডার করুন →'}
                                    </button>

                                    <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 font-bold">
                                        <ShieldCheck size={14} className="text-emerald-600" />
                                        <span>যেকোনো সহায়তায় WhatsApp: 01714740430</span>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
