'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Crown,
    GraduationCap,
    Mic,
    ShieldCheck,
    Sparkles,
    Volume2,
} from 'lucide-react';

const KIDS_MODULES = [
    {
        step: '০১',
        title: 'A–Z আসল ধ্বনি ও ৪২টি British Phonics Sounds',
        desc: 'মুখস্থ নয় — অক্ষরের সঠিক ধ্বনি ও Live /c/-/a/-/t/ Blending দিয়ে নিজেই পড়া শেখা।',
    },
    {
        step: '০২',
        title: 'ছোট-বড় শব্দ বানান ও রঙিন গল্প রিডিং (Level 1–4)',
        desc: 'Digraph, Magic-E ও Sight Words ব্যবহার করে শিশুদের গল্প ও প্যাসেজ পড়া।',
    },
    {
        step: '০৩',
        title: 'দৈনন্দিন Kids Spoken English ও Smart উচ্চারণ',
        desc: 'স্কুল, পরিবার, বন্ধু ও ক্লাসরুমে ইংরেজিতে আত্মবিশ্বাসের সাথে কথা বলার অনুশীলন।',
    },
    {
        step: '০৪',
        title: 'Visual Vocabulary, Basic Grammar ও মজার গেম',
        desc: 'ছবি দেখে শব্দ শেখা, Elkonin Spelling বক্স ও Audio Quiz দিয়ে আনন্দের সাথে শেখা।',
    },
    {
        step: '০৫',
        title: '🎁 ফ্রি Phonics ৪-বই ডিজিটাল প্যাক + ৪৪ IPA স্টুডিও',
        desc: 'ভর্তির সাথে সাথেই পোর্টালে ১,৩৫০+ আসল ব্রিটিশ অডিও ও ডিজিটাল বই আনলক!',
    },
];

const AGE_GROUPS = [
    'Age 5–7 (Play / KG / Class 1–2)',
    'Age 8–10 (Class 3–5)',
    'Age 11–13 (Class 6–7)',
    'Beginner Kids (শূন্য থেকে শুরু)',
];

export default function KidsEnglishCoursePage() {
    const [studentName, setStudentName] = useState('');
    const [whatsapp, setWhatsapp] = useState('');
    const [email, setEmail] = useState('');
    const [ageGroup, setAgeGroup] = useState(AGE_GROUPS[1]);
    const [paymentMethod, setPaymentMethod] = useState<'eps' | 'later'>('eps');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [successAdmissionCode, setSuccessAdmissionCode] = useState('');

    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!studentName.trim() || !whatsapp.trim() || !email.trim()) {
            setError('শিশুর/শিক্ষার্থীর নাম, অভিভাবকের WhatsApp নম্বর এবং Email দিন।');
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
                        plan: 'kids_english',
                        amount: 5000,
                        customerName: studentName.trim(),
                        customerEmail: email.trim(),
                        customerPhone: whatsapp.trim(),
                        profession: ageGroup,
                        productName: 'Kids English Course (Phonics, Reading & Spoken)',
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
                    profession: ageGroup,
                    paymentMethod: 'later',
                    senderNumber: '',
                    txId: '',
                    courseTitle: 'Kids English Course (Phonics, Reading & Spoken)',
                    courseSlug: 'kids-english',
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'আবেদন জমা দেওয়া যায়নি।');
                return;
            }
            setSuccessAdmissionCode(data?.admission?.admissionCode || 'LC-KD-RESERVED');
        } catch {
            setError('নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
            <Navbar />

            {/* Top Offer Strip */}
            <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white px-4 py-2 text-center text-xs sm:text-sm font-black">
                🎨 নতুন Kids Special Batch · কোর্স ফি মাত্র ৳৫,০০০ টাকা (সাথে Phonics ৪-বই ডিজিটাল প্যাক ফ্রি!)
            </div>

            {/* Hero */}
            <section className="bg-gradient-to-br from-slate-950 via-[#220911] to-red-950 text-white py-10 sm:py-14 px-4 sm:px-6 border-b border-red-900/40">
                <div className="mx-auto max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
                    <div className="space-y-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/30 border border-red-400/40 px-3.5 py-1 text-[11px] font-black text-red-100 uppercase">
                            <Sparkles size={13} className="text-amber-300" />
                            ৫–১৩ বছর বয়সী শিশুদের জন্য স্পেশাল প্রোগ্রাম
                        </span>
                        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight">
                            Kids English Course{' '}
                            <span className="text-amber-300">(Phonics, Reading &amp; Spoken)</span>
                        </h1>
                        <p className="text-xs sm:text-base text-slate-200 leading-relaxed">
                            শিশুদের ছোটবেলা থেকেই শুদ্ধ ব্রিটিশ উচ্চারণ, Phonics দিয়ে বই দেখে নিজে পড়া, জড়তাহীন Spoken English এবং Basic Grammar গড়ে তোলার সম্পূর্ণ গাইডেড কোর্স।
                        </p>

                        <div className="flex flex-wrap items-baseline gap-3 pt-1">
                            <span className="text-3xl sm:text-4xl font-black text-amber-300">৳৫,০০০</span>
                            <span className="text-sm text-slate-400 line-through font-bold">৳৮,০০০</span>
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-0.5 text-xs font-black text-emerald-300">
                                + ৳১৯৯ Phonics প্যাক ফ্রি
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-3 pt-2">
                            <a
                                href="#enroll-kids"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white px-6 py-3 text-sm font-black shadow-lg transition"
                            >
                                এখনই ভর্তি হন <ArrowRight size={16} />
                            </a>
                            <Link
                                href="/dashboard/spoken-english/phonics-books"
                                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/20 text-white px-5 py-3 text-sm font-black transition"
                            >
                                <BookOpen size={16} /> ফ্রি Phonics প্রিভিউ দেখুন
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-3xl overflow-hidden border-2 border-red-400/40 shadow-2xl bg-slate-900">
                        <img
                            src="/images/kids-english-cover.jpg"
                            alt="Kids English Course"
                            className="w-full aspect-video object-cover"
                        />
                    </div>
                </div>
            </section>

            {/* Curriculum & Enrollment Grid */}
            <main className="mx-auto max-w-6xl w-full px-4 sm:px-6 py-10 grid lg:grid-cols-12 gap-8 flex-1">
                {/* Curriculum */}
                <div className="lg:col-span-7 space-y-6">
                    <div>
                        <span className="inline-block rounded-full bg-red-100 text-red-800 px-3 py-0.5 text-[11px] font-black uppercase">
                            কোর্সের ভেতরে শিশু যা শিখবে
                        </span>
                        <h2 className="text-xl sm:text-3xl font-black text-slate-900 mt-1.5">
                            ধাপে ধাপে সাজানো ৫টি স্পেশাল মডিউল
                        </h2>
                    </div>

                    <div className="space-y-3">
                        {KIDS_MODULES.map((m) => (
                            <div
                                key={m.step}
                                className="rounded-2xl border-2 border-slate-200 hover:border-red-300 bg-white p-4 sm:p-5 flex items-start gap-4 transition shadow-2xs"
                            >
                                <span className="h-10 w-10 rounded-xl bg-red-600 text-white font-black flex items-center justify-center shrink-0">
                                    {m.step}
                                </span>
                                <div>
                                    <h3 className="text-sm sm:text-base font-black text-slate-950">{m.title}</h3>
                                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{m.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3 pt-2">
                        {[
                            { icon: Volume2, title: '১,৩৫০+ Audio', sub: 'ব্রিটিশ নেটিভ ধ্বনি' },
                            { icon: Mic, title: 'Spoken Practice', sub: 'ভয় ছাড়া ইংরেজি বলা' },
                            { icon: GraduationCap, title: 'সার্টিফিকেট', sub: 'কোর্স শেষে মূল্যায়ন' },
                        ].map((f) => {
                            const Icon = f.icon;
                            return (
                                <div key={f.title} className="rounded-2xl border border-red-200 bg-red-50/50 p-4 text-center space-y-1">
                                    <Icon size={20} className="text-red-600 mx-auto" />
                                    <p className="text-sm font-black text-slate-900">{f.title}</p>
                                    <p className="text-[11px] font-bold text-slate-600">{f.sub}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Admission Form */}
                <div id="enroll-kids" className="lg:col-span-5 scroll-mt-24">
                    <div className="rounded-3xl border-2 border-red-300 bg-white p-6 shadow-xl space-y-5">
                        <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                <Crown size={11} /> Online Admission · ৳৫,০০০
                            </span>
                            <h2 className="text-xl font-black text-slate-950 mt-2">
                                Kids English Course-এ ভর্তি ফর্ম
                            </h2>
                            <p className="text-xs text-slate-600 mt-0.5">
                                পেমেন্ট সফল হওয়া মাত্রই শিক্ষার্থীর অ্যাকাউন্ট ও ডিজিটাল প্যাক আনলক হবে।
                            </p>
                        </div>

                        {successAdmissionCode ? (
                            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 text-center space-y-3">
                                <CheckCircle2 size={36} className="text-emerald-600 mx-auto" />
                                <h3 className="text-lg font-black text-emerald-950">সিট রিজার্ভ সম্পন্ন হয়েছে!</h3>
                                <p className="text-xs font-bold text-emerald-800">
                                    Admission Code: <span className="text-slate-950">{successAdmissionCode}</span>
                                </p>
                                <p className="text-xs text-slate-700">
                                    আমাদের টিম শীঘ্রই WhatsApp-এ যোগাযোগ করবে। আপনি অ্যাকাউন্টে গিয়ে স্ট্যাটাস দেখতে পারবেন।
                                </p>
                                <Link
                                    href="/dashboard/account"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-black"
                                >
                                    আমার অ্যাকাউন্ট খুলুন →
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handleEnroll} className="space-y-3.5">
                                <div>
                                    <label className="block text-xs font-black text-slate-700 mb-1">
                                        শিক্ষার্থীর নাম *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={studentName}
                                        onChange={(e) => setStudentName(e.target.value)}
                                        placeholder="শিশুর / শিক্ষার্থীর সম্পূর্ণ নাম"
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 mb-1">
                                        অভিভাবকের WhatsApp নম্বর *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={whatsapp}
                                        onChange={(e) => setWhatsapp(e.target.value)}
                                        placeholder="01XXXXXXXXX"
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 mb-1">
                                        ইমেইল (পোর্টাল লগইন আইডি) *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="parent@gmail.com"
                                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-black text-slate-700 mb-1">
                                        বয়স / শ্রেণি
                                    </label>
                                    <select
                                        value={ageGroup}
                                        onChange={(e) => setAgeGroup(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                    >
                                        {AGE_GROUPS.map((g) => (
                                            <option key={g} value={g}>
                                                {g}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('eps')}
                                        className={`rounded-xl border-2 p-2.5 text-xs font-black transition cursor-pointer ${
                                            paymentMethod === 'eps'
                                                ? 'border-red-600 bg-red-50 text-red-800'
                                                : 'border-slate-200 text-slate-600'
                                        }`}
                                    >
                                        ⚡ এখনই পেমেন্ট (৳৫,০০০)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('later')}
                                        className={`rounded-xl border-2 p-2.5 text-xs font-black transition cursor-pointer ${
                                            paymentMethod === 'later'
                                                ? 'border-red-600 bg-red-50 text-red-800'
                                                : 'border-slate-200 text-slate-600'
                                        }`}
                                    >
                                        📌 সিট বুক (পরে পেমেন্ট)
                                    </button>
                                </div>

                                {error && (
                                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white py-3.5 text-sm font-black shadow-lg shadow-red-600/25 cursor-pointer disabled:opacity-50 transition"
                                >
                                    {submitting
                                        ? 'প্রসেস হচ্ছে...'
                                        : paymentMethod === 'eps'
                                          ? '⚡ ৳৫,০০০ অনলাইন পেমেন্ট ও ভর্তি →'
                                          : '📌 ফ্রি সিট রিজার্ভ করুন →'}
                                </button>

                                <p className="text-[11px] text-slate-500 font-semibold flex items-center justify-center gap-1.5 pt-1">
                                    <ShieldCheck size={13} className="text-emerald-600" />
                                    bKash · Nagad · Rocket · Card (EPS Verified)
                                </p>
                            </form>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
