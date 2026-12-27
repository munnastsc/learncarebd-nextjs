'use client';

import React from 'react';
import Link from 'next/link';
import IpaCoursePreviewWidget from '../../../components/IpaCoursePreviewWidget';
import IpaPaymentSection from '../../../components/IpaPaymentSection';
import {
    ArrowRight,
    BookOpen,
    Gamepad2,
    GraduationCap,
    Headphones,
    Sparkles,
} from 'lucide-react';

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
                                💳 পেমেন্ট ও ভর্তি (৳১৯৯ / ৳৫৫০) <ArrowRight size={15} />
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

                {/* Full Payment System Section (bKash Merchant, Nagad, Rocket & Printed Book COD) */}
                <IpaPaymentSection />
            </main>
        </>
    );
}
