'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Menu,
    X,
    Sparkles,
    Mic,
    GraduationCap,
    FileCheck2,
    Library,
    LogIn,
    Home,
    Layers,
    UserCheck,
    ChevronDown,
    ArrowRight,
    Volume2,
} from 'lucide-react';

interface NavbarProps {
    dark?: boolean;
}

interface SubMenuItem {
    href: string;
    label: string;
    sub: string;
    badge?: string;
}

interface NavGroup {
    id: string;
    href: string;
    label: string;
    matchPrefixes: string[];
    icon: typeof Home;
    items?: SubMenuItem[];
}

const NAV_GROUPS: NavGroup[] = [
    {
        id: 'home',
        href: '/',
        label: 'হোম',
        matchPrefixes: ['/'],
        icon: Home,
    },
    {
        id: 'services',
        href: '/services',
        label: 'Our Services',
        matchPrefixes: ['/services'],
        icon: Layers,
    },
    {
        id: 'starter',
        href: '/starter',
        label: 'Starter ও উচ্চারণ',
        matchPrefixes: [
            '/starter',
            '/dashboard/spoken-english/phonics-books',
            '/dashboard/ipa-phonetics',
            '/dashboard/books/how-to-read-english',
            '/dashboard/american-pronunciation',
        ],
        icon: Volume2,
        items: [
            { href: '/starter', label: 'Starter ৩-প্যাকেজ হাব', sub: 'Phonics + IPA + How to Read কম্বো', badge: '৳৩৯৯' },
            { href: '/dashboard/spoken-english/phonics-books', label: 'Phonics ৪-বই ডিজিটাল প্যাক', sub: '২৭০ পাতা · ১,৩৫০+ Audio · ১০ পাতা ফ্রি', badge: '৳১৯৯' },
            { href: '/dashboard/ipa-phonetics', label: 'IPA 44 Sounds & 3D Studio', sub: '৪৪ ধ্বনি 3D চিত্র + ৫ গেম + ৭৮ পাতা', badge: '৳১৯৯' },
            { href: '/dashboard/books/how-to-read-english', label: 'How to Read English (২৪ অধ্যায়)', sub: 'রিডিং রুলস, UK/US Audio ও ২০০ বাক্য', badge: '৳১৪৯' },
            { href: '/dashboard/american-pronunciation', label: 'American Pronunciation Studio', sub: '১১০ মডিউল · ৩৬৫ MP3 · ৭১ ভিডিও', badge: '৳২৯৯' },
        ],
    },
    {
        id: 'spoken-grammar',
        href: '/dashboard/spoken-english',
        label: 'Spoken ও Grammar',
        matchPrefixes: [
            '/dashboard/spoken-english',
            '/dashboard/grammar',
            '/3000-words',
            '/study-plan',
        ],
        icon: Mic,
        items: [
            { href: '/dashboard/spoken-english', label: 'Spoken English Hub (A1–C1)', sub: '১০০ ইউনিট, ৯/১২ Tense SVO ও ৪৮ ল্যাব' },
            { href: '/dashboard/grammar', label: 'Grammar Mastery Hub', sub: '৮৫ লেকচার, ১৪৫ ইউনিট বই ও PDF' },
            { href: '/3000-words', label: 'Oxford 3000™ Audio Word App', sub: '৩,০০০ শব্দ + IPA + Flashcard + Voice Check' },
            { href: '/dashboard/spoken-english/preposition-sheets', label: 'Preposition ১০০ শিট + ৩D POS', sub: 'ছবি দেখে শব্দের শ্রেণি ও ব্যবহার' },
            { href: '/dashboard/grammar-practice', label: '১,১০০+ Grammar Quiz ও Exam', sub: 'তাৎক্ষণিক মার্কস ও দুর্বলতা রিপোর্ট' },
            { href: '/study-plan', label: '৩০-দিনের Study Roadmap', sub: 'ধাপে ধাপে দৈনিক অনুশীলনের রুটিন' },
        ],
    },
    {
        id: 'books-reading',
        href: '/books',
        label: 'বই ও রিডিং',
        matchPrefixes: ['/books', '/book-reading'],
        icon: Library,
        items: [
            { href: '/book-reading/rich-dad-poor-dad', label: 'Rich Dad Poor Dad (বই পড়া)', sub: 'বাংলা ভাব ও Audio Chunking রিডার', badge: 'ফ্রি' },
            { href: '/books', label: 'সকল প্রিন্টেড বই (বই সম্ভার)', sub: 'সারা বাংলাদেশে কুরিয়ার ও ফ্রি ডিজিটাল প্যাক' },
            { href: '/books/how-to-read-english', label: 'How to Read English বই', sub: 'প্রিন্টেড বই + ফ্রি অডিও ডিজিটাল প্যাক', badge: '৳৪৫০' },
            { href: '/books/phonics-4-books', label: 'Phonics ৪-বই রঙিন কম্বো', sub: '৪টি প্রিন্টেড বই + ডিজিটাল প্যাক ফ্রি', badge: '৳১,৭০০' },
            { href: '/books/3000-words', label: 'শিখতেই হবে ৩০০০+ শব্দ বই', sub: '৫০০ Verb, POS ও Oxford App কোডসহ', badge: '৳৪০০' },
        ],
    },
    {
        id: 'ielts',
        href: '/dashboard',
        label: 'IELTS AI',
        matchPrefixes: [
            '/dashboard/reading',
            '/dashboard/listening',
            '/dashboard/writing',
            '/dashboard/speaking',
            '/dashboard/mock',
            '/dashboard/ai-conversation',
            '/dashboard/band-predictor',
            '/dashboard/paraphrase',
        ],
        icon: GraduationCap,
        items: [
            { href: '/dashboard', label: 'IELTS AI Workspace', sub: 'Cambridge 9–20 Listening ও Reading' },
            { href: '/dashboard/mock', label: '১০টি Full Mock Tests', sub: 'রিয়েল এক্সাম টাইমার ও তাৎক্ষণিক স্কোর' },
            { href: '/dashboard/writing', label: 'AI Writing Evaluator', sub: 'Task 1 & 2 ব্যান্ড স্কোর ও বাংলা ফিডব্যাক' },
            { href: '/dashboard/speaking', label: 'AI Speaking Simulator', sub: 'Part 1–3 রেকর্ড ও ব্যান্ড মূল্যায়ন' },
            { href: '/dashboard/ai-conversation', label: 'AI Voice Conversation & Tutor', sub: '১৫ IELTS টপিকে লাইভ ইংরেজি কথোপকথন' },
            { href: '/dashboard/paraphrase', label: 'IELTS Paraphrase & Band Predictor', sub: 'Band 7–9 বাক্য গঠন ও স্কোর বিশ্লেষণ' },
        ],
    },
    {
        id: 'courses-packages',
        href: '/courses',
        label: 'কোর্স ও প্যাকেজ',
        matchPrefixes: ['/courses', '/dashboard/payment'],
        icon: Layers,
        items: [
            { href: '/dashboard/payment', label: 'সকল প্যাকেজ ও মূল্য (৩-ট্যাব)', sub: 'Lifetime, ৩-মাস সেভার ও মাসিক প্ল্যান', badge: '৳১৪৯+' },
            { href: '/services', label: 'Our Services (সব পেইড সার্ভিস)', sub: 'সব কোর্স, বই ও ডিজিটাল প্যাক এক পাতায়', badge: 'Pro' },
            { href: '/courses/kids-english', label: 'Kids English Course (৫–১৩ বছর)', sub: 'Phonics, Reading, Spoken + ৪ বই ফ্রি', badge: '৳৫,০০০' },
            { href: '/courses', label: 'সকল লাইভ ও প্রিমিয়াম কোর্স', sub: 'One-to-One মেন্টরশিপ, বুটক্যাম্প ও লাইভ ব্যাচ' },
            { href: '/courses/reading-pronunciation', label: 'Reading & Pronunciation Live', sub: '২১ জানুয়ারি নতুন ব্যাচ (৫০% ছাড়)', badge: '৳১,৫০০' },
            { href: '/courses/american-pronunciation-practice', label: 'American Pronunciation কোর্স', sub: '১১০ মডিউল + ৩৭৪ PDF + ৩ মডিউল ফ্রি', badge: '৳২৯৯' },
            { href: '/courses/ipa-phonetics-master', label: 'IPA 44 Phonetics Master কোর্স', sub: '৪৪ IPA + 3D Studio + ৭৮ পাতার বই', badge: '৳১৯৯' },
        ],
    },
];

export default function Navbar({ dark = false }: NavbarProps) {
    const pathname = usePathname() || '/';
    const [mobileOpen, setMobileOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [mobileExpanded, setMobileExpanded] = useState<string | null>('starter');
    const [accountState, setAccountState] = useState<{ loggedIn: boolean; hasPending: boolean }>({
        loggedIn: false,
        hasPending: false,
    });
    const navRef = useRef<HTMLElement>(null);

    useEffect(() => {
        setOpenDropdown(null);
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (navRef.current && !navRef.current.contains(e.target as Node)) {
                setOpenDropdown(null);
            }
        };
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpenDropdown(null);
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, []);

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

    const isGroupActive = (grp: NavGroup) => {
        if (grp.id === 'home') return pathname === '/';
        if (grp.id === 'ielts' && pathname === '/dashboard') return true;
        if (grp.id === 'spoken-grammar' && pathname.startsWith('/dashboard/spoken-english/phonics-books')) {
            return false;
        }
        return grp.matchPrefixes.some((p) => pathname.startsWith(p));
    };

    const navBg = dark
        ? 'bg-slate-950/95 border-slate-800 text-white'
        : 'bg-white/95 border-slate-200/80 text-slate-900';

    return (
        <nav ref={navRef} className={`relative md:sticky md:top-0 z-40 backdrop-blur-xl border-b shadow-xs ${navBg}`}>
            <div className="mx-auto max-w-7xl px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
                <Link href="/" className="flex items-center gap-2 flex-shrink-0 group">
                    <div className="bg-white px-2 py-1 rounded-xl shadow-xs border border-slate-200/80 flex items-center justify-center group-hover:scale-105 transition">
                        <img
                            src="/images/learncare-logo.png"
                            alt="LearnCare Academy"
                            className="h-8 sm:h-9 w-auto object-contain"
                        />
                    </div>
                    <div className="hidden sm:block leading-tight">
                        <p className={`text-[11px] font-black uppercase tracking-wider ${dark ? 'text-red-400' : 'text-red-700'}`}>
                            LearnCare Academy
                        </p>
                        <p className={`text-[10px] font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            Starter · Spoken · IELTS AI
                        </p>
                    </div>
                </Link>

                {/* Desktop Interactive Dropdown Tabs (All Services, Courses & Books) */}
                <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
                    {NAV_GROUPS.map((grp) => {
                        const active = isGroupActive(grp);
                        const hasDropdown = Boolean(grp.items?.length);
                        const isOpen = openDropdown === grp.id;

                        if (!hasDropdown) {
                            return (
                                <Link
                                    key={grp.id}
                                    href={grp.href}
                                    className={`px-2.5 xl:px-3 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold whitespace-nowrap transition ${
                                        active
                                            ? 'bg-red-600 text-white shadow-sm shadow-red-600/20'
                                            : dark
                                              ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                                              : 'text-slate-700 hover:text-red-700 hover:bg-red-50'
                                    }`}
                                >
                                    {grp.label}
                                </Link>
                            );
                        }

                        return (
                            <div
                                key={grp.id}
                                className="relative"
                                onMouseEnter={() => setOpenDropdown(grp.id)}
                                onMouseLeave={() => setOpenDropdown((cur) => (cur === grp.id ? null : cur))}
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenDropdown((cur) => (cur === grp.id ? null : grp.id))}
                                    aria-expanded={isOpen}
                                    className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-xl text-[11px] xl:text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                                        active || isOpen
                                            ? 'bg-red-600 text-white shadow-sm shadow-red-600/20'
                                            : dark
                                              ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                                              : 'text-slate-700 hover:text-red-700 hover:bg-red-50'
                                    }`}
                                >
                                    <span>{grp.label}</span>
                                    <ChevronDown size={13} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {isOpen && grp.items && (
                                    <div className="absolute left-0 top-full pt-1.5 w-80 z-50">
                                        <div className="rounded-2xl border-2 border-red-200 bg-white text-slate-900 shadow-2xl p-2 space-y-1">
                                            {grp.items.map((item) => (
                                                <Link
                                                    key={item.href + item.label}
                                                    href={item.href}
                                                    onClick={() => setOpenDropdown(null)}
                                                    className="group/sub flex items-start justify-between gap-2 rounded-xl px-3 py-2 hover:bg-red-50 transition"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-black text-slate-900 group-hover/sub:text-red-700 leading-snug">
                                                            {item.label}
                                                        </p>
                                                        <p className="text-[11px] font-medium text-slate-500 leading-snug mt-0.5">
                                                            {item.sub}
                                                        </p>
                                                    </div>
                                                    {item.badge ? (
                                                        <span className="shrink-0 rounded-full bg-red-100 text-red-700 px-2 py-0.5 text-[10px] font-black mt-0.5">
                                                            {item.badge}
                                                        </span>
                                                    ) : (
                                                        <ArrowRight size={13} className="shrink-0 text-red-500 opacity-0 group-hover/sub:opacity-100 mt-1 transition" />
                                                    )}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Right CTAs */}
                <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                    <Link
                        href="/level-test"
                        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3 py-2 text-[11px] xl:text-xs font-black text-white shadow-md shadow-red-600/25 hover:opacity-95 transition"
                    >
                        <Sparkles size={13} />
                        <span>ফ্রি Level Test</span>
                    </Link>

                    <Link
                        href={accountState.loggedIn ? '/dashboard/account' : '/login'}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] xl:text-xs font-bold border transition relative ${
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
                        className={`lg:hidden p-2 rounded-xl border transition ${
                            dark
                                ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </div>

            {/* Mobile & Tablet Grouped Accordion Directory */}
            {mobileOpen && (
                <div className={`lg:hidden border-t px-3.5 py-4 space-y-2.5 max-h-[80vh] overflow-y-auto ${dark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                    {NAV_GROUPS.map((grp) => {
                        const Icon = grp.icon;
                        const active = isGroupActive(grp);
                        const isExpanded = mobileExpanded === grp.id;

                        if (!grp.items?.length) {
                            return (
                                <Link
                                    key={grp.id}
                                    href={grp.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-black transition ${
                                        active
                                            ? 'bg-red-600 text-white'
                                            : dark
                                              ? 'bg-slate-900 text-slate-200'
                                              : 'bg-slate-50 text-slate-800'
                                    }`}
                                >
                                    <Icon size={15} />
                                    <span>{grp.label}</span>
                                </Link>
                            );
                        }

                        return (
                            <div
                                key={grp.id}
                                className={`rounded-2xl border overflow-hidden ${
                                    dark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-[#FAF9F6]'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => setMobileExpanded((cur) => (cur === grp.id ? null : grp.id))}
                                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-black transition ${
                                        active || isExpanded
                                            ? 'bg-red-600 text-white'
                                            : dark
                                              ? 'text-slate-200'
                                              : 'text-slate-900'
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <Icon size={15} />
                                        <span>{grp.label}</span>
                                    </span>
                                    <ChevronDown size={15} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                </button>

                                {isExpanded && (
                                    <div className="p-2 space-y-1 bg-white text-slate-900">
                                        {grp.items.map((item) => (
                                            <Link
                                                key={item.href + item.label}
                                                href={item.href}
                                                onClick={() => setMobileOpen(false)}
                                                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 hover:bg-red-50 transition"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-xs font-black text-slate-900">{item.label}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{item.sub}</p>
                                                </div>
                                                {item.badge && (
                                                    <span className="shrink-0 rounded-full bg-red-100 text-red-700 px-2 py-0.5 text-[10px] font-black">
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <Link
                            href="/level-test"
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-red-600 to-rose-600 text-white"
                        >
                            <FileCheck2 size={15} />
                            <span>ফ্রি Level Test দিন</span>
                        </Link>
                        <Link
                            href={accountState.loggedIn ? '/dashboard/account' : '/login'}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black bg-emerald-600 text-white"
                        >
                            <UserCheck size={15} />
                            <span>{accountState.loggedIn ? 'আমার অ্যাকাউন্ট ও কোর্স' : 'লগইন / অ্যাকাউন্ট খুলুন'}</span>
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
