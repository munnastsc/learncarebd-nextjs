'use client';

import React, { createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Lock, Sparkles, CreditCard, ArrowLeft } from 'lucide-react';

interface SubscriptionContextType {
    isSubscribed: boolean;
    subscriptionEnd: string | null;
    hasExpired: boolean;
    plan: string | null;
    isTrial: boolean;
    activeProductIds: string[];
}

const SubscriptionContext = createContext<SubscriptionContextType>({
    isSubscribed: false,
    subscriptionEnd: null,
    hasExpired: true,
    plan: null,
    isTrial: true,
    activeProductIds: [],
});

export const useSubscription = () => useContext(SubscriptionContext);

interface SubscriptionGuardProps {
    children: React.ReactNode;
    isSubscribed: boolean;
    subscriptionEnd: string | null;
    hasExpired: boolean;
    plan: string | null;
    activeProductIds?: string[];
}

export default function SubscriptionGuard({
    children,
    isSubscribed,
    subscriptionEnd,
    hasExpired,
    plan,
    activeProductIds = [],
}: SubscriptionGuardProps) {
    const pathname = usePathname();
    const router = useRouter();

    const isTrial = !isSubscribed || hasExpired;
    const hasFullNavbar =
        pathname === '/dashboard' ||
        pathname === '/dashboard/spoken-english' ||
        pathname?.startsWith('/dashboard/spoken-english/academy-labs/view') ||
        pathname?.startsWith('/dashboard/spoken-english/phonics-books');

    const SubpageBrandBar = () => {
        if (hasFullNavbar) return null;
        return (
            <div className="bg-[#FAF9F6] text-slate-800 border-b border-slate-200 px-3 sm:px-4 py-1.5">
                <div className="mx-auto max-w-7xl flex items-center justify-between gap-2">
                    <Link href="/" className="flex items-center gap-2 group shrink-0">
                        <div className="bg-white px-2 py-0.5 rounded-lg shadow-xs border border-slate-200 flex items-center justify-center group-hover:scale-105 transition">
                            <img
                                src="/images/learncare-logo.png"
                                alt="LearnCare Academy"
                                className="h-6 sm:h-7 w-auto object-contain"
                            />
                        </div>
                        <span className="text-xs font-black tracking-wide text-slate-800 hidden sm:inline">
                            LearnCare Academy
                        </span>
                    </Link>

                    <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold overflow-x-auto no-scrollbar">
                        <Link href="/" className="shrink-0 whitespace-nowrap px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition">
                            হোম
                        </Link>
                        <Link href="/learn/foundations/sounds" className="shrink-0 whitespace-nowrap px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-700 transition">
                            Starter
                        </Link>
                        <Link href="/dashboard/spoken-english" className="shrink-0 whitespace-nowrap px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-teal-50 text-teal-700 transition">
                            Spoken Hub
                        </Link>
                        <Link href="/dashboard" className="shrink-0 whitespace-nowrap px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-violet-50 text-violet-700 transition">
                            IELTS Hub
                        </Link>
                        <Link href="/dashboard/account" className="shrink-0 whitespace-nowrap px-2 sm:px-2.5 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition">
                            অ্যাকাউন্ট
                        </Link>
                    </div>
                </div>
            </div>
        );
    };

    // Allow access to payment and account status pages without restriction
    if (pathname === '/dashboard/payment' || pathname === '/dashboard/account') {
        return (
            <SubscriptionContext.Provider value={{ isSubscribed, subscriptionEnd, hasExpired, plan, isTrial, activeProductIds }}>
                <SubpageBrandBar />
                {children}
            </SubscriptionContext.Provider>
        );
    }

    const handleLogout = async () => {
        // Clear student session cookie by calling standard logout or simply setting cookie expire
        document.cookie = 'student_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        router.push('/login');
    };

    const isIeltsRoute =
        pathname.startsWith('/dashboard/reading') ||
        pathname.startsWith('/dashboard/listening') ||
        pathname.startsWith('/dashboard/writing') ||
        pathname.startsWith('/dashboard/speaking') ||
        pathname.startsWith('/dashboard/band-predictor') ||
        pathname.startsWith('/dashboard/mock');

    const hasIeltsAccess =
        activeProductIds.includes('ielts_spoken') ||
        activeProductIds.includes('unlimited_chat') ||
        plan === 'ielts_spoken' ||
        plan === 'unlimited_chat';

    // If they have only non-IELTS packs and try to access IELTS route, ask to upgrade
    if (isSubscribed && !hasExpired && !hasIeltsAccess && isIeltsRoute) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center px-4 relative overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl" />

                <div className="w-full max-w-lg relative z-10">
                    <div className="bg-slate-900/70 backdrop-blur-2xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl text-center">
                        <div className="flex justify-center mb-6">
                            <div className="relative">
                                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-pink-600 to-indigo-500 blur opacity-40 animate-pulse" />
                                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-slate-950 border border-slate-800 text-indigo-400">
                                    <Lock size={28} />
                                </div>
                            </div>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-300 mb-4">
                            <Sparkles size={10} />
                            Upgrade Plan Required
                        </span>

                        <h2 className="text-2xl font-black text-white tracking-tight mb-3">
                            IELTS Feature ব্যবহার করতে আপগ্রেড করো!
                        </h2>

                        <p className="text-sm text-slate-300 leading-relaxed mb-6 font-medium">
                            তোমার অ্যাকাউন্টে বর্তমানে শুধুমাত্র **{plan === 'phonics' ? 'Phonics 4-Books' : 'Spoken English Pro'}** Plan-টি সক্রিয় আছে। IELTS-এর Reading, Listening, Writing, Speaking এবং মক Test Feature-গুলো ব্যবহার করতে দয়া করে তোমার Subscription Plan-টি **IELTS + Spoken English**-এ আপগ্রেড করো।
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <button
                                onClick={() => router.push('/dashboard/payment?required=ielts_spoken')}
                                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white hover:from-pink-500 hover:to-indigo-500 transition shadow-lg shadow-pink-500/20"
                            >
                                <CreditCard size={16} /> Plan আপগ্রেড করো
                            </button>

                            <button
                                onClick={() => router.push('/dashboard')}
                                className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-5 py-3 text-sm font-bold text-slate-400 hover:text-white hover:bg-slate-900 transition"
                            >
                                Dashboard-এ ফিরে যাও
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <SubscriptionContext.Provider value={{ isSubscribed, subscriptionEnd, hasExpired, plan, isTrial, activeProductIds }}>
            {/* Top Alert Banner for Free Trial / Guest Mode */}
            {isTrial &&
                !pathname?.startsWith('/dashboard/spoken-english/academy-labs/view') &&
                !pathname?.startsWith('/dashboard/spoken-english/phonics-books') && (
                <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 text-slate-800 px-3 sm:px-4 py-2 text-center text-xs font-bold flex flex-wrap items-center justify-center gap-2 sm:gap-3 relative z-50 border-b border-amber-200">
                    <span className="bg-amber-500/15 border border-amber-400/40 rounded-md px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-800">
                        Free Trial / Demo Mode
                    </span>
                    <span className="text-slate-700">
                        {hasExpired 
                          ? 'তোমার Subscription-এর মেয়াদ শেষ হয়ে গেছে! ফ্রি Mode-এ কেমব্রিজ Test ৯-১৫ ও Grammar Practice করতে পারবে।' 
                          : 'তুমি বর্তমানে ফ্রি ট্রায়াল Mode-এ আছো। কেমব্রিজ ১৬-২০ ও আনলিমিটেড এআই Feature Unlock করতে Subscription নাও।'}
                    </span>
                    <button 
                        onClick={() => router.push('/dashboard/payment')}
                        className="bg-amber-500 text-white px-3 py-1 rounded-lg font-black hover:bg-amber-600 transition text-[10px] shadow-xs"
                    >
                        Upgrade Now ↗
                    </button>
                </div>
            )}
            <SubpageBrandBar />
            {children}
        </SubscriptionContext.Provider>
    );
}
