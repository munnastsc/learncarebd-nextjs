'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Menu, X, Sparkles, BookOpen, Mic, GraduationCap,
    Compass, FileCheck2, Library, LogIn, Home, Layers, UserCheck, SpellCheck
} from 'lucide-react';

interface NavbarProps {
    dark?: boolean;
}

const NAV_LINKS = [
    { href: '/', label: 'হোম', icon: Home },
    { href: '/starter', label: 'Starter (৩ প্যাক)', match: '/starter', icon: BookOpen },
    { href: '/dashboard/spoken-english', label: 'Spoken ও Grammar', match: '/dashboard/spoken-english', icon: Mic },
    { href: '/book-reading', label: 'বই পড়া (ফ্রি)', match: '/book-reading', icon: BookOpen },
    { href: '/dashboard', label: 'IELTS AI', exact: true, icon: GraduationCap },
    { href: '/dashboard/payment', label: 'প্যাকেজ ও মূল্য', match: '/dashboard/payment', icon: Layers },
];

const MOBILE_EXTRA_LINKS = [
    { href: '/dashboard/grammar', label: 'Grammar হাব (৮৫ লেকচার + ১৪৫ বই)', icon: SpellCheck },
    { href: '/courses', label: 'সকল প্রিমিয়াম কোর্স', icon: Layers },
    { href: '/books', label: 'প্রিন্টেড বই সম্ভার', icon: Library },
    { href: '/study-plan', label: '৩০-দিনের Roadmap', icon: Compass },
];

export default function Navbar({ dark = false }: NavbarProps) {
    const pathname = usePathname() || '/';
    const [mobileOpen, setMobileOpen] = useState(false);
    const [accountState, setAccountState] = useState<{ loggedIn: boolean; hasPending: boolean }>({
        loggedIn: false,
        hasPending: false,
    });

    useEffect(() => {
        fetch('/api/account/me')
            .then((r) => (r.ok ? r.json() : null))
            .then((acc) => {
                if (acc?.loggedIn) {
                    const pendingCount =
                        (acc.payments || []).filter((p: any) => p.status === 'PENDING').length +
                        (acc.bookOrders || []).filter((b: any) => b.status === 'PENDING').length +
                        (acc.admissions || []).filter((a: any) => a.status === 'PENDING').length;
                    setAccountState({ loggedIn: true, hasPending: pendingCount > 0 });
                }
            })
            .catch(() => {});
    }, [pathname]);

    const isActive = (link: typeof NAV_LINKS[number]) => {
        if (link.exact) return pathname === link.href;
        if (link.match) return pathname.startsWith(link.match);
        return pathname === link.href;
    };

    const navBg = dark
        ? 'bg-slate-950/95 border-slate-800 text-white'
        : 'bg-white/95 border-slate-200/80 text-slate-900';

    return (
        <nav className={`relative md:sticky md:top-0 z-40 backdrop-blur-xl border-b shadow-xs ${navBg}`}>
            <div className="mx-auto max-w-7xl px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
                <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
                    <div className="bg-white px-2.5 py-1 rounded-xl shadow-xs border border-slate-200/80 flex items-center justify-center group-hover:scale-105 transition">
                        <img
                            src="/images/learncare-logo.png"
                            alt="LearnCare Academy"
                            className="h-9 sm:h-10 w-auto object-contain"
                        />
                    </div>
                    <div className="hidden sm:block leading-tight">
                        <p className={`text-xs font-black uppercase tracking-wider ${dark ? 'text-red-400' : 'text-red-700'}`}>
                            LearnCare Academy
                        </p>
                        <p className={`text-[10px] font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            Starter · Spoken · IELTS AI
                        </p>
                    </div>
                </Link>

                {/* Desktop Nav (6 clear links) */}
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
                                            ? 'bg-red-600 text-white shadow-sm shadow-red-900/40'
                                            : 'bg-red-600 text-white shadow-sm shadow-red-600/20'
                                        : dark
                                            ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                                            : 'text-slate-700 hover:text-red-700 hover:bg-red-50'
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
                        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3.5 py-2 text-xs font-black text-white shadow-md shadow-red-600/25 hover:opacity-95 transition"
                    >
                        <Sparkles size={13} />
                        <span>ফ্রি Level Test</span>
                    </Link>

                    <Link
                        href={accountState.loggedIn ? '/dashboard/account' : '/login'}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition relative ${
                            accountState.loggedIn
                                ? 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500'
                                : dark
                                  ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        {accountState.loggedIn ? <UserCheck size={13} /> : <LogIn size={13} />}
                        <span>{accountState.loggedIn ? 'আমার অ্যাকাউন্ট' : 'Login'}</span>
                        {accountState.loggedIn && accountState.hasPending && (
                            <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" title="Pending Order" />
                        )}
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
                                            ? 'bg-red-600 text-white'
                                            : dark
                                                ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                                                : 'bg-slate-50 text-slate-700 hover:bg-red-50 hover:text-red-700'
                                    }`}
                                >
                                    <Icon size={15} />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                        {MOBILE_EXTRA_LINKS.map((link) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                                        dark
                                            ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                                            : 'bg-slate-50 text-slate-700 hover:bg-red-50 hover:text-red-700'
                                    }`}
                                >
                                    <Icon size={15} />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                        <Link
                            href="/level-test"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-red-600 to-rose-600 text-white"
                        >
                            <FileCheck2 size={15} />
                            <span>ফ্রি Level Test দিন</span>
                        </Link>
                        <Link
                            href={accountState.loggedIn ? '/dashboard/account' : '/login'}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-black bg-emerald-600 text-white"
                        >
                            <UserCheck size={15} />
                            <span>{accountState.loggedIn ? 'আমার অ্যাকাউন্ট ও কোর্সসমূহ' : 'লগইন / অ্যাকাউন্ট খুলুন'}</span>
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
