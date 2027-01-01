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
import GrammarQuickPanel from '../../../components/GrammarQuickPanel';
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

type HubView = 'path' | 'fluency' | 'tense' | 'oxford' | 'grammar' | 'practice' | 'missions' | 'labs';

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
            if (tab === 'fluency' || tab === 'tense' || tab === 'oxford' || tab === 'grammar' || tab === 'practice' || tab === 'missions' || tab === 'labs') {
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
            title: 'আজকের ১টি A1–C1 Interactive Unit (শব্দ + বাক্য তৈরি + Speaking) শেষ করুন',
            link: '#curriculum-path',
            icon: '🚀',
            actionText: 'Course পথে যান',
            opensPath: true,
        },
        {
            id: 'm_words_pos',
            title: 'POS Explorer-এ আজ ১০টি নতুন Verb ও Adjective-এর V1–V5 ও Audio শুনুন',
            link: '/dashboard/spoken-english/words',
            icon: '📚',
            actionText: 'শব্দ ভান্ডার',
        },
        {
            id: 'm_3000',
            title: 'Oxford 3000+ App-এ আজকের Daily ১০ শব্দ ও ২ লাইন Conversation Practice করুন',
            link: '/3000-words',
            icon: '📘',
            actionText: '3000 Words',
        },
        {
            id: 'm_conv',
            title: '৫০টি বাস্তব পরিস্থিতির মধ্য থেকে ১টি Roleplay Dialogue Mic-এ বলুন',
            link: '/dashboard/spoken-english/conversations',
            icon: '🎭',
            actionText: 'Roleplay Lab',
        },
        {
            id: 'm_online_test_100',
            title: '১০০ নম্বরের Mega Online Test (Tense ও Modal Verbs) দিয়ে দুর্বলতা যাচাই করুন',
            link: '/dashboard/spoken-english/online-test',
            icon: '🏆',
            actionText: '১০০ নং Test',
        },
        {
            id: 'm_headway',
            title: 'Headway Audio শুনে Dictation ও Shadowing Practice করুন',
            link: '/dashboard/spoken-english/headway',
            icon: '🎧',
            actionText: 'Audio Lab',
        },
    ];

    const completedMissionCount = Object.values(completedMissions).filter(Boolean).length;

    const organizedLabs = [
        {
            group: 'শব্দ ও বাক্য ভিত্তি (A1–A2)',
            items: [
                {
                    title: 'LearnCare ৪-Book Interactive Phonics Series',
                    desc: 'প্রতিটি বইয়ে ১০ পাতা ফ্রি! ২৭০ পাতার ৪টি সচিত্র বই + ১,৩৫০+ ব্রিটিশ Audio (৳৯৯৯ → ৳১৯৯ One-Time)।',
                    href: '/dashboard/spoken-english/phonics-books',
                    icon: <BookOpen className="text-rose-600" size={22} />,
                    badge: '10 PAGES FREE',
                },
                {
                    title: 'POS & Spoken Vocabulary (3,600+ Words)',
                    desc: 'Noun, Verb (V1–V5), Adjective, Adverb, Preposition ও Phrasal Verb অডিওসহ।',
                    href: '/dashboard/spoken-english/words',
                    icon: <BookOpen className="text-indigo-600" size={22} />,
                    badge: 'POS + AUDIO',
                },
                {
                    title: '3D Parts of Speech (Word & Sentence X-Ray + Mark Lab)',
                    desc: 'Word ও Sentence দেখেই POS চেনার জাদু, 3D ডায়াগ্রাম, Spoken/School/IELTS ব্যবহার ও Word Mark অনুশীলন।',
                    href: '/dashboard/spoken-english/pos-mastery',
                    icon: <Target className="text-emerald-600" size={22} />,
                    badge: '3D + WORD MARK',
                },
                {
                    title: 'Preposition ১০০-Sheet Visual Masterbook',
                    desc: 'চিত্র, ডায়াগ্রাম ও বাংলা বিভক্তিসহ ১০০টি সম্পূর্ণ A4 ভিজ্যুয়াল Preposition Sheet।',
                    href: '/dashboard/spoken-english/preposition-sheets',
                    icon: <Layers className="text-violet-600" size={22} />,
                    badge: '100 A4 SHEETS',
                },
                {
                    title: '১০০টি বাস্তব Native Expression ও সংলাপ Sheet',
                    desc: 'দৈনন্দিন কথা, অফিস, আবেগ, টাকা ও সময়ের সেরা ১০০ Idiom + Flashcard + Mic।',
                    href: '/dashboard/spoken-english/expressions-100',
                    icon: <Sparkles className="text-rose-600" size={22} />,
                    badge: '100 IDIOMS',
                },
                {
                    title: 'Oxford 3000+ Smart Studio',
                    desc: 'ব্রিটিশ Audio, Daily ১০ শব্দ, SRS রিভিশন ও ২ লাইনের Conversation App।',
                    href: '/3000-words',
                    icon: <Sparkles className="text-teal-600" size={22} />,
                    badge: 'APP MODULE',
                },
                {
                    title: 'বাক্য গঠনের ২৪টি সূত্র (Bangla ↔ English)',
                    desc: 'S+V+O, MPTW Formula ও ধাপে ধাপে অনুবাদ ইঞ্জিন।',
                    href: '/dashboard/spoken-english/patterns',
                    icon: <Layers className="text-amber-600" size={22} />,
                    badge: '24 FORMULAS',
                },
                {
                    title: 'Headway 4B Audio & Dictation',
                    desc: 'ব্রিটিশ Audio ট্র্যাক শুনে Dictation ও Shadowing অনুশীলন।',
                    href: '/dashboard/spoken-english/headway',
                    icon: <Radio className="text-sky-600" size={22} />,
                    badge: 'AUDIO LAB',
                },
            ],
        },
        {
            group: 'বিস্তারিত Structure, Grammar ও পরীক্ষা (B1–B2)',
            items: [
                {
                    title: '১৫-Lesson Flagship Spoken Mastery',
                    desc: 'প্রতি Lesson-এ ২০ Dialogue, ১০০ প্রশ্নোত্তর, ১০০ ভ্যারিয়েশন ও গল্প।',
                    href: '/dashboard/spoken-english/lessons',
                    icon: <Compass className="text-indigo-600" size={22} />,
                    badge: 'DEEP DRILLS',
                },
                {
                    title: 'Causative Verbs Master Lab',
                    desc: 'Make, Have, Get, Let, Help — ৬০টি সহজ বাক্য ও ৮টি Practice Session।',
                    href: '/dashboard/spoken-english/causative-verbs',
                    icon: <Zap className="text-cyan-600" size={22} />,
                    badge: '8 SESSIONS',
                },
                {
                    title: 'Spoken Passive & Get-Passive',
                    desc: '৮টি Tense-এর Passive ও ৫০ নম্বরের Live Workbook।',
                    href: '/dashboard/spoken-english/passive-voice',
                    icon: <Repeat className="text-teal-600" size={22} />,
                    badge: 'PASSIVE LAB',
                },
                {
                    title: '১,০০০টি Grammar Test & Practice Bank',
                    desc: 'Easy, Medium ও Hard লেভেলের ১,০০০টি Grammar প্রশ্ন, Quiz Mode ও প্রতিটি উত্তরে বাংলায় Rule।',
                    href: '/dashboard/grammar-practice',
                    icon: <BookOpen className="text-indigo-600" size={22} />,
                    badge: '1000 TESTS',
                },
                {
                    title: 'LearnCare Grammar Portal (৮৫ লেকচার + ২০০ টেস্ট)',
                    desc: 'Preposition, Article, Tense, Voice, Narration সহ ১০ কোর্সের স্লাইড, ১৬০ MCQ, ৪০ লিখে টেস্ট ও লাইভ মোড।',
                    href: '/dashboard/grammar/editions?edition=portal',
                    icon: <Sparkles className="text-blue-600" size={22} />,
                    badge: 'NEW • 85 SLIDES',
                },
                {
                    title: 'English Grammar in Use (১৪৫ ইউনিট বই)',
                    desc: '১৪৫টি ইউনিটের সম্পূর্ণ Interactive ও Eye-Comfort এডিশন — বাংলা ব্যাখ্যা ও সার্চসহ।',
                    href: '/dashboard/grammar/editions?edition=giu',
                    icon: <BookOpen className="text-emerald-600" size={22} />,
                    badge: 'NEW • 145 UNITS',
                },
                {
                    title: '১০০ নম্বরের Mega Online Test (৩০ মিনিট)',
                    desc: 'সকল Tense ও Modal Verb-এর Live পরীক্ষা, অটো-মার্কিং ও দুর্বলতা বিশ্লেষণ।',
                    href: '/dashboard/spoken-english/online-test',
                    icon: <Award className="text-purple-600" size={22} />,
                    badge: '100 MARKS',
                },
                {
                    title: 'Common Mistakes Detox & Grammar Academy',
                    desc: 'বাঙালিদের ২৫+ কমন ভুল সংশোধন ও Basic থেকে Advanced Grammar Quiz।',
                    href: '/dashboard/spoken-english/common-mistakes',
                    icon: <AlertTriangle className="text-rose-600" size={22} />,
                    badge: 'ERROR FIX',
                },
                {
                    title: 'Grammar Academy & AI Grammar Checker',
                    desc: 'বাক্যের ভুল ধরে বাংলায় ব্যাখ্যাসহ ঠিক করার এআই Workshop।',
                    href: '/dashboard/spoken-english/grammar-academy',
                    icon: <SpellCheck className="text-violet-600" size={22} />,
                    badge: 'GRAMMAR',
                },
            ],
        },
        {
            group: 'বাস্তব কথোপকথন, ৪৮ Lab ও C1 Fluency',
            items: [
                {
                    title: '৫০টি রিয়েল-লাইফ Situation Roleplay',
                    desc: 'এয়ারপোর্ট, Interview, ডাক্তার, শপিং, অফিসে টার্ন-বাই-টার্ন Speaking।',
                    href: '/dashboard/spoken-english/conversations',
                    icon: <MessageSquare className="text-emerald-600" size={22} />,
                    badge: '50 SITUATIONS',
                },
                {
                    title: '১-মিনিট Solo Speech Simulator',
                    desc: 'PREP ফর্মুলায় ১৫ সেকেন্ড ভেবে ৬০ সেকেন্ড অনর্গল বলার Practice।',
                    href: '/dashboard/spoken-english/solo-speech',
                    icon: <Mic className="text-teal-600" size={22} />,
                    badge: 'SOLO JAM',
                },
                {
                    title: 'LearnCare Academy ৪৮ Interactive Labs',
                    desc: '৩০০ বাক্যের ৩ বিকল্প, ২০০ রিয়েল Conversation, ১২ Tense ও ২২ Modal Sheet।',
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

    const isSpokenTrial = isTrial || plan === 'phonics';

    const openUnit = (unit: SpokenCurriculumUnit) => {
        if (!isUnitAccessible(unit, isSpokenTrial)) {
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
        <div className="min-h-screen bg-[#FAF9F6] font-sans pb-24 md:pb-12 overflow-x-hidden">
            <Navbar dark />

            {/* Hero Academy Header */}
            <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-teal-950 px-3 sm:px-8 py-6 sm:py-10 text-white relative overflow-hidden">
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
                                    🔓 সম্পূর্ণ A1–C1 Unlock (৳১৯৯)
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
                                {curriculumTotals.units}টি সম্পূর্ণ Module · ১০০টি পূর্ণাঙ্গ Lecture Sheet · ১০,০০০+ Interactive Practice (প্রতি Module-এ ২০ শব্দ + ১ Lecture Sheet + ২৫ বাক্য/Typing + ৪০ Quiz + ১৫ Speaking), সাথে Preposition ১০০ Visual Sheet ও ১০০ Native Expression।
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => openUnit(nextRecommendedUnit)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-red-950/50 border border-red-400/40 cursor-pointer active:scale-95 transition shrink-0"
                        >
                            <Play size={16} fill="currentColor" />
                            পড়া চালিয়ে যান: Unit {nextRecommendedUnit.unitNumber}
                        </button>
                    </div>

                    {/* Compact Streak / XP / CEFR Mastery Strip */}
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 pt-1">
                        <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2.5 min-w-0">
                            <Flame size={18} className="text-orange-400 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm sm:text-xl font-black leading-none truncate">{streak} দিন</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5 truncate">Daily Streak</p>
                            </div>
                        </div>
                        <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2.5 min-w-0">
                            <Trophy size={18} className="text-amber-400 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm sm:text-xl font-black leading-none truncate">{xp} XP</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5 truncate">অর্জিত Point</p>
                            </div>
                        </div>
                        <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2.5 min-w-0">
                            <Target size={18} className="text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm sm:text-xl font-black leading-none truncate">{cefrStats.ALL.completed}/{cefrStats.ALL.total}</p>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5 truncate">Unit ({cefrStats.ALL.pct}%)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Unified Navigation Switcher Bar */}
            <div className="mx-auto max-w-6xl px-3 sm:px-4 -mt-4 relative z-20">
                <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-md flex overflow-x-auto no-scrollbar lg:grid lg:grid-cols-8 gap-1.5">
                    <button
                        type="button"
                        onClick={() => setActiveView('path')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'path' ? 'bg-red-600 text-white shadow-sm shadow-red-600/25' : 'text-slate-600 hover:bg-red-50 hover:text-red-700'
                        }`}
                    >
                        🎓 {curriculumTotals.units} Modules
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('fluency')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'fluency' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:bg-teal-50'
                        }`}
                    >
                        ⚡ ৫০০+২৫০ বাক্য
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('tense')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'tense' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'text-slate-700 hover:bg-amber-50'
                        }`}
                    >
                        ⭐ ৯/১২ Tense SVO
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('oxford')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'oxford' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-blue-50'
                        }`}
                    >
                        📘 Oxford ৬-বই
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('grammar')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'grammar' ? 'bg-indigo-700 text-white shadow-xs' : 'text-slate-700 hover:bg-indigo-50'
                        }`}
                    >
                        📖 Grammar
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('practice')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'practice' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        🔥 ৭-Mode Practice
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('missions')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'missions' ? 'bg-cyan-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        📅 Mission ({completedMissionCount}/{dailyMissions.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveView('labs')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                            activeView === 'labs' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        🧪 ৪৮+ Lab
                    </button>
                </div>
            </div>

            {/* VIEW 1: COURSERA-STYLE SPECIALIZATION COURSE SYLLABUS (A1 -> C1) */}
            {activeView === 'path' && (
                <div id="curriculum-path" className="mx-auto max-w-6xl px-4 pt-6 space-y-5">
                    {/* Specialization Progress + Digital/Hardcopy Certificate Banner */}
                    <div className="rounded-3xl border border-red-200 border-l-4 border-l-red-600 bg-white p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                                    <Award size={24} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-3 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-black uppercase shadow-2xs">
                                            Complete Course Path · ৫টি লেভেল (A1–C1)
                                        </span>
                                        <span className="text-xs sm:text-sm font-black text-red-700">
                                            অগ্রগতি: {cefrStats.ALL.completed}/{cefrStats.ALL.total} Modules ({cefrStats.ALL.pct}%)
                                        </span>
                                    </div>
                                    <h2 className="text-lg sm:text-2xl font-black text-slate-950 mt-2 leading-snug border-l-4 border-red-600 pl-3">
                                        শূন্য থেকে স্পোকেন <span className="text-red-600">(A1 → C1)</span> + Verified Certificate
                                    </h2>
                                    <p className="text-xs font-bold text-slate-600 mt-1 pl-4">
                                        👉 কীভাবে শিখবেন: ১) বাম থেকে কোর্স লেভেল বেছে নিন → ২) নিচের যেকোনো Module-এ Click করে ৬ ধাপে শিখুন
                                    </p>
                                    <div className="w-full max-w-xl h-2.5 rounded-full bg-slate-100 overflow-hidden mt-2.5">
                                        <div
                                            className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-emerald-500 rounded-full transition-all"
                                            style={{ width: `${cefrStats.ALL.pct}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/dashboard/certificate"
                                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-slate-950 text-xs sm:text-sm font-black shadow-xs inline-flex items-center justify-center gap-1.5 transition shrink-0 self-start sm:self-center"
                            >
                                🏆 Certificate ↗
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
                            <Link
                                href="/dashboard/spoken-english/pos-mastery"
                                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black inline-flex items-center gap-1.5 transition"
                            >
                                🧊 3D Parts of Speech & Word-Mark ↗
                            </Link>
                            <Link
                                href="/dashboard/spoken-english/preposition-sheets"
                                className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs font-black inline-flex items-center gap-1.5 transition"
                            >
                                🖼️ Preposition ১০০ Sheet ↗
                            </Link>
                            <Link
                                href="/dashboard/spoken-english/expressions-100"
                                className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-900 text-xs font-black inline-flex items-center gap-1.5 transition"
                            >
                                🔥 ১০০ Native Expression ↗
                            </Link>
                            <Link
                                href="/dashboard/grammar-practice"
                                className="px-3.5 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-900 text-xs font-black inline-flex items-center gap-1.5 transition"
                            >
                                🎯 ১,০০০ Grammar Test &amp; Quiz ↗
                            </Link>
                            <button
                                type="button"
                                onClick={() => setActiveView('fluency')}
                                className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-xs font-black cursor-pointer transition"
                            >
                                ⚡ ৫০০ সহজ বাক্য
                            </button>
                        </div>
                    </div>

                    {/* Phase 0 Reserved Banner (Phonics, Phonetics & Sounds untouched for trainer audio) */}
                    <div className="rounded-2xl border-2 border-red-200 border-l-4 border-l-red-600 bg-white p-3.5 sm:p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <span className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center text-base shrink-0 shadow-xs">
                                🔤
                            </span>
                            <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full bg-red-600 text-white">
                                        STEP 1 · আগে ভিত্তি গড়ুন
                                    </span>
                                    <h3 className="text-sm sm:text-base font-black text-slate-950">
                                        Phonics ৪ বই, <span className="text-red-600">৪৪ IPA Phonetics</span> ও How to Read English
                                    </h3>
                                </div>
                                <p className="text-xs font-semibold text-slate-600 mt-1">
                                    অক্ষর, ধ্বনি ও ইংরেজি রিডিং পড়ায় দুর্বলতা থাকলে আগে এই ৩টি স্টার্টার প্যাকেজ দেখে তারপর Unit 1 শুরু করুন।
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/dashboard/spoken-english/phonics-books"
                                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition shrink-0"
                            >
                                📚 Phonics ৪ বই →
                            </Link>
                            <Link
                                href="/dashboard/ipa-phonetics"
                                className="px-3 py-2 rounded-xl bg-white border border-red-300 text-red-800 text-xs font-extrabold hover:bg-red-50 transition shrink-0"
                            >
                                🎙️ 44 IPA Master →
                            </Link>
                            <Link
                                href="/dashboard/books/how-to-read-english"
                                className="px-3 py-2 rounded-xl bg-white border border-indigo-300 text-indigo-800 text-xs font-extrabold hover:bg-indigo-50 transition shrink-0"
                            >
                                📖 How to Read →
                            </Link>
                            <Link
                                href="/starter"
                                className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition shrink-0"
                            >
                                Starter হাব →
                            </Link>
                        </div>
                    </div>

                    {/* Coursera Two-Pane Layout: Left Sticky Course Track Outline + Right Active Course Modules */}
                    <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-5 items-start">
                        {/* Left Course Navigation Rail */}
                        <aside className="w-full min-w-0 bg-white rounded-3xl border border-red-200 p-3.5 shadow-sm lg:sticky lg:top-20 space-y-2.5">
                            <div className="flex items-center justify-between px-1 pb-2 border-b border-red-100">
                                <span className="text-xs font-black uppercase tracking-wider text-red-700 border-l-4 border-red-600 pl-2">
                                    Course লেভেল (A1–C1)
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCefr('ALL')}
                                    className={`text-[11px] font-black cursor-pointer px-2 py-0.5 rounded-full transition ${
                                        selectedCefr === 'ALL'
                                            ? 'bg-red-600 text-white'
                                            : 'text-red-700 bg-red-50 hover:bg-red-100'
                                    }`}
                                >
                                    সব ১০০টি দেখুন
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
                                                    ? 'bg-red-600 text-white border-red-700 shadow-md shadow-red-600/20'
                                                    : 'bg-[#FAF9F6] text-slate-800 border-slate-200 hover:border-red-300 hover:bg-red-50/30'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className={`text-[11px] font-black ${active ? 'text-amber-200' : 'text-red-700'}`}>
                                                    COURSE {idx + 1} · {lvl.id}
                                                </span>
                                                <span className={`text-[10px] font-black ${active ? 'text-white' : 'text-slate-600'}`}>
                                                    {st.completed}/{st.total} ({st.pct}%)
                                                </span>
                                            </div>
                                            <p className="text-xs font-black mt-0.5 leading-snug line-clamp-1">{lvl.titleBn}</p>
                                            <div className={`w-full h-1.5 rounded-full mt-2 overflow-hidden ${active ? 'bg-white/25' : 'bg-slate-200'}`}>
                                                <div
                                                    className={`h-full rounded-full ${active ? 'bg-white' : 'bg-red-600'}`}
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
                                        <p className="text-xs font-black text-slate-900">🏆 Certificate ও Hardcopy</p>
                                    </div>
                                    <ArrowUpRight size={15} className="text-amber-700 shrink-0" />
                                </Link>
                            </div>
                        </aside>

                        {/* Right Module Content Stream */}
                        <div className="w-full min-w-0 space-y-5">
                            {CEFR_LEVELS.filter(lvl => selectedCefr === 'ALL' || selectedCefr === lvl.id).map((lvlMeta) => {
                                const unitsInLevel = filteredUnits.filter(u => u.level === lvlMeta.id);
                                const stat = cefrStats[lvlMeta.id];
                                return (
                                    <section key={lvlMeta.id} className="space-y-3">
                                        <div className="rounded-3xl border border-red-200 border-l-4 border-l-red-600 bg-white p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
                                            <div className="min-w-0 flex-1">
                                                <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-black shadow-2xs">
                                                    {lvlMeta.badge}
                                                </span>
                                                <h2 className="text-xl sm:text-2xl font-black text-slate-950 mt-2 leading-snug">
                                                    {lvlMeta.titleBn}
                                                </h2>
                                                <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">{lvlMeta.subtitleBn}</p>
                                            </div>
                                            <div className="min-w-[175px] rounded-2xl bg-rose-50/70 border border-red-200 p-3">
                                                <div className="flex items-center justify-between gap-3 text-xs font-black text-slate-800 mb-1.5">
                                                    <span>Course অগ্রগতি</span>
                                                    <span className="text-red-700">{stat.completed}/{stat.total} ({stat.pct}%)</span>
                                                </div>
                                                <div className="w-full h-2.5 rounded-full bg-white border border-red-100 overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full transition-all"
                                                        style={{ width: `${stat.pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Coursera-Style Module Syllabus List */}
                                        <div className="space-y-2.5">
                                            {unitsInLevel.map((unit) => {
                                                const isDone = completedUnits.includes(unit.id);
                                                const unlocked = isUnitAccessible(unit, isSpokenTrial);
                                                const masteryCount = Math.min(100, (unitMasteryMap[unit.id] || []).length);
                                                return (
                                                    <div
                                                        key={unit.id}
                                                        className={`rounded-2xl border border-l-4 p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                                            isDone
                                                                ? 'bg-emerald-50/40 border-emerald-200 border-l-emerald-600 shadow-2xs'
                                                                : unlocked
                                                                    ? 'bg-white border-slate-200 border-l-red-600 hover:border-red-300 shadow-2xs'
                                                                    : 'bg-slate-50/90 border-slate-200 border-l-slate-400'
                                                        }`}
                                                    >
                                                        <div className="flex items-start gap-3 min-w-0">
                                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shrink-0 ${
                                                                isDone
                                                                    ? 'bg-emerald-600 text-white'
                                                                    : unlocked
                                                                        ? 'bg-red-600 text-white shadow-xs'
                                                                        : 'bg-slate-200 text-slate-600'
                                                            }`}>
                                                                {isDone ? <CheckCircle2 size={18} /> : unit.unitNumber}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                                                                        Module {unit.unitNumber} · {unit.trackBadge}
                                                                    </span>
                                                                    {!unlocked ? (
                                                                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                                                            <Lock size={10} /> Pro
                                                                        </span>
                                                                    ) : !isDone ? (
                                                                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                                                            {unit.isFreePreview ? '✓ ফ্রি Preview' : 'Unlocked'}
                                                                        </span>
                                                                    ) : null}
                                                                </div>
                                                                <h3 className="text-base sm:text-lg font-black text-slate-950 mt-1 leading-snug">
                                                                    {unit.titleBn}
                                                                </h3>
                                                                <p className="text-xs font-medium text-slate-600 mt-0.5 leading-relaxed">
                                                                    {unit.subtitleBn}
                                                                </p>
                                                                <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] font-bold text-slate-600">
                                                                    <span className="px-2 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-800">📘 Lecture Sheet</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">📖 ২০ শব্দ</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">🧩 ২৫ বাক্য+Typing</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">📝 ৪০ Quiz</span>
                                                                    <span className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-slate-200">🎤 ১৫ Speaking</span>
                                                                    <span className={`px-2 py-0.5 rounded-md border ${masteryCount > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-white border-slate-200 text-slate-500'}`}>
                                                                        ✓ Mastery {masteryCount}/100
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 w-full sm:w-auto">
                                                            <button
                                                                type="button"
                                                                onClick={() => openUnit(unit)}
                                                                className={`flex-1 sm:w-44 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-black transition cursor-pointer active:scale-95 ${
                                                                    unlocked
                                                                        ? isDone
                                                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                                                            : 'bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-600/20'
                                                                        : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300'
                                                                }`}
                                                            >
                                                                {unlocked ? (
                                                                    <>
                                                                        <Play size={13} fill="currentColor" />
                                                                        {isDone ? 'Review করুন' : 'শুরু করুন (৬ ধাপ)'}
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Lock size={13} /> Subscription-এ খুলুন
                                                                    </>
                                                                )}
                                                            </button>
                                                            <Link
                                                                href={unit.deepLabHref}
                                                                title={unit.deepLabLabel}
                                                                className="px-3 py-2 rounded-xl border border-red-200 bg-rose-50/40 hover:bg-red-50 text-red-700 text-[11px] font-black text-center shrink-0 transition"
                                                            >
                                                                সম্পূরক Lab ↗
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

            {/* VIEW 3B: DEDICATED SPOKEN GRAMMAR HUB */}
            {activeView === 'grammar' && (
                <div className="mx-auto max-w-6xl px-3 sm:px-4 pt-6">
                    <GrammarQuickPanel context="spoken" />
                </div>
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
                                <span className="bg-red-600 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                                    DAILY CHALLENGE
                                </span>
                                <h2 className="text-xl font-black text-slate-950 mt-2 border-l-4 border-red-600 pl-3">
                                    আজকের <span className="text-red-600">Daily Speaking Mission</span>
                                </h2>
                                <p className="text-xs text-slate-600 mt-1 pl-4">প্রতিটি Mission শেষ করলে +২৫ XP ও Daily Streak বজায় থাকবে</p>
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
                            placeholder="Lab, Grammar, Test বা Conversation খুঁজুন..."
                            className="flex-1 bg-transparent text-sm font-bold text-slate-900 outline-none"
                        />
                    </div>

                    {organizedLabs.map((grp) => {
                        const q = toolSearch.trim().toLowerCase();
                        const items = grp.items.filter(it => !q || it.title.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q));
                        if (items.length === 0) return null;
                        return (
                            <section key={grp.group} className="space-y-3">
                                <h2 className="text-lg sm:text-xl font-black text-slate-950 border-l-4 border-red-600 pl-3 flex items-center gap-2">
                                    <span>{grp.group}</span>
                                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                                        {items.length} Lab
                                    </span>
                                </h2>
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
                                                Practice শুরু করুন <ArrowUpRight size={14} />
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
                                ফ্রি ট্রায়ালে আপনি A1 Unit ১ ও ২ আনলিমিটেড Practice করতে পারবেন। A1 থেকে C1 পর্যন্ত সম্পূর্ণ {curriculumTotals.units}টি গাইডেড Module, ১০০টি পূর্ণাঙ্গ Lecture Sheet, ১০,০০০+ Interactive ড্রিল, Preposition ১০০ Visual Sheet, ১০০ Native Expression ও ৪৮টি Lab Unlock করতে **Spoken English Pro** Subscription নিন।
                            </p>
                        </div>
                        <div className="grid gap-2.5 pt-1">
                            <Link
                                href="/dashboard/payment?plan=spoken"
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm shadow-md hover:brightness-105 transition"
                            >
                                🔓 Spoken Pro Unlock করুন (৳১৯৯/মাস) →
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
                            activeView === 'path' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🎓</span>
                        <span>১০০ Course</span>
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
                        <span>৯-Tense</span>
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
                        <span>Practice</span>
                    </button>
                </div>
            </nav>
        </div>
    );
}
