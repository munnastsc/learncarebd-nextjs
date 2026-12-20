'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
    ArrowLeft, Download, Award, CheckCircle2, Lock, Package,
    ShieldCheck, Truck, Sparkles
} from 'lucide-react';
import { SPOKEN_CURRICULUM_UNITS } from '../../../lib/spokenCurriculumData';
import type { CefrLevel } from '../../../lib/spokenCurriculumHelpers';

interface CertModule {
    id: string;
    label: string;
    bangla: string;
    color: string;
    badge: string;
    description: string;
    trackKind: 'spoken' | 'ielts';
    cefrLevel?: CefrLevel;
    requiredUnits?: number;
    requiredScore?: number;
    requiredStreak?: number;
}

const MODULES: CertModule[] = [
    {
        id: 'spoken_master_100',
        label: 'Complete Spoken Specialization (A1–C1 · 100 Units)',
        bangla: '১০০-ইউনিট সম্পূর্ণ স্পোকেন ইংলিশ গ্র্যাজুয়েশন',
        color: 'from-indigo-600 via-blue-700 to-emerald-600',
        badge: 'bg-indigo-100 text-indigo-800',
        trackKind: 'spoken',
        requiredUnits: 80,
        description: 'A1 থেকে C1 পর্যন্ত ৮০+ ইউনিট ও স্পিকিং অ্যাসেসমেন্ট সম্পন্ন',
    },
    {
        id: 'spoken_a1',
        label: 'Course 1 Certificate · A1 Beginner Foundation',
        bangla: 'কোর্স ১ (A1 বেসিক): শব্দ, POS ও ছোট বাক্য গঠন',
        color: 'from-emerald-500 to-teal-600',
        badge: 'bg-emerald-100 text-emerald-700',
        trackKind: 'spoken',
        cefrLevel: 'A1',
        requiredUnits: 15,
        description: 'A1-এর ১৫+ ইউনিট (শব্দ, POS, SVO ও পরিচয়) সম্পন্ন',
    },
    {
        id: 'spoken_a2',
        label: 'Course 2 Certificate · A2 Elementary Communicator',
        bangla: 'কোর্স ২ (A2): ৯-টেন্স SVO ও বাস্তব জীবন',
        color: 'from-sky-500 to-blue-600',
        badge: 'bg-sky-100 text-sky-700',
        trackKind: 'spoken',
        cefrLevel: 'A2',
        requiredUnits: 15,
        description: 'A2-এর ১৫+ ইউনিট সম্পন্ন',
    },
    {
        id: 'spoken_b1',
        label: 'Course 3 Certificate · B1 Intermediate Speaker',
        bangla: 'কোর্স ৩ (B1): ১২ টেন্স, MPTW ও অফিস ফ্লুয়েন্সি',
        color: 'from-indigo-500 to-violet-600',
        badge: 'bg-indigo-100 text-indigo-700',
        trackKind: 'spoken',
        cefrLevel: 'B1',
        requiredUnits: 15,
        description: 'B1-এর ১৫+ ইউনিট সম্পন্ন',
    },
    {
        id: 'spoken_b2',
        label: 'Course 4 Certificate · B2 Upper-Intermediate Fluency',
        bangla: 'কোর্স ৪ (B2): কজেটিভ, প্যাসিভ, কন্ডিশনাল ও Phrasal',
        color: 'from-amber-500 to-orange-600',
        badge: 'bg-amber-100 text-amber-800',
        trackKind: 'spoken',
        cefrLevel: 'B2',
        requiredUnits: 15,
        description: 'B2-এর ১৫+ ইউনিট সম্পন্ন',
    },
    {
        id: 'spoken_c1',
        label: 'Course 5 Certificate · C1 Executive & Debate Mastery',
        bangla: 'কোর্স ৫ (C1): ইডিয়ম, ডিপ্লোম্যাসি ও ইন্টারভিউ মাস্টারি',
        color: 'from-rose-500 to-pink-600',
        badge: 'bg-rose-100 text-rose-700',
        trackKind: 'spoken',
        cefrLevel: 'C1',
        requiredUnits: 15,
        description: 'C1-এর ১৫+ ইউনিট সম্পন্ন',
    },
    {
        id: 'spoken',
        label: '7-Day Spoken Streak Badge',
        bangla: '৭ দিন টানা স্পোকেন প্র্যাকটিস সার্টিফিকেট',
        color: 'from-teal-500 to-cyan-600',
        badge: 'bg-teal-100 text-teal-700',
        trackKind: 'ielts',
        requiredStreak: 7,
        description: '৭ দিন ধারাবাহিকভাবে Spoken English প্র্যাকটিস সম্পন্ন',
    },
    {
        id: 'reading',
        label: 'IELTS Reading Practice',
        bangla: 'আইইএলটিএস রিডিং প্র্যাকটিস',
        color: 'from-emerald-500 to-teal-600',
        badge: 'bg-emerald-100 text-emerald-700',
        trackKind: 'ielts',
        requiredScore: 70,
        description: 'Cambridge Reading Tests (৩টি ৭০%+) সম্পন্ন',
    },
    {
        id: 'listening',
        label: 'IELTS Listening Practice',
        bangla: 'আইইএলটিএস লিসেনিং প্র্যাকটিস',
        color: 'from-blue-500 to-indigo-600',
        badge: 'bg-blue-100 text-blue-700',
        trackKind: 'ielts',
        requiredScore: 70,
        description: 'Cambridge Listening Tests (৩টি ৭০%+) সম্পন্ন',
    },
    {
        id: 'speaking',
        label: 'IELTS Speaking',
        bangla: 'আইইএলটিএস স্পিকিং',
        color: 'from-rose-500 to-pink-600',
        badge: 'bg-rose-100 text-rose-700',
        trackKind: 'ielts',
        requiredScore: 6,
        description: 'IELTS Speaking Practice-এ Band 6+ অর্জন',
    },
    {
        id: 'writing',
        label: 'IELTS Writing',
        bangla: 'আইইএলটিএস রাইটিং',
        color: 'from-violet-500 to-purple-600',
        badge: 'bg-violet-100 text-violet-700',
        trackKind: 'ielts',
        requiredScore: 6,
        description: 'IELTS Writing Evaluation-এ Band 6+ অর্জন',
    },
    {
        id: 'vocabulary',
        label: 'Vocabulary Builder',
        bangla: 'ভোকাবুলারি বিল্ডার',
        color: 'from-amber-500 to-orange-600',
        badge: 'bg-amber-100 text-amber-700',
        trackKind: 'ielts',
        requiredScore: 80,
        description: 'Vocabulary Quiz-এ ৮০%+ অর্জন',
    },
];

function getModuleProgress(
    mod: CertModule,
    completedUnitIds: string[],
): { unlocked: boolean; progressText: string } {
    if (typeof window === 'undefined') return { unlocked: false, progressText: '0%' };
    try {
        if (mod.trackKind === 'spoken') {
            if (mod.cefrLevel) {
                const levelUnitIds = SPOKEN_CURRICULUM_UNITS.filter(u => u.level === mod.cefrLevel).map(u => u.id);
                const count = levelUnitIds.filter(id => completedUnitIds.includes(id)).length;
                const req = mod.requiredUnits || 15;
                return {
                    unlocked: count >= req,
                    progressText: `${count}/${req} ইউনিট সম্পন্ন`,
                };
            }
            const totalDone = completedUnitIds.length;
            const req = mod.requiredUnits || 80;
            return {
                unlocked: totalDone >= req,
                progressText: `${totalDone}/${req} ইউনিট সম্পন্ন`,
            };
        }

        if (mod.id === 'spoken') {
            const days: string[] = JSON.parse(localStorage.getItem('spoken_streak_days') || '[]');
            const req = mod.requiredStreak || 7;
            return { unlocked: days.length >= req, progressText: `${days.length}/${req} দিন` };
        }
        if (mod.id === 'vocabulary') {
            const best = parseInt(localStorage.getItem('vocab_quiz_best') || '0', 10);
            const req = mod.requiredScore || 80;
            return { unlocked: best >= req, progressText: `সর্বোচ্চ ${best}%` };
        }
        if (mod.id === 'reading' || mod.id === 'listening') {
            const raw = localStorage.getItem('practice_attempts');
            const items = raw ? JSON.parse(raw) : [];
            const relevant = items.filter((a: { module: string; percentage: number }) =>
                a.module?.toLowerCase().includes(mod.id) && a.percentage >= (mod.requiredScore || 70),
            );
            return { unlocked: relevant.length >= 3, progressText: `${relevant.length}/3 টেস্ট` };
        }
        if (mod.id === 'speaking') {
            const raw = localStorage.getItem('speaking_attempts');
            const items = raw ? JSON.parse(raw) : [];
            const maxBand = items.reduce((m: number, a: { band: number }) => Math.max(m, a.band || 0), 0);
            return { unlocked: maxBand >= (mod.requiredScore || 6), progressText: `সর্বোচ্চ Band ${maxBand}` };
        }
        if (mod.id === 'writing') {
            const raw = localStorage.getItem('writing_attempts');
            const items = raw ? JSON.parse(raw) : [];
            const maxBand = items.reduce((m: number, a: { band: number }) => Math.max(m, a.band || 0), 0);
            return { unlocked: maxBand >= (mod.requiredScore || 6), progressText: `সর্বোচ্চ Band ${maxBand}` };
        }
    } catch { /* ignore */ }
    return { unlocked: false, progressText: 'চলমান' };
}

function CertificateCard({
    name,
    module: mod,
    date,
    certCode,
}: {
    name: string;
    module: CertModule;
    date: string;
    certCode: string;
}) {
    return (
        <div
            id="cert-print"
            style={{ fontFamily: 'Georgia, serif' }}
            className={`relative w-full max-w-3xl mx-auto bg-gradient-to-br ${mod.color} rounded-3xl p-1.5 shadow-2xl`}
        >
            <div className="bg-white rounded-[20px] p-4 sm:p-10 text-center relative overflow-hidden border border-amber-200">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-sans font-black uppercase tracking-widest text-slate-400 mb-4">
                    <span>LearnCare Academy · Official Credential</span>
                    <span className="text-indigo-700 font-mono">ID: {certCode}</span>
                </div>

                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br ${mod.color} shadow-lg mb-3`}>
                    <Award size={32} className="text-white" />
                </div>

                <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-1">
                    Certificate of Completion
                </h1>
                <p className="text-xs sm:text-sm font-sans font-semibold text-slate-500 mb-5">
                    সফলভাবে কোর্স সম্পন্ন করার আনুষ্ঠানিক স্বীকৃতিপত্র
                </p>

                <div className="border-t border-b border-slate-200 py-4 sm:py-5 mb-5">
                    <p className="text-xs font-sans uppercase tracking-wider text-slate-400 mb-1">This is proudly presented to</p>
                    <p className="text-2xl sm:text-4xl font-black text-slate-900 break-words">{name || 'Student Full Name'}</p>
                </div>

                <p className="text-base sm:text-xl font-black text-indigo-900 mb-1">{mod.label}</p>
                <p className="text-xs sm:text-sm font-sans font-semibold text-slate-600 mb-5">{mod.bangla} · {mod.description}</p>

                <div className={`inline-flex items-center gap-2 rounded-full px-5 py-2 bg-gradient-to-r ${mod.color} text-white text-xs sm:text-sm font-sans font-bold shadow-md`}>
                    <ShieldCheck size={16} />
                    Verified · LearnCare Academy (learncarebd.com)
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100 flex flex-wrap justify-between items-end gap-4 text-xs font-sans text-slate-500 text-left">
                    <div>
                        <p className="font-black text-slate-800 border-b border-slate-400 pb-0.5 mb-1">Academic Director</p>
                        <p>LearnCare Academy · Dhaka</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] uppercase font-bold text-slate-400">Issued On</p>
                        <p className="font-black text-slate-800">{date}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CertificatePage() {
    const [name, setName] = useState('');
    const [selectedMod, setSelectedMod] = useState<string>('spoken_master_100');
    const [completedUnits, setCompletedUnits] = useState<string[]>([]);
    const printRef = useRef<HTMLDivElement>(null);

    // Hardcopy courier order form state
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [zone, setZone] = useState<'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');
    const [txId, setTxId] = useState('');
    const [submittingOrder, setSubmittingOrder] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
    const [orderError, setOrderError] = useState('');

    useEffect(() => {
        try {
            const done = JSON.parse(localStorage.getItem('spoken_completed_units_v1') || '[]');
            if (Array.isArray(done)) setCompletedUnits(done);
        } catch { /* ignore */ }
    }, []);

    const progressMap = useMemo(() => {
        const map: Record<string, { unlocked: boolean; progressText: string }> = {};
        for (const m of MODULES) {
            map[m.id] = getModuleProgress(m, completedUnits);
        }
        return map;
    }, [completedUnits]);

    const unlockedList = MODULES.filter(m => progressMap[m.id]?.unlocked);
    const activeMod = MODULES.find(m => m.id === selectedMod) || MODULES[0];
    const isActiveUnlocked = Boolean(progressMap[activeMod.id]?.unlocked);

    const today = new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
    const certCode = useMemo(() => {
        const cleanSlug = activeMod.id.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        const nameHash = (name.trim().length * 137 + completedUnits.length * 41 + 1024) % 9999;
        return `LC-${cleanSlug}-${String(nameHash).padStart(4, '0')}`;
    }, [activeMod.id, name, completedUnits.length]);

    function handlePrint() {
        const content = printRef.current?.innerHTML;
        if (!content) return;
        const win = window.open('', '_blank');
        if (!win) return;
        win.document.write(`
            <html><head><title>LearnCare Certificate</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet">
            <style>
                body { margin: 0; padding: 32px; background: white; display: flex; justify-content: center; }
                @media print { body { padding: 0; } @page { size: landscape; margin: 10mm; } }
                * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            </style>
            </head><body>${content}</body></html>
        `);
        win.document.close();
        win.focus();
        setTimeout(() => { win.print(); win.close(); }, 500);
    }

    async function handleCourierOrder(e: React.FormEvent) {
        e.preventDefault();
        setOrderError('');
        setOrderSuccess(null);
        if (!name.trim() || !phone.trim() || !address.trim()) {
            setOrderError('সার্টিফিকেটের নাম, ফোন নম্বর এবং কুরিয়ারের পূর্ণ ঠিকানা লিখুন।');
            return;
        }
        setSubmittingOrder(true);
        try {
            const res = await fetch('/api/certificate-orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentName: name.trim(),
                    certificateTitle: activeMod.label,
                    certificateCode: certCode,
                    phone: phone.trim(),
                    address: address.trim(),
                    zone,
                    txId: txId.trim() || 'Cash on Delivery',
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                setOrderError(data.error || 'অর্ডার সাবমিট করা যায়নি।');
            } else {
                setOrderSuccess(`অভিনন্দন! আপনার হার্ডকপি সার্টিফিকেট অর্ডার গৃহীত হয়েছে (ID: ${certCode})। আমরা কুরিয়ারে পাঠিয়ে কল দিয়ে জানাব।`);
                setTxId('');
            }
        } catch {
            setOrderError('নেটওয়ার্ক ত্রুটি — আবার চেষ্টা করুন।');
        } finally {
            setSubmittingOrder(false);
        }
    }

    const courierFee = zone === 'inside_dhaka' ? 350 : 450;

    return (
        <div className="min-h-screen bg-[#FAF9F6] pb-16 sm:pb-20">
            <div className="border-b border-slate-200 bg-white px-4 sm:px-5 py-3 sm:py-4 shadow-2xs sticky top-0 z-20">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-3">
                        <Link href="/dashboard/spoken-english" className="rounded-xl bg-slate-100 hover:bg-slate-200 p-2 text-slate-700 transition">
                            <ArrowLeft size={18} />
                        </Link>
                        <div>
                            <h1 className="text-base sm:text-lg font-black text-slate-900">Verified Certificates & Hardcopy Courier</h1>
                            <p className="text-[11px] text-slate-500">কোর্স শেষ করে ডিজিটাল PDF ডাউনলোড বা প্রিন্টেড হার্ডকপি বাসায় নিন</p>
                        </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
                        Unlocked: {unlockedList.length}/{MODULES.length}
                    </span>
                </div>
            </div>

            <div className="mx-auto max-w-5xl px-4 sm:px-6 py-7 space-y-8">
                {/* Modules grid */}
                <div>
                    <h2 className="mb-3 text-sm sm:text-base font-black text-slate-900">১. আপনার সার্টিফিকেট ট্র্যাক ও অগ্রগতি:</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {MODULES.map(mod => {
                            const prog = progressMap[mod.id] || { unlocked: false, progressText: '0%' };
                            const done = prog.unlocked;
                            const isSelected = selectedMod === mod.id;
                            return (
                                <button
                                    key={mod.id}
                                    type="button"
                                    onClick={() => setSelectedMod(mod.id)}
                                    className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                                        done
                                            ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-white hover:shadow-md'
                                            : 'border-slate-200 bg-white hover:border-indigo-300'
                                    } ${isSelected ? 'ring-2 ring-indigo-600 shadow-sm' : ''}`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${mod.color}`}>
                                            {done ? <Award size={18} className="text-white" /> : <Lock size={15} className="text-white/90" />}
                                        </div>
                                        {done ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                                                <CheckCircle2 size={12} /> Unlocked
                                            </span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                                                {prog.progressText}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs sm:text-sm font-black text-slate-900 leading-snug">{mod.label}</p>
                                    <p className="text-[11px] text-slate-600 mt-1">{mod.bangla}</p>
                                    <p className="text-[10px] text-slate-400 mt-1">{mod.description}</p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Live Certificate Preview & Hardcopy Order Panel */}
                <div className="space-y-5 bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="flex-1 min-w-[230px]">
                            <label className="block text-xs font-black text-slate-700 mb-1.5">
                                ২. সার্টিফিকেটে আপনার যে নাম প্রিন্ট/ডাউনলোড হবে:
                            </label>
                            <input
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="আপনার পূর্ণ ইংরেজি নাম লিখুন (যেমন: MD. HASAN MIAH)"
                                className="w-full rounded-xl border-2 border-slate-200 bg-[#FAF9F6] px-4 py-2.5 text-sm font-bold outline-none focus:border-indigo-500 transition"
                            />
                        </div>

                        {isActiveUnlocked ? (
                            <button
                                type="button"
                                onClick={handlePrint}
                                disabled={!name.trim()}
                                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-black text-white disabled:opacity-40 cursor-pointer transition shadow-md"
                            >
                                <Download size={16} /> ডিজিটাল PDF ডাউনলোড / প্রিন্ট
                            </button>
                        ) : (
                            <Link
                                href="/dashboard/spoken-english"
                                className="inline-flex items-center gap-2 rounded-xl bg-amber-100 hover:bg-amber-200 px-5 py-3 text-xs sm:text-sm font-black text-amber-950 transition"
                            >
                                <Lock size={15} /> আনলক করতে কোর্স সম্পন্ন করুন ({progressMap[activeMod.id]?.progressText})
                            </Link>
                        )}
                    </div>

                    {/* Preview (marked SAMPLE WATERMARK if still locked so students see what they are earning!) */}
                    <div className="relative">
                        {!isActiveUnlocked && (
                            <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-bold text-amber-900 flex items-center gap-2">
                                <Sparkles size={14} /> প্রিভিউ মোড: নির্ধারিত ইউনিট বা টেস্ট সম্পন্ন করলেই অফিশিয়াল ডাউনলোড ও হার্ডকপি আনলক হয়ে যাবে!
                            </div>
                        )}
                        <div ref={printRef} className={!isActiveUnlocked ? 'opacity-80' : ''}>
                            <CertificateCard name={name} module={activeMod} date={today} certCode={certCode} />
                        </div>
                    </div>

                    {/* Hardcopy Courier Request Form */}
                    <div className="pt-6 border-t border-slate-200">
                        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 sm:p-7 space-y-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-0.5 text-[10px] font-black text-amber-200">
                                        <Truck size={12} /> HARDCOPY COURIER DELIVERY
                                    </span>
                                    <h3 className="text-lg sm:text-xl font-black mt-1.5">
                                        প্রিন্টেড গোল্ড-সিল হার্ডকপি সার্টিফিকেট অর্ডার করুন
                                    </h3>
                                    <p className="text-xs text-slate-300 mt-1">
                                        প্রিমিয়াম ৩০০ জিএসএম আর্ট পেপার + গোল্ড ফয়েল সিল + অফিশিয়াল স্বাক্ষরসহ আপনার বাসার ঠিকানায় কুরিয়ার।
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-right">
                                    <p className="text-[10px] font-bold text-slate-300">সার্টিফিকেট প্রিন্ট + কুরিয়ার ফি</p>
                                    <p className="text-2xl font-black text-amber-300">৳{courierFee}</p>
                                </div>
                            </div>

                            {!isActiveUnlocked ? (
                                <p className="rounded-2xl bg-white/10 border border-white/15 p-4 text-xs sm:text-sm font-bold text-amber-200">
                                    🔒 হার্ডকপি অর্ডার করার জন্য নির্বাচিত সার্টিফিকেট ট্র্যাকটি প্রথমে আনলক করুন ({progressMap[activeMod.id]?.progressText})।
                                </p>
                            ) : (
                                <form onSubmit={handleCourierOrder} className="grid sm:grid-cols-2 gap-3.5 text-slate-900">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-300 mb-1">ডেলিভারি এলাকা *</label>
                                        <select
                                            value={zone}
                                            onChange={(e) => setZone(e.target.value as 'inside_dhaka' | 'outside_dhaka')}
                                            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none"
                                        >
                                            <option value="inside_dhaka">ঢাকা সিটির ভেতরে — ৳৩৫০</option>
                                            <option value="outside_dhaka">ঢাকার বাইরে (সারাদেশ কুরিয়ার) — ৳৪৫০</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-300 mb-1">মোবাইল নম্বর *</label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="01XXXXXXXXX"
                                            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-[11px] font-bold text-slate-300 mb-1">পূর্ণ কুরিয়ার ঠিকানা (বাসা/রোড/থানা/জেলা) *</label>
                                        <input
                                            type="text"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="বাসা #, রোড #, এলাকা, থানা, জেলা..."
                                            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-300 mb-1">বিকাশ/নগদ TxID (অথবা খালি রাখলে ক্যাশ অন ডেলিভারি)</label>
                                        <input
                                            type="text"
                                            value={txId}
                                            onChange={(e) => setTxId(e.target.value)}
                                            placeholder="TxID লিখুন অথবা Cash on Delivery"
                                            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold outline-none"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button
                                            type="submit"
                                            disabled={submittingOrder}
                                            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs sm:text-sm shadow-md hover:brightness-105 cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
                                        >
                                            <Package size={16} />
                                            {submittingOrder ? 'অর্ডার পাঠানো হচ্ছে...' : `হার্ডকপি অর্ডার কনফার্ম করুন (৳${courierFee})`}
                                        </button>
                                    </div>
                                    {orderError && (
                                        <p className="sm:col-span-2 text-xs font-bold text-rose-300">{orderError}</p>
                                    )}
                                    {orderSuccess && (
                                        <p className="sm:col-span-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-3 text-xs sm:text-sm font-bold text-emerald-200">
                                            🎉 {orderSuccess}
                                        </p>
                                    )}
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
