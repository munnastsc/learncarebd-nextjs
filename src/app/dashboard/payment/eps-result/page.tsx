'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, Home, RotateCcw } from 'lucide-react';

const PLAN_DESTINATIONS: Record<string, { label: string; href: string }> = {
    starter_combo: { label: 'Starter ৩-প্যাকেজ হাব খুলুন', href: '/starter' },
    accent_reading_bundle: { label: 'সব Reading ও Accent কোর্স খুলুন', href: '/dashboard/account' },
    phonics: { label: 'Phonics Books পোর্টাল খুলুন', href: '/dashboard/spoken-english/phonics-books' },
    how_to_read: { label: 'How to Read English পোর্টাল খুলুন', href: '/dashboard/books/how-to-read-english' },
    oxford_3000: { label: 'Oxford 3000+ মাস্টার পোর্টাল খুলুন', href: '/3000-words' },
    ipa_phonetics: { label: 'IPA Phonetics Master খুলুন', href: '/dashboard/ipa-phonetics' },
    american_pronunciation: {
        label: 'American Pronunciation স্টুডিও খুলুন',
        href: '/dashboard/american-pronunciation',
    },
    reading_pronunciation: {
        label: 'Reading & Pronunciation কোর্স পোর্টাল',
        href: '/courses/reading-pronunciation',
    },
    kids_english: {
        label: 'Kids English ও Phonics ৪-বই পোর্টাল খুলুন',
        href: '/dashboard/spoken-english/phonics-books',
    },
    spoken: { label: 'Spoken English Pro ড্যাশবোর্ড', href: '/dashboard/spoken-english' },
    spoken_3m: { label: 'Spoken English Pro ড্যাশবোর্ড', href: '/dashboard/spoken-english' },
    grammar: { label: 'Grammar Mastery পোর্টাল', href: '/dashboard/grammar' },
    ielts_spoken: { label: 'IELTS + Spoken ওয়ার্কস্পেস খুলুন', href: '/dashboard' },
    ielts_spoken_3m: { label: 'IELTS + Spoken ওয়ার্কস্পেস খুলুন', href: '/dashboard' },
    unlimited_chat: { label: 'VIP IELTS ওয়ার্কস্পেস খুলুন', href: '/dashboard' },
};

function EpsResultContent() {
    const sp = useSearchParams();
    const status = (sp.get('status') || 'fail').toLowerCase();
    const tx = sp.get('tx') || '';
    const epsTx = sp.get('epsTx') || '';
    const plan = sp.get('plan') || 'spoken';
    const reason = sp.get('reason') || '';

    const destination = PLAN_DESTINATIONS[plan] || {
        label: 'আমার অ্যাকাউন্ট / ড্যাশবোর্ডে যান',
        href: '/dashboard',
    };

    const isSuccess = status === 'success';
    const isCancel = status === 'cancel';

    return (
        <div className="min-h-[80vh] bg-gradient-to-b from-slate-50 to-white flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 text-center space-y-6">
                {isSuccess ? (
                    <>
                        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="w-11 h-11" />
                        </div>
                        <div className="space-y-2">
                            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold uppercase tracking-wider">
                                EPS Payment Confirmed
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                                পেমেন্ট সফল হয়েছে!
                            </h1>
                            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                                আপনার EPS অনলাইন পেমেন্ট যাচাই সম্পন্ন হয়েছে এবং আপনার কোর্স / ডিজিটাল অ্যাক্সেস
                                সাথে সাথেই অ্যাক্টিভ হয়ে গেছে।
                            </p>
                        </div>
                    </>
                ) : isCancel ? (
                    <>
                        <div className="w-20 h-20 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                            <AlertTriangle className="w-11 h-11" />
                        </div>
                        <div className="space-y-2">
                            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-extrabold uppercase tracking-wider">
                                EPS Payment Cancelled
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                                পেমেন্ট বাতিল করা হয়েছে
                            </h1>
                            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                                আপনি পেমেন্ট সম্পন্ন না করে ফিরে এসেছেন। আপনার কার্ড বা মোবাইল ব্যাংক থেকে কোনো টাকা কাটা হয়নি।
                            </p>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                            <XCircle className="w-11 h-11" />
                        </div>
                        <div className="space-y-2">
                            <span className="inline-block px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold uppercase tracking-wider">
                                EPS Payment Failed
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                                পেমেন্ট সম্পন্ন হয়নি
                            </h1>
                            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                                EPS গেটওয়ে থেকে পেমেন্ট ভেরিফিকেশন সফল হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা
                                WhatsApp সাপোর্টে যোগাযোগ করুন।
                            </p>
                        </div>
                    </>
                )}

                {(tx || epsTx || reason) && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs sm:text-sm space-y-1.5 text-slate-700">
                        {tx && (
                            <div className="flex flex-wrap justify-between gap-2">
                                <span className="font-bold text-slate-500">Merchant TxID:</span>
                                <span className="font-mono font-bold text-slate-900">{tx}</span>
                            </div>
                        )}
                        {epsTx && (
                            <div className="flex flex-wrap justify-between gap-2">
                                <span className="font-bold text-slate-500">EPS TxID:</span>
                                <span className="font-mono font-bold text-slate-900">{epsTx}</span>
                            </div>
                        )}
                        {reason && !isSuccess && (
                            <div className="flex flex-wrap justify-between gap-2">
                                <span className="font-bold text-slate-500">Reason:</span>
                                <span className="font-mono text-rose-700">{reason}</span>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    {isSuccess ? (
                        <Link
                            href={destination.href}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg transition"
                        >
                            {destination.label}
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    ) : (
                        <Link
                            href={`/dashboard/payment?plan=${encodeURIComponent(plan)}`}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-lg transition"
                        >
                            <RotateCcw className="w-4 h-4" />
                            আবার পেমেন্ট চেষ্টা করুন
                        </Link>
                    )}

                    <Link
                        href="/dashboard"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition"
                    >
                        <Home className="w-4 h-4" />
                        ড্যাশবোর্ডে ফিরুন
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function EpsPaymentResultPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-[70vh] flex items-center justify-center text-slate-500 font-semibold">
                    EPS পেমেন্ট তথ্য লোড হচ্ছে...
                </div>
            }
        >
            <EpsResultContent />
        </Suspense>
    );
}
