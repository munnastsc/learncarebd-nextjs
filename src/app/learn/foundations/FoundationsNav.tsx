'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const STEPS = [
    { step: '১', label: 'A–Z ধ্বনি', href: '/learn/foundations/sounds' },
    { step: '২', label: 'CVC শব্দ পড়া', href: '/learn/foundations' },
    { step: '৩', label: 'পড়ার কৌশল', href: '/learn/foundations/reading' },
    { step: '৪', label: 'প্রথম সহজ বাক্য', href: '/learn/foundations/sentences' },
    { step: '৫', label: '৪৪টি IPA ধ্বনি', href: '/learn/foundations/ipa' },
];

export default function FoundationsNav() {
    const pathname = usePathname() || '';

    return (
        <div className="bg-indigo-950 text-white border-b border-indigo-900 px-4 py-3">
            <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300 mr-1">
                        Starter Path:
                    </span>
                    {STEPS.map((s) => {
                        const active = pathname === s.href;
                        return (
                            <Link
                                key={s.href}
                                href={s.href}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                                    active
                                        ? 'bg-white text-indigo-950 shadow-sm font-black'
                                        : 'bg-indigo-900/60 text-indigo-200 hover:bg-indigo-800 hover:text-white'
                                }`}
                            >
                                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-black ${
                                    active ? 'bg-indigo-600 text-white' : 'bg-indigo-800 text-indigo-200'
                                }`}>
                                    {s.step}
                                </span>
                                <span>{s.label}</span>
                            </Link>
                        );
                    })}
                </div>

                <Link
                    href="/dashboard/spoken-english"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition"
                >
                    <CheckCircle2 size={13} />
                    <span>পরের ধাপ: Spoken Hub</span>
                    <ArrowRight size={13} />
                </Link>
            </div>
        </div>
    );
}
