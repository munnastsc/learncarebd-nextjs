'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import SmartBackLink from '../../../../components/SmartBackLink';
import {
    ArrowLeft,
    BookMarked,
    BookOpen,
    ExternalLink,
    Maximize2,
    Minimize2,
    Sparkles,
} from 'lucide-react';

type EditionId = 'portal' | 'giu';

const EDITIONS: Record<
    EditionId,
    {
        id: EditionId;
        label: string;
        shortLabel: string;
        badge: string;
        src: string;
        title: string;
    }
> = {
    portal: {
        id: 'portal',
        label: 'LearnCare Grammar Portal (৮৫ লেকচার + ২০০ টেস্ট)',
        shortLabel: '৮৫ লেকচার Portal',
        badge: '10 Courses • Live Mode',
        src: '/academy-labs/LearnCare_Grammar_Interactive_Portal.html',
        title: 'LearnCare Grammar Interactive Portal — 85 Lectures & 200 Practice Tests',
    },
    giu: {
        id: 'giu',
        label: 'English Grammar in Use (১৪৫ ইউনিট বই)',
        shortLabel: 'Grammar in Use (145)',
        badge: '145 Units • Eye-Comfort',
        src: '/academy-labs/Grammar_in_Use_145_Units_Interactive.html',
        title: 'English Grammar in Use (145 Units) — Complete Interactive Edition',
    },
};

function GrammarEditionsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const paramEdition = searchParams.get('edition');
    const initialEdition: EditionId = paramEdition === 'giu' ? 'giu' : 'portal';

    const [activeEdition, setActiveEdition] = useState<EditionId>(initialEdition);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (paramEdition === 'giu' || paramEdition === 'portal') {
            setActiveEdition(paramEdition);
        }
    }, [paramEdition]);

    useEffect(() => {
        const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', onFs);
        return () => document.removeEventListener('fullscreenchange', onFs);
    }, []);

    const current = EDITIONS[activeEdition];

    const switchEdition = (id: EditionId) => {
        setActiveEdition(id);
        router.replace(`/dashboard/grammar/editions?edition=${id}`);
    };

    const toggleFullscreen = () => {
        if (!wrapperRef.current) return;
        if (!document.fullscreenElement) {
            wrapperRef.current.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    };

    return (
        <div
            ref={wrapperRef}
            className="flex flex-col h-[100dvh] w-full bg-[#FAF9F6] text-slate-900 overflow-hidden"
        >
            <header className="flex-shrink-0 border-b border-slate-200 bg-[#FAF9F6] px-2.5 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 z-30">
                <div className="flex items-center gap-2 min-w-0">
                    <SmartBackLink
                        fallbackHref="/dashboard/grammar"
                        className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 shrink-0 shadow-2xs"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">ফিরে যান</span>
                    </SmartBackLink>

                    <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-1 overflow-x-auto max-w-full">
                        <button
                            type="button"
                            onClick={() => switchEdition('portal')}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap cursor-pointer transition ${
                                activeEdition === 'portal'
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <BookOpen size={13} />
                            <span className="sm:hidden">{EDITIONS.portal.shortLabel}</span>
                            <span className="hidden sm:inline">{EDITIONS.portal.label}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => switchEdition('giu')}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap cursor-pointer transition ${
                                activeEdition === 'giu'
                                    ? 'bg-indigo-700 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            <BookMarked size={13} />
                            <span className="sm:hidden">{EDITIONS.giu.shortLabel}</span>
                            <span className="hidden sm:inline">{EDITIONS.giu.label}</span>
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2">
                    <Link
                        href="/dashboard/grammar-practice"
                        className="hidden md:inline-flex items-center gap-1 rounded-xl bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-xs font-black text-indigo-700 hover:bg-indigo-100 transition"
                    >
                        <Sparkles size={13} /> ১,০০০ Quiz
                    </Link>
                    <a
                        href={current.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                        title="Open in new tab"
                    >
                        <ExternalLink size={13} />
                        <span className="hidden sm:inline">Full Tab</span>
                    </a>
                    <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer transition"
                        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    >
                        {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                    </button>
                </div>
            </header>

            <iframe
                key={activeEdition}
                src={current.src}
                title={current.title}
                className="flex-1 w-full border-0 bg-[#F6F3EB]"
                allowFullScreen
            />
        </div>
    );
}

export default function GrammarEditionsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm font-bold text-slate-500">
                    Grammar Interactive Edition লোড হচ্ছে...
                </div>
            }
        >
            <GrammarEditionsContent />
        </Suspense>
    );
}
