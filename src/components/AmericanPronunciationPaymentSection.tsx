'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, MessageCircle, Phone, ShieldCheck, Zap } from 'lucide-react';

type PaymentMethod = 'eps' | 'bkash' | 'nagad' | 'rocket';

interface AmericanPronunciationPaymentSectionProps {
    onUnlocked?: () => void;
}

export default function AmericanPronunciationPaymentSection({
    onUnlocked: _onUnlocked,
}: AmericanPronunciationPaymentSectionProps) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const payableAmount = 299;

    const handlePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!name.trim() || !phone.trim() || !email.trim()) {
            setErrorMsg('আপনার নাম, মোবাইল নম্বর এবং ইমেইল অবশ্যই পূরণ করুন।');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch('/api/payment/eps/init', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    kind: 'subscription',
                    plan: 'american_pronunciation',
                    amount: payableAmount,
                    customerName: name.trim(),
                    customerEmail: email.trim(),
                    customerPhone: phone.trim(),
                    password: password.trim() || '123456',
                    productName: 'American Pronunciation Mastery (Lifetime)',
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.redirectUrl) {
                setErrorMsg(data.error || 'EPS পেমেন্ট গেটওয়ে চালু করা যায়নি।');
                return;
            }
            window.location.href = data.redirectUrl;
        } catch {
            setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section id="buy" className="scroll-mt-20 rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-8 shadow-md">
            <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Package Card & Payment Channels */}
                <div className="lg:col-span-5 space-y-5">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                            <CreditCard size={11} /> অনলাইন পেমেন্ট ও অটো আনলক
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                            ৳২৯৯ লাইফটাইম অ্যাক্সেস নিন
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1">
                            EPS অনলাইন গেটওয়ের মাধ্যমে Visa/Mastercard, bKash, Nagad, Rocket বা ব্যাংকে পেমেন্ট করলেই সাথে সাথে কোর্স আনলক হবে।
                        </p>
                    </div>

                    <div className="rounded-2xl border-2 border-red-600 bg-red-50/50 p-4 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-black text-slate-900">
                                🇺🇸 American Pronunciation Mastery (Lifetime)
                            </span>
                            <div className="text-right shrink-0">
                                <span className="text-xs line-through text-slate-400 mr-1.5">৳১,২০০</span>
                                <span className="text-2xl font-black text-red-600">৳২৯৯</span>
                            </div>
                        </div>
                        <ul className="mt-2.5 space-y-1 text-xs text-slate-700 font-medium">
                            <li>✓ ১১০টি ধাপে সাজানো মডিউল (001 Cheat Sheet – 109 Assessment)</li>
                            <li>✓ ৩৭৪টি লেসন (৯,৫০০+ শব্দ ও ২,৭০০+ বাক্য Interactive কার্ডে)</li>
                            <li>✓ ৩৬৫টি অডিও, ৭১টি Mouth-Position ভিডিও ও AI Voice Check</li>
                        </ul>
                    </div>

                    <div className="space-y-2.5">
                        <p className="text-xs font-black text-slate-700 uppercase tracking-wide">
                            অনলাইন পেমেন্ট (EPS Gateway):
                        </p>
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-xs text-emerald-950">
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-black text-emerald-800 uppercase">Instant Online Checkout</span>
                                <span className="font-black text-emerald-700">৳{payableAmount}</span>
                            </div>
                            <p>
                                কোনো Transaction ID টাইপ করতে হবে না! ফর্ম সাবমিট করলে নিরাপদ <strong>EPS গেটওয়ে</strong> খুলবে — কার্ড, বিকাশ, নগদ, রকেট বা ব্যাংকে পেমেন্ট করলেই সাথে সাথে কোর্স আনলক হবে।
                            </p>
                            <img
                                src="/images/eps/checkout-pay-with-eps.png"
                                alt="EPS Checkout"
                                className="w-full max-w-xs h-auto rounded-lg border border-emerald-200 bg-white p-1"
                            />
                        </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-600">পেমেন্ট সাপোর্ট:</span>
                        <div className="flex items-center gap-3 font-black">
                            <a href="tel:01714740430" className="text-slate-800 hover:text-red-600 flex items-center gap-1">
                                <Phone size={13} /> 01714740430
                            </a>
                            <a
                                href="https://wa.me/8801714740430"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-700 hover:underline flex items-center gap-1"
                            >
                                <MessageCircle size={13} /> WhatsApp
                            </a>
                        </div>
                    </div>
                </div>

                {/* Right Column: Enrollment Form */}
                <div className="lg:col-span-7 bg-[#FAF9F6] rounded-3xl border border-slate-200 p-5 sm:p-7">
                    {successMsg ? (
                        <div className="text-center py-6 space-y-4">
                            <CheckCircle2 size={56} className="text-emerald-600 mx-auto" />
                            <h3 className="text-lg sm:text-xl font-black text-slate-900">{successMsg}</h3>
                            <div className="flex flex-wrap justify-center gap-3 pt-2">
                                <Link
                                    href="/dashboard/american-pronunciation"
                                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-3 text-xs font-black transition"
                                >
                                    American Pronunciation স্টুডিও খুলুন →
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
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                                <h3 className="text-base sm:text-lg font-black text-slate-900">
                                    এনরোল ফর্ম — American Pronunciation Practice
                                </h3>
                                <span className="rounded-full bg-red-100 text-red-700 px-3 py-0.5 text-xs font-black">
                                    Lifetime · ৳২৯৯
                                </span>
                            </div>

                            {errorMsg && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700">
                                    ⚠️ {errorMsg}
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

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 text-sm font-black shadow-md transition cursor-pointer disabled:opacity-60"
                            >
                                {submitting
                                    ? 'প্রসেস হচ্ছে...'
                                    : '⚡ EPS দিয়ে ৳২৯৯ অনলাইন পেমেন্ট করুন →'}
                            </button>

                            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 font-bold">
                                <ShieldCheck size={14} className="text-emerald-600" />
                                <span>পেমেন্টের সাথে সাথেই আপনার স্টুডেন্ট অ্যাকাউন্ট তৈরি ও লগইন হবে</span>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}
