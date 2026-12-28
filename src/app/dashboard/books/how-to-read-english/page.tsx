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
    Wand2,
    X,
} from 'lucide-react';
import {
    isWordGridTable,
    parseInteractiveWordChips,
} from '../../../../lib/phonicsGraphemeEngine';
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

const PASTEL_CARD_THEMES = [
    'bg-rose-50/90 border-rose-200 hover:border-rose-400',
    'bg-emerald-50/90 border-emerald-200 hover:border-emerald-400',
    'bg-sky-50/90 border-sky-200 hover:border-sky-400',
    'bg-amber-50/90 border-amber-200 hover:border-amber-400',
    'bg-violet-50/90 border-violet-200 hover:border-violet-400',
    'bg-teal-50/90 border-teal-200 hover:border-teal-400',
];

const CH1_FEATURE_WORDS = [
    { w: 'apple', ipa: '/ˈæp.əl/', bn: 'অ্যাপল · আপেল' },
    { w: 'cat', ipa: '/kæt/', bn: 'খ্যাট · বিড়াল' },
    { w: 'ball', ipa: '/bɔːl/', bn: 'বল · বল' },
    { w: 'ship', ipa: '/ʃɪp/', bn: 'শিপ · জাহাজ' },
    { w: 'rain', ipa: '/reɪn/', bn: 'রেইন · বৃষ্টি' },
    { w: 'tree', ipa: '/triː/', bn: 'ট্রি · গাছ' },
    { w: 'book', ipa: '/bʊk/', bn: 'বুক · বই' },
    { w: 'moon', ipa: '/muːn/', bn: 'মুন · চাঁদ' },
];

function extractSpeakableEnglish(cellText: string): string {
    // Do not turn letter formulas ("c + a + t", "Un + Happy") or standalone single letters into spoken audio
    if (/\s\+\s/.test(cellText) || cellText.includes('=')) return '';

    const clean = cellText
        .replace(/\([^)]*[\u0980-\u09FF][^)]*\)/g, ' ')
        .replace(/[\u0980-\u09FF]+/g, ' ')
        .replace(/\/[^/]{1,18}\//g, ' ')
        .replace(/[•✅❌🔥🗣️📌🎯👉⚡📖🎧=→↔]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const letters = clean.match(/[A-Za-z]+/g);
    if (!letters || letters.join('').length < 2) return '';
    // Skip single short isolated sound codes like "bl", "ch", "sh" in Sound columns unless actual word/sentence
    if (letters.length === 1 && letters[0].length <= 2 && !['go', 'do', 'to', 'in', 'on', 'at', 'it', 'is', 'he', 'we', 'my', 'no', 'up', 'by', 'or', 'us', 'as', 'an', 'of'].includes(letters[0].toLowerCase())) {
        return '';
    }
    if (clean.length > 110) return clean.split(/[.!?,;]/)[0].trim();
    return clean;
}

function ChapterVisualBanner({
    chapterNumber,
    speakingKey,
    onSpeakWord,
}: {
    chapterNumber: number;
    speakingKey: string;
    onSpeakWord: (word: string, keyId: string) => void;
}) {
    if (chapterNumber === 1) {
        return (
            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-rose-50 p-4 sm:p-5 space-y-3">
                <div>
                    <span className="inline-block rounded-full bg-indigo-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                        🎧 Oxford Sound Showcase
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                        মূল শব্দ ও IPA উচ্চারণ শুনে চর্চা করুন (Tap any card to hear Oxford Audio)
                    </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {CH1_FEATURE_WORDS.map((item) => {
                        const k = `ch1-feat-${item.w}`;
                        const active = speakingKey === k;
                        return (
                            <button
                                key={item.w}
                                type="button"
                                onClick={() => onSpeakWord(item.w, k)}
                                className={`rounded-2xl border p-3 text-center cursor-pointer transition ${
                                    active
                                        ? 'bg-indigo-600 border-indigo-700 text-white scale-[1.03] shadow-md'
                                        : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 shadow-2xs'
                                }`}
                            >
                                <div className="flex items-center justify-center gap-1.5 text-base font-black">
                                    <Volume2 size={14} className={active ? 'text-white' : 'text-indigo-600'} />
                                    <span>{item.w}</span>
                                </div>
                                <div className={`text-[11px] font-mono mt-0.5 ${active ? 'text-indigo-100' : 'text-indigo-600'}`}>
                                    {item.ipa}
                                </div>
                                <div className={`text-[11px] font-bold mt-0.5 ${active ? 'text-amber-200' : 'text-slate-600'}`}>
                                    {item.bn}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (chapterNumber === 3) {
        const pairs = [
            { shortW: 'mat', shortBn: 'ম্যাট', longW: 'mate', longBn: 'মেইট' },
            { shortW: 'kit', shortBn: 'খিট', longW: 'kite', longBn: 'খাইট' },
            { shortW: 'hop', shortBn: 'হপ', longW: 'hope', longBn: 'হোপ' },
            { shortW: 'cub', shortBn: 'খাব', longW: 'cube', longBn: 'খিউব' },
        ];
        return (
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-rose-50 p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2">
                    <span className="h-8 w-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                        <Wand2 size={16} />
                    </span>
                    <div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900">
                            🪄 Magic Silent &apos;E&apos; Transformation (Short → Long Vowel)
                        </h3>
                        <p className="text-xs text-slate-600">শেষে নীরব &apos;e&apos; যোগ হলে উচ্চারণ বদলে কীভাবে লম্বা হয় তা Oxford অডিওতে শুনুন:</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {pairs.map((p) => {
                        const sk = `pair-s-${p.shortW}`;
                        const lk = `pair-l-${p.longW}`;
                        return (
                            <div key={p.shortW} className="rounded-2xl bg-white border border-amber-200 p-3 flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => onSpeakWord(p.shortW, sk)}
                                    className={`flex-1 rounded-xl px-3 py-2 text-center cursor-pointer transition ${
                                        speakingKey === sk ? 'bg-indigo-600 text-white' : 'bg-slate-50 hover:bg-amber-100/70'
                                    }`}
                                >
                                    <div className="text-base font-black inline-flex items-center gap-1">
                                        <Volume2 size={13} /> {p.shortW}
                                    </div>
                                    <div className={`text-[11px] font-bold ${speakingKey === sk ? 'text-indigo-100' : 'text-slate-500'}`}>
                                        {p.shortBn} (Short)
                                    </div>
                                </button>
                                <span className="text-xs font-black text-amber-600 shrink-0">+ 🪄e →</span>
                                <button
                                    type="button"
                                    onClick={() => onSpeakWord(p.longW, lk)}
                                    className={`flex-1 rounded-xl border px-3 py-2 text-center cursor-pointer transition ${
                                        speakingKey === lk
                                            ? 'bg-indigo-600 border-indigo-700 text-white'
                                            : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-rose-700'
                                    }`}
                                >
                                    <div className="text-base font-black inline-flex items-center gap-1">
                                        <Volume2 size={13} /> {p.longW}
                                    </div>
                                    <div className={`text-[11px] font-bold ${speakingKey === lk ? 'text-amber-200' : 'text-rose-600'}`}>
                                        {p.longBn} (Long)
                                    </div>
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (chapterNumber === 10 || chapterNumber === 22) {
        return (
            <div className="rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 via-white to-rose-50 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span className="inline-block rounded-full bg-sky-700 text-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                        {chapterNumber === 10 ? '🇬🇧 UK vs 🇺🇸 US Contrast' : '🎯 Top 50 Pronunciation Fix'}
                    </span>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-1">
                        {chapterNumber === 10
                            ? 'উপরের 🇬🇧 UK বা 🇺🇸 US বাটন সুইচ করে প্রতিটি শব্দ Oxford উচ্চারণে শুনে পার্থক্য বুঝুন!'
                            : 'নিচের যেকোনো শব্দের উপর ট্যাপ করলেই সরাসরি Oxford ডিকশনারি উচ্চারণ শুনতে পাবেন।'}
                    </p>
                </div>
            </div>
        );
    }

    return null;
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

    const speakWordOxford = useCallback(
        (rawText: string, keyId: string) => {
            const clean = rawText.trim();
            if (!clean) return;
            setSpeakingKey(keyId);
            playFastAudio({
                text: clean,
                lang: accent,
                rate: slowMode ? 0.72 : 0.96,
                onEnd: () => setSpeakingKey((prev) => (prev === keyId ? '' : prev)),
            });
        },
        [accent, slowMode]
    );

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
                                ২৪টি অধ্যায় · ১২৫ পৃষ্ঠা · Oxford Word Audio (UK / US)
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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
                <main className="flex-1 min-w-0 p-3.5 sm:p-6 md:p-8 max-w-4xl mx-auto w-full space-y-5">
                    {/* Book Showcase Banner Card */}
                    <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-4 shadow-md">
                        <div className="flex items-center gap-3.5 min-w-0">
                            <img
                                src="/images/how-to-read-cover.jpg"
                                alt="How to Read English Cover"
                                className="h-16 sm:h-20 w-auto rounded-xl border border-white/20 shadow-md shrink-0 object-cover"
                            />
                            <div className="min-w-0">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-black text-emerald-300">
                                    🎧 Oxford Audio Interactive Pack
                                </span>
                                <h2 className="text-sm sm:text-lg font-black truncate mt-1">
                                    How to Read English — Digital Edition
                                </h2>
                                <p className="text-[11px] sm:text-xs text-indigo-200 mt-0.5">
                                    যেকোনো ইংরেজি শব্দ বা বাক্যে ট্যাপ করলে সরাসরি Oxford {accent === 'en-GB' ? 'British (UK)' : 'American (US)'} উচ্চারণ শুনতে পাবেন!
                                </p>
                            </div>
                        </div>
                        <div className="hidden sm:block text-right shrink-0">
                            <div className="text-xs text-indigo-200 font-bold">সম্পন্ন অধ্যায়</div>
                            <div className="text-xl font-black text-emerald-300">
                                {completed.length}/{data?.totalChapters || 24}
                            </div>
                        </div>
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
                                    ৪৪ IPA, Silent E, Bossy R, US vs UK, Top 50 Mispronounced Words এবং ২০০ মাস্টার বাক্য Oxford অডিওসহ লাইফটাইম আনলক মাত্র ৳১৪৯ — অথবা ৳৪৫০-এ প্রিন্টেড বই নিলেই ডিজিটাল প্যাক সম্পূর্ণ ফ্রি!
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-2.5">
                                <Link
                                    href="/books/how-to-read-english?mode=digital#checkout"
                                    className="inline-flex items-center gap-1.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white px-5 py-3 text-xs sm:text-sm font-black shadow-md transition"
                                >
                                    <Sparkles size={15} /> শুধু ডিজিটাল প্যাক (৳১৪৯) →
                                </Link>
                                <Link
                                    href="/books/how-to-read-english#checkout"
                                    className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 text-xs font-black transition"
                                >
                                    <BookOpen size={14} /> হার্ডকপি + ফ্রি ডিজিটাল (৳৪৫০)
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
                        <article className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-8 shadow-xs space-y-5">
                            <div className="border-b border-slate-100 pb-4 flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <span className="inline-block rounded-full bg-indigo-50 text-indigo-700 px-3 py-0.5 text-[11px] font-black uppercase">
                                        {activeCh.number === 0
                                            ? 'Preface & Overview'
                                            : `Chapter ${activeCh.number} of ${data?.totalChapters ? data.totalChapters - 1 : 24}`}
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

                            <ChapterVisualBanner
                                chapterNumber={activeCh.number}
                                speakingKey={speakingKey}
                                onSpeakWord={(w, k) => speakWordOxford(w, k)}
                            />

                            <div className="space-y-4">
                                {activeCh.blocks.map((blk, bi) => {
                                    if (blk.type === 'subheading') {
                                        return (
                                            <h3
                                                key={bi}
                                                className="text-base sm:text-lg font-black text-slate-900 pt-3 border-t border-slate-100 first:border-t-0 first:pt-0 flex items-center gap-2"
                                            >
                                                <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />
                                                <span>{blk.text}</span>
                                            </h3>
                                        );
                                    }

                                    if (blk.type === 'table' && blk.rows && blk.rows.length > 0) {
                                        // 1-Column Quote / Dialogue Cards (Ch 6 Quotes & Ch 21 Native Conversations)
                                        if (blk.rows[0].length === 1) {
                                            return (
                                                <div key={bi} className="space-y-2 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/60 via-white to-amber-50/40 p-3.5 sm:p-4">
                                                    {blk.rows.map((row, ri) => {
                                                        const cell = row[0] || '';
                                                        const speakVal = extractSpeakableEnglish(cell);
                                                        const k = `q-${bi}-${ri}`;
                                                        const active = speakingKey === k;
                                                        return (
                                                            <div key={ri} className="flex items-start justify-between gap-3 rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 shadow-2xs">
                                                                <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed whitespace-pre-line">
                                                                    {cell}
                                                                </p>
                                                                {speakVal && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => speakWordOxford(speakVal, k)}
                                                                        className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-black cursor-pointer transition ${
                                                                            active ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                                                        }`}
                                                                    >
                                                                        <Volume2 size={12} /> শুনুন
                                                                    </button>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        }

                                        if (isWordGridTable(blk.rows)) {
                                            const bodyRows = blk.rows[0].join(' ').toLowerCase().includes('word')
                                                ? blk.rows.slice(1)
                                                : blk.rows;
                                            const flatCells = bodyRows.flat().filter((c) => c.trim().length > 0);
                                            return (
                                                <div key={bi} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                                                    {flatCells.map((cell, ci) => {
                                                        const chips = parseInteractiveWordChips(cell);
                                                        const chip = chips[0];
                                                        const theme = PASTEL_CARD_THEMES[ci % PASTEL_CARD_THEMES.length];
                                                        const k = `grid-${bi}-${ci}`;
                                                        if (chip) {
                                                            const isActive = speakingKey === k;
                                                            return (
                                                                <button
                                                                    key={ci}
                                                                    type="button"
                                                                    onClick={() => speakWordOxford(chip.word, k)}
                                                                    className={`rounded-2xl border p-3 text-center cursor-pointer transition flex flex-col items-center justify-between gap-1.5 shadow-2xs ${
                                                                        isActive
                                                                            ? 'bg-indigo-600 border-indigo-700 text-white scale-[1.03] shadow-md'
                                                                            : theme
                                                                    }`}
                                                                >
                                                                    <div className="inline-flex items-center gap-1.5 text-base sm:text-lg font-black tracking-tight">
                                                                        <Volume2 size={14} className={isActive ? 'text-white' : 'text-indigo-600'} />
                                                                        <span>{chip.word}</span>
                                                                    </div>
                                                                    <div className={`text-[11px] font-bold ${isActive ? 'text-indigo-100' : 'text-slate-700'}`}>
                                                                        {chip.banglaPron}
                                                                        {chip.banglaPron && chip.meaningBn ? ' · ' : ''}
                                                                        {chip.meaningBn}
                                                                    </div>
                                                                </button>
                                                            );
                                                        }

                                                        const fallbackSpeak = extractSpeakableEnglish(cell);
                                                        return (
                                                            <button
                                                                key={ci}
                                                                type="button"
                                                                onClick={() => fallbackSpeak && speakWordOxford(fallbackSpeak, k)}
                                                                className={`rounded-2xl border p-3 text-center text-xs font-bold cursor-pointer ${theme}`}
                                                            >
                                                                {cell}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        }

                                        const hasHeader = blk.rows.length > 1;
                                        return (
                                            <div key={bi} className="overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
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
                                                            <tr key={ri} className="hover:bg-indigo-50/30">
                                                                {row.map((cell, ci) => {
                                                                    const wordChips = parseInteractiveWordChips(cell);
                                                                    if (wordChips.length > 0) {
                                                                        return (
                                                                            <td key={ci} className="px-3 py-2.5 align-top">
                                                                                <div className="flex flex-wrap gap-1.5">
                                                                                    {wordChips.map((chip, wci) => {
                                                                                        const ck = `tc-${bi}-${ri}-${ci}-${wci}`;
                                                                                        const active = speakingKey === ck;
                                                                                        return (
                                                                                            <button
                                                                                                key={wci}
                                                                                                type="button"
                                                                                                onClick={() => speakWordOxford(chip.word, ck)}
                                                                                                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-left cursor-pointer transition ${
                                                                                                    active
                                                                                                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm'
                                                                                                        : 'bg-[#FAF9F6] border-slate-200 hover:border-indigo-400 text-slate-800'
                                                                                                }`}
                                                                                            >
                                                                                                <Volume2
                                                                                                    size={13}
                                                                                                    className={`shrink-0 ${active ? 'text-white' : 'text-indigo-600'}`}
                                                                                                />
                                                                                                <span className="font-black">{chip.word}</span>
                                                                                                {(chip.banglaPron || chip.meaningBn) && (
                                                                                                    <span className={`text-[11px] ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                                                                                                        ({[chip.banglaPron, chip.meaningBn].filter(Boolean).join(' - ')})
                                                                                                    </span>
                                                                                                )}
                                                                                            </button>
                                                                                        );
                                                                                    })}
                                                                                </div>
                                                                            </td>
                                                                        );
                                                                    }

                                                                    const speakVal = extractSpeakableEnglish(cell);
                                                                    const k = `t-${bi}-${ri}-${ci}`;
                                                                    return (
                                                                        <td key={ci} className="px-3 py-2.5 align-top text-slate-800">
                                                                            {speakVal ? (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => speakWordOxford(speakVal, k)}
                                                                                    className={`inline-flex items-start gap-1.5 text-left rounded-lg px-2 py-1 -mx-1 cursor-pointer transition ${
                                                                                        speakingKey === k
                                                                                            ? 'bg-indigo-600 text-white'
                                                                                            : 'hover:bg-indigo-100/70'
                                                                                    }`}
                                                                                    title={`Oxford উচ্চারণ শুনুন (${accent})`}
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
                                        <div
                                            key={bi}
                                            className="flex items-start justify-between gap-3 rounded-2xl bg-[#FAF9F6] px-4 py-3 border border-slate-200/70"
                                        >
                                            <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line">
                                                {blk.text}
                                            </p>
                                            {blk.speak && (
                                                <button
                                                    type="button"
                                                    onClick={() => speakWordOxford(blk.speak!, k)}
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
