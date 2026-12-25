'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    KeyRound,
    Lock,
    Menu,
    Search,
    Sparkles,
    Volume2,
    X,
} from 'lucide-react';
import { playFastAudio, stopFastAudio } from '../../../../lib/fastAudioPlayer';

interface BookBlock {
    type: 'subheading' | 'paragraph' | 'table';
    text?: string;
    speak?: string;
    rows?: string[][];
}

interface ChapterMeta {
    number: number;
    title: string;
    titleBn: string;
    isFree: boolean;
    blockCount: number;
}

interface LoadedChapter {
    number: number;
    title: string;
    titleBn: string;
    blocks: BookBlock[];
}

interface ApiBookResponse {
    id: string;
    title: string;
    subtitle: string;
    author: string;
    printedPrice: number;
    digitalPrice: number;
    freeChaptersLimit: number;
    totalPages: number;
    totalChapters: number;
    isUnlocked: boolean;
    chaptersMeta: ChapterMeta[];
    activeChapter: LoadedChapter | null;
    lockedChapterNumber: number;
}

function extractSpeakableEnglish(cellText: string): string {
    const clean = cellText
        .replace(/\([^)]*[\u0980-\u09FF][^)]*\)/g, ' ')
        .replace(/[\u0980-\u09FF]+/g, ' ')
        .replace(/\/[^/]{1,18}\//g, ' ')
        .replace(/[•✅❌🔥🗣️📌🎯👉⚡📖🎧=→↔]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const letters = clean.match(/[A-Za-z]+/g);
    if (!letters || letters.join('').length < 2) return '';
    // Keep crisp short phrase or single line
    if (clean.length > 90) return clean.split(/[.!?,;]/)[0].trim();
    return clean;
}

export default function HowToReadDigitalPackPage() {
    const [chapterNum, setChapterNum] = useState<number>(1);
    const [data, setData] = useState<ApiBookResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [accent, setAccent] = useState<'en-GB' | 'en-US'>('en-GB');
    const [slowMode, setSlowMode] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
    const [completed, setCompleted] = useState<number[]>([]);
    const [speakingKey, setSpeakingKey] = useState<string>('');

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('how_to_read_done_v1') || '[]');
            if (Array.isArray(saved)) setCompleted(saved);
        } catch {}
        return () => stopFastAudio();
    }, []);

    const fetchChapter = useCallback(async (num: number) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/how-to-read?chapter=${num}`, { cache: 'no-store' });
            if (res.ok) {
                const json = (await res.json()) as ApiBookResponse;
                setData(json);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchChapter(chapterNum);
    }, [chapterNum, fetchChapter]);

    const speakText = (raw: string, keyId: string) => {
        const clean = raw.trim();
        if (!clean) return;
        setSpeakingKey(keyId);
        const rate = slowMode ? 0.72 : 0.96;

        // Single clean word without spaces can use fast British audio when UK accent is active
        const isSingleWord = /^[A-Za-z'-]{2,24}$/.test(clean) && accent === 'en-GB' && !slowMode;
        if (isSingleWord) {
            playFastAudio({
                text: clean,
                lang: 'en-GB',
                rate,
                onEnd: () => setSpeakingKey((prev) => (prev === keyId ? '' : prev)),
            });
            return;
        }

        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(clean);
            utter.lang = accent;
            utter.rate = rate;
            const voices = window.speechSynthesis.getVoices();
            const match = voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()));
            if (match) utter.voice = match;
            utter.onend = () => setSpeakingKey((prev) => (prev === keyId ? '' : prev));
            utter.onerror = () => setSpeakingKey((prev) => (prev === keyId ? '' : prev));
            window.speechSynthesis.speak(utter);
        }
    };

    const toggleComplete = (num: number) => {
        const next = completed.includes(num) ? completed.filter((x) => x !== num) : [...completed, num];
        setCompleted(next);
        try {
            localStorage.setItem('how_to_read_done_v1', JSON.stringify(next));
        } catch {}
    };

    const filteredChapters = useMemo(() => {
        const list = data?.chaptersMeta || [];
        const q = searchQuery.trim().toLowerCase();
        if (!q) return list;
        return list.filter(
            (c) =>
                c.title.toLowerCase().includes(q) ||
                c.titleBn.toLowerCase().includes(q) ||
                String(c.number).includes(q)
        );
    }, [data?.chaptersMeta, searchQuery]);

    const currentIdx = useMemo(() => {
        return (data?.chaptersMeta || []).findIndex((c) => c.number === chapterNum);
    }, [data?.chaptersMeta, chapterNum]);

    const goPrev = () => {
        if (!data || currentIdx <= 0) return;
        setChapterNum(data.chaptersMeta[currentIdx - 1].number);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const goNext = () => {
        if (!data || currentIdx < 0 || currentIdx >= data.chaptersMeta.length - 1) return;
        setChapterNum(data.chaptersMeta[currentIdx + 1].number);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const activeCh = data?.activeChapter;
    const isLocked = Boolean(data && !data.activeChapter);

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col">
            {/* Sticky Compact Top Chrome */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-5 py-2.5">
                <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden inline-flex items-center gap-1 rounded-xl bg-slate-900 text-white px-2.5 py-1.5 text-xs font-black cursor-pointer"
                        >
                            <Menu size={14} /> সূচিপত্র
                        </button>
                        <Link
                            href="/books/how-to-read-english"
                            className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-slate-200 px-2.5 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 shrink-0"
                        >
                            <ArrowLeft size={14} />
                            <span className="hidden sm:inline">বই পাতা</span>
                        </Link>
                        <div className="min-w-0">
                            <h1 className="text-xs sm:text-sm md:text-base font-black text-slate-900 truncate">
                                How to Read English (Digital Pack)
                            </h1>
                            <p className="text-[10px] sm:text-xs text-slate-500 truncate hidden sm:block">
                                ২৪টি অধ্যায় · ১২৫ পৃষ্ঠা · Tap-to-Listen UK/US Audio
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                        {/* UK / US Switch */}
                        <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-black">
                            <button
                                type="button"
                                onClick={() => setAccent('en-GB')}
                                className={`px-2 sm:px-2.5 py-1 rounded-lg cursor-pointer transition ${
                                    accent === 'en-GB' ? 'bg-slate-900 text-white' : 'text-slate-600'
                                }`}
                            >
                                🇬🇧 UK
                            </button>
                            <button
                                type="button"
                                onClick={() => setAccent('en-US')}
                                className={`px-2 sm:px-2.5 py-1 rounded-lg cursor-pointer transition ${
                                    accent === 'en-US' ? 'bg-indigo-700 text-white' : 'text-slate-600'
                                }`}
                            >
                                🇺🇸 US
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSlowMode((s) => !s)}
                            className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-black cursor-pointer transition ${
                                slowMode
                                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                                    : 'bg-white border-slate-200 text-slate-700'
                            }`}
                        >
                            {slowMode ? '🐢 Slow' : '⚡ Normal'}
                        </button>

                        {!data?.isUnlocked && (
                            <Link
                                href="/dashboard/payment?plan=how_to_read"
                                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 text-white px-2.5 sm:px-3 py-1.5 text-[11px] font-black shadow-xs"
                            >
                                <Sparkles size={12} /> Unlock ৳149
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl w-full flex-1 flex relative">
                {/* Mobile Backdrop */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-slate-950/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside
                    className={`fixed inset-y-0 left-0 z-50 w-80 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:sticky lg:top-[57px] lg:h-[calc(100dvh-57px)] lg:translate-x-0 ${
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    <div className="p-3.5 border-b border-slate-100 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider text-indigo-700">
                                সূচিপত্র ({completed.length}/{data?.totalChapters || 24} সম্পন্ন)
                            </span>
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(false)}
                                className="lg:hidden rounded-lg p-1 bg-slate-100 text-slate-600"
                            >
                                <X size={15} />
                            </button>
                        </div>
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="অধ্যায় খুঁজুন (যেমন: Silent, IPA)..."
                                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] pl-8 pr-3 py-1.5 text-xs outline-none focus:border-indigo-400"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
                        {filteredChapters.map((ch) => {
                            const active = ch.number === chapterNum;
                            const unlocked = Boolean(data?.isUnlocked || ch.isFree);
                            const isDone = completed.includes(ch.number);
                            return (
                                <button
                                    key={ch.number}
                                    type="button"
                                    onClick={() => {
                                        setChapterNum(ch.number);
                                        setSidebarOpen(false);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className={`w-full text-left rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2 cursor-pointer transition ${
                                        active
                                            ? 'bg-slate-900 text-white font-black'
                                            : 'hover:bg-slate-100 text-slate-700 font-bold'
                                    }`}
                                >
                                    <span className="truncate">
                                        <span className="opacity-70 mr-1.5">
                                            {ch.number === 0 ? 'Intro' : `Ch ${ch.number}`}
                                        </span>
                                        {ch.title}
                                    </span>
                                    <span className="shrink-0 flex items-center gap-1">
                                        {isDone && <CheckCircle2 size={13} className="text-emerald-400" />}
                                        {!unlocked ? (
                                            <Lock size={12} className="text-amber-500" />
                                        ) : ch.isFree && !data?.isUnlocked ? (
                                            <span
                                                className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                                                    active ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'
                                                }`}
                                            >
                                                ফ্রি
                                            </span>
                                        ) : null}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6">
                    {/* Hint strip */}
                    <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-emerald-50 border border-indigo-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
                        <span>🔊 যেকোনো ইংরেজি শব্দ বা টেবিলের সেলে ট্যাপ করলেই {accent === 'en-GB' ? 'ব্রিটিশ (UK)' : 'আমেরিকান (US)'} উচ্চারণ শুনতে পাবেন!</span>
                        {!data?.isUnlocked && (
                            <span className="text-[11px] font-black text-indigo-700">
                                Intro + Ch 1–2 সম্পূর্ণ ফ্রি!
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center text-sm font-bold text-slate-500">
                            অধ্যায় লোড হচ্ছে...
                        </div>
                    ) : isLocked ? (
                        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 text-center space-y-5 shadow-xs">
                            <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                                <Lock size={26} />
                            </div>
                            <div className="max-w-lg mx-auto space-y-2">
                                <span className="inline-block rounded-full bg-rose-50 border border-rose-200 px-3 py-0.5 text-xs font-black text-rose-700">
                                    ফ্রি প্রিভিউ শেষ (Chapter 1–2 ফ্রি)
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                    Chapter {data?.lockedChapterNumber} সহ সম্পূর্ণ ২৪টি অধ্যায় পড়তে আনলক করুন
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                    ৪৪ IPA, Silent E, Bossy R, US vs UK, Top 50 Mispronounced Words এবং ২০০ মাস্টার বাক্য অডিওসহ লাইফটাইম আনলক মাত্র ৳১৪৯ — অথবা ৳৪৫০-এ প্রিন্টেড বই নিলেই ডিজিটাল প্যাক সম্পূর্ণ ফ্রি!
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-2.5">
                                <Link
                                    href="/dashboard/payment?plan=how_to_read"
                                    className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-3 text-xs sm:text-sm font-black shadow-md"
                                >
                                    <Sparkles size={15} /> ৳১৪৯-এ ডিজিটাল প্যাক আনলক →
                                </Link>
                                <Link
                                    href="/books/how-to-read-english"
                                    className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-xs font-black hover:bg-rose-100"
                                >
                                    <BookOpen size={14} /> ৳৪৫০ প্রিন্টেড বই কিনলে ফ্রি!
                                </Link>
                                <Link
                                    href="/dashboard/account"
                                    className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-100 text-slate-800 px-4 py-3 text-xs font-black hover:bg-slate-200"
                                >
                                    <KeyRound size={14} /> বইয়ের কোড রিডিম করুন
                                </Link>
                            </div>
                        </div>
                    ) : activeCh ? (
                        <article className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5">
                            <div className="border-b border-slate-100 pb-4 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <span className="inline-block rounded-full bg-indigo-50 text-indigo-700 px-3 py-0.5 text-[11px] font-black uppercase">
                                        {activeCh.number === 0 ? 'Preface & Overview' : `Chapter ${activeCh.number} of ${data?.totalChapters ? data.totalChapters - 1 : 24}`}
                                    </span>
                                    <h2 className="text-xl sm:text-3xl font-black text-slate-900 mt-1.5 leading-snug">
                                        {activeCh.title}
                                    </h2>
                                    {activeCh.titleBn && (
                                        <p className="text-sm font-bold text-indigo-700 mt-1">{activeCh.titleBn}</p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => toggleComplete(activeCh.number)}
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black cursor-pointer transition ${
                                        completed.includes(activeCh.number)
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                >
                                    <CheckCircle2 size={14} />
                                    {completed.includes(activeCh.number) ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন চিহ্নিত করুন'}
                                </button>
                            </div>

                            <div className="space-y-4">
                                {activeCh.blocks.map((blk, bi) => {
                                    if (blk.type === 'subheading') {
                                        return (
                                            <h3
                                                key={bi}
                                                className="text-base sm:text-lg font-black text-slate-900 pt-3 border-t border-slate-100 first:border-t-0 first:pt-0"
                                            >
                                                {blk.text}
                                            </h3>
                                        );
                                    }

                                    if (blk.type === 'table' && blk.rows && blk.rows.length > 0) {
                                        const hasHeader = blk.rows.length > 1;
                                        return (
                                            <div key={bi} className="overflow-x-auto rounded-2xl border border-slate-200">
                                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                                    {hasHeader && (
                                                        <thead className="bg-slate-900 text-white">
                                                            <tr>
                                                                {blk.rows[0].map((cell, ci) => (
                                                                    <th key={ci} className="px-3 py-2.5 font-black whitespace-nowrap">
                                                                        {cell}
                                                                    </th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                    )}
                                                    <tbody className="divide-y divide-slate-100">
                                                        {(hasHeader ? blk.rows.slice(1) : blk.rows).map((row, ri) => (
                                                            <tr key={ri} className="hover:bg-indigo-50/40">
                                                                {row.map((cell, ci) => {
                                                                    const speakVal = extractSpeakableEnglish(cell);
                                                                    const k = `t-${bi}-${ri}-${ci}`;
                                                                    return (
                                                                        <td key={ci} className="px-3 py-2.5 align-top text-slate-800">
                                                                            {speakVal ? (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => speakText(speakVal, k)}
                                                                                    className={`inline-flex items-start gap-1.5 text-left rounded-lg px-1.5 py-0.5 -mx-1.5 cursor-pointer transition ${
                                                                                        speakingKey === k
                                                                                            ? 'bg-indigo-600 text-white'
                                                                                            : 'hover:bg-indigo-100/70'
                                                                                    }`}
                                                                                    title={`উচ্চারণ শুনুন (${accent})`}
                                                                                >
                                                                                    <Volume2
                                                                                        size={14}
                                                                                        className={`mt-0.5 shrink-0 ${
                                                                                            speakingKey === k ? 'text-white' : 'text-indigo-600'
                                                                                        }`}
                                                                                    />
                                                                                    <span className="font-semibold">{cell}</span>
                                                                                </button>
                                                                            ) : (
                                                                                <span>{cell}</span>
                                                                            )}
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        );
                                    }

                                    const k = `p-${bi}`;
                                    return (
                                        <div key={bi} className="flex items-start justify-between gap-3 rounded-xl bg-[#FAF9F6] px-3.5 py-2.5 border border-slate-100">
                                            <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line">
                                                {blk.text}
                                            </p>
                                            {blk.speak && (
                                                <button
                                                    type="button"
                                                    onClick={() => speakText(blk.speak!, k)}
                                                    className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-black cursor-pointer transition ${
                                                        speakingKey === k
                                                            ? 'bg-indigo-600 text-white'
                                                            : 'bg-white border border-slate-200 text-indigo-700 hover:bg-indigo-50'
                                                    }`}
                                                >
                                                    <Volume2 size={13} /> শুনুন
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </article>
                    ) : null}

                    {/* Bottom Chapter Pagination */}
                    <div className="flex items-center justify-between gap-2 pb-10">
                        <button
                            type="button"
                            disabled={currentIdx <= 0}
                            onClick={goPrev}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                            <ChevronLeft size={16} /> আগের অধ্যায়
                        </button>
                        <span className="text-xs font-black text-slate-500">
                            {chapterNum === 0 ? 'Intro' : `Chapter ${chapterNum}`}
                        </span>
                        <button
                            type="button"
                            disabled={!data || currentIdx >= data.chaptersMeta.length - 1}
                            onClick={goNext}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black disabled:opacity-40 cursor-pointer"
                        >
                            পরের অধ্যায় <ChevronRight size={16} />
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
}
