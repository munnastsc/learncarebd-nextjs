'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import { useSubscription } from '../../../components/SubscriptionGuard';
import { GrammarResourceCard } from '../../../components/GrammarQuickPanel';
import {
    GRAMMAR_PDF_SHEETS,
    GRAMMAR_PORTAL_10_COURSES,
    GRAMMAR_RESOURCES,
    GRAMMAR_TOPIC_FILTERS,
    getGrammarModalsSheets,
    getGrammarTensesSheets,
    type GrammarTopicId,
} from '../../../lib/grammarHubData';
import {
    AlertCircle,
    ArrowLeft,
    ArrowUpRight,
    Award,
    BookMarked,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    Compass,
    Copy,
    Download,
    FileText,
    Layers,
    Loader2,
    RotateCcw,
    Search,
    ShieldCheck,
    Sparkles,
    SpellCheck,
    Target,
} from 'lucide-react';

type GrammarHubTab = 'all' | 'books' | 'practice' | 'ai';

type ErrorItem = {
    original: string;
    fix: string;
    explanation: string;
    type: string;
};

type CheckerResult = {
    corrected: string;
    errors: ErrorItem[];
    overallFeedback: string;
    ieltsScore: number;
};

const TYPE_LABEL: Record<string, { label: string; color: string }> = {
    grammar:     { label: 'Grammar',     color: 'bg-rose-100 text-rose-700' },
    spelling:    { label: 'Spelling',    color: 'bg-amber-100 text-amber-700' },
    punctuation: { label: 'Punctuation', color: 'bg-blue-100 text-blue-700' },
    word_choice: { label: 'Word Choice', color: 'bg-violet-100 text-violet-700' },
    article:     { label: 'Article',     color: 'bg-teal-100 text-teal-700' },
};

const CHECKER_SAMPLES = [
    'I am going to market yesterday and buyed many things for my family.',
    "She don't know the answer because she didn't studied for the exam.",
    'The informations are very importance for we students.',
    'He suggested that I should to improve my vocabulary skills.',
];

function GrammarDashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isTrial } = useSubscription();

    const paramTab = searchParams.get('tab');
    const initialTab: GrammarHubTab =
        paramTab === 'books' || paramTab === 'practice' || paramTab === 'ai' ? paramTab : 'all';

    const [activeTab, setActiveTab] = useState<GrammarHubTab>(initialTab);
    const [topic, setTopic] = useState<GrammarTopicId>('all');
    const [search, setSearch] = useState('');
    const [showTensesGrid, setShowTensesGrid] = useState(false);
    const [showModalsGrid, setShowModalsGrid] = useState(false);

    // AI Grammar Checker State
    const [text, setText] = useState('');
    const [checkerResult, setCheckerResult] = useState<CheckerResult | null>(null);
    const [checkerLoading, setCheckerLoading] = useState(false);
    const [checkerError, setCheckerError] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (paramTab === 'all' || paramTab === 'books' || paramTab === 'practice' || paramTab === 'ai') {
            setActiveTab(paramTab);
        }
    }, [paramTab]);

    const switchTab = (tab: GrammarHubTab) => {
        setActiveTab(tab);
        router.replace(tab === 'all' ? '/dashboard/grammar' : `/dashboard/grammar?tab=${tab}`, { scroll: false });
    };

    const tenseSheets = useMemo(() => getGrammarTensesSheets(), []);
    const modalSheets = useMemo(() => getGrammarModalsSheets(), []);

    const filteredResources = useMemo(() => {
        const q = search.trim().toLowerCase();
        return GRAMMAR_RESOURCES.filter((item) => {
            const matchesTopic = topic === 'all' || item.topics.includes(topic);
            const matchesQuery =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.titleBn.toLowerCase().includes(q) ||
                item.subtitleBn.toLowerCase().includes(q) ||
                item.badge.toLowerCase().includes(q);
            return matchesTopic && matchesQuery;
        });
    }, [topic, search]);

    const groupedByTrack = useMemo(() => {
        return {
            books: filteredResources.filter((r) => r.track === 'books'),
            foundations: filteredResources.filter((r) => r.track === 'foundations'),
            tensesVerbs: filteredResources.filter((r) => r.track === 'tenses-verbs'),
            tests: filteredResources.filter((r) => r.track === 'tests'),
        };
    }, [filteredResources]);

    async function checkGrammar() {
        if (!text.trim() || checkerLoading) return;

        if (isTrial) {
            const count = parseInt(localStorage.getItem('iltes_grammar_check_count') || '0', 10);
            if (count >= 3) {
                setCheckerError(
                    'ফ্রি ট্রায়াল Mode-এ ৩ বারের বেশি Grammar Check করা যাবে না। এই Feature-টি Unlock করতে দয়া করে Subscription নিন।'
                );
                return;
            }
            localStorage.setItem('iltes_grammar_check_count', String(count + 1));
        }

        setCheckerLoading(true);
        setCheckerResult(null);
        setCheckerError('');
        try {
            const res = await fetch('/api/grammar-check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text.trim() }),
            });
            const data = await res.json();
            if (data.error) {
                setCheckerError(data.error);
                return;
            }
            setCheckerResult(data);
        } catch {
            setCheckerError('Network error। আবার try করো।');
        } finally {
            setCheckerLoading(false);
        }
    }

    function copyCorrect() {
        if (!checkerResult) return;
        navigator.clipboard.writeText(checkerResult.corrected);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    const bandColor = (score: number) =>
        score >= 7 ? 'text-emerald-600' : score >= 6 ? 'text-amber-600' : 'text-rose-600';

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16">
            <Navbar dark />

            {/* Flagship Dark-Indigo Hero */}
            <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 text-white px-4 sm:px-8 pt-7 pb-11 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="mx-auto max-w-6xl relative z-10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 text-xs">
                            <Link href="/" className="inline-flex items-center gap-1 text-indigo-300 hover:text-white font-bold">
                                <ArrowLeft size={14} /> হোম
                            </Link>
                            <span className="text-slate-600">·</span>
                            <Link href="/dashboard/spoken-english?tab=grammar" className="text-teal-300 hover:underline font-bold">
                                Spoken Grammar
                            </Link>
                            <span className="text-slate-600">·</span>
                            <Link href="/dashboard?tab=grammar" className="text-sky-300 hover:underline font-bold">
                                IELTS Grammar
                            </Link>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/dashboard/grammar/editions?edition=portal"
                                className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-1.5 text-xs font-black shadow-sm transition"
                            >
                                🚀 ৮৫ লেকচার পোর্টাল খুলুন
                            </Link>
                            <Link
                                href="/dashboard/grammar/editions?edition=giu"
                                className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3.5 py-1.5 text-xs font-bold transition"
                            >
                                📘 Grammar in Use (১৪৫ ইউনিট)
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                        <div className="space-y-2.5 max-w-3xl">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-indigo-200">
                                <SpellCheck size={12} /> LearnCare Complete Grammar Hub
                            </span>
                            <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                                সম্পূর্ণ ইংরেজি গ্রামার হাব{' '}
                                <span className="bg-gradient-to-r from-amber-300 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
                                    (Basic → Spoken → IELTS)
                                </span>
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                সাইটের সকল Grammar বই, ৮৫ ভিজ্যুয়াল লেকচার, ১৪৫ ইউনিট Grammar in Use, ১০০টি Preposition A4 শিট, ৩D Parts of Speech, ৯/১২ Tense SVO, ২২ Modal Verbs, Causative/Passive ল্যাব, ১,০০০ কুইজ, ১০০ নং লাইভ পরীক্ষা, PDF শিট ও AI Grammar Checker — সব এখন ধাপে ধাপে এক জায়গায়!
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
                            {[
                                { val: '৮৫ + ১৪৫', lbl: 'ভিজ্যুয়াল লেকচার ও বই' },
                                { val: '১০০ + ৩৫', lbl: 'Preposition, Tense ও Modal' },
                                { val: '১,১০০+', lbl: 'কুইজ ও লাইভ পরীক্ষা' },
                                { val: '৭ + AI', lbl: 'প্রিন্ট PDF ও চেকার' },
                            ].map((st) => (
                                <div key={st.lbl} className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-xs">
                                    <p className="text-base sm:text-lg font-black text-amber-300 leading-none">{st.val}</p>
                                    <p className="text-[10px] text-slate-300 font-bold mt-1">{st.lbl}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Primary Mode Switcher Bar */}
            <div className="mx-auto max-w-6xl px-3 sm:px-6 -mt-5 relative z-20">
                <div className="rounded-2xl border border-slate-200 bg-white p-1.5 shadow-md grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                        { id: 'all', label: '🧭 সকল Grammar ও গাইড' },
                        { id: 'books', label: '📚 বই ও ৮৫ লেকচার সূচি' },
                        { id: 'practice', label: '🎯 ১,১০০ টেস্ট ও কুইজ' },
                        { id: 'ai', label: '✨ AI Grammar Checker' },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => switchTab(t.id as GrammarHubTab)}
                            className={`rounded-xl px-3 py-2.5 text-xs font-black transition cursor-pointer ${
                                activeTab === t.id
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            <main className="mx-auto max-w-6xl px-3 sm:px-6 pt-6 space-y-8">
                {/* TAB 1: ALL RESOURCES + SEARCH + TOPIC FILTERS + SHEETS + PDFs */}
                {activeTab === 'all' && (
                    <>
                        {/* Easy 3-Step Beginner Study Guide */}
                        <section className="rounded-3xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-black text-indigo-700">
                                        <Compass size={11} /> নতুন শিক্ষার্থীদের সহজ রোডম্যাপ
                                    </span>
                                    <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                                        কোনটার পর কোনটা পড়বেন? (ধাপে ধাপে সাজানো পথ)
                                    </h2>
                                </div>
                                <Link
                                    href="/study-plan"
                                    className="text-xs font-black text-indigo-700 hover:underline inline-flex items-center gap-1"
                                >
                                    ৩০-দিনের রোডম্যাপ দেখুন <ArrowUpRight size={13} />
                                </Link>
                            </div>

                            <div className="grid md:grid-cols-3 gap-3">
                                <Link
                                    href="/dashboard/spoken-english/pos-mastery"
                                    className="rounded-2xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50 p-4 transition block"
                                >
                                    <p className="text-[11px] font-black text-emerald-700 mb-1">ধাপ ১ · ভিত্তি ও বাক্য</p>
                                    <p className="text-sm font-black text-slate-900">৩D POS + Preposition ১০০ + ৯ Tense SVO</p>
                                    <p className="text-xs text-slate-600 mt-1">
                                        আগে শব্দ চিনুন, Preposition-এর ছবি দেখুন এবং ১ শব্দে ৯ Tense ফর্মুলা বুঝুন।
                                    </p>
                                </Link>

                                <Link
                                    href="/dashboard/grammar/editions?edition=portal"
                                    className="rounded-2xl border border-blue-200 bg-blue-50/60 hover:bg-blue-50 p-4 transition block"
                                >
                                    <p className="text-[11px] font-black text-blue-700 mb-1">ধাপ ২ · পূর্ণাঙ্গ বই ও নিয়ম</p>
                                    <p className="text-sm font-black text-slate-900">৮৫ লেকচার পোর্টাল + Grammar in Use (১৪৫)</p>
                                    <p className="text-xs text-slate-600 mt-1">
                                        Article, Right Form of Verbs, Modals, Causative, Passive ও Narration পরিষ্কারভাবে শিখুন।
                                    </p>
                                </Link>

                                <Link
                                    href="/dashboard/grammar-practice"
                                    className="rounded-2xl border border-violet-200 bg-violet-50/60 hover:bg-violet-50 p-4 transition block"
                                >
                                    <p className="text-[11px] font-black text-violet-700 mb-1">ধাপ ৩ · পরীক্ষা ও AI চেক</p>
                                    <p className="text-sm font-black text-slate-900">১,০০০ কুইজ + ১০০ নং পরীক্ষা + AI Checker</p>
                                    <p className="text-xs text-slate-600 mt-1">
                                        কুইজ দিয়ে নিয়ম ঝালাই করুন এবং নিজের লেখা ইংরেজি AI দিয়ে চেক করে ভুল শুধরে নিন।
                                    </p>
                                </Link>
                            </div>
                        </section>

                        {/* Search + Topic Filter Chips */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-2xs space-y-3">
                            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5">
                                <Search size={17} className="text-slate-400 shrink-0" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="কী শিখতে চান? লিখুন: Tense, Preposition, Passive, Causative, Article, Narration, PDF..."
                                    className="flex-1 bg-transparent text-xs sm:text-sm font-bold text-slate-900 placeholder-slate-400 outline-none"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>

                            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                                {GRAMMAR_TOPIC_FILTERS.map((f) => (
                                    <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => setTopic(f.id)}
                                        className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                                            topic === f.id
                                                ? 'bg-slate-900 text-white shadow-xs'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Track 1: Flagship Interactive Books & Portals */}
                        {groupedByTrack.books.length > 0 && (
                            <section className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <BookOpen size={20} className="text-blue-700" />
                                        ১. মূল গ্রামার পোর্টাল ও সম্পূর্ণ ইন্টারঅ্যাক্টিভ বই
                                    </h2>
                                    <span className="text-xs font-bold text-slate-500">{groupedByTrack.books.length}টি মডিউল</span>
                                </div>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {groupedByTrack.books.map((item) => (
                                        <GrammarResourceCard key={item.id} item={item} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Track 2: Foundations, POS, Preposition, Sentence Formulas & Mistakes */}
                        {groupedByTrack.foundations.length > 0 && (
                            <section className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <Layers size={20} className="text-emerald-700" />
                                        ২. ভিত্তি, Parts of Speech, Preposition ও বাক্য গঠন
                                    </h2>
                                    <span className="text-xs font-bold text-slate-500">{groupedByTrack.foundations.length}টি ল্যাব</span>
                                </div>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {groupedByTrack.foundations.map((item) => (
                                        <GrammarResourceCard key={item.id} item={item} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Track 3: Tenses, Modals, Causative & Passive */}
                        {groupedByTrack.tensesVerbs.length > 0 && (
                            <section className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <Target size={20} className="text-amber-600" />
                                        ৩. Verb, Tense, Modal Verbs, Causative ও Passive Voice
                                    </h2>
                                    <span className="text-xs font-bold text-slate-500">{groupedByTrack.tensesVerbs.length}টি ল্যাব</span>
                                </div>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {groupedByTrack.tensesVerbs.map((item) => (
                                        <GrammarResourceCard key={item.id} item={item} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Track 4: Tests & AI Checker Shortcut */}
                        {groupedByTrack.tests.length > 0 && (
                            <section className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <Award size={20} className="text-violet-700" />
                                        ৪. কুইজ, ১০০ নম্বরের লাইভ পরীক্ষা ও AI চেকার
                                    </h2>
                                </div>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {groupedByTrack.tests.map((item) => (
                                        <GrammarResourceCard key={item.id} item={item} />
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => switchTab('ai')}
                                        className="text-left group rounded-2xl border border-emerald-200 hover:border-emerald-400 bg-gradient-to-br from-emerald-50/80 to-white p-4 sm:p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-3 cursor-pointer"
                                    >
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="rounded-full border border-emerald-200 bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-black">
                                                    AI Grammar Checker
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Instant</span>
                                            </div>
                                            <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-700">
                                                AI দিয়ে ইংরেজি লেখার ভুল চেক করুন
                                            </h3>
                                            <p className="text-xs text-slate-600 leading-relaxed">
                                                যেকোনো ইংরেজি বাক্য বা প্যারাগ্রাফ দিলে AI বাংলায় ভুল ধরিয়ে দিয়ে সঠিক ভার্সন ও IELTS Band Score দেখাবে।
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-black text-emerald-700">
                                            <span>এখনই চেক করুন</span>
                                            <Sparkles size={15} />
                                        </div>
                                    </button>
                                </div>
                            </section>
                        )}

                        {filteredResources.length === 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
                                কোনো Grammar ডকুমেন্ট খুঁজে পাওয়া যায়নি। অন্য কীওয়ার্ড লিখে দেখুন।
                            </div>
                        )}

                        {/* Dedicated Tense (13) & Modal (23) Sheet Collections */}
                        <section className="space-y-3">
                            <h2 className="text-lg font-black text-slate-900">
                                🗂️ অধ্যায়ভিত্তিক আলাদা Practice Sheet ({tenseSheets.length} Tense + {modalSheets.length} Modals)
                            </h2>

                            <div className="rounded-2xl border border-amber-200 bg-white overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => setShowTensesGrid((v) => !v)}
                                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <Clock size={20} className="text-amber-600 shrink-0" />
                                        <div>
                                            <p className="text-sm sm:text-base font-black text-slate-900">
                                                ⏳ ১২টি Tense আলাদা Master Sheet ও ২০-প্রশ্নের Quiz ({tenseSheets.length}টি)
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Present, Past ও Future-এর প্রতিটি Tense-এ ক্লিক করে আলাদাভাবে প্র্যাকটিস করুন
                                            </p>
                                        </div>
                                    </div>
                                    {showTensesGrid ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </button>
                                {showTensesGrid && (
                                    <div className="border-t border-slate-100 p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-[#FAF9F6]">
                                        {tenseSheets.map((s) => (
                                            <Link
                                                key={s.id}
                                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(s.filename)}`}
                                                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-amber-400 transition flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <span className="text-[10px] font-black text-amber-700">{s.badge}</span>
                                                    <p className="text-xs font-black text-slate-900 truncate">{s.titleBn}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{s.totalItems}</p>
                                                </div>
                                                <ArrowUpRight size={15} className="text-slate-400 shrink-0" />
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="rounded-2xl border border-indigo-200 bg-white overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => setShowModalsGrid((v) => !v)}
                                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-indigo-50/40 cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <ShieldCheck size={20} className="text-indigo-600 shrink-0" />
                                        <div>
                                            <p className="text-sm sm:text-base font-black text-slate-900">
                                                🛡️ ২২টি Modal Verbs Master Sheet ও তুলনা ল্যাব ({modalSheets.length}টি)
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Can, Could, May, Might, Should, Must, Used to, Would rather, Had better ও Perfect Modals
                                            </p>
                                        </div>
                                    </div>
                                    {showModalsGrid ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </button>
                                {showModalsGrid && (
                                    <div className="border-t border-slate-100 p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-[#FAF9F6]">
                                        {modalSheets.map((s) => (
                                            <Link
                                                key={s.id}
                                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(s.filename)}`}
                                                className="rounded-xl border border-slate-200 bg-white p-3.5 hover:border-indigo-400 transition flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <span className="text-[10px] font-black text-indigo-700">{s.badge}</span>
                                                    <p className="text-xs font-black text-slate-900 truncate">{s.titleBn}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{s.totalItems}</p>
                                                </div>
                                                <ArrowUpRight size={15} className="text-slate-400 shrink-0" />
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Printable PDF Lecture Sheets */}
                        <section className="rounded-3xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                                        <FileText size={20} className="text-emerald-700" />
                                        ৫. প্রিন্ট ও অফলাইনে পড়ার জন্য Grammar PDF নোটসমূহ
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        ১০০ পাতার Preposition ভিজ্যুয়াল বই, Modal Mega Masterbook এবং Tense লেকচার শিট PDF
                                    </p>
                                </div>
                            </div>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {GRAMMAR_PDF_SHEETS.map((pdf) => (
                                    <a
                                        key={pdf.id}
                                        href={pdf.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-2xl border border-slate-200 bg-[#FAF9F6] hover:border-emerald-400 hover:bg-emerald-50/40 p-4 transition flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-black mb-1.5">
                                                {pdf.badge}
                                            </span>
                                            <p className="text-xs sm:text-sm font-black text-slate-900 leading-snug">{pdf.titleBn}</p>
                                            <p className="text-[11px] text-slate-600 mt-1">{pdf.subtitleBn}</p>
                                        </div>
                                        <Download size={18} className="text-emerald-700 shrink-0" />
                                    </a>
                                ))}
                            </div>
                        </section>
                    </>
                )}

                {/* TAB 2: BOOKS & 85 LECTURE INDEX */}
                {activeTab === 'books' && (
                    <div className="space-y-6">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <Link
                                href="/dashboard/grammar/editions?edition=portal"
                                className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-6 shadow-xs hover:border-indigo-400 transition block"
                            >
                                <span className="inline-block rounded-full bg-indigo-600 text-white px-3 py-0.5 text-[10px] font-black mb-2">
                                    ১০টি কোর্স · ৮৫ লেকচার + ২০০ টেস্ট
                                </span>
                                <h2 className="text-xl font-black text-slate-900">📚 LearnCare Grammar Interactive Portal</h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                                    হ্যান্ড-ড্রন নোটবুক স্টাইলের ৮৫টি পরিষ্কার ভিজ্যুয়াল লেকচার, বাংলা আড়াল মোড এবং লাইভ ক্লাস ফুলস্ক্রিন মোড।
                                </p>
                                <span className="inline-flex items-center gap-1 text-xs font-black text-indigo-700 mt-4">
                                    এখনই ওপেন করুন <ArrowUpRight size={15} />
                                </span>
                            </Link>

                            <Link
                                href="/dashboard/grammar/editions?edition=giu"
                                className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 shadow-xs hover:border-emerald-400 transition block"
                            >
                                <span className="inline-block rounded-full bg-emerald-600 text-white px-3 py-0.5 text-[10px] font-black mb-2">
                                    ১৪৫টি পূর্ণাঙ্গ ইউনিট · Eye-Comfort থিম
                                </span>
                                <h2 className="text-xl font-black text-slate-900">📘 English Grammar in Use (145 Units)</h2>
                                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                                    বিশ্বের জনপ্রিয়তম Grammar বইয়ের ১৪৫টি ইউনিট বাংলা ব্যাখ্যা, ইনস্ট্যান্ট ইউনিট সার্চ এবং ডে/নাইট মোডসহ।
                                </p>
                                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 mt-4">
                                    বই পড়া শুরু করুন <ArrowUpRight size={15} />
                                </span>
                            </Link>
                        </div>

                        <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                            <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                                <BookMarked size={19} className="text-indigo-700" />
                                Grammar Portal-এর ১০টি সম্পূর্ণ কোর্সের বিস্তারিত সূচি (৮৫টি স্লাইড)
                            </h3>
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {GRAMMAR_PORTAL_10_COURSES.map((course) => (
                                    <Link
                                        key={course.no}
                                        href={course.href}
                                        className="rounded-2xl border border-slate-200 bg-[#FAF9F6] hover:border-indigo-400 hover:bg-indigo-50/40 p-4 transition flex flex-col justify-between gap-2"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between text-[11px] font-black text-indigo-700 mb-1">
                                                <span>কোর্স #{course.no}</span>
                                                <span className="rounded-full bg-indigo-100 px-2 py-0.5">{course.slidesCount} লেকচার</span>
                                            </div>
                                            <h4 className="text-sm font-black text-slate-900">{course.titleBn}</h4>
                                            <p className="text-[11px] font-bold text-slate-500">{course.title}</p>
                                            <p className="text-xs text-slate-600 mt-1.5">{course.highlights}</p>
                                        </div>
                                        <span className="text-xs font-black text-indigo-700 inline-flex items-center gap-1 pt-1">
                                            পোর্টালে খুলুন <ArrowUpRight size={13} />
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>

                        <div className="grid sm:grid-cols-2 gap-4">
                            {groupedByTrack.books
                                .filter((b) => b.id === 'grammar-academy-12')
                                .concat(groupedByTrack.foundations.filter((f) => f.id === 'preposition-100'))
                                .map((item) => (
                                    <GrammarResourceCard key={item.id} item={item} />
                                ))}
                        </div>
                    </div>
                )}

                {/* TAB 3: TESTS & QUIZZES */}
                {activeTab === 'practice' && (
                    <div className="space-y-6">
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {GRAMMAR_RESOURCES.filter((r) => r.topics.includes('tests')).map((item) => (
                                <GrammarResourceCard key={item.id} item={item} />
                            ))}
                        </div>

                        <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <span className="rounded-full bg-indigo-600 text-white px-2.5 py-0.5 text-[10px] font-black">
                                    পোর্টাল প্র্যাকটিস টেস্ট
                                </span>
                                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1.5">
                                    ১৬০টি MCQ + ৪০টি লিখে প্র্যাকটিস (Fill in the Blanks)
                                </h3>
                                <p className="text-xs text-slate-600 mt-1">
                                    LearnCare Grammar Interactive Portal-এর উপরে “📝 MCQ (160)” ও “✍️ লিখে (40)” ট্যাবে সরাসরি পরীক্ষা দিন!
                                </p>
                            </div>
                            <Link
                                href="/dashboard/grammar/editions?edition=portal"
                                className="shrink-0 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 text-xs font-black transition"
                            >
                                পোর্টাল টেস্ট খুলুন →
                            </Link>
                        </div>
                    </div>
                )}

                {/* TAB 4: AI GRAMMAR CHECKER */}
                {activeTab === 'ai' && (
                    <div className="max-w-4xl mx-auto space-y-5">
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                            <div className="px-5 pt-5 pb-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                    <p className="text-xs font-black text-slate-700 uppercase tracking-wide">
                                        AI Grammar Checker — তোমার English লেখো:
                                    </p>
                                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                        বাংলায় ভুলের কারণ + IELTS Band Estimate
                                    </span>
                                </div>
                                <textarea
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder="এখানে English sentence বা IELTS Essay / Paragraph লেখো বা paste করো..."
                                    rows={6}
                                    className="w-full resize-none rounded-xl border border-slate-200 bg-[#FAF9F6] p-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-400 leading-relaxed"
                                />
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 bg-slate-50">
                                <span className="text-xs text-slate-400 font-bold">{text.length} characters</span>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setText('');
                                            setCheckerResult(null);
                                        }}
                                        className="flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                                    >
                                        <RotateCcw size={13} /> Clear
                                    </button>
                                    <button
                                        type="button"
                                        onClick={checkGrammar}
                                        disabled={!text.trim() || checkerLoading}
                                        className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-40 transition cursor-pointer"
                                    >
                                        {checkerLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                                        {checkerLoading ? 'Checking...' : 'Check Grammar'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {!checkerResult && !checkerLoading && (
                            <div className="space-y-2">
                                <p className="text-xs font-black text-slate-500">ডেমো Sentence দিয়ে দ্রুত Try করুন:</p>
                                <div className="grid sm:grid-cols-2 gap-2">
                                    {CHECKER_SAMPLES.map((s, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setText(s)}
                                            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-xs font-medium text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 transition cursor-pointer"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {checkerError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {checkerError}
                            </div>
                        )}

                        {checkerResult && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Error Count</p>
                                        <p className={`text-4xl font-black ${checkerResult.errors.length === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {checkerResult.errors.length}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {checkerResult.errors.length === 0 ? 'কোনো ভুল নেই!' : 'টি ভুল পেয়েছি'}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">IELTS Quality</p>
                                        <p className={`text-4xl font-black ${bandColor(checkerResult.ieltsScore)}`}>
                                            {checkerResult.ieltsScore}
                                        </p>
                                        <p className="text-xs text-slate-500">Band estimate</p>
                                    </div>
                                </div>

                                {checkerResult.overallFeedback && (
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                                        <p className="text-xs font-black text-emerald-700 mb-1">💡 Overall Feedback</p>
                                        <p className="text-sm text-emerald-800 leading-relaxed">{checkerResult.overallFeedback}</p>
                                    </div>
                                )}

                                <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs font-black text-blue-700 flex items-center gap-1.5">
                                            <CheckCircle2 size={13} /> Corrected Version
                                        </p>
                                        <button
                                            type="button"
                                            onClick={copyCorrect}
                                            className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-blue-600 hover:bg-blue-100 transition cursor-pointer"
                                        >
                                            <Copy size={11} /> {copied ? 'Copied!' : 'Copy'}
                                        </button>
                                    </div>
                                    <p className="text-sm text-blue-900 leading-relaxed">{checkerResult.corrected}</p>
                                </div>

                                {checkerResult.errors.length > 0 && (
                                    <div className="space-y-3">
                                        <p className="text-sm font-black text-slate-700">ভুলগুলো বিস্তারিত:</p>
                                        {checkerResult.errors.map((err, i) => {
                                            const typeInfo = TYPE_LABEL[err.type] || { label: err.type, color: 'bg-slate-100 text-slate-600' };
                                            return (
                                                <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <AlertCircle size={14} className="text-rose-500 flex-shrink-0" />
                                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${typeInfo.color}`}>
                                                            {typeInfo.label}
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-500">#{i + 1}</span>
                                                    </div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                                                        <div className="rounded-xl bg-rose-50 border border-rose-100 px-3 py-2">
                                                            <p className="text-[10px] font-black text-rose-500 mb-0.5">❌ ভুল</p>
                                                            <p className="text-sm font-bold text-rose-800">{err.original}</p>
                                                        </div>
                                                        <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2">
                                                            <p className="text-[10px] font-black text-emerald-500 mb-0.5">✅ সঠিক</p>
                                                            <p className="text-sm font-bold text-emerald-800">{err.fix}</p>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-slate-600 leading-relaxed">{err.explanation}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}

export default function GrammarHubPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm font-bold text-slate-500">
                    LearnCare Grammar Hub লোড হচ্ছে...
                </div>
            }
        >
            <GrammarDashboardContent />
        </Suspense>
    );
}
