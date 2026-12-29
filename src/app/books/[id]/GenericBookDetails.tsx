'use client';

import { useEffect, useState } from 'react';
import {
    CheckCircle2,
    ArrowRight,
    PlayCircle,
    Star,
    Quote,
    CreditCard,
    Truck,
    Smartphone,
    BookOpen,
    Phone,
    MessageCircle,
    Zap,
} from 'lucide-react';
import Link from 'next/link';

type PurchaseMode = 'hardcopy' | 'digital';
type PaymentChannel = 'cod' | 'eps' | 'bkash' | 'nagad' | 'rocket';

export default function GenericBookDetails({ book }: { book: any }) {
    const hasSeparateDigital = Boolean(book.digitalProductId && Number(book.digitalPrice) > 0);
    const [purchaseMode, setPurchaseMode] = useState<PurchaseMode>('hardcopy');
    const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>('cod');

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [address, setAddress] = useState('');
    const [transactionId, setTransactionId] = useState('');

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined' && hasSeparateDigital) {
            const modeParam = new URLSearchParams(window.location.search).get('mode');
            if (modeParam === 'digital') {
                setPurchaseMode('digital');
                setPaymentChannel('bkash');
            }
        }
    }, [hasSeparateDigital]);

    const switchMode = (mode: PurchaseMode) => {
        setPurchaseMode(mode);
        setErrorMsg('');
        if (mode === 'digital' && paymentChannel === 'cod') {
            setPaymentChannel('bkash');
        }
    };

    const payableAmount =
        purchaseMode === 'digital' && hasSeparateDigital
            ? Number(book.digitalPrice)
            : Number(book.price);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (!name.trim() || !phone.trim() || !email.trim()) {
            setErrorMsg('আপনার নাম, মোবাইল নম্বর এবং ইমেইল অবশ্যই পূরণ করুন।');
            return;
        }

        if (purchaseMode === 'digital') {
            if (paymentChannel !== 'eps' && !transactionId.trim()) {
                setErrorMsg(`৳${payableAmount} পেমেন্ট করে Transaction ID (TxID) লিখুন।`);
                return;
            }
        } else {
            if (!address.trim()) {
                setErrorMsg('প্রিন্টেড বই কুরিয়ার ডেলিভারির সম্পূর্ণ ঠিকানা দিন।');
                return;
            }
            if (paymentChannel !== 'cod' && paymentChannel !== 'eps' && !transactionId.trim()) {
                setErrorMsg('আগে পেমেন্ট করলে Transaction ID দিন অথবা "Cash on Delivery" বেছে নিন।');
                return;
            }
        }

        setLoading(true);
        try {
            if (paymentChannel === 'eps') {
                const res = await fetch('/api/payment/eps/init', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        kind: purchaseMode === 'digital' && hasSeparateDigital ? 'subscription' : 'book_order',
                        plan: book.digitalProductId || book.slug,
                        amount: payableAmount,
                        customerName: name.trim(),
                        customerEmail: email.trim(),
                        customerPhone: phone.trim(),
                        password: password.trim() || '123456',
                        address: purchaseMode === 'hardcopy' ? address.trim() : 'Online Digital Pack',
                        bookId: book.id,
                        bookSlug: book.slug,
                        bookTitle: book.title,
                        productName:
                            purchaseMode === 'digital'
                                ? `${book.title} (Digital Pack)`
                                : `${book.title} (Hardcopy + Free Digital)`,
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

            if (purchaseMode === 'digital' && hasSeparateDigital) {
                const res = await fetch('/api/subscription/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        transactionId: transactionId.trim().toUpperCase(),
                        amount: payableAmount,
                        plan: book.digitalProductId,
                    }),
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || 'ডিজিটাল প্যাক পেমেন্ট সাবমিট করা যায়নি।');
                    return;
                }
                setSuccessMsg(
                    data.instantActivation
                        ? `🎉 পেমেন্ট ভেরিফাই হয়েছে! আপনার ডিজিটাল প্যাক এখনই আনলক হয়ে গেছে!`
                        : `✅ আপনার ৳${payableAmount} ডিজিটাল প্যাকের পেমেন্ট জমা হয়েছে ও অ্যাকাউন্ট লগইন হয়েছে! অ্যাডমিন ভেরিফাই হলেই অ্যাক্সেস চালু হবে।`
                );
            } else {
                const payNote =
                    paymentChannel === 'cod'
                        ? 'Cash on Delivery'
                        : `${paymentChannel.toUpperCase()} TxID: ${transactionId.trim().toUpperCase()}`;
                const res = await fetch('/api/book-orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        bookId: book.id,
                        bookSlug: book.slug,
                        bookTitle: book.title,
                        digitalProductId: book.digitalProductId,
                        customerName: name.trim(),
                        phone: phone.trim(),
                        email: email.trim(),
                        password: password.trim() || '123456',
                        address: `${address.trim()} [Payment: ${payNote}]`,
                        totalAmount: book.price,
                    }),
                });
                const data = await res.json();
                if (res.ok) {
                    setSuccessMsg(
                        `✅ "${book.title}" (হার্ডকপি + ফ্রি ডিজিটাল প্যাক) অর্ডার সফল হয়েছে ও অ্যাকাউন্ট লগইন হয়েছে! অর্ডার কনফার্ম হলেই ডিজিটাল প্যাকটি ফ্রি আনলক হবে।`
                    );
                } else {
                    setErrorMsg(data.error || 'অর্ডার জমা দেওয়া যায়নি। আবার চেষ্টা করুন।');
                }
            }
        } catch (err) {
            console.error(err);
            setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        } finally {
            setLoading(false);
        }
    };

    if (successMsg) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] py-16 px-4 flex items-center justify-center">
                <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-200 text-center max-w-md w-full">
                    <CheckCircle2 size={60} className="text-emerald-500 mx-auto mb-5" />
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-3">অভিনন্দন!</h2>
                    <p className="text-sm text-slate-600 mb-6 leading-relaxed">{successMsg}</p>
                    <div className="flex flex-col gap-3">
                        {book.digitalPreviewHref && (
                            <Link
                                href={book.digitalPreviewHref}
                                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3.5 rounded-xl font-black text-sm transition"
                            >
                                ডিজিটাল প্যাক ওপেন করুন <ArrowRight size={17} />
                            </Link>
                        )}
                        <Link
                            href="/dashboard/account"
                            className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3.5 rounded-xl font-black text-sm transition"
                        >
                            আমার অ্যাকাউন্ট দেখুন <ArrowRight size={17} />
                        </Link>
                        <Link
                            href="/books"
                            className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-bold text-xs transition"
                        >
                            আরও বই দেখুন
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-8 sm:pt-16 pb-14 sm:pb-20 font-sans">
            <div className="max-w-6xl mx-auto px-4 md:px-6">
                {/* Main Hero Section */}
                <div className="flex flex-col lg:flex-row gap-6 lg:gap-12 bg-white rounded-3xl sm:rounded-[2rem] shadow-xl overflow-hidden mb-10 sm:mb-16">
                    <div className="lg:w-1/2 p-5 sm:p-10 bg-slate-100 flex items-center justify-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-brand/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />

                        <img
                            src={book.imageUrl || 'https://placehold.co/400x600/e2e8f0/475569?text=Book+Cover'}
                            alt={book.title}
                            className="w-full max-w-sm rounded-xl shadow-2xl relative z-10 hover:scale-105 transition duration-500"
                        />
                    </div>

                    <div className="lg:w-1/2 p-5 sm:p-8 lg:p-12 flex flex-col justify-center">
                        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 mb-4 leading-tight">{book.title}</h1>

                        {/* Clear Dual Price Display */}
                        <div className="flex flex-wrap items-center gap-3 mb-5">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                                <p className="text-[10px] font-black uppercase text-slate-500">হার্ডকপি + ফ্রি ডিজিটাল</p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-2xl sm:text-3xl font-black text-slate-900">৳{book.price}</span>
                                    {book.originalPrice && (
                                        <span className="text-sm text-slate-400 line-through font-bold">৳{book.originalPrice}</span>
                                    )}
                                </div>
                            </div>

                            {hasSeparateDigital && (
                                <div className="rounded-2xl border-2 border-red-200 bg-red-50/70 px-4 py-2.5">
                                    <p className="text-[10px] font-black uppercase text-red-700">শুধু ডিজিটাল প্যাক (Lifetime)</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-2xl sm:text-3xl font-black text-red-600">৳{book.digitalPrice}</span>
                                        {book.digitalOriginalPrice && (
                                            <span className="text-sm text-slate-400 line-through font-bold">
                                                ৳{book.digitalOriginalPrice}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div
                            className="text-slate-700 leading-relaxed mb-6 text-base sm:text-lg"
                            dangerouslySetInnerHTML={{ __html: book.description }}
                        />

                        {book.features && book.features.length > 0 && (
                            <div className="mb-6 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100">
                                <h3 className="font-bold text-slate-900 text-base sm:text-lg mb-3">বইয়ের ভেতরে যা থাকছে:</h3>
                                <ul className="space-y-2.5 text-sm">
                                    {book.features.map((feature: string, i: number) => (
                                        <li key={i} className="flex items-start gap-2.5 text-slate-700 font-medium">
                                            <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Separate Clear Buttons for Hardcopy vs Only Digital Pack */}
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            <a
                                href="#checkout"
                                onClick={() => switchMode('hardcopy')}
                                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-center py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2"
                            >
                                <BookOpen size={16} /> হার্ডকপি + ফ্রি ডিজিটাল (৳{book.price})
                            </a>

                            {hasSeparateDigital && (
                                <a
                                    href="#checkout"
                                    onClick={() => switchMode('digital')}
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white text-center py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm transition shadow-md flex items-center justify-center gap-2"
                                >
                                    <Smartphone size={16} /> শুধু ডিজিটাল প্যাক (৳{book.digitalPrice})
                                </a>
                            )}

                            {book.digitalPreviewHref && (
                                <Link
                                    href={book.digitalPreviewHref}
                                    className="bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 text-indigo-800 text-center py-3.5 px-4 rounded-xl font-black text-xs sm:text-sm transition flex items-center justify-center gap-1.5"
                                >
                                    <PlayCircle size={17} /> ফ্রি প্রিভিউ
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Video Section (If Available) */}
                {book.videoUrl && (
                    <div className="mb-16 max-w-4xl mx-auto">
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-black text-slate-900">Watch Video Demo</h2>
                            <p className="text-slate-500 mt-2">See what&apos;s inside the book before you buy</p>
                        </div>
                        <div className="aspect-video w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900 relative">
                            <iframe
                                src={book.videoUrl}
                                className="absolute inset-0 w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    </div>
                )}

                {/* Dynamic Landing Page Sections */}
                {book.landingPageConfig?.map((section: any) => {
                    if (section.type === 'HERO') {
                        return (
                            <div
                                key={section.id}
                                className="bg-brand text-white rounded-3xl p-6 sm:p-10 md:p-12 text-center mb-12 sm:mb-16 shadow-xl relative overflow-hidden"
                            >
                                <div className="relative z-10">
                                    <h2 className="text-2xl sm:text-4xl md:text-5xl font-black mb-4 leading-tight">
                                        {section.data.title}
                                    </h2>
                                    {section.data.subtitle && (
                                        <p className="text-xl md:text-2xl text-brand-light font-medium max-w-3xl mx-auto">
                                            {section.data.subtitle}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    }
                    if (section.type === 'FEATURES') {
                        return (
                            <div key={section.id} className="mb-16">
                                <h2 className="text-3xl font-black text-center text-slate-900 mb-10">{section.data.title}</h2>
                                <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                                    {section.data.items?.map((item: string, i: number) => (
                                        <div
                                            key={i}
                                            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4 transition hover:shadow-md hover:border-brand/30"
                                        >
                                            <div className="bg-brand/10 p-3 rounded-xl text-brand shrink-0">
                                                <Star size={24} className="fill-brand" />
                                            </div>
                                            <p className="text-slate-700 font-bold text-lg pt-1">{item}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    }
                    if (section.type === 'TESTIMONIALS') {
                        return (
                            <div
                                key={section.id}
                                className="mb-12 sm:mb-16 max-w-5xl mx-auto bg-slate-900 rounded-3xl sm:rounded-[3rem] p-6 sm:p-10 md:p-12 text-center relative overflow-hidden"
                            >
                                <Quote size={120} className="absolute top-0 left-0 -translate-x-4 -translate-y-8 text-white/5" />
                                <h2 className="text-3xl font-black text-white mb-10 relative z-10">What our students say</h2>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                                    {section.data.reviews?.map((review: any, i: number) => (
                                        <div key={i} className="bg-slate-800 p-8 rounded-3xl text-left border border-slate-700">
                                            <div className="flex text-yellow-400 mb-4">
                                                <Star size={16} className="fill-yellow-400" />
                                                <Star size={16} className="fill-yellow-400" />
                                                <Star size={16} className="fill-yellow-400" />
                                                <Star size={16} className="fill-yellow-400" />
                                                <Star size={16} className="fill-yellow-400" />
                                            </div>
                                            <p className="text-slate-300 italic mb-6 leading-relaxed">&ldquo;{review.text}&rdquo;</p>
                                            <p className="text-white font-bold">— {review.name}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    }
                    return null;
                })}

                {/* Separate Checkout & Payment Section */}
                <div
                    id="checkout"
                    className="scroll-mt-20 rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-8 shadow-xl"
                >
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        {/* Left: Option Selector + Payment Channels */}
                        <div className="lg:col-span-5 space-y-5">
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 text-white px-3 py-0.5 text-[10px] font-black uppercase">
                                    <CreditCard size={11} /> আলাদা আলাদা পেমেন্ট অপশন
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                                    প্যাকেজ ও পেমেন্ট বেছে নিন
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                    হার্ডকপি + ফ্রি ডিজিটাল অথবা শুধু ডিজিটাল প্যাক — আপনার পছন্দেরটি আলাদাভাবে পেমেন্ট করুন।
                                </p>
                            </div>

                            {/* Package Switcher */}
                            <div className="space-y-2.5">
                                <p className="text-xs font-black text-slate-700 uppercase tracking-wide">১. কী নিতে চান?</p>
                                <button
                                    type="button"
                                    onClick={() => switchMode('hardcopy')}
                                    className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                        purchaseMode === 'hardcopy'
                                            ? 'border-slate-900 bg-slate-50 shadow-sm'
                                            : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-black text-slate-900">
                                            📦 হার্ডকপি বই + ফ্রি Digital Pack
                                        </span>
                                        <span className="text-xl font-black text-slate-900 shrink-0">৳{book.price}</span>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">
                                        সারা দেশে কুরিয়ারে ছাপানো বই ডেলিভারি + সাথে অনলাইন ডিজিটাল প্যাক সম্পূর্ণ ফ্রি!
                                    </p>
                                </button>

                                {hasSeparateDigital && (
                                    <button
                                        type="button"
                                        onClick={() => switchMode('digital')}
                                        className={`w-full text-left rounded-2xl border-2 p-4 transition cursor-pointer ${
                                            purchaseMode === 'digital'
                                                ? 'border-red-600 bg-red-50/60 shadow-sm'
                                                : 'border-slate-200 bg-[#FAF9F6] hover:border-red-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-black text-slate-900">
                                                📱 শুধু Digital Pack (Only Online)
                                            </span>
                                            <div className="text-right shrink-0">
                                                {book.digitalOriginalPrice && (
                                                    <span className="text-xs line-through text-slate-400 mr-1.5">
                                                        ৳{book.digitalOriginalPrice}
                                                    </span>
                                                )}
                                                <span className="text-xl font-black text-red-600">৳{book.digitalPrice}</span>
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-600 mt-1">
                                            {book.digitalLabel || 'ফোনে ও কম্পিউটারে আজীবন অনলাইন Audio + Interactive ডিজিটাল অ্যাক্সেস!'}
                                        </p>
                                    </button>
                                )}
                            </div>

                            {/* Payment Channels */}
                            <div className="space-y-2.5">
                                <p className="text-xs font-black text-slate-700 uppercase tracking-wide">২. পেমেন্ট মাধ্যম নির্বাচন করুন:</p>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentChannel('eps')}
                                        className={`col-span-2 rounded-xl border-2 p-2.5 text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                                            paymentChannel === 'eps'
                                                ? 'border-emerald-600 bg-emerald-50'
                                                : 'border-slate-200 bg-white hover:border-emerald-300'
                                        }`}
                                    >
                                        <div>
                                            <p className="text-xs font-black text-emerald-800">⚡ Pay Online via EPS Gateway</p>
                                            <p className="text-[10px] font-bold text-slate-600">Card · bKash · Nagad · Rocket · অটো কনফার্ম</p>
                                        </div>
                                        <img
                                            src="/images/eps/checkout-pay-with-eps.png"
                                            alt="Pay with EPS"
                                            className="h-7 w-auto rounded object-contain shrink-0"
                                        />
                                    </button>

                                    {purchaseMode === 'hardcopy' && (
                                        <button
                                            type="button"
                                            onClick={() => setPaymentChannel('cod')}
                                            className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                                paymentChannel === 'cod'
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

                                    <button
                                        type="button"
                                        onClick={() => setPaymentChannel('bkash')}
                                        className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                            paymentChannel === 'bkash'
                                                ? 'border-pink-600 bg-pink-50'
                                                : 'border-slate-200 bg-white hover:border-pink-300'
                                        }`}
                                    >
                                        <p className="text-xs font-black text-pink-700">bKash Payment</p>
                                        <p className="text-[10px] font-bold text-slate-600">Merchant · অটো ভেরিফাই</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentChannel('nagad')}
                                        className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                            paymentChannel === 'nagad'
                                                ? 'border-amber-600 bg-amber-50'
                                                : 'border-slate-200 bg-white hover:border-amber-300'
                                        }`}
                                    >
                                        <p className="text-xs font-black text-amber-800">Nagad (নগদ)</p>
                                        <p className="text-[10px] font-bold text-slate-600">Send Money</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentChannel('rocket')}
                                        className={`rounded-xl border-2 p-2.5 text-left transition cursor-pointer ${
                                            paymentChannel === 'rocket'
                                                ? 'border-purple-600 bg-purple-50'
                                                : 'border-slate-200 bg-white hover:border-purple-300'
                                        }`}
                                    >
                                        <p className="text-xs font-black text-purple-800">Rocket / Upay</p>
                                        <p className="text-[10px] font-bold text-slate-600">Send Money</p>
                                    </button>
                                </div>

                                {paymentChannel === 'eps' && (
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-xs text-emerald-950">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-black text-emerald-800 uppercase">Instant Online Checkout</span>
                                            <span className="font-black text-emerald-700">৳{payableAmount}</span>
                                        </div>
                                        <p>
                                            ফর্ম সাবমিট করলে নিরাপদ <strong>EPS পেমেন্ট গেটওয়ে</strong> ওপেন হবে — কার্ড, বিকাশ, নগদ বা ব্যাংকে পেমেন্ট করলেই সাথে সাথে অর্ডার কনফার্ম ও ডিজিটাল প্যাক আনলক হবে!
                                        </p>
                                        <img
                                            src="/images/eps/checkout-pay-with-eps.png"
                                            alt="EPS Checkout"
                                            className="w-full max-w-xs h-auto rounded-lg border border-emerald-200 bg-white p-1"
                                        />
                                    </div>
                                )}

                                {paymentChannel === 'cod' && purchaseMode === 'hardcopy' && (
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-1 text-xs text-emerald-950">
                                        <p className="font-black">📦 Cash on Delivery — বই হাতে পেয়ে ৳{book.price} পরিশোধ করুন!</p>
                                        <p>অর্ডার কনফার্ম হলেই ফ্রি ডিজিটাল প্যাকটি আপনার অ্যাকাউন্টে আনলক হয়ে যাবে।</p>
                                    </div>
                                )}

                                {paymentChannel === 'bkash' && (
                                    <div className="rounded-2xl border border-pink-200 bg-pink-50 p-4 space-y-1.5 text-xs text-slate-800">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-black text-pink-700 uppercase">bKash Merchant Number</span>
                                            <span className="text-lg font-black text-pink-700 tracking-wide">01965056156</span>
                                        </div>
                                        <p>
                                            ১. বিকাশ App-এর <strong>&quot;Make Payment&quot;</strong> অথবা <strong>*247#</strong> থেকে <strong>01965056156</strong> নম্বরে <strong>৳{payableAmount}</strong> পেমেন্ট করুন।
                                        </p>
                                        <p className="flex items-center gap-1 font-bold text-emerald-800">
                                            <Zap size={13} className="text-emerald-600 shrink-0" />
                                            <span>প্রাপ্ত Transaction ID দিলে অটো/ভেরিফাইয়ে সাথে সাথে আনলক হবে!</span>
                                        </p>
                                    </div>
                                )}

                                {(paymentChannel === 'nagad' || paymentChannel === 'rocket') && (
                                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-1 text-xs text-amber-950">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-black uppercase">
                                                {paymentChannel === 'nagad' ? 'Nagad Personal' : 'Rocket / Personal'}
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
                                <span className="font-bold text-slate-600">সহায়তা:</span>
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

                        {/* Right: Order / Payment Form */}
                        <div className="lg:col-span-7 bg-[#FAF9F6] rounded-3xl border border-slate-200 p-5 sm:p-7">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                                        {purchaseMode === 'digital'
                                            ? `৩. ডিজিটাল প্যাক পেমেন্ট ফর্ম (৳${payableAmount})`
                                            : `৩. হার্ডকপি + ফ্রি ডিজিটাল অর্ডার ফর্ম (৳${payableAmount})`}
                                    </h3>
                                    <span className="rounded-full bg-red-100 text-red-700 px-3 py-0.5 text-xs font-black">
                                        মোট: ৳{payableAmount}
                                    </span>
                                </div>

                                {errorMsg && (
                                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700">
                                        ⚠️ {errorMsg}
                                    </div>
                                )}

                                <div className="grid sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">আপনার নাম *</label>
                                        <input
                                            required
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            placeholder="আপনার পূর্ণ নাম"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল / WhatsApp নম্বর *</label>
                                        <input
                                            required
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            placeholder="017XXXXXXXX"
                                        />
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-3.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Email (অ্যাকাউন্ট লগইন আইডি) *</label>
                                        <input
                                            required
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">অ্যাকাউন্ট পাসওয়ার্ড *</label>
                                        <input
                                            required
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-red-500"
                                            placeholder="কমপক্ষে ৬ অক্ষর"
                                        />
                                    </div>
                                </div>

                                {(purchaseMode === 'digital' || (paymentChannel !== 'cod' && paymentChannel !== 'eps')) && paymentChannel !== 'eps' && (
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            {paymentChannel.toUpperCase()} Transaction ID (TxID) *
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={transactionId}
                                            onChange={(e) => setTransactionId(e.target.value)}
                                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold uppercase outline-none focus:border-red-500"
                                            placeholder="যেমন: BKA8X92K10"
                                        />
                                    </div>
                                )}

                                {purchaseMode === 'hardcopy' && (
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            কুরিয়ার ডেলিভারি ঠিকানা (বাসা নং, রোড, এলাকা, জেলা) *
                                        </label>
                                        <textarea
                                            required
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            rows={3}
                                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-slate-800"
                                            placeholder="পুরো ঠিকানা লিখুন..."
                                        />
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-sm sm:text-base py-3.5 rounded-2xl transition disabled:opacity-70 shadow-lg cursor-pointer"
                                >
                                    {loading
                                        ? 'অর্ডার প্রসেস হচ্ছে...'
                                        : paymentChannel === 'eps'
                                          ? `⚡ EPS দিয়ে ৳${payableAmount} অনলাইন পেমেন্ট করুন →`
                                          : purchaseMode === 'digital'
                                            ? `✅ ৳${payableAmount} পেমেন্ট করে ডিজিটাল প্যাক আনলক করুন →`
                                            : `📦 ৳${payableAmount} হার্ডকপি + ফ্রি ডিজিটাল অর্ডার করুন →`}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
