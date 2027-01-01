'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    Download,
    FileText,
    ListChecks,
    Search,
    ShieldCheck,
    Sparkles,
    SpellCheck,
} from 'lucide-react';
import {
    GRAMMAR_PDF_SHEETS,
    GRAMMAR_PORTAL_10_COURSES,
    GRAMMAR_QUICK_TOPIC_INDEX,
    GRAMMAR_RESOURCES,
    GRAMMAR_STEPS_META,
    GRAMMAR_TOPIC_FILTERS,
    getGrammarModalsSheets,
    getGrammarTensesSheets,
    type GrammarResourceItem,
    type GrammarStepId,
    type GrammarTopicId,
} from '../lib/grammarHubData';

const ACCENT_MAP: Record<
    GrammarResourceItem['accent'],
    {
        dot: string;
        badge: string;
        checkColor: string;
    }
> = {
    indigo: {
        dot: 'bg-indigo-600',
        badge: 'bg-slate-100 text-slate-700',
        checkColor: 'text-indigo-600',
    },
    emerald: {
        dot: 'bg-emerald-600',
        badge: 'bg-emerald-50 text-emerald-800',
        checkColor: 'text-emerald-600',
    },
    blue: {
        dot: 'bg-blue-600',
        badge: 'bg-blue-50 text-blue-800',
        checkColor: 'text-blue-600',
    },
    violet: {
        dot: 'bg-violet-600',
        badge: 'bg-violet-50 text-violet-800',
        checkColor: 'text-violet-600',
    },
    cyan: {
        dot: 'bg-cyan-600',
        badge: 'bg-cyan-50 text-cyan-800',
        checkColor: 'text-cyan-600',
    },
    teal: {
        dot: 'bg-teal-600',
        badge: 'bg-teal-50 text-teal-800',
        checkColor: 'text-teal-600',
    },
    rose: {
        dot: 'bg-red-600',
        badge: 'bg-rose-50 text-rose-800',
        checkColor: 'text-red-600',
    },
    amber: {
        dot: 'bg-amber-500',
        badge: 'bg-amber-50 text-amber-800',
        checkColor: 'text-amber-600',
    },
};

export function GrammarResourceCard({ item }: { item: GrammarResourceItem }) {
    const sty = ACCENT_MAP[item.accent] || ACCENT_MAP.indigo;
    return (
        <Link
            href={item.href}
            className="group rounded-2xl border border-slate-200 hover:border-slate-300 bg-white p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4"
        >
            <div className="space-y-3">
                {/* Meta Strip */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${sty.dot}`} />
                        <span className="text-[11px] font-bold text-slate-500">
                            ধাপ {item.orderLabel}
                        </span>
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${sty.badge}`}>
                            {item.badge}
                        </span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">
                        {item.audienceBn}
                    </span>
                </div>

                {/* Crisp Title */}
                <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-red-600 leading-snug transition">
                        {item.titleBn}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{item.title}</p>
                </div>

                {/* Plain Description */}
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                    {item.subtitleBn}
                </p>

                {/* Crisp Highlights */}
                <ul className="space-y-1.5 pt-0.5">
                    {item.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-xs font-medium text-slate-700">
                            <CheckCircle2 size={14} className={`${sty.checkColor} shrink-0 mt-0.5`} />
                            <span>{h}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Clean Action Footer */}
            <div className="rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-900 group-hover:bg-red-600 text-white flex items-center justify-between transition">
                <span>{item.ctaLabel}</span>
                <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
        </Link>
    );
}

interface GrammarQuickPanelProps {
    context: 'spoken' | 'ielts' | 'all';
    onOpenAiChecker?: () => void;
    hideHero?: boolean;
}

const BLUEPRINT_NODES = [
    {
        step: '১. Subject ও POS',
        formula: 'Article + Adj + Noun / Pronoun',
        example: 'My smart friend',
        href: '/dashboard/spoken-english/pos-mastery',
        accent: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
        dot: 'bg-emerald-600',
    },
    {
        step: '২. Tense ও Modal Verb',
        formula: '9/12 Tense · 22 Modals · Causative',
        example: 'is practicing / must learn',
        href: '/dashboard/spoken-english?tab=tense',
        accent: 'border-amber-200 bg-amber-50/70 text-amber-900',
        dot: 'bg-amber-600',
    },
    {
        step: '৩. Preposition ও Object',
        formula: 'In, On, At, Into + Object',
        example: 'English on LearnCare',
        href: '/dashboard/spoken-english/preposition-sheets',
        accent: 'border-blue-200 bg-blue-50/70 text-blue-900',
        dot: 'bg-blue-600',
    },
    {
        step: '৪. Voice, Narration & AI',
        formula: 'Passive + Paraphrase + AI Check',
        example: 'daily with AI feedback.',
        href: '/dashboard/grammar?tab=ai',
        accent: 'border-rose-200 bg-rose-50/70 text-rose-900',
        dot: 'bg-red-600',
    },
];

export default function GrammarQuickPanel({
    context,
    onOpenAiChecker,
    hideHero = false,
}: GrammarQuickPanelProps) {
    const [selectedStep, setSelectedStep] = useState<GrammarStepId | 'all'>('all');
    const [topic, setTopic] = useState<GrammarTopicId>('all');
    const [search, setSearch] = useState('');
    const [showAllTenses, setShowAllTenses] = useState(false);
    const [showAllModals, setShowAllModals] = useState(false);
    const [showTopicDirectory, setShowTopicDirectory] = useState(true);

    const tenseSheets = useMemo(() => getGrammarTensesSheets(), []);
    const modalSheets = useMemo(() => getGrammarModalsSheets(), []);

    const filteredResources = useMemo(() => {
        const q = search.trim().toLowerCase();
        return GRAMMAR_RESOURCES.filter((item) => {
            const matchesContext =
                context === 'all' ? true : context === 'spoken' ? item.forSpoken : item.forIelts;
            const matchesStep = selectedStep === 'all' || item.step === selectedStep;
            const matchesTopic = topic === 'all' || item.topics.includes(topic);
            const matchesQuery =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.titleBn.toLowerCase().includes(q) ||
                item.subtitleBn.toLowerCase().includes(q) ||
                item.badge.toLowerCase().includes(q) ||
                item.highlights.some((h) => h.toLowerCase().includes(q));
            return matchesContext && matchesStep && matchesTopic && matchesQuery;
        });
    }, [context, selectedStep, topic, search]);

    const filteredTopicIndex = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return GRAMMAR_QUICK_TOPIC_INDEX;
        return GRAMMAR_QUICK_TOPIC_INDEX.filter(
            (t) =>
                t.topicBn.toLowerCase().includes(q) ||
                t.subtextBn.toLowerCase().includes(q) ||
                t.tag.toLowerCase().includes(q)
        );
    }, [search]);

    const filteredPdfs = useMemo(() => {
        const q = search.trim().toLowerCase();
        return GRAMMAR_PDF_SHEETS.filter(
            (p) =>
                !q ||
                p.titleBn.toLowerCase().includes(q) ||
                p.subtitleBn.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
        );
    }, [search]);

    const visibleTenses = showAllTenses ? tenseSheets : tenseSheets.slice(0, 6);
    const visibleModals = showAllModals ? modalSheets : modalSheets.slice(0, 6);
    const isIelts = context === 'ielts';

    return (
        <div className="space-y-6">
            {/* Context Hero Banner */}
            {!hideHero && context !== 'all' && (
                <div className="rounded-2xl p-5 sm:p-7 text-white shadow-sm border border-slate-800 bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-2 max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-0.5 text-[11px] font-bold text-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            {isIelts ? 'IELTS Band 7+ Grammar Engine' : 'Spoken English Grammar Engine'}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold leading-snug">
                            {isIelts
                                ? 'IELTS Writing ও Speaking-এর জন্য ধাপে ধাপে Grammar হাব'
                                : 'মুখে ও লেখায় ইংরেজি গ্রামার শেখার সম্পূর্ণ ৪-ধাপ ম্যাপ'}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                            শব্দ → Tense ও Modal → ৮৫টি লেকচার বই → ১,০০০ কুইজ ও AI চেক — সবকিছু একসাথে সাজানো।
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 shrink-0">
                        <Link
                            href="/dashboard/grammar"
                            className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-bold shadow-xs transition"
                        >
                            <Sparkles size={14} /> সম্পূর্ণ Grammar Hub ↗
                        </Link>
                        <Link
                            href="/dashboard/grammar?tab=ai"
                            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white px-4 py-2.5 text-xs font-semibold transition"
                        >
                            <SpellCheck size={14} /> AI Grammar Checker
                        </Link>
                    </div>
                </div>
            )}

            {/* Visual Interactive Grammar Blueprint (Sentence Architecture Infographic) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                            Visual Grammar Map
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                            ইংরেজি বাক্যের ৪টি মূল স্তম্ভ — যেকোনো অংশে ক্লিক করে শিখুন
                        </h3>
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                        S + Verb + Object + Modifier
                    </span>
                </div>

                {/* SVG Connecting Flow Diagram (Desktop) */}
                <div className="hidden lg:block px-8 -mb-2">
                    <svg viewBox="0 0 900 32" className="w-full h-7 overflow-visible" aria-hidden="true">
                        <line x1="90" y1="16" x2="810" y2="16" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 5" />
                        <circle cx="90" cy="16" r="5" fill="#059669" />
                        <circle cx="330" cy="16" r="5" fill="#D97706" />
                        <circle cx="570" cy="16" r="5" fill="#2563EB" />
                        <circle cx="810" cy="16" r="5" fill="#DC2626" />
                    </svg>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {BLUEPRINT_NODES.map((node) => (
                        <Link
                            key={node.step}
                            href={node.href}
                            className={`group rounded-xl border p-3.5 transition hover:shadow-sm flex flex-col justify-between gap-2 ${node.accent}`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-1.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                                        <span className={`w-2 h-2 rounded-full ${node.dot}`} />
                                        {node.step}
                                    </span>
                                    <ArrowUpRight size={13} className="opacity-60 group-hover:translate-x-0.5 transition" />
                                </div>
                                <p className="text-[11px] font-medium opacity-80 mt-1">{node.formula}</p>
                            </div>
                            <div className="rounded-lg bg-white/90 border border-white px-2.5 py-1.5 text-xs font-semibold text-slate-900">
                                “{node.example}”
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Clean Unified Search & Filter Toolbar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {/* Search */}
                    <div className="flex-1 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 focus-within:bg-white focus-within:border-slate-400 transition">
                        <Search size={16} className="text-slate-400 shrink-0" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="টপিক খুঁজুন: Preposition, Tense, Article, Narration, Causative, PDF..."
                            className="flex-1 bg-transparent text-xs sm:text-sm font-medium text-slate-900 placeholder-slate-400 outline-none"
                        />
                    </div>

                    {(selectedStep !== 'all' || topic !== 'all' || search) && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedStep('all');
                                setTopic('all');
                                setSearch('');
                            }}
                            className="self-start sm:self-auto px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer shrink-0 transition"
                        >
                            রিসেট করুন
                        </button>
                    )}
                </div>

                {/* Clean Segmented Step Tabs */}
                <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={() => setSelectedStep('all')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            selectedStep === 'all'
                                ? 'bg-slate-900 text-white shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        সব ধাপ (১–৪)
                    </button>
                    {GRAMMAR_STEPS_META.map((st) => (
                        <button
                            key={st.step}
                            type="button"
                            onClick={() => setSelectedStep(st.step)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                                selectedStep === st.step
                                    ? 'bg-slate-900 text-white shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            ধাপ {st.step}:{' '}
                            {st.step === 1
                                ? 'ভিত্তি ও POS'
                                : st.step === 2
                                  ? 'Tense ও Modals'
                                  : st.step === 3
                                    ? 'বই ও ৮৫ লেকচার'
                                    : 'পরীক্ষা ও PDF'}
                        </button>
                    ))}
                </div>

                {/* Clean Topic Chips */}
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                    {GRAMMAR_TOPIC_FILTERS.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => setTopic(f.id)}
                            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer border ${
                                topic === f.id
                                    ? 'bg-red-600 border-red-600 text-white'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* CLEAN MASTER TOPIC DIRECTORY (16 Topics - Notion Index Style) */}
            <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
                <button
                    type="button"
                    onClick={() => setShowTopicDirectory((v) => !v)}
                    className="w-full px-5 py-4 bg-white hover:bg-slate-50/70 flex items-center justify-between gap-3 text-left cursor-pointer border-b border-slate-100 transition"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                            <ListChecks size={17} />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                এক নজরে ১৬টি Grammar টপিক সূচি
                            </h3>
                            <p className="text-xs text-slate-500 font-normal">
                                যেকোনো বিষয়ে ক্লিক করলেই সরাসরি ওই অধ্যায় ওপেন হবে
                            </p>
                        </div>
                    </div>
                    {showTopicDirectory ? <ChevronUp size={18} className="text-slate-400 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
                </button>

                {showTopicDirectory && (
                    <div className="p-4 sm:p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50/50">
                        {filteredTopicIndex.map((entry) => (
                            <Link
                                key={entry.no}
                                href={entry.href}
                                className="group rounded-xl border border-slate-200 hover:border-slate-400 bg-white p-3.5 shadow-2xs hover:shadow-sm transition flex flex-col justify-between gap-2.5"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-bold text-slate-400">
                                            #{entry.no}
                                        </span>
                                        <span className="rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-[10px] font-semibold">
                                            {entry.tag}
                                        </span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-900 group-hover:text-red-600 leading-snug transition">
                                        {entry.topicBn}
                                    </p>
                                    <p className="text-xs text-slate-500 font-normal leading-relaxed">
                                        {entry.subtextBn}
                                    </p>
                                </div>
                                <span className="text-[11px] font-semibold text-slate-600 group-hover:text-red-600 inline-flex items-center gap-1 transition">
                                    খুলুন <ArrowUpRight size={12} />
                                </span>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* STEP-BY-STEP ORGANIZED SECTIONS (ধাপ ১ → ধাপ ৪) */}
            {GRAMMAR_STEPS_META.map((stepMeta) => {
                const stepItems = filteredResources.filter((r) => r.step === stepMeta.step);
                if (stepItems.length === 0) return null;

                return (
                    <section key={stepMeta.step} id={`grammar-step-${stepMeta.step}`} className="space-y-4 scroll-mt-20">
                        <div className="rounded-2xl border border-slate-200 border-l-4 border-l-slate-900 bg-white px-5 py-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="space-y-0.5">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                                    {stepMeta.tag}
                                </span>
                                <h2 className="text-base sm:text-xl font-bold text-slate-900 leading-snug">
                                    {stepMeta.titleBn}
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed max-w-3xl">
                                    {stepMeta.goalBn}
                                </p>
                            </div>
                            <span className="shrink-0 self-start sm:self-center rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                {stepItems.length}টি মডিউল
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {stepItems.map((item) => (
                                <GrammarResourceCard key={item.id} item={item} />
                            ))}

                            {/* Also surface AI Checker card inside Step 4 cleanly */}
                            {stepMeta.step === 4 && (
                                onOpenAiChecker ? (
                                    <button
                                        type="button"
                                        onClick={onOpenAiChecker}
                                        className="text-left group rounded-2xl border border-slate-200 hover:border-slate-300 bg-white p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                                                    <span className="text-[11px] font-bold text-slate-500">ধাপ ৪.৩</span>
                                                    <span className="rounded-md bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[11px] font-semibold">
                                                        AI Checker
                                                    </span>
                                                </div>
                                                <span className="text-[11px] font-medium text-slate-400">তাৎক্ষণিক ভুল ধরা</span>
                                            </div>
                                            <h3 className="text-base font-bold text-slate-900 group-hover:text-red-600 leading-snug transition">
                                                AI Grammar Checker ও Band Score চেক
                                            </h3>
                                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                                                যেকোনো ইংরেজি বাক্য বা প্যারাগ্রাফ লিখে দিন — AI বাংলায় ভুল ধরিয়ে সঠিক রূপ ও IELTS স্কোর জানাবে।
                                            </p>
                                            <ul className="space-y-1.5">
                                                <li className="flex items-center gap-2 text-xs font-medium text-slate-700">
                                                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                                                    <span>ভুল ও সঠিক বাক্য পাশাপাশি</span>
                                                </li>
                                                <li className="flex items-center gap-2 text-xs font-medium text-slate-700">
                                                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                                                    <span>বাংলায় সহজ কারণ ব্যাখ্যা</span>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-900 group-hover:bg-red-600 text-white flex items-center justify-between transition">
                                            <span>এখনই লেখা চেক করুন</span>
                                            <Sparkles size={14} />
                                        </div>
                                    </button>
                                ) : (
                                    <Link
                                        href="/dashboard/grammar?tab=ai"
                                        className="group rounded-2xl border border-slate-200 hover:border-slate-300 bg-white p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-4"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                                                <span className="text-[11px] font-bold text-slate-500">ধাপ ৪.৩</span>
                                                <span className="rounded-md bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[11px] font-semibold">
                                                    AI Checker
                                                </span>
                                            </div>
                                            <h3 className="text-base font-bold text-slate-900 group-hover:text-red-600 leading-snug transition">
                                                AI Grammar Checker ও Band Score চেক
                                            </h3>
                                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                                                যেকোনো ইংরেজি বাক্য দিলে AI বাংলায় ভুলের কারণ ও সঠিক ভার্সন জানাবে।
                                            </p>
                                        </div>
                                        <div className="rounded-xl px-3.5 py-2 text-xs font-bold bg-slate-900 group-hover:bg-red-600 text-white flex items-center justify-between transition">
                                            <span>AI Checker খুলুন</span>
                                            <Sparkles size={14} />
                                        </div>
                                    </Link>
                                )
                            )}
                        </div>
                    </section>
                );
            })}

            {filteredResources.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
                    কোনো Grammar রিসোর্স পাওয়া যায়নি। অন্য ধাপ বা টপিক সিলেক্ট করুন।
                </div>
            )}

            {/* 10 COURSES (85 LECTURES) INDEX */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                            <BookOpen size={13} /> ৮৫টি ভিজ্যুয়াল লেকচার + ২০০ টেস্ট
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                            ১০টি সম্পূর্ণ Grammar কোর্স পোর্টাল
                        </h3>
                    </div>
                    <Link
                        href="/dashboard/grammar/editions?edition=portal"
                        className="rounded-xl bg-slate-900 hover:bg-red-600 text-white px-4 py-2 text-xs font-bold transition inline-flex items-center gap-1.5"
                    >
                        সব ১০ কোর্স খুলুন <ArrowUpRight size={14} />
                    </Link>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    {GRAMMAR_PORTAL_10_COURSES.map((c) => (
                        <Link
                            key={c.no}
                            href={c.href}
                            className="group rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 hover:bg-white p-3.5 transition flex flex-col justify-between gap-2"
                        >
                            <div>
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
                                    <span>কোর্স #{c.no}</span>
                                    <span>{c.slidesCount} লেকচার</span>
                                </div>
                                <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-red-600 leading-snug transition">
                                    {c.titleBn}
                                </p>
                                <p className="text-[11px] text-slate-500 mt-1 leading-snug font-normal">{c.highlights}</p>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-700 group-hover:text-red-600 inline-flex items-center gap-1 transition">
                                পড়ুন <ArrowUpRight size={12} />
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* INDIVIDUAL TENSE (13) & MODAL (23) CLICKABLE INDEX */}
            <div className="grid lg:grid-cols-2 gap-4">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                            <Clock size={18} className="text-amber-600 shrink-0" />
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                    ১২ Tense আলাদা প্র্যাকটিস শিট ({tenseSheets.length}টি)
                                </h3>
                                <p className="text-xs text-slate-500 font-normal">প্রতি শিটে ৫০ বাক্য ও ২০ Quiz</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowAllTenses((v) => !v)}
                            className="shrink-0 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                            {showAllTenses ? 'সংক্ষিপ্ত ▲' : `সব ${tenseSheets.length}টি ▼`}
                        </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                        {visibleTenses.map((sheet) => (
                            <Link
                                key={sheet.id}
                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(sheet.filename)}`}
                                className="group rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 hover:bg-white p-3 transition flex items-center justify-between gap-2"
                            >
                                <div className="min-w-0">
                                    <span className="text-[10px] font-semibold text-slate-400">{sheet.badge}</span>
                                    <p className="text-xs font-bold text-slate-900 group-hover:text-red-600 truncate transition">
                                        {sheet.titleBn}
                                    </p>
                                </div>
                                <ArrowUpRight size={14} className="text-slate-400 group-hover:text-red-600 shrink-0" />
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck size={18} className="text-slate-700 shrink-0" />
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                    ২২ Modal Verbs আলাদা শিট ({modalSheets.length}টি)
                                </h3>
                                <p className="text-xs text-slate-500 font-normal">Can, Could, Should, Must, Used to...</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowAllModals((v) => !v)}
                            className="shrink-0 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                            {showAllModals ? 'সংক্ষিপ্ত ▲' : `সব ${modalSheets.length}টি ▼`}
                        </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                        {visibleModals.map((sheet) => (
                            <Link
                                key={sheet.id}
                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(sheet.filename)}`}
                                className="group rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50/70 hover:bg-white p-3 transition flex items-center justify-between gap-2"
                            >
                                <div className="min-w-0">
                                    <span className="text-[10px] font-semibold text-slate-400">{sheet.badge}</span>
                                    <p className="text-xs font-bold text-slate-900 group-hover:text-red-600 truncate transition">
                                        {sheet.titleBn}
                                    </p>
                                </div>
                                <ArrowUpRight size={14} className="text-slate-400 group-hover:text-red-600 shrink-0" />
                            </Link>
                        ))}
                    </div>
                </section>
            </div>

            {/* PRINTABLE PDF LECTURE SHEETS */}
            {filteredPdfs.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                            <FileText size={18} className="text-emerald-700" />
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                    ডাউনলোড ও প্রিন্টযোগ্য Grammar PDF বই ও শিট ({filteredPdfs.length}টি)
                                </h3>
                                <p className="text-xs text-slate-500 font-normal">ক্লিক করলেই সরাসরি PDF ওপেন বা ডাউনলোড হবে</p>
                            </div>
                        </div>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredPdfs.map((pdf) => (
                            <a
                                key={pdf.id}
                                href={pdf.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group rounded-xl border border-slate-200 bg-slate-50/70 hover:border-slate-400 hover:bg-white p-3.5 transition flex items-center justify-between gap-3"
                            >
                                <div className="min-w-0">
                                    <span className="inline-block rounded-md bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[10px] font-semibold mb-1">
                                        {pdf.badge}
                                    </span>
                                    <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-red-600 leading-snug transition">
                                        {pdf.titleBn}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 font-normal">{pdf.subtitleBn}</p>
                                </div>
                                <Download size={17} className="text-slate-500 group-hover:text-red-600 shrink-0 transition" />
                            </a>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
