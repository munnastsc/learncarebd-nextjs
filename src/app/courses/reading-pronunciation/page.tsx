'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import {
    Calendar, CheckCircle2, Sparkles, BookOpen,
    ArrowRight, ShieldCheck, Phone, MessageCircle,
    Check, Layers, GraduationCap
} from 'lucide-react';

const SYLLABUS_MODULES = [
    {
        step: '০১',
        title: 'Phonics Mastery (ফনিক্স)',
        sub: 'শূন্য থেকে শুদ্ধ রিডিং-এর ভিত্তি',
        color: 'border-indigo-200 bg-indigo-50/60',
        badge: 'bg-indigo-600 text-white',
        points: [
            'ইংরেজি ২৬টি বর্ণের আসল ধ্বনি (Letter Sounds vs Letter Names)',
            'Consonant + Vowel Blending ও CVC থেকে বড় শব্দ ভাঙার কৌশল',
            'Silent Letters (যেমন: knife, honest, psychology), Digraph ও Diphthong',
            'বহুল ব্যবহৃত Sight Words ও দ্রুত বানান পড়ে ফেলার ফর্মুলা',
        ],
    },
    {
        step: '০২',
        title: 'Phonetics Science (ফনেটিক্স)',
        sub: 'শব্দ উৎপত্তির বিজ্ঞান ও মুখের ব্যবহার',
        color: 'border-cyan-200 bg-cyan-50/60',
        badge: 'bg-cyan-700 text-white',
        points: [
            'ঠোঁট, দাঁত, জিভ, তালু ও গলার কম্পন (Articulation) ব্যবহারের সঠিক পদ্ধতি',
            'Voiced vs Voiceless ধ্বনি (যেমন: /p/-/b/, /t/-/d/, /s/-/z/, /f/-/v/)',
            'Word Stress (শব্দের কোন অংশে জোর দিতে হবে) এবং Syllable Rhythm',
            'Sentence Intonation — প্রশ্ন, আবেগ ও বক্তব্যের সুর',
        ],
    },
    {
        step: '০৩',
        title: 'All 44 IPA Sounds (আন্তর্জাতিক ধ্বনি-বর্ণমালা)',
        sub: 'ডিকশনারি দেখে নিজেই সঠিক উচ্চারণ শেখা',
        color: 'border-violet-200 bg-violet-50/60',
        badge: 'bg-violet-700 text-white',
        points: [
            '২৪টি Consonant ধ্বনির পূর্ণাঙ্গ তালিকা ও ভিজ্যুয়াল ডায়াগ্রাম',
            '১২টি Pure Vowel (Short vs Long, যেমন: /ɪ/ বনাম /iː/)',
            '৮টি Diphthong ও Schwa /ə/ (সবচেয়ে বেশি ব্যবহৃত ধ্বনি)',
            'Oxford Dictionary-র ফনেটিক ট্রান্সক্রিপশন দেখে যেকোনো নতুন শব্দ পড়া',
        ],
    },
    {
        step: '০৪',
        title: 'Standard Pronunciation (স্ট্যান্ডার্ড উচ্চারণ)',
        sub: 'বাঙালি অ্যাক্সেন্ট ও কমন ভুল দূর করা',
        color: 'border-emerald-200 bg-emerald-50/60',
        badge: 'bg-emerald-700 text-white',
        points: [
            'বাঙালিদের সাধারণ উচ্চারণ ত্রুটি সংশোধন (P/F, V/B, S/SH, CH/J, Z)',
            'অ্যাস্পিরেটেড সাউন্ড (/pʰ/, /tʰ/, /kʰ/) — পেন, টাইম, কার স্ট্যান্ডার্ড উচ্চারণ',
            'Connected Speech, Linking, ও ন্যাচারাল ইংরেজি বলার ফ্লো',
            'দৈনন্দিন ৫০০+ ভুল উচ্চারিত শব্দের (যেমন: Wednesday, Comfortable, Restaurant) শুদ্ধ অনুশীলন',
        ],
    },
    {
        step: '০৫',
        title: 'Books Reading in Standard Style (বই পড়া ও ফ্লুয়েন্সি)',
        sub: 'সুন্দর, স্পষ্ট ও স্মার্ট ভঙ্গিতে বই ও আর্টিকেল পড়া',
        color: 'border-amber-200 bg-amber-50/70',
        badge: 'bg-amber-600 text-white',
        points: [
            'বিরামচিহ্ন (, . ? ! —) মেনে পজ ও এক্সপ্রেশনসহ প্যাসেজ পড়া',
            'গল্পের বই, একাডেমিক টেক্সট, ও আন্তর্জাতিক সংবাদপত্র স্ট্যান্ডার্ড ভঙ্গিতে পড়া',
            'চোখের দৃষ্টি (Eye-span) বাড়িয়ে আটকানো ছাড়াই সাবলীল রিডিং কৌশল',
            'লাইভ রিডিং অ্যাসেসমেন্ট ও ইন্সট্রাক্টর ফিডব্যাক',
        ],
    },
];

const PROFESSIONS = [
    'Student (শিক্ষার্থী)',
    'Job Holder (চাকরিজীবী)',
    'Teacher (শিক্ষক)',
    'Freelancer (ফ্রিল্যান্সার)',
    'Business (ব্যবসায়ী)',
    'Homemaker (গৃহিণী)',
    'IELTS / Study Abroad Candidate',
    'Other (অন্যান্য)',
];

type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'later';

interface AdmissionSuccess {
    admissionCode: string;
    studentName: string;
    whatsapp: string;
    email: string;
    profession: string;
    paymentMethod: PaymentMethod;
    txId: string;
    fee: number;
}

export default function ReadingPronunciationCoursePage() {
    const [studentName, setStudentName] = useState('');
    const [whatsapp, setWhatsapp] = useState('');
    const [email, setEmail] = useState('');
    const [profession, setProfession] = useState(PROFESSIONS[0]);
    const [customProfession, setCustomProfession] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
    const [senderNumber, setSenderNumber] = useState('');
    const [txId, setTxId] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successData, setSuccessData] = useState<AdmissionSuccess | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const finalProfession = profession === 'Other (অন্যান্য)'
            ? (customProfession.trim() || 'Other')
            : profession;

        if (!studentName.trim() || !whatsapp.trim() || !email.trim() || !finalProfession) {
            setError('নাম, WhatsApp নম্বর, ইমেইল এবং পেশা — সবগুলো তথ্য পূরণ করুন।');
            return;
        }
        if (paymentMethod !== 'later' && !txId.trim()) {
            setError('পেমেন্ট করে Transaction ID দিন অথবা "পরে পেমেন্ট (সিট বুকিং)" অপশন বেছে নিন।');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/course-admissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentName: studentName.trim(),
                    whatsapp: whatsapp.trim(),
                    email: email.trim(),
                    profession: finalProfession,
                    paymentMethod,
                    senderNumber: senderNumber.trim(),
                    txId: txId.trim(),
                    courseTitle: 'English Reading & Pronunciation Mastery (Batch: 21 Jan 2027)',
                    courseSlug: 'reading-pronunciation',
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'আবেদন জমা দেওয়া যায়নি। আবার চেষ্টা করুন।');
                return;
            }
            setSuccessData(data.admission);
        } catch {
            setError('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
            <Navbar />

            {/* Top Batch Offer Strip */}
            <div className="bg-gradient-to-r from-rose-600 via-amber-500 to-rose-600 text-white px-4 py-2 text-center text-xs sm:text-sm font-black shadow-xs">
                🔥 স্পেশাল ৫০% ছাড়! রেগুলার ফি ৳৩,০০০ → মাত্র ৳১,৫০০ টাকা · নতুন ব্যাচ শুরু: ২১ জানুয়ারি ২০২৭
            </div>

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white pt-10 pb-14 sm:pt-16 sm:pb-20 border-b border-indigo-900/40">
                <div className="absolute top-0 left-1/4 w-72 h-72 bg-indigo-500/20 rounded-full blur-[110px] pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-emerald-500/15 rounded-full blur-[110px] pointer-events-none" />

                <div className="mx-auto max-w-6xl px-4 sm:px-6 relative z-10">
                    <div className="grid lg:grid-cols-[1.25fr_0.95fr] gap-8 lg:gap-10 items-center">
                        <div>
                            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-[11px] sm:text-xs font-black text-emerald-300 mb-5">
                                <Calendar size={14} />
                                <span>নতুন ব্যাচ শুরু: আগামী ২১ জানুয়ারি ২০২৭ (লাইভ + রেকর্ডেড)</span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.18]">
                                English Reading &amp;{' '}
                                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                                    Pronunciation
                                </span>{' '}
                                Full Course
                            </h1>

                            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                                ইংরেজি রিডিং পড়তে আটকে যান? উচ্চারণে জড়তা আছে?{' '}
                                <strong className="text-white">Phonics, Phonetics, Pronunciation, ৪৪টি IPA Sound</strong> এবং{' '}
                                <strong className="text-amber-300">Standard Style-এ বই পড়া</strong>—একদম শূন্য থেকে প্রো লেভেল পর্যন্ত সম্পূর্ণ কমপ্লিট কোর্স!
                            </p>

                            {/* Highlights */}
                            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-bold">
                                {[
                                    '✅ Phonics + Reading',
                                    '✅ Phonetics বিজ্ঞান',
                                    '✅ ৪৪টি British IPA',
                                    '✅ Standard Pronunciation',
                                    '✅ Books Reading Style',
                                    '✅ লাইভ + লাইফটাইম শিট',
                                ].map((tag) => (
                                    <div key={tag} className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-slate-100">
                                        {tag}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <a
                                    href="#admission"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black px-6 py-3.5 text-sm shadow-lg shadow-emerald-500/25 transition hover:scale-[1.02]"
                                >
                                    <span>এখনই ভর্তি হোন (৳১,৫০০)</span>
                                    <ArrowRight size={17} />
                                </a>
                                <a
                                    href="#syllabus"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-5 py-3.5 text-sm transition"
                                >
                                    <BookOpen size={16} />
                                    <span>সম্পূর্ণ সিলেবাস দেখুন</span>
                                </a>
                            </div>
                        </div>

                        {/* Pricing & Batch Info Card */}
                        <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl border-2 border-amber-300 relative overflow-hidden">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 text-white px-3 py-1 text-[11px] font-black uppercase tracking-wider mb-3">
                                <Sparkles size={12} /> 50% Early-Bird Discount
                            </div>

                            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                ব্যাচ সিট কনফার্মেশন ও ফি
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                ২১ জানুয়ারির ব্যাচে আসন সংখ্যা সীমিত। আগে এলে আগে পাবেন ভিত্তিতে সিট নিশ্চিত করা হচ্ছে।
                            </p>

                            <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-slate-400">নিয়মিত কোর্স ফি</p>
                                    <p className="text-xl font-black text-slate-400 line-through">৳ ৩,০০০</p>
                                </div>
                                <div className="text-right">
                                    <span className="inline-block rounded-lg bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-black mb-1">
                                        ৫০% ছাড়
                                    </span>
                                    <p className="text-3xl sm:text-4xl font-black text-emerald-600">৳ ১,৫০০</p>
                                </div>
                            </div>

                            <ul className="mt-5 space-y-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    শূন্য থেকে স্ট্যান্ডার্ড ইংরেজি বই পড়া ও ফ্লুয়েন্সি
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    Phonics, Phonetics ও ৪৪টি IPA চার্ট + অডিও গাইড
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    ভয়েস প্র্যাকটিস ফিডব্যাক ও পার্সোনাল কারেকশন
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    ক্লাস মিস করলে রেকর্ডেড ভিডিও ও PDF শিট
                                </li>
                            </ul>

                            <a
                                href="#admission"
                                className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-indigo-700 text-white font-black py-3.5 text-sm transition shadow-md"
                            >
                                <span>ভর্তি ফর্ম পূরণ করুন</span>
                                <ArrowRight size={16} />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Audience Strip */}
            <section className="py-10 sm:py-12 border-b border-slate-200 bg-white">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-center">
                        {[
                            { icon: '🗓️', title: '২১ জানুয়ারি ২০২৭', sub: 'ব্যাচ শুরুর তারিখ' },
                            { icon: '📚', title: '৫টি পূর্ণাঙ্গ মডিউল', sub: 'Phonics থেকে Book Reading' },
                            { icon: '🎙️', title: '৪৪টি IPA ও উচ্চারণ', sub: 'ব্রিটিশ স্ট্যান্ডার্ড ট্রেনিং' },
                            { icon: '💸', title: '৫০% ছাড়ে ৳১,৫০০', sub: 'রেগুলার ফি ৳৩,০০০ টাকা' },
                        ].map((b) => (
                            <div key={b.title} className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4">
                                <span className="text-2xl block mb-1">{b.icon}</span>
                                <p className="text-xs sm:text-sm font-black text-slate-900">{b.title}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5">{b.sub}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5-Module Detailed Curriculum */}
            <section id="syllabus" className="py-12 sm:py-16 border-b border-slate-200">
                <div className="mx-auto max-w-5xl px-4 sm:px-6">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-black text-indigo-700 uppercase">
                            <Layers size={12} /> Complete Course Syllabus
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2">
                            এই কোর্সে আপনি ধাপে ধাপে যা শিখবেন
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-2">
                            একটিই কমপ্লিট প্যাকেজে ইংরেজি পড়া, উচ্চারণ বিজ্ঞান, IPA ও স্ট্যান্ডার্ড স্টাইলে বই পড়ার পরিপূর্ণ দক্ষতা।
                        </p>
                    </div>

                    <div className="space-y-4">
                        {SYLLABUS_MODULES.map((mod) => (
                            <div
                                key={mod.step}
                                className={`rounded-3xl border p-5 sm:p-7 shadow-2xs transition ${mod.color}`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-xl text-xs font-black ${mod.badge}`}>
                                            মডিউল {mod.step}
                                        </span>
                                        <div>
                                            <h3 className="text-base sm:text-xl font-black text-slate-900">{mod.title}</h3>
                                            <p className="text-xs font-bold text-slate-600">{mod.sub}</p>
                                        </div>
                                    </div>
                                </div>

                                <ul className="grid sm:grid-cols-2 gap-2.5 mt-4">
                                    {mod.points.map((pt, i) => (
                                        <li key={i} className="flex items-start gap-2 bg-white/85 rounded-xl p-3 border border-white text-xs sm:text-sm font-semibold text-slate-800">
                                            <Check size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                                            <span>{pt}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Bonus Platform Access */}
                    <div className="mt-8 rounded-3xl bg-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                        <div>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                                🎁 কোর্সের সাথে ফ্রি বোনাস
                            </span>
                            <h3 className="text-lg sm:text-xl font-black mt-2">
                                LearnCare ডিজিটাল প্র্যাকটিস পোর্টাল ও ৪৪ IPA স্টুডিও অ্যাক্সেস!
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-300 mt-1">
                                ক্লাসের পাশাপাশি আমাদের ওয়েবসাইটের <strong className="text-white">Starter Foundations</strong>,{' '}
                                <strong className="text-white">CVC Word Reader</strong> এবং <strong className="text-white">44 IPA Lab</strong> দিয়ে বাসায় প্র্যাকটিস করতে পারবেন।
                            </p>
                        </div>
                        <Link
                            href="/learn/foundations/ipa"
                            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white text-slate-900 px-4 py-2.5 text-xs font-black hover:bg-emerald-300 transition"
                        >
                            <span>ফ্রি ডেমো দেখুন</span> <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Admission & Payment Section */}
            <section id="admission" className="py-12 sm:py-16">
                <div className="mx-auto max-w-5xl px-4 sm:px-6">
                    <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-[11px] font-black text-emerald-700 uppercase">
                            <GraduationCap size={13} /> Admission &amp; Payment
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2">
                            ভর্তি নিশ্চিত করতে ফর্মটি পূরণ করুন
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-2">
                            পেমেন্ট করে Transaction ID দিন অথবা সিট বুক করে আমাদের WhatsApp টিমের সহায়তা নিন। আপনার সকল তথ্য নিরাপদে ওয়েবসাইটে সংরক্ষিত হবে।
                        </p>
                    </div>

                    {successData ? (
                        <div className="max-w-2xl mx-auto rounded-3xl bg-white border-2 border-emerald-400 p-6 sm:p-9 shadow-xl text-center space-y-5">
                            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                                <CheckCircle2 size={36} />
                            </div>
                            <div>
                                <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black text-emerald-700">
                                    Admission ID: {successData.admissionCode}
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
                                    অভিনন্দন, {successData.studentName}! 🎉
                                </h3>
                                <p className="text-sm text-slate-600 mt-1">
                                    আপনার ভর্তি আবেদন সফলভাবে ওয়েবসাইটে জমা হয়েছে। আমাদের টিম যাচাই করে আপনার WhatsApp ও ইমেইলে ২১ জানুয়ারি ব্যাচের জয়েনিং লিংক পাঠিয়ে দেবে।
                                </p>
                            </div>

                            <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 text-left text-xs sm:text-sm space-y-2">
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500">কোর্স:</span>
                                    <span className="font-bold text-slate-900 text-right">Reading &amp; Pronunciation (21 Jan)</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500">WhatsApp:</span>
                                    <span className="font-bold text-slate-900">{successData.whatsapp}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500">Email:</span>
                                    <span className="font-bold text-slate-900">{successData.email}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500">Profession:</span>
                                    <span className="font-bold text-slate-900">{successData.profession}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500">কোর্স ফি (৫০% ছাড়ে):</span>
                                    <span className="font-black text-emerald-700">৳১,৫০০ ({successData.txId})</span>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                                <a
                                    href={`https://wa.me/8801714740430?text=${encodeURIComponent(
                                        `Assalamu Alaikum! Ami 21 Jan Reading & Pronunciation course-e admission form submit korechi.\nAdmission ID: ${successData.admissionCode}\nName: ${successData.studentName}\nWhatsApp: ${successData.whatsapp}\nEmail: ${successData.email}\nProfession: ${successData.profession}\nPayment: ${successData.paymentMethod.toUpperCase()} (${successData.txId})`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-black px-6 py-3.5 text-sm shadow-md transition"
                                >
                                    <MessageCircle size={18} /> WhatsApp-এ কনফার্মেশন মেসেজ দিন
                                </a>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSuccessData(null);
                                        setStudentName('');
                                        setWhatsapp('');
                                        setEmail('');
                                        setSenderNumber('');
                                        setTxId('');
                                    }}
                                    className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold px-5 py-3.5 text-sm transition"
                                >
                                    আরো একটি আবেদন করুন
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid lg:grid-cols-2 gap-6 items-start">
                            {/* Left: Payment Method Instructions */}
                            <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 rounded-full bg-pink-100 text-pink-700 text-sm font-black flex items-center justify-center shrink-0">
                                        ১
                                    </span>
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900">পেমেন্ট পদ্ধতি নির্বাচন ও ফি পরিশোধ</h3>
                                        <p className="text-xs text-slate-500">৫০% ছাড়ে মাত্র ১,৫০০ টাকা পরিশোধ করুন</p>
                                    </div>
                                </div>

                                {/* Fee Breakdown */}
                                <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-emerald-50 border border-indigo-100 p-4 space-y-1.5 text-xs sm:text-sm">
                                    <div className="flex justify-between text-slate-600">
                                        <span>রেগুলার কোর্স ফি</span>
                                        <span className="line-through font-bold">৳ ৩,০০০</span>
                                    </div>
                                    <div className="flex justify-between text-rose-600 font-bold">
                                        <span>স্পেশাল ৫০% ডিসকাউন্ট (২১ জানুয়ারি ব্যাচ)</span>
                                        <span>- ৳ ১,৫০০</span>
                                    </div>
                                    <div className="pt-2 border-t border-indigo-200/70 flex justify-between items-center font-black text-slate-900 text-base">
                                        <span>মোট পরিশোধযোগ্য (Payable)</span>
                                        <span className="text-2xl text-emerald-600">৳ ১,৫০০</span>
                                    </div>
                                </div>

                                {/* Payment Channel Selector */}
                                <div className="grid grid-cols-2 gap-2">
                                    {([
                                        { id: 'bkash', label: 'bKash Payment', sub: 'Merchant · দ্রুত ভেরিফাই' },
                                        { id: 'nagad', label: 'Nagad Send Money', sub: 'পার্সোনাল/হেল্পলাইন' },
                                        { id: 'rocket', label: 'Rocket / Bank', sub: 'ব্যাংক বা রকেট' },
                                        { id: 'later', label: 'সিট বুক (পরে পেমেন্ট)', sub: 'আগে আবেদন, পরে পে' },
                                    ] as const).map((pm) => (
                                        <button
                                            key={pm.id}
                                            type="button"
                                            onClick={() => setPaymentMethod(pm.id)}
                                            className={`rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                                                paymentMethod === pm.id
                                                    ? 'border-indigo-600 bg-indigo-50/70'
                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                            }`}
                                        >
                                            <p className="text-xs sm:text-sm font-black text-slate-900">{pm.label}</p>
                                            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">{pm.sub}</p>
                                        </button>
                                    ))}
                                </div>

                                {/* Active Payment Instructions */}
                                {paymentMethod === 'bkash' && (
                                    <div className="rounded-2xl bg-pink-50 border border-pink-200 p-4 space-y-2 text-xs text-slate-700">
                                        <div className="flex items-center justify-between">
                                            <span className="font-black text-pink-700 uppercase">bKash Merchant Number</span>
                                            <span className="font-black text-lg text-pink-700 tracking-wide">01965056156</span>
                                        </div>
                                        <p>১. বিকাশ অ্যাপ থেকে <strong>&quot;Make Payment&quot;</strong> (পেমেন্ট) অপশনে যান অথবা <strong>*247#</strong> ডায়াল করুন।</p>
                                        <p>২. নম্বর দিন: <strong>01965056156</strong> এবং পরিমাণ দিন: <strong>৳ ১,৫০০</strong>।</p>
                                        <p>৩. পেমেন্ট শেষে প্রাপ্ত <strong>Transaction ID</strong> পাশের ফর্মে লিখে সাবমিট করুন।</p>
                                    </div>
                                )}

                                {(paymentMethod === 'nagad' || paymentMethod === 'rocket') && (
                                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-xs text-slate-700">
                                        <div className="flex items-center justify-between">
                                            <span className="font-black text-amber-800 uppercase">
                                                {paymentMethod === 'nagad' ? 'Nagad / Help Number' : 'Rocket / Bank Transfer'}
                                            </span>
                                            <span className="font-black text-lg text-amber-900">01714740430</span>
                                        </div>
                                        <p>নগদ, রকেট বা ব্যাংক একাউন্টে <strong>৳ ১,৫০০</strong> পাঠানোর আগে বা পরে Transaction ID সংগ্রহ করুন। প্রয়োজনে WhatsApp: <strong>01714740430</strong></p>
                                    </div>
                                )}

                                {paymentMethod === 'later' && (
                                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-1.5">
                                        <p className="font-black">✅ আগে ফর্ম জমা দিয়ে ৫০% ছাড়ে আসন বুক রাখুন!</p>
                                        <p>ফর্ম সাবমিট করলে আপনার তথ্য আমাদের সিস্টেমে সেভ হবে। এরপর ২১ জানুয়ারির আগেই বিকাশ বা WhatsApp-এর মাধ্যমে পেমেন্ট সম্পন্ন করে ভর্তি পাকা করতে পারবেন।</p>
                                    </div>
                                )}

                                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between text-xs">
                                    <span className="font-semibold text-slate-600">সরাসরি কথা বলতে:</span>
                                    <div className="flex items-center gap-3 font-black">
                                        <a href="tel:01714740430" className="text-slate-800 hover:text-indigo-600 flex items-center gap-1">
                                            <Phone size={13} /> 01714740430
                                        </a>
                                        <a
                                            href="https://wa.me/8801714740430"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-emerald-600 hover:underline flex items-center gap-1"
                                        >
                                            <MessageCircle size={13} /> WhatsApp
                                        </a>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Student Admission Form */}
                            <form
                                onSubmit={handleSubmit}
                                className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4"
                            >
                                <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                                    <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-sm font-black flex items-center justify-center shrink-0">
                                        ২
                                    </span>
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900">ভর্তি ফর্ম (Admission Form)</h3>
                                        <p className="text-xs text-slate-500">নিচের তথ্যগুলো পূরণ করে সাবমিট করুন</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 mb-1">
                                        শিক্ষার্থীর পূর্ণ নাম (Student Name) *
                                    </label>
                                    <input
                                        type="text"
                                        value={studentName}
                                        onChange={(e) => setStudentName(e.target.value)}
                                        placeholder="যেমন: MD. Rahim Uddin"
                                        required
                                        className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition"
                                    />
                                </div>

                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-black text-slate-700 mb-1">
                                            WhatsApp নম্বর *
                                        </label>
                                        <input
                                            type="tel"
                                            value={whatsapp}
                                            onChange={(e) => setWhatsapp(e.target.value)}
                                            placeholder="01XXXXXXXXX"
                                            required
                                            className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black text-slate-700 mb-1">
                                            ইমেইল ঠিকানা (Email) *
                                        </label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="name@example.com"
                                            required
                                            className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 mb-1">
                                        পেশা (Profession) *
                                    </label>
                                    <select
                                        value={profession}
                                        onChange={(e) => setProfession(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition"
                                    >
                                        {PROFESSIONS.map((prof) => (
                                            <option key={prof} value={prof}>{prof}</option>
                                        ))}
                                    </select>
                                    {profession === 'Other (অন্যান্য)' && (
                                        <input
                                            type="text"
                                            value={customProfession}
                                            onChange={(e) => setCustomProfession(e.target.value)}
                                            placeholder="আপনার পেশা লিখুন..."
                                            required
                                            className="mt-2 w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500"
                                        />
                                    )}
                                </div>

                                {paymentMethod !== 'later' && (
                                    <div className="grid sm:grid-cols-2 gap-3 pt-1">
                                        <div>
                                            <label className="block text-xs font-black text-slate-700 mb-1">
                                                যে নম্বর থেকে পেমেন্ট করেছেন
                                            </label>
                                            <input
                                                type="tel"
                                                value={senderNumber}
                                                onChange={(e) => setSenderNumber(e.target.value)}
                                                placeholder="01XXXXXXXXX"
                                                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-black text-slate-700 mb-1">
                                                Transaction ID ({paymentMethod.toUpperCase()}) *
                                            </label>
                                            <input
                                                type="text"
                                                value={txId}
                                                onChange={(e) => setTxId(e.target.value)}
                                                placeholder="যেমন: BKA8X92K10"
                                                required
                                                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 outline-none focus:border-indigo-500 focus:bg-white transition"
                                            />
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 py-3.5 text-sm font-black text-white shadow-lg transition disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <ShieldCheck size={17} />
                                    <span>
                                        {submitting
                                            ? 'আবেদন জমা হচ্ছে...'
                                            : paymentMethod === 'later'
                                                ? 'সিট বুক করুন (৳১,৫০০ অফার লক)'
                                                : 'ভর্তি আবেদন সাবমিট করুন (৳১,৫০০)'}
                                    </span>
                                </button>
                                <p className="text-[11px] text-center text-slate-400">
                                    সাবমিট করলে আপনার নাম, WhatsApp, ইমেইল, পেশা ও পেমেন্ট তথ্য LearnCare Academy-র এডমিন ডেটাবেজে নিরাপদে জমা হবে।
                                </p>
                            </form>
                        </div>
                    )}
                </div>
            </section>

            <footer className="border-t border-slate-200 bg-white py-6 px-4 text-center text-xs text-slate-500">
                <p>© {new Date().getFullYear()} LearnCare Academy · WhatsApp Support: <a href="https://wa.me/8801714740430" className="text-emerald-700 font-bold hover:underline">01714740430</a></p>
            </footer>
        </div>
    );
}
