'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Clock,
    CreditCard,
    GraduationCap,
    KeyRound,
    Lock,
    LogOut,
    Package,
    RefreshCw,
    Sparkles,
    Unlock,
    UserCheck,
} from 'lucide-react';
import { PRODUCT_CATALOG, type ProductId } from '../../../lib/productCatalog';

interface AccountMeResponse {
    loggedIn: boolean;
    user: {
        id: string;
        name: string | null;
        email: string;
        isSubscribed: boolean;
        plan: string | null;
        subscriptionEnd: string | null;
    } | null;
    activeProductIds?: ProductId[];
    entitlements?: Array<{
        id: string;
        productId: ProductId;
        status: 'ACTIVE' | 'PENDING' | 'EXPIRED';
        source: string;
        grantedAt: string;
        expiresAt: string | null;
        note?: string;
    }>;
    payments?: Array<{
        id: string;
        plan: ProductId;
        amount: number;
        transactionId: string;
        status: string;
        createdAt: string;
    }>;
    bookOrders?: Array<{
        id: string;
        bookTitle: string;
        quantity: number;
        totalAmount: number;
        status: string;
        digitalProductId: ProductId | null;
        digitalUnlocked: boolean;
        createdAt: string;
    }>;
    admissions?: Array<{
        id: string;
        admissionCode: string;
        courseTitle: string;
        fee: number;
        status: string;
        txId: string;
        createdAt: string;
    }>;
}

const ORDERED_SHOWCASE_IDS: ProductId[] = [
    'accent_reading_bundle',
    'starter_combo',
    'phonics',
    'ipa_phonetics',
    'how_to_read',
    'american_pronunciation',
    'oxford_3000',
    'spoken',
    'spoken_3m',
    'grammar_pro',
    'ielts_spoken',
    'ielts_spoken_3m',
    'unlimited_chat',
    'reading_pronunciation',
    'kids_english',
];

export default function StudentAccountPage() {
    const router = useRouter();
    const [data, setData] = useState<AccountMeResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [voucherCode, setVoucherCode] = useState('');
    const [redeeming, setRedeeming] = useState(false);
    const [redeemMsg, setRedeemMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

    const loadAccount = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/account/me', { cache: 'no-store' });
            const json = (await res.json()) as AccountMeResponse;
            setData(json);
        } catch {
            setData({ loggedIn: false, user: null });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAccount();
    }, []);

    const handleRedeem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!voucherCode.trim() || redeeming) return;
        setRedeeming(true);
        setRedeemMsg(null);
        try {
            const res = await fetch('/api/account/redeem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: voucherCode.trim() }),
            });
            const json = await res.json();
            if (!res.ok) {
                setRedeemMsg({ type: 'err', text: json.error || 'কোড সঠিক নয়।' });
            } else {
                setRedeemMsg({
                    type: 'ok',
                    text: `🎉 সফল হয়েছে! "${json.title}" এখন আপনার অ্যাকাউন্টে Unlock হয়েছে।`,
                });
                setVoucherCode('');
                await loadAccount();
            }
        } catch {
            setRedeemMsg({ type: 'err', text: 'নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।' });
        } finally {
            setRedeeming(false);
        }
    };

    const handleLogout = async () => {
        await fetch('/api/auth/login', { method: 'DELETE' });
        router.push('/login');
        router.refresh();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6 text-sm font-bold text-slate-500">
                অ্যাকাউন্ট তথ্য লোড হচ্ছে...
            </div>
        );
    }

    if (!data?.loggedIn || !data.user) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-4 py-14">
                <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-lg space-y-4">
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                        <Lock size={26} />
                    </div>
                    <h1 className="text-xl font-black text-slate-900">আপনার অ্যাকাউন্টে লগইন করুন</h1>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        আপনার কেনা কোর্স, পেন্ডিং পেমেন্ট স্ট্যাটাস, প্রিন্টেড বইয়ের সাথে ফ্রি ডিজিটাল প্যাক এবং সাবস্ক্রিপশন দেখতে লগইন করুন।
                    </p>
                    <div className="flex flex-col gap-2.5 pt-2">
                        <Link
                            href="/login?from=/dashboard/account"
                            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-3 text-sm font-black transition"
                        >
                            লগইন / অ্যাকাউন্ট তৈরি করুন →
                        </Link>
                        <Link
                            href="/dashboard/payment"
                            className="w-full rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 py-3 text-xs font-black transition"
                        >
                            নতুন কোর্স বা প্যাকেজ কিনুন
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const activeIds = new Set<ProductId>(data.activeProductIds || []);
    const pendingPayments = (data.payments || []).filter((p) => p.status === 'PENDING');
    const pendingBookOrders = (data.bookOrders || []).filter((b) => b.status === 'PENDING');
    const pendingAdmissions = (data.admissions || []).filter((a) => a.status === 'PENDING');

    const pendingProductIds = new Set<ProductId>();
    pendingPayments.forEach((p) => pendingProductIds.add(p.plan));
    pendingBookOrders.forEach((b) => {
        if (b.digitalProductId) pendingProductIds.add(b.digitalProductId);
    });
    if (pendingAdmissions.length > 0) pendingProductIds.add('reading_pronunciation');

    const hasAnyPending =
        pendingPayments.length > 0 || pendingBookOrders.length > 0 || pendingAdmissions.length > 0;

    const unlockedProductIds = ORDERED_SHOWCASE_IDS.filter((pid) => activeIds.has(pid));
    const lockedProductIds = ORDERED_SHOWCASE_IDS.filter((pid) => !activeIds.has(pid));
    const sortedProductIds = [...unlockedProductIds, ...lockedProductIds];

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-20">
            {/* Header — Crimson & Deep Navy Brand */}
            <div className="bg-gradient-to-r from-slate-950 via-[#220911] to-red-950 text-white px-4 sm:px-6 py-7 border-b border-red-900/40">
                <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-red-600/25 border border-red-400/40 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-red-200 mb-2">
                            <UserCheck size={12} /> Logged In · Student Learning App
                        </div>
                        <h1 className="text-xl sm:text-3xl font-black tracking-tight">
                            স্বাগতম, {data.user.name || data.user.email.split('@')[0]}!
                        </h1>
                        <p className="text-xs sm:text-sm text-red-200/80 mt-1">{data.user.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={loadAccount}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-bold text-white cursor-pointer transition"
                        >
                            <RefreshCw size={13} /> রিফ্রেশ
                        </button>
                        <Link
                            href="/dashboard/payment"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 px-3.5 py-2 text-xs font-black text-white shadow-md shadow-red-900/40 transition"
                        >
                            <CreditCard size={13} /> নতুন প্যাক কিনুন
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-rose-600/40 border border-white/15 px-3.5 py-2 text-xs font-bold text-slate-200 cursor-pointer transition"
                        >
                            <LogOut size={13} /> Logout
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-8">
                {/* Student Quick Start / Continue Learning Strip */}
                <section className="rounded-3xl border-2 border-red-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span className="inline-block rounded-full bg-red-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase">
                                {unlockedProductIds.length > 0 ? '⚡ দ্রুত শুরু করুন' : '🚀 ফ্রি দিয়ে শুরু করুন'}
                            </span>
                            <h2 className="text-base sm:text-xl font-black text-slate-900 mt-1">
                                {unlockedProductIds.length > 0
                                    ? `আপনার ${unlockedProductIds.length}টি আনলক করা কোর্স প্রস্তুত — ১ ক্লিকেই ক্লাসে যান`
                                    : 'আপনার শেখার পথ বেছে নিন অথবা ফ্রি প্রিভিউ শুরু করুন'}
                            </h2>
                        </div>
                        <Link
                            href="/study-plan"
                            className="rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-3.5 py-2 text-xs font-black transition"
                        >
                            ৩০-দিনের Roadmap →
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {(unlockedProductIds.length > 0
                            ? unlockedProductIds.slice(0, 4).map((pid) => ({
                                  title: PRODUCT_CATALOG[pid].title,
                                  sub: 'আনলকড · পড়তে ক্লিক করুন',
                                  href: PRODUCT_CATALOG[pid].href,
                                  active: true,
                              }))
                            : [
                                  { title: 'Starter ৩-প্যাকেজ', sub: 'Phonics, 44 IPA ও Reading', href: '/starter', active: true },
                                  { title: 'Rich Dad Poor Dad', sub: 'সম্পূর্ণ ফ্রি বই রিডিং', href: '/book-reading/rich-dad-poor-dad', active: true },
                                  { title: 'ফ্রি Level Test', sub: 'নিজের ইংরেজি লেভেল জানুন', href: '/level-test', active: false },
                                  { title: 'অল-প্যাকেজ মূল্য', sub: '৳১৪৯ থেকে লাইফটাইম', href: '/dashboard/payment', active: false },
                              ]
                        ).map((q) => (
                            <Link
                                key={q.title}
                                href={q.href}
                                className={`group rounded-2xl border p-3.5 transition flex flex-col justify-between gap-2 ${
                                    q.active
                                        ? 'border-red-300 bg-red-50/60 hover:bg-red-100/70'
                                        : 'border-slate-200 bg-[#FAF9F6] hover:border-red-300'
                                }`}
                            >
                                <div>
                                    <p className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-red-700 line-clamp-1">
                                        {q.title}
                                    </p>
                                    <p className="text-[11px] font-medium text-slate-600 mt-0.5 line-clamp-1">{q.sub}</p>
                                </div>
                                <span className="text-[11px] font-black text-red-700">খুলুন →</span>
                            </Link>
                        ))}
                    </div>
                </section>
                {/* Pending Notice Banner */}
                {hasAnyPending && (
                    <section className="rounded-3xl border-2 border-amber-300 bg-amber-50/90 p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <span className="h-9 w-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                                    <Clock size={18} />
                                </span>
                                <div>
                                    <h2 className="text-base sm:text-lg font-black text-amber-950">
                                        🟡 ভেরিফিকেশনের অপেক্ষায় (Pending — সাময়িক লকড 🔒)
                                    </h2>
                                    <p className="text-xs text-amber-800">
                                        আপনার পেমেন্ট/বই অর্ডার রিকোয়েস্ট আমাদের কাছে পৌঁছেছে। এডমিন কনফার্ম করা মাত্রই নিচের কোর্সগুলো অটো আনলক হয়ে যাবে!
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {pendingPayments.map((p) => {
                                const meta = PRODUCT_CATALOG[p.plan] || PRODUCT_CATALOG.spoken;
                                return (
                                    <div key={p.id} className="rounded-2xl bg-white border border-amber-200 p-4 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-black">
                                                <Lock size={10} /> Pending Approval
                                            </span>
                                            <p className="font-black text-sm text-slate-900 mt-1 truncate">{meta.titleBn}</p>
                                            <p className="text-[11px] text-slate-500 mt-0.5">
                                                TxID: <strong className="text-slate-700">{p.transactionId}</strong> · ৳{p.amount}
                                            </p>
                                        </div>
                                        <Link
                                            href={meta.href}
                                            className="shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-[11px] font-black text-slate-700"
                                        >
                                            ফ্রি প্রিভিউ
                                        </Link>
                                    </div>
                                );
                            })}

                            {pendingBookOrders.map((b) => (
                                <div key={b.id} className="rounded-2xl bg-white border border-amber-200 p-4 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-black">
                                            <Package size={10} /> Book Order Pending 🔒
                                        </span>
                                        <p className="font-black text-sm text-slate-900 mt-1 truncate">{b.bookTitle}</p>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            ৳{b.totalAmount} · কনফার্ম হলেই ফ্রি ডিজিটাল প্যাক আনলক হবে
                                        </p>
                                    </div>
                                </div>
                            ))}

                            {pendingAdmissions.map((a) => (
                                <div key={a.id} className="rounded-2xl bg-white border border-amber-200 p-4 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-black">
                                            <Clock size={10} /> Admission Pending 🔒
                                        </span>
                                        <p className="font-black text-sm text-slate-900 mt-1 truncate">{a.courseTitle}</p>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            Code: <strong>{a.admissionCode}</strong> · {a.txId}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* My Courses & Digital Packs Grid */}
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                                <GraduationCap size={22} className="text-indigo-600" />
                                আমার কোর্স, সাবস্ক্রিপশন ও ডিজিটাল বইসমূহ
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                আপনার অ্যাকাউন্টে আনলক করা প্যাকগুলো সরাসরি খুলুন; পেন্ডিং/লকড প্যাকগুলো থেকে ফ্রি প্রিভিউ বা আপগ্রেড করতে পারবেন।
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {sortedProductIds.map((pid) => {
                            const meta = PRODUCT_CATALOG[pid];
                            const isUnlocked = activeIds.has(pid);
                            const isPending = !isUnlocked && pendingProductIds.has(pid);

                            return (
                                <div
                                    key={pid}
                                    className={`rounded-3xl border p-5 flex flex-col justify-between transition shadow-2xs ${
                                        isUnlocked
                                            ? 'bg-white border-emerald-300 ring-1 ring-emerald-200'
                                            : isPending
                                              ? 'bg-amber-50/40 border-amber-300'
                                              : 'bg-white border-slate-200 opacity-95'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                                                    isUnlocked
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : isPending
                                                          ? 'bg-amber-100 text-amber-800'
                                                          : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {isUnlocked ? (
                                                    <>
                                                        <Unlock size={11} /> Active / আনলকড
                                                    </>
                                                ) : isPending ? (
                                                    <>
                                                        <Clock size={11} /> Pending 🔒
                                                    </>
                                                ) : (
                                                    <>
                                                        <Lock size={11} /> Locked
                                                    </>
                                                )}
                                            </span>
                                            <span className="text-[11px] font-black text-slate-500">
                                                ৳{meta.price} · {meta.billingLabel}
                                            </span>
                                        </div>

                                        <h3 className="text-base font-black text-slate-900 leading-snug">
                                            {meta.titleBn}
                                        </h3>
                                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                            {meta.descriptionBn}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center gap-2">
                                        {isUnlocked ? (
                                            <Link
                                                href={meta.href}
                                                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r ${meta.gradient} text-white py-2.5 text-xs font-black shadow-xs hover:brightness-105 transition`}
                                            >
                                                পড়া শুরু করুন <ArrowRight size={14} />
                                            </Link>
                                        ) : isPending ? (
                                            <Link
                                                href={meta.href}
                                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 py-2.5 text-xs font-black transition"
                                            >
                                                <BookOpen size={14} /> ফ্রি প্রিভিউ দেখুন (Approval Pending)
                                            </Link>
                                        ) : (
                                            <>
                                                <Link
                                                    href={meta.href}
                                                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-[#FAF9F6] hover:bg-slate-100 text-slate-700 py-2.5 text-xs font-bold transition"
                                                >
                                                    ফ্রি দেখুন
                                                </Link>
                                                <Link
                                                    href={
                                                        pid === 'reading_pronunciation'
                                                            ? '/courses/reading-pronunciation'
                                                            : `/dashboard/payment?plan=${pid}`
                                                    }
                                                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 text-xs font-black transition"
                                                >
                                                    <Sparkles size={13} /> আনলক ৳{meta.price}
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Book Code / Voucher Redemption */}
                <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-2xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="max-w-xl">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-[10px] font-black text-indigo-700 mb-2">
                                <KeyRound size={11} /> BOOK DIGITAL PACK REDEEM
                            </span>
                            <h2 className="text-lg sm:text-xl font-black text-slate-900">
                                প্রিন্টেড বইয়ের সাথে পাওয়া কোড দিয়ে ডিজিটাল প্যাক আনলক করুন
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                অফলাইনে/কুরিয়ারে Phonics ৪-বই বা অন্য কোনো বই কিনে ভেতরে কোড পেয়ে থাকলে এখানে লিখুন — সাথে সাথেই আপনার অ্যাকাউন্টে লাইফটাইম আনলক হয়ে যাবে! (Oxford 3000-এর Google Sheet কোড `/3000-words` পেজে রিডিম করলে অটো এই অ্যাকাউন্টে সেভ হবে।)
                            </p>
                        </div>

                        <form onSubmit={handleRedeem} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                            <input
                                type="text"
                                value={voucherCode}
                                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                placeholder="যেমন: LC-PHONICS-A1B2-C3D4"
                                className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 py-2.5 text-sm font-black tracking-wider text-slate-900 outline-none focus:border-indigo-500 min-w-[230px]"
                            />
                            <button
                                type="submit"
                                disabled={redeeming || !voucherCode.trim()}
                                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 text-xs sm:text-sm font-black cursor-pointer disabled:opacity-50 transition"
                            >
                                {redeeming ? 'যাচাই হচ্ছে...' : 'কোড আনলক করুন'}
                            </button>
                        </form>
                    </div>
                    {redeemMsg && (
                        <div
                            className={`mt-4 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold ${
                                redeemMsg.type === 'ok'
                                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                    : 'bg-rose-50 border border-rose-200 text-rose-700'
                            }`}
                        >
                            {redeemMsg.text}
                        </div>
                    )}
                </section>

                {/* Book Orders History */}
                {(data.bookOrders || []).length > 0 && (
                    <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-3">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                            <Package size={18} className="text-emerald-600" /> আমার প্রিন্টেড বইয়ের অর্ডারসমূহ
                        </h3>
                        <div className="divide-y divide-slate-100">
                            {(data.bookOrders || []).map((b) => (
                                <div key={b.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                                    <div>
                                        <p className="font-black text-slate-900">{b.bookTitle} (x{b.quantity})</p>
                                        <p className="text-xs text-slate-500">
                                            অর্ডার তারিখ: {new Date(b.createdAt).toLocaleDateString()} · ৳{b.totalAmount}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                                                b.digitalUnlocked
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-amber-100 text-amber-800'
                                            }`}
                                        >
                                            {b.status}
                                        </span>
                                        {b.digitalProductId && b.digitalUnlocked && (
                                            <Link
                                                href={PRODUCT_CATALOG[b.digitalProductId].href}
                                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-black"
                                            >
                                                <CheckCircle2 size={12} /> ফ্রি ডিজিটাল প্যাক খুলুন
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
