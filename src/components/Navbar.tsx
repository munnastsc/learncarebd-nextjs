'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Menu, X, Sparkles, BookOpen, Mic, GraduationCap,
    Compass, FileCheck2, Library, LogIn, Home, Layers
} from 'lucide-react';

interface NavbarProps {
    dark?: boolean;
}

const NAV_LINKS = [
    { href: '/', label: 'হোম', icon: Home },
    { href: '/learn/foundations/sounds', label: 'শূন্য থেকে শুরু (Starter)', match: '/learn/foundations', icon: BookOpen },
    { href: '/dashboard/spoken-english', label: 'Spoken Hub', match: '/dashboard/spoken-english', icon: Mic },
    { href: '/dashboard', label: 'IELTS Hub', exact: true, icon: GraduationCap },
    { href: '/study-plan', label: 'Study Roadmap', match: '/study-plan', icon: Compass },
    { href: '/level-test', label: 'লেভেল টেস্ট', match: '/level-test', icon: FileCheck2 },
    { href: '/courses', label: 'কোর্স ও বই', match: '/courses', icon: Layers },
    { href: '/books', label: 'বই সম্ভার', match: '/books', icon: Library },
];

export default function Navbar({ dark = false }: NavbarProps) {
    const pathname = usePathname() || '/';
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (link: typeof NAV_LINKS[number]) => {
        if (link.exact) return pathname === link.href;
        if (link.match) return pathname.startsWith(link.match);
        return pathname === link.href;
    };

    const navBg = dark
        ? 'bg-slate-950/95 border-slate-800 text-white'
        : 'bg-white/95 border-slate-200/80 text-slate-900';

    return (
        <nav className={`sticky top-0 z-40 backdrop-blur-xl border-b shadow-xs ${navBg}`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
                    <div className="bg-white px-2 py-1 rounded-xl shadow-xs border border-slate-200/80 flex items-center justify-center group-hover:scale-105 transition">
                        <img
                            src="https://learncarebd.com/wp-content/uploads/2025/12/Learncare-academy-1-scaled.png"
                            alt="LearnCare Academy"
                            className="h-7 sm:h-8 w-auto object-contain"
                        />
                    </div>
                    <div className="hidden sm:block leading-tight">
                        <p className={`text-xs font-black uppercase tracking-wider ${dark ? 'text-teal-400' : 'text-teal-700'}`}>
                            LearnCare Academy
                        </p>
                        <p className={`text-[10px] font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            Starter · Spoken · IELTS AI
                        </p>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden xl:flex items-center gap-1.5">
                    {NAV_LINKS.map((link) => {
                        const active = isActive(link);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                                    active
                                        ? dark
                                            ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                        : dark
                                            ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Right CTAs */}
                <div className="flex items-center gap-2 flex-shrink-0">
                    <Link
                        href="/level-test"
                        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 px-3.5 py-2 text-xs font-black text-white shadow-md shadow-indigo-500/20 hover:opacity-95 transition"
                    >
                        <Sparkles size={13} />
                        <span>ফ্রি লেভেল টেস্ট</span>
                    </Link>

                    <Link
                        href="/login"
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
                            dark
                                ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        <LogIn size={13} />
                        <span>Login</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label="Toggle navigation menu"
                        className={`xl:hidden p-2 rounded-xl border transition ${
                            dark
                                ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {/* Mobile & Tablet Menu Drawer */}
            {mobileOpen && (
                <div className={`xl:hidden border-t px-4 py-4 space-y-2 ${dark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {NAV_LINKS.map((link) => {
                            const Icon = link.icon;
                            const active = isActive(link);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                                        active
                                            ? dark
                                                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                                                : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                            : dark
                                                ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                                                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                                    }`}
                                >
                                    <Icon size={15} />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            )}
        </nav>
    );
}
