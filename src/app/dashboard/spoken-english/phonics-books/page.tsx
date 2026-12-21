'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    BookOpen,
    ChevronLeft,
    ChevronRight,
    Lock,
    Printer,
    Sparkles,
    Volume2,
    CheckCircle2,
} from 'lucide-react';
import {
    PHONICS_BOOKS,
    PHONICS_FREE_PAGES_LIMIT,
    PHONICS_OFFER_PRICE,
    PHONICS_REGULAR_PRICE,
    type PhonicsBookId,
} from '../../../../lib/phonicsBooksMeta';

interface LoadedPage {
    pageNumber: number;
    title: string;
    className: string;
    html: string;
}

interface PageTitleMeta {
    pageNumber: number;
    title: string;
    isFree: boolean;
}

interface ApiBookPayload {
    id: PhonicsBookId;
    label: string;
    totalPages: number;
    freePagesLimit: number;
    isUnlocked: boolean;
    pageTitles: PageTitleMeta[];
    pages: LoadedPage[];
}

function buildPageSrcDoc(page: LoadedPage): string {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="/phonics-assets/phonics-book.css" />
  <style>
    html, body {
      background: #faf9f6 !important;
      padding: 12px 6px 24px !important;
      margin: 0 !important;
      min-height: auto !important;
    }
    .page {
      margin: 0 auto !important;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08) !important;
      max-width: 100% !important;
    }
    @media print {
      body { padding: 0 !important; background: #fff !important; }
      .page { box-shadow: none !important; margin: 0 !important; }
    }
  </style>
</head>
<body>
  <section class="${page.className}">${page.html}</section>
  <script src="/phonics-assets/phonics-audio.js"></script>
  <script src="/phonics-assets/phonics-quiz.js"></script>
</body>
</html>`;
}

export default function PhonicsBooksPage() {
    const [selectedBookId, setSelectedBookId] = useState<PhonicsBookId>('level1');
    const [bookData, setBookData] = useState<ApiBookPayload | null>(null);
    const [loading, setLoading] = useState(true);
    const [activePageNum, setActivePageNum] = useState(1);
    const iframeRef = useRef<HTMLIFrameElement | null>(null);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setActivePageNum(1);
        fetch(`/api/phonics-books/${selectedBookId}`)
            .then(r => (r.ok ? r.json() : null))
            .then((data: ApiBookPayload | null) => {
                if (!cancelled && data) setBookData(data);
            })
            .catch(() => { /* ignore */ })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [selectedBookId]);

    const selectedMeta = useMemo(
        () => PHONICS_BOOKS.find(b => b.id === selectedBookId) || PHONICS_BOOKS[0],
        [selectedBookId]
    );

    const activeLoadedPage = useMemo(() => {
        if (!bookData) return null;
        return bookData.pages.find(p => p.pageNumber === activePageNum) || null;
    }, [bookData, activePageNum]);

    const isCurrentLocked = Boolean(
        bookData && !bookData.isUnlocked && activePageNum > PHONICS_FREE_PAGES_LIMIT
    );

    const totalPages = bookData?.totalPages || selectedMeta.totalPages;

    const handlePrintCurrent = () => {
        if (isCurrentLocked || !iframeRef.current?.contentWindow) return;
        iframeRef.current.contentWindow.focus();
        iframeRef.current.contentWindow.print();
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-20">
            {/* Sticky Header */}
            <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3">
                <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/courses/reading-pronunciation"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 shrink-0"
                        >
                            <ArrowLeft size={15} /> Phonics Course
                        </Link>
                        <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-black text-rose-700">
                                <Volume2 size={12} /> ৪-বই Interactive Phonics Series · প্রতিটি বইয়ের প্রথম {PHONICS_FREE_PAGES_LIMIT} পাতা ফ্রি!
                            </span>
                            <h1 className="text-base sm:text-xl font-black text-slate-900 truncate">
                                LearnCare Illustrated Phonics Books (Audio + Live Blending)
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {bookData?.isUnlocked ? (
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-black text-emerald-800">
                                <CheckCircle2 size={14} /> সব ৪টি বই (২৭০ পাতা) Unlocked
                            </span>
                        ) : (
                            <Link
                                href="/dashboard/payment?plan=phonics"
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white px-4 py-2 text-xs font-black shadow-md hover:brightness-105 transition"
                            >
                                <Sparkles size={14} /> সব Unlock (৳{PHONICS_OFFER_PRICE} One-Time) ↗
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 space-y-5">
                {/* One-Time Lifetime Offer Banner (for unpaid visitors) */}
                {!bookData?.isUnlocked && (
                    <section className="rounded-3xl bg-gradient-to-r from-slate-950 via-rose-950 to-amber-950 text-white p-5 sm:p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <span className="inline-block rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-0.5 text-xs font-black text-amber-200">
                                🔥 ৮০% ছাড় · One-Time Payment Offer (মাসিক ফি নেই!)
                            </span>
                            <h2 className="text-lg sm:text-2xl font-black leading-snug">
                                প্রতিটি বইয়ের ১–১০ পাতা ফ্রি পড়ে দেখুন! সম্পূর্ণ ৪টি বই (২৭০ পাতা + ১,৩৫০+ Audio) Unlock করুন একবার পেমেন্টেই
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-300">
                                নিয়মিত মূল্য <span className="line-through text-slate-400 font-bold">৳{PHONICS_REGULAR_PRICE}</span> → আজকের অফারে মাত্র{' '}
                                <strong className="text-amber-300 text-base">৳{PHONICS_OFFER_PRICE} টাকা (One-Time / আজীবন Access)</strong>।
                            </p>
                        </div>
                        <Link
                            href="/dashboard/payment?plan=phonics"
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-105 text-slate-950 px-6 py-3.5 text-sm font-black shadow-lg shrink-0 transition"
                        >
                            🔓 ৳{PHONICS_OFFER_PRICE}-এ ৪টি বই আনলক করুন →
                        </Link>
                    </section>
                )}

                {/* 4 Book Shelf Selector */}
                <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {PHONICS_BOOKS.map(book => {
                        const active = selectedBookId === book.id;
                        return (
                            <button
                                key={book.id}
                                type="button"
                                onClick={() => setSelectedBookId(book.id)}
                                className={`text-left rounded-3xl border-2 p-4 transition cursor-pointer flex flex-col justify-between gap-3 ${
                                    active
                                        ? 'border-slate-900 bg-white shadow-lg -translate-y-0.5'
                                        : 'border-slate-200 bg-white hover:border-indigo-300'
                                }`}
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className={`px-2.5 py-0.5 rounded-full bg-gradient-to-r ${book.accentGradient} text-white text-xs font-black`}>
                                            {book.badge}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black">
                                            ১–১০ ফ্রি
                                        </span>
                                    </div>
                                    <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                                        {book.titleBn}
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed">{book.subtitleBn}</p>
                                </div>
                                <div className="flex items-center justify-between text-xs font-black pt-2 border-t border-slate-100">
                                    <span className="text-slate-500">📖 মোট {book.totalPages} পৃষ্ঠা</span>
                                    <span className={active ? 'text-indigo-700' : 'text-slate-400'}>
                                        {active ? 'পড়ছেন ✓' : 'পড়ুন →'}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </section>

                {/* Main Book Reader */}
                <section className="grid lg:grid-cols-[270px_1fr] gap-4 items-start">
                    {/* Left Page Index Sidebar */}
                    <aside className="bg-white rounded-3xl border border-slate-200 p-3.5 shadow-2xs space-y-2.5 lg:sticky lg:top-20">
                        <div className="flex items-center justify-between px-1 pb-1.5 border-b border-slate-100">
                            <span className="text-xs font-black text-slate-900">
                                {selectedMeta.levelLabel} · {totalPages} পৃষ্ঠা
                            </span>
                            <span className="text-xs font-bold text-emerald-700">
                                {bookData?.isUnlocked ? 'সব খোলা ✓' : `১–${PHONICS_FREE_PAGES_LIMIT} ফ্রি`}
                            </span>
                        </div>

                        <div className="space-y-1 max-h-56 lg:max-h-[560px] overflow-y-auto pr-1">
                            {(bookData?.pageTitles || Array.from({ length: totalPages }, (_, i) => ({
                                pageNumber: i + 1,
                                title: `Page ${i + 1}`,
                                isFree: i + 1 <= PHONICS_FREE_PAGES_LIMIT,
                            }))).map(pt => {
                                const locked = !bookData?.isUnlocked && pt.pageNumber > PHONICS_FREE_PAGES_LIMIT;
                                const selected = activePageNum === pt.pageNumber;
                                return (
                                    <button
                                        key={pt.pageNumber}
                                        type="button"
                                        onClick={() => setActivePageNum(pt.pageNumber)}
                                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-between gap-2 cursor-pointer transition ${
                                            selected
                                                ? 'bg-slate-900 border-slate-900 text-white'
                                                : locked
                                                    ? 'bg-slate-50 border-slate-200 text-slate-500 hover:border-amber-300'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-800 hover:border-indigo-300'
                                        }`}
                                    >
                                        <span className="truncate">
                                            <strong className="mr-1.5">P{pt.pageNumber}.</strong>
                                            {pt.title}
                                        </span>
                                        {locked ? (
                                            <Lock size={12} className="shrink-0 text-amber-600" />
                                        ) : pt.pageNumber <= PHONICS_FREE_PAGES_LIMIT ? (
                                            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded shrink-0 ${selected ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'}`}>
                                                ফ্রি
                                            </span>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    </aside>

                    {/* Right Active Page Canvas */}
                    <div className="space-y-3">
                        {/* Reader Toolbar */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-2.5 shadow-2xs">
                            <div className="min-w-0">
                                <span className="text-xs font-black text-indigo-700 block">{selectedMeta.title}</span>
                                <h3 className="text-sm sm:text-base font-black text-slate-900 truncate">
                                    পৃষ্ঠা {activePageNum} / {totalPages}
                                    {activeLoadedPage?.title ? ` — ${activeLoadedPage.title}` : ''}
                                </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    disabled={activePageNum <= 1}
                                    onClick={() => setActivePageNum(p => Math.max(1, p - 1))}
                                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#FAF9F6] px-3 py-2 text-xs font-black text-slate-800 disabled:opacity-40 cursor-pointer"
                                >
                                    <ChevronLeft size={15} /> আগের পাতা
                                </button>
                                <button
                                    type="button"
                                    disabled={activePageNum >= totalPages}
                                    onClick={() => setActivePageNum(p => Math.min(totalPages, p + 1))}
                                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 text-white px-3 py-2 text-xs font-black disabled:opacity-40 cursor-pointer"
                                >
                                    পরের পাতা <ChevronRight size={15} />
                                </button>
                                {!isCurrentLocked && activeLoadedPage && (
                                    <button
                                        type="button"
                                        onClick={handlePrintCurrent}
                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-black text-slate-700 cursor-pointer"
                                    >
                                        <Printer size={14} /> Print
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Interactive Book Page or 10-Page Gate */}
                        {loading ? (
                            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm font-bold text-slate-500">
                                ⏳ বইয়ের পাতা ও Audio লোড হচ্ছে...
                            </div>
                        ) : isCurrentLocked ? (
                            <div className="bg-white rounded-3xl border-2 border-amber-300 p-7 sm:p-12 text-center space-y-5 shadow-md">
                                <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                                    <Lock size={30} />
                                </div>
                                <div className="max-w-lg mx-auto space-y-2">
                                    <span className="inline-block rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-black text-rose-800">
                                        ফ্রি প্রিভিউ শেষ (১–{PHONICS_FREE_PAGES_LIMIT} পাতা ফ্রি)
                                    </span>
                                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                                        পৃষ্ঠা {activePageNum} থেকে সম্পূর্ণ বই পড়তে Unlock করুন
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                        প্রতিটি বইয়ের প্রথম ১০ পাতা সম্পূর্ণ ফ্রি! এই {selectedMeta.title}-সহ সব ৪টি বই (মোট ২৭০ পৃষ্ঠা + ১,৩৫০+ Audio ও Interactive Blending) একবার পেমেন্টেই আজীবন Unlock করুন।
                                    </p>
                                    <div className="inline-flex items-center gap-3 rounded-2xl bg-[#FAF9F6] border border-slate-200 px-5 py-3 mt-2">
                                        <span className="text-base font-bold text-slate-400 line-through">৳{PHONICS_REGULAR_PRICE}</span>
                                        <span className="text-2xl font-black text-rose-600">৳{PHONICS_OFFER_PRICE} মাত্র</span>
                                        <span className="rounded-lg bg-emerald-100 text-emerald-800 px-2 py-0.5 text-xs font-black">
                                            One-Time (আজীবন)
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-center gap-3">
                                    <Link
                                        href="/dashboard/payment?plan=phonics"
                                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-500 text-white px-6 py-3.5 text-sm font-black shadow-lg hover:brightness-105 transition"
                                    >
                                        <Sparkles size={16} /> ৳{PHONICS_OFFER_PRICE} দিয়ে ৪টি বই Unlock করুন →
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setActivePageNum(1)}
                                        className="rounded-2xl border border-slate-200 bg-[#FAF9F6] px-5 py-3.5 text-xs sm:text-sm font-black text-slate-700 cursor-pointer"
                                    >
                                        ফ্রি ১–১০ পাতায় ফিরুন
                                    </button>
                                </div>
                            </div>
                        ) : activeLoadedPage ? (
                            <div className="bg-white rounded-3xl border border-slate-200 p-2 sm:p-3 shadow-sm overflow-hidden">
                                <div className="mb-2 px-3 py-2 rounded-xl bg-teal-50 border border-teal-200 text-xs font-bold text-teal-900 flex flex-wrap items-center justify-between gap-2">
                                    <span>🎧 যেকোনো শব্দ, অক্ষর বা কার্ডে Click করলেই ব্রিটিশ উচ্চারণ ও Blending শোনা যাবে!</span>
                                    <span className="text-teal-700">Page {activePageNum}</span>
                                </div>
                                <iframe
                                    ref={iframeRef}
                                    key={`${selectedBookId}-${activePageNum}`}
                                    title={`${selectedMeta.title} Page ${activePageNum}`}
                                    srcDoc={buildPageSrcDoc(activeLoadedPage)}
                                    className="w-full min-h-[820px] sm:min-h-[1040px] rounded-2xl border border-slate-100 bg-[#FAF9F6]"
                                />
                            </div>
                        ) : null}
                    </div>
                </section>
            </main>
        </div>
    );
}
