'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import Navbar from '../../../components/Navbar';
import {
    ArrowLeft, ArrowUpRight, Radio, MessageSquare, Library, Pencil, PenLine,
    SpellCheck, BookOpen, Zap, Flame, Trophy, Sparkles, Award, Layers,
    CheckCircle2, Compass, CheckSquare, Target, Play, AlertTriangle, Mic, Repeat, Search
} from 'lucide-react';

export default function SpokenEnglishDashboard() {
    const [streak, setStreak] = useState(0);
    const [xp, setXp] = useState(0);
    const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});
    const [toolTrack, setToolTrack] = useState<'all' | 'starter' | 'grammar' | 'speaking' | 'labs'>('all');
    const [toolSearch, setToolSearch] = useState('');

    useEffect(() => {
        // Load streak from localstorage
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
            setStreak(s === 0 ? 1 : s); // give 1 day starter motivation
        } catch {
            setStreak(1);
        }

        // Load XP
        const storedXp = Number(localStorage.getItem('spoken_xp') || 120);
        setXp(storedXp);

        // Load daily missions state for today
        const todayStr = new Date().toISOString().slice(0, 10);
        const storedMissions = JSON.parse(localStorage.getItem(`daily_missions_${todayStr}`) || '{}');
        setCompletedMissions(storedMissions);
    }, []);

    const toggleMission = (id: string) => {
        const todayStr = new Date().toISOString().slice(0, 10);
        const updated = { ...completedMissions, [id]: !completedMissions[id] };
        setCompletedMissions(updated);
        localStorage.setItem(`daily_missions_${todayStr}`, JSON.stringify(updated));

        // Add 25 XP
        if (updated[id]) {
            const newXp = xp + 25;
            setXp(newXp);
            localStorage.setItem('spoken_xp', String(newXp));
        }
    };

    const dailyMissions = [
        {
            id: 'm_online_test_100',
            title: '🎯 ১০০ নম্বরের মেগা অনলাইন টেস্ট (৩০ মিনিট): টেন্সেস ও মোডাল ভার্বস লাইভ পরীক্ষা দিন',
            link: '/dashboard/spoken-english/online-test',
            icon: '🏆',
            actionText: 'টেস্ট দিন',
        },
        {
            id: 'm0',
            title: 'স্টেপ-বাই-স্টেপ ১টি লেসনের ৬-ধাপের রূপান্তর প্র্যাকটিস করুন',
            link: '/dashboard/spoken-english/lessons',
            icon: '📘',
            actionText: 'লেসনে যান',
        },
        {
            id: 'm1',
            title: 'জিহ্বার জড়তা কাটান (১টি Tongue Twister বলুন)',
            link: '/dashboard/spoken-english/pronunciation',
            icon: '👅',
            actionText: 'উচ্চারণ ল্যাবে যান',
        },
        {
            id: 'm2',
            title: '১টি জাদুকরী ফর্মুলা শিখে ৩টি বাক্য তৈরি করুন',
            link: '/dashboard/spoken-english/patterns',
            icon: '💡',
            actionText: 'প্যাটার্ন বিল্ডারে যান',
        },
        {
            id: 'm3',
            title: 'বাঙালিদের ৩টি কমন ভুল ও সঠিক রূপ শিখুন',
            link: '/dashboard/spoken-english/common-mistakes',
            icon: '⚠️',
            actionText: 'কমন ভুল শুধরান',
        },
        {
            id: 'm4',
            title: '১-মিনিট একক স্পিকিং সিমুলেটরে কথা বলুন',
            link: '/dashboard/spoken-english/solo-speech',
            icon: '🎙️',
            actionText: 'একক স্পিকিং টেস্ট',
        },
        {
            id: 'm5',
            title: 'বাস্তব জীবনের ১টি দৃশ্যপটের রোলপ্লে ডায়ালগ চর্চা করুন',
            link: '/dashboard/spoken-english/conversations',
            icon: '🗣️',
            actionText: 'রোলপ্লে প্র্যাকটিস',
        },
        {
            id: 'm6',
            title: 'Headway অডিও শুনে ডিকটেশন ও শ্যাডোয়িং করুন',
            link: '/dashboard/spoken-english/headway',
            icon: '🎧',
            actionText: 'লিসেনিং শুরু করুন',
        },
        {
            id: 'm_labs_0',
            title: 'LearnCare একাডেমি ল্যাব: ১টি টেন্স বা মোডাল শিট প্র্যাকটিস করুন',
            link: '/dashboard/spoken-english/academy-labs',
            icon: '🔬',
            actionText: 'ল্যাব খুলুন',
        },
        {
            id: 'm_labs_1',
            title: '৩০০ স্পোকেন বাক্যের ৩টি বিকল্প ভ্যারিয়েশন মেগা ল্যাবে টেস্ট দিন',
            link: '/dashboard/spoken-english/academy-labs/view?file=Master_300_Daily_Spoken_Sentences_Mega_Lab.html',
            icon: '⚡',
            actionText: 'মেগা ল্যাব',
        },
    ];

    const completedMissionCount = Object.values(completedMissions).filter(Boolean).length;

    const features = [
        {
            track: 'starter',
            title: 'Starter: অক্ষর থেকে ইংরেজি শব্দ পড়ুন',
            desc: 'A–Z ধ্বনি চিনুন, বানানের ধরন শুনুন এবং ছবিসহ ধ্বনি জুড়ে প্রথম শব্দ পড়ার অনুশীলন করুন।',
            href: '/learn/foundations/sounds',
            icon: <BookOpen className="text-indigo-600" size={26} />,
            color: 'from-indigo-50 via-blue-50 to-sky-50 border-indigo-200 hover:border-indigo-400 shadow-sm',
            badge: 'START HERE · BEGINNER',
            badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300'
        },
        {
            track: 'starter',
            title: 'Starter: প্রথম সহজ বাক্য ও ৪৪টি IPA ধ্বনি',
            desc: 'Sight Words দিয়ে প্রথম ছোট বাক্য পড়া ও ৪৪টি ব্রিটিশ IPA উচ্চারণ অনুশীলন।',
            href: '/learn/foundations/sentences',
            icon: <Sparkles className="text-sky-600" size={26} />,
            color: 'from-sky-50 via-cyan-50 to-indigo-50 border-sky-200 hover:border-sky-400 shadow-sm',
            badge: 'STARTER SENTENCES & IPA',
            badgeColor: 'bg-sky-100 text-sky-800 border-sky-300'
        },
        {
            track: 'labs',
            title: 'LearnCare Academy Master Labs & Sheets',
            desc: '৩০০ স্পোকেন বাক্যের ৩টি বিকল্প ভ্যারিয়েশন, কজেটিভ ভার্বস, স্পোকেন প্যাসিভ, ১০০ ও ২০০ রিয়েল-লাইফ কনভারসেশন, ১২টি টেন্স ও ২২টি মোডাল ভার্ব শিট সহ ৪৮টি সম্পূর্ণ ইন্টার-অ্যাক্টিভ ল্যাব ও লেকচার শিট।',
            href: '/dashboard/spoken-english/academy-labs',
            icon: <Sparkles className="text-amber-500" size={26} />,
            color: 'from-amber-50 via-orange-50 to-rose-50 border-amber-300 hover:border-amber-500 shadow-md ring-1 ring-amber-400/20',
            badge: '🔥 48 INTERACTIVE MASTER LABS',
            badgeColor: 'bg-amber-100 text-amber-900 border-amber-300'
        },
        {
            track: 'labs',
            title: '১০০ নম্বরের মেগা অনলাইন টেস্ট (৩০ মিনিট)',
            desc: 'প্রেজেন্ট, পাস্ট, ফিউচার ও সকল মোডাল ভার্বের ওপর ১০০ প্রশ্নের লাইভ পরীক্ষা, অটো মার্কিং ও দুর্বলতা নির্ণয়।',
            href: '/dashboard/spoken-english/online-test',
            icon: <Award className="text-purple-600" size={26} />,
            color: 'from-purple-50 via-fuchsia-50 to-indigo-50 border-purple-200 hover:border-purple-400 shadow-sm',
            badge: '🎯 100 MARKS LIVE EXAM',
            badgeColor: 'bg-purple-100 text-purple-800 border-purple-200'
        },
        {
            track: 'labs',
            title: '300 Daily Sentences & 3 Variations Mega Lab',
            desc: 'প্রতিটি বাংলা বাক্যের জন্য ৩টি চমৎকার ইংরেজি বিকল্প (Smart, Casual, Formal), অডিও লিসেনিং ড্রিল ও লাইভ মাল্টিপল চয়েস টেস্ট।',
            href: '/dashboard/spoken-english/academy-labs/view?file=Master_300_Daily_Spoken_Sentences_Mega_Lab.html',
            icon: <Zap className="text-purple-600" size={26} />,
            color: 'from-purple-50 via-indigo-50 to-blue-50 border-purple-200 hover:border-purple-400 shadow-sm',
            badge: '⚡ 3-VARIATION ENGINE & TEST',
            badgeColor: 'bg-purple-100 text-purple-800 border-purple-200'
        },
        {
            track: 'grammar',
            title: 'Causative Verbs Master Lab',
            desc: 'নিজে না করে অন্যকে দিয়ে কাজ করানোর সম্পূর্ণ ৫টি ফর্মুলা (Make, Have, Get, Let, Help), ৬০টি সহজ বাক্য ও ৮টি প্র্যাকটিস সেশন।',
            href: '/dashboard/spoken-english/causative-verbs',
            icon: <Zap className="text-cyan-600" size={26} />,
            color: 'from-cyan-50 via-sky-50 to-blue-50 border-cyan-200 hover:border-cyan-400 shadow-sm',
            badge: '⚡ 8 PRACTICE SESSIONS',
            badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-200'
        },
        {
            track: 'grammar',
            title: 'Spoken Passive Voice & Daily Sentences',
            desc: 'দৈনন্দিন স্পোকেন ইংলিশে ৮টি টেন্সের প্যাসিভ, মোডাল প্যাসিভ, নেটিভদের ইনফরমাল Get-Passive এবং ৫০ নম্বরের লাইভ ওয়ার্কবুক।',
            href: '/dashboard/spoken-english/passive-voice',
            icon: <Repeat className="text-teal-600" size={26} />,
            color: 'from-teal-50 via-emerald-50 to-cyan-50 border-teal-200 hover:border-teal-400 shadow-sm',
            badge: '🔄 PASSIVE VOICE LAB',
            badgeColor: 'bg-teal-100 text-teal-800 border-teal-200'
        },
        {
            track: 'grammar',
            title: 'Step-by-Step Spoken English Mastery',
            desc: 'am/is/are থেকে শুরু করে সকল Tense, Modals ও Spoken Structures — ৬-ধাপের বাক্য রূপান্তর (+, -, ?, ?-, WH+, WH-), নেটিভ স্টাইল, প্রশ্নোত্তর ও সেন্টেন্স বিল্ডার।',
            href: '/dashboard/spoken-english/lessons',
            icon: <BookOpen className="text-indigo-600" size={26} />,
            color: 'from-indigo-50 via-blue-50 to-purple-50 border-indigo-200 hover:border-indigo-400 shadow-sm',
            badge: '🌟 FLAGSHIP STEP-BY-STEP COURSE',
            badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300'
        },
        {
            track: 'speaking',
            title: '50 Real-Life Situations Lab',
            desc: 'সহজ থেকে ইন্টারমিডিয়েট ৫০টি বাস্তব জীবনের দৃশ্যপট (প্রতিটিতে ১০টি ডায়ালগ ও উচ্চারণ) — কথা শুরু করার ৩টি বাক্য (Ice Breakers), টার্ন-বাই-টার্ন রোলপ্লে ও লাইভ মাইক টেস্ট।',
            href: '/dashboard/spoken-english/conversations',
            icon: <MessageSquare className="text-emerald-600" size={26} />,
            color: 'from-emerald-50 via-teal-50 to-green-50 border-emerald-200 hover:border-emerald-400 shadow-sm',
            badge: '🎭 50 SITUATIONS ROLEPLAY',
            badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
        },
        {
            track: 'grammar',
            title: 'Common Mistakes & False Habits',
            desc: 'বাঙালিদের বহুল প্রচলিত ২৫+ ভুল যেমন "I am agree", "Cousin brother", "He told to me"-এর সহজ বাংলা ব্যাখ্যা ও শুদ্ধ রূপ।',
            href: '/dashboard/spoken-english/common-mistakes',
            icon: <AlertTriangle className="text-rose-600" size={26} />,
            color: 'from-rose-50 via-pink-50 to-orange-50 border-rose-200 hover:border-rose-400 shadow-sm',
            badge: '🔥 100% FREE & MUST LEARN',
            badgeColor: 'bg-rose-100 text-rose-800 border-rose-300'
        },
        {
            track: 'speaking',
            title: '1-Minute Solo Speech Simulator',
            desc: 'পার্টনার ছাড়াই ২০+ টপিকে ১৫ সেকেন্ড ভেবে ৬০ সেকেন্ড অনর্গল বলুন। লাইভ ভয়েস রেকর্ড ও সেলফ-অ্যাসেসমেন্ট।',
            href: '/dashboard/spoken-english/solo-speech',
            icon: <Mic className="text-teal-600" size={26} />,
            color: 'from-teal-50 via-emerald-50 to-cyan-50 border-teal-200 hover:border-teal-400 shadow-sm',
            badge: '🎙️ SOLO PRACTICE JAM',
            badgeColor: 'bg-teal-100 text-teal-800 border-teal-300'
        },
        {
            track: 'grammar',
            title: 'Sentence Formulas & Patterns',
            desc: 'মুখস্থ না করে মাত্র একটি ফর্মুলা দিয়ে শত শত বাক্য নিজে নিজে বানিয়ে মুখে বলার ম্যাজিক মেথড।',
            href: '/dashboard/spoken-english/patterns',
            icon: <Layers className="text-amber-500" size={26} />,
            color: 'from-amber-50 via-orange-50 to-yellow-50 border-amber-200 hover:border-amber-400 shadow-sm',
            badge: '⚡ PATTERN ENGINE',
            badgeColor: 'bg-amber-100 text-amber-800 border-amber-300'
        },
        {
            track: 'starter',
            title: 'Pronunciation & Tongue Twisters',
            desc: 'জিহ্বার জড়তা কাটানোর টাং টুইস্টার ও রিয়েল-টাইম এআই স্পিচ অ্যানালাইজার দিয়ে ব্রিটিশ উচ্চারণ শিখুন।',
            href: '/dashboard/spoken-english/pronunciation',
            icon: <Sparkles className="text-cyan-600" size={24} />,
            color: 'from-cyan-50 to-blue-50 border-cyan-100 hover:border-cyan-300',
            badge: '100% FREE LIVE SPEAK',
            badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-200'
        },
        {
            track: 'starter',
            title: 'Headway Audio Dictation',
            desc: 'New Headway লেসনের ব্রিটিশ অডিওর সাথে শ্যাডোয়িং এবং লিসেনিং টু স্পিকিং প্র্যাকটিস।',
            href: '/dashboard/spoken-english/headway',
            icon: <Radio className="text-teal-600" size={24} />,
            color: 'from-teal-50 to-cyan-50 border-teal-100 hover:border-teal-300',
            badge: 'BRITISH ACCENT LAB',
            badgeColor: 'bg-teal-100 text-teal-800 border-teal-200'
        },
        {
            track: 'speaking',
            title: 'AI Conversation Simulator',
            desc: 'বাস্তব জীবনের বিভিন্ন বিষয়ে এআই টিউটরের সাথে ভয়েসে সরাসরি কথা বলে ফ্লুয়েন্সি বাড়ান।',
            href: '/dashboard/ai-conversation',
            icon: <MessageSquare className="text-rose-600" size={24} />,
            color: 'from-rose-50 to-orange-50 border-rose-100 hover:border-rose-300',
            badge: 'AI VOICE PARTNER',
            badgeColor: 'bg-rose-100 text-rose-800 border-rose-200'
        },
        {
            track: 'speaking',
            title: 'English Stories with Bengali Audio',
            desc: 'সহজ ও আকর্ষণীয় ইংরেজি গল্প পড়ুন। যেকোনো শব্দে ট্যাপ করলেই সাথে সাথে বাংলা অর্থ ও উচ্চারণ দেখুন।',
            href: '/dashboard/stories',
            icon: <Library className="text-indigo-600" size={24} />,
            color: 'from-indigo-50 to-blue-50 border-indigo-100 hover:border-indigo-300',
            badge: 'FUN READING',
            badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200'
        },
        {
            track: 'grammar',
            title: 'Grammar Academy for Speaking',
            desc: 'ভুল ছাড়া কথা বলতে প্রয়োজনীয় বেসিক ব্যাকরণ ইউনিট-ভিত্তিক পাঠ ও ইন্টারেক্টিভ কুইজ।',
            href: '/dashboard/spoken-english/grammar-academy',
            icon: <Pencil className="text-violet-600" size={24} />,
            color: 'from-violet-50 to-purple-50 border-violet-100 hover:border-violet-300',
            badge: 'SPEAKING GRAMMAR',
            badgeColor: 'bg-violet-100 text-violet-800 border-violet-200'
        },
        {
            track: 'grammar',
            title: 'Grammar Practice Quizzes',
            desc: 'সহজ থেকে অ্যাডভান্সড লেভেলের মাল্টিপল চয়েস কুইজ দিয়ে নিজের দুর্বলতা চিহ্নিত করুন।',
            href: '/dashboard/grammar-practice',
            icon: <PenLine className="text-purple-600" size={24} />,
            color: 'from-purple-50 to-indigo-50 border-purple-100 hover:border-purple-300',
            badge: 'QUIZ ENGINE',
            badgeColor: 'bg-purple-100 text-purple-800 border-purple-200'
        },
        {
            track: 'grammar',
            title: 'AI Grammar Checker',
            desc: 'আপনার লেখা যেকোনো বাক্য বা প্যারাগ্রাফ চেক করুন, এআই বাংলায় ভুলগুলো বুঝিয়ে দেবে।',
            href: '/dashboard/grammar',
            icon: <SpellCheck className="text-indigo-600" size={24} />,
            color: 'from-indigo-50 to-blue-50 border-indigo-100 hover:border-indigo-300',
            badge: 'INSTANT EXPLANATION',
            badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200'
        },
        {
            track: 'speaking',
            title: 'Vocabulary & High-Frequency Words',
            desc: 'দৈনন্দিন কথপোকথনে ব্যবহৃত গুরুত্বপূর্ণ ভার্ব, ফ্রেজাল ভার্ব, প্রিপজিশন ও ইডিয়মস।',
            href: '/dashboard/spoken-english/words',
            icon: <BookOpen className="text-amber-600" size={24} />,
            color: 'from-amber-50 to-yellow-50 border-amber-100 hover:border-amber-300',
            badge: 'DAILY WORDS',
            badgeColor: 'bg-amber-100 text-amber-800 border-amber-200'
        },
        {
            track: 'speaking',
            title: 'Oxford 3000™ Words Audio App',
            desc: 'ব্রিটিশ IPA ও মাইক্রোফোন উচ্চারণ টেস্ট সহ প্রতিদিনের ৩০০০ প্রয়োজনীয় ইংরেজি শব্দ।',
            href: '/3000-words',
            icon: <BookOpen className="text-indigo-600" size={24} />,
            color: 'from-indigo-50 to-violet-50 border-indigo-100 hover:border-indigo-300',
            badge: '3000 WORDS APP',
            badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200'
        }
    ];

    const filteredFeatures = useMemo(() => {
        const q = toolSearch.trim().toLowerCase();
        return features.filter(f => {
            const matchTrack = toolTrack === 'all' || f.track === toolTrack;
            const matchQuery = !q || f.title.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q) || f.badge.toLowerCase().includes(q);
            return matchTrack && matchQuery;
        });
    }, [toolTrack, toolSearch]);

    return (
        <div className="min-h-screen bg-[#FAF9F6] font-sans pb-24">
            <Navbar dark />

            {/* Header Banner */}
            <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-indigo-950 px-6 py-12 lg:px-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="mx-auto max-w-6xl relative z-10">
                    <div className="flex flex-wrap items-start justify-between gap-6">
                        <div>
                            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-teal-300 hover:underline mb-3 font-semibold">
                                <ArrowLeft size={14} /> Back to Portal
                            </Link>
                            <span className="flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-teal-300 mb-3 w-fit">
                                <Sparkles size={11} /> 100% FREE SELF-DEVELOPMENT ECOSYSTEM
                            </span>
                            <h1 className="text-3xl font-black lg:text-5xl leading-tight">
                                Spoken English &<br />
                                <span className="bg-gradient-to-r from-teal-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent">Complete Fluency Hub</span>
                            </h1>
                            <p className="mt-3 text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                                কোনো পেইড কোর্স ছাড়াও প্রতিদিন ঘরে বসে মুখের জড়তা দূর করুন, ফর্মুলা দিয়ে বাক্য তৈরি করুন এবং এআই-এর সাথে কথা বলে আত্মবিশ্বাসী স্পিকার হয়ে উঠুন।
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link href="/dashboard"
                                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-black text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-900/30">
                                Switch to IELTS Hub <ArrowUpRight size={16} />
                            </Link>
                        </div>
                    </div>

                    {/* Stats Dashboard */}
                    <div className="mt-8 flex flex-wrap gap-4">
                        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-5 py-3.5 flex items-center gap-3">
                            <Flame size={22} className="text-orange-400" />
                            <div>
                                <p className="text-2xl font-black">{streak} Days</p>
                                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Daily Streak</p>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-5 py-3.5 flex items-center gap-3">
                            <Trophy size={22} className="text-amber-400" />
                            <div>
                                <p className="text-2xl font-black">{xp} XP</p>
                                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Fluency Score</p>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-5 py-3.5 flex items-center gap-3">
                            <Target size={22} className="text-teal-400" />
                            <div>
                                <p className="text-2xl font-black">{completedMissionCount} / {dailyMissions.length}</p>
                                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Today's Missions</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Daily Fluency Missions Widget (Gamification) */}
            <div className="mx-auto max-w-6xl px-6 -mt-6 relative z-20">
                <div className="bg-white border-2 border-teal-500/30 rounded-3xl p-6 sm:p-8 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="bg-teal-100 text-teal-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                                    DAILY MISSION
                                </span>
                                <span className="text-xs font-bold text-slate-500">
                                    আজকের ৫ মিনিটের প্র্যাকটিস টাস্ক
                                </span>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                                Today's Fluency Challenge
                            </h2>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-bold text-slate-500 mb-1">
                                অগ্রগতি: {completedMissionCount} of {dailyMissions.length} সম্পন্ন
                            </p>
                            <div className="w-36 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-500"
                                    style={{ width: `${(completedMissionCount / dailyMissions.length) * 100}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Missions Checklist Grid */}
                    <div className="grid sm:grid-cols-2 gap-3.5">
                        {dailyMissions.map(m => {
                            const isDone = completedMissions[m.id];
                            return (
                                <div
                                    key={m.id}
                                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                                        isDone
                                            ? 'bg-emerald-50/70 border-emerald-200'
                                            : 'bg-slate-50 hover:bg-teal-50/40 border-slate-200/80'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => toggleMission(m.id)}
                                            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition shrink-0 ${
                                                isDone
                                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                                    : 'border-slate-300 hover:border-teal-500 bg-white'
                                            }`}
                                        >
                                            {isDone && <CheckCircle2 size={16} />}
                                        </button>
                                        <div>
                                            <p className={`text-xs sm:text-sm font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                                <span className="mr-1.5">{m.icon}</span> {m.title}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href={m.link}
                                        className="text-[11px] font-black text-teal-700 bg-white border border-teal-200 hover:bg-teal-600 hover:text-white px-3 py-1.5 rounded-xl transition shrink-0 shadow-2xs"
                                    >
                                        {m.actionText} →
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Premier Academy Master Labs Banner */}
            <div className="mx-auto max-w-6xl px-6 pt-12">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950/70 to-slate-950 p-6 sm:p-8 text-white border-2 border-amber-500/40 shadow-2xl">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-amber-400 text-slate-950 px-3 py-1 text-xs font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                                    <Sparkles size={13} /> LearnCare Academy Exclusive
                                </span>
                                <span className="rounded-full bg-white/10 text-amber-300 border border-amber-400/30 px-3 py-1 text-xs font-bold">
                                    ৪৮টি ইন্টারঅ্যাক্টিভ মাস্টার ল্যাব
                                </span>
                            </div>
                            <Link
                                href="/dashboard/spoken-english/academy-labs"
                                className="inline-flex items-center gap-2 text-xs font-black text-amber-300 hover:text-white bg-white/10 hover:bg-white/20 border border-amber-400/40 px-4 py-2 rounded-xl transition"
                            >
                                সব ৪৮টি একাডেমি ল্যাব দেখুন <ArrowUpRight size={15} />
                            </Link>
                        </div>

                        <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                            LearnCare Academy <span className="bg-gradient-to-r from-amber-400 via-orange-300 to-amber-200 bg-clip-text text-transparent">Master Practice Labs & Sheets</span>
                        </h2>
                        <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                            ৩০০ নিত্যদিনের বাক্যের ৩টি বিকল্প ভ্যারিয়েশন, কজেটিভ ভার্বস, স্পোকেন প্যাসিভ ভয়েস, ১০০ ও ২০০ রিয়েল-লাইফ কনভারসেশন, ১২টি টেন্স ও ২২টি মোডাল ভার্ব প্র্যাকটিস শিট সহ ৪৭টি সম্পূর্ণ ইন্টার-অ্যাক্টিভ স্পোকেন ল্যাব এবং প্রতিটি ইউনিটের অফিসিয়াল পিডিএফ লেকচার শিট।
                        </p>

                        {/* Quick Module Jump Pills */}
                        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                            <Link
                                href="/dashboard/spoken-english/academy-labs/view?file=Master_300_Daily_Spoken_Sentences_Mega_Lab.html"
                                className="p-3 rounded-2xl bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400/50 transition group"
                            >
                                <p className="text-[10px] font-bold text-amber-400 uppercase">মেগা ল্যাব</p>
                                <p className="text-xs font-black text-white group-hover:text-amber-300 mt-0.5">৩০০ বাক্য ও ৩ বিকল্প</p>
                                <p className="text-[10px] text-slate-400 mt-1">লিসেনিং + লাইভ টেস্ট →</p>
                            </Link>

                            <Link
                                href="/dashboard/spoken-english/academy-labs/view?file=Real_Life_Everyday_Conversations_100_Master.html"
                                className="p-3 rounded-2xl bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/50 transition group"
                            >
                                <p className="text-[10px] font-bold text-emerald-400 uppercase">১০০ কনভারসেশন</p>
                                <p className="text-xs font-black text-white group-hover:text-emerald-300 mt-0.5">১০০ রিয়েল ডায়ালগ</p>
                                <p className="text-[10px] text-slate-400 mt-1">ফুল রোলপ্লে ড্রিল →</p>
                            </Link>

                            <Link
                                href="/dashboard/spoken-english/causative-verbs"
                                className="p-3 rounded-2xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/50 transition group"
                            >
                                <p className="text-[10px] font-bold text-cyan-400 uppercase">কজেটিভ ভার্বস</p>
                                <p className="text-xs font-black text-white group-hover:text-cyan-300 mt-0.5">Make, Have, Get...</p>
                                <p className="text-[10px] text-slate-400 mt-1">৫০ টেস্ট ও ফর্মুলা →</p>
                            </Link>

                            <Link
                                href="/dashboard/spoken-english/passive-voice"
                                className="p-3 rounded-2xl bg-white/5 hover:bg-teal-500/20 border border-white/10 hover:border-teal-400/50 transition group"
                            >
                                <p className="text-[10px] font-bold text-teal-400 uppercase">স্পোকেন প্যাসিভ</p>
                                <p className="text-xs font-black text-white group-hover:text-teal-300 mt-0.5">৮ টেন্স ও Get-Passive</p>
                                <p className="text-[10px] text-slate-400 mt-1">৫০ ড্রিল ও স্কোর →</p>
                            </Link>

                            <Link
                                href="/dashboard/spoken-english/academy-labs?category=tenses"
                                className="p-3 rounded-2xl bg-white/5 hover:bg-indigo-500/20 border border-white/10 hover:border-indigo-400/50 transition group"
                            >
                                <p className="text-[10px] font-bold text-indigo-400 uppercase">টেন্স মাস্টার ল্যাব</p>
                                <p className="text-xs font-black text-white group-hover:text-indigo-300 mt-0.5">১২টি Tenses শিট</p>
                                <p className="text-[10px] text-slate-400 mt-1">৫০০ Verbs ইঞ্জিন →</p>
                            </Link>

                            <Link
                                href="/dashboard/spoken-english/academy-labs?category=modals"
                                className="p-3 rounded-2xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/50 transition group"
                            >
                                <p className="text-[10px] font-bold text-rose-400 uppercase">মোডাল ভার্বস</p>
                                <p className="text-xs font-black text-white group-hover:text-rose-300 mt-0.5">২২টি Modals শিট</p>
                                <p className="text-[10px] text-slate-400 mt-1">এনসাইক্লোপিডিয়া ড্রিল →</p>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* New Flagship Courses Showcase */}
            <div className="mx-auto max-w-6xl px-6 pt-8">
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Course 1: Step-by-Step Spoken English Mastery */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 p-8 text-white border-2 border-indigo-500/30 shadow-xl flex flex-col justify-between">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                                    ⭐ মূল স্পোকেন কোর্স (Flagship)
                                </span>
                                <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold">
                                    100% Free
                                </span>
                            </div>
                            <h3 className="text-2xl font-black text-white leading-tight">
                                স্টেপ-বাই-স্টেপ স্পোকেন ইংলিশ মাস্টার কোর্স
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-indigo-200/90 leading-relaxed">
                                <code className="bg-indigo-900/60 px-1.5 py-0.5 rounded text-indigo-300 font-mono">am/is/are</code> থেকে শুরু করে সকল Tense, Modals ও স্পোকেন স্ট্রাকচার। প্রতিটি লেসনে সম্পূর্ণ বাংলা ব্যাখ্যা, ৬-ধাপের বাক্য রূপান্তর (+, -, ?, ?-, WH+, WH-), নেটিভ অল্টারনেটিভস ও সেন্টেন্স বিল্ডার।
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-indigo-300">
                                <span className="bg-white/10 px-2.5 py-1 rounded-lg">🔄 ৬-ধাপের রূপান্তর (+, -, ?, ?-, WH+, WH-)</span>
                                <span className="bg-white/10 px-2.5 py-1 rounded-lg">🎙️ ব্রিটিশ অডিও ও লাইভ মাইক টেস্ট</span>
                                <Link href="/dashboard/spoken-english/causative-verbs" className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/40 px-2.5 py-1 rounded-lg transition font-bold">⚡ লেসন ২৭: কজেটিভ ভার্বস →</Link>
                                <Link href="/dashboard/spoken-english/passive-voice" className="bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-400/40 px-2.5 py-1 rounded-lg transition font-bold">🔄 লেসন ২৮: স্পোকেন প্যাসিভ →</Link>
                            </div>
                        </div>
                        <div className="mt-6">
                            <Link
                                href="/dashboard/spoken-english/lessons"
                                className="inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-6 py-3.5 transition shadow-lg shadow-indigo-900/40"
                            >
                                লেসনগুলো শুরু করুন <ArrowUpRight size={18} />
                            </Link>
                        </div>
                    </div>

                    {/* Course 2: 50 Real-Life Situations Lab */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 via-emerald-950 to-slate-900 p-8 text-white border-2 border-teal-500/30 shadow-xl flex flex-col justify-between">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 px-3 py-1 text-[10px] font-black uppercase tracking-wider">
                                    🎭 রিয়েল-লাইফ কনভারসেশন ল্যাব
                                </span>
                                <span className="rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-bold">
                                    ৫০টি দৃশ্যপট
                                </span>
                            </div>
                            <h3 className="text-2xl font-black text-white leading-tight">
                                ৫০টি বাস্তব জীবনের কনভারসেশন সিমুলেটর
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-teal-200/90 leading-relaxed">
                                কফি শপ, হোটেল, রেস্তোরাঁ, ইন্টারভিউ, ডাক্তার, এয়ারপোর্ট, ফ্রিল্যান্সিং, ভিসা ইন্টারভিউ ও শপিং। কথা শুরু করার বাক্য (Ice Breakers), লাইভ মাইক দিয়ে টার্ন-বাই-টার্ন রোলপ্লে এবং প্রতিটি ডায়ালগের ৩টি বিকল্প ড্রপডাউন এক্সপ্রেশন।
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-teal-300">
                                <span className="bg-white/10 px-2.5 py-1 rounded-lg">🚀 ৩টি Conversation Starter</span>
                                <span className="bg-white/10 px-2.5 py-1 rounded-lg">🎙️ Speaker A / B রোলপ্লে</span>
                                <span className="bg-white/10 px-2.5 py-1 rounded-lg">💡 ৩টি বিকল্প অভিব্যক্তি ড্রপডাউন</span>
                            </div>
                        </div>
                        <div className="mt-6">
                            <Link
                                href="/dashboard/spoken-english/conversations"
                                className="inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm px-6 py-3.5 transition shadow-lg shadow-teal-900/40"
                            >
                                কনভারসেশন ল্যাবে যান <ArrowUpRight size={18} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4-Step Spoken English Mastery Roadmap */}
            <div className="mx-auto max-w-6xl px-6 pt-12">
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-md">
                    <div className="max-w-2xl mb-6">
                        <span className="text-[10px] font-black uppercase tracking-widest text-teal-400 bg-teal-400/10 px-2.5 py-0.5 rounded-full border border-teal-400/20">
                            LEARNING ROADMAP
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black mt-2">
                            কোর্স ছাড়াই যেভাবে ইংরেজি বলা শিখবেন (৪টি বৈজ্ঞানিক ধাপ)
                        </h3>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                            <span className="text-xs font-black text-teal-400 bg-teal-400/10 px-2 py-0.5 rounded-lg">ধাপ ১</span>
                            <h4 className="font-bold text-white text-sm mt-2 mb-1">মুখের জড়তা দূর করুন</h4>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                                প্রতিদিন টাং টুইস্টার বলুন। জিহ্বা ও ঠোঁটের পেশী ইংরেজির জন্য ফ্রি হবে।
                            </p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                            <span className="text-xs font-black text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-lg">ধাপ ২</span>
                            <h4 className="font-bold text-white text-sm mt-2 mb-1">ফর্মুলা দিয়ে বাক্য বানান</h4>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                                গ্রামার মুখস্থ না করে প্যাটার্ন ফর্মুলা দিয়ে শত শত বাক্য নিজে নিজে বানিয়ে মুখে বলুন।
                            </p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                            <span className="text-xs font-black text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-lg">ধাপ ৩</span>
                            <h4 className="font-bold text-white text-sm mt-2 mb-1">সিচুয়েশনাল ডায়ালগ</h4>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                                ইন্টারভিউ, ডাক্তার, রেস্টুরেন্ট ও শপিংয়ের প্র্যাকটিক্যাল ফ্রেজগুলো বারবার মুখে চর্চা করুন।
                            </p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                            <span className="text-xs font-black text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-lg">ধাপ ৪</span>
                            <h4 className="font-bold text-white text-sm mt-2 mb-1">লিসেনিং ও শ্যাডোয়িং</h4>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                                Headway ব্রিটিশ অডিও শুনুন এবং সাথে সাথে সুর ও টান হুবহু নকল করে মুখে বলুন।
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* All Features Grid with Guided Filter & Search */}
            <div className="mx-auto max-w-6xl px-6 pt-12">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Spoken English Learning Tools</h2>
                        <p className="text-xs text-slate-500 mt-1">
                            নিচে আপনার শেখার ধাপ অনুযায়ী ফিল্টার করুন বা সার্চ করে টুল বেছে নিন।
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/study-plan"
                            className="text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition"
                        >
                            🧭 ৩০-দিনের রোডম্যাপ
                        </Link>
                        <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-full">
                            ✨ {filteredFeatures.length}টি টুল দেখাচ্ছে
                        </span>
                    </div>
                </div>

                {/* Search + Track Filter */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-2xs space-y-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={toolSearch}
                            onChange={(e) => setToolSearch(e.target.value)}
                            placeholder="টুল খুঁজুন (যেমন: Causative, Passive, Tense, Test, IPA, Conversation)..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm outline-none focus:border-teal-500 focus:bg-white transition"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { id: 'all', label: `সবগুলো (${features.length})` },
                            { id: 'starter', label: '১. Starter ও উচ্চারণ' },
                            { id: 'grammar', label: '২. বাক্য ও গ্রামার' },
                            { id: 'speaking', label: '৩. কথা বলা ও শব্দভাণ্ডার' },
                            { id: 'labs', label: '৪. ৪৮টি ল্যাব ও এক্সাম' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setToolTrack(tab.id as any)}
                                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                                    toolTrack === tab.id
                                        ? 'bg-slate-900 text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredFeatures.map((f, i) => (
                        <Link
                            key={i}
                            href={f.href}
                            className={`group relative flex flex-col rounded-3xl border bg-gradient-to-br p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${f.color}`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-slate-150">
                                    {f.icon}
                                </div>
                                <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-black tracking-wider ${f.badgeColor}`}>
                                    {f.badge}
                                </span>
                            </div>

                            <p className="mt-4 text-lg font-black text-slate-900 group-hover:text-teal-700 transition">
                                {f.title}
                            </p>
                            <p className="mt-2 text-xs text-slate-600 leading-relaxed flex-1">
                                {f.desc}
                            </p>

                            <div className="mt-5 flex items-center gap-1.5 text-xs font-black text-teal-700 group-hover:text-teal-600 group-hover:underline">
                                প্র্যাকটিস শুরু করুন <ArrowUpRight size={15} />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
