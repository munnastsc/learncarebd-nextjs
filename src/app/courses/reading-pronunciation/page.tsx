'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import { PHONICS_BOOKS, PHONICS_OFFER_PRICE, PHONICS_REGULAR_PRICE } from '../../../lib/phonicsBooksMeta';
import {
    Calendar, CheckCircle2, Sparkles, BookOpen,
    ArrowRight, ShieldCheck, Phone, MessageCircle,
    Layers, GraduationCap, PlayCircle, XCircle
} from 'lucide-react';

const TOPIC_HEADLINES = [
    {
        step: '০১',
        icon: '🔤',
        title: 'Phonics',
        sub: 'শূন্য থেকে ইংরেজি পড়া শুরু করার মূল নিয়ম',
        color: 'border-indigo-200 bg-indigo-50/70',
        badge: 'bg-indigo-600 text-white',
    },
    {
        step: '০২',
        icon: '🗣️',
        title: 'Phonetics',
        sub: 'সঠিক উচ্চারণের বিজ্ঞান ও ধ্বনি কৌশল',
        color: 'border-cyan-200 bg-cyan-50/70',
        badge: 'bg-cyan-700 text-white',
    },
    {
        step: '০৩',
        icon: '🎙️',
        title: 'Pronunciation',
        sub: 'ভুল দূর করে স্ট্যান্ডার্ড ব্রিটিশ উচ্চারণ',
        color: 'border-emerald-200 bg-emerald-50/70',
        badge: 'bg-emerald-700 text-white',
    },
    {
        step: '০৪',
        icon: '🔤',
        title: 'All 44 IPA Sounds',
        sub: 'আন্তর্জাতিক ৪৪টি ধ্বনি-বর্ণমালা চেনা ও পড়া',
        color: 'border-violet-200 bg-violet-50/70',
        badge: 'bg-violet-700 text-white',
    },
    {
        step: '০৫',
        icon: '📖',
        title: 'Books Reading (Standard Style)',
        sub: 'সঠিক টোন ও Smart ভঙ্গিতে ইংরেজি বই পড়া',
        color: 'border-amber-200 bg-amber-50/80',
        badge: 'bg-amber-600 text-white',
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

type PaymentMethod = 'eps' | 'bkash' | 'nagad' | 'rocket' | 'later';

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
        if (paymentMethod !== 'later' && paymentMethod !== 'eps' && !txId.trim()) {
            setError('Payment করে Transaction ID দিন অথবা "পরে Payment (সিট বুকিং)" অপশন বেছে নিন।');
            return;
        }

        setSubmitting(true);
        try {
            if (paymentMethod === 'eps') {
                const res = await fetch('/api/payment/eps/init', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        kind: 'course_admission',
                        plan: 'reading_pronunciation',
                        amount: 1500,
                        customerName: studentName.trim(),
                        customerEmail: email.trim(),
                        customerPhone: whatsapp.trim(),
                        profession: finalProfession,
                        productName: 'English Reading & Pronunciation Mastery (Batch: 21 Jan 2027)',
                    }),
                });
                const data = await res.json();
                if (!res.ok || !data.redirectUrl) {
                    setError(data.error || 'EPS পেমেন্ট গেটওয়ে চালু করা যায়নি।');
                    return;
                }
                window.location.href = data.redirectUrl;
                return;
            }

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
                🔥 স্পেশাল ৫০% ছাড়! রেগুলার ফি ৳৩,০০০ → মাত্র ৳১,৫০০ টাকা · নতুন Batch শুরু: ২১ জানুয়ারি ২০২৭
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
                                <span>নতুন Batch শুরু: আগামী ২১ জানুয়ারি ২০২৭ (Live + রেকর্ডেড)</span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.18]">
                                English Reading &amp;{' '}
                                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                                    Pronunciation
                                </span>{' '}
                                Full Course
                            </h1>

                            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                                <strong className="text-white">যারা ইংরেজি দেখে ঠিকমতো Reading পড়তে পারেন না</strong> অথবা Reading পড়তে গিয়ে উচ্চারণে আটকে যান—একেবারে শুরু থেকে{' '}
                                <strong className="text-amber-300">সঠিক উচ্চারণে Standard Style-এ ইংরেজি পড়া</strong> শেখার সম্পূর্ণ Live Course!
                            </p>

                            {/* Highlights */}
                            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-bold">
                                {[
                                    '✅ Phonics',
                                    '✅ Phonetics',
                                    '✅ Pronunciation',
                                    '✅ All 44 IPA Sounds',
                                    '✅ Standard Books Reading',
                                    '✅ Live + রেকর্ডেড Class',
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
                                    href="#demo-class"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-5 py-3.5 text-sm transition"
                                >
                                    <PlayCircle size={16} />
                                    <span>ডেমো Class দেখুন</span>
                                </a>
                                <Link
                                    href="/dashboard/spoken-english/phonics-books"
                                    className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-5 py-3.5 text-sm shadow-md transition"
                                >
                                    <BookOpen size={16} />
                                    <span>৪টি Phonics বই (১০ পাতা ফ্রি)</span>
                                </Link>
                            </div>
                        </div>

                        {/* Pricing & Batch Info Card */}
                        <div className="rounded-3xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl border-2 border-amber-300 relative overflow-hidden">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 text-white px-3 py-1 text-[11px] font-black uppercase tracking-wider mb-3">
                                <Sparkles size={12} /> 50% Early-Bird Discount
                            </div>

                            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                Batch সিট কনফার্মেশন ও ফি
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                ২১ জানুয়ারির Batch-এ আসন সংখ্যা সীমিত। আগে এলে আগে পাবেন ভিত্তিতে সিট নিশ্চিত করা হচ্ছে।
                            </p>

                            <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-slate-400">নিয়মিত Course Fee</p>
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
                                    শূন্য থেকে স্ট্যান্ডার্ড ইংরেজি বই পড়া ও Fluency
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    Phonics, Phonetics ও ৪৪টি IPA চার্ট + Audio Guide
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    ভয়েস Practice ফিডব্যাক ও পার্সোনাল কারেকশন
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                                    Class মিস করলে রেকর্ডেড Video ও PDF Sheet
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

            {/* Demo Video & Main Focus */}
            <section id="demo-class" className="py-10 sm:py-14 border-b border-slate-200 bg-white">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
                    <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-emerald-50 border border-indigo-200/80 p-5 sm:p-7 text-center max-w-4xl mx-auto shadow-2xs">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 text-white px-3.5 py-1 text-[11px] font-black uppercase">
                            🎯 মূল লক্ষ্য (Main Focus)
                        </span>
                        <h2 className="text-xl sm:text-3xl font-black text-slate-900 mt-3 leading-snug">
                            যারা ইংরেজি দেখে ঠিকমতো Reading পড়তে পারেন না,<br className="hidden sm:inline" /> তাঁদের সঠিক উচ্চারণে ও Standard Style-এ ইংরেজি পড়া শেখার পূর্ণাঙ্গ সমাধান!
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-2xl mx-auto">
                            অক্ষরের ধ্বনি থেকে শুরু করে সঠিক ব্রিটিশ/স্ট্যান্ডার্ড উচ্চারণে যেকোনো ইংরেজি বই, আর্টিকেল ও লেখা সাবলীলভাবে পড়তে শিখবেন ধাপে ধাপে।
                        </p>
                    </div>

                    {/* Demo Video Embed */}
                    <div className="max-w-4xl mx-auto">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div>
                                <span className="inline-flex items-center gap-1.5 text-xs font-black text-rose-600 uppercase tracking-wider">
                                    <PlayCircle size={15} /> ডেমো Class (How to Read English - 01)
                                </span>
                                <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                                    ভর্তি হওয়ার আগে আমাদের ফ্রি ডেমো Class-টি দেখে নিন
                                </h3>
                            </div>
                            <a
                                href="https://www.youtube.com/watch?v=UHNsPsHYVbA"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-black text-rose-700 hover:bg-rose-100 transition"
                            >
                                YouTube-এ দেখুন ↗
                            </a>
                        </div>
                        <div className="aspect-video w-full rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-slate-900">
                            <iframe
                                className="w-full h-full"
                                src="https://www.youtube.com/embed/UHNsPsHYVbA?rel=0"
                                title="How to Read English 01 - LearnCare Academy Demo"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                        </div>
                        <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-bold text-amber-900 leading-relaxed">
                            📌 বিশেষ দ্রষ্টব্য: এই Course-এ শুধুমাত্র Video-তে দেখানো বইটিই শেখানো হবে না — এটি কেবল একটি ডেমো Class মাত্র। পূর্ণ Course-এ ধাপে ধাপে Phonics, Phonetics, Pronunciation, ৪৪টি IPA এবং স্ট্যান্ডার্ড স্টাইলে বিভিন্ন ধরনের ইংরেজি বই ও আর্টিকেল পড়া শেখানো হবে।
                        </div>
                    </div>

                    {/* Why Reading Matters: Losses vs Benefits */}
                    <div className="grid md:grid-cols-2 gap-5 pt-2">
                        <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-5 sm:p-6 space-y-3">
                            <div className="flex items-center gap-2 text-rose-800">
                                <XCircle size={20} className="shrink-0" />
                                <h3 className="text-base sm:text-lg font-black">ইংরেজি Reading না পারলে যে ক্ষতি হয়</h3>
                            </div>
                            <ul className="space-y-2 text-xs sm:text-sm font-semibold text-slate-700">
                                <li className="bg-white/80 rounded-xl p-2.5 border border-rose-100">• চাকরি, অফিসের File বা জরুরি ইমেইল পড়ে বুঝতে না পারা</li>
                                <li className="bg-white/80 rounded-xl p-2.5 border border-rose-100">• বিদেশ যাত্রা, IELTS বা Online ফর্ম পূরণে অন্যের ওপর নির্ভর থাকা</li>
                                <li className="bg-white/80 rounded-xl p-2.5 border border-rose-100">• সবার সামনে ইংরেজি পড়তে গিয়ে ভুল উচ্চারণে সংকোচ ও ভয় পাওয়া</li>
                                <li className="bg-white/80 rounded-xl p-2.5 border border-rose-100">• সন্তান বা পরিবারের ছোটদের পড়াশোনা দেখিয়ে দিতে না পারা</li>
                            </ul>
                        </div>

                        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6 space-y-3">
                            <div className="flex items-center gap-2 text-emerald-800">
                                <CheckCircle2 size={20} className="shrink-0" />
                                <h3 className="text-base sm:text-lg font-black">সঠিক উচ্চারণে Reading পারলে যেসব কাজে লাগে</h3>
                            </div>
                            <ul className="space-y-2 text-xs sm:text-sm font-semibold text-slate-700">
                                <li className="bg-white/80 rounded-xl p-2.5 border border-emerald-100">• যেকোনো ইংরেজি বই, গল্প, আর্টিকেল ও সংবাদ নিজেই পড়তে পারবেন</li>
                                <li className="bg-white/80 rounded-xl p-2.5 border border-emerald-100">• Standard Style উচ্চারণের কারণে স্পোকেন English দ্রুত সুন্দর হবে</li>
                                <li className="bg-white/80 rounded-xl p-2.5 border border-emerald-100">• চাকরি, প্রমোশন, Freelancing ও IELTS প্রস্তুতিতে এগিয়ে থাকবেন</li>
                                <li className="bg-white/80 rounded-xl p-2.5 border border-emerald-100">• ভুল হওয়ার ভয় দূর হয়ে আত্মবিশ্বাসের সাথে পড়তে ও বলতে পারবেন</li>
                            </ul>
                        </div>
                    </div>

                    {/* LearnCare Illustrated 4-Book Phonics Digital Series (10 Pages Free Each + ৳199 One-Time Offer) */}
                    <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl space-y-6">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-xs font-black text-amber-200">
                                    📚 Interactive Phonics ৪-Book Series · প্রতি বইয়ে ১০ পাতা ফ্রি!
                                </span>
                                <h3 className="text-xl sm:text-3xl font-black leading-snug">
                                    LearnCare Illustrated Phonics Books (Level 1 → Level 4)
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                                    ১,৩৫০+ আসল ব্রিটিশ MP3 Audio, লাইভ Sound-by-Sound Blending (/b/→/i/→/t/), ছবি, Tracing ও Interactive Quiz সহ ২৭০ পৃষ্ঠার সম্পূর্ণ ৪টি বই! প্রতিটি বইয়ের প্রথম ১০ পাতা একদম ফ্রি পড়ে দেখতে পারবেন।
                                </p>
                            </div>

                            <div className="rounded-2xl bg-white text-slate-900 p-4 sm:p-5 shrink-0 space-y-2 border-2 border-amber-300">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-xs font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                                        Phonics Books One-Time Offer
                                    </span>
                                    <span className="text-xs font-bold text-slate-400 line-through">৳{PHONICS_REGULAR_PRICE}</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black text-emerald-700">৳{PHONICS_OFFER_PRICE}</span>
                                    <span className="text-xs font-bold text-slate-600">একবার পেমেন্টেই আজীবন!</span>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <Link
                                        href="/dashboard/spoken-english/phonics-books"
                                        className="rounded-xl bg-slate-900 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-black transition"
                                    >
                                        📖 ফ্রি ১০ পাতা পড়ুন →
                                    </Link>
                                    <Link
                                        href="/dashboard/payment?plan=phonics"
                                        className="rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white px-4 py-2 text-xs font-black transition hover:brightness-105"
                                    >
                                        🔓 ৳{PHONICS_OFFER_PRICE}-এ Unlock করুন
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            {PHONICS_BOOKS.map(b => (
                                <Link
                                    key={b.id}
                                    href="/dashboard/spoken-english/phonics-books"
                                    className="rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 p-4 transition flex flex-col justify-between gap-2.5"
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-black text-amber-300">{b.badge}</span>
                                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-black text-emerald-200">
                                                ১–১০ ফ্রি
                                            </span>
                                        </div>
                                        <h4 className="text-sm font-black text-white leading-snug">{b.titleBn}</h4>
                                        <p className="text-xs text-slate-300 leading-relaxed">{b.subtitleBn}</p>
                                    </div>
                                    <span className="text-xs font-black text-teal-300">
                                        মোট {b.totalPages} পৃষ্ঠা · Audio সহ →
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Topic Headlines Only */}
            <section id="syllabus" className="py-10 sm:py-14 border-b border-slate-200">
                <div className="mx-auto max-w-5xl px-4 sm:px-6">
                    <div className="text-center max-w-2xl mx-auto mb-8">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-black text-indigo-700 uppercase">
                            <Layers size={12} /> Course Topics
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2">
                            এই Course-এ যা যা শেখানো হবে
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                            একেবারে Basic থেকে স্ট্যান্ডার্ড স্টাইল Reading পর্যন্ত ৫টি মূল বিষয়:
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {TOPIC_HEADLINES.map((mod) => (
                            <div
                                key={mod.step}
                                className={`rounded-2xl border p-5 shadow-2xs flex items-start gap-3.5 ${mod.color}`}
                            >
                                <span className={`px-2.5 py-1 rounded-xl text-xs font-black shrink-0 ${mod.badge}`}>
                                    {mod.step}
                                </span>
                                <div>
                                    <h3 className="text-base sm:text-lg font-black text-slate-900">{mod.icon} {mod.title}</h3>
                                    <p className="text-xs text-slate-600 font-semibold mt-1">{mod.sub}</p>
                                </div>
                            </div>
                        ))}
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
                            Payment করে Transaction ID দিন অথবা সিট বুক করে আমাদের WhatsApp টিমের সহায়তা নিন। আপনার সকল তথ্য নিরাপদে Website-এ সংরক্ষিত হবে।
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
                                    আপনার ভর্তি আবেদন সফলভাবে Website-এ জমা হয়েছে। আমাদের টিম যাচাই করে আপনার WhatsApp ও ইমেইলে ২১ জানুয়ারি Batch-এর জয়েনিং Link পাঠিয়ে দেবে।
                                </p>
                            </div>

                            <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 text-left text-xs sm:text-sm space-y-2">
                                <div className="flex justify-between gap-2">
                                    <span className="text-slate-500">Course:</span>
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
                                    <span className="text-slate-500">Course Fee (৫০% ছাড়ে):</span>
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
                                        <h3 className="text-lg font-black text-slate-900">Payment পদ্ধতি নির্বাচন ও ফি পরিশোধ</h3>
                                        <p className="text-xs text-slate-500">৫০% ছাড়ে মাত্র ১,৫০০ টাকা পরিশোধ করুন</p>
                                    </div>
                                </div>

                                {/* Fee Breakdown */}
                                <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-emerald-50 border border-indigo-100 p-4 space-y-1.5 text-xs sm:text-sm">
                                    <div className="flex justify-between text-slate-600">
                                        <span>রেগুলার Course Fee</span>
                                        <span className="line-through font-bold">৳ ৩,০০০</span>
                                    </div>
                                    <div className="flex justify-between text-rose-600 font-bold">
                                        <span>স্পেশাল ৫০% Discount (২১ জানুয়ারি Batch)</span>
                                        <span>- ৳ ১,৫০০</span>
                                    </div>
                                    <div className="pt-2 border-t border-indigo-200/70 flex justify-between items-center font-black text-slate-900 text-base">
                                        <span>মোট পরিশোধযোগ্য (Payable)</span>
                                        <span className="text-2xl text-emerald-600">৳ ১,৫০০</span>
                                    </div>
                                </div>

                                {/* Payment Channel Selector */}
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('eps')}
                                        className={`col-span-2 rounded-2xl border-2 p-3 text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                                            paymentMethod === 'eps'
                                                ? 'border-emerald-600 bg-emerald-50/80'
                                                : 'border-slate-200 bg-white hover:border-emerald-300'
                                        }`}
                                    >
                                        <div>
                                            <p className="text-xs sm:text-sm font-black text-emerald-800">⚡ Pay Online via EPS Gateway</p>
                                            <p className="text-[10px] font-semibold text-slate-600 mt-0.5">Visa/Mastercard · bKash · Nagad · Bank · অটো সিট নিশ্চিত</p>
                                        </div>
                                        <img
                                            src="/images/eps/checkout-pay-with-eps.png"
                                            alt="Pay with EPS"
                                            className="h-7 w-auto rounded object-contain shrink-0"
                                        />
                                    </button>

                                    {([
                                        { id: 'bkash', label: 'bKash Payment', sub: 'Merchant · দ্রুত ভেরিফাই' },
                                        { id: 'nagad', label: 'Nagad Send Money', sub: 'পার্সোনাল/হেল্পলাইন' },
                                        { id: 'rocket', label: 'Rocket / Bank', sub: 'ব্যাংক বা রকেট' },
                                        { id: 'later', label: 'সিট বুক (পরে Payment)', sub: 'আগে আবেদন, পরে পে' },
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
                                {paymentMethod === 'eps' && (
                                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 text-xs text-emerald-950">
                                        <div className="flex items-center justify-between">
                                            <span className="font-black text-emerald-800 uppercase">Instant Online Checkout</span>
                                            <span className="font-black text-emerald-700">৳ ১,৫০০</span>
                                        </div>
                                        <p>পাশের ভর্তি ফর্ম পূরণ করে Submit করলে নিরাপদ <strong>EPS পেমেন্ট গেটওয়ে</strong> ওপেন হবে। কার্ড, বিকাশ, নগদ বা ব্যাংকে পেমেন্ট করলেই সাথে সাথে ভর্তি নিশ্চিত হবে!</p>
                                        <img
                                            src="/images/eps/checkout-pay-with-eps.png"
                                            alt="EPS Checkout"
                                            className="w-full max-w-xs h-auto rounded-lg border border-emerald-200 bg-white p-1"
                                        />
                                    </div>
                                )}

                                {paymentMethod === 'bkash' && (
                                    <div className="rounded-2xl bg-pink-50 border border-pink-200 p-4 space-y-2 text-xs text-slate-700">
                                        <div className="flex items-center justify-between">
                                            <span className="font-black text-pink-700 uppercase">bKash Merchant Number</span>
                                            <span className="font-black text-lg text-pink-700 tracking-wide">01965056156</span>
                                        </div>
                                        <p>১. বিকাশ App থেকে <strong>&quot;Make Payment&quot;</strong> (Payment) অপশনে যান অথবা <strong>*247#</strong> ডায়াল করুন।</p>
                                        <p>২. নম্বর দিন: <strong>01965056156</strong> এবং পরিমাণ দিন: <strong>৳ ১,৫০০</strong>।</p>
                                        <p>৩. Payment শেষে প্রাপ্ত <strong>Transaction ID</strong> পাশের ফর্মে লিখে Submit করুন।</p>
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
                                        <p>ফর্ম Submit করলে আপনার তথ্য আমাদের সিস্টেমে সেভ হবে। এরপর ২১ জানুয়ারির আগেই বিকাশ বা WhatsApp-এর মাধ্যমে Payment সম্পন্ন করে ভর্তি পাকা করতে পারবেন।</p>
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
                                        <p className="text-xs text-slate-500">নিচের তথ্যগুলো পূরণ করে Submit করুন</p>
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

                                {paymentMethod !== 'later' && paymentMethod !== 'eps' && (
                                    <div className="grid sm:grid-cols-2 gap-3 pt-1">
                                        <div>
                                            <label className="block text-xs font-black text-slate-700 mb-1">
                                                যে নম্বর থেকে Payment করেছেন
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
                                            : paymentMethod === 'eps'
                                                ? '⚡ EPS দিয়ে ৳১,৫০০ পেমেন্ট ও ভর্তি সম্পন্ন করুন'
                                                : paymentMethod === 'later'
                                                    ? 'সিট বুক করুন (৳১,৫০০ Offer লক)'
                                                    : 'ভর্তি আবেদন Submit করুন (৳১,৫০০)'}
                                    </span>
                                </button>
                                <p className="text-[11px] text-center text-slate-400">
                                    Submit করলে আপনার নাম, WhatsApp, ইমেইল, পেশা ও Payment তথ্য LearnCare Academy-র এডমিন ডেটাবেজে নিরাপদে জমা হবে।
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
