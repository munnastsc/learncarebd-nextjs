'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Mic, UserCheck } from 'lucide-react';

const HIDDEN_PREFIXES = [
    '/ai-26',
    '/dashboard/spoken-english/phonics-books',
    '/dashboard/spoken-english/academy-labs/view',
    '/dashboard/reading/',
    '/dashboard/listening/',
    '/dashboard/mock/',
    '/dashboard/ipa-phonetics',
];

const ITEMS = [
    { href: '/', label: 'হোম', icon: Home, exact: true },
    { href: '/starter', label: 'Starter', icon: BookOpen, match: '/starter' },
    { href: '/dashboard/spoken-english', label: 'Spoken', icon: Mic, match: '/dashboard/spoken-english' },
    { href: '/dashboard/account', label: 'অ্যাকাউন্ট', icon: UserCheck, match: '/dashboard/account' },
];

export default function MobileBottomNav() {
    const pathname = usePathname() || '/';

    if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
        return null;
    }

    return (
        <nav
            aria-label="মোবাইল অ্যাপ ন্যাভিগেশন"
            className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-red-200/80 bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(15,23,42,0.08)] px-2 py-1.5"
        >
            <div className="mx-auto max-w-md grid grid-cols-4 gap-1">
                {ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = item.exact
                        ? pathname === item.href
                        : item.match
                          ? pathname.startsWith(item.match)
                          : pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-black transition touch-manipulation ${
                                active
                                    ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                                    : 'text-slate-600 hover:bg-red-50 hover:text-red-700'
                            }`}
                        >
                            <Icon size={16} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
