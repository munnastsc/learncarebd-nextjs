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
    decomposeWordToPhonemes,
    isWordGridTable,
    parseInteractiveWordChips,
    type PhonemeStep,
    type WordChipMeta,
} from '../../../../lib/phonicsGraphemeEngine';
import {
    playInteractiveSpeechOrBlend,
    playSinglePhonemeClip,
    stopAllPhonicsBlendAudio,
} from '../../../../lib/phonicsBlendPlayer';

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

interface BlendingStageState {
    word: string;
    banglaPron?: string;
    meaningBn?: string;
    phonemes: PhonemeStep[];
    activeStep: number; // -1 = whole word glowing
}

const PASTEL_CARD_THEMES = [
    'bg-rose-50/90 border-rose-200 hover:border-rose-400',
    'bg-emerald-50/90 border-emerald-200 hover:border-emerald-400',
    'bg-sky-50/90 border-sky-200 hover:border-sky-400',
    'bg-amber-50/90 border-amber-200 hover:border-amber-400',
    'bg-violet-50/90 border-violet-200 hover:border-violet-400',
    'bg-teal-50/90 border-teal-200 hover:border-teal-400',
];

const SOUNDBOARD_GROUPS = [
    {
        title: 'Short & Vowel Sounds (স্বরধ্বনি)',
        color: 'from-rose-500 to-orange-500',
        items: [
            { key: 'a', label: 'a', ipa: '/æ/', bn: 'অ্যা' },
            { key: 'e', label: 'e', ipa: '/e/', bn: 'এ' },
            { key: 'i', label: 'i', ipa: '/ɪ/', bn: 'ই' },
            { key: 'o', label: 'o', ipa: '/ɒ/', bn: 'অ' },
            { key: 'u', label: 'u', ipa: '/ʌ/', bn: 'আ' },
            { key: 'ai', label: 'ai / ay', ipa: '/eɪ/', bn: 'এই' },
            { key: 'ee', label: 'ee / ea', ipa: '/iː/', bn: 'ঈ' },
            { key: 'ie', label: 'ie / igh', ipa: '/aɪ/', bn: 'আই' },
            { key: 'oa', label: 'oa', ipa: '/əʊ/', bn: 'ওউ' },
            { key: 'ue', label: 'ue / ew', ipa: '/juː/', bn: 'ইউ' },
            { key: 'oo_short', label: 'oo (short)', ipa: '/ʊ/', bn: 'উ' },
            { key: 'oo_long', label: 'oo (long)', ipa: '/uː/', bn: 'ঊ' },
            { key: 'oi', label: 'oi / oy', ipa: '/ɔɪ/', bn: 'অয়' },
            { key: 'ou', label: 'ou / ow', ipa: '/aʊ/', bn: 'আউ' },
        ],
    },
    {
        title: 'Digraphs, R-Vowels & Core Consonants',
        color: 'from-indigo-600 to-teal-600',
        items: [
            { key: 'ar', label: 'ar', ipa: '/ɑː/', bn: 'আ:' },
            { key: 'or', label: 'or', ipa: '/ɔː/', bn: 'অ:' },
            { key: 'er', label: 'er / ir / ur', ipa: '/ɜː/', bn: 'আ:' },
            { key: 'sh', label: 'sh', ipa: '/ʃ/', bn: 'শ' },
            { key: 'ch', label: 'ch', ipa: '/tʃ/', bn: 'চ' },
            { key: 'th_soft', label: 'th (soft)', ipa: '/θ/', bn: 'থ' },
            { key: 'th_hard', label: 'th (hard)', ipa: '/ð/', bn: 'দ' },
            { key: 'ng', label: 'ng', ipa: '/ŋ/', bn: 'ং' },
            { key: 'qu', label: 'qu', ipa: '/kw/', bn: 'কুয়' },
            { key: 's', label: 's', ipa: '/s/', bn: 'স্' },
            { key: 't', label: 't', ipa: '/t/', bn: 'ট্' },
            { key: 'p', label: 'p', ipa: '/p/', bn: 'প্' },
            { key: 'k', label: 'c / k', ipa: '/k/', bn: 'ক্' },
            { key: 'r', label: 'r', ipa: '/r/', bn: 'র্' },
        ],
    },
];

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
    if (clean.length > 90) return clean.split(/[.!?,;]/)[0].trim();
    return clean;
}

function ChapterVisualBanner({
    chapterNumber,
    onBlendWord,
}: {
    chapterNumber: number;
    onBlendWord: (word: string, bangla?: string, meaning?: string) => void;
}) {
    const [activeSoundKey, setActiveSoundKey] = useState<string>('');

    if (chapterNumber === 1) {
        return (
            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-rose-50 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="inline-block rounded-full bg-indigo-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                            🎛️ Interactive Soundboard
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                            ২৬টি বর্ণ → ব্রিটিশ ৪৪ ধ্বনির লাইভ সাউন্ডবোর্ড (ক্লিক করে শুনুন)
                        </h3>
                    </div>
                </div>
                <div className="space-y-3">
                    {SOUNDBOARD_GROUPS.map((grp) => (
                        <div key={grp.title} className="space-y-2">
                            <p className="text-[11px] font-black text-slate-600 uppercase tracking-wider">{grp.title}</p>
                            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                                {grp.items.map((item) => {
                                    const active = activeSoundKey === item.key;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            onClick={() => {
                                                setActiveSoundKey(item.key);
                                                void playSinglePhonemeClip(item.key, 'sounds');
                                                window.setTimeout(() => setActiveSoundKey((p) => (p === item.key ? '' : p)), 900);
                                            }}
                                            className={`rounded-xl border p-2 text-center cursor-pointer transition ${
                                                active
                                                    ? 'bg-indigo-600 border-indigo-700 text-white scale-105 shadow-md'
                                                    : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900 shadow-2xs'
                                            }`}
                                        >
                                            <div className="text-sm sm:text-base font-black">{item.label}</div>
                                            <div className={`text-[10px] font-mono ${active ? 'text-indigo-100' : 'text-indigo-600'}`}>{item.ipa}</div>
                                            <div className={`text-[10px] font-bold ${active ? 'text-amber-200' : 'text-slate-500'}`}>{item.bn}</div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (chapterNumber === 2) {
        const samples = [
            { w: 'cat', bn: 'খ্যাট', mn: 'বিড়াল', parts: ['c', 'a', 't'] },
            { w: 'pin', bn: 'পিন', mn: 'আলপিন', parts: ['p', 'i', 'n'] },
            { w: 'club', bn: 'খ্লাব', mn: 'ক্লাব', parts: ['cl', 'u', 'b'] },
            { w: 'frog', bn: 'ফ্রগ', mn: 'ব্যাঙ', parts: ['fr', 'o', 'g'] },
        ];
        return (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="inline-block rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                            ✨ Phonics Blending Lab
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">
                            সাউন্ড ভেঙে ব্লেন্ডিং ডেমো (কার্ডে ক্লিক করে প্রতিটি ধ্বনি শুনুন)
                        </h3>
                    </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {samples.map((s) => (
                        <button
                            key={s.w}
                            type="button"
                            onClick={() => onBlendWord(s.w, s.bn, s.mn)}
                            className="rounded-2xl bg-white border border-emerald-200 hover:border-emerald-500 p-3 text-center cursor-pointer transition shadow-2xs hover:shadow-md"
                        >
                            <div className="text-lg font-black text-slate-900">{s.w}</div>
                            <div className="flex items-center justify-center gap-1 mt-1">
                                {s.parts.map((pt, idx) => (
                                    <span key={idx} className="rounded-md bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[10px] font-black">
                                        {pt}
                                    </span>
                                ))}
                            </div>
                            <div className="mt-1.5 flex items-center justify-center gap-1 text-slate-400">
                                {s.parts.map((_, idx) => (
                                    <span key={idx} className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                ))}
                            </div>
                            <p className="text-[11px] font-bold text-slate-600 mt-1">{s.bn} · {s.mn}</p>
                        </button>
                    ))}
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
                        <p className="text-xs text-slate-600">শেষে নীরব &apos;e&apos; যোগ হলে আগের Vowel-এর উচ্চারণ বদলে আসল নামে চলে আসে:</p>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {pairs.map((p) => (
                        <div key={p.shortW} className="rounded-2xl bg-white border border-amber-200 p-3 flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => onBlendWord(p.shortW, p.shortBn)}
                                className="flex-1 rounded-xl bg-slate-50 hover:bg-amber-100/70 px-3 py-2 text-center cursor-pointer transition"
                            >
                                <div className="text-base font-black text-slate-800">{p.shortW}</div>
                                <div className="text-[11px] font-bold text-slate-500">{p.shortBn} (Short)</div>
                            </button>
                            <span className="text-xs font-black text-amber-600 shrink-0">+ 🪄e →</span>
                            <button
                                type="button"
                                onClick={() => onBlendWord(p.longW, p.longBn)}
                                className="flex-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-2 text-center cursor-pointer transition"
                            >
                                <div className="text-base font-black text-rose-700">{p.longW}</div>
                                <div className="text-[11px] font-bold text-rose-600">{p.longBn} (Long)</div>
                            </button>
                        </div>
                    ))}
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
                            ? 'উপরের 🇬🇧 UK বা 🇺🇸 US বাটন সুইচ করে প্রতিটি শব্দ দুই অ্যাক্সেন্টেই শুনে পার্থক্য বুঝুন!'
                            : 'নিচের যেকোনো লাল শব্দের উপর ট্যাপ করলেই আপনার নির্বাচিত ব্রিটিশ/আমেরিকান সঠিক উচ্চারণ শোনা যাবে।'}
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
    const [blendMode, setBlendMode] = useState<boolean>(true);
    const [slowMode, setSlowMode] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
    const [completed, setCompleted] = useState<number[]>([]);
    const [speakingKey, setSpeakingKey] = useState<string>('');
    const [blendStage, setBlendStage] = useState<BlendingStageState | null>(null);

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('how_to_read_done_v1') || '[]');
            if (Array.isArray(saved)) setCompleted(saved);
        } catch {}
        return () => stopAllPhonicsBlendAudio();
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

    const triggerBlendOrSpeak = useCallback(
        (rawText: string, keyId: string, chipMeta?: Partial<WordChipMeta>) => {
            const clean = rawText.trim();
            if (!clean) return;
            setSpeakingKey(keyId);

            const isSingleWord = /^[A-Za-z][A-Za-z'-]{1,20}$/.test(clean);
            const phonemes =
                chipMeta?.phonemes && chipMeta.phonemes.length > 0
                    ? chipMeta.phonemes
                    : isSingleWord
                      ? decomposeWordToPhonemes(clean)
                      : [];

            if (isSingleWord && phonemes.length >= 2) {
                setBlendStage({
                    word: clean,
                    banglaPron: chipMeta?.banglaPron,
                    meaningBn: chipMeta?.meaningBn,
                    phonemes,
                    activeStep: blendMode ? 0 : -1,
                });
            } else {
                setBlendStage(null);
            }

            void playInteractiveSpeechOrBlend(clean, {
                blendMode,
                accent,
                slowMode,
                phonemes,
                onStep: (idx) => {
                    setBlendStage((prev) => (prev && prev.word === clean ? { ...prev, activeStep: idx } : prev));
                },
                onWhole: () => {
                    setBlendStage((prev) => (prev && prev.word === clean ? { ...prev, activeStep: -1 } : prev));
                },
                onDone: () => {
                    setSpeakingKey((prev) => (prev === keyId ? '' : prev));
                },
            });
        },
        [accent, blendMode, slowMode]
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
                                How to Read English · Phonics Blending Pack
                            </h1>
                            <p className="text-[10px] sm:text-xs text-slate-500 truncate hidden sm:block">
                                ২৪টি অধ্যায় · Phonics Sound-by-Sound Blending + UK/US Audio
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        {/* Phonics Blending Toggle */}
                        <button
                            type="button"
                            onClick={() => setBlendMode((b) => !b)}
                            className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-black cursor-pointer transition ${
                                blendMode
                                    ? 'bg-emerald-600 border-emerald-700 text-white shadow-2xs'
                                    : 'bg-white border-slate-200 text-slate-700'
                            }`}
                            title="শব্দ ধ্বনি ভেঙে ব্লেন্ডিং করে শোনাবে নাকি সরাসরি বলবে"
                        >
                            {blendMode ? '✨ Blend + Word' : '🔊 Word Only'}
                        </button>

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
                                    ✨ Interactive Digital Pack
                                </span>
                                <h2 className="text-sm sm:text-lg font-black truncate mt-1">
                                    How to Read English — Phonics Blending Edition
                                </h2>
                                <p className="text-[11px] sm:text-xs text-indigo-200 mt-0.5">
                                    যেকোনো ইংরেজি শব্দে ট্যাপ করলে আগে সাউন্ড ভেঙে (যেমন: c·a·t → cat) ও পরে মূল শব্দ শোনাবে!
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

                    {/* Live Animated Blending Stage (appears when playing any word) */}
                    {blendStage && (
                        <div className="sticky top-[62px] z-30 rounded-2xl border-2 border-indigo-400 bg-white/95 backdrop-blur-md p-3 sm:p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg">
                                    Live Blending:
                                </span>
                                {blendStage.phonemes.map((ph, idx) => {
                                    const active = blendStage.activeStep === idx || blendStage.activeStep === -1;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => void playSinglePhonemeClip(ph.soundKey, ph.folder)}
                                            className={`px-2.5 py-1 rounded-xl border text-xs sm:text-sm font-black cursor-pointer transition ${
                                                blendStage.activeStep === idx
                                                    ? 'bg-indigo-600 border-indigo-700 text-white scale-110 shadow-md'
                                                    : active
                                                      ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                                                      : 'bg-slate-50 border-slate-200 text-slate-700'
                                            }`}
                                        >
                                            <span>{ph.grapheme.replace('_e', '·e')}</span>
                                            <span className="ml-1 text-[10px] opacity-75 font-mono">{ph.ipa}</span>
                                        </button>
                                    );
                                })}
                                <span className="font-black text-slate-400">⇒</span>
                                <button
                                    type="button"
                                    onClick={() => triggerBlendOrSpeak(blendStage.word, 'stage-replay', { phonemes: blendStage.phonemes })}
                                    className={`px-3 py-1 rounded-xl text-sm sm:text-base font-black cursor-pointer transition ${
                                        blendStage.activeStep === -1
                                            ? 'bg-emerald-600 text-white scale-105 shadow-md'
                                            : 'bg-slate-900 text-white'
                                    }`}
                                >
                                    🔊 {blendStage.word}
                                </button>
                                {(blendStage.banglaPron || blendStage.meaningBn) && (
                                    <span className="text-xs font-bold text-slate-600">
                                        ({[blendStage.banglaPron, blendStage.meaningBn].filter(Boolean).join(' — ')})
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    stopAllPhonicsBlendAudio();
                                    setBlendStage(null);
                                }}
                                className="rounded-lg p-1 bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
                                aria-label="Close blending bar"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    )}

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
                                    ৪৪ IPA, Silent E, Bossy R, US vs UK, Top 50 Mispronounced Words এবং ২০০ মাস্টার বাক্য অডিও ও Phonics Blending-সহ লাইফটাইম আনলক মাত্র ৳১৪৯ — অথবা ৳৪৫০-এ প্রিন্টেড বই নিলেই ডিজিটাল প্যাক সম্পূর্ণ ফ্রি!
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

                            {/* Visual Graphic & Soundboard Banner for Key Chapters */}
                            <ChapterVisualBanner
                                chapterNumber={activeCh.number}
                                onBlendWord={(w, bn, mn) =>
                                    triggerBlendOrSpeak(w, `banner-${w}`, { banglaPron: bn, meaningBn: mn })
                                }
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
                                        // Check if this table is a multi-column Phonics Word Cards Grid (Ch 2, Ch 4, Ch 5, Ch 17, Ch 18)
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
                                                                    onClick={() => triggerBlendOrSpeak(chip.word, k, chip)}
                                                                    className={`rounded-2xl border p-3 text-center cursor-pointer transition flex flex-col items-center justify-between gap-1 shadow-2xs ${
                                                                        isActive
                                                                            ? 'bg-indigo-600 border-indigo-700 text-white scale-[1.03] shadow-md'
                                                                            : theme
                                                                    }`}
                                                                >
                                                                    <div className="text-base sm:text-lg font-black tracking-tight">
                                                                        {chip.word}
                                                                    </div>
                                                                    {chip.phonemes.length >= 2 && (
                                                                        <div className="flex flex-wrap items-center justify-center gap-1">
                                                                            {chip.phonemes.map((ph, pi) => (
                                                                                <span
                                                                                    key={pi}
                                                                                    className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                                                                                        isActive
                                                                                            ? 'bg-white/20 text-white'
                                                                                            : 'bg-white/90 text-indigo-700 border border-slate-200'
                                                                                    }`}
                                                                                >
                                                                                    {ph.grapheme.replace('_e', 'e')}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                    {chip.phonemes.length >= 2 && (
                                                                        <div className="flex items-center justify-center gap-1 my-0.5">
                                                                            {chip.phonemes.map((_, pi) => (
                                                                                <span
                                                                                    key={pi}
                                                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                                                        isActive ? 'bg-amber-300' : 'bg-slate-700'
                                                                                    }`}
                                                                                />
                                                                            ))}
                                                                        </div>
                                                                    )}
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
                                                                onClick={() => fallbackSpeak && triggerBlendOrSpeak(fallbackSpeak, k)}
                                                                className={`rounded-2xl border p-3 text-center text-xs font-bold cursor-pointer ${theme}`}
                                                            >
                                                                {cell}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        }

                                        // Explanatory rule tables with individual clickable Phonics Word Pills inside example cells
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
                                                                                                onClick={() => triggerBlendOrSpeak(chip.word, ck, chip)}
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
                                                                                                {chip.phonemes.length >= 2 && (
                                                                                                    <span className={`text-[10px] font-mono hidden sm:inline ${active ? 'text-amber-200' : 'text-indigo-600'}`}>
                                                                                                        [{chip.phonemes.map((p) => p.grapheme.replace('_e', 'e')).join('·')}]
                                                                                                    </span>
                                                                                                )}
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
                                                                                    onClick={() => triggerBlendOrSpeak(speakVal, k)}
                                                                                    className={`inline-flex items-start gap-1.5 text-left rounded-lg px-2 py-1 -mx-1 cursor-pointer transition ${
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
                                                    onClick={() => triggerBlendOrSpeak(blk.speak!, k)}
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
