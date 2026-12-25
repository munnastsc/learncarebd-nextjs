'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowUpRight,
    BookMarked,
    BookOpen,
    ChevronDown,
    ChevronUp,
    Clock,
    Download,
    FileText,
    Search,
    ShieldCheck,
    Sparkles,
    SpellCheck,
    Target,
} from 'lucide-react';
import {
    GRAMMAR_PDF_SHEETS,
    GRAMMAR_PORTAL_10_COURSES,
    GRAMMAR_RESOURCES,
    GRAMMAR_TOPIC_FILTERS,
    getGrammarModalsSheets,
    getGrammarTensesSheets,
    type GrammarResourceItem,
    type GrammarTopicId,
} from '../lib/grammarHubData';

const ACCENT_MAP: Record<
    GrammarResourceItem['accent'],
    { border: string; bg: string; badge: string; text: string }
> = {
    indigo: {
        border: 'border-indigo-200 hover:border-indigo-400',
        bg: 'from-indigo-50/80 to-white',
        badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        text: 'text-indigo-700',
    },
    emerald: {
        border: 'border-emerald-200 hover:border-emerald-400',
        bg: 'from-emerald-50/80 to-white',
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        text: 'text-emerald-700',
    },
    blue: {
        border: 'border-blue-200 hover:border-blue-400',
        bg: 'from-blue-50/80 to-white',
        badge: 'bg-blue-100 text-blue-800 border-blue-200',
        text: 'text-blue-700',
    },
    violet: {
        border: 'border-violet-200 hover:border-violet-400',
        bg: 'from-violet-50/80 to-white',
        badge: 'bg-violet-100 text-violet-800 border-violet-200',
        text: 'text-violet-700',
    },
    cyan: {
        border: 'border-cyan-200 hover:border-cyan-400',
        bg: 'from-cyan-50/80 to-white',
        badge: 'bg-cyan-100 text-cyan-800 border-cyan-200',
        text: 'text-cyan-700',
    },
    teal: {
        border: 'border-teal-200 hover:border-teal-400',
        bg: 'from-teal-50/80 to-white',
        badge: 'bg-teal-100 text-teal-800 border-teal-200',
        text: 'text-teal-700',
    },
    rose: {
        border: 'border-rose-200 hover:border-rose-400',
        bg: 'from-rose-50/80 to-white',
        badge: 'bg-rose-100 text-rose-800 border-rose-200',
        text: 'text-rose-700',
    },
    amber: {
        border: 'border-amber-200 hover:border-amber-400',
        bg: 'from-amber-50/80 to-white',
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        text: 'text-amber-800',
    },
};

export function GrammarResourceCard({ item }: { item: GrammarResourceItem }) {
    const sty = ACCENT_MAP[item.accent] || ACCENT_MAP.indigo;
    return (
        <Link
            href={item.href}
            className={`group rounded-2xl border bg-gradient-to-br ${sty.bg} ${sty.border} p-4 sm:p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between gap-3`}
        >
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black ${sty.badge}`}>
                        {item.badge}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{item.level}</span>
                </div>
                <h3 className={`text-sm sm:text-base font-black text-slate-900 group-hover:${sty.text} transition leading-snug`}>
                    {item.titleBn}
                </h3>
                <p className="text-[11px] font-bold text-slate-500">{item.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.subtitleBn}</p>
            </div>

            <div className={`flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-black ${sty.text}`}>
                <span>শুরু করুন / দেখুন</span>
                <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
        </Link>
    );
}

interface GrammarQuickPanelProps {
    context: 'spoken' | 'ielts';
}

export default function GrammarQuickPanel({ context }: GrammarQuickPanelProps) {
    const [topic, setTopic] = useState<GrammarTopicId>('all');
    const [search, setSearch] = useState('');
    const [showTenseSheets, setShowTenseSheets] = useState(false);
    const [showModalSheets, setShowModalSheets] = useState(false);
    const [showPortalCourses, setShowPortalCourses] = useState(false);

    const tenseSheets = useMemo(() => getGrammarTensesSheets(), []);
    const modalSheets = useMemo(() => getGrammarModalsSheets(), []);

    const filteredResources = useMemo(() => {
        const q = search.trim().toLowerCase();
        return GRAMMAR_RESOURCES.filter((item) => {
            const matchesContext = context === 'spoken' ? item.forSpoken : item.forIelts;
            const matchesTopic = topic === 'all' || item.topics.includes(topic);
            const matchesQuery =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.titleBn.toLowerCase().includes(q) ||
                item.subtitleBn.toLowerCase().includes(q) ||
                item.badge.toLowerCase().includes(q);
            return matchesContext && matchesTopic && matchesQuery;
        });
    }, [context, topic, search]);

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

    const isIelts = context === 'ielts';

    return (
        <div className="space-y-6">
            {/* Context Hero Banner */}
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
                            ? 'IELTS Writing ও Speaking-এর জন্য সম্পূর্ণ Grammar মাস্টার হাব'
                            : 'মুখে ইংরেজি বলার জন্য সহজ Grammar, Tense, Modal ও বাক্য-গঠন হাব'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {isIelts
                            ? 'Complex Sentence, Passive Voice, Preposition ১০০ শিট, Grammar in Use (১৪৫ ইউনিট), ৮৫ লেকচার Portal, Paraphrase Master ও AI Band Grammar Checker এক জায়গায়!'
                            : 'মুখস্থ নয় — ১ শব্দে ৯/১২ Tense SVO, ২৪টি বাক্য ফর্মুলা, ২২ Modal Verbs, Causative Verbs, ৩D Parts of Speech ও ১,০০০ Quiz দিয়ে দ্রুত ইংরেজি বলুন।'}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                    <Link
                        href="/dashboard/grammar"
                        className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-3 text-xs font-black shadow-lg transition"
                    >
                        <Sparkles size={15} /> পূর্ণাঙ্গ Grammar Hub ↗
                    </Link>
                    <Link
                        href="/dashboard/grammar?tab=ai"
                        className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-3 text-xs font-black transition"
                    >
                        ✨ AI Grammar Checker
                    </Link>
                </div>
            </div>

            {/* Search & Topic Filter Strip */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-2xs space-y-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#FAF9F6] px-3.5 py-2.5">
                    <Search size={16} className="text-slate-400 shrink-0" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tense, Preposition, Passive, Causative, Modal বা বই খুঁজুন..."
                        className="flex-1 bg-transparent text-xs sm:text-sm font-bold text-slate-900 placeholder-slate-400 outline-none"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            className="text-[11px] font-black text-slate-500 hover:text-slate-800 cursor-pointer"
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
                            className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-black transition cursor-pointer ${
                                topic === f.id
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Core Resources Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredResources.map((item) => (
                    <GrammarResourceCard key={item.id} item={item} />
                ))}
            </div>

            {filteredResources.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
                    কোনো Grammar রিসোর্স পাওয়া যায়নি। অন্য টপিক সিলেক্ট করুন অথবা Search Clear করুন।
                </div>
            )}

            {/* Quick Collapsible Collections: 10 Courses, 13 Tense Sheets, 23 Modal Sheets, PDF Downloads */}
            <div className="grid gap-3">
                {/* 10 Courses inside Portal */}
                <div className="rounded-2xl border border-blue-200 bg-white overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setShowPortalCourses((v) => !v)}
                        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-blue-50/40 cursor-pointer transition"
                    >
                        <div className="flex items-center gap-2.5">
                            <BookOpen size={18} className="text-blue-700 shrink-0" />
                            <div>
                                <p className="text-sm font-black text-slate-900">
                                    📚 ১০টি সম্পূর্ণ Grammar কোর্স সূচি (৮৫টি ভিজ্যুয়াল লেকচার + ২০০ টেস্ট)
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Preposition, Article, 12 Tenses, POS, Right Form of Verbs, Voice, Narration, Transformation ও Model Test
                                </p>
                            </div>
                        </div>
                        {showPortalCourses ? <ChevronUp size={18} className="text-slate-500 shrink-0" /> : <ChevronDown size={18} className="text-slate-500 shrink-0" />}
                    </button>
                    {showPortalCourses && (
                        <div className="border-t border-slate-100 p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-[#FAF9F6]">
                            {GRAMMAR_PORTAL_10_COURSES.map((c) => (
                                <Link
                                    key={c.no}
                                    href={c.href}
                                    className="rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-400 transition block"
                                >
                                    <div className="flex items-center justify-between text-[10px] font-black text-blue-700 mb-1">
                                        <span>Course #{c.no}</span>
                                        <span>{c.slidesCount} Slides</span>
                                    </div>
                                    <p className="text-xs font-black text-slate-900 leading-snug">{c.titleBn}</p>
                                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{c.highlights}</p>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* 13 Tense Practice Sheets */}
                <div className="rounded-2xl border border-amber-200 bg-white overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setShowTenseSheets((v) => !v)}
                        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 cursor-pointer transition"
                    >
                        <div className="flex items-center gap-2.5">
                            <Clock size={18} className="text-amber-600 shrink-0" />
                            <div>
                                <p className="text-sm font-black text-slate-900">
                                    ⏳ ১২টি Tense আলাদা প্র্যাকটিস শিট ও কুইজ ({tenseSheets.length}টি Interactive Sheet)
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Present, Past ও Future — প্রতিটি Tense আলাদা বাংলা ব্যাখ্যা ও ২০টি কুইজসহ
                                </p>
                            </div>
                        </div>
                        {showTenseSheets ? <ChevronUp size={18} className="text-slate-500 shrink-0" /> : <ChevronDown size={18} className="text-slate-500 shrink-0" />}
                    </button>
                    {showTenseSheets && (
                        <div className="border-t border-slate-100 p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-[#FAF9F6]">
                            {tenseSheets.map((sheet) => (
                                <Link
                                    key={sheet.id}
                                    href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(sheet.filename)}`}
                                    className="rounded-xl border border-slate-200 bg-white p-3 hover:border-amber-400 transition flex items-center justify-between gap-2"
                                >
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black text-amber-700">{sheet.badge}</p>
                                        <p className="text-xs font-black text-slate-900 truncate">{sheet.titleBn}</p>
                                    </div>
                                    <ArrowUpRight size={14} className="text-slate-400 shrink-0" />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* 23 Modal Sheets */}
                <div className="rounded-2xl border border-indigo-200 bg-white overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setShowModalSheets((v) => !v)}
                        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-indigo-50/40 cursor-pointer transition"
                    >
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck size={18} className="text-indigo-600 shrink-0" />
                            <div>
                                <p className="text-sm font-black text-slate-900">
                                    🛡️ ২২টি Modal Verbs আলাদা শিট ও তুলনা ল্যাব ({modalSheets.length}টি Interactive Sheet)
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Can, Could, May, Might, Should, Must, Used to, Would rather, Had better, Perfect Modals
                                </p>
                            </div>
                        </div>
                        {showModalSheets ? <ChevronUp size={18} className="text-slate-500 shrink-0" /> : <ChevronDown size={18} className="text-slate-500 shrink-0" />}
                    </button>
                    {showModalSheets && (
                        <div className="border-t border-slate-100 p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-[#FAF9F6]">
                            {modalSheets.map((sheet) => (
                                <Link
                                    key={sheet.id}
                                    href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(sheet.filename)}`}
                                    className="rounded-xl border border-slate-200 bg-white p-3 hover:border-indigo-400 transition flex items-center justify-between gap-2"
                                >
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-black text-indigo-700">{sheet.badge}</p>
                                        <p className="text-xs font-black text-slate-900 truncate">{sheet.titleBn}</p>
                                    </div>
                                    <ArrowUpRight size={14} className="text-slate-400 shrink-0" />
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Printable PDF Lecture Sheets */}
                {filteredPdfs.length > 0 && (
                    <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                                <FileText size={18} className="text-emerald-700" />
                                <h3 className="text-sm font-black text-slate-900">
                                    📥 ডাউনলোড ও প্রিন্টযোগ্য Grammar PDF লেকচার শিট ({filteredPdfs.length}টি PDF)
                                </h3>
                            </div>
                            <span className="text-[11px] font-bold text-slate-500">ক্লিক করলে সরাসরি PDF খুলবে</span>
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {filteredPdfs.map((pdf) => (
                                <a
                                    key={pdf.id}
                                    href={pdf.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-xl border border-slate-200 bg-[#FAF9F6] hover:border-emerald-400 hover:bg-emerald-50/40 p-3 transition flex items-center justify-between gap-2.5"
                                >
                                    <div className="min-w-0">
                                        <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-black mb-1">
                                            {pdf.badge}
                                        </span>
                                        <p className="text-xs font-black text-slate-900 leading-snug">{pdf.titleBn}</p>
                                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{pdf.subtitleBn}</p>
                                    </div>
                                    <Download size={16} className="text-emerald-700 shrink-0" />
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
