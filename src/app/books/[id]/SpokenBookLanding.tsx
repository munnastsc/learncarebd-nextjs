'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    CheckCircle2,
    Download,
    MessageCircle,
    Phone,
    PlayCircle,
    Star,
} from 'lucide-react';

export default function SpokenBookLanding() {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [success, setSuccess] = useState(false);

    const handleBookOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSubmitting(true);
        try {
            const res = await fetch('/api/book-orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookId: '',
                    bookSlug: '3000-words',
                    bookTitle: 'শিখতেই হবে ৩০০০ শব্দ (Printed Book + Free Oxford App)',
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
            if (res.ok) {
                setSuccess(true);
            } else {
                setErrorMsg(data.error || 'অর্ডার সম্পন্ন করা যায়নি।');
            }
        } catch {
            setErrorMsg('নেটওয়ার্ক এরর হয়েছে। আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-amber-50 pt-8 sm:pt-16 pb-12 sm:pb-16 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 font-black text-xs mb-5 border border-amber-200">
                                <Star size={14} className="fill-amber-500" /> ১০০% কার্যকরী স্পোকেন English বই + ফ্রি App
                            </div>
                            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 leading-[1.15] mb-4 sm:mb-5">
                                ইংরেজিতে সাবলীল হতে চান?{' '}
                                <span className="text-red-600">শিখতেই হবে ৩০০০ শব্দ!</span>
                            </h1>
                            <p className="text-sm sm:text-lg text-slate-600 mb-7 leading-relaxed">
                                Vocabulary মুখস্থ করে ভুলে যান? এই বইটি এবং আমাদের{' '}
                                <span className="font-bold text-indigo-700">Oxford সাউন্ড সাপোর্টেড Web ও Android App</span>{' '}
                                দিয়ে শিখুন আজীবন মনে রাখার মতো করে!
                            </p>

                            <div className="flex flex-wrap gap-3">
                                <a
                                    href="#order"
                                    className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3.5 rounded-xl font-black text-sm sm:text-base transition shadow-md"
                                >
                                    অর্ডার করুন ৳৪০০ <ArrowRight size={16} />
                                </a>
                                <a
                                    href="/downloads/LearnCare-Oxford-3000.apk"
                                    download="LearnCare-Oxford-3000.apk"
                                    className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3.5 rounded-xl font-black text-sm transition"
                                >
                                    <Download size={16} /> Android App (.apk)
                                </a>
                                <Link
                                    href="/courses/oxford-3000-vocabulary-mastery#demo"
                                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-indigo-700 border-2 border-indigo-200 px-5 py-3.5 rounded-xl font-black text-sm transition"
                                >
                                    <PlayCircle size={18} /> লাইভ Demo ও ৳১৪৯ App
                                </Link>
                            </div>
                        </div>

                        <div className="relative">
                            <img
                                src="/book-cover.png"
                                alt="3000 Words Book"
                                className="relative z-10 w-full max-w-sm mx-auto drop-shadow-2xl rounded-2xl"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">বই ও অ্যাপের বিশেষত্ব</h2>
                        <p className="text-sm text-slate-600">কেন এই বইটি আপনার স্পোকেন English-এর জন্য সেরা?</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-5">
                        {[
                            { title: 'দৈনন্দিন ৩০০০ শব্দ', desc: 'যে ৩০০০ শব্দ জানলে আপনি প্রতিদিনের ৯৩% কথা ইংরেজিতে বলতে পারবেন।' },
                            { title: 'Web + Android Audio App ফ্রি', desc: 'প্রতিটি শব্দের ব্রিটিশ উচ্চারণ ও ২-লাইন সংলাপ শুনতে পাবেন আমাদের নিজস্ব App-এ।' },
                            { title: 'সহজ বাংলা অর্থ ও Top 500 Verbs', desc: 'প্রতিটি শব্দের সহজ বাংলা অর্থ, IPA এবং V1–V5 কনজুগেশন দেওয়া আছে।' },
                        ].map((feature, i) => (
                            <div key={i} className="bg-[#FAF9F6] p-6 rounded-2xl border border-slate-200">
                                <div className="w-11 h-11 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mb-4">
                                    <CheckCircle2 size={22} />
                                </div>
                                <h3 className="text-lg font-black text-slate-900 mb-2">{feature.title}</h3>
                                <p className="text-sm text-slate-600">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Direct Order Form Section */}
            <section id="order" className="py-12 sm:py-16 bg-slate-950 text-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-6">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl sm:text-4xl font-black mb-2">আজই আপনার কপি অর্ডার করুন (৳৪০০)</h2>
                        <p className="text-sm text-slate-300">অর্ডার করলেই অ্যাকাউন্ট তৈরি হবে এবং বইয়ের সাথে ফ্রি App কোড পাবেন।</p>
                    </div>

                    <div className="bg-white text-slate-900 p-5 sm:p-8 rounded-3xl shadow-xl">
                        {success ? (
                            <div className="text-center py-6 space-y-4">
                                <CheckCircle2 size={54} className="text-emerald-600 mx-auto" />
                                <h3 className="text-xl font-black text-slate-900">অর্ডার কনফার্মড!</h3>
                                <p className="text-sm text-slate-600">
                                    আপনার অ্যাকাউন্ট তৈরি ও লগইন হয়েছে। অর্ডার কনফার্ম হওয়ার সাথে সাথেই আপনার অ্যাকাউন্টে Oxford 3000 App আনলক হয়ে যাবে।
                                </p>
                                <div className="flex flex-wrap justify-center gap-3">
                                    <Link href="/dashboard/account" className="rounded-xl bg-slate-900 text-white px-5 py-3 text-xs font-black">
                                        আমার অ্যাকাউন্ট দেখুন →
                                    </Link>
                                    <Link href="/3000-words" className="rounded-xl bg-emerald-600 text-white px-5 py-3 text-xs font-black">
                                        App ডেমো দেখুন →
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleBookOrder} className="space-y-4">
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
                                            placeholder="পুরো নাম"
                                            className="w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল নম্বর *</label>
                                        <input
                                            type="tel"
                                            required
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="017XXXXXXXX"
                                            className="w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                        />
                                    </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">ইমেইল *</label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="email@gmail.com"
                                            className="w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">পাসওয়ার্ড *</label>
                                        <input
                                            type="password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="লগইন পাসওয়ার্ড"
                                            className="w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">পূর্ণাঙ্গ ডেলিভারি ঠিকানা *</label>
                                    <textarea
                                        rows={2}
                                        required
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="বাসা/রাস্তা, থানা, জেলা"
                                        className="w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full rounded-2xl bg-red-600 hover:bg-red-700 text-white py-3.5 text-sm font-black transition cursor-pointer disabled:opacity-60"
                                >
                                    {submitting ? 'অর্ডার জমা হচ্ছে...' : '📦 কনফার্ম অর্ডার (৳৪০০ ক্যাশ অন ডেলিভারি)'}
                                </button>
                                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-center gap-4 text-xs font-bold">
                                    <a href="tel:01714740430" className="inline-flex items-center gap-1.5 text-slate-700 hover:text-indigo-700">
                                        <Phone size={15} /> কল করুন: 01714740430
                                    </a>
                                    <a href="https://wa.me/8801714740430" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline">
                                        <MessageCircle size={15} /> WhatsApp-এ অর্ডার
                                    </a>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
