'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, Phone, MessageCircle, ShieldCheck, Truck, Zap } from 'lucide-react';

type BuyOption = 'online_course' | 'printed_book';
type PaymentMethod = 'eps' | 'bkash' | 'nagad' | 'rocket' | 'cod';

interface IpaPaymentSectionProps {
    onUnlocked?: () => void;
}

export default function IpaPaymentSection({ onUnlocked }: IpaPaymentSectionProps) {
    const [buyOption, setBuyOption] = useState<BuyOption>('online_course');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [instantUnlocked, setInstantUnlocked] = useState(false);

    const handleSelectBuyOption = (opt: BuyOption) => {
        setBuyOption(opt);
        setErrorMsg('');
        if (opt === 'online_course' && paymentMethod === 'cod') {
            setPaymentMethod('bkash');
        }
    };

    const handlePurchase = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!name.trim() || !phone.trim() || !email.trim()) {
            setErrorMsg('আপনার নাম, মোবাইল নম্বর এবং ইমেইল অবশ্যই পূরণ করুন।');
            return;
        }

        if (buyOption === 'online_course' && paymentMethod !== 'eps' && !transactionId.trim()) {
            setErrorMsg('পেমেন্ট সম্পন্ন করে Transaction ID (TxID) দিন।');
            return;
        }

        if (buyOption === 'printed_book' && !address.trim()) {
            setErrorMsg('৭৮ পৃষ্ঠার প্রিন্টেড বই ডেলিভারির সম্পূর্ণ ঠিকানা দিন।');
            return;
        }

        if (buyOption === 'printed_book' && paymentMethod !== 'cod' && paymentMethod !== 'eps' && !transactionId.trim()) {
            setErrorMsg('আগে পেমেন্ট করলে Transaction ID দিন অথবা "Cash on Delivery" বেছে নিন।');
            return;
        }

        setSubmitting(true);
        try {
            if (paymentMethod === 'eps') {
                const res = await fetch('/api/payment/eps/init', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        kind: buyOption === 'online_course' ? 'subscription' : 'book_order',
                        plan: 'ipa_phonetics',
                        amount: payableAmount,
                        customerName: name.trim(),
                        customerEmail: email.trim(),
                        customerPhone: phone.trim(),
                        password: password.trim() || '123456',
                        address: buyOption === 'printed_book' ? address.trim() : 'Online Course Access',
                        bookSlug: 'ipa-phonetics-master',
                        bookTitle: buyOption === 'printed_book' ? 'IPA 44 Sounds & British Phonetics Master Book' : '',
                        productName:
                            buyOption === 'online_course'
                                ? 'IPA 44 Sounds & Phonetics Master Course'
                                : 'IPA 44 Printed Book + Free Online Course',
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
                    setErrorMsg(data.error || 'পেমেন্ট সাবমিট করা যায়নি।');
                    return;
                }
                if (data.instantActivation) {
                    setInstantUnlocked(true);
                    setSuccessMsg('🎉 পেমেন্ট তাৎক্ষণিক ভেরিফাই হয়েছে! আপনার IPA 44 Sounds & Phonetics কোর্স সম্পূর্ণ আনলক হয়ে গেছে!');
                    onUnlocked?.();
                } else {
                    setSuccessMsg('✅ আপনার পেমেন্ট রিকোয়েস্ট জমা হয়েছে এবং অ্যাকাউন্ট লগইন হয়েছে! অ্যাডমিন যাচাইয়ের সাথে সাথেই কোর্স আনলক হয়ে যাবে।');
                }
            } else {
                const payNote =
                    paymentMethod === 'cod'
                        ? 'Cash on Delivery'
                        : `${paymentMethod.toUpperCase()} TxID: ${transactionId.trim().toUpperCase()}`;
                const res = await fetch('/api/book-orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        bookId: '',
                        bookSlug: 'ipa-phonetics-master',
                        bookTitle: `IPA 44 Sounds & British Phonetics Master Book (${payNote})`,
                        digitalProductId: 'ipa_phonetics',
                        customerName: name.trim(),
                        phone: phone.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        address: `${address.trim()} [Payment: ${payNote}]`,
                        totalAmount: 550,
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'বই অর্ডার করা যায়নি।');
                    return;
                }
                setSuccessMsg(
                    '✅ ৭৮ পৃষ্ঠার প্রিন্টেড বইয়ের অর্ডার সফল হয়েছে ও অ্যাকাউন্ট লগইন হয়েছে! অর্ডার কনফার্ম হলেই অনলাইন 3D IPA কোর্স ও বই ফ্রি আনলক হবে।'
                );
            }
        } catch {
            setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        } finally {
            setSubmitting(false);
        }
    };

    const payableAmount = buyOption === 'online_course' ? 199 : 550;

    return (
        <section id="buy" className="scroll-mt-20 rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-8 shadow-md">
            <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Package + bKash/Nagad/Rocket Payment Channels */}
                <div className="lg:col-span-5 space-y-5">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                            <CreditCard size={11} /> অনলাইন পেমেন্ট ও অর্ডার সিস্টেম
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                            প্যাকেজ ও পেমেন্ট পদ্ধতি বেছে নিন
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1">
                            bKash Merchant, Nagad, Rocket বা ক্যাশ অন ডেলিভারিতে অর্ডার করলেই অ্যাকাউন্ট তৈরি ও লগইন হবে।
                        </p>
                    </div>

                    {/* Step 1: Select Package */}
                    <div className="space-y-2.5">
                        <p className="text-xs font-black text-slate-700 uppercase tracking-wide">১. প্যাকেজ নির্বাচন করুন:</p>
                        <button
                            type="button"
                            onClick={() => handleSelectBuyOption('online_course')}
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
                                <div className="text-right shrink-0">
                                    <span className="text-xs line-through text-slate-400 mr-1.5">৳৫৫০</span>
                                    <span className="text-xl font-black text-red-600">৳১৯৯</span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                                ৪৪ ধ্বনি 3D স্টুডিও, ৪৪ Classifier, ৮৮০ শব্দ অডিও, ৫ গেম ও ৭৮ পৃষ্ঠার ডিজিটাল বই।
                            </p>
                        </button>

                        <button
                            type="button"
                            onClick={() => handleSelectBuyOption('printed_book')}
                            className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                buyOption === 'printed_book'
                                    ? 'border-teal-700 bg-teal-50/50 shadow-sm'
                                    : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-black text-slate-900">
                                    📕 ৭৮ পৃষ্ঠার রঙিন প্রিন্টেড বই + ফ্রি কোর্স
                                </span>
                                <span className="text-xl font-black text-teal-700 shrink-0">৳৫৫০</span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                                সারা দেশে কুরিয়ারে রঙিন প্রিন্টেড বই ডেলিভারি + অনলাইন IPA 44 কোর্স সম্পূর্ণ ফ্রি!
                            </p>
                        </button>
                    </div>

                    {/* Step 2: Select Payment Method */}
                    <div className="space-y-2.5">
                        <p className="text-xs font-black text-slate-700 uppercase tracking-wide">২. পেমেন্ট মাধ্যম নির্বাচন করুন:</p>
                        <div className="grid grid-cols-2 gap-2">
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
                                    <p className="text-[10px] font-bold text-slate-600">Card · bKash · Nagad · Rocket · অটো অ্যাক্সেস</p>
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
                                <p className="text-xs font-black text-pink-700">bKash Payment</p>
                                <p className="text-[10px] font-bold text-slate-600">Merchant · অটো ভেরিফাই</p>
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
                                <p className="text-xs font-black text-amber-800">Nagad (নগদ)</p>
                                <p className="text-[10px] font-bold text-slate-600">Send Money</p>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('rocket')}
                                className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                    paymentMethod === 'rocket'
                                        ? 'border-purple-600 bg-purple-50'
                                        : 'border-slate-200 bg-white hover:border-purple-300'
                                }`}
                            >
                                <p className="text-xs font-black text-purple-800">Rocket / Upay</p>
                                <p className="text-[10px] font-bold text-slate-600">Send Money</p>
                            </button>

                            {buyOption === 'printed_book' && (
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('cod')}
                                    className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                        paymentMethod === 'cod'
                                            ? 'border-emerald-600 bg-emerald-50'
                                            : 'border-slate-200 bg-white hover:border-emerald-300'
                                    }`}
                                >
                                    <p className="text-xs font-black text-emerald-800 flex items-center gap-1">
                                        <Truck size={12} /> Cash on Delivery
                                    </p>
                                    <p className="text-[10px] font-bold text-slate-600">বই হাতে পেয়ে টাকা দিন</p>
                                </button>
                            )}
                        </div>

                        {/* Channel Instruction Card */}
                        {paymentMethod === 'eps' && (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-xs text-emerald-950">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-black text-emerald-800 uppercase">Instant Online Checkout</span>
                                    <span className="font-black text-emerald-700">৳{payableAmount}</span>
                                </div>
                                <p>
                                    ফর্ম পূরণ করে বাটনে ক্লিক করলে নিরাপদ <strong>EPS পেমেন্ট গেটওয়ে</strong> খুলবে। কার্ড, বিকাশ, নগদ, রকেট বা ব্যাংকে পেমেন্ট করলেই সাথে সাথে অ্যাক্সেস চালু হবে।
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
                                    <span>SMS-এ আসা Transaction ID দিলে সাথে সাথে/ভেরিফাইয়ে আনলক হবে!</span>
                                </p>
                            </div>
                        )}

                        {(paymentMethod === 'nagad' || paymentMethod === 'rocket') && (
                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-black uppercase">
                                        {paymentMethod === 'nagad' ? 'Nagad Personal' : 'Rocket / Personal'}
                                    </span>
                                    <span className="text-lg font-black text-red-700 tracking-wide">01714740430</span>
                                </div>
                                <p>
                                    <strong>01714740430</strong> নম্বরে <strong>৳{payableAmount}</strong> Send Money করে নিচের ফর্মে Transaction ID (TxID) দিন।
                                </p>
                            </div>
                        )}

                        {paymentMethod === 'cod' && (
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-1 text-xs text-emerald-950">
                                <p className="font-black">📦 Cash on Delivery — বই হাতে পেয়ে ৳৫৫০ পরিশোধ করুন!</p>
                                <p>ডেলিভারি কনফার্ম হলেই অনলাইন 3D IPA কোর্স আপনার অ্যাকাউন্টে আনলক করে দেওয়া হবে।</p>
                            </div>
                        )}
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-600">পেমেন্ট হেল্পলাইন:</span>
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

                {/* Right Column: Checkout Form */}
                <div className="lg:col-span-7 bg-[#FAF9F6] rounded-3xl border border-slate-200 p-5 sm:p-7">
                    {successMsg ? (
                        <div className="text-center py-6 space-y-4">
                            <CheckCircle2 size={56} className="text-emerald-600 mx-auto" />
                            <h3 className="text-lg sm:text-xl font-black text-slate-900">{successMsg}</h3>
                            <div className="flex flex-wrap justify-center gap-3 pt-2">
                                <Link
                                    href="/dashboard/ipa-phonetics"
                                    onClick={() => {
                                        if (instantUnlocked && typeof window !== 'undefined') {
                                            window.location.href = '/dashboard/ipa-phonetics';
                                        }
                                    }}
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
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                                <h3 className="text-base sm:text-lg font-black text-slate-900">
                                    {buyOption === 'online_course'
                                        ? '৩. এনরোল ফর্ম — Online Course (৳১৯৯)'
                                        : '৩. অর্ডার ফর্ম — ৭৮ পাতার বই + কোর্স (৳৫৫০)'}
                                </h3>
                                <span className="rounded-full bg-red-100 text-red-700 px-3 py-0.5 text-xs font-black">
                                    মোট: ৳{payableAmount}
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

                            {(buyOption === 'online_course' || (paymentMethod !== 'cod' && paymentMethod !== 'eps')) && paymentMethod !== 'eps' && (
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

                            {buyOption === 'printed_book' && (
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
                                    : paymentMethod === 'eps'
                                      ? `⚡ EPS দিয়ে ৳${payableAmount} অনলাইন পেমেন্ট করুন →`
                                      : buyOption === 'online_course'
                                        ? '✅ ৳১৯৯ পেমেন্ট কনফার্ম ও কোর্স আনলক করুন →'
                                        : '📦 ৳৫৫০ প্রিন্টেড বই + ফ্রি কোর্স অর্ডার করুন →'}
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
