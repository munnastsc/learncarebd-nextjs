'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Lock, Mic, BookOpen, Bot, Radio, MessageSquare, ChevronLeft, Infinity, Layers, Sparkles } from 'lucide-react';
import { Suspense } from 'react';

const PLANS = {
    phonics: {
        id: 'phonics',
        name: 'Phonics 4-Books Combo',
        price: 199,
        original: 999,
        periodLabel: '/একবার (Lifetime)',
        color: 'from-rose-600 to-amber-600',
        borderColor: 'border-rose-300',
        bgColor: 'bg-rose-50',
        badgeColor: 'bg-rose-100 text-rose-800',
        badge: '🔥 ৮০% ছাড় · One-Time',
        features: [
            { icon: BookOpen, text: 'সব ৪টি Phonics বই (২৭০ পৃষ্ঠা · Level 1–4 সম্পূর্ণ Unlock)' },
            { icon: Mic, text: '১,৩৫০+ আসল ব্রিটিশ MP3 Audio + Live /b/-/i/-/t/ Blending' },
            { icon: Layers, text: 'Elkonin Spelling Boxes, Tracing, Stories ও Interactive Quiz' },
            { icon: Sparkles, text: 'One-Time Payment (৳৯৯৯ → ৳১৯৯ Offer) — আজীবন Access!' },
        ],
        notIncluded: ['Spoken Pro ১০০ Modules', 'IELTS AI Tutor'],
    },
    how_to_read: {
        id: 'how_to_read',
        name: 'How to Read English Digital Pack',
        price: 149,
        original: 450,
        periodLabel: '/একবার (Lifetime)',
        color: 'from-slate-800 to-indigo-700',
        borderColor: 'border-indigo-300',
        bgColor: 'bg-indigo-50',
        badgeColor: 'bg-indigo-100 text-indigo-800',
        badge: '📖 ২৪ অধ্যায় + Audio Pack',
        features: [
            { icon: BookOpen, text: '১২৫ পৃষ্ঠা ও ২৪ অধ্যায়: Sounds, Magic E, Bossy R, Schwa ও 44 IPA' },
            { icon: Mic, text: 'প্রতিটি শব্দ ও বাক্যে ক্লিক করে 🇬🇧 UK ও 🇺🇸 US উচ্চারণ Audio' },
            { icon: Layers, text: 'US vs UK, Top 50 Mispronounced Words ও ২০০ Master Sentences' },
            { icon: Sparkles, text: 'একবার পেমেন্টেই আজীবন Access (৳৪৫০ প্রিন্টেড বইয়ের ডিজিটাল সংস্করণ)' },
        ],
        notIncluded: ['Spoken Pro ১০০ Modules', 'IELTS AI Tutor'],
    },
    oxford_3000: {
        id: 'oxford_3000',
        name: 'Oxford 3000™ Audio Word Pack',
        price: 149,
        original: 400,
        periodLabel: '/একবার (Lifetime)',
        color: 'from-indigo-600 to-purple-600',
        borderColor: 'border-purple-300',
        bgColor: 'bg-purple-50',
        badgeColor: 'bg-purple-100 text-purple-800',
        badge: '📖 Lifetime Word App',
        features: [
            { icon: BookOpen, text: '৩,০০০ গুরুত্বপূর্ণ শব্দ + ৫০০ গুরুত্বপূর্ণ Verb ও POS তালিকা' },
            { icon: Mic, text: 'অফিশিয়াল Oxford ব্রিটিশ অডিও + মাইক্রোফোন উচ্চারণ টেস্ট' },
            { icon: Layers, text: 'Flashcard, Quiz, Daily Words ও SRS স্মার্ট রিভিশন' },
            { icon: Sparkles, text: 'একবার পেমেন্টে আপনার অ্যাকাউন্টে আজীবন আনলক!' },
        ],
        notIncluded: ['Phonics 4 Books', 'IELTS AI Tutor'],
    },
    ipa_phonetics: {
        id: 'ipa_phonetics',
        name: 'IPA 44 Sounds & Phonetics Master',
        price: 199,
        original: 550,
        periodLabel: '/একবার (Lifetime)',
        color: 'from-red-600 to-rose-700',
        borderColor: 'border-red-300',
        bgColor: 'bg-red-50',
        badgeColor: 'bg-red-100 text-red-800',
        badge: '🎙️ 44 IPA + 3D Studio',
        features: [
            { icon: BookOpen, text: '৭৮ পৃষ্ঠার সম্পূর্ণ IPA ও British Phonetics বই (অডিও-সহ)' },
            { icon: Mic, text: '৪৪টি ৩-ধাপের 3D মুখ-জিহ্বা চিত্র + ৮৮০ শব্দের UK স্টুডিও অডিও' },
            { icon: Layers, text: '44 IPA Classifier + ৫টি লাইভ Phonetics Practice গেম' },
            { icon: Sparkles, text: 'একবার পেমেন্টে (৳৫৫০ → ৳১৯৯) আজীবন আনলক!' },
        ],
        notIncluded: ['Spoken Pro ১০০ Modules', 'IELTS AI Tutor'],
    },
    spoken: {
        id: 'spoken',
        name: 'Spoken English',
        price: 199,
        original: 399,
        periodLabel: '/মাস',
        color: 'from-emerald-600 to-teal-600',
        borderColor: 'border-emerald-200',
        bgColor: 'bg-emerald-50',
        badgeColor: 'bg-emerald-100 text-emerald-700',
        badge: null,
        features: [
            { icon: BookOpen, text: 'A1 → C1 স্পোকেন Academy (১০০টি সম্পূর্ণ Unit ও ১০,০০০+ ড্রিল)' },
            { icon: Mic, text: '১ Verb-এ ৯/১২ Tense SVO Studio + Lecture Sheets + Word-Mark Lab' },
            { icon: Radio, text: 'Oxford ৬-বই সংলাপ + Preposition ১০০ Sheet + ১০০ Expressions' },
            { icon: MessageSquare, text: '৩৬০০+ POS শব্দ Audio + ৫০ রিয়েল Roleplay + ২৮ ডিপ Lesson' },
        ],
        notIncluded: ['AI Tutor (IELTS)', 'Unlimited AI Chat'],
    },
    ielts_spoken: {
        id: 'ielts_spoken',
        name: 'IELTS + Spoken English',
        price: 499,
        original: 999,
        periodLabel: '/মাস',
        color: 'from-blue-600 to-indigo-600',
        borderColor: 'border-blue-200',
        bgColor: 'bg-blue-50',
        badgeColor: 'bg-blue-100 text-blue-700',
        badge: 'সেরা Value',
        features: [
            { icon: Bot, text: 'AI Tutor — image upload, voice in/out' },
            { icon: MessageSquare, text: 'AI Conversation Practice (১৫ IELTS topic)' },
            { icon: Radio, text: 'Headway 4B — সব ১৪ Unit unlock' },
            { icon: BookOpen, text: 'Cambridge Reading/Listening — সব Books + Phonics Books' },
        ],
        notIncluded: ['Unlimited AI Chat (দিনে ২০টি limit)'],
    },
    unlimited_chat: {
        id: 'unlimited_chat',
        name: 'Unlimited AI Chat',
        price: 799,
        original: 1499,
        periodLabel: '/মাস',
        color: 'from-violet-600 to-purple-600',
        borderColor: 'border-violet-300',
        bgColor: 'bg-violet-50',
        badgeColor: 'bg-violet-100 text-violet-700',
        badge: '∞ Unlimited',
        features: [
            { icon: Infinity, text: 'AI Tutor — Unlimited দৈনিক প্রশ্ন (কোনো limit নেই)' },
            { icon: Bot, text: 'Image upload, voice in/out সহ সব AI feature' },
            { icon: MessageSquare, text: 'AI Conversation Practice (১৫ IELTS topic)' },
            { icon: Radio, text: 'সব Books (IELTS + Spoken + Phonics 4 Books) Unlock' },
        ],
        notIncluded: [],
    },
    american_pronunciation: {
        id: 'american_pronunciation',
        name: 'American Pronunciation',
        price: 299,
        original: 1200,
        periodLabel: 'লাইফটাইম',
        color: 'from-rose-600 to-red-600',
        borderColor: 'border-rose-300',
        bgColor: 'bg-rose-50',
        badgeColor: 'bg-rose-100 text-rose-700',
        badge: '১১O মডিউল',
        features: [
            { icon: Mic, text: '৩৬৫টি নেটিভ Audio + ৭১টি Mouth-Position ভিডিও' },
            { icon: BookOpen, text: '৯,৫০০+ শব্দ ও ২,৭০০+ Interactive বাক্য' },
            { icon: MessageSquare, text: 'AI Pronunciation Voice Check (Lifetime)' },
        ],
        notIncluded: [],
    },
};

type PlanId = keyof typeof PLANS;

function PaymentContent() {
    const searchParams = useSearchParams();
    const required = searchParams.get('required');
    const planParam = searchParams.get('plan');

    const getInitialPlan = (): PlanId => {
        const key = planParam || required;
        if (key === 'phonics') return 'phonics';
        if (key === 'how_to_read') return 'how_to_read';
        if (key === 'oxford_3000') return 'oxford_3000';
        if (key === 'ipa_phonetics') return 'ipa_phonetics';
        if (key === 'american_pronunciation') return 'american_pronunciation';
        if (key === 'unlimited_chat') return 'unlimited_chat';
        if (key === 'ielts_spoken') return 'ielts_spoken';
        return 'spoken';
    };

    const [selectedPlan, setSelectedPlan] = useState<PlanId>(getInitialPlan());
    const [paymentMethod, setPaymentMethod] = useState<'eps' | 'bkash'>('eps');
    const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', transactionId: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState<'success' | 'error'>('error');

    const plan = PLANS[selectedPlan];

    const submitPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            if (paymentMethod === 'eps') {
                const res = await fetch('/api/payment/eps/init', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        kind: 'subscription',
                        plan: selectedPlan,
                        amount: plan.price,
                        customerName: form.name,
                        customerEmail: form.email,
                        customerPhone: form.phone || '01700000000',
                        password: form.password,
                        productName: plan.name,
                    }),
                });
                const data = await res.json();
                if (!res.ok || !data.redirectUrl) {
                    setMessageType('error');
                    setMessage(data.error || 'EPS পেমেন্ট গেটওয়ে চালু করা যায়নি।');
                    return;
                }
                window.location.href = data.redirectUrl;
                return;
            }

            const res = await fetch('/api/subscription/request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    transactionId: form.transactionId,
                    amount: plan.price,
                    plan: selectedPlan,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setMessageType('error');
                setMessage(data.error || 'Submit failed।');
                return;
            }
            setMessageType('success');
            if (data.instantActivation) {
                setMessage('⚡ পেমেন্ট ভেরিফাই হয়েছে ও আপনার অ্যাকাউন্ট অটো-লগইন হয়ে গেছে! এখনই কোর্সে যাচ্ছি...');
            } else {
                setMessage('✅ পেমেন্ট রিকোয়েস্ট সাবমিট হয়েছে এবং আপনার অ্যাকাউন্ট অটো-লগইন হয়েছে! আপনার অ্যাকাউন্টে পেন্ডিং স্ট্যাটাস দেখতে পাচ্ছেন — অ্যাপ্রুভ হলেই অটো আনলক হবে।');
            }
            window.setTimeout(() => {
                window.location.href = '/dashboard/account';
            }, 1400);
        } catch {
            setMessageType('error');
            setMessage('Network সমস্যা। আবার try করো।');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f5f6fa]">
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 px-5 py-10">
                <div className="mx-auto max-w-4xl">
                    <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition">
                        <ChevronLeft size={15} /> Dashboard
                    </Link>
                    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">Subscription</p>
                    <h1 className="mt-2 text-3xl font-black text-white">Plan বেছে নাও</h1>
                    <p className="mt-2 text-sm text-slate-400">অনলাইন EPS (Card/bKash/Nagad/Bank) অথবা সরাসরি bKash Merchant-এ পেমেন্ট করো।</p>
                </div>
            </div>

            <div className="mx-auto max-w-4xl px-5 py-8">
                {required && (
                    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        🔒 এই feature টি access করতে subscription দরকার।
                    </div>
                )}

                {/* Plan cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {(Object.values(PLANS) as typeof PLANS[PlanId][]).map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setSelectedPlan(p.id as PlanId)}
                            className={`text-left rounded-2xl border-2 p-5 transition ${selectedPlan === p.id
                                    ? `${p.borderColor} ${p.bgColor} ring-2 ring-offset-1 ${p.borderColor}`
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    {p.badge && (
                                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold mb-2 ${p.badgeColor}`}>
                                            {p.badge}
                                        </span>
                                    )}
                                    <p className="font-bold text-slate-900 text-lg">{p.name}</p>
                                    <div className="mt-1 flex items-baseline gap-2">
                                        <span className="text-3xl font-black text-slate-900">৳{p.price}</span>
                                        <span className="text-slate-600 text-xs font-bold">{p.periodLabel}</span>
                                        <span className="text-slate-400 text-xs line-through">৳{p.original}</span>
                                    </div>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${selectedPlan === p.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                                    }`}>
                                    {selectedPlan === p.id && <div className="w-2 h-2 rounded-full bg-white" />}
                                </div>
                            </div>

                            <ul className="mt-4 space-y-2">
                                {p.features.map((f, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                        <CheckCircle2 size={15} className="text-emerald-500 mt-0.5 shrink-0" />
                                        {f.text}
                                    </li>
                                ))}
                                {p.notIncluded.map((f, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                                        <Lock size={13} className="mt-0.5 shrink-0" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                        </button>
                    ))}
                </div>

                {/* Payment steps */}
                <div className="mt-8 grid gap-4 lg:grid-cols-2">
                    {/* Step 1: Payment Method Selection */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="w-7 h-7 rounded-full bg-pink-100 text-pink-700 text-xs font-black flex items-center justify-center">১</span>
                            <h3 className="font-bold text-slate-900">Payment মাধ্যম বেছে নাও</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 mb-4">
                            <button
                                type="button"
                                onClick={() => setPaymentMethod('eps')}
                                className={`rounded-xl border-2 p-3 text-left transition cursor-pointer ${
                                    paymentMethod === 'eps'
                                        ? 'border-emerald-600 bg-emerald-50'
                                        : 'border-slate-200 bg-white hover:border-emerald-300'
                                }`}
                            >
                                <p className="text-xs font-black text-emerald-800">⚡ Pay Online (EPS)</p>
                                <p className="text-[10px] font-semibold text-slate-600 mt-0.5">Card · bKash · Nagad · Bank</p>
                            </button>
                            <button
                                type="button"
                                onClick={() => setPaymentMethod('bkash')}
                                className={`rounded-xl border-2 p-3 text-left transition cursor-pointer ${
                                    paymentMethod === 'bkash'
                                        ? 'border-pink-600 bg-pink-50'
                                        : 'border-slate-200 bg-white hover:border-pink-300'
                                }`}
                            >
                                <p className="text-xs font-black text-pink-700">📱 bKash Merchant</p>
                                <p className="text-[10px] font-semibold text-slate-600 mt-0.5">01965056156 · TxID দিয়ে</p>
                            </button>
                        </div>

                        {paymentMethod === 'eps' ? (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5 text-xs text-emerald-950">
                                <p className="font-black text-emerald-800 text-sm">নিরাপদ অনলাইন গেটওয়ে (EPS — Easy Payment System)</p>
                                <p>
                                    কোনো TxID ছাড়াই Visa, Mastercard, bKash, Nagad, Rocket বা ব্যাংক অ্যাকাউন্ট দিয়ে পেমেন্ট সম্পন্ন করতে পারবেন। পেমেন্ট শেষ হওয়া মাত্র কোর্স অটো আনলক হবে।
                                </p>
                                <img
                                    src="/images/eps/checkout-pay-with-eps.png"
                                    alt="Pay securely with EPS"
                                    className="w-full max-w-xs h-auto rounded-lg border border-emerald-200 bg-white p-1"
                                />
                            </div>
                        ) : (
                            <>
                                <div className="rounded-xl bg-pink-50 border border-pink-100 p-4 text-center">
                                    <p className="text-xs text-pink-600 font-semibold uppercase tracking-wide">bKash Merchant Number</p>
                                    <p className="text-2xl font-black text-pink-700 mt-1">01965056156</p>
                                    <p className="text-xs text-pink-500 mt-1">(App-এ &quot;Payment&quot; অথবা *247# ডায়াল করে &quot;Make Payment&quot; করুন)</p>
                                </div>

                                <div className="mt-4 space-y-2 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <p className="font-bold text-slate-800 uppercase tracking-wide text-[9px] mb-1">Payment করার নিয়মাবলী (Payment Rules):</p>
                                    <p>১. বিকাশ App-এর <b>&quot;Payment&quot;</b> অপশনে যান অথবা <b>*247#</b> ডায়াল করে <b>Make Payment</b> সিলেক্ট করুন।</p>
                                    <p>২. মার্চেন্ট নম্বর দিন: <b>01965056156</b></p>
                                    <p>৩. টাকার পরিমাণ দিন: <b>৳{plan.price}</b></p>
                                    <p>৪. Payment সম্পন্ন হলে বিকাশ থেকে প্রাপ্ত <b>Transaction ID</b> সংগ্রহ করুন।</p>
                                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px]">
                                        <span className="text-slate-500">নগদ / রকেট বা সহায়তার জন্য:</span>
                                        <a href="https://wa.me/8801714740430?text=I%20need%20help%20with%20payment" target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-600 hover:underline flex items-center gap-1">
                                            💬 WhatsApp: 01714740430
                                        </a>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="mt-4 rounded-xl bg-indigo-50/30 border border-indigo-100 p-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Selected Plan</span>
                                <span className="font-semibold text-slate-900">{plan.name}</span>
                            </div>
                            <div className="flex justify-between text-sm mt-2">
                                <span className="text-slate-500">Payable Amount</span>
                                <span className="font-bold text-indigo-700">৳{plan.price}</span>
                            </div>
                        </div>
                        
                        <div className="mt-3 bg-emerald-50 text-emerald-800 border border-emerald-250 p-3.5 rounded-xl text-xs flex gap-2">
                            <span className="text-base leading-none">⚡</span>
                            <p className="font-semibold">
                                <b>Instant Activation</b>: SMS-ভিত্তিক অটো Payment ভেরিফিকেশন সিস্টেম চালু আছে। Transaction ID Submit করার সাথে সাথে আপনার অ্যাকাউন্ট অ্যাক্টিভেট হয়ে যাবে!
                            </p>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="space-y-4">
                        <form onSubmit={submitPayment} className="rounded-2xl border border-slate-200 bg-white p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-black flex items-center justify-center">২</span>
                                <h3 className="font-bold text-slate-900">Request Submit করো</h3>
                            </div>
                            <div className="space-y-3">
                                <input
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                    placeholder="আপনার নাম (Full Name)"
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                />
                                <input
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                    placeholder="মোবাইল / WhatsApp নম্বর *"
                                    type="tel"
                                    value={form.phone}
                                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                                    required={paymentMethod === 'eps'}
                                />
                                <input
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                    placeholder="তোমার Email (এটিই আপনার লগইন আইডি হবে)"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                                    required
                                />
                                <input
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                    placeholder="অ্যাকাউন্টের পাসওয়ার্ড (নতুন বা পুরোনো)"
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                                    required
                                />
                                {paymentMethod !== 'eps' && (
                                    <input
                                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                        placeholder="bKash Transaction ID"
                                        value={form.transactionId}
                                        onChange={(e) => setForm((p) => ({ ...p, transactionId: e.target.value }))}
                                        required
                                    />
                                )}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full rounded-lg px-4 py-2.5 text-sm font-bold text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer ${
                                        paymentMethod === 'eps' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'
                                    }`}
                                >
                                    {loading
                                        ? 'প্রসেস হচ্ছে...'
                                        : paymentMethod === 'eps'
                                          ? `⚡ EPS দিয়ে ৳${plan.price} অনলাইন পেমেন্ট করুন →`
                                          : 'সাবমিট ও অ্যাকাউন্টে প্রবেশ করুন →'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {message && (
                    <div className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${messageType === 'success'
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border border-red-200 text-red-800'
                        }`}>
                        {message}
                        {messageType === 'success' && (
                            <Link href="/dashboard/account" className="ml-2 underline font-bold">আমার অ্যাকাউন্ট দেখুন →</Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function PaymentPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#f5f6fa] flex items-center justify-center text-slate-500">Loading...</div>}>
            <PaymentContent />
        </Suspense>
    );
}
