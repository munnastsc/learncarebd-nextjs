'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import SmartBackLink from '../../../../components/SmartBackLink';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    List,
    Lock,
    Printer,
    Sparkles,
    Volume2,
    X,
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
    pageTitles?: PageTitleMeta[];
    pages: LoadedPage[];
}

interface BookClientCache {
    totalPages: number;
    isUnlocked: boolean;
    pageTitles: PageTitleMeta[];
    pagesByNum: Map<number, LoadedPage>;
}

function buildPageSrcDoc(page: LoadedPage, bookId: PhonicsBookId, fitFullPage: boolean): string {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="/phonics-assets/phonics-book.css" />
  <style>
    html, body {
      background: #FAF9F6 !important;
      padding: 4px 2px 12px !important;
      margin: 0 !important;
      min-height: auto !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: hidden !important;
    }
    .page {
      margin: 0 auto !important;
      box-shadow: 0 8px 26px rgba(15, 23, 42, 0.08) !important;
    }
    body.fit-scale-mode {
      padding: 4px 0 8px !important;
    }
    body.fit-scale-mode #scaleRoot {
      width: 800px !important;
      transform-origin: top left;
    }
    body.fit-scale-mode .page {
      width: 800px !important;
      max-width: 800px !important;
      min-width: 800px !important;
      height: auto !important;
      padding: 9mm 11.5mm 8.5mm !important;
    }
    body.fit-scale-mode .page img[alt="LearnCare Academy"] {
      height: 15mm !important;
      width: auto !important;
    }
    @media print {
      body { padding: 0 !important; background: #fff !important; }
      #scaleRoot { width: auto !important; transform: none !important; }
      .page { box-shadow: none !important; margin: 0 !important; width: 210mm !important; min-width: 0 !important; }
    }
  </style>
</head>
<body class="${fitFullPage ? 'fit-scale-mode' : ''}">
  <div id="scaleRoot">
    <section class="${page.className}">${page.html}</section>
  </div>
  <script src="/phonics-assets/phonics-audio.js"></script>
  <script src="/phonics-assets/phonics-quiz.js"></script>
  <script>
    (function () {
      var bookId = ${JSON.stringify(bookId)};
      var pageNum = ${page.pageNumber};
      var fitFullPage = ${fitFullPage ? 'true' : 'false'};

      function reportHeight() {
        var root = document.getElementById('scaleRoot');
        var pageEl = document.querySelector('.page');
        var scale = 1;
        if (fitFullPage && root && pageEl && window.innerWidth < 800) {
          scale = Math.max(0.32, (window.innerWidth - 6) / 800);
          root.style.transform = 'scale(' + scale + ')';
        }
        var rawH = pageEl ? Math.max(pageEl.getBoundingClientRect().height, pageEl.scrollHeight) : 0;
        var h = fitFullPage && scale < 1
          ? (pageEl ? (pageEl.scrollHeight * scale + 24) : 520)
          : Math.max(rawH, document.body ? document.body.scrollHeight : 760) + 28;
        if (h > 100 && window.parent) {
          window.parent.postMessage({ type: 'phonics-frame-height', bookId: bookId, page: pageNum, height: Math.ceil(h) }, '*');
        }
      }
      window.addEventListener('load', function () {
        reportHeight();
        setTimeout(reportHeight, 120);
        setTimeout(reportHeight, 450);
      });
      window.addEventListener('resize', reportHeight);
      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(reportHeight);
        var pEl = document.querySelector('.page');
        if (pEl) ro.observe(pEl);
        ro.observe(document.body);
      }
      if (document.readyState !== 'loading') reportHeight();
    })();
  </script>
</body>
</html>`;
}

function adaptIframeDocumentLayout(
    doc: Document,
    win: Window,
    fitFullPage: boolean
): number {
    const root = doc.getElementById('scaleRoot') as HTMLElement | null;
    const pageEl = doc.querySelector('.page') as HTMLElement | null;
    const viewportW = win.innerWidth || doc.documentElement.clientWidth || 800;

    if (fitFullPage && root && pageEl && viewportW < 800) {
        const s = Math.max(0.32, (viewportW - 6) / 800);
        root.style.transform = `scale(${s})`;
        const scaledH = pageEl.scrollHeight * s + 24;
        return Math.max(420, Math.ceil(scaledH));
    }
    if (root) root.style.transform = '';

    const isPhone = !fitFullPage && viewportW <= 720;
    const nodes = doc.querySelectorAll<HTMLElement>('.page [style]');

    for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];

        if (!el.dataset.origGrid && el.style.gridTemplateColumns) {
            el.dataset.origGrid = el.style.gridTemplateColumns;
        }
        if (!el.dataset.origGridCol && el.style.gridColumn) {
            el.dataset.origGridCol = el.style.gridColumn;
        }
        if (!el.dataset.origFlexDir && el.style.flexDirection) {
            el.dataset.origFlexDir = el.style.flexDirection;
        }
        if (!el.dataset.origAlign && el.style.alignItems) {
            el.dataset.origAlign = el.style.alignItems;
        }
        if (!el.dataset.origWidth && el.style.width) {
            el.dataset.origWidth = el.style.width;
        }
        if (!el.dataset.origFontSize && el.style.fontSize) {
            el.dataset.origFontSize = el.style.fontSize;
        }

        if (el.dataset.origGrid) {
            if (isPhone) {
                const g = el.dataset.origGrid;
                const isCompactVocabGrid =
                    /repeat\(\s*3/.test(g) && Boolean(el.querySelector('.panel-card[data-speak]'));
                if (/repeat\(\s*6/.test(g) && !/\b\d+mm\b/.test(g)) {
                    // Clean 3-column grid for dense A-Z alphabet tiles on phone
                    el.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
                } else if (
                    /repeat\(\s*[456]/.test(g) ||
                    /\b1fr\s+1fr\s+1fr\s+1fr/.test(g) ||
                    isCompactVocabGrid
                ) {
                    el.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
                } else {
                    el.style.gridTemplateColumns = 'minmax(0, 1fr)';
                }
            } else {
                el.style.gridTemplateColumns = el.dataset.origGrid;
            }
        }

        if (el.dataset.origGridCol) {
            el.style.gridColumn = isPhone ? '1 / -1' : el.dataset.origGridCol;
        }

        if (isPhone) {
            if (el.style.whiteSpace === 'nowrap') el.style.whiteSpace = 'normal';
            if (el.style.display === 'flex') {
                if (el.style.width === '26mm') {
                    el.style.width = '100%';
                    el.style.flexDirection = 'row';
                    el.style.flexWrap = 'wrap';
                    el.style.gap = '8px';
                } else if (el.dataset.origGridCol) {
                    el.style.flexDirection = 'column';
                    el.style.alignItems = 'flex-start';
                    el.style.flexWrap = 'wrap';
                } else if (el.style.flexDirection !== 'column') {
                    el.style.flexWrap = 'wrap';
                }
            }
            if (el.style.padding && /\d+mm/.test(el.style.padding)) {
                el.style.padding = '8px 10px';
            }
            if (el.style.margin && /\d+mm/.test(el.style.margin)) {
                el.style.margin = '0 4px 8px';
            }
            if (el.style.width && /\d+mm/.test(el.style.width) && parseFloat(el.style.width) > 48) {
                el.style.maxWidth = '100%';
                el.style.width = '100%';
            }
            if (el.style.fontSize && /pt/.test(el.style.fontSize)) {
                const ptVal = parseFloat(el.style.fontSize);
                if (ptVal > 22) el.style.fontSize = '18pt';
                else if (ptVal > 16) el.style.fontSize = '13.5pt';
            }
        } else {
            if (el.dataset.origFlexDir) el.style.flexDirection = el.dataset.origFlexDir;
            if (el.dataset.origAlign) el.style.alignItems = el.dataset.origAlign;
            if (el.dataset.origWidth) el.style.width = el.dataset.origWidth;
            if (el.dataset.origFontSize) el.style.fontSize = el.dataset.origFontSize;
        }
    }

    const pageRectH = pageEl ? pageEl.getBoundingClientRect().height : 0;
    const pageScrollH = pageEl ? pageEl.scrollHeight : 0;
    const bodyScrollH = doc.body ? doc.body.scrollHeight : 0;
    const measured = Math.max(pageRectH, pageScrollH, bodyScrollH);
    return Math.max(480, Math.min(6000, Math.ceil(measured + 28)));
}

export default function PhonicsBooksPage() {
    const [selectedBookId, setSelectedBookId] = useState<PhonicsBookId>('level1');
    const [activePageNum, setActivePageNum] = useState(1);
    const [pageTitles, setPageTitles] = useState<PageTitleMeta[]>([]);
    const [totalPages, setTotalPages] = useState(53);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [activeLoadedPage, setActiveLoadedPage] = useState<LoadedPage | null>(null);
    const [loading, setLoading] = useState(true);
    const [indexModalOpen, setIndexModalOpen] = useState(false);
    const [fitFullPage, setFitFullPage] = useState(false);
    const [frameHeight, setFrameHeight] = useState<number>(1120);

    const cacheRef = useRef<Map<PhonicsBookId, BookClientCache>>(new Map());
    const inFlightRef = useRef<Set<string>>(new Set());
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const observerRef = useRef<ResizeObserver | null>(null);

    const selectedMeta = useMemo(
        () => PHONICS_BOOKS.find((b) => b.id === selectedBookId) || PHONICS_BOOKS[0],
        [selectedBookId]
    );

    const fetchSinglePage = useCallback(
        async (bookId: PhonicsBookId, pageNum: number, needMeta: boolean, background = false) => {
            const key = `${bookId}:${pageNum}`;
            const existingBook = cacheRef.current.get(bookId);
            const cachedPage = existingBook?.pagesByNum.get(pageNum);

            if (cachedPage && (!needMeta || (existingBook && existingBook.pageTitles.length > 0))) {
                return { book: existingBook!, page: cachedPage };
            }

            if (inFlightRef.current.has(key)) return null;
            inFlightRef.current.add(key);

            try {
                const res = await fetch(
                    `/api/phonics-books/${bookId}?page=${pageNum}&meta=${needMeta ? '1' : '0'}`
                );
                if (!res.ok) return null;
                const data = (await res.json()) as ApiBookPayload;

                let entry = cacheRef.current.get(bookId);
                if (!entry) {
                    entry = {
                        totalPages: data.totalPages,
                        isUnlocked: data.isUnlocked,
                        pageTitles: data.pageTitles || [],
                        pagesByNum: new Map(),
                    };
                    cacheRef.current.set(bookId, entry);
                } else {
                    entry.totalPages = data.totalPages;
                    entry.isUnlocked = data.isUnlocked;
                    if (data.pageTitles && data.pageTitles.length > 0) {
                        entry.pageTitles = data.pageTitles;
                    }
                }

                const loaded = data.pages?.[0] || null;
                if (loaded) {
                    entry.pagesByNum.set(loaded.pageNumber, loaded);
                }
                return { book: entry, page: loaded };
            } catch {
                if (!background) {
                    return null;
                }
                return null;
            } finally {
                inFlightRef.current.delete(key);
            }
        },
        []
    );

    // Load active page on book or page change (cache hit is 0ms!)
    useEffect(() => {
        let cancelled = false;
        const cachedBook = cacheRef.current.get(selectedBookId);
        const cachedPage = cachedBook?.pagesByNum.get(activePageNum);

        if (cachedBook) {
            setTotalPages(cachedBook.totalPages);
            setIsUnlocked(cachedBook.isUnlocked);
            if (cachedBook.pageTitles.length > 0) {
                setPageTitles(cachedBook.pageTitles);
            }
        } else {
            setTotalPages(selectedMeta.totalPages);
        }

        const lockedFromCache = Boolean(
            cachedBook && !cachedBook.isUnlocked && activePageNum > PHONICS_FREE_PAGES_LIMIT
        );

        if (cachedPage || lockedFromCache) {
            setActiveLoadedPage(cachedPage || null);
            setLoading(false);
        } else {
            setLoading(true);
            const needMeta = !cachedBook || cachedBook.pageTitles.length === 0;
            fetchSinglePage(selectedBookId, activePageNum, needMeta, false)
                .then((result) => {
                    if (cancelled || !result) return;
                    setTotalPages(result.book.totalPages);
                    setIsUnlocked(result.book.isUnlocked);
                    if (result.book.pageTitles.length > 0) {
                        setPageTitles(result.book.pageTitles);
                    }
                    setActiveLoadedPage(result.page);
                })
                .finally(() => {
                    if (!cancelled) setLoading(false);
                });
        }

        // Silent prefetch of next page for instant page turns
        const nextNum = activePageNum + 1;
        const maxKnown = cachedBook?.totalPages || selectedMeta.totalPages;
        const canPrefetchNext =
            nextNum <= maxKnown && (Boolean(cachedBook?.isUnlocked) || nextNum <= PHONICS_FREE_PAGES_LIMIT);
        if (canPrefetchNext && !cachedBook?.pagesByNum.get(nextNum)) {
            const timer = window.setTimeout(() => {
                if (!cancelled) {
                    void fetchSinglePage(selectedBookId, nextNum, false, true);
                }
            }, 150);
            return () => {
                cancelled = true;
                window.clearTimeout(timer);
            };
        }

        return () => {
            cancelled = true;
        };
    }, [selectedBookId, activePageNum, selectedMeta.totalPages, fetchSinglePage]);

    const syncFrameLayout = useCallback(() => {
        const ifr = iframeRef.current;
        if (!ifr) return;
        const doc = ifr.contentDocument;
        const win = ifr.contentWindow;
        if (!doc || !win || !doc.body) return;
        const nextH = adaptIframeDocumentLayout(doc, win, fitFullPage);
        setFrameHeight((prev) => (Math.abs(prev - nextH) >= 2 ? nextH : prev));
    }, [fitFullPage]);

    const handleIframeLoad = useCallback(() => {
        if (observerRef.current) {
            observerRef.current.disconnect();
            observerRef.current = null;
        }
        syncFrameLayout();

        const ifr = iframeRef.current;
        const doc = ifr?.contentDocument;
        if (!doc) return;

        if (typeof ResizeObserver !== 'undefined') {
            const ro = new ResizeObserver(() => syncFrameLayout());
            const pageEl = doc.querySelector('.page');
            if (pageEl) ro.observe(pageEl);
            if (doc.body) ro.observe(doc.body);
            observerRef.current = ro;
        }

        const imgs = doc.querySelectorAll('img');
        imgs.forEach((img) => {
            if (!img.complete) {
                img.addEventListener('load', syncFrameLayout, { once: true });
                img.addEventListener('error', syncFrameLayout, { once: true });
            }
        });

        if (doc.fonts && doc.fonts.ready) {
            doc.fonts.ready.then(() => syncFrameLayout()).catch(() => {});
        }
        window.setTimeout(syncFrameLayout, 80);
        window.setTimeout(syncFrameLayout, 280);
        window.setTimeout(syncFrameLayout, 700);
    }, [syncFrameLayout]);

    // Auto-fit iframe height dynamically on resize, mode switch, and postMessage fallback
    useEffect(() => {
        const handleMessage = (ev: MessageEvent) => {
            const d = ev.data;
            if (
                d &&
                typeof d === 'object' &&
                d.type === 'phonics-frame-height' &&
                d.bookId === selectedBookId &&
                d.page === activePageNum &&
                typeof d.height === 'number'
            ) {
                const nextH = Math.max(480, Math.min(6000, d.height));
                setFrameHeight((prev) => (Math.abs(prev - nextH) >= 2 ? nextH : prev));
            }
        };
        const handleResize = () => syncFrameLayout();
        window.addEventListener('message', handleMessage);
        window.addEventListener('resize', handleResize);
        syncFrameLayout();
        return () => {
            window.removeEventListener('message', handleMessage);
            window.removeEventListener('resize', handleResize);
            if (observerRef.current) {
                observerRef.current.disconnect();
                observerRef.current = null;
            }
        };
    }, [selectedBookId, activePageNum, fitFullPage, syncFrameLayout]);

    const handleSelectBook = (bookId: PhonicsBookId) => {
        if (bookId === selectedBookId) return;
        setSelectedBookId(bookId);
        setActivePageNum(1);
        setIndexModalOpen(false);
        setFrameHeight(typeof window !== 'undefined' && window.innerWidth >= 768 ? 1120 : 920);
    };

    const handleSelectPage = (pageNum: number) => {
        setActivePageNum(Math.max(1, Math.min(totalPages, pageNum)));
        setIndexModalOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const isCurrentLocked = !isUnlocked && activePageNum > PHONICS_FREE_PAGES_LIMIT;

    const currentPageMeta = useMemo(
        () => pageTitles.find((p) => p.pageNumber === activePageNum),
        [pageTitles, activePageNum]
    );

    const resolvedTitles = useMemo<PageTitleMeta[]>(() => {
        if (pageTitles.length > 0) return pageTitles;
        return Array.from({ length: totalPages }, (_, i) => ({
            pageNumber: i + 1,
            title: `Page ${i + 1}`,
            isFree: i + 1 <= PHONICS_FREE_PAGES_LIMIT,
        }));
    }, [pageTitles, totalPages]);

    const srcDocHtml = useMemo(() => {
        if (!activeLoadedPage) return '';
        return buildPageSrcDoc(activeLoadedPage, selectedBookId, fitFullPage);
    }, [activeLoadedPage, selectedBookId, fitFullPage]);

    const handlePrintCurrent = () => {
        if (isCurrentLocked || !iframeRef.current?.contentWindow) return;
        iframeRef.current.contentWindow.focus();
        iframeRef.current.contentWindow.print();
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-16 overflow-x-hidden">
            {/* Compact Sticky Reader Chrome (Single Unified Bar for Phone + Desktop) */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
                <div className="mx-auto max-w-5xl px-3 sm:px-5 py-2 space-y-2">
                    {/* Row 1: Back + Title + Unlock Status */}
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <SmartBackLink
                                fallbackHref="/dashboard/spoken-english"
                                className="inline-flex items-center gap-1 rounded-xl bg-[#FAF9F6] border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 shrink-0 transition"
                            >
                                <ArrowLeft size={14} />
                                <span className="hidden sm:inline">ফিরে যান</span>
                            </SmartBackLink>
                            <Link
                                href="/courses/reading-pronunciation"
                                className="hidden md:inline-flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 shrink-0 transition"
                            >
                                <BookOpen size={13} /> Course Info
                            </Link>
                            <div className="min-w-0">
                                <h1 className="text-xs sm:text-sm md:text-base font-black text-slate-900 truncate">
                                    LearnCare Phonics Books
                                </h1>
                                <p className="text-[11px] font-bold text-slate-500 truncate hidden sm:block">
                                    {selectedMeta.title} · Audio + Live Blending
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() => setFitFullPage((v) => !v)}
                                className={`md:hidden inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-black cursor-pointer transition ${
                                    fitFullPage
                                        ? 'bg-indigo-600 border-indigo-600 text-white'
                                        : 'bg-[#FAF9F6] border-slate-200 text-slate-800'
                                }`}
                                title="মোবাইল ভিউ ও আসল পাতা ভিউ পরিবর্তন করুন"
                            >
                                {fitFullPage ? '📱 টেক্সট ভিউ' : '📄 আসল পাতা'}
                            </button>
                            {isUnlocked ? (
                                <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] sm:text-xs font-black text-emerald-800">
                                    <CheckCircle2 size={13} /> Unlocked
                                </span>
                            ) : (
                                <Link
                                    href="/dashboard/payment?plan=phonics"
                                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white px-3 py-1.5 text-[11px] sm:text-xs font-black shadow-xs hover:brightness-105 transition"
                                >
                                    <Sparkles size={12} /> ৳{PHONICS_OFFER_PRICE} Unlock
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Row 2: Book Switcher + Page Jump + Prev/Next */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        {/* 4 Book Switcher Pills */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 w-full sm:w-auto min-w-0 max-w-full">
                            {PHONICS_BOOKS.map((book, idx) => {
                                const active = book.id === selectedBookId;
                                return (
                                    <button
                                        key={book.id}
                                        type="button"
                                        onClick={() => handleSelectBook(book.id)}
                                        className={`shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] sm:text-xs font-black border transition cursor-pointer ${
                                            active
                                                ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                                                : 'bg-[#FAF9F6] border-slate-200 text-slate-700 hover:border-slate-400'
                                        }`}
                                    >
                                        Book {idx + 1}{' '}
                                        <span className={`font-bold ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                                            ({book.totalPages}p)
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Page Controls */}
                        <div className="flex items-center gap-1.5 w-full min-w-0 sm:w-auto justify-between sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setIndexModalOpen(true)}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-black text-slate-800 hover:bg-slate-100 cursor-pointer shrink-0"
                                title="সব পাতার সূচিপত্র দেখুন"
                            >
                                <List size={14} /> <span className="hidden xs:inline sm:inline">সূচিপত্র</span>
                            </button>

                            <select
                                aria-label="Select page"
                                value={activePageNum}
                                onChange={(e) => handleSelectPage(Number(e.target.value))}
                                className="flex-1 min-w-0 w-0 sm:w-52 sm:flex-initial rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-xs font-extrabold text-slate-800 cursor-pointer truncate"
                            >
                                {resolvedTitles.map((pt) => {
                                    const locked = !isUnlocked && pt.pageNumber > PHONICS_FREE_PAGES_LIMIT;
                                    return (
                                        <option key={pt.pageNumber} value={pt.pageNumber}>
                                            P{pt.pageNumber}/{totalPages} {locked ? '🔒 ' : ''}— {pt.title}
                                        </option>
                                    );
                                })}
                            </select>

                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    type="button"
                                    disabled={activePageNum <= 1}
                                    onClick={() => handleSelectPage(activePageNum - 1)}
                                    aria-label="Previous page"
                                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-[#FAF9F6] p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-black text-slate-800 disabled:opacity-35 cursor-pointer"
                                >
                                    <ChevronLeft size={15} />
                                    <span className="hidden md:inline ml-0.5">আগে</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={activePageNum >= totalPages}
                                    onClick={() => handleSelectPage(activePageNum + 1)}
                                    aria-label="Next page"
                                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 text-white p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-black disabled:opacity-35 cursor-pointer"
                                >
                                    <span className="hidden md:inline mr-0.5">পরের</span>
                                    <ChevronRight size={15} />
                                </button>
                                {!isCurrentLocked && activeLoadedPage && (
                                    <button
                                        type="button"
                                        onClick={handlePrintCurrent}
                                        aria-label="Print current page"
                                        className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-black text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        <Printer size={13} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-2.5 sm:px-5 pt-3 space-y-3">
                {/* Compact 1-Line Offer Strip (doesn't bury the book!) */}
                {!isUnlocked && (
                    <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950 to-amber-950 text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                        <div className="text-xs font-bold leading-snug">
                            <span className="text-amber-300 font-black">১–{PHONICS_FREE_PAGES_LIMIT} পাতা ফ্রি!</span>{' '}
                            সব ৪টি বই (২৭০ পাতা + ১,৩৫০+ Audio) আনলক{' '}
                            <span className="line-through text-slate-400">৳{PHONICS_REGULAR_PRICE}</span>{' '}
                            <strong className="text-amber-300">৳{PHONICS_OFFER_PRICE} (One-Time)</strong>
                        </div>
                        <Link
                            href="/dashboard/payment?plan=phonics"
                            className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-3 py-1 text-xs font-black transition shrink-0"
                        >
                            Unlock Now →
                        </Link>
                    </div>
                )}

                {/* Audio Hint Pill */}
                {!isCurrentLocked && (
                    <div className="rounded-xl bg-teal-50 border border-teal-200 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-teal-900 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5">
                            <Volume2 size={14} className="text-teal-700 shrink-0" />
                            যেকোনো অক্ষর, শব্দ বা কার্ডে ট্যাপ করলেই ব্রিটিশ উচ্চারণ ও Blending শুনতে পাবেন!
                        </span>
                        <span className="font-black text-teal-700 shrink-0">
                            P{activePageNum}/{totalPages}
                        </span>
                    </div>
                )}

                {/* Full-Width Centered Reader Stage (No 270px left sidebar waste!) */}
                {loading ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2 shadow-2xs">
                        <div className="w-8 h-8 rounded-full border-3 border-slate-200 border-t-rose-600 animate-spin mx-auto" />
                        <p className="text-xs sm:text-sm font-bold text-slate-600">
                            পৃষ্ঠা {activePageNum} লোড হচ্ছে...
                        </p>
                    </div>
                ) : isCurrentLocked ? (
                    <div className="bg-white rounded-3xl border-2 border-amber-300 p-6 sm:p-10 text-center space-y-4 shadow-md">
                        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                            <Lock size={26} />
                        </div>
                        <div className="max-w-lg mx-auto space-y-2">
                            <span className="inline-block rounded-full bg-rose-50 border border-rose-200 px-3 py-0.5 text-xs font-black text-rose-800">
                                ফ্রি প্রিভিউ শেষ (১–{PHONICS_FREE_PAGES_LIMIT} পাতা ফ্রি)
                            </span>
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900">
                                পৃষ্ঠা {activePageNum} থেকে সম্পূর্ণ {selectedMeta.title} পড়তে Unlock করুন
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                প্রতিটি বইয়ের প্রথম ১০ পাতা সম্পূর্ণ ফ্রি! সব ৪টি বই (মোট ২৭০ পৃষ্ঠা + ১,৩৫০+ Audio) একবার পেমেন্টেই আজীবন Unlock করুন।
                            </p>
                            <div className="inline-flex items-center gap-3 rounded-2xl bg-[#FAF9F6] border border-slate-200 px-4 py-2.5 mt-1">
                                <span className="text-sm font-bold text-slate-400 line-through">৳{PHONICS_REGULAR_PRICE}</span>
                                <span className="text-xl sm:text-2xl font-black text-rose-600">৳{PHONICS_OFFER_PRICE} মাত্র</span>
                                <span className="rounded-lg bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[11px] font-black">
                                    One-Time
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2.5">
                            <Link
                                href="/books/phonics-4-books?mode=digital#checkout"
                                className="inline-flex items-center gap-2 rounded-2xl bg-red-600 hover:bg-red-700 text-white px-5 py-3 text-xs sm:text-sm font-black shadow-md transition"
                            >
                                <Sparkles size={15} /> শুধু ডিজিটাল প্যাক (৳{PHONICS_OFFER_PRICE}) →
                            </Link>
                            <Link
                                href="/books/phonics-4-books#checkout"
                                className="rounded-2xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 text-xs font-black transition"
                            >
                                📚 হার্ডকপি + ফ্রি ডিজিটাল (৳১,৭০০)
                            </Link>
                            <Link
                                href="/dashboard/account"
                                className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-black text-indigo-800 hover:bg-indigo-100 transition"
                            >
                                🔑 কোড দিয়ে আনলক করুন
                            </Link>
                            <button
                                type="button"
                                onClick={() => handleSelectPage(1)}
                                className="rounded-2xl border border-slate-200 bg-[#FAF9F6] px-4 py-3 text-xs font-black text-slate-700 cursor-pointer"
                            >
                                ১–১০ ফ্রি পাতায় ফিরুন
                            </button>
                        </div>
                    </div>
                ) : activeLoadedPage ? (
                    <div className="rounded-2xl bg-white border border-slate-200 p-1 sm:p-2 shadow-xs overflow-x-hidden">
                        <iframe
                            ref={iframeRef}
                            key={`${selectedBookId}-${activePageNum}`}
                            title={`${selectedMeta.title} Page ${activePageNum}`}
                            srcDoc={srcDocHtml}
                            onLoad={handleIframeLoad}
                            scrolling="no"
                            style={{ height: `${frameHeight}px` }}
                            className="w-full min-h-[480px] rounded-xl border-0 bg-[#FAF9F6] transition-[height] duration-150 overflow-hidden"
                        />
                    </div>
                ) : null}

                {/* Bottom Easy Thumb Pagination Bar */}
                <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                        type="button"
                        disabled={activePageNum <= 1}
                        onClick={() => handleSelectPage(activePageNum - 1)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-black text-slate-800 disabled:opacity-40 cursor-pointer shadow-2xs"
                    >
                        <ChevronLeft size={16} /> আগের পাতা
                    </button>
                    <span className="text-xs font-black text-slate-500 truncate px-2">
                        {currentPageMeta?.title || `Page ${activePageNum}`} ({activePageNum}/{totalPages})
                    </span>
                    <button
                        type="button"
                        disabled={activePageNum >= totalPages}
                        onClick={() => handleSelectPage(activePageNum + 1)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black disabled:opacity-40 cursor-pointer shadow-2xs"
                    >
                        পরের পাতা <ChevronRight size={16} />
                    </button>
                </div>
            </main>

            {/* Collapsible Index Drawer Modal (Zero permanent sidebar clutter!) */}
            {indexModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
                    <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl max-h-[82vh] flex flex-col">
                        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
                            <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">
                                    {selectedMeta.title} — সূচিপত্র ({totalPages} পৃষ্ঠা)
                                </h3>
                                <p className="text-xs font-bold text-slate-500">{selectedMeta.subtitleBn}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIndexModalOpen(false)}
                                className="rounded-xl p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-3 overflow-y-auto space-y-1.5">
                            {resolvedTitles.map((pt) => {
                                const locked = !isUnlocked && pt.pageNumber > PHONICS_FREE_PAGES_LIMIT;
                                const selected = activePageNum === pt.pageNumber;
                                return (
                                    <button
                                        key={pt.pageNumber}
                                        type="button"
                                        onClick={() => handleSelectPage(pt.pageNumber)}
                                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-between gap-2 cursor-pointer transition ${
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
                                            <Lock size={13} className="shrink-0 text-amber-600" />
                                        ) : pt.pageNumber <= PHONICS_FREE_PAGES_LIMIT ? (
                                            <span
                                                className={`text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${
                                                    selected ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'
                                                }`}
                                            >
                                                ফ্রি
                                            </span>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
