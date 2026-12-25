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
        cardBorder: string;
        leftBar: string;
        titleHighlight: string;
        badge: string;
        ctaBtn: string;
        checkColor: string;
    }
> = {
    indigo: {
        cardBorder: 'border-indigo-200 hover:border-indigo-500',
        leftBar: 'bg-indigo-600',
        titleHighlight: 'bg-indigo-50 text-indigo-950 border-indigo-200',
        badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        ctaBtn: 'bg-indigo-600 group-hover:bg-indigo-700 text-white',
        checkColor: 'text-indigo-600',
    },
    emerald: {
        cardBorder: 'border-emerald-200 hover:border-emerald-500',
        leftBar: 'bg-emerald-600',
        titleHighlight: 'bg-emerald-50 text-emerald-950 border-emerald-200',
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        ctaBtn: 'bg-emerald-600 group-hover:bg-emerald-700 text-white',
        checkColor: 'text-emerald-600',
    },
    blue: {
        cardBorder: 'border-blue-200 hover:border-blue-500',
        leftBar: 'bg-blue-600',
        titleHighlight: 'bg-blue-50 text-blue-950 border-blue-200',
        badge: 'bg-blue-100 text-blue-800 border-blue-200',
        ctaBtn: 'bg-blue-600 group-hover:bg-blue-700 text-white',
        checkColor: 'text-blue-600',
    },
    violet: {
        cardBorder: 'border-violet-200 hover:border-violet-500',
        leftBar: 'bg-violet-600',
        titleHighlight: 'bg-violet-50 text-violet-950 border-violet-200',
        badge: 'bg-violet-100 text-violet-800 border-violet-200',
        ctaBtn: 'bg-violet-600 group-hover:bg-violet-700 text-white',
        checkColor: 'text-violet-600',
    },
    cyan: {
        cardBorder: 'border-cyan-200 hover:border-cyan-500',
        leftBar: 'bg-cyan-600',
        titleHighlight: 'bg-cyan-50 text-cyan-950 border-cyan-200',
        badge: 'bg-cyan-100 text-cyan-800 border-cyan-200',
        ctaBtn: 'bg-cyan-700 group-hover:bg-cyan-800 text-white',
        checkColor: 'text-cyan-600',
    },
    teal: {
        cardBorder: 'border-teal-200 hover:border-teal-500',
        leftBar: 'bg-teal-600',
        titleHighlight: 'bg-teal-50 text-teal-950 border-teal-200',
        badge: 'bg-teal-100 text-teal-800 border-teal-200',
        ctaBtn: 'bg-teal-700 group-hover:bg-teal-800 text-white',
        checkColor: 'text-teal-600',
    },
    rose: {
        cardBorder: 'border-rose-200 hover:border-rose-500',
        leftBar: 'bg-rose-600',
        titleHighlight: 'bg-rose-50 text-rose-950 border-rose-200',
        badge: 'bg-rose-100 text-rose-800 border-rose-200',
        ctaBtn: 'bg-rose-600 group-hover:bg-rose-700 text-white',
        checkColor: 'text-rose-600',
    },
    amber: {
        cardBorder: 'border-amber-200 hover:border-amber-500',
        leftBar: 'bg-amber-500',
        titleHighlight: 'bg-amber-50 text-amber-950 border-amber-200',
        badge: 'bg-amber-100 text-amber-900 border-amber-200',
        ctaBtn: 'bg-amber-600 group-hover:bg-amber-700 text-white',
        checkColor: 'text-amber-600',
    },
};

export function GrammarResourceCard({ item }: { item: GrammarResourceItem }) {
    const sty = ACCENT_MAP[item.accent] || ACCENT_MAP.indigo;
    return (
        <Link
            href={item.href}
            className={`group relative rounded-2xl border-2 ${sty.cardBorder} bg-white p-4 sm:p-5 shadow-xs hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-3.5 overflow-hidden`}
        >
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${sty.leftBar}`} />

            <div className="space-y-3 pl-1.5">
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="rounded-lg bg-slate-900 text-white px-2 py-0.5 text-[10px] font-black">
                            ধাপ {item.orderLabel}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black ${sty.badge}`}>
                            {item.badge}
                        </span>
                    </div>
                    <span className="text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.audienceBn}
                    </span>
                </div>

                {/* Highlighted Clickable Title Box */}
                <div className={`rounded-xl border px-3 py-2.5 ${sty.titleHighlight} group-hover:brightness-95 transition`}>
                    <h3 className="text-sm sm:text-base font-black leading-snug underline decoration-transparent group-hover:decoration-current underline-offset-4 transition">
                        {item.titleBn}
                    </h3>
                    <p className="text-[11px] font-bold opacity-75 mt-0.5">{item.title}</p>
                </div>

                {/* Plain Description */}
                <p className="text-xs text-slate-700 leading-relaxed font-medium">{item.subtitleBn}</p>

                {/* Crisp Inside-Contents Checklist */}
                <ul className="space-y-1 pt-0.5">
                    {item.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                            <CheckCircle2 size={13} className={`${sty.checkColor} shrink-0`} />
                            <span>{h}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Obvious Clickable Action Bar */}
            <div className={`ml-1.5 rounded-xl px-3.5 py-2.5 text-xs font-black flex items-center justify-between transition ${sty.ctaBtn}`}>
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
        <div className="space-y-7">
            {/* Context Hero Banner (used inside Spoken & IELTS Tabs) */}
            {!hideHero && context !== 'all' && (
                <div
                    className={`rounded-3xl p-5 sm:p-7 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                        isIelts
                            ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900'
                            : 'bg-gradient-to-br from-slate-900 via-teal-950 to-indigo-950'
                    }`}
                >
                    <div className="space-y-2 max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                            <SpellCheck size={12} />
                            {isIelts ? 'IELTS Band 7+ Grammar Engine' : 'Spoken English Grammar Engine'}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-black leading-snug">
                            {isIelts
                                ? 'IELTS Writing ও Speaking-এর জন্য ধাপে ধাপে Grammar হাব'
                                : 'মুখে ইংরেজি বলার জন্য ধাপে ধাপে সহজ Grammar ও বাক্য হাব'}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            {isIelts
                                ? 'নিচের যেকোনো হাইলাইট করা শিরোনামে ক্লিক করলেই সরাসরি ওই অধ্যায়, বই, কুইজ বা AI Grammar Checker খুলবে।'
                                : 'ধাপ ১ থেকে ধাপ ৪ অনুযায়ী সাজানো — যেকোনো হাইলাইট করা শিরোনামে ক্লিক করে সহজে প্র্যাকটিস শুরু করুন।'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 shrink-0">
                        <Link
                            href="/dashboard/grammar"
                            className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-3 text-xs font-black shadow-lg transition"
                        >
                            <Sparkles size={15} /> সম্পূর্ণ Grammar Hub ↗
                        </Link>
                        <Link
                            href="/dashboard/grammar?tab=ai"
                            className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-3 text-xs font-black transition"
                        >
                            ✨ AI Grammar Checker
                        </Link>
                    </div>
                </div>
            )}

            {/* Quick Search + Step Filter + Topic Pills */}
            <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-black text-slate-900">
                        🔍 কী খুঁজছেন? নিচের ধাপ বা টপিকে ক্লিক করে ফিল্টার করুন:
                    </p>
                    {(selectedStep !== 'all' || topic !== 'all' || search) && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedStep('all');
                                setTopic('all');
                                setSearch('');
                            }}
                            className="self-start sm:self-auto text-xs font-black text-rose-600 hover:underline cursor-pointer"
                        >
                            ✕ সব ফিল্টার রিসেট করুন
                        </button>
                    )}
                </div>

                {/* Search Box */}
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5">
                    <Search size={17} className="text-slate-400 shrink-0" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="টপিকের নাম লিখুন: Preposition, Tense, Article, Narration, Causative, Passive, PDF..."
                        className="flex-1 bg-transparent text-xs sm:text-sm font-bold text-slate-900 placeholder-slate-400 outline-none"
                    />
                </div>

                {/* Step Selector Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    <button
                        type="button"
                        onClick={() => setSelectedStep('all')}
                        className={`rounded-xl px-3 py-2 text-xs font-black transition cursor-pointer ${
                            selectedStep === 'all'
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        📋 সব ধাপ (১–৪)
                    </button>
                    {GRAMMAR_STEPS_META.map((st) => (
                        <button
                            key={st.step}
                            type="button"
                            onClick={() => setSelectedStep(st.step)}
                            className={`rounded-xl px-3 py-2 text-xs font-black transition cursor-pointer text-left sm:text-center truncate ${
                                selectedStep === st.step
                                    ? 'bg-indigo-700 text-white shadow-xs'
                                    : 'bg-indigo-50/70 text-indigo-900 border border-indigo-100 hover:bg-indigo-100'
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

                {/* Topic Filter Pills */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {GRAMMAR_TOPIC_FILTERS.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            onClick={() => setTopic(f.id)}
                            className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-black transition cursor-pointer ${
                                topic === f.id
                                    ? 'bg-emerald-700 text-white shadow-xs'
                                    : 'bg-[#FAF9F6] border border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* QUICK MASTER TOPIC DIRECTORY (A-Z 16 Clickable Highlighted Topics) */}
            <section className="rounded-3xl border border-indigo-200 bg-white overflow-hidden shadow-2xs">
                <button
                    type="button"
                    onClick={() => setShowTopicDirectory((v) => !v)}
                    className="w-full px-5 py-4 bg-gradient-to-r from-indigo-50 via-white to-blue-50 flex items-center justify-between gap-3 text-left cursor-pointer border-b border-indigo-100"
                >
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                            <ListChecks size={18} />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-base font-black text-slate-900">
                                📌 এক নজরে ১৬টি সম্পূর্ণ Grammar টপিক সূচি (যেকোনো শিরোনামে ক্লিক করুন)
                            </h3>
                            <p className="text-[11px] text-slate-600 font-medium">
                                নতুন শিক্ষার্থীদের জন্য সব বিষয় এক তালিকায় — ক্লিক করলেই সরাসরি ওই অধ্যায় ওপেন হবে
                            </p>
                        </div>
                    </div>
                    {showTopicDirectory ? <ChevronUp size={18} className="text-slate-500 shrink-0" /> : <ChevronDown size={18} className="text-slate-500 shrink-0" />}
                </button>

                {showTopicDirectory && (
                    <div className="p-4 sm:p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-[#FAF9F6]">
                        {filteredTopicIndex.map((entry) => (
                            <Link
                                key={entry.no}
                                href={entry.href}
                                className="group rounded-2xl border border-slate-200 hover:border-indigo-500 bg-white p-3.5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-2"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-md bg-slate-900 text-white px-2 py-0.5 text-[10px] font-black">
                                            #{entry.no}
                                        </span>
                                        <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 px-2 py-0.5 text-[10px] font-black">
                                            {entry.tag}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm font-black text-indigo-950 bg-indigo-50/70 group-hover:bg-indigo-100 rounded-lg px-2 py-1.5 leading-snug underline decoration-transparent group-hover:decoration-indigo-700 underline-offset-2 transition">
                                        {entry.topicBn}
                                    </p>
                                    <p className="text-[11px] text-slate-600 font-medium leading-snug">
                                        {entry.subtextBn}
                                    </p>
                                </div>
                                <span className="text-[11px] font-black text-indigo-700 inline-flex items-center gap-1 pt-0.5">
                                    সরাসরি খুলুন <ArrowUpRight size={13} />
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
                    <section key={stepMeta.step} id={`grammar-step-${stepMeta.step}`} className="space-y-3.5 scroll-mt-20">
                        <div className={`rounded-2xl bg-gradient-to-r ${stepMeta.accentClass} text-white px-4 sm:px-6 py-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2`}>
                            <div className="space-y-1">
                                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">
                                    {stepMeta.tag}
                                </span>
                                <h2 className="text-base sm:text-xl font-black leading-snug">
                                    {stepMeta.titleBn}
                                </h2>
                                <p className="text-xs text-white/90 leading-relaxed max-w-3xl">
                                    {stepMeta.goalBn}
                                </p>
                            </div>
                            <span className="shrink-0 self-start sm:self-center rounded-xl bg-white/15 border border-white/25 px-3 py-1.5 text-xs font-black">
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
                                        className="text-left group relative rounded-2xl border-2 border-emerald-200 hover:border-emerald-500 bg-white p-4 sm:p-5 shadow-xs hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-3.5 overflow-hidden cursor-pointer"
                                    >
                                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-600" />
                                        <div className="space-y-3 pl-1.5">
                                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="rounded-lg bg-slate-900 text-white px-2 py-0.5 text-[10px] font-black">
                                                        ধাপ ৪.৩
                                                    </span>
                                                    <span className="rounded-full border border-emerald-200 bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-black">
                                                        ✨ AI Checker
                                                    </span>
                                                </div>
                                                <span className="text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                                    তাৎক্ষণিক ভুল ধরা
                                                </span>
                                            </div>
                                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 px-3 py-2.5">
                                                <h3 className="text-sm sm:text-base font-black leading-snug underline decoration-transparent group-hover:decoration-current underline-offset-4 transition">
                                                    AI Grammar Checker ও Band Score চেক
                                                </h3>
                                                <p className="text-[11px] font-bold opacity-75 mt-0.5">Instant English Proofreader</p>
                                            </div>
                                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                                                যেকোনো ইংরেজি বাক্য বা প্যারাগ্রাফ লিখে দিন — AI বাংলায় ভুল ধরিয়ে সঠিক রূপ ও IELTS স্কোর জানাবে।
                                            </p>
                                            <ul className="space-y-1">
                                                <li className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                                                    <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                                                    <span>❌ ভুল ও ✅ সঠিক বাক্য পাশাপাশি</span>
                                                </li>
                                                <li className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                                                    <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                                                    <span>বাংলায় সহজ কারণ ব্যাখ্যা</span>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="ml-1.5 rounded-xl px-3.5 py-2.5 text-xs font-black bg-emerald-600 group-hover:bg-emerald-700 text-white flex items-center justify-between transition">
                                            <span>এখনই লেখা চেক করুন</span>
                                            <Sparkles size={15} />
                                        </div>
                                    </button>
                                ) : (
                                    <Link
                                        href="/dashboard/grammar?tab=ai"
                                        className="group relative rounded-2xl border-2 border-emerald-200 hover:border-emerald-500 bg-white p-4 sm:p-5 shadow-xs hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-3.5 overflow-hidden"
                                    >
                                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-600" />
                                        <div className="space-y-3 pl-1.5">
                                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                                <span className="rounded-lg bg-slate-900 text-white px-2 py-0.5 text-[10px] font-black">
                                                    ধাপ ৪.৩
                                                </span>
                                                <span className="rounded-full border border-emerald-200 bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-black">
                                                    ✨ AI Checker
                                                </span>
                                            </div>
                                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 px-3 py-2.5">
                                                <h3 className="text-sm sm:text-base font-black leading-snug underline decoration-transparent group-hover:decoration-current underline-offset-4 transition">
                                                    AI Grammar Checker ও Band Score চেক
                                                </h3>
                                            </div>
                                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                                                যেকোনো ইংরেজি বাক্য দিলে AI বাংলায় ভুলের কারণ ও সঠিক ভার্সন জানাবে।
                                            </p>
                                        </div>
                                        <div className="ml-1.5 rounded-xl px-3.5 py-2.5 text-xs font-black bg-emerald-600 group-hover:bg-emerald-700 text-white flex items-center justify-between transition">
                                            <span>AI Checker খুলুন</span>
                                            <Sparkles size={15} />
                                        </div>
                                    </Link>
                                )
                            )}
                        </div>
                    </section>
                );
            })}

            {filteredResources.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
                    কোনো Grammar রিসোর্স পাওয়া যায়নি। অন্য ধাপ বা টপিক সিলেক্ট করুন।
                </div>
            )}

            {/* VISIBLE 10 COURSES (85 LECTURES) INDEX */}
            <section className="rounded-3xl border border-blue-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-black text-blue-800">
                            <BookOpen size={11} /> ৮৫টি ভিজ্যুয়াল লেকচার + ২০০ টেস্ট
                        </span>
                        <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                            📚 ১০টি সম্পূর্ণ Grammar কোর্স — ক্লিক করে পোর্টালে পড়ুন
                        </h3>
                    </div>
                    <Link
                        href="/dashboard/grammar/editions?edition=portal"
                        className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 text-xs font-black transition inline-flex items-center gap-1.5"
                    >
                        সব ১০ কোর্স খুলুন <ArrowUpRight size={14} />
                    </Link>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    {GRAMMAR_PORTAL_10_COURSES.map((c) => (
                        <Link
                            key={c.no}
                            href={c.href}
                            className="group rounded-2xl border border-slate-200 hover:border-blue-500 bg-[#FAF9F6] hover:bg-blue-50/50 p-3.5 transition flex flex-col justify-between gap-2"
                        >
                            <div>
                                <div className="flex items-center justify-between text-[10px] font-black text-blue-700 mb-1.5">
                                    <span className="rounded bg-blue-100 px-1.5 py-0.5">কোর্স #{c.no}</span>
                                    <span>{c.slidesCount} লেকচার</span>
                                </div>
                                <p className="text-xs font-black text-slate-900 group-hover:text-blue-800 leading-snug underline decoration-transparent group-hover:decoration-blue-700 underline-offset-2 transition">
                                    {c.titleBn}
                                </p>
                                <p className="text-[11px] text-slate-600 mt-1 leading-snug">{c.highlights}</p>
                            </div>
                            <span className="text-[11px] font-black text-blue-700 inline-flex items-center gap-1">
                                পড়ুন <ArrowUpRight size={12} />
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* VISIBLE INDIVIDUAL TENSE (13) & MODAL (23) CLICKABLE INDEX */}
            <div className="grid lg:grid-cols-2 gap-4">
                {/* Tense Sheets */}
                <section className="rounded-3xl border border-amber-200 bg-white p-5 space-y-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Clock size={19} className="text-amber-600 shrink-0" />
                            <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    ⏳ ১২ Tense আলাদা প্র্যাকটিস শিট ({tenseSheets.length}টি)
                                </h3>
                                <p className="text-[11px] text-slate-500">প্রতি শিটে ৫০ বাক্য ও ২০ Quiz — ক্লিক করে খুলুন</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowAllTenses((v) => !v)}
                            className="shrink-0 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-black text-amber-900 hover:bg-amber-100 cursor-pointer"
                        >
                            {showAllTenses ? 'সংক্ষিপ্ত ▲' : `সব ${tenseSheets.length}টি ▼`}
                        </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                        {visibleTenses.map((sheet) => (
                            <Link
                                key={sheet.id}
                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(sheet.filename)}`}
                                className="group rounded-xl border border-slate-200 hover:border-amber-500 bg-[#FAF9F6] hover:bg-amber-50/50 p-3 transition flex items-center justify-between gap-2"
                            >
                                <div className="min-w-0">
                                    <span className="text-[10px] font-black text-amber-700">{sheet.badge}</span>
                                    <p className="text-xs font-black text-slate-900 group-hover:text-amber-900 truncate underline decoration-transparent group-hover:decoration-amber-700">
                                        {sheet.titleBn}
                                    </p>
                                </div>
                                <ArrowUpRight size={14} className="text-amber-700 shrink-0" />
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Modal Sheets */}
                <section className="rounded-3xl border border-indigo-200 bg-white p-5 space-y-3.5 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={19} className="text-indigo-600 shrink-0" />
                            <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    🛡️ ২২ Modal Verbs আলাদা শিট ({modalSheets.length}টি)
                                </h3>
                                <p className="text-[11px] text-slate-500">Can, Could, Should, Must, Used to, Would rather...</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowAllModals((v) => !v)}
                            className="shrink-0 rounded-xl bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-[11px] font-black text-indigo-900 hover:bg-indigo-100 cursor-pointer"
                        >
                            {showAllModals ? 'সংক্ষিপ্ত ▲' : `সব ${modalSheets.length}টি ▼`}
                        </button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                        {visibleModals.map((sheet) => (
                            <Link
                                key={sheet.id}
                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(sheet.filename)}`}
                                className="group rounded-xl border border-slate-200 hover:border-indigo-500 bg-[#FAF9F6] hover:bg-indigo-50/50 p-3 transition flex items-center justify-between gap-2"
                            >
                                <div className="min-w-0">
                                    <span className="text-[10px] font-black text-indigo-700">{sheet.badge}</span>
                                    <p className="text-xs font-black text-slate-900 group-hover:text-indigo-900 truncate underline decoration-transparent group-hover:decoration-indigo-700">
                                        {sheet.titleBn}
                                    </p>
                                </div>
                                <ArrowUpRight size={14} className="text-indigo-700 shrink-0" />
                            </Link>
                        ))}
                    </div>
                </section>
            </div>

            {/* PRINTABLE PDF LECTURE SHEETS */}
            {filteredPdfs.length > 0 && (
                <section className="rounded-3xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-2xs space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <FileText size={19} className="text-emerald-700" />
                            <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    📥 ডাউনলোড ও প্রিন্টযোগ্য Grammar PDF বই ও লেকচার শিট ({filteredPdfs.length}টি)
                                </h3>
                                <p className="text-[11px] text-slate-500">যেকোনো শিরোনামে ক্লিক করলেই সরাসরি PDF ওপেন বা ডাউনলোড হবে</p>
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
                                className="group rounded-2xl border border-slate-200 bg-[#FAF9F6] hover:border-emerald-500 hover:bg-emerald-50/50 p-3.5 transition flex items-center justify-between gap-3"
                            >
                                <div className="min-w-0">
                                    <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-black mb-1">
                                        {pdf.badge}
                                    </span>
                                    <p className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-emerald-900 leading-snug underline decoration-transparent group-hover:decoration-emerald-700">
                                        {pdf.titleBn}
                                    </p>
                                    <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{pdf.subtitleBn}</p>
                                </div>
                                <Download size={18} className="text-emerald-700 shrink-0" />
                            </a>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
