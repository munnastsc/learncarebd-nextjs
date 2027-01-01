'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SmartBackLink from '../../../../components/SmartBackLink';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    HelpCircle,
    Layers,
    Lock,
    Mic,
    RotateCw,
    Search,
    Sparkles,
    Volume2,
} from 'lucide-react';
import { useSubscription } from '../../../../components/SubscriptionGuard';
import {
    EXPRESSION_CHAPTERS,
    EXPRESSIONS_100,
    type Expression100Item,
} from '../../../../lib/expressions100Data';
import { scoreSpokenMatch } from '../../../../lib/spokenCurriculumHelpers';

const STORAGE_KEY = 'expressions_100_done_v1';

function speakEnglish(text: string, rate = 1.0) {
    if (typeof window === 'undefined' || !text.trim()) return;
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    const voices = synth.getVoices();
    const pref =
        voices.find(v => /en[-_]GB|Google UK English/i.test(v.name || v.lang)) ||
        voices.find(v => v.lang.startsWith('en'));
    if (pref) utter.voice = pref;
    synth.speak(utter);
}

export default function Expressions100Page() {
    const { isTrial } = useSubscription();
    const [tab, setTab] = useState<'sheet' | 'flashcard' | 'quiz'>('sheet');
    const [chapterFilter, setChapterFilter] = useState<number>(0);
    const [query, setQuery] = useState('');
    const [slowMode, setSlowMode] = useState(false);
    const [doneNums, setDoneNums] = useState<number[]>([]);

    // Flashcard state
    const [cardIdx, setCardIdx] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [micFeedback, setMicFeedback] = useState<{ score: number; feedbackBn: string } | null>(null);

    // Quiz state
    const [quizIdx, setQuizIdx] = useState(0);
    const [quizPicked, setQuizPicked] = useState<number | null>(null);
    const [quizScore, setQuizScore] = useState(0);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    setDoneNums(parsed.filter((n): n is number => typeof n === 'number'));
                }
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    const toggleDone = (num: number) => {
        setDoneNums(prev => {
            const next = prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num];
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch {
                // ignore storage errors
            }
            return next;
        });
    };

    const filteredItems = useMemo(() => {
        const q = query.trim().toLowerCase();
        return EXPRESSIONS_100.filter(item => {
            if (chapterFilter !== 0 && item.chapter !== chapterFilter) return false;
            if (!q) return true;
            return (
                item.expression.toLowerCase().includes(q) ||
                item.meaningBn.toLowerCase().includes(q) ||
                item.explanationBn.toLowerCase().includes(q) ||
                item.alternatives.some(a => a.toLowerCase().includes(q))
            );
        });
    }, [chapterFilter, query]);

    const unlockedItems = useMemo(
        () => EXPRESSIONS_100.filter(item => !isTrial || item.num <= 10),
        [isTrial]
    );

    const quizQuestions = useMemo(() => {
        const pool = unlockedItems.length >= 4 ? unlockedItems : EXPRESSIONS_100.slice(0, 10);
        return pool.map((item, idx) => {
            const wrongOpts = EXPRESSIONS_100
                .filter(other => other.num !== item.num)
                .slice((idx * 3) % 85, ((idx * 3) % 85) + 3)
                .map(other => other.meaningBn);
            const rawOpts = [item.meaningBn, ...wrongOpts];
            const shift = idx % 4;
            const rotated = rawOpts.map((_, i) => rawOpts[(i + shift) % 4]);
            return {
                item,
                options: rotated,
                correctIndex: rotated.indexOf(item.meaningBn),
            };
        });
    }, [unlockedItems]);

    const activeCardPool = filteredItems.filter(item => !isTrial || item.num <= 10);
    const activeCard: Expression100Item | undefined = activeCardPool[cardIdx % Math.max(1, activeCardPool.length)];
    const currentQuiz = quizQuestions[quizIdx % Math.max(1, quizQuestions.length)];

    const startMicCheck = (targetText: string) => {
        if (typeof window === 'undefined') return;
        const win = window as unknown as {
            SpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
                onerror: () => void;
                onend: () => void;
                start: () => void;
            };
            webkitSpeechRecognition?: new () => {
                lang: string;
                interimResults: boolean;
                onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
                onerror: () => void;
                onend: () => void;
                start: () => void;
            };
        };
        const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
        if (!SR) {
            setMicFeedback({
                score: 0,
                feedbackBn: 'এই Browser-এ Mic Support নেই—Chrome বা Edge ব্যবহার করুন।',
            });
            return;
        }
        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        setIsListening(true);
        setMicFeedback(null);
        rec.onresult = e => {
            const spoken = e.results?.[0]?.[0]?.transcript || '';
            const res = scoreSpokenMatch(targetText, spoken);
            setMicFeedback({ score: res.score, feedbackBn: `শোনা গেছে: "${spoken}" — ${res.feedbackBn}` });
        };
        rec.onerror = () => setIsListening(false);
        rec.onend = () => setIsListening(false);
        rec.start();
    };

    const rate = slowMode ? 0.72 : 1.0;

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16">
            <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 py-3">
                <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <SmartBackLink
                            fallbackHref="/dashboard/spoken-english"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shrink-0"
                        >
                            <ArrowLeft size={15} /> ফিরে যান
                        </SmartBackLink>
                        <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-black text-rose-700">
                                <Sparkles size={10} /> Real Native Fluency · ১০০ Expression
                            </span>
                            <h1 className="text-sm sm:text-lg font-black text-slate-900 truncate">
                                ১০০টি বাস্তব Native Expression ও সংলাপ Sheet
                            </h1>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSlowMode(s => !s)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer ${
                                slowMode
                                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                                    : 'bg-white border-slate-200 text-slate-700'
                            }`}
                        >
                            {slowMode ? '🐢 ০.৭২x ধীরে' : '🐇 স্বাভাবিক গতি'}
                        </button>
                        <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-black text-emerald-800">
                            ✅ {doneNums.length}/100 শিখেছেন
                        </span>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-3 sm:px-6 pt-4 space-y-4">
                {/* Mode Tabs + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-2xs self-start">
                        <button
                            type="button"
                            onClick={() => setTab('sheet')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                                tab === 'sheet' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <BookOpen size={14} /> Master Sheet ({filteredItems.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('flashcard')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                                tab === 'flashcard' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <Layers size={14} /> Flashcard + Mic
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('quiz')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition ${
                                tab === 'quiz' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <HelpCircle size={14} /> Quiz অনুশীলন
                        </button>
                    </div>

                    {tab === 'sheet' && (
                        <div className="relative w-full sm:w-72">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Expression বা বাংলা অর্থ খুঁজুন..."
                                className="w-full rounded-xl bg-white border border-slate-200 pl-9 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-400"
                            />
                        </div>
                    )}
                </div>

                {/* Chapter Filter */}
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <button
                        type="button"
                        onClick={() => setChapterFilter(0)}
                        className={`shrink-0 px-3 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                            chapterFilter === 0
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'bg-white border-slate-200 text-slate-700'
                        }`}
                    >
                        সব অধ্যায় (০১–১০০)
                    </button>
                    {EXPRESSION_CHAPTERS.map(ch => (
                        <button
                            key={ch.id}
                            type="button"
                            onClick={() => setChapterFilter(ch.id)}
                            className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                                chapterFilter === ch.id
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-white border-slate-200 text-slate-700'
                            }`}
                        >
                            {ch.titleBn} ({ch.range})
                        </button>
                    ))}
                </div>

                {/* TAB 1: MASTER SHEET */}
                {tab === 'sheet' && (
                    <div className="grid md:grid-cols-2 gap-3.5">
                        {filteredItems.map(item => {
                            const locked = isTrial && item.num > 10;
                            const isDone = doneNums.includes(item.num);
                            return (
                                <article
                                    key={item.num}
                                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-black text-indigo-700">
                                                #{String(item.num).padStart(3, '0')} • {item.tag}
                                            </span>
                                            <h2 className="text-lg font-black text-slate-900 mt-1">{item.expression}</h2>
                                        </div>
                                        {!locked ? (
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => speakEnglish(item.expression, rate)}
                                                    className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center justify-center cursor-pointer"
                                                    title="শুনুন"
                                                >
                                                    <Volume2 size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleDone(item.num)}
                                                    className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                                                        isDone
                                                            ? 'bg-emerald-600 border-emerald-600 text-white'
                                                            : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-600'
                                                    }`}
                                                    title="শিখেছি"
                                                >
                                                    <CheckCircle2 size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[10px] font-black text-amber-800">
                                                <Lock size={11} /> Pro
                                            </span>
                                        )}
                                    </div>

                                    {locked ? (
                                        <div className="rounded-xl bg-[#FAF9F6] border border-dashed border-amber-200 p-4 text-center space-y-2">
                                            <p className="text-xs font-bold text-slate-600">
                                                #০১১–১০০ পর্যন্ত সব Native Expression, সংলাপ ও ভয়েস অনুশীলন Pro প্যাকে খোলা থাকে।
                                            </p>
                                            <Link
                                                href="/dashboard/payment"
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-4 py-2 text-xs font-black"
                                            >
                                                <Sparkles size={13} /> Pro Unlock করুন
                                            </Link>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2">
                                                <p className="text-sm font-black text-emerald-900">{item.meaningBn}</p>
                                                <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                                                    আক্ষরিক অর্থ: {item.literalBn}
                                                </p>
                                            </div>

                                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                                                💡 {item.explanationBn}
                                            </p>

                                            {/* Real 2-line Dialogue */}
                                            <div className="rounded-xl bg-[#FAF9F6] border border-slate-200 p-3 space-y-2">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="text-xs">
                                                        <p className="font-bold text-slate-900">
                                                            <span className="text-indigo-700 font-black">A:</span> {item.dialogueAEn}
                                                        </p>
                                                        <p className="text-slate-600">{item.dialogueABn}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => speakEnglish(item.dialogueAEn, rate)}
                                                        className="text-indigo-600 hover:text-indigo-800 p-1 cursor-pointer shrink-0"
                                                    >
                                                        <Volume2 size={14} />
                                                    </button>
                                                </div>
                                                <div className="flex items-start justify-between gap-2 border-t border-slate-200/70 pt-2">
                                                    <div className="text-xs">
                                                        <p className="font-bold text-slate-900">
                                                            <span className="text-emerald-700 font-black">B:</span> {item.dialogueBEn}
                                                        </p>
                                                        <p className="text-slate-600">{item.dialogueBBn}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => speakEnglish(item.dialogueBEn, rate)}
                                                        className="text-emerald-600 hover:text-emerald-800 p-1 cursor-pointer shrink-0"
                                                    >
                                                        <Volume2 size={14} />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="text-[10px] font-black text-slate-500">বিকল্প:</span>
                                                {item.alternatives.map((alt, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => speakEnglish(alt, rate)}
                                                        className="rounded-lg bg-slate-100 hover:bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-slate-700 cursor-pointer"
                                                    >
                                                        {alt}
                                                    </button>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* TAB 2: FLASHCARD + MIC */}
                {tab === 'flashcard' && activeCard && (
                    <div className="max-w-xl mx-auto space-y-4">
                        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 text-center">
                            <span className="inline-block rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-black text-indigo-700">
                                Flashcard #{String(activeCard.num).padStart(3, '0')} · {activeCard.chapterTitleBn}
                            </span>

                            <div
                                onClick={() => setFlipped(f => !f)}
                                className="rounded-2xl bg-[#FAF9F6] border-2 border-dashed border-slate-200 p-6 cursor-pointer hover:border-indigo-300 transition space-y-3"
                            >
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">{activeCard.expression}</h2>
                                {!flipped ? (
                                    <p className="text-xs font-bold text-indigo-600 inline-flex items-center gap-1">
                                        <RotateCw size={13} /> বাংলা অর্থ ও সংলাপ দেখতে ট্যাপ করুন
                                    </p>
                                ) : (
                                    <div className="space-y-2 pt-2 border-t border-slate-200 text-left">
                                        <p className="text-base font-black text-emerald-800">{activeCard.meaningBn}</p>
                                        <p className="text-xs text-slate-700">{activeCard.explanationBn}</p>
                                        <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs space-y-1">
                                            <p><strong>A:</strong> {activeCard.dialogueAEn}</p>
                                            <p><strong>B:</strong> {activeCard.dialogueBEn}</p>
                                            <p className="text-slate-600">{activeCard.dialogueBBn}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => speakEnglish(activeCard.expression, rate)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-xs font-black cursor-pointer"
                                >
                                    <Volume2 size={15} /> উচ্চারণ শুনুন
                                </button>
                                <button
                                    type="button"
                                    disabled={isListening}
                                    onClick={() => startMicCheck(activeCard.expression)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-black cursor-pointer disabled:opacity-50"
                                >
                                    <Mic size={15} /> {isListening ? 'শুনছি...' : 'মুখে বলুন'}
                                </button>
                            </div>

                            {micFeedback && (
                                <p className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-900">
                                    🎯 Score {micFeedback.score}% · {micFeedback.feedbackBn}
                                </p>
                            )}

                            <div className="flex items-center justify-between pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFlipped(false);
                                        setMicFeedback(null);
                                        setCardIdx(i => (i - 1 + activeCardPool.length) % activeCardPool.length);
                                    }}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black cursor-pointer"
                                >
                                    ← আগের Card
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFlipped(false);
                                        setMicFeedback(null);
                                        setCardIdx(i => (i + 1) % activeCardPool.length);
                                    }}
                                    className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-black cursor-pointer"
                                >
                                    পরের Card →
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: QUIZ */}
                {tab === 'quiz' && currentQuiz && (
                    <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
                        <div className="flex items-center justify-between text-xs font-black">
                            <span className="rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-violet-800">
                                প্রশ্ন {quizIdx + 1} / {quizQuestions.length}
                            </span>
                            <span className="text-emerald-700">Score: {quizScore}</span>
                        </div>

                        <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-500">নিচের Native Expression-টির সঠিক বাংলা অর্থ কোনটি?</p>
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="text-2xl font-black text-slate-900">“{currentQuiz.item.expression}”</h2>
                                <button
                                    type="button"
                                    onClick={() => speakEnglish(currentQuiz.item.expression, rate)}
                                    className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center cursor-pointer"
                                >
                                    <Volume2 size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="grid gap-2.5">
                            {currentQuiz.options.map((opt, oi) => {
                                const answered = quizPicked !== null;
                                const isRight = oi === currentQuiz.correctIndex;
                                const isPicked = oi === quizPicked;
                                return (
                                    <button
                                        key={oi}
                                        type="button"
                                        disabled={answered}
                                        onClick={() => {
                                            setQuizPicked(oi);
                                            if (isRight) setQuizScore(s => s + 1);
                                        }}
                                        className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm font-bold cursor-pointer transition ${
                                            !answered
                                                ? 'bg-[#FAF9F6] border-slate-200 hover:border-indigo-400'
                                                : isRight
                                                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                                    : isPicked
                                                        ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                        : 'bg-slate-50 border-slate-200 text-slate-400'
                                        }`}
                                    >
                                        {opt}
                                    </button>
                                );
                            })}
                        </div>

                        {quizPicked !== null && (
                            <div className="space-y-3 pt-1">
                                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-xs font-bold text-indigo-900">
                                    💡 {currentQuiz.item.explanationBn}
                                    <p className="mt-1 text-slate-700 font-semibold">
                                        সংলাপ: {currentQuiz.item.dialogueBEn} ({currentQuiz.item.dialogueBBn})
                                    </p>
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setQuizPicked(null);
                                            setQuizIdx(i => (i + 1) % quizQuestions.length);
                                        }}
                                        className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-black cursor-pointer"
                                    >
                                        পরের প্রশ্ন →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
