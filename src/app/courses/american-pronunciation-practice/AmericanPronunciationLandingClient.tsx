'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AmericanPronunciationPaymentSection from '../../../components/AmericanPronunciationPaymentSection';
import {
    ArrowRight,
    CheckCircle2,
    FileText,
    GraduationCap,
    Headphones,
    Mic,
    Sparkles,
    Video,
    Volume2,
} from 'lucide-react';

const PHASES = [
    {
        num: 'Phase 01 · Modules 001–19',
        title: 'Sound Cheat Sheet & Tough American Consonants',
        titleBn: 'IPA মাস্টার চার্ট, D vs TH (voiced/voiceless), V vs W, P/T/K Aspiration, N vs NG, R vs L ও R vs W',
        highlights: ['21 Modules', 'TH Tongue Placement', 'V vs W Lip Control', 'R vs L Clarity'],
        badge: 'Free Demo Included',
    },
    {
        num: 'Phase 02 · Modules 20–50',
        title: 'R-Colored Vowels, T-Flap, ED Rules & Consonant Blends',
        titleBn: 'ER/AR/OR/AIR/EAR/IRE ধ্বনি, T Deletion ও American Flap-T (water), -ED (/t, d, ɪd/) ও ২-৪ অক্ষরের Consonant Blends',
        highlights: ['31 Modules', 'Flap T & Deletion', '-ED Ending Rules', '3–4 Consonant Blends'],
        badge: 'Core Mastery',
    },
    {
        num: 'Phase 03 · Modules 51–92',
        title: 'American Vowels, Schwa (/ə/) & Tricky Spellings',
        titleBn: 'IH vs EE, AA vs AH, Schwa (/ə/), OO vs ʊ, Diphthongs (/aɪ, eɪ/), Silent Letters, Ough বানান ও Syllabic L/N',
        highlights: ['42 Modules', 'Schwa Reductions', 'Vowel Contrasts', 'Silent Letters'],
        badge: 'Deep Accent',
    },
    {
        num: 'Phase 04 · Modules 93–109',
        title: 'Stress, Linking, Reductions & Interview Fluency',
        titleBn: 'Content Stress, Syllable Stress, Rising/Falling Intonation, Phrasing, Consonant-Vowel Linking, Reductions, Interview Phrases ও Self-Assessment',
        highlights: ['16 Modules', 'Native Linking', 'Interview Phrases', 'Self Assessment'],
        badge: 'Pro Fluency',
    },
];

const DEMO_PAIRS = [
    { left: 'Dan', right: 'than', rule: 'D-তে জিহ্বা ওপরের মাড়িতে, Voiced TH-এ জিহ্বা দুই দাঁতের মাঝে।' },
    { left: 'day', right: 'they', rule: 'দুটোতেই গলায় ভাইব্রেশন থাকবে, শুধু বাতাস ছাড়ার অবস্থান আলাদা।' },
    { left: 'vest', right: 'west', rule: 'V-তে নিচের ঠোঁট ও ওপরের দাঁত ছোঁবে; W-তে ঠোঁট গোল থাকবে।' },
    { left: 'right', right: 'light', rule: 'American R-এ জিহ্বা তালু স্পর্শ করবে না; L-এ জিহ্বার ডগা তালু ছোঁবে।' },
    { left: 'bit', right: 'beat', rule: 'Short IH (/ɪ/) দ্রুত ছাড়ুন, Long EE (/i/) টেনে হাসি-ভঙ্গিতে বলুন।' },
    { left: 'want to', right: 'wanna', rule: 'Connected Speech Reduction — দ্রুত আমেরিকান কথায় স্বতঃস্ফূর্ত ফ্লো।' },
];

function speakUs(text: string, rate = 0.9) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const usVoice = voices.find((v) => v.lang === 'en-US') || voices.find((v) => v.lang.startsWith('en'));
    if (usVoice) u.voice = usVoice;
    window.speechSynthesis.speak(u);
}

export default function AmericanPronunciationLandingClient() {
    const [activePairIdx, setActivePairIdx] = useState(0);
    const activePair = DEMO_PAIRS[activePairIdx];

    return (
        <>
            {/* Top Offer Strip */}
            <div className="bg-gradient-to-r from-red-700 via-rose-600 to-indigo-700 text-white px-4 py-2 text-center text-xs sm:text-sm font-black shadow-xs">
                🇺🇸 নতুন ইন্টারঅ্যাক্টিভ কোর্স: American Pronunciation Practice (১১০ মডিউল + ৩৭৪ লেসন + Audio/Video) — ৳১,২০০ → মাত্র ৳২৯৯ (Lifetime)
            </div>

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#171238] to-[#581018] text-white px-4 sm:px-6 py-10 sm:py-16 border-b border-indigo-900/40">
                <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 bg-red-600/20 rounded-full blur-3xl" />

                <div className="mx-auto max-w-7xl grid lg:grid-cols-12 gap-8 items-center relative z-10">
                    <div className="lg:col-span-7 space-y-5">
                        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-3.5 py-1 text-[11px] font-black text-amber-200 uppercase">
                            <Sparkles size={13} className="text-amber-300" />
                            <span>110 Modules • 374 Lessons • 71 Videos • 365 Audios</span>
                        </div>

                        <h1 className="text-2xl sm:text-5xl font-black leading-[1.15]">
                            American Pronunciation{' '}
                            <span className="bg-gradient-to-r from-amber-300 via-rose-300 to-sky-300 bg-clip-text text-transparent">
                                Practice Mastery
                            </span>
                        </h1>

                        <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                            শব্দের TH, V/W, R/L, T-Flap, Vowel Contrast ও Native Linking/Reductions থেকে শুরু করে ইন্টারভিউয়ের সাবলীল উচ্চারণ—সবকিছু এক পোর্টালের ভেতর ভিডিও, ক্লিকেবল অডিও, Minimal Pairs ও AI Voice Shadowing সহ শিখুন!
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                                href="#buy"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white px-6 py-3.5 text-xs sm:text-sm font-black shadow-lg shadow-red-950/50 transition"
                            >
                                💳 মাত্র ৳২৯৯-এ এনরোল করুন <ArrowRight size={15} />
                            </a>
                            <Link
                                href="/dashboard/american-pronunciation"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white text-slate-950 hover:bg-amber-50 px-5 py-3.5 text-xs sm:text-sm font-black shadow-md transition"
                            >
                                <GraduationCap size={16} /> ফ্রি ৩টি মডিউল ট্রাই করুন →
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                            {[
                                { k: '১১০টি', v: 'ধাপে ধাপে মডিউল' },
                                { k: '৯,৫০০+', v: 'প্র্যাকটিস শব্দ ও পেয়ার' },
                                { k: '৩৬৫+৭১', v: 'MP3 অডিও ও মাউথ ভিডিও' },
                                { k: '৳২৯৯', v: 'ওয়ান-টাইম লাইফটাইম' },
                            ].map((st) => (
                                <div key={st.k} className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5">
                                    <p className="text-base sm:text-xl font-black text-amber-300 leading-none">{st.k}</p>
                                    <p className="text-[10px] sm:text-[11px] font-bold text-slate-200 mt-1">{st.v}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Interactive Live Minimal-Pair Mini Tester */}
                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-white/15 bg-white/10 backdrop-blur-md p-5 sm:p-6 space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-full bg-emerald-500 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    🎧 Live Interactive Preview
                                </span>
                                <span className="text-[11px] font-bold text-amber-200">US Native Accent</span>
                            </div>

                            <h2 className="text-lg font-black text-white">
                                Minimal Pair ক্লিক করে পার্থক্য শুনুন:
                            </h2>

                            <div className="flex flex-wrap gap-1.5">
                                {DEMO_PAIRS.map((p, idx) => (
                                    <button
                                        key={p.left}
                                        type="button"
                                        onClick={() => setActivePairIdx(idx)}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            idx === activePairIdx
                                                ? 'bg-amber-400 text-slate-950'
                                                : 'bg-white/10 text-slate-200 hover:bg-white/20'
                                        }`}
                                    >
                                        {p.left} / {p.right}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => speakUs(activePair.left, 0.85)}
                                    className="rounded-2xl bg-slate-900/75 hover:bg-slate-900 border border-white/15 p-4 text-center space-y-1.5 transition cursor-pointer"
                                >
                                    <Volume2 size={20} className="mx-auto text-sky-300" />
                                    <p className="text-xl font-black text-white">{activePair.left}</p>
                                    <span className="inline-block text-[10px] font-bold text-sky-300">ট্যাপ করে শুনুন</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => speakUs(activePair.right, 0.85)}
                                    className="rounded-2xl bg-slate-900/75 hover:bg-slate-900 border border-white/15 p-4 text-center space-y-1.5 transition cursor-pointer"
                                >
                                    <Volume2 size={20} className="mx-auto text-amber-300" />
                                    <p className="text-xl font-black text-white">{activePair.right}</p>
                                    <span className="inline-block text-[10px] font-bold text-amber-300">ট্যাপ করে শুনুন</span>
                                </button>
                            </div>

                            <p className="rounded-xl bg-black/30 border border-white/10 p-3 text-xs text-slate-100 leading-relaxed">
                                💡 <strong>বাংলা গাইড:</strong> {activePair.rule}
                            </p>

                            <div className="rounded-2xl bg-slate-900/80 border border-white/15 p-3 space-y-1.5">
                                <p className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                                    <Headphones size={13} /> আসল স্টুডিও ক্লাস অডিও শুনুন (D vs TH Minimal Pairs):
                                </p>
                                <audio
                                    controls
                                    preload="none"
                                    src="/data/american-pronunciation/demo-media/m001/01-part-two-voiced-th-vs-d-minimal-pairs.mp3"
                                    className="w-full h-9"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-12">
                {/* 4 Interactive Studio Features */}
                <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        {
                            icon: FileText,
                            title: '৩৭৪ PDF → Interactive কার্ড',
                            desc: 'মোবাইলে ভারী PDF জুম না করেই সরাসরি রুলস, Minimal Pair ও বাক্য অনুশীলন।',
                        },
                        {
                            icon: Headphones,
                            title: '০.৭৫x Slow ও ১.০x অডিও',
                            desc: 'প্রতিটি লেসনের MP3 ও শব্দের আমেরিকান উচ্চারণ ধীরে ও স্বাভাবিক গতিতে শোনা।',
                        },
                        {
                            icon: Video,
                            title: '৭১টি Mouth-Position ভিডিও',
                            desc: 'মুখ, ঠোঁট ও জিহ্বার সঠিক অবস্থান সরাসরি ভিডিও দেখে অনুকরণ করার সুবিধা।',
                        },
                        {
                            icon: Mic,
                            title: 'AI Voice Shadowing',
                            desc: 'মাইক্রোফোনে বলে নিজের আমেরিকান উচ্চারণের সাথে সাথে Accuracy % চেক করা।',
                        },
                    ].map((f) => {
                        const Icon = f.icon;
                        return (
                            <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-2.5">
                                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                                    <Icon size={20} />
                                </div>
                                <h3 className="text-sm font-black text-slate-900">{f.title}</h3>
                                <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
                            </div>
                        );
                    })}
                </section>

                {/* 4-Phase 110 Modules Curriculum */}
                <section className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <span className="text-xs font-black text-red-600 uppercase">Complete Curriculum</span>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                                ১ থেকে ১০৯ পর্যন্ত সম্পূর্ণ আমেরিকান অ্যাকসেন্ট রোডম্যাপ
                            </h2>
                        </div>
                        <Link
                            href="/dashboard/american-pronunciation"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black hover:bg-red-700 transition"
                        >
                            পুরো ওয়ার্কস্পেস দেখুন <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        {PHASES.map((ph) => (
                            <div key={ph.num} className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-black text-indigo-700">{ph.num}</span>
                                    <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-0.5 text-[10px] font-black">
                                        {ph.badge}
                                    </span>
                                </div>
                                <h3 className="text-base sm:text-lg font-black text-slate-900">{ph.title}</h3>
                                <p className="text-xs text-slate-600 leading-relaxed">{ph.titleBn}</p>
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    {ph.highlights.map((h) => (
                                        <span
                                            key={h}
                                            className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                                        >
                                            <CheckCircle2 size={11} className="text-emerald-600" /> {h}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Payment Section */}
                <AmericanPronunciationPaymentSection />
            </main>
        </>
    );
}
