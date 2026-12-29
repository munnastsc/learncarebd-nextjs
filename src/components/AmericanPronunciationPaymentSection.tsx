'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, MessageCircle, Phone, ShieldCheck, Zap } from 'lucide-react';

type PaymentMethod = 'eps' | 'bkash' | 'nagad' | 'rocket';

interface AmericanPronunciationPaymentSectionProps {
    onUnlocked?: () => void;
}

export default function AmericanPronunciationPaymentSection({
    onUnlocked,
}: AmericanPronunciationPaymentSectionProps) {
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [instantUnlocked, setInstantUnlocked] = useState(false);

    const payableAmount = 299;

    const handlePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!name.trim() || !phone.trim() || !email.trim()) {
            setErrorMsg('আপনার নাম, মোবাইল নম্বর এবং ইমেইল অবশ্যই পূরণ করুন।');
            return;
        }
        if (paymentMethod !== 'eps' && !transactionId.trim()) {
            setErrorMsg('পেমেন্ট সম্পন্ন করে Transaction ID (TxID) দিন।');
            return;
        }

        setSubmitting(true);
        try {
            if (paymentMethod === 'eps') {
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
                return;
            }

            const res = await fetch('/api/subscription/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    password: password.trim() || '123456',
                    transactionId: transactionId.trim().toUpperCase(),
                    amount: payableAmount,
                    plan: 'american_pronunciation',
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || 'পেমেন্ট সাবমিট করা যায়নি।');
                return;
            }
            if (data.instantActivation) {
                setInstantUnlocked(true);
                setSuccessMsg('🎉 পেমেন্ট তাৎক্ষণিক ভেরিফাই হয়েছে! আপনার American Pronunciation Practice (১১০ মডিউল) সম্পূর্ণ আনলক হয়েছে!');
                onUnlocked?.();
            } else {
                setSuccessMsg(
                    '✅ আপনার পেমেন্ট রিকোয়েস্ট জমা হয়েছে এবং অ্যাকাউন্ট লগইন হয়েছে! অ্যাডমিন যাচাইয়ের সাথে সাথেই সব ১১০টি মডিউল আনলক হয়ে যাবে।'
                );
            }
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
                            bKash Merchant, Nagad অথবা Rocket-এ পেমেন্ট করলেই স্টুডেন্ট অ্যাকাউন্ট তৈরি ও লগইন হবে।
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
                            পেমেন্ট মাধ্যম বেছে নিন:
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setPaymentMethod('eps')}
                                className={`col-span-2 rounded-xl border-2 p-2.5 text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                                    paymentMethod === 'eps'
                                        ? 'border-emerald-600 bg-emerald-50'
                                        : 'border-slate-200 bg-white hover:border-emerald-300'
                                }`}
                            >
                                <div>
                                    <p className="text-xs font-black text-emerald-800">⚡ Pay Online via EPS Gateway</p>
                                    <p className="text-[10px] font-bold text-slate-600">Visa/Mastercard · bKash · Nagad · Rocket · Bank</p>
                                </div>
                                <img
                                    src="/images/eps/checkout-pay-with-eps.png"
                                    alt="Pay with EPS"
                                    className="h-7 w-auto rounded object-contain shrink-0"
                                />
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('bkash')}
                                className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                    paymentMethod === 'bkash'
                                        ? 'border-pink-600 bg-pink-50'
                                        : 'border-slate-200 bg-white hover:border-pink-300'
                                }`}
                            >
                                <p className="text-xs font-black text-pink-700">bKash</p>
                                <p className="text-[10px] font-bold text-slate-600">Merchant · অটো</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('nagad')}
                                className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                    paymentMethod === 'nagad'
                                        ? 'border-amber-600 bg-amber-50'
                                        : 'border-slate-200 bg-white hover:border-amber-300'
                                }`}
                            >
                                <p className="text-xs font-black text-amber-800">Nagad</p>
                                <p className="text-[10px] font-bold text-slate-600">Send Money</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('rocket')}
                                className={`col-span-2 rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                    paymentMethod === 'rocket'
                                        ? 'border-purple-600 bg-purple-50'
                                        : 'border-slate-200 bg-white hover:border-purple-300'
                                }`}
                            >
                                <p className="text-xs font-black text-purple-800">Rocket / Upay</p>
                                <p className="text-[10px] font-bold text-slate-600">Send Money</p>
                            </button>
                        </div>

                        {paymentMethod === 'eps' && (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-xs text-emerald-950">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-black text-emerald-800 uppercase">Instant Online Checkout</span>
                                    <span className="font-black text-emerald-700">৳{payableAmount}</span>
                                </div>
                                <p>
                                    কোনো Transaction ID টাইপ করতে হবে না! ফর্ম সাবমিট করলে নিরাপদ <strong>EPS গেটওয়ে</strong> খুলবে — কার্ড, বিকাশ, নগদ বা ব্যাংকে পেমেন্ট করলেই সাথে সাথে কোর্স আনলক হবে।
                                </p>
                                <img
                                    src="/images/eps/checkout-pay-with-eps.png"
                                    alt="EPS Checkout"
                                    className="w-full max-w-xs h-auto rounded-lg border border-emerald-200 bg-white p-1"
                                />
                            </div>
                        )}

                        {paymentMethod === 'bkash' && (
                            <div className="rounded-2xl border border-pink-200 bg-pink-50 p-4 space-y-1.5 text-xs text-slate-800">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-black text-pink-700 uppercase">bKash Merchant Number</span>
                                    <span className="text-lg font-black text-pink-700 tracking-wide">01965056156</span>
                                </div>
                                <p>
                                    ১. বিকাশ App-এর <strong>&quot;Make Payment&quot;</strong> অথবা <strong>*247#</strong> ডায়াল করে <strong>Payment</strong>-এ যান।
                                </p>
                                <p>
                                    ২. নম্বর <strong>01965056156</strong> ও পরিমাণ <strong>৳{payableAmount}</strong> দিয়ে পেমেন্ট করুন।
                                </p>
                                <p className="flex items-center gap-1 font-bold text-emerald-800 pt-1">
                                    <Zap size={13} className="text-emerald-600 shrink-0" />
                                    <span>SMS-এর Transaction ID দিলে সাথে সাথে/যাচাইয়ে কোর্স আনলক হবে!</span>
                                </p>
                            </div>
                        )}

                        {(paymentMethod === 'nagad' || paymentMethod === 'rocket') && (
                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-black uppercase">
                                        {paymentMethod === 'nagad' ? 'Nagad Personal' : 'Rocket / Upay Personal'}
                                    </span>
                                    <span className="text-lg font-black text-red-700 tracking-wide">01714740430</span>
                                </div>
                                <p>
                                    <strong>01714740430</strong> নম্বরে <strong>৳{payableAmount}</strong> Send Money করে নিচের ফর্মে Transaction ID (TxID) দিন।
                                </p>
                            </div>
                        )}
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
                                    onClick={() => {
                                        if (instantUnlocked && typeof window !== 'undefined') {
                                            window.location.href = '/dashboard/american-pronunciation';
                                        }
                                    }}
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

                            {paymentMethod !== 'eps' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        {paymentMethod.toUpperCase()} Transaction ID (TxID) *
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
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-2xl bg-red-600 hover:bg-red-700 text-white py-3.5 text-sm font-black shadow-md transition cursor-pointer disabled:opacity-60"
                            >
                                {submitting
                                    ? 'প্রসেস হচ্ছে...'
                                    : paymentMethod === 'eps'
                                      ? '⚡ EPS দিয়ে ৳২৯৯ অনলাইন পেমেন্ট করুন →'
                                      : '✅ ৳২৯৯ পেমেন্ট কনফার্ম ও কোর্স আনলক করুন →'}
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
