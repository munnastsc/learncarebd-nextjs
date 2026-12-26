'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import { playFastAudio } from '../../../lib/fastAudioPlayer';
import { buildWordConversation } from '../../../lib/oxford3000Helpers';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Download,
    ExternalLink,
    Mic,
    PlayCircle,
    ShieldCheck,
    Smartphone,
    Sparkles,
    Volume2,
} from 'lucide-react';

interface DemoWordItem {
    sno: string;
    word: string;
    pos: 'noun' | 'verb' | 'adjective';
    posLabel: string;
    ipa: string;
    pron: string;
    mean: string;
    exen: string;
    exbn: string;
}

const DEMO_WORDS: DemoWordItem[] = [
    {
        sno: '1',
        word: 'Ability',
        pos: 'noun',
        posLabel: 'Noun',
        ipa: '/əˈbɪl.ə.ti/',
        pron: 'আ-বি-লা-টি',
        mean: 'সক্ষমতা / যোগ্যতা',
        exen: 'She has the ability to speak English fluently.',
        exbn: 'তার সাবলীলভাবে ইংরেজি বলার সক্ষমতা আছে।',
    },
    {
        sno: '2',
        word: 'Achieve',
        pos: 'verb',
        posLabel: 'Verb',
        ipa: '/əˈtʃiːv/',
        pron: 'আ-চিভ',
        mean: 'অর্জন করা',
        exen: 'You can achieve Band 7.5 with daily practice.',
        exbn: 'নিয়মিত অনুশীলন করলে তুমি Band 7.5 অর্জন করতে পারবে।',
    },
    {
        sno: '3',
        word: 'Appreciate',
        pos: 'verb',
        posLabel: 'Verb',
        ipa: '/əˈpriː.ʃi.eɪt/',
        pron: 'আ-প্রি-শি-এইট',
        mean: 'প্রশংসা করা / কৃতজ্ঞ থাকা',
        exen: 'I really appreciate your kind support.',
        exbn: 'আপনার আন্তরিক সহায়তার জন্য আমি সত্যিই কৃতজ্ঞ।',
    },
    {
        sno: '4',
        word: 'Confirm',
        pos: 'verb',
        posLabel: 'Verb',
        ipa: '/kənˈfɜːm/',
        pron: 'কান-ফার্ম',
        mean: 'নিশ্চিত করা',
        exen: 'Please confirm your seat before Friday.',
        exbn: 'দয়া করে শুক্রবারের আগে আপনার সিট নিশ্চিত করুন।',
    },
    {
        sno: '5',
        word: 'Develop',
        pos: 'verb',
        posLabel: 'Verb',
        ipa: '/dɪˈvel.əp/',
        pron: 'ডি-ভে-লাপ',
        mean: 'উন্নত করা / গড়ে তোলা',
        exen: 'Reading daily helps develop strong vocabulary.',
        exbn: 'প্রতিদিন পড়লে শক্তিশালী শব্দভান্ডার গড়ে ওঠে।',
    },
    {
        sno: '6',
        word: 'Essential',
        pos: 'adjective',
        posLabel: 'Adjective',
        ipa: '/ɪˈsen.ʃəl/',
        pron: 'ই-সেন-শাল',
        mean: 'অপরিহার্য / অত্যন্ত জরুরি',
        exen: 'Clear pronunciation is essential for speaking.',
        exbn: 'কথা বলার জন্য পরিষ্কার উচ্চারণ অপরিহার্য।',
    },
];

const DEMO_QUIZ = [
    {
        q: '"Appreciate" শব্দের সঠিক বাংলা অর্থ কোনটি?',
        options: ['ভুলে যাওয়া', 'কৃতজ্ঞ থাকা / প্রশংসা করা', 'বাতিল করা', 'অপেক্ষা করা'],
        ans: 1,
    },
    {
        q: '"Essential" কোন Parts of Speech এবং এর অর্থ কী?',
        options: ['Verb — অর্জন করা', 'Noun — সময়', 'Adjective — অপরিহার্য', 'Adverb — দ্রুত'],
        ans: 2,
    },
];

type BuyPlan = 'digital' | 'printed_book';

export default function Oxford3000LandingPage() {
    const [playingWord, setPlayingWord] = useState<string | null>(null);
    const [accent, setAccent] = useState<'en-GB' | 'en-US'>('en-GB');
    const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

    // Direct Checkout State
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

    const speakDemoWord = (word: string) => {
        setPlayingWord(word);
        playFastAudio({
            text: word,
            lang: accent,
            rate: 0.92,
            onEnd: () => setPlayingWord(null),
        });
    };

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
                            শব্দ মুখস্থ করে ভুলে যাওয়ার দিন শেষ! আসল Oxford UK/US অডিও, ৪৪ IPA উচ্চারণ, বাংলা অর্থ, ২-লাইনের বাস্তব সংলাপ, Flashcard, ১০ নম্বরের Quiz এবং ভয়েস প্র্যাকটিস — এখন Web ও Android App-এ!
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
                                <PlayCircle size={16} /> Web App খুলুন
                            </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 pt-2 max-w-lg">
                            {[
                                { k: '৩,৭০০+', v: 'Oxford শব্দ + অর্থ' },
                                { k: '৫০০', v: 'গুরুত্বপূর্ণ Verbs (V1–V5)' },
                                { k: '২-লাইন', v: 'সংলাপ + Audio + Mic' },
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
                {/* LIVE INTERACTIVE DEMO SECTION */}
                <section id="demo" className="space-y-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span className="inline-block rounded-full bg-indigo-100 text-indigo-800 px-3 py-0.5 text-[11px] font-black uppercase">
                                👀 কিনার আগে ফ্রি Demo দেখুন
                            </span>
                            <h2 className="text-xl sm:text-3xl font-black text-slate-900 mt-1">
                                অ্যাপের ভেতরে প্রতিটি শব্দ যেভাবে শেখানো হয় (Click করে Audio শুনুন)
                            </h2>
                        </div>

                        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 text-xs font-black">
                            <button
                                type="button"
                                onClick={() => setAccent('en-GB')}
                                className={`px-3 py-1.5 rounded-lg cursor-pointer transition ${
                                    accent === 'en-GB' ? 'bg-slate-900 text-white' : 'text-slate-600'
                                }`}
                            >
                                🇬🇧 UK Accent
                            </button>
                            <button
                                type="button"
                                onClick={() => setAccent('en-US')}
                                className={`px-3 py-1.5 rounded-lg cursor-pointer transition ${
                                    accent === 'en-US' ? 'bg-indigo-700 text-white' : 'text-slate-600'
                                }`}
                            >
                                🇺🇸 US Accent
                            </button>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {DEMO_WORDS.map((item) => {
                            const conv = buildWordConversation(
                                item.word,
                                item.mean,
                                item.exen,
                                item.exbn,
                                item.pos,
                                []
                            );
                            const isPlaying = playingWord === item.word;
                            return (
                                <div
                                    key={item.sno}
                                    className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-indigo-400 transition flex flex-col justify-between gap-3"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-xl font-black text-slate-900">{item.word}</h3>
                                                    <span className="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-black text-indigo-700">
                                                        {item.posLabel}
                                                    </span>
                                                </div>
                                                <p className="text-xs font-bold text-indigo-600 mt-0.5">
                                                    {item.ipa} · {item.pron}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => speakDemoWord(item.word)}
                                                className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black transition cursor-pointer ${
                                                    isPlaying
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'bg-slate-900 hover:bg-indigo-700 text-white'
                                                }`}
                                            >
                                                <Volume2 size={14} /> {isPlaying ? 'বাজছে' : 'শুনুন'}
                                            </button>
                                        </div>

                                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm font-black text-emerald-900">
                                            বাংলা অর্থ: {item.mean}
                                        </div>

                                        <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200/80 p-3 space-y-1.5">
                                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                                💬 ২-লাইন Conversation প্র্যাকটিস:
                                            </p>
                                            {conv.lines.map((ln) => (
                                                <div key={ln.speaker} className="text-xs">
                                                    <span className={`font-black mr-1 ${ln.speaker === 'A' ? 'text-indigo-700' : 'text-emerald-700'}`}>
                                                        {ln.speaker}:
                                                    </span>
                                                    <span className="font-bold text-slate-900">{ln.en}</span>
                                                    <span className="block text-[11px] text-slate-500 pl-3">{ln.bn}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => speakDemoWord(item.exen)}
                                        className="w-full rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 py-2 text-xs font-black text-indigo-800 transition cursor-pointer"
                                    >
                                        🔊 উদাহরণ বাক্যটি শুনুন
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {/* Interactive Mini Quiz Demo + Direct App Links */}
                    <div className="grid lg:grid-cols-12 gap-5 items-stretch">
                        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                            <span className="inline-block rounded-full bg-violet-100 text-violet-800 px-3 py-0.5 text-[10px] font-black">
                                🧠 লাইভ Quiz ডেমো (চেক করে দেখুন)
                            </span>
                            <div className="space-y-4">
                                {DEMO_QUIZ.map((qItem, qi) => {
                                    const picked = quizAnswers[qi];
                                    return (
                                        <div key={qi} className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-2.5">
                                            <p className="text-xs sm:text-sm font-black text-slate-900">
                                                প্রশ্ন {qi + 1}: {qItem.q}
                                            </p>
                                            <div className="grid sm:grid-cols-2 gap-2">
                                                {qItem.options.map((opt, oi) => {
                                                    let cls =
                                                        'rounded-xl border px-3 py-2 text-xs font-bold text-left transition cursor-pointer ';
                                                    if (picked === undefined) {
                                                        cls += 'border-slate-200 bg-white hover:border-indigo-400';
                                                    } else if (oi === qItem.ans) {
                                                        cls += 'border-emerald-500 bg-emerald-50 text-emerald-800';
                                                    } else if (oi === picked) {
                                                        cls += 'border-rose-400 bg-rose-50 text-rose-700';
                                                    } else {
                                                        cls += 'border-slate-100 bg-white text-slate-400';
                                                    }
                                                    return (
                                                        <button
                                                            key={oi}
                                                            type="button"
                                                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                                                            className={cls}
                                                        >
                                                            {opt}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-6 flex flex-col justify-between gap-5">
                            <div className="space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-[10px] font-black text-emerald-300">
                                    <Smartphone size={13} /> মোবাইল ও কম্পিউটার অ্যাপ
                                </span>
                                <h3 className="text-xl font-black leading-snug">
                                    LearnCare Oxford 3000™ Android App ডাউনলোড করুন
                                </h3>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    অ্যান্ড্রয়েড ফোনে সরাসরি ইনস্টল করে Flashcard, Daily 10 Words, Audio Playlist ও ভয়েস চেকার ব্যবহার করুন।
                                </p>
                                <ul className="space-y-1.5 text-xs text-slate-200">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0" /> ফাইল সাইজ মাত্র ৪.৪ MB (.apk)
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 size={14} className="text-emerald-400 shrink-0" /> ফ্রি প্রিভিউ সহ বইয়ের কোড বা অনলাইন পেমেন্টে ফুল আনলক
                                    </li>
                                </ul>
                            </div>
                            <div className="space-y-2.5">
                                <a
                                    href="/downloads/LearnCare-Oxford-3000.apk"
                                    download="LearnCare-Oxford-3000.apk"
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-3 text-xs font-black transition"
                                >
                                    <Download size={15} /> Android App (.apk) ডাউনলোড করুন
                                </a>
                                <Link
                                    href="/3000-words"
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white py-2.5 text-xs font-black transition"
                                >
                                    <ExternalLink size={14} /> এখনই ওয়েব অ্যাপ ওপেন করুন
                                </Link>
                            </div>
                        </div>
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
