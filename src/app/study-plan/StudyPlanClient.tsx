'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Compass, CheckCircle2, ArrowRight, BookOpen,
    Mic, GraduationCap, Clock, RotateCcw
} from 'lucide-react';

type TrackKey = 'starter' | 'spoken' | 'ielts';

interface WeekTask {
    id: string;
    day: string;
    title: string;
    desc: string;
    href: string;
    cta: string;
}

interface WeekPlan {
    week: string;
    focus: string;
    tasks: WeekTask[];
}

const ROADMAPS: Record<TrackKey, {
    label: string;
    subtitle: string;
    badge: string;
    weeks: WeekPlan[];
}> = {
    starter: {
        label: 'Track 1: শূন্য থেকে ইংরেজি পড়া ও উচ্চারণ',
        subtitle: 'যারা ইংরেজি Reading পড়তে বা উচ্চারণ করতে সমস্যা বোধ করেন তাদের জন্য ৩০ দিনের গাইডেড Plan।',
        badge: 'Beginner Friendly',
        weeks: [
            {
                week: 'সপ্তাহ ১ (দিন ১–৭): Phonics ৪-বই — বর্ণ ও ধ্বনি চেনা',
                focus: 'A–Z ৪২টি খাঁটি ধ্বনি, Short Vowels ও Live Blending',
                tasks: [
                    { id: 'st-1', day: 'দিন ১–৩', title: 'Phonics Level 1: A–Z খাঁটি ধ্বনি ও Blending', desc: '১,৩৫০+ আসল ব্রিটিশ অডিও শুনে প্রতিটি বর্ণ ও শব্দের প্রথম/শেষ ধ্বনি শিখুন (১০ পাতা ফ্রি)।', href: '/dashboard/spoken-english/phonics-books', cta: 'Phonics ৪-বই খুলুন' },
                    { id: 'st-2', day: 'দিন ৪–৭', title: 'Phonics Level 2–3: Digraph ও Elkonin বানান অনুশীলন', desc: 'sh, ch, th, oa, ai ও Magic-E দিয়ে বড় শব্দ ভেঙে বানান করা শিখুন।', href: '/dashboard/spoken-english/phonics-books', cta: 'Blending ও Spelling' },
                ]
            },
            {
                week: 'সপ্তাহ ২ (দিন ৮–১৪): ৪৪ ব্রিটিশ IPA ও মুখের চিত্র (Phonetics)',
                focus: '৩D মুখ-জিহ্বা চিত্র, ৮৮০ শব্দ ও Phonetics গেম',
                tasks: [
                    { id: 'st-3', day: 'দিন ৮–১০', title: '৪৪টি ব্রিটিশ IPA ধ্বনি ও 3D আর্টিকুলেশন স্টুডিও', desc: 'ঠোঁট, দাঁত ও জিহ্বার সঠিক অবস্থান দেখে ও অডিও শুনে উচ্চারণ আয়ত্ত করুন।', href: '/dashboard/ipa-phonetics', cta: 'IPA 44 Studio খুলুন' },
                    { id: 'st-4', day: 'দিন ১১–১৪', title: '44 IPA Classifier, ۵ গেম ও ৭৮ পাতার অডিও বই', desc: 'মজার গেম খেলে Vowel ও Consonant ধ্বনি পার্থক্য পরীক্ষা করুন।', href: '/dashboard/ipa-phonetics', cta: 'IPA গেম ও বই' },
                ]
            },
            {
                week: 'সপ্তাহ ৩ (দিন ১৫–২১): How to Read English (২৪ অধ্যায়)',
                focus: 'বই পড়ার অলিখিত নিয়ম, UK/US তুলনা ও ২০০ বাক্য',
                tasks: [
                    { id: 'st-5', day: 'দিন ১৫–১৭', title: 'Silent E, Bossy R, Schwa ও শব্দ পড়ার নিয়ম', desc: 'How to Read English বইয়ের অধ্যায়গুলোতে ক্লিক করে 🇬🇧 UK ও 🇺🇸 US অডিও শুনুন।', href: '/dashboard/books/how-to-read-english', cta: 'How to Read খুলুন' },
                    { id: 'st-6', day: 'দিন ১৮–২১', title: 'Top 50 ভুল উচ্চারণ ও ২০০ মাস্টার বাক্য', desc: 'Starter ৩-ইন-১ প্যাকেজ দিয়ে ইংরেজি পড়া ঝরঝরে করে তুলুন।', href: '/starter', cta: 'Starter ৩-প্যাকেজ হাব' },
                ]
            },
            {
                week: 'সপ্তাহ ৪ (দিন ২২–৩০): স্পোকেন ও শব্দভাণ্ডার শুরু',
                focus: 'কমন কথা বলা এবং ফ্রি Level যাচাই',
                tasks: [
                    { id: 'st-7', day: 'দিন ২২–২৬', title: 'দৈনন্দিন শব্দের Vocabulary ও Flashcard', desc: 'গুরুত্বপূর্ণ Verb, প্রিপজিশন ও ফ্রেজ Practice করুন।', href: '/dashboard/spoken-english/words', cta: 'শব্দ শিখুন' },
                    { id: 'st-8', day: 'দিন ২৭–৩০', title: 'স্পোকেন Lesson ১ শুরু ও Level Test', desc: 'Basic থেকে পরবর্তী ধাপে যাওয়ার জন্য ফ্রি Level Test দিন।', href: '/level-test', cta: 'Level Test দিন' },
                ]
            }
        ]
    },
    spoken: {
        label: 'Track 2: ৩০ দিনে সাবলীল Spoken English',
        subtitle: 'বাক্য বানানো, বাস্তব Conversation, Passive ও Causative ভার্বসহ ৪৮টি Lab আয়ত্ত করার পূর্ণাঙ্গ রোডম্যাপ।',
        badge: 'Most Popular',
        weeks: [
            {
                week: 'সপ্তাহ ১ (দিন ১–৭): Formula ও সাধারণ ভুল সংশোধন',
                focus: 'মুখস্থ ছাড়া বাক্য তৈরির ভিত্তি',
                tasks: [
                    { id: 'sp-1', day: 'দিন ১–৩', title: 'Step-by-Step Spoken Lessons (৬-ধাপের রূপান্তর)', desc: 'একই বাক্যকে হ্যাঁ, না, প্রশ্ন ও WH-প্রশ্নে রূপান্তর করা শিখুন।', href: '/dashboard/spoken-english/lessons', cta: 'Lesson শুরু করুন' },
                    { id: 'sp-2', day: 'দিন ৪–৫', title: 'Sentence Formulas & Patterns', desc: 'Formula ব্যবহার করে শত শত নতুন বাক্য মুখে বলুন।', href: '/dashboard/spoken-english/patterns', cta: 'Pattern ইঞ্জিন' },
                    { id: 'sp-3', day: 'দিন ৬–৭', title: 'বাঙালিদের ২৫+ কমন ভুল শুধরে নেওয়া', desc: 'প্রতিদিনের কথায় যে ভুলগুলো সবাই করে তা আজই ঠিক করুন।', href: '/dashboard/spoken-english/common-mistakes', cta: 'ভুল সংশোধন' },
                ]
            },
            {
                week: 'সপ্তাহ ২ (দিন ৮–১৪): Tenses, Modals, Causative ও Passive',
                focus: 'Advanced স্পোকেন Structure সহজভাবে শেখা',
                tasks: [
                    { id: 'sp-4', day: 'দিন ৮–১০', title: '১২টি Tense ও ২২টি Modal Practice Sheet', desc: 'Academy Lab-এর Interactive Sheet-গুলো দিয়ে দ্রুত অনুশীলন করুন।', href: '/dashboard/spoken-english/academy-labs?category=tenses', cta: 'Tense ও Modal Lab' },
                    { id: 'sp-5', day: 'দিন ১১–১২', title: 'Causative Verbs (Make, Have, Get, Let, Help)', desc: '৮টি সহজ স্পোকেন ও Quiz Session-এর মাধ্যমে Causative Verb আয়ত্ত করুন।', href: '/dashboard/spoken-english/causative-verbs', cta: 'Causative Lab' },
                    { id: 'sp-6', day: 'দিন ১৩–১৪', title: 'Spoken Passive & Get-Passive', desc: 'দৈনন্দিন কথায় Passive বাক্য বলার ৫০টি ড্রিল অনুশীলন।', href: '/dashboard/spoken-english/passive-voice', cta: 'Passive Lab' },
                ]
            },
            {
                week: 'সপ্তাহ ৩ (দিন ১৫–২১): রিয়েল Conversation ও Listening',
                focus: 'বাস্তব পরিস্থিতি ও ব্রিটিশ Accent Shadowing',
                tasks: [
                    { id: 'sp-7', day: 'দিন ১৫–১৭', title: '৫০টি রিয়েল-লাইফ Conversation ও ৩০০ বাক্য', desc: 'অফিস, এয়ারপোর্ট, ডাক্তার ও Interview Dialogue Roleplay করুন।', href: '/dashboard/spoken-english/conversations', cta: 'Conversation Lab' },
                    { id: 'sp-8', day: 'দিন ১৮–১৯', title: 'New Headway Audio Dictation ও Shadowing', desc: 'শুনে শুনে Native-দের সুর ও উচ্চারণ অনুকরণ করুন।', href: '/dashboard/spoken-english/headway', cta: 'Headway Audio' },
                    { id: 'sp-9', day: 'দিন ২০–২১', title: '১-মিনিট সলো Speech ও এআই Conversation', desc: 'এআই Partner বা Mic-এ ১ মিনিট একটানা কথা বলার অভ্যাস গড়ুন।', href: '/dashboard/spoken-english/solo-speech', cta: 'Solo Speech' },
                ]
            },
            {
                week: 'সপ্তাহ ৪ (দিন ২২–৩০): Mega Lab ও ১০০ নম্বরের পরীক্ষা',
                focus: 'সম্পূর্ণ মূল্যায়ন ও দুর্বলতা নির্ণয়',
                tasks: [
                    { id: 'sp-10', day: 'দিন ২২–২৬', title: '৩০০ স্পোকেন বাক্যের ৩টি বিকল্প ভ্যারিয়েশন', desc: 'Smart, Casual এবং Formal কথা বলার ভঙ্গি অনুশীলন করুন।', href: '/dashboard/spoken-english/academy-labs/view?file=Master_300_Daily_Spoken_Sentences_Mega_Lab.html', cta: '৩০০ বাক্য Lab' },
                    { id: 'sp-11', day: 'দিন ২৭–৩০', title: '১০০ নম্বরের ৩০-মিনিটের Mega Online পরীক্ষা', desc: 'সব Tense ও Modal-এর ওপর চূড়ান্ত পরীক্ষা দিয়ে নিজের রিপোর্ট পান।', href: '/dashboard/spoken-english/online-test', cta: '১০০ নম্বরের Exam' },
                ]
            }
        ]
    },
    ielts: {
        label: 'Track 3: IELTS Band 7.5+ ৩০-দিনের মাস্টারপ্ল্যান',
        subtitle: 'Cambridge 9–20, Full Mock Tests এবং AI Writing ও Speaking ইভ্যালুয়েটর দিয়ে Target Band অর্জন করুন।',
        badge: 'Target Band 7.5+',
        weeks: [
            {
                week: 'সপ্তাহ ১ (দিন ১–৭): প্যারাফ্রেজিং ও ফাউন্ডেশন Test',
                focus: 'Reading/Writing কৌশল ও Vocabulary আপগ্রেড',
                tasks: [
                    { id: 'ie-1', day: 'দিন ১–৩', title: 'IELTS Guide ও Band 7–9 Vocabulary', desc: 'IELTS এর মূল কৌশল, Tips এবং প্যারাফ্রেজিং টেকনিক শিখুন।', href: '/dashboard/paraphrase', cta: 'Paraphrase Master' },
                    { id: 'ie-2', day: 'দিন ৪–৭', title: 'Cambridge Book 9–12 Listening & Reading', desc: 'প্রাথমিক বইগুলো থেকে টাইম ম্যানেজমেন্টসহ Practice শুরু করুন।', href: '/dashboard/reading', cta: 'Reading Practice' },
                ]
            },
            {
                week: 'সপ্তাহ ২ (দিন ৮–১৪): Listening & Writing AI ড্রিল',
                focus: 'Task 1 & 2 Structure এবং Audio দক্ষতা',
                tasks: [
                    { id: 'ie-3', day: 'দিন ৮–১১', title: 'Cambridge Listening Audio Tests', desc: '৪০ প্রশ্নের রিয়েল Audio Test দিয়ে বানান ও ট্র্যাপ ধরুন।', href: '/dashboard/listening', cta: 'Listening খুলুন' },
                    { id: 'ie-4', day: 'দিন ১২–১৪', title: 'AI Writing Task 1 & Task 2 Evaluator', desc: 'এসে লিখে সাথে সাথে Band Score ও ভুল সংশোধন নিন।', href: '/dashboard/writing', cta: 'Writing AI' },
                ]
            },
            {
                week: 'সপ্তাহ ৩ (দিন ১৫–২১): AI Speaking ও Grammar Polishing',
                focus: 'Part 1–3 Fluency এবং জটিল বাক্য গঠন',
                tasks: [
                    { id: 'ie-5', day: 'দিন ১৫–১৮', title: 'AI Speaking Simulator (Part 1, 2 & 3)', desc: 'কিউ Card ও ফলো-আপ প্রশ্নের উত্তর দিয়ে AI ফিডব্যাক পান।', href: '/dashboard/speaking', cta: 'Speaking AI' },
                    { id: 'ie-6', day: 'দিন ১৯–২১', title: 'AI Grammar Checker & Essay Review', desc: 'নিজের লেখার Grammar ও কোহেশন যাচাই করে Band ৭.৫+ নিশ্চিত করুন।', href: '/dashboard/grammar', cta: 'Grammar Checker' },
                ]
            },
            {
                week: 'সপ্তাহ ৪ (দিন ২২–৩০): Full Mock Tests & Band Predictor',
                focus: 'পরীক্ষার চূড়ান্ত মহড়া এবং Analytics',
                tasks: [
                    { id: 'ie-7', day: 'দিন ২২–২৭', title: 'Cambridge 16–20 & Full Mock Tests', desc: 'পূর্ণাঙ্গ পরীক্ষার মতো টাইমার ধরে সম্পূর্ণ মক Test দিন।', href: '/dashboard/mock', cta: 'Mock Tests' },
                    { id: 'ie-8', day: 'দিন ২৮–৩০', title: 'Band Predictor & Analytics রিপোর্ট', desc: 'সকল Score বিশ্লেষণ করে চূড়ান্ত Band Score ও Certificate দেখুন।', href: '/dashboard/band-predictor', cta: 'Band Predictor' },
                ]
            }
        ]
    }
};

export default function StudyPlanClient() {
    const [track, setTrack] = useState<TrackKey>('spoken');
    const [dailyTime, setDailyTime] = useState<'15 min' | '30 min' | '60 min'>('30 min');
    const [completed, setCompleted] = useState<Record<string, boolean>>({});

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('learncare_study_plan_v1') || '{}');
            setCompleted(saved);
        } catch {
            // ignore
        }
    }, []);

    const toggleTask = (id: string) => {
        const updated = { ...completed, [id]: !completed[id] };
        setCompleted(updated);
        try {
            localStorage.setItem('learncare_study_plan_v1', JSON.stringify(updated));
        } catch {
            // ignore
        }
    };

    const resetTrack = () => {
        const updated = { ...completed };
        ROADMAPS[track].weeks.forEach(w => w.tasks.forEach(t => { delete updated[t.id]; }));
        setCompleted(updated);
        try {
            localStorage.setItem('learncare_study_plan_v1', JSON.stringify(updated));
        } catch {
            // ignore
        }
    };

    const activePlan = ROADMAPS[track];
    const allTasks = activePlan.weeks.flatMap(w => w.tasks);
    const doneCount = allTasks.filter(t => completed[t.id]).length;
    const progressPct = allTasks.length > 0 ? Math.round((doneCount / allTasks.length) * 100) : 0;

    return (
        <main className="flex-1 pb-20">
            {/* Header Banner */}
            <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white px-4 sm:px-6 py-12 border-b border-slate-800">
                <div className="max-w-6xl mx-auto space-y-5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-black uppercase">
                        <Compass size={13} /> 30-Day Guided Study Roadmap
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black leading-tight">
                        আপনার লক্ষ্য অনুযায়ী <span className="text-teal-400">৩০-দিনের স্টাডি রোডম্যাপ</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                        কোন অধ্যায়ের পর কোনটি পড়বেন তা নিয়ে আর দ্বিধা নয়! নিচে আপনার Level ও সময় নির্বাচন করুন এবং প্রতিদিন ১টি করে ধাপ সম্পন্ন করে টিক দিন।
                    </p>

                    <div className="grid sm:grid-cols-3 gap-3 pt-2">
                        <button
                            onClick={() => setTrack('starter')}
                            className={`text-left p-4 rounded-2xl border transition ${
                                track === 'starter'
                                    ? 'bg-indigo-600 border-indigo-400 shadow-lg'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <BookOpen size={18} className="text-indigo-200" />
                                <span className="text-[10px] font-black bg-white/15 px-2 py-0.5 rounded-full">Beginner</span>
                            </div>
                            <p className="font-black text-sm">শূন্য থেকে Reading ও IPA</p>
                        </button>

                        <button
                            onClick={() => setTrack('spoken')}
                            className={`text-left p-4 rounded-2xl border transition ${
                                track === 'spoken'
                                    ? 'bg-emerald-600 border-emerald-400 shadow-lg'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <Mic size={18} className="text-emerald-200" />
                                <span className="text-[10px] font-black bg-white/15 px-2 py-0.5 rounded-full">Spoken</span>
                            </div>
                            <p className="font-black text-sm">৩০ দিনে Spoken Fluency</p>
                        </button>

                        <button
                            onClick={() => setTrack('ielts')}
                            className={`text-left p-4 rounded-2xl border transition ${
                                track === 'ielts'
                                    ? 'bg-violet-600 border-violet-400 shadow-lg'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1">
                                <GraduationCap size={18} className="text-violet-200" />
                                <span className="text-[10px] font-black bg-white/15 px-2 py-0.5 rounded-full">IELTS 7.5+</span>
                            </div>
                            <p className="font-black text-sm">IELTS মাস্টারপ্ল্যান</p>
                        </button>
                    </div>
                </div>
            </section>

            {/* Progress & Daily Time Controls */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-lg flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                        <span className="text-[10px] font-black uppercase bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full">
                            {activePlan.badge}
                        </span>
                        <h2 className="text-lg sm:text-xl font-black text-slate-900">{activePlan.label}</h2>
                        <p className="text-xs text-slate-500">{activePlan.subtitle}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                            <Clock size={14} className="text-slate-500 ml-2" />
                            {(['15 min', '30 min', '60 min'] as const).map(t => (
                                <button
                                    key={t}
                                    onClick={() => setDailyTime(t)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                                        dailyTime === t ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    {t}/দিন
                                </button>
                            ))}
                        </div>

                        <div className="text-right">
                            <p className="text-xs font-black text-slate-800">{doneCount} / {allTasks.length} সম্পন্ন ({progressPct}%)</p>
                            <div className="w-36 h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
                                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progressPct}%` }} />
                            </div>
                        </div>

                        <button
                            onClick={resetTrack}
                            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                            title="এই ট্র্যাক Reset করুন"
                        >
                            <RotateCcw size={15} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Weekly Roadmap Cards */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
                {activePlan.weeks.map((week, idx) => (
                    <div key={idx} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-lg font-black text-slate-900">{week.week}</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                মূল ফোকাস ({dailyTime} দৈনিক): <strong>{week.focus}</strong>
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-3.5">
                            {week.tasks.map((task) => {
                                const isDone = Boolean(completed[task.id]);
                                return (
                                    <div
                                        key={task.id}
                                        className={`p-4 rounded-2xl border transition flex items-start justify-between gap-3 ${
                                            isDone ? 'bg-emerald-50/70 border-emerald-200' : 'bg-slate-50 border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <button
                                                onClick={() => toggleTask(task.id)}
                                                className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                                                    isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 hover:border-indigo-500'
                                                }`}
                                            >
                                                {isDone && <CheckCircle2 size={15} />}
                                            </button>
                                            <div>
                                                <span className="text-[10px] font-black uppercase text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                                                    {task.day}
                                                </span>
                                                <h4 className={`text-sm font-black mt-1 ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                                    {task.title}
                                                </h4>
                                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{task.desc}</p>
                                            </div>
                                        </div>

                                        <Link
                                            href={task.href}
                                            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white px-3 py-2 text-[11px] font-black transition"
                                        >
                                            <span>{task.cta}</span>
                                            <ArrowRight size={12} />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </section>
        </main>
    );
}
