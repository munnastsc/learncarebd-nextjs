'use client';

import { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import SmartBackLink from '../../../../../components/SmartBackLink';
import {
    ArrowLeft, ExternalLink, Download, CheckCircle2, Maximize, Minimize,
    ChevronDown, Flame, Trophy, Share2, Sparkles, BookOpen, Layers
} from 'lucide-react';
import {
    ACADEMY_LABS_DATA,
    type AcademyLabItem
} from '../../../../../lib/academyLabsData';

function LabViewerContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const fileParam = searchParams.get('file') || 'Real_Life_Everyday_Conversations_100_Master.html';

    const [currentFilename, setCurrentFilename] = useState<string>(fileParam);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const [completedLabs, setCompletedLabs] = useState<string[]>([]);
    const [xp, setXp] = useState<number>(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        if (fileParam) {
            setCurrentFilename(fileParam);
            setIsLoading(true);
        }
    }, [fileParam]);

    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('academy_labs_completed') || '[]');
            setCompletedLabs(stored);
            const userXp = Number(localStorage.getItem('spoken_xp') || 120);
            setXp(userXp);
        } catch {
            // ignore
        }
    }, []);

    const activeItem = useMemo(() => {
        return ACADEMY_LABS_DATA.find(x => x.filename === currentFilename) || ACADEMY_LABS_DATA[0];
    }, [currentFilename]);

    const isDone = activeItem ? completedLabs.includes(activeItem.id) : false;

    const toggleComplete = () => {
        if (!activeItem) return;
        let updated: string[];
        let delta = 0;
        if (isDone) {
            updated = completedLabs.filter(x => x !== activeItem.id);
            delta = -30;
        } else {
            updated = [...completedLabs, activeItem.id];
            delta = 30;
        }
        setCompletedLabs(updated);
        localStorage.setItem('academy_labs_completed', JSON.stringify(updated));

        const newXp = Math.max(0, xp + delta);
        setXp(newXp);
        localStorage.setItem('spoken_xp', String(newXp));
    };

    const toggleFullscreen = () => {
        if (!containerRef.current) return;
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen().catch(() => {});
            setIsFullscreen(true);
        } else {
            document.exitFullscreen().catch(() => {});
            setIsFullscreen(false);
        }
    };

    useEffect(() => {
        const handleFsChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFsChange);
        return () => document.removeEventListener('fullscreenchange', handleFsChange);
    }, []);

    const handleSwitchLab = (fname: string) => {
        setCurrentFilename(fname);
        setIsLoading(true);
        router.push(`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(fname)}`);
    };

    return (
        <div ref={containerRef} className="flex flex-col h-[100dvh] w-full bg-[#FAF9F6] font-sans overflow-hidden">
            {/* Top Interactive Controls Ribbon (Compact Off-White) */}
            <header className="h-12 sm:h-14 flex-shrink-0 bg-[#FAF9F6] border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3 text-slate-900 z-30">
                {/* Left: Back & Title */}
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <SmartBackLink
                        fallbackHref="/dashboard/spoken-english/academy-labs"
                        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-slate-900 hover:border-slate-300 transition flex-shrink-0 shadow-2xs"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">ফিরে যান</span>
                    </SmartBackLink>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="hidden xs:inline-block text-[10px] font-black px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200 flex-shrink-0">
                                {activeItem?.badge || 'Master Lab'}
                            </span>
                            <h1 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                                {activeItem?.titleBn || activeItem?.title}
                            </h1>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate hidden md:block">
                            {activeItem?.title}
                        </p>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                    {/* Quick Module Switcher Dropdown */}
                    <div className="relative hidden lg:block">
                        <select
                            value={currentFilename}
                            onChange={(e) => handleSwitchLab(e.target.value)}
                            className="text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer max-w-xs truncate"
                        >
                            {ACADEMY_LABS_DATA.map((item) => (
                                <option key={item.id} value={item.filename}>
                                    {item.categoryBn}: {item.titleBn}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Completion Tracker Button */}
                    <button
                        onClick={toggleComplete}
                        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black transition border ${
                            isDone
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                        title={isDone ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন মার্ক করুন'}
                    >
                        <CheckCircle2 size={14} className={isDone ? 'fill-emerald-600 text-white' : ''} />
                        <span className="hidden sm:inline">{isDone ? 'সম্পন্ন (+৩০ XP)' : 'মার্ক করুন'}</span>
                    </button>

                    {/* Download PDF if available */}
                    {activeItem?.pdfUrl && (
                        <a
                            href={activeItem.pdfUrl}
                            download
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold hover:bg-amber-100 transition"
                            title="Lecture Sheet PDF Download করুন"
                        >
                            <Download size={14} />
                            <span className="hidden md:inline">PDF</span>
                        </a>
                    )}

                    {/* Open in Standalone Tab */}
                    <a
                        href={`/academy-labs/${encodeURIComponent(currentFilename)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 sm:p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 transition"
                        title="নতুন ফুল স্ক্রিন ট্যাবে খুলুন"
                    >
                        <ExternalLink size={14} />
                    </a>

                    {/* Fullscreen Button */}
                    <button
                        onClick={toggleFullscreen}
                        className="p-1.5 sm:p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 transition"
                        title={isFullscreen ? 'ফুলস্ক্রিন থেকে বের হন' : 'ফুলস্ক্রিন করুন'}
                    >
                        {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
                    </button>
                </div>
            </header>

            {/* iFrame Content Container */}
            <div className="relative flex-1 w-full h-full bg-[#FAF9F6] overflow-hidden">
                {isLoading && (
                    <div className="absolute inset-0 bg-[#FAF9F6] flex flex-col items-center justify-center gap-3 text-slate-700 z-20">
                        <div className="w-9 h-9 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                        <p className="text-xs font-bold text-slate-600 animate-pulse">
                            Interactive Lab লোড হচ্ছে...
                        </p>
                    </div>
                )}

                <iframe
                    ref={iframeRef}
                    src={`/academy-labs/${encodeURIComponent(currentFilename)}`}
                    title={activeItem?.title || 'LearnCare Academy Lab'}
                    onLoad={() => setIsLoading(false)}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; speech-recognition; microphone"
                />
            </div>
        </div>
    );
}

export default function AcademyLabViewPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-slate-700">
                <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <LabViewerContent />
        </Suspense>
    );
}

