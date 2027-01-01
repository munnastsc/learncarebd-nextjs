'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import SmartBackLink from '../../../../components/SmartBackLink';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Grid,
    Lock,
    Maximize2,
    Minimize2,
    Printer,
    Sparkles,
} from 'lucide-react';
import { useSubscription } from '../../../../components/SubscriptionGuard';

interface PrepositionChapter {
    id: number;
    titleBn: string;
    subtitle: string;
    start: number;
    end: number;
}

const PREPOSITION_CHAPTERS: PrepositionChapter[] = [
    { id: 1, titleBn: 'অধ্যায় ১: Preposition সার্কেল ও বাংলা বিভক্তি', subtitle: '01–10 (ফ্রি Preview)', start: 1, end: 10 },
    { id: 2, titleBn: 'অধ্যায় ২: স্থান ও অবস্থান (In, On, At, Over...)', subtitle: '11–28', start: 11, end: 28 },
    { id: 3, titleBn: 'অধ্যায় ৩: গতি ও দিক (Into, Through, Across...)', subtitle: '29–42', start: 29, end: 42 },
    { id: 4, titleBn: 'অধ্যায় ৪: সময়ের সব নিয়ম ও ব্যতিক্রম', subtitle: '43–54', start: 43, end: 54 },
    { id: 5, titleBn: 'অধ্যায় ৫: বাংলা বিভক্তি, মাধ্যম ও কারণ', subtitle: '55–68', start: 55, end: 68 },
    { id: 6, titleBn: 'অধ্যায় ৬: দৈনন্দিন পরিস্থিতি (যানবাহন, প্রযুক্তি, রোগ)', subtitle: '69–80', start: 69, end: 80 },
    { id: 7, titleBn: 'অধ্যায় ৭: Appropriate Preposition ও জাদু নিয়ম', subtitle: '81–92', start: 81, end: 92 },
    { id: 8, titleBn: 'অধ্যায় ৮: Quiz, সাধারণ ভুল ও Mega চিটশিট', subtitle: '93–100', start: 93, end: 100 },
];

const STORAGE_KEY = 'preposition_100_done_v1';

function padSheetNum(n: number): string {
    return String(n).padStart(3, '0');
}

function getChapterForPage(page: number): PrepositionChapter {
    return PREPOSITION_CHAPTERS.find(c => page >= c.start && page <= c.end) || PREPOSITION_CHAPTERS[0];
}

export default function PrepositionSheetsPage() {
    const { isTrial } = useSubscription();
    const [activeSheet, setActiveSheet] = useState<number>(1);
    const [activeChapter, setActiveChapter] = useState<number>(0); // 0 = all chapters
    const [viewMode, setViewMode] = useState<'reader' | 'grid'>('reader');
    const [zoomed, setZoomed] = useState(false);
    const [doneSheets, setDoneSheets] = useState<number[]>([]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    setDoneSheets(parsed.filter((n): n is number => typeof n === 'number'));
                }
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    const toggleDone = (sheetNum: number) => {
        setDoneSheets(prev => {
            const next = prev.includes(sheetNum)
                ? prev.filter(n => n !== sheetNum)
                : [...prev, sheetNum];
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch {
                // ignore storage errors
            }
            return next;
        });
    };

    const isSheetLocked = (sheetNum: number) => isTrial && sheetNum > 10;

    const filteredNumbers = useMemo(() => {
        if (activeChapter === 0) {
            return Array.from({ length: 100 }, (_, i) => i + 1);
        }
        const ch = PREPOSITION_CHAPTERS.find(c => c.id === activeChapter);
        if (!ch) return Array.from({ length: 100 }, (_, i) => i + 1);
        return Array.from({ length: ch.end - ch.start + 1 }, (_, i) => ch.start + i);
    }, [activeChapter]);

    const currentChapter = getChapterForPage(activeSheet);
    const imgSrc = `/preposition-sheets/${padSheetNum(activeSheet)}.webp`;
    const currentLocked = isSheetLocked(activeSheet);
    const currentDone = doneSheets.includes(activeSheet);

    const handleSelectSheet = (num: number) => {
        setActiveSheet(Math.max(1, Math.min(100, num)));
        setViewMode('reader');
    };

    const handlePrint = () => {
        if (currentLocked) return;
        const win = window.open('', '_blank', 'width=900,height=1100');
        if (!win) {
            window.print();
            return;
        }
        win.document.write(`<!doctype html>
<html>
<head>
<title>LearnCare Preposition Visual Sheet #${padSheetNum(activeSheet)}</title>
<style>
  body { margin: 0; padding: 12px; display: flex; justify-content: center; background: #fff; }
  img { width: 100%; max-width: 790px; height: auto; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <img src="${window.location.origin}${imgSrc}" onload="window.print()" />
</body>
</html>`);
        win.document.close();
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16">
            {/* Sticky Header */}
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
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-black text-indigo-700">
                                <Sparkles size={10} /> Visual A4 Series · 100 Sheets
                            </span>
                            <h1 className="text-sm sm:text-lg font-black text-slate-900 truncate">
                                Preposition ১০০-Sheet Visual Masterbook
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <a
                            href="/academy-labs/pdfs/LearnCare_Academy_100_Preposition_Visual_Masterbook.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-[11px] font-black text-indigo-800 hover:bg-indigo-100 transition"
                        >
                            📥 ১০০ পাতা PDF
                        </a>
                        <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-black text-emerald-800">
                            ✅ {doneSheets.length}/100 সম্পন্ন
                        </span>
                        <button
                            type="button"
                            onClick={() => setViewMode(m => (m === 'reader' ? 'grid' : 'reader'))}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-2 text-xs font-black cursor-pointer hover:bg-slate-800"
                        >
                            {viewMode === 'reader' ? <Grid size={14} /> : <BookOpen size={14} />}
                            {viewMode === 'reader' ? 'সব ১০০ পাতা দেখুন' : 'Reader Mode'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-3 sm:px-6 pt-4 space-y-4">
                {/* Chapter Filter Pills */}
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <button
                        type="button"
                        onClick={() => setActiveChapter(0)}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            activeChapter === 0
                                ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        সব অধ্যায় (০১–১০০)
                    </button>
                    {PREPOSITION_CHAPTERS.map(ch => (
                        <button
                            key={ch.id}
                            type="button"
                            onClick={() => {
                                setActiveChapter(ch.id);
                                if (activeSheet < ch.start || activeSheet > ch.end) {
                                    setActiveSheet(ch.start);
                                }
                            }}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                activeChapter === ch.id
                                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            {ch.titleBn}
                        </button>
                    ))}
                </div>

                {viewMode === 'reader' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-4 items-start">
                        {/* Desktop Quick Jump Sidebar / Mobile Page Strip */}
                        <aside className="w-full min-w-0 bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs space-y-2.5 lg:sticky lg:top-20">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-800">
                                    পাতা নির্বাচন ({filteredNumbers.length}টি)
                                </span>
                                <span className="text-[11px] font-bold text-indigo-700">
                                    #{padSheetNum(activeSheet)}
                                </span>
                            </div>
                            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-4 gap-1.5 max-h-44 lg:max-h-[520px] overflow-y-auto pr-1">
                                {filteredNumbers.map(num => {
                                    const locked = isSheetLocked(num);
                                    const done = doneSheets.includes(num);
                                    const selected = activeSheet === num;
                                    return (
                                        <button
                                            key={num}
                                            type="button"
                                            onClick={() => setActiveSheet(num)}
                                            className={`relative rounded-lg py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                                                selected
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                                                    : done
                                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                                        : 'bg-[#FAF9F6] border-slate-200 text-slate-700 hover:border-indigo-300'
                                            }`}
                                        >
                                            {num}
                                            {locked && (
                                                <Lock size={9} className="inline ml-0.5 opacity-70" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </aside>

                        {/* Main A4 Sheet Reader */}
                        <section className="w-full min-w-0 space-y-3">
                            {/* Toolbar */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-2xs">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-extrabold text-indigo-700">{currentChapter.titleBn}</p>
                                    <h2 className="text-sm sm:text-base font-black text-slate-900">
                                        Visual Sheet #{padSheetNum(activeSheet)} / 100
                                    </h2>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={activeSheet <= 1}
                                        onClick={() => setActiveSheet(s => Math.max(1, s - 1))}
                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-xs font-black text-slate-800 disabled:opacity-40 cursor-pointer"
                                    >
                                        <ChevronLeft size={15} /> আগের পাতা
                                    </button>
                                    <button
                                        type="button"
                                        disabled={activeSheet >= 100}
                                        onClick={() => setActiveSheet(s => Math.min(100, s + 1))}
                                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 text-white px-3 py-2 text-xs font-black disabled:opacity-40 cursor-pointer"
                                    >
                                        পরের পাতা <ChevronRight size={15} />
                                    </button>
                                    {!currentLocked && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setZoomed(z => !z)}
                                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                                                title="Zoom পরিবর্তন"
                                            >
                                                {zoomed ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                                                <span className="hidden sm:inline">{zoomed ? 'স্বাভাবিক' : 'Zoom'}</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handlePrint}
                                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                                            >
                                                <Printer size={14} />
                                                <span className="hidden sm:inline">Print / PDF</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => toggleDone(activeSheet)}
                                                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black border cursor-pointer transition ${
                                                    currentDone
                                                        ? 'bg-emerald-600 border-emerald-600 text-white'
                                                        : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                                                }`}
                                            >
                                                <CheckCircle2 size={14} />
                                                {currentDone ? 'পড়া সম্পন্ন' : 'সম্পন্ন চিহ্ন দিন'}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* A4 Sheet Image or Upgrade Gate */}
                            {currentLocked ? (
                                <div className="bg-white rounded-3xl border border-amber-200 p-8 sm:p-12 text-center space-y-4 shadow-sm">
                                    <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                                        <Lock size={28} />
                                    </div>
                                    <div className="max-w-md mx-auto space-y-2">
                                        <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-[11px] font-black text-amber-800">
                                            Pro প্যাক · পাতা ১১–১০০ Unlock করুন
                                        </span>
                                        <h3 className="text-xl font-black text-slate-900">
                                            Visual Sheet #{padSheetNum(activeSheet)} Pro সদস্যদের জন্য
                                        </h3>
                                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                            অধ্যায় ১ (পাতা ০১–১০) সবার জন্য ফ্রি Preview! বাকি ৯০টি A4 Visual Sheet, ১০০ Native Expression ও ১০,০০০+ স্পোকেন Practice পেতে Pro অ্যাক্সেস নিন।
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                        <Link
                                            href="/dashboard/payment"
                                            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 text-xs sm:text-sm font-black shadow-md"
                                        >
                                            <Sparkles size={15} /> সম্পূর্ণ অ্যাক্সেস Unlock করুন
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setActiveSheet(1)}
                                            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#FAF9F6] px-5 py-3 text-xs font-black text-slate-700 cursor-pointer"
                                        >
                                            পাতা ১–১০ ফ্রি পড়ুন
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl border border-slate-200 p-2 sm:p-4 shadow-sm overflow-auto">
                                    <div className={`mx-auto transition-all ${zoomed ? 'min-w-[880px] max-w-none' : 'max-w-3xl'}`}>
                                        <img
                                            src={imgSrc}
                                            alt={`LearnCare Preposition Visual Sheet ${padSheetNum(activeSheet)}`}
                                            className="w-full h-auto rounded-xl border border-slate-100 select-none"
                                        />
                                    </div>
                                </div>
                            )}
                        </section>
                    </div>
                ) : (
                    /* Grid Overview */
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {filteredNumbers.map(num => {
                            const locked = isSheetLocked(num);
                            const done = doneSheets.includes(num);
                            return (
                                <button
                                    key={num}
                                    type="button"
                                    onClick={() => handleSelectSheet(num)}
                                    className="group relative rounded-2xl bg-white border border-slate-200 p-2 text-left hover:border-indigo-400 hover:shadow-md transition cursor-pointer overflow-hidden"
                                >
                                    <div className="relative aspect-[3/4] rounded-xl bg-[#FAF9F6] overflow-hidden border border-slate-100">
                                        <img
                                            src={`/preposition-sheets/${padSheetNum(num)}.webp`}
                                            alt={`Sheet ${num}`}
                                            loading="lazy"
                                            className={`w-full h-full object-cover object-top transition ${locked ? 'blur-[2px] opacity-65' : 'group-hover:scale-[1.02]'}`}
                                        />
                                        {locked && (
                                            <div className="absolute inset-0 bg-slate-900/20 flex items-center justify-center">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black text-slate-800 shadow">
                                                    <Lock size={10} /> Pro
                                                </span>
                                            </div>
                                        )}
                                        {done && (
                                            <span className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-600 text-white shadow">
                                                <CheckCircle2 size={13} />
                                            </span>
                                        )}
                                    </div>
                                    <div className="pt-2 px-1 flex items-center justify-between">
                                        <span className="text-xs font-black text-slate-900">পাতা #{padSheetNum(num)}</span>
                                        {num <= 10 && (
                                            <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">ফ্রি</span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
