'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import Navbar from '../../../components/Navbar';
import { useSubscription } from '../../../components/SubscriptionGuard';
import SpokenUnitPlayer from '../../../components/SpokenUnitPlayer';
import SpokenPracticeArena from '../../../components/SpokenPracticeArena';
import TenseMatrixStudio from '../../../components/TenseMatrixStudio';
import OxfordConversationStudio from '../../../components/OxfordConversationStudio';
import Fluency500Studio from '../../../components/Fluency500Studio';
import { CEFR_LEVELS, SPOKEN_CURRICULUM_UNITS } from '../../../lib/spokenCurriculumData';
import {
    type CefrLevel,
    type SpokenCurriculumUnit,
    getCefrStats,
    getCurriculumTotals,
    isUnitAccessible,
} from '../../../lib/spokenCurriculumHelpers';
import {
    ArrowLeft, ArrowUpRight, Radio, MessageSquare, Library, Pencil, PenLine,
    SpellCheck, BookOpen, Zap, Flame, Trophy, Sparkles, Award, Layers,
    CheckCircle2, Target, Play, AlertTriangle, Mic, Repeat, Lock, Volume2, Compass
} from 'lucide-react';

type HubView = 'path' | 'fluency' | 'tense' | 'oxford' | 'practice' | 'missions' | 'labs';

export default function SpokenEnglishDashboard() {
    const { isTrial, plan } = useSubscription();

    const [activeView, setActiveView] = useState<HubView>('path');
    const [selectedCefr, setSelectedCefr] = useState<CefrLevel | 'ALL'>('A1');
    const [activeUnit, setActiveUnit] = useState<SpokenCurriculumUnit | null>(null);
    const [upgradePromptUnit, setUpgradePromptUnit] = useState<SpokenCurriculumUnit | null>(null);

    const [streak, setStreak] = useState(1);
    const [xp, setXp] = useState(0);
    const [completedUnits, setCompletedUnits] = useState<string[]>([]);
    const [unitMasteryMap, setUnitMasteryMap] = useState<Record<string, string[]>>({});
    const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});
    const [toolSearch, setToolSearch] = useState('');

    const refreshMasteryMap = () => {
        try {
            const raw = localStorage.getItem('spoken_unit_mastery_v1');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') setUnitMasteryMap(parsed);
            }
        } catch { /* ignore */ }
    };

    useEffect(() => {
        try {
            const today = new Date().toISOString().slice(0, 10);
            const days: string[] = JSON.parse(localStorage.getItem('spoken_streak_days') || '[]');
            let s = 0;
            const d = new Date(today);
            while (true) {
                const key = d.toISOString().slice(0, 10);
                if (!days.includes(key)) break;
                s++;
                d.setDate(d.getDate() - 1);
            }
            setStreak(s === 0 ? 1 : s);
        } catch {
            setStreak(1);
        }

        const storedXp = Number(localStorage.getItem('spoken_xp') || 120);
        setXp(storedXp);

        try {
            const done = JSON.parse(localStorage.getItem('spoken_completed_units_v1') || '[]');
            if (Array.isArray(done)) setCompletedUnits(done);
        } catch { /* ignore */ }

        refreshMasteryMap();

        try {
            const todayStr = new Date().toISOString().slice(0, 10);
            const storedMissions = JSON.parse(localStorage.getItem(`daily_missions_${todayStr}`) || '{}');
            setCompletedMissions(storedMissions);
        } catch { /* ignore */ }

        try {
            const tab = new URLSearchParams(window.location.search).get('tab');
            if (tab === 'fluency' || tab === 'tense' || tab === 'oxford' || tab === 'practice' || tab === 'missions' || tab === 'labs') {
                setActiveView(tab);
            }
        } catch { /* ignore */ }
    }, []);

    const cefrStats = useMemo(() => getCefrStats(SPOKEN_CURRICULUM_UNITS, completedUnits), [completedUnits]);
    const curriculumTotals = useMemo(() => getCurriculumTotals(SPOKEN_CURRICULUM_UNITS), []);

    const handleEarnXp = (amount: number) => {
        if (amount <= 0) return;
        setXp(prev => {
            const next = prev + amount;
            localStorage.setItem('spoken_xp', String(next));
            return next;
        });
    };

    const handleUnitComplete = (unitId: string, xpEarned: number) => {
        setCompletedUnits(prev => {
            const next = prev.includes(unitId) ? prev : [...prev, unitId];
            localStorage.setItem('spoken_completed_units_v1', JSON.stringify(next));
            return next;
        });
        setXp(prev => {
            const next = prev + xpEarned;
            localStorage.setItem('spoken_xp', String(next));
            return next;
        });
        try {
            const today = new Date().toISOString().slice(0, 10);
            const days: string[] = JSON.parse(localStorage.getItem('spoken_streak_days') || '[]');
            if (!days.includes(today)) {
                localStorage.setItem('spoken_streak_days', JSON.stringify([...days, today]));
                setStreak(s => Math.max(1, s));
            }
        } catch { /* ignore */ }
    };

    const toggleMission = (id: string) => {
        const todayStr = new Date().toISOString().slice(0, 10);
        const updated = { ...completedMissions, [id]: !completedMissions[id] };
        setCompletedMissions(updated);
        localStorage.setItem(`daily_missions_${todayStr}`, JSON.stringify(updated));
        if (updated[id]) {
            const nextXp = xp + 25;
            setXp(nextXp);
            localStorage.setItem('spoken_xp', String(nextXp));
        }
    };

    const dailyMissions = [
        {
            id: 'm_a1_unit',
            title: 'আজকের ১টি A1–C1 ইন্টারেক্টিভ ইউনিট (শব্দ + বাক্য তৈরি + স্পিকিং) শেষ করুন',
            link: '#curriculum-path',
            icon: '🚀',
            actionText: 'কোর্স পথে যান',
            opensPath: true,
        },
        {
            id: 'm_words_pos',
            title: 'POS Explorer-এ আজ ১০টি নতুন Verb ও Adjective-এর V1–V5 ও অডিও শুনুন',
            link: '/dashboard/spoken-english/words',
            icon: '📚',
            actionText: 'শব্দ ভান্ডার',
        },
        {
            id: 'm_3000',
            title: 'Oxford 3000+ অ্যাপে আজকের ডেইলি ১০ শব্দ ও ২ লাইন কনভারসেশন প্র্যাকটিস করুন',
            link: '/3000-words',
            icon: '📘',
            actionText: '3000 Words',
        },
        {
            id: 'm_conv',
            title: '৫০টি বাস্তব পরিস্থিতির মধ্য থেকে ১টি রোলপ্লে ডায়ালগ মাইকে বলুন',
            link: '/dashboard/spoken-english/conversations',
            icon: '🎭',
            actionText: 'রোলপ্লে ল্যাব',
        },
        {
            id: 'm_online_test_100',
            title: '১০০ নম্বরের মেগা অনলাইন টেস্ট (টেন্স ও মোডাল ভার্বস) দিয়ে দুর্বলতা যাচাই করুন',
            link: '/dashboard/spoken-english/online-test',
            icon: '🏆',
            actionText: '১০০ নং টেস্ট',
        },
        {
            id: 'm_headway',
            title: 'Headway অডিও শুনে ডিকটেশন ও শ্যাডোয়িং প্র্যাকটিস করুন',
            link: '/dashboard/spoken-english/headway',
            icon: '🎧',
            actionText: 'অডিও ল্যাব',
        },
    ];

    const completedMissionCount = Object.values(completedMissions).filter(Boolean).length;

    const organizedLabs = [
        {
            group: 'শব্দ ও বাক্য ভিত্তি (A1–A2)',
            items: [
                {
                    title: 'POS & Spoken Vocabulary (3,600+ Words)',
                    desc: 'Noun, Verb (V1–V5), Adjective, Adverb, Preposition ও Phrasal Verb অডিওসহ।',
                    href: '/dashboard/spoken-english/words',
                    icon: <BookOpen className="text-indigo-600" size={22} />,
                    badge: 'POS + AUDIO',
                },
                {
                    title: 'Preposition ১০০-শীট ভিজ্যুয়াল মাস্টারবুক',
                    desc: 'চিত্র, ডায়াগ্রাম ও বাংলা বিভক্তিসহ ১০০টি সম্পূর্ণ A4 ভিজ্যুয়াল প্রিপোজিশন শিট।',
                    href: '/dashboard/spoken-english/preposition-sheets',
                    icon: <Layers className="text-violet-600" size={22} />,
                    badge: '100 A4 SHEETS',
                },
                {
                    title: '১০০টি বাস্তব নেটিভ এক্সপ্রেশন ও সংলাপ শীট',
                    desc: 'দৈনন্দিন কথা, অফিস, আবেগ, টাকা ও সময়ের সেরা ১০০ ইডিয়ম + ফ্ল্যাশকার্ড + মাইক।',
                    href: '/dashboard/spoken-english/expressions-100',
                    icon: <Sparkles className="text-rose-600" size={22} />,
                    badge: '100 IDIOMS',
                },
                {
                    title: 'Oxford 3000+ Smart Studio',
                    desc: 'ব্রিটিশ অডিও, ডেইলি ১০ শব্দ, SRS রিভিশন ও ২ লাইনের কনভারসেশন অ্যাপ।',
                    href: '/3000-words',
                    icon: <Sparkles className="text-teal-600" size={22} />,
                    badge: 'APP MODULE',
                },
                {
                    title: 'বাক্য গঠনের ২৪টি সূত্র (Bangla ↔ English)',
                    desc: 'S+V+O, MPTW ফর্মুলা ও ধাপে ধাপে অনুবাদ ইঞ্জিন।',
                    href: '/dashboard/spoken-english/patterns',
                    icon: <Layers className="text-amber-600" size={22} />,
                    badge: '24 FORMULAS',
                },
                {
                    title: 'Headway 4B Audio & Dictation',
                    desc: 'ব্রিটিশ অডিও ট্র্যাক শুনে ডিকটেশন ও শ্যাডোয়িং অনুশীলন।',
                    href: '/dashboard/spoken-english/headway',
                    icon: <Radio className="text-sky-600" size={22} />,
                    badge: 'AUDIO LAB',
                },
            ],
        },
        {
            group: 'বিস্তারিত স্ট্রাকচার, গ্রামার ও পরীক্ষা (B1–B2)',
            items: [
                {
                    title: '১৫-লেসনের ফ্ল্যাগশিপ Spoken Mastery',
                    desc: 'প্রতি লেসনে ২০ ডায়ালগ, ১০০ প্রশ্নোত্তর, ১০০ ভ্যারিয়েশন ও গল্প।',
                    href: '/dashboard/spoken-english/lessons',
                    icon: <Compass className="text-indigo-600" size={22} />,
                    badge: 'DEEP DRILLS',
                },
                {
                    title: 'Causative Verbs Master Lab',
                    desc: 'Make, Have, Get, Let, Help — ৬০টি সহজ বাক্য ও ৮টি প্র্যাকটিস সেশন।',
                    href: '/dashboard/spoken-english/causative-verbs',
                    icon: <Zap className="text-cyan-600" size={22} />,
                    badge: '8 SESSIONS',
                },
                {
                    title: 'Spoken Passive & Get-Passive',
                    desc: '৮টি টেন্সের প্যাসিভ ও ৫০ নম্বরের লাইভ ওয়ার্কবুক।',
                    href: '/dashboard/spoken-english/passive-voice',
                    icon: <Repeat className="text-teal-600" size={22} />,
                    badge: 'PASSIVE LAB',
                },
                {
                    title: '১০০ নম্বরের মেগা অনলাইন টেস্ট (৩০ মিনিট)',
                    desc: 'সকল Tense ও Modal Verb-এর লাইভ পরীক্ষা, অটো-মার্কিং ও দুর্বলতা বিশ্লেষণ।',
                    href: '/dashboard/spoken-english/online-test',
                    icon: <Award className="text-purple-600" size={22} />,
                    badge: '100 MARKS',
                },
                {
                    title: 'Common Mistakes Detox & Grammar Academy',
                    desc: 'বাঙালিদের ২৫+ কমন ভুল সংশোধন ও বেসিক থেকে অ্যাডভান্সড গ্রামার কুইজ।',
                    href: '/dashboard/spoken-english/common-mistakes',
                    icon: <AlertTriangle className="text-rose-600" size={22} />,
                    badge: 'ERROR FIX',
                },
                {
                    title: 'Grammar Academy & AI Grammar Checker',
                    desc: 'বাক্যের ভুল ধরে বাংলায় ব্যাখ্যাসহ ঠিক করার এআই ওয়ার্কশপ।',
                    href: '/dashboard/spoken-english/grammar-academy',
                    icon: <SpellCheck className="text-violet-600" size={22} />,
                    badge: 'GRAMMAR',
                },
            ],
        },
        {
            group: 'বাস্তব কথোপকথন, ৪৮ ল্যাব ও C1 ফ্লুয়েন্সি',
            items: [
                {
                    title: '৫০টি রিয়েল-লাইফ সিচুয়েশন রোলপ্লে',
                    desc: 'এয়ারপোর্ট, ইন্টারভিউ, ডাক্তার, শপিং, অফিসে টার্ন-বাই-টার্ন স্পিকিং।',
                    href: '/dashboard/spoken-english/conversations',
                    icon: <MessageSquare className="text-emerald-600" size={22} />,
                    badge: '50 SITUATIONS',
                },
                {
                    title: '১-মিনিট Solo Speech Simulator',
                    desc: 'PREP ফর্মুলায় ১৫ সেকেন্ড ভেবে ৬০ সেকেন্ড অনর্গল বলার প্র্যাকটিস।',
                    href: '/dashboard/spoken-english/solo-speech',
                    icon: <Mic className="text-teal-600" size={22} />,
                    badge: 'SOLO JAM',
                },
                {
                    title: 'LearnCare Academy ৪৮ ইন্টার-অ্যাক্টিভ ল্যাবস',
                    desc: '৩০০ বাক্যের ৩ বিকল্প, ২০০ রিয়েল কনভারসেশন, ১২ টেন্স ও ২২ মোডাল শিট।',
                    href: '/dashboard/spoken-english/academy-labs',
                    icon: <Sparkles className="text-amber-600" size={22} />,
                    badge: '48 LABS',
                },
                {
                    title: 'AI Voice Conversation Partner & Stories',
                    desc: 'এআই-এর সাথে সরাসরি ভয়েসে কথা বলুন ও বাংলা অনুবাদসহ গল্প পড়ুন।',
                    href: '/dashboard/ai-conversation',
                    icon: <Library className="text-rose-600" size={22} />,
                    badge: 'AI PARTNER',
                },
            ],
        },
    ];

    const filteredUnits = useMemo(() => {
        if (selectedCefr === 'ALL') return SPOKEN_CURRICULUM_UNITS;
        return SPOKEN_CURRICULUM_UNITS.filter(u => u.level === selectedCefr);
    }, [selectedCefr]);

    const nextRecommendedUnit = useMemo(() => {
        return SPOKEN_CURRICULUM_UNITS.find(u => !completedUnits.includes(u.id)) || SPOKEN_CURRICULUM_UNITS[0];
    }, [completedUnits]);

    const openUnit = (unit: SpokenCurriculumUnit) => {
        if (!isUnitAccessible(unit, isTrial)) {
            setUpgradePromptUnit(unit);
            return;
        }
        setActiveUnit(unit);
    };

    if (activeUnit) {
        return (
            <SpokenUnitPlayer
                unit={activeUnit}
                alreadyCompleted={completedUnits.includes(activeUnit.id)}
                onComplete={handleUnitComplete}
                onClose={() => {
                    setActiveUnit(null);
                    refreshMasteryMap();
                }}
            />
        );
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] font-sans pb-24 md:pb-12">
            <Navbar dark />

            {/* Hero Academy Header */}
            <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-teal-950 px-4 sm:px-8 py-8 sm:py-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="mx-auto max-w-5xl relative z-10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                            <Link href="/" className="inline-flex items-center gap-1 text-xs text-teal-300 hover:underline font-bold">
                                <ArrowLeft size={14} /> হোম
                            </Link>
                            <span className="text-slate-500">·</span>
                            <span className={`rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-wider border ${
                                isTrial
                                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                                    : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                            }`}>
                                {isTrial ? 'Free Preview (A1 Units 1–2)' : `✓ Active Pro (${plan || 'Spoken A1–C1'})`}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            {isTrial && (
                                <Link
                                    href="/dashboard/payment?plan=spoken"
                                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black shadow-md hover:brightness-105 transition"
                                >
                                    🔓 সম্পূর্ণ A1–C1 আনলক (৳১৯৯)
                                </Link>
                            )}
                            <Link
                                href="/dashboard"
                                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold transition"
                            >
                                IELTS Hub ↗
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                        <div>
                            <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                                LearnCare Spoken Academy{' '}
                                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
                                    (A1 → C1)
                                </span>
                            </h1>
                            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                                {curriculumTotals.units}টি সম্পূর্ণ মডিউল · ১০০টি পূর্ণাঙ্গ লেকচার শিট · ১০,০০০+ ইন্টারেক্টিভ প্র্যাকটিস (প্রতি মডিউলে ২০ শব্দ + ১ লেকচার শিট + ২৫ বাক্য/টাইপিং + ৪০ কুইজ + ১৫ স্পিকিং), সাথে Preposition ১০০ ভিজ্যুয়াল শিট ও ১০০ নেটিভ এক্সপ্রেশন।
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => openUnit(nextRecommendedUnit)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-950/40 cursor-pointer active:scale-95 transition shrink-0"
                        >
                            <Play size={16} fill="currentColor" />
                            পড়া চালিয়ে যান: Unit {nextRecommendedUnit.unitNumber}
                        </button>
                    </div>

                    {/* Compact Streak / XP / CEFR Mastery Strip */}
                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm px-3.5 py-2.5 flex items-center gap-2.5">
                            <Flame size={20} className="text-orange-400 shrink-0" />
                            <div>
                                <p className="text-base sm:text-xl font-black leading-none">{streak} দিন</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">ডেইলি স্ট্রিক</p>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm px-3.5 py-2.5 flex items-center gap-2.5">
                            <Trophy size={20} className="text-amber-400 shrink-0" />
                            <div>
                                <p className="text-base sm:text-xl font-black leading-none">{xp} XP</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">অর্জিত পয়েন্ট</p>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm px-3.5 py-2.5 flex items-center gap-2.5">
                            <Target size={20} className="text-emerald-400 shrink-0" />
                            <div>
                                <p className="text-base sm:text-xl font-black leading-none">{cefrStats.ALL.completed}/{cefrStats.ALL.total}</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">ইউনিট সম্পন্ন ({cefrStats.ALL.pct}%)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Unified Navigation Switcher Bar */}
            <div className="mx-auto max-w-6xl px-4 -mt-4 relative z-20">
                <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-md grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-1.5">
                    <button
                        type="button"
                        onClick={() => setActiveView('path')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'path' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        🎓 {curriculumTotals.units} কোর্স মডিউল
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('fluency')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'fluency' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:bg-teal-50'
                        }`}
                    >
                        ⚡ ৫০০+২৫০ বাক্য
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('tense')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'tense' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-700 hover:bg-amber-50'
                        }`}
                    >
                        ⭐ ৯/১২ Tense SVO
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('oxford')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'oxford' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-blue-50'
                        }`}
                    >
                        🇬🇧 Oxford ৬-বই
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('practice')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'practice' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        🔥 ৭-মোড প্র্যাকটিস
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('missions')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'missions' ? 'bg-cyan-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        📅 মিশন ({completedMissionCount}/{dailyMissions.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('labs')}
                        className={`py-2.5 px-2 rounded-xl text-[11px] sm:text-xs font-black transition cursor-pointer ${
                            activeView === 'labs' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        🧪 ৪৮+ ল্যাব
                    </button>
                </div>
            </div>

            {/* VIEW 1: COURSERA-STYLE SPECIALIZATION COURSE SYLLABUS (A1 -> C1) */}
            {activeView === 'path' && (
                <div id="curriculum-path" className="mx-auto max-w-6xl px-4 pt-6 space-y-5">
                    {/* Specialization Progress + Digital/Hardcopy Certificate Banner */}
                    <div className="rounded-3xl border border-indigo-200 bg-white p-4 sm:p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <Award size={24} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-black uppercase">
                                        Professional Spoken Specialization · 5 Courses
                                    </span>
                                    <span className="text-xs font-black text-emerald-700">
                                        {cefrStats.ALL.completed}/{cefrStats.ALL.total} Modules ({cefrStats.ALL.pct}%)
                                    </span>
                                </div>
                                <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                                    Complete Spoken English Course (A1 → C1) + Verified Certificate
                                </h2>
                                <div className="w-full max-w-md h-2 rounded-full bg-slate-100 overflow-hidden mt-2">
                                    <div
                                        className="h-full bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-500 rounded-full transition-all"
                                        style={{ width: `${cefrStats.ALL.pct}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/dashboard/spoken-english/preposition-sheets"
                                className="px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs font-black inline-flex items-center gap-1.5 transition"
                            >
                                🖼️ Preposition ১০০ শিট ↗
                            </Link>
                            <Link
                                href="/dashboard/spoken-english/expressions-100"
                                className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 text-xs font-black inline-flex items-center gap-1.5 transition"
                            >
                                🔥 ১০০ নেটিভ এক্সপ্রেশন ↗
                            </Link>
                            <button
                                type="button"
                                onClick={() => setActiveView('fluency')}
                                className="px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-xs font-black cursor-pointer transition"
                            >
                                ⚡ ৫০০ সহজ বাক্য
                            </button>
                            <Link
                                href="/dashboard/certificate"
                                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-slate-950 text-xs font-black shadow-xs inline-flex items-center gap-1.5 transition"
                            >
                                🏆 সার্টিফিকেট ↗
                            </Link>
                        </div>
                    </div>

                    {/* Phase 0 Reserved Banner (Phonics, Phonetics & Sounds untouched for trainer audio) */}
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <span className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center text-base shrink-0">
                                🎙️
                            </span>
                            <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950">
                                        Module 0 · Reserved
                                    </span>
                                    <h3 className="text-xs sm:text-sm font-black text-slate-900">
                                        Phonics, ৪৪টি IPA Phonetics ও অক্ষরের সাউন্ড (অপরিবর্তিত)
                                    </h3>
                                </div>
                                <p className="text-[11px] text-slate-700 mt-0.5">
                                    ট্রেইনারের আসল অডিও রেকর্ডিংয়ের জন্য রিজার্ভ রাখা হয়েছে। Course 1 (Unit 1) থেকে মূল কোর্স শুরু করুন।
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/learn/foundations/sounds"
                            className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-extrabold hover:bg-amber-100 transition shrink-0"
                        >
                            Foundation Preview →
                        </Link>
                    </div>

                    {/* Coursera Two-Pane Layout: Left Sticky Course Track Outline + Right Active Course Modules */}
                    <div className="grid lg:grid-cols-[290px_1fr] gap-5 items-start">
                        {/* Left Course Navigation Rail */}
                        <aside className="bg-white rounded-3xl border border-slate-200 p-3.5 shadow-2xs lg:sticky lg:top-20 space-y-2">
                            <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100">
                                <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                    Course Outline (A1–C1)
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCefr('ALL')}
                                    className={`text-[11px] font-black cursor-pointer ${
                                        selectedCefr === 'ALL' ? 'text-indigo-700 underline' : 'text-slate-500 hover:text-indigo-600'
                                    }`}
                                >
                                    সব ১০০ দেখুন
                                </button>
                            </div>

                            <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar gap-2 pb-1 lg:pb-0">
                                {CEFR_LEVELS.map((lvl, idx) => {
                                    const st = cefrStats[lvl.id];
                                    const active = selectedCefr === lvl.id;
                                    return (
                                        <button
                                            key={lvl.id}
                                            type="button"
                                            onClick={() => setSelectedCefr(lvl.id)}
                                            className={`shrink-0 lg:w-full text-left rounded-2xl border p-3 transition cursor-pointer ${
                                                active
                                                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                                                    : 'bg-[#FAF9F6] text-slate-800 border-slate-200 hover:border-indigo-300'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className={`text-[10px] font-black ${active ? 'text-emerald-300' : 'text-indigo-700'}`}>
                                                    COURSE {idx + 1} · {lvl.id}
                                                </span>
                                                <span className={`text-[10px] font-black ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                                                    {st.completed}/{st.total} ({st.pct}%)
                                                </span>
                                            </div>
                                            <p className="text-xs font-black mt-0.5 leading-snug line-clamp-1">{lvl.titleBn}</p>
                                            <div className={`w-full h-1.5 rounded-full mt-2 overflow-hidden ${active ? 'bg-white/20' : 'bg-slate-200'}`}>
                                                <div
                                                    className={`h-full rounded-full ${active ? 'bg-emerald-400' : 'bg-indigo-600'}`}
                                                    style={{ width: `${st.pct}%` }}
                                                />
                                            </div>
                                        </button>
                                    );
                                })}

                                <Link
                                    href="/dashboard/certificate"
                                    className="shrink-0 lg:w-full rounded-2xl border border-amber-300 bg-amber-50 hover:bg-amber-100 p-3 flex items-center justify-between gap-2 transition"
                                >
                                    <div>
                                        <span className="text-[10px] font-black text-amber-800 block">FINAL MILESTONE</span>
                                        <p className="text-xs font-black text-slate-900">🏆 সার্টিফিকেট ও হার্ডকপি</p>
                                    </div>
                                    <ArrowUpRight size={15} className="text-amber-700 shrink-0" />
                                </Link>
                            </div>
                        </aside>

                        {/* Right Module Content Stream */}
                        <div className="space-y-5">
                            {CEFR_LEVELS.filter(lvl => selectedCefr === 'ALL' || selectedCefr === lvl.id).map((lvlMeta) => {
                                const unitsInLevel = filteredUnits.filter(u => u.level === lvlMeta.id);
                                const stat = cefrStats[lvlMeta.id];
                                return (
                                    <section key={lvlMeta.id} className="space-y-3">
                                        <div className={`rounded-3xl border ${lvlMeta.border} bg-white p-4 sm:p-5 shadow-2xs flex flex-wrap items-center justify-between gap-3`}>
                                            <div>
                                                <span className={`text-xs font-black ${lvlMeta.accentText}`}>{lvlMeta.badge}</span>
                                                <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">{lvlMeta.titleBn}</h2>
                                                <p className="text-xs text-slate-600 mt-0.5">{lvlMeta.subtitleBn}</p>
                                            </div>
                                            <div className="min-w-[140px]">
                                                <div className="flex justify-between text-[11px] font-extrabold text-slate-600 mb-1">
                                                    <span>কোর্স অগ্রগতি</span>
                                                    <span>{stat.completed}/{stat.total} ({stat.pct}%)</span>
                                                </div>
                                                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                                    <div
                                                        className={`h-full bg-gradient-to-r ${lvlMeta.accentBg} rounded-full transition-all`}
                                                        style={{ width: `${stat.pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Coursera-Style Module Syllabus List */}
                                        <div className="space-y-2.5">
                                            {unitsInLevel.map((unit) => {
                                                const isDone = completedUnits.includes(unit.id);
                                                const unlocked = isUnitAccessible(unit, isTrial);
                                                const masteryCount = Math.min(100, (unitMasteryMap[unit.id] || []).length);
                                                return (
                                                    <div
                                                        key={unit.id}
                                                        className={`rounded-2xl border p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                                            isDone
                                                                ? 'bg-emerald-50/40 border-emerald-200 shadow-2xs'
                                                                : unlocked
                                                                    ? 'bg-white border-slate-200 hover:border-indigo-300 shadow-2xs'
                                                                    : 'bg-slate-50/80 border-slate-200/80'
                                                        }`}
                                                    >
                                                        <div className="flex items-start gap-3 min-w-0">
                                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shrink-0 ${
                                                                isDone
                                                                    ? 'bg-emerald-600 text-white'
                                                                    : unlocked
                                                                        ? 'bg-indigo-50 border border-indigo-200 text-indigo-800'
                                                                        : 'bg-slate-200 text-slate-500'
                                                            }`}>
                                                                {isDone ? <CheckCircle2 size={18} /> : unit.unitNumber}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="text-[10px] font-black uppercase text-indigo-600">
                                                                        Module {unit.unitNumber} · {unit.trackBadge}
                                                                    </span>
                                                                    {!unlocked ? (
                                                                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                                                            <Lock size={10} /> Pro
                                                                        </span>
                                                                    ) : !isDone ? (
                                                                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                                                            {unit.isFreePreview ? 'ফ্রি প্রিভিউ' : 'আনলকড'}
                                                                        </span>
                                                                    ) : null}
                                                                </div>
                                                                <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5 leading-snug">
                                                                    {unit.titleBn}
                                                                </h3>
                                                                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                                                                    {unit.subtitleBn}
                                                                </p>
                                                                <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] font-bold text-slate-500">
                                                                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800">📘 লেকচার শিট</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">📖 ২০ শব্দ</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">🧩 ২৫ বাক্য+টাইপিং</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">📝 ৪০ কুইজ</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">🎤 ১৫ স্পিকিং</span>
                                                                    <span className={`px-2 py-0.5 rounded-md border ${masteryCount > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-white border-slate-200 text-slate-500'}`}>
                                                                        ✓ মাস্টারি {masteryCount}/100
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                                                            <button
                                                                type="button"
                                                                onClick={() => openUnit(unit)}
                                                                className={`flex-1 sm:w-40 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-black transition cursor-pointer active:scale-95 ${
                                                                    unlocked
                                                                        ? isDone
                                                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                                                            : 'bg-slate-900 hover:bg-indigo-600 text-white'
                                                                        : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                                                                }`}
                                                            >
                                                                {unlocked ? (
                                                                    <>
                                                                        <Play size={13} fill="currentColor" />
                                                                        {isDone ? 'রিভিউ করুন' : 'শুরু করুন (৬ ধাপ)'}
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Lock size={13} /> সাবস্ক্রিপশনে খুলুন
                                                                    </>
                                                                )}
                                                            </button>
                                                            <Link
                                                                href={unit.deepLabHref}
                                                                title={unit.deepLabLabel}
                                                                className="px-3 py-2 rounded-xl border border-slate-200 bg-[#FAF9F6] hover:bg-indigo-50 text-indigo-700 text-[11px] font-black shrink-0"
                                                            >
                                                                সম্পূরক ল্যাব ↗
                                                            </Link>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* VIEW 1B: 500 SHORT SENTENCES + 250 VIDEO SCRIPTS FLUENCY STUDIO */}
            {activeView === 'fluency' && (
                <Fluency500Studio
                    isTrial={isTrial}
                    onEarnXp={handleEarnXp}
                />
            )}

            {/* VIEW 2: SIR'S 1-VERB 9/12 TENSE SVO STUDIO */}
            {activeView === 'tense' && (
                <TenseMatrixStudio onEarnXp={handleEarnXp} />
            )}

            {/* VIEW 3: OXFORD CONVERSATIONS EXPLAINED */}
            {activeView === 'oxford' && (
                <OxfordConversationStudio
                    isTrial={isTrial}
                    onEarnXp={handleEarnXp}
                />
            )}

            {/* VIEW 4: MEGA 7-MODE UNLIMITED PRACTICE ARENA */}
            {activeView === 'practice' && (
                <SpokenPracticeArena
                    units={SPOKEN_CURRICULUM_UNITS}
                    isTrial={isTrial}
                    onEarnXp={handleEarnXp}
                />
            )}

            {/* VIEW 3: DAILY FLUENCY MISSIONS */}
            {activeView === 'missions' && (
                <div className="mx-auto max-w-4xl px-4 pt-6 space-y-4">
                    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span className="bg-teal-100 text-teal-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                                    DAILY CHALLENGE
                                </span>
                                <h2 className="text-xl font-black text-slate-900 mt-1">আজকের ডেইলি স্পিকিং মিশন</h2>
                                <p className="text-xs text-slate-500">প্রতিটি মিশন শেষ করলে +২৫ XP ও ডেইলি স্ট্রিক বজায় থাকবে</p>
                            </div>
                            <span className="text-sm font-black text-teal-700">{completedMissionCount}/{dailyMissions.length} সম্পন্ন</span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            {dailyMissions.map((m) => {
                                const isDone = Boolean(completedMissions[m.id]);
                                return (
                                    <div
                                        key={m.id}
                                        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                                            isDone ? 'bg-emerald-50/70 border-emerald-200' : 'bg-[#FAF9F6] border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <button
                                                type="button"
                                                onClick={() => toggleMission(m.id)}
                                                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                                                    isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                                                }`}
                                            >
                                                {isDone && <CheckCircle2 size={15} />}
                                            </button>
                                            <p className={`text-xs sm:text-sm font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                                <span className="mr-1.5">{m.icon}</span>{m.title}
                                            </p>
                                        </div>

                                        {m.opensPath ? (
                                            <button
                                                type="button"
                                                onClick={() => setActiveView('path')}
                                                className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-[11px] font-black shrink-0 cursor-pointer"
                                            >
                                                {m.actionText} →
                                            </button>
                                        ) : (
                                            <Link
                                                href={m.link}
                                                className="px-3 py-1.5 rounded-xl bg-white border border-teal-200 text-teal-700 hover:bg-teal-600 hover:text-white text-[11px] font-black shrink-0 transition"
                                            >
                                                {m.actionText} →
                                            </Link>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* VIEW 3: ORGANIZED PRACTICE LABS & RESOURCES */}
            {activeView === 'labs' && (
                <div className="mx-auto max-w-5xl px-4 pt-6 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-2 shadow-2xs">
                        <span className="text-slate-400 pl-2">🔍</span>
                        <input
                            type="text"
                            value={toolSearch}
                            onChange={(e) => setToolSearch(e.target.value)}
                            placeholder="ল্যাব, গ্রামার, টেস্ট বা কনভারসেশন খুঁজুন..."
                            className="flex-1 bg-transparent text-sm font-bold text-slate-900 outline-none"
                        />
                    </div>

                    {organizedLabs.map((grp) => {
                        const q = toolSearch.trim().toLowerCase();
                        const items = grp.items.filter(it => !q || it.title.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q));
                        if (items.length === 0) return null;
                        return (
                            <section key={grp.group} className="space-y-3">
                                <h2 className="text-base sm:text-lg font-black text-slate-900 px-1">{grp.group}</h2>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {items.map((item) => (
                                        <Link
                                            key={item.title}
                                            href={item.href}
                                            className="rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 p-4 shadow-2xs transition flex flex-col justify-between gap-3 group"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-2.5">
                                                    <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center">
                                                        {item.icon}
                                                    </div>
                                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                        {item.badge}
                                                    </span>
                                                </div>
                                                <h3 className="text-sm font-black text-slate-900 group-hover:text-indigo-700 transition">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                                    {item.desc}
                                                </p>
                                            </div>
                                            <span className="text-xs font-black text-indigo-700 inline-flex items-center gap-1">
                                                প্র্যাকটিস শুরু করুন <ArrowUpRight size={14} />
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}

            {/* Subscription Upgrade Modal when clicking Locked A1 U3+ or A2-C1 */}
            {upgradePromptUnit && (
                <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4">
                        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                            <Lock size={28} />
                        </div>
                        <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black">
                                Spoken Pro Subscription Required
                            </span>
                            <h3 className="text-xl font-black text-slate-900 mt-2">
                                {upgradePromptUnit.titleBn}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                                ফ্রি ট্রায়ালে আপনি A1 ইউনিট ১ ও ২ আনলিমিটেড প্র্যাকটিস করতে পারবেন। A1 থেকে C1 পর্যন্ত সম্পূর্ণ {curriculumTotals.units}টি গাইডেড মডিউল, ১০০টি পূর্ণাঙ্গ লেকচার শিট, ১০,০০০+ ইন্টারেক্টিভ ড্রিল, Preposition ১০০ ভিজ্যুয়াল শিট, ১০০ নেটিভ এক্সপ্রেশন ও ৪৮টি ল্যাব আনলক করতে **Spoken English Pro** সাবস্ক্রিপশন নিন।
                            </p>
                        </div>
                        <div className="grid gap-2.5 pt-1">
                            <Link
                                href="/dashboard/payment?plan=spoken"
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm shadow-md hover:brightness-105 transition"
                            >
                                🔓 Spoken Pro আনলক করুন (৳১৯৯/মাস) →
                            </Link>
                            <button
                                type="button"
                                onClick={() => setUpgradePromptUnit(null)}
                                className="w-full py-2.5 rounded-xl border border-slate-200 bg-[#FAF9F6] text-slate-700 font-bold text-xs cursor-pointer"
                            >
                                পরে দেখব
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile App Bottom Navigation Dock */}
            <nav
                aria-label="Spoken Academy Bottom Bar"
                className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur-lg border-t border-slate-200 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(15,23,42,0.08)]"
            >
                <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
                    <button
                        type="button"
                        onClick={() => setActiveView('path')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                            activeView === 'path' ? 'bg-slate-900 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🎓</span>
                        <span>১০০ কোর্স</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('fluency')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                            activeView === 'fluency' ? 'bg-teal-700 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">⚡</span>
                        <span>৫০০ বাক্য</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('tense')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                            activeView === 'tense' ? 'bg-amber-500 text-slate-950' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">⭐</span>
                        <span>৯-টেন্স</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('oxford')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                            activeView === 'oxford' ? 'bg-blue-600 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🇬🇧</span>
                        <span>Oxford</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('practice')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                            activeView === 'practice' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🔥</span>
                        <span>প্র্যাকটিস</span>
                    </button>
                </div>
            </nav>
        </div>
    );
}
