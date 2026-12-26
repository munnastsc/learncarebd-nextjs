'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Oxford3000AppWidget from '../../../components/Oxford3000AppWidget';
import {
    ArrowRight,
    CheckCircle2,
    Download,
    ExternalLink,
    PlayCircle,
    ShieldCheck,
    Smartphone,
    Sparkles,
} from 'lucide-react';

type BuyPlan = 'digital' | 'printed_book';

export default function Oxford3000LandingPage() {
    const [buyPlan, setBuyPlan] = useState<BuyPlan>('digital');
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

        if (!name.trim() || !email.trim() || !phone.trim()) {
            setErrorMsg('নাম, মোবাইল নম্বর এবং ইমেইল অবশ্যই দিন।');
            return;
        }

        if (buyPlan === 'digital' && !transactionId.trim()) {
            setErrorMsg('০১৭১৪৭৪০৪৩০ নম্বরে ৳১৪৯ টাকা সেন্ড মানি করে Transaction ID (TxID) দিন।');
            return;
        }

        if (buyPlan === 'printed_book' && !address.trim()) {
            setErrorMsg('প্রিন্টেড বই ডেলিভারির সম্পূর্ণ ঠিকানা দিন।');
            return;
        }

        setSubmitting(true);
        try {
            if (buyPlan === 'digital') {
                const res = await fetch('/api/subscription/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        transactionId: transactionId.trim().toUpperCase(),
                        amount: 149,
                        plan: 'oxford_3000',
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'অর্ডার জমা দেওয়া যায়নি।');
                } else {
                    if (data.instantActivation && typeof window !== 'undefined') {
                        localStorage.setItem('lcbd_activated', '1');
                    }
                    setSuccessMsg(
                        data.instantActivation
                            ? '🎉 পেমেন্ট ভেরিফাই হয়েছে! আপনার Oxford 3000™ App আনলক হয়ে গেছে!'
                            : '✅ আপনার পেমেন্ট অনুরোধ জমা হয়েছে ও অ্যাকাউন্ট লগইন হয়েছে! যাচাইয়ের পরপরই App ও কোড স্বয়ংক্রিয়ভাবে আনলক হবে।'
                    );
                }
            } else {
                const res = await fetch('/api/book-orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        bookId: '',
                        bookSlug: '3000-words',
                        bookTitle: 'শিখতেই হবে ৩০০০ শব্দ (Printed Book + Free App Code)',
                        digitalProductId: 'oxford_3000',
                        customerName: name.trim(),
                        phone: phone.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        address: address.trim(),
                        totalAmount: 400,
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'বই অর্ডার করা যায়নি।');
                } else {
                    setSuccessMsg(
                        '✅ ছাপানো বইয়ের অর্ডার সফল হয়েছে এবং আপনার অ্যাকাউন্ট লগইন হয়েছে! বই ডেলিভারির সাথে সাথে Oxford 3000 App-ও আনলক হবে।'
                    );
                }
            }
        } catch {
            setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-20">
            <Navbar dark />

            {/* Pro Hero */}
            <section className="bg-gradient-to-br from-slate-950 via-[#0d1f1c] to-[#1e1233] text-white px-4 sm:px-6 py-10 sm:py-16 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
                <div className="mx-auto max-w-7xl grid lg:grid-cols-12 gap-8 items-center relative z-10">
                    <div className="lg:col-span-7 space-y-5">
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-[11px] font-black text-emerald-200">
                            <Sparkles size={13} className="text-amber-300" />
                            <span>দৈনন্দিন কথোপকথনের ৯৩% শব্দ · Oxford 3000™ + ৫০০ Verbs</span>
                        </div>

                        <h1 className="text-2xl sm:text-5xl font-black leading-[1.18]">
                            Oxford 3000™ Vocabulary{' '}
                            <span className="bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-200 bg-clip-text text-transparent">
                                Smart App &amp; Book
                            </span>
                        </h1>

                        <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                            শব্দ মুখস্থ করে ভুলে যাওয়ার দিন শেষ! আসল Oxford UK/US অডিও, ৪৪ IPA উচ্চারণ, বাংলা অর্থ, ২-লাইনের বাস্তব সংলাপ, ১৪টি বিষয়, Top 500 Verbs (V1–V5), Flashcard ও ১০ নম্বরের Quiz — নিচেই ফ্রি লাইভ ডেমো দেখুন!
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                                href="#buy"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-500 text-white px-5 py-3.5 text-xs sm:text-sm font-black shadow-lg shadow-red-950/40 transition"
                            >
                                💳 এখনই কিনুন (৳১৪৯ App / ৳৪০০ বই) <ArrowRight size={15} />
                            </a>
                            <a
                                href="/downloads/LearnCare-Oxford-3000.apk"
                                download="LearnCare-Oxford-3000.apk"
                                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3.5 text-xs sm:text-sm font-black shadow-lg transition"
                            >
                                <Download size={16} /> Android App (.apk · 4.4 MB)
                            </a>
                            <Link
                                href="/3000-words"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-3.5 text-xs sm:text-sm font-black transition"
                            >
                                <PlayCircle size={16} /> পূর্ণ স্ক্রিন Web App
                            </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-lg">
                            {[
                                { k: '৩,৭০০+', v: 'Oxford শব্দ + অর্থ' },
                                { k: '৫০০', v: 'গুরুত্বপূর্ণ Verbs (V1–V5)' },
                                { k: '১৪ বিষয়', v: 'Flashcard + Quiz + Mic' },
                            ].map((st) => (
                                <div key={st.v} className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5">
                                    <p className="text-base sm:text-xl font-black text-amber-300 leading-none">{st.k}</p>
                                    <p className="text-[10px] sm:text-[11px] font-bold text-slate-300 mt-1">{st.v}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-white/15 bg-white/5 p-3 shadow-2xl backdrop-blur-xs">
                            <img
                                src="/images/oxford-3000-cover.jpg"
                                alt="Oxford 3000 Vocabulary Mastery App and Book"
                                className="w-full rounded-2xl object-cover shadow-lg"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <main className="mx-auto max-w-7xl px-3.5 sm:px-6 pt-10 space-y-12">
                {/* FULL LIVE INTERACTIVE APP DEMO (Embedded Oxford3000AppWidget) */}
                <section id="demo" className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span className="inline-block rounded-full bg-indigo-100 text-indigo-800 px-3 py-0.5 text-[11px] font-black uppercase">
                                👀 কিনার আগে সরাসরি অ্যাপের ২০ শব্দের পূর্ণাঙ্গ Live Demo চালিয়ে দেখুন
                            </span>
                            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mt-1">
                                Daily Goal · V1–V5 Verbs · ২-লাইন সংলাপ · ১৪ বিষয় · Flashcard · Quiz
                            </h2>
                        </div>
                        <a
                            href="#buy"
                            className="shrink-0 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-black transition shadow-sm"
                        >
                            সম্পূর্ণ ৩,৭০০+ শব্দ আনলক (৳১৪৯) →
                        </a>
                    </div>

                    <Oxford3000AppWidget embeddedDemo />
                </section>

                {/* Android App Highlight Strip */}
                <section className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2 max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-[10px] font-black text-emerald-300">
                            <Smartphone size={13} /> অ্যান্ড্রয়েড ও ওয়েব অ্যাপ
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black leading-snug">
                            ফোনে ব্যবহারের জন্য LearnCare Oxford 3000™ Android App ডাউনলোড করুন
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            মাত্র ৪.৪ MB APK ইনস্টল করে Flashcard, Daily 10 Words, Audio Playlist ও ভয়েস উচ্চারণ চেকার ব্যবহার করুন। বইয়ের ভেতরের কোড বা অনলাইন পেমেন্টে সব শব্দ আজীবনের জন্য আনলক হবে।
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 shrink-0">
                        <a
                            href="/downloads/LearnCare-Oxford-3000.apk"
                            download="LearnCare-Oxford-3000.apk"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-3 text-xs font-black transition"
                        >
                            <Download size={15} /> Android App (.apk) ডাউনলোড
                        </a>
                        <Link
                            href="/3000-words"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-3 text-xs font-black transition"
                        >
                            <ExternalLink size={14} /> পূর্ণ স্ক্রিন ওয়েব অ্যাপ
                        </Link>
                    </div>
                </section>

                {/* DIRECT BUY / CHECKOUT SECTION */}
                <section id="buy" className="rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-8 shadow-md">
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-5 space-y-5">
                            <div>
                                <span className="inline-block rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    💳 সরাসরি অনলাইন অর্ডার ও আনলক
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                                    আপনার প্যাকেজটি বেছে নিন
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                    অর্ডার করার সাথে সাথেই আপনার অ্যাকাউন্ট তৈরি ও লগইন হবে।
                                </p>
                            </div>

                            <div className="space-y-3">
                                <button
                                    type="button"
                                    onClick={() => setBuyPlan('digital')}
                                    className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                        buyPlan === 'digital'
                                            ? 'border-red-600 bg-red-50/50 shadow-sm'
                                            : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black text-slate-900">
                                            📱 Oxford 3000™ Digital App (Lifetime)
                                        </span>
                                        <span className="text-xl font-black text-red-600">৳১৪৯</span>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">
                                        Web + Android App-এর ৩,৭০০+ শব্দ, Top 500 Verbs, Audio, Flashcard ও Quiz আজীবন আনলক।
                                    </p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setBuyPlan('printed_book')}
                                    className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                        buyPlan === 'printed_book'
                                            ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                                            : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black text-slate-900">
                                            📕 ছাপানো বই + ফ্রি App কোড
                                        </span>
                                        <span className="text-xl font-black text-indigo-700">৳৪০০</span>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">
                                        “শিখতেই হবে ৩০০০ শব্দ” প্রিন্টেড বই সারা দেশে হোম ডেলিভারি + ভেতরে ফ্রি অ্যাক্টিভেশন কোড!
                                    </p>
                                </button>
                            </div>

                            {buyPlan === 'digital' && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
                                    <p className="font-black">📲 পেমেন্ট নম্বর (bKash / Nagad / Rocket Personal):</p>
                                    <p className="text-lg font-black text-red-700 tracking-wide">01714740430</p>
                                    <p>৳১৪৯ টাকা Send Money করে নিচের ফর্মে Transaction ID (TxID) দিন।</p>
                                </div>
                            )}
                        </div>

                        <div className="lg:col-span-7 bg-[#FAF9F6] rounded-3xl border border-slate-200 p-5 sm:p-7">
                            {successMsg ? (
                                <div className="text-center py-6 space-y-4">
                                    <CheckCircle2 size={56} className="text-emerald-600 mx-auto" />
                                    <h3 className="text-xl font-black text-slate-900">{successMsg}</h3>
                                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                                        <Link
                                            href="/3000-words"
                                            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-xs font-black transition"
                                        >
                                            Oxford 3000 App ওপেন করুন →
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
                                        {buyPlan === 'digital'
                                            ? 'অর্ডার ফর্ম — Digital App Pack (৳১৪৯)'
                                            : 'অর্ডার ফর্ম — ছাপানো বই + ফ্রি App (৳৪০০)'}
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
                                                placeholder="যেমন: Rahat Ahmed"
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
                                            <label className="block text-xs font-bold text-slate-700 mb-1">ইমেইল (লগইনের জন্য) *</label>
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

                                    {buyPlan === 'digital' ? (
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
                                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full rounded-2xl bg-red-600 hover:bg-red-700 text-white py-3.5 text-sm font-black shadow-md transition cursor-pointer disabled:opacity-60"
                                    >
                                        {submitting
                                            ? 'অর্ডার জমা হচ্ছে...'
                                            : buyPlan === 'digital'
                                              ? '✅ ৳১৪৯ পেমেন্ট কনফার্ম ও আনলক করুন →'
                                              : '📦 ৳৪০০ ছাপানো বই + ফ্রি App অর্ডার করুন →'}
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
        </div>
    );
}
