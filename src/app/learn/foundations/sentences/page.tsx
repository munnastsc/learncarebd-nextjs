'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Volume2, CheckCircle2, ArrowRight, Sparkles, BookOpen, RefreshCw } from 'lucide-react';

const SIGHT_WORDS = [
    { word: 'I', bn: 'আমি', ex: 'I am ready.' },
    { word: 'you', bn: 'তুমি / আপনি', ex: 'You are kind.' },
    { word: 'he / she', bn: 'সে (ছেলে/মেয়ে)', ex: 'She has a book.' },
    { word: 'we / they', bn: 'আমরা / তারা', ex: 'We like tea.' },
    { word: 'this / that', bn: 'এটি / ওটি', ex: 'This is my pen.' },
    { word: 'have / has', bn: 'আছে', ex: 'I have a bag.' },
    { word: 'can', bn: 'পারা', ex: 'I can read.' },
    { word: 'want', bn: 'চাওয়া', ex: 'I want water.' },
    { word: 'need', bn: 'প্রয়োজন', ex: 'I need help.' },
    { word: 'go / come', bn: 'যাওয়া / আসা', ex: 'Come here now.' },
];

const STARTER_SENTENCES = [
    { id: 1, en: 'I am happy today.', bn: 'আমি আজ খুশি।', pattern: 'I am + Adjective' },
    { id: 2, en: 'This is my red bag.', bn: 'এটি আমার লাল ব্যাগ।', pattern: 'This is + Noun' },
    { id: 3, en: 'I can read short words.', bn: 'আমি ছোট শব্দ পড়তে পারি।', pattern: 'I can + Verb' },
    { id: 4, en: 'She has a cute cat.', bn: 'তার একটি সুন্দর বিড়াল আছে।', pattern: 'She has + Object' },
    { id: 5, en: 'Please give me some water.', bn: 'দয়া করে আমাকে একটু পানি দিন।', pattern: 'Polite Request' },
    { id: 6, en: 'We go to school every day.', bn: 'আমরা প্রতিদিন স্কুলে যাই।', pattern: 'Daily Habit' },
    { id: 7, en: 'Do you speak English?', bn: 'আপনি কি ইংরেজি বলেন?', pattern: 'Simple Question' },
    { id: 8, en: 'He likes to drink tea.', bn: 'সে চা পান করতে পছন্দ করে।', pattern: 'Likes to + Verb' },
    { id: 9, en: 'Open the door, please.', bn: 'দয়া করে দরজাটি খুলুন।', pattern: 'Action Request' },
    { id: 10, en: 'Look at the blue sky.', bn: 'নীল আকাশের দিকে তাকাও।', pattern: 'Observation' },
    { id: 11, en: 'My name is Tanvir.', bn: 'আমার নাম তানভীর।', pattern: 'Self Introduction' },
    { id: 12, en: 'I live in Bangladesh.', bn: 'আমি বাংলাদেশে বাস করি।', pattern: 'Introduction' },
];

const QUIZ_ITEMS = [
    { prompt: '"আমি ইংরেজি পড়তে পারি" — সঠিক বাক্য কোনটি?', options: ['I can read English.', 'I am read English.'], answer: 'I can read English.' },
    { prompt: '"এটি আমার বই" — সঠিক বাক্য কোনটি?', options: ['This is my book.', 'This are my book.'], answer: 'This is my book.' },
    { prompt: '"তার একটি কলম আছে" — সঠিক বাক্য কোনটি?', options: ['She has a pen.', 'She have a pen.'], answer: 'She has a pen.' },
    { prompt: '"দয়া করে এখানে আসুন" — সঠিক বাক্য কোনটি?', options: ['Please come here.', 'Please go here.'], answer: 'Please come here.' },
];

export default function StarterSentencesPage() {
    const [tab, setTab] = useState<'sight' | 'sentences' | 'quiz'>('sight');
    const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});

    const speak = (text: string, lang: 'en-GB' | 'en-US' = 'en-GB') => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = lang;
            u.rate = 0.85;
            window.speechSynthesis.speak(u);
        }
    };

    return (
        <main lang="bn" className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 py-10 text-slate-900">
            <header className="space-y-2 bg-white border border-indigo-200 rounded-3xl p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                        ধাপ ৪ · শব্দ থেকে বাক্য গঠন
                    </span>
                    <Link href="/learn/foundations/ipa" className="text-xs font-bold text-indigo-700 hover:underline">
                        ধাপ ৫: ৪৪টি IPA ধ্বনি →
                    </Link>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                    প্রথম সহজ ইংরেজি বাক্য ও Sight Words পড়া
                </h1>
                <p className="text-sm text-slate-600">
                    ছোট শব্দ পড়তে শেখার পর এবার প্রতিদিনের ১০টি Sight Word এবং ১২টি সহজ বাক্য জোরে পড়ে ও শুনে অভ্যস্ত হোন।
                </p>

                <div className="flex flex-wrap gap-2 pt-3">
                    <button
                        onClick={() => setTab('sight')}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                            tab === 'sight' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        ১. ১০টি মূল Sight Words
                    </button>
                    <button
                        onClick={() => setTab('sentences')}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                            tab === 'sentences' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        ২. ১২টি প্রথম ইংরেজি বাক্য
                    </button>
                    <button
                        onClick={() => setTab('quiz')}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                            tab === 'quiz' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        ৩. ছোট প্র্যাকটিস কুইজ
                    </button>
                </div>
            </header>

            {tab === 'sight' && (
                <section className="grid sm:grid-cols-2 gap-4">
                    {SIGHT_WORDS.map((item) => (
                        <div key={item.word} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 lang="en" className="text-xl font-black text-indigo-900">{item.word}</h2>
                                    <p className="text-sm font-bold text-slate-700 mt-0.5">বাংলা: {item.bn}</p>
                                </div>
                                <button
                                    onClick={() => speak(item.ex)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold transition"
                                >
                                    <Volume2 size={14} /> শুনুন
                                </button>
                            </div>
                            <p lang="en" className="bg-slate-50 px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 border border-slate-100">
                                উদাহরণ: {item.ex}
                            </p>
                        </div>
                    ))}
                </section>
            )}

            {tab === 'sentences' && (
                <section className="grid sm:grid-cols-2 gap-4">
                    {STARTER_SENTENCES.map((s) => (
                        <div key={s.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                    #{s.id} · {s.pattern}
                                </span>
                                <button
                                    onClick={() => speak(s.en)}
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold transition"
                                >
                                    <Volume2 size={14} /> শুনুন
                                </button>
                            </div>
                            <p lang="en" className="text-lg font-black text-slate-900">{s.en}</p>
                            <p className="text-sm font-semibold text-teal-800 bg-teal-50/70 px-3 py-2 rounded-xl">
                                অর্থ: {s.bn}
                            </p>
                        </div>
                    ))}
                </section>
            )}

            {tab === 'quiz' && (
                <section className="space-y-4">
                    {QUIZ_ITEMS.map((q, idx) => {
                        const picked = quizAnswers[idx];
                        const isRight = picked === q.answer;
                        return (
                            <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
                                <p className="font-black text-slate-900">{idx + 1}. {q.prompt}</p>
                                <div className="grid sm:grid-cols-2 gap-2.5">
                                    {q.options.map((opt) => (
                                        <button
                                            key={opt}
                                            lang="en"
                                            onClick={() => setQuizAnswers(prev => ({ ...prev, [idx]: opt }))}
                                            className={`p-3.5 rounded-xl border-2 text-left text-sm font-bold transition ${
                                                picked === opt
                                                    ? opt === q.answer
                                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                                        : 'bg-rose-50 border-rose-500 text-rose-800'
                                                    : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                                            }`}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                                {picked && (
                                    <p className={`text-xs font-bold ${isRight ? 'text-emerald-700' : 'text-rose-700'}`}>
                                        {isRight ? '✅ সঠিক উত্তর!' : `❌ আবার চেষ্টা করুন। সঠিক উত্তর: ${q.answer}`}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </section>
            )}

            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold text-indigo-300">Starter থেকে Spoken-এ যান</p>
                    <h3 className="text-lg font-black mt-0.5">এবার ৪৪টি IPA ধ্বনি বা Spoken English Hub শুরু করুন</h3>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Link href="/learn/foundations/ipa" className="px-4 py-2.5 rounded-xl bg-white text-indigo-950 text-xs font-black">
                        ধাপ ৫: ৪৪টি IPA →
                    </Link>
                    <Link href="/dashboard/spoken-english" className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black">
                        Spoken Hub খুলুন →
                    </Link>
                </div>
            </div>
        </main>
    );
}
