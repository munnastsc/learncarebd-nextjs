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
            const params = new URLSearchParams(window.location.search);
            const tab = params.get('tab');
            if (tab === 'fluency' || tab === 'tense' || tab === 'oxford' || tab === 'grammar' || tab === 'practice' || tab === 'missions' || tab === 'labs') {
                setActiveView(tab);
            }
            const unitNum = Number(params.get('unit'));
            if (unitNum > 0) {
                const found = SPOKEN_CURRICULUM_UNITS.find(u => u.unitNumber === unitNum);
                if (found && isUnitAccessible(found, isTrial || plan === 'phonics')) {
                    setActiveUnit(found);
                }
            }
        } catch { /* ignore */ }

        const onPopState = () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const tab = params.get('tab');
                const validTab: HubView =
                    tab === 'fluency' || tab === 'tense' || tab === 'oxford' || tab === 'grammar' || tab === 'practice' || tab === 'missions' || tab === 'labs'
                        ? tab
                        : 'path';
                setActiveView(validTab);

                const unitNum = Number(params.get('unit'));
                if (unitNum > 0) {
                    const found = SPOKEN_CURRICULUM_UNITS.find(u => u.unitNumber === unitNum);
                    setActiveUnit(found && isUnitAccessible(found, isTrial || plan === 'phonics') ? found : null);
                } else {
                    setActiveUnit(null);
                }
            } catch { /* ignore */ }
        };

        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, [isTrial, plan]);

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

    const selectView = (nextView: HubView) => {
        setActiveView(nextView);
        setActiveUnit(null);
        try {
            const url = new URL(window.location.href);
            if (nextView === 'path') {
                url.searchParams.delete('tab');
            } else {
                url.searchParams.set('tab', nextView);
            }
            url.searchParams.delete('unit');
            const nextHref = url.pathname + url.search;
            if (nextHref !== window.location.pathname + window.location.search) {
                window.history.pushState({ view: nextView }, '', nextHref);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch { /* ignore */ }
    };

    const openUnit = (unit: SpokenCurriculumUnit) => {
        if (!isUnitAccessible(unit, isSpokenTrial)) {
            setUpgradePromptUnit(unit);
            return;
        }
        setActiveUnit(unit);
        try {
            const url = new URL(window.location.href);
            url.searchParams.set('unit', String(unit.unitNumber));
            window.history.pushState({ unit: unit.unitNumber }, '', url.pathname + url.search);
            window.scrollTo({ top: 0 });
        } catch { /* ignore */ }
    };

    if (activeUnit) {
        return (
            <SpokenUnitPlayer
                unit={activeUnit}
                alreadyCompleted={completedUnits.includes(activeUnit.id)}
                onComplete={handleUnitComplete}
                onClose={() => {
                    refreshMasteryMap();
                    try {
                        const url = new URL(window.location.href);
                        if (url.searchParams.has('unit')) {
                            window.history.back();
                            return;
                        }
                    } catch { /* ignore */ }
                    setActiveUnit(null);
                }}
            />
        );
    }

    return (
        <div className="min-h-screen bg-[#FAF9F6] font-sans pb-24 md:pb-12 overflow-x-hidden">
            <Navbar dark />

            {/* Hero Academy Header */}
            <div className="bg-slate-900 px-3 sm:px-8 py-6 sm:py-9 text-white relative overflow-hidden border-b border-slate-800">
                <div className="mx-auto max-w-5xl relative z-10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                            <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white font-semibold">
                                <ArrowLeft size={14} /> হোম
                            </Link>
                            <span className="text-slate-600">·</span>
                            <span className={`rounded-full px-3 py-0.5 text-[11px] font-semibold border ${
                                isTrial
                                    ? 'bg-white/10 border-white/15 text-slate-200'
                                    : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                            }`}>
                                {isTrial ? 'Free Preview (A1 Units 1–2)' : `✓ Active Pro (${plan || 'Spoken A1–C1'})`}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            {isTrial && (
                                <Link
                                    href="/dashboard/payment?plan=spoken"
                                    className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition"
                                >
                                    🔓 সম্পূর্ণ A1–C1 Unlock (৳১৯৯)
                                </Link>
                            )}
                            <Link
                                href="/dashboard"
                                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold transition"
                            >
                                IELTS Hub ↗
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-white">
                                LearnCare Spoken Academy{' '}
                                <span className="text-rose-400">(A1 → C1)</span>
                            </h1>
                            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                                {curriculumTotals.units}টি গাইডেড Module, ১০০টি Lecture Sheet ও ১০,০০০+ Interactive Practice।
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => openUnit(nextRecommendedUnit)}
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-sm cursor-pointer active:scale-95 transition shrink-0"
                        >
                            <Play size={15} fill="currentColor" />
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
                <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-sm flex overflow-x-auto no-scrollbar lg:grid lg:grid-cols-8 gap-1">
                    <button
                        type="button"
                        onClick={() => selectView('path')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'path' ? 'bg-red-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        🎓 {curriculumTotals.units} Modules
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('fluency')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'fluency' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        ⚡ ৫০০+২৫০ বাক্য
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('tense')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'tense' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        ⭐ ৯/১২ Tense SVO
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('oxford')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'oxford' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        📘 Oxford ৬-বই
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('grammar')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'grammar' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        📖 Grammar
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('practice')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'practice' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        🔥 ৭-Mode Practice
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('missions')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'missions' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        📅 Mission ({completedMissionCount}/{dailyMissions.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('labs')}
                        className={`shrink-0 lg:shrink py-2 sm:py-2.5 px-3 lg:px-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            activeView === 'labs' ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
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
                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                                <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                                    <Award size={22} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                                            Spoken English Specialization · A1–C1
                                        </span>
                                        <span className="text-xs font-bold text-slate-600">
                                            {cefrStats.ALL.completed}/{cefrStats.ALL.total} Modules ({cefrStats.ALL.pct}%)
                                        </span>
                                    </div>
                                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1.5 leading-snug">
                                        Complete Spoken English Path &amp; Certificate
                                    </h2>
                                    <div className="w-full max-w-lg h-2 rounded-full bg-slate-100 overflow-hidden mt-2.5">
                                        <div
                                            className="h-full bg-red-600 rounded-full transition-all"
                                            style={{ width: `${Math.max(cefrStats.ALL.pct, 2)}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/dashboard/certificate"
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition shrink-0 self-start sm:self-center"
                            >
                                🏆 Certificate ↗
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                            <Link
                                href="/dashboard/spoken-english/pos-mastery"
                                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                            >
                                🧊 3D Parts of Speech ↗
                            </Link>
                            <Link
                                href="/dashboard/spoken-english/preposition-sheets"
                                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                            >
                                🖼️ Preposition ১০০ Sheet ↗
                            </Link>
                            <Link
                                href="/dashboard/spoken-english/expressions-100"
                                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                            >
                                🔥 ১০০ Native Expression ↗
                            </Link>
                            <Link
                                href="/dashboard/grammar-practice"
                                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                            >
                                🎯 ১,০০০ Grammar Quiz ↗
                            </Link>
                            <button
                                type="button"
                                onClick={() => selectView('fluency')}
                                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition"
                            >
                                ⚡ ৫০০ সহজ বাক্য
                            </button>
                        </div>
                    </div>

                    {/* Phase 0 Starter Bar */}
                    <div className="rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center text-sm shrink-0">
                                🔤
                            </span>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wide">
                                        Step 1 · ভিত্তি
                                    </span>
                                    <h3 className="text-sm font-bold text-slate-900 truncate">
                                        Phonics ৪ বই, ৪৪ IPA Phonetics ও How to Read
                                    </h3>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    রিডিং ও ধ্বনিতে দুর্বলতা থাকলে আগে এখান থেকে শুরু করুন।
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/dashboard/spoken-english/phonics-books"
                                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition shrink-0"
                            >
                                Phonics ৪ বই →
                            </Link>
                            <Link
                                href="/dashboard/ipa-phonetics"
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shrink-0"
                            >
                                44 IPA →
                            </Link>
                            <Link
                                href="/dashboard/books/how-to-read-english"
                                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shrink-0"
                            >
                                How to Read →
                            </Link>
                            <Link
                                href="/starter"
                                className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 transition shrink-0"
                            >
                                Starter →
                            </Link>
                        </div>
                    </div>

                    {/* Coursera Two-Pane Layout: Left Sticky Course Track Outline + Right Active Course Modules */}
                    <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-5 items-start">
                        {/* Left Course Navigation Rail */}
                        <aside className="w-full min-w-0 bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs lg:sticky lg:top-20 space-y-2">
                            <div className="flex items-center justify-between px-1.5 pb-2 border-b border-slate-100">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    Course Outline
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCefr('ALL')}
                                    className={`text-[11px] font-bold cursor-pointer px-2 py-0.5 rounded-md transition ${
                                        selectedCefr === 'ALL'
                                            ? 'bg-slate-900 text-white'
                                            : 'text-slate-600 hover:bg-slate-100'
                                    }`}
                                >
                                    সব ১০০
                                </button>
                            </div>

                            <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar gap-1.5 pb-1 lg:pb-0">
                                {CEFR_LEVELS.map((lvl, idx) => {
                                    const st = cefrStats[lvl.id];
                                    const active = selectedCefr === lvl.id;
                                    return (
                                        <button
                                            key={lvl.id}
                                            type="button"
                                            onClick={() => setSelectedCefr(lvl.id)}
                                            className={`shrink-0 lg:w-full text-left rounded-xl border p-2.5 transition cursor-pointer ${
                                                active
                                                    ? 'bg-slate-900 text-white border-slate-900 border-l-4 border-l-red-500 shadow-xs'
                                                    : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className={`text-[10px] font-bold tracking-wide ${active ? 'text-rose-300' : 'text-slate-500'}`}>
                                                    COURSE {idx + 1} · {lvl.id}
                                                </span>
                                                <span className={`text-[10px] font-semibold ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                                                    {st.completed}/{st.total}
                                                </span>
                                            </div>
                                            <p className="text-xs font-bold mt-0.5 leading-snug line-clamp-1">{lvl.titleBn}</p>
                                            <div className={`w-full h-1 rounded-full mt-2 overflow-hidden ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
                                                <div
                                                    className={`h-full rounded-full ${active ? 'bg-red-500' : 'bg-slate-400'}`}
                                                    style={{ width: `${st.pct}%` }}
                                                />
                                            </div>
                                        </button>
                                    );
                                })}

                                <Link
                                    href="/dashboard/certificate"
                                    className="shrink-0 lg:w-full rounded-xl border border-slate-200/90 bg-slate-50 hover:bg-slate-100 p-2.5 flex items-center justify-between gap-2 transition"
                                >
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-500 block">COMPLETION</span>
                                        <p className="text-xs font-bold text-slate-900">🏆 Certificate</p>
                                    </div>
                                    <ArrowUpRight size={14} className="text-slate-500 shrink-0" />
                                </Link>
                            </div>
                        </aside>

                        {/* Right Module Content Stream */}
                        <div className="w-full min-w-0 space-y-5">
                            {CEFR_LEVELS.filter(lvl => selectedCefr === 'ALL' || selectedCefr === lvl.id).map((lvlMeta) => {
                                const unitsInLevel = filteredUnits.filter(u => u.level === lvlMeta.id);
                                const stat = cefrStats[lvlMeta.id];
                                return (
                                    <section key={lvlMeta.id} className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
                                        {/* Clean Coursera Section Header */}
                                        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-white">
                                            <div className="min-w-0 flex-1">
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-wide">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                                    {lvlMeta.badge}
                                                </span>
                                                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1 leading-snug">
                                                    {lvlMeta.titleBn}
                                                </h2>
                                            </div>
                                            <div className="min-w-[160px]">
                                                <div className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-600 mb-1.5">
                                                    <span>অগ্রগতি</span>
                                                    <span className="text-slate-900 font-bold">{stat.completed}/{stat.total} ({stat.pct}%)</span>
                                                </div>
                                                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                                    <div
                                                        className="h-full bg-red-600 rounded-full transition-all"
                                                        style={{ width: `${stat.pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Clean Grouped Syllabus Rows (Zero Clutter) */}
                                        <div className="divide-y divide-slate-100">
                                            {unitsInLevel.map((unit) => {
                                                const isDone = completedUnits.includes(unit.id);
                                                const unlocked = isUnitAccessible(unit, isSpokenTrial);
                                                const isRecommended = nextRecommendedUnit?.id === unit.id;
                                                const masteryCount = Math.min(100, (unitMasteryMap[unit.id] || []).length);
                                                return (
                                                    <div
                                                        key={unit.id}
                                                        className={`px-4 py-3.5 sm:px-6 sm:py-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                                            isRecommended
                                                                ? 'bg-rose-50/30 border-l-4 border-l-red-600'
                                                                : unlocked
                                                                    ? 'bg-white hover:bg-slate-50/70'
                                                                    : 'bg-slate-50/50'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3.5 min-w-0">
                                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                                                isDone
                                                                    ? 'bg-emerald-100 text-emerald-700'
                                                                    : isRecommended
                                                                        ? 'bg-red-600 text-white shadow-xs'
                                                                        : unlocked
                                                                            ? 'bg-slate-100 text-slate-700'
                                                                            : 'bg-slate-100 text-slate-400'
                                                            }`}>
                                                                {isDone ? <CheckCircle2 size={17} /> : unit.unitNumber}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap text-[11px] font-semibold text-slate-500">
                                                                    <span>Module {unit.unitNumber} · {unit.trackBadge}</span>
                                                                    {!unlocked ? (
                                                                        <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                                                                            · <Lock size={10} /> Pro
                                                                        </span>
                                                                    ) : unit.isFreePreview && !isDone ? (
                                                                        <span className="text-emerald-700 font-bold">· ফ্রি</span>
                                                                    ) : null}
                                                                    {masteryCount > 0 && (
                                                                        <span className="text-emerald-700 font-bold">· Mastery {masteryCount}%</span>
                                                                    )}
                                                                </div>
                                                                <h3 className="text-[15px] sm:text-base font-bold text-slate-900 mt-0.5 leading-snug">
                                                                    {unit.titleBn}
                                                                </h3>
                                                                <div className="flex items-center gap-3 mt-1 text-[11px] font-medium text-slate-500">
                                                                    <span>৬ ধাপ (Lecture Sheet, শব্দ, বাক্য, Quiz ও Speaking)</span>
                                                                    <Link
                                                                        href={unit.deepLabHref}
                                                                        title={unit.deepLabLabel}
                                                                        className="text-slate-600 hover:text-red-600 font-semibold whitespace-nowrap transition"
                                                                    >
                                                                        Lab ↗
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-end gap-2 shrink-0 pl-12 sm:pl-0">
                                                            <button
                                                                type="button"
                                                                onClick={() => openUnit(unit)}
                                                                className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 ${
                                                                    unlocked
                                                                        ? isDone
                                                                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                                                                            : isRecommended
                                                                                ? 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
                                                                                : 'bg-slate-900 hover:bg-slate-800 text-white'
                                                                        : 'bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-900 border border-slate-200'
                                                                }`}
                                                            >
                                                                {unlocked ? (
                                                                    <>
                                                                        <Play size={12} fill="currentColor" />
                                                                        {isDone ? 'Review' : 'শুরু করুন'}
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Lock size={12} /> Unlock
                                                                    </>
                                                                )}
                                                            </button>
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
                                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                                    DAILY CHALLENGE
                                </span>
                                <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                                    আজকের Daily Speaking Mission
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">প্রতিটি Mission শেষ করলে +২৫ XP ও Daily Streak বজায় থাকবে</p>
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
                                                onClick={() => selectView('path')}
                                                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold shrink-0 cursor-pointer"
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
                                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2 px-1">
                                    <span>{grp.group}</span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                        {items.length}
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
                        onClick={() => selectView('path')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold cursor-pointer ${
                            activeView === 'path' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🎓</span>
                        <span>১০০ Course</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('fluency')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold cursor-pointer ${
                            activeView === 'fluency' ? 'bg-slate-900 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">⚡</span>
                        <span>৫০০ বাক্য</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('tense')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold cursor-pointer ${
                            activeView === 'tense' ? 'bg-slate-900 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">⭐</span>
                        <span>৯-Tense</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('oxford')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold cursor-pointer ${
                            activeView === 'oxford' ? 'bg-slate-900 text-white' : 'text-slate-500'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🇬🇧</span>
                        <span>Oxford</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => selectView('practice')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold cursor-pointer ${
                            activeView === 'practice' ? 'bg-slate-900 text-white' : 'text-slate-500'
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
