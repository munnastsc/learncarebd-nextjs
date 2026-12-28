'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ExternalLink, Sparkles } from 'lucide-react';

export default function RichDadInteractiveReaderPage() {
    const [loading, setLoading] = useState(true);

    return (
        <div className="flex flex-col h-[100dvh] w-full bg-[#FAF9F6] overflow-hidden">
            {/* Compact Top Ribbon (Free Access) */}
            <header className="flex-shrink-0 border-b border-amber-200 bg-[#FAF9F6] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 z-30">
                <div className="flex items-center gap-2.5 min-w-0">
                    <Link
                        href="/book-reading"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-red-700 hover:border-red-300 transition shrink-0 shadow-2xs"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">Book Reading Studio</span>
                        <span className="sm:hidden">ফিরে যান</span>
                    </Link>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-black text-emerald-700 uppercase shrink-0">
                                <Sparkles size={10} /> Free Digital Pack
                            </span>
                            <h1 className="text-xs sm:text-sm font-black text-slate-900 truncate flex items-center gap-1.5">
                                <BookOpen size={14} className="text-amber-700 shrink-0 hidden sm:inline" />
                                Rich Dad Poor Dad — Interactive Reader
                            </h1>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <a
                        href="/book-reading/rich-dad-poor-dad/index.html?v=20261228b"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black transition shadow-2xs"
                    >
                        <ExternalLink size={13} />
                        <span>ফুল স্ক্রিন ট্যাব</span>
                    </a>
                </div>
            </header>

            {/* Full Interactive Book Reader iFrame */}
            <div className="relative flex-1 w-full bg-[#efe7d8] overflow-hidden">
                {loading && (
                    <div className="absolute inset-0 bg-[#FAF9F6] flex flex-col items-center justify-center gap-3 text-slate-700 z-20">
                        <div className="w-9 h-9 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                        <p className="text-xs font-bold text-slate-600">
                            Rich Dad Poor Dad Interactive Reader লোড হচ্ছে...
                        </p>
                    </div>
                )}

                <iframe
                    src="/book-reading/rich-dad-poor-dad/index.html?v=20261228b"
                    title="Rich Dad Poor Dad Interactive Book Reader"
                    onLoad={() => setLoading(false)}
                    className="w-full h-full border-0"
                    allow="autoplay"
                />
            </div>
        </div>
    );
}
