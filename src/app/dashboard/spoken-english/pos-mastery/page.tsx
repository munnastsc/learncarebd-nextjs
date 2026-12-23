'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    ArrowUpRight,
    BookOpen,
    CheckCircle2,
    Eye,
    GraduationCap,
    HelpCircle,
    Layers,
    Lightbulb,
    MousePointerClick,
    RotateCcw,
    Sparkles,
    Target,
    Trophy,
    Volume2,
    XCircle,
} from 'lucide-react';
import {
    CHAMELEON_WORDS,
    DISSECTED_SHOWCASES,
    POS_8_PILLARS,
    POS_MASTERY_QUIZZES,
    POS_STYLES,
    POS_TRACK_IMPACT,
    SENTENCE_SLOT_RULES,
    WORD_FAMILY_TRANSFORMERS,
    WORD_MARK_DRILLS,
    WORD_SUFFIX_RULES,
    type DissectedToken,
    type PosTagKey,
} from '../../../../lib/posMasteryData';

type MainTab = 'visual-8' | 'word-method' | 'sentence-method' | 'impact' | 'mark-practice' | 'quiz';

function speakEnglish(text: string, slow = false) {
    if (typeof window === 'undefined' || !text.trim()) return;
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = slow ? 0.75 : 0.96;
    const voices = synth.getVoices();
    const pref = voices.find(v => /en[-_]GB|Google UK English/i.test(v.name || v.lang)) || voices.find(v => v.lang.startsWith('en'));
    if (pref) u.voice = pref;
    synth.speak(u);
}

export default function PosMasteryPage() {
    const [tab, setTab] = useState<MainTab>('visual-8');
    const [selectedPillarKey, setSelectedPillarKey] = useState<PosTagKey>('noun');
    const [activeChameleonIdx, setActiveChameleonIdx] = useState(0);
    const [selectedToken, setSelectedToken] = useState<{ showcaseId: string; token: DissectedToken } | null>(null);
    const [slowAudio, setSlowAudio] = useState(false);

    // Interactive Word-Marking Drill state
    const [markIdx, setMarkIdx] = useState(0);
    const [pickedWordIndices, setPickedWordIndices] = useState<number[]>([]);
    const [markSubmitted, setMarkSubmitted] = useState(false);
    const [markScore, setMarkScore] = useState(0);
    const [markCompletedIds, setMarkCompletedIds] = useState<string[]>([]);

    // Quiz state
    const [quizFilter, setQuizFilter] = useState<'all' | 'word-xray' | 'sentence-slot' | 'real-impact'>('all');
    const [quizIdx, setQuizIdx] = useState(0);
    const [quizPicked, setQuizPicked] = useState<number | null>(null);
    const [quizCorrect, setQuizCorrect] = useState(0);

    const activePillar = useMemo(
        () => POS_8_PILLARS.find(p => p.key === selectedPillarKey) || POS_8_PILLARS[0],
        [selectedPillarKey]
    );

    const filteredQuiz = useMemo(
        () => (quizFilter === 'all' ? POS_MASTERY_QUIZZES : POS_MASTERY_QUIZZES.filter(q => q.category === quizFilter)),
        [quizFilter]
    );

    const currentMarkDrill = WORD_MARK_DRILLS[markIdx];
    const currentQuiz = filteredQuiz[quizIdx % Math.max(1, filteredQuiz.length)];

    const handleToggleWordPick = (idx: number) => {
        if (markSubmitted) return;
        const needMulti = currentMarkDrill.correctIndices.length > 1;
        if (!needMulti) {
            setPickedWordIndices([idx]);
            setMarkSubmitted(true);
            const ok = currentMarkDrill.correctIndices.includes(idx);
            if (ok && !markCompletedIds.includes(currentMarkDrill.id)) {
                setMarkScore(s => s + 1);
                setMarkCompletedIds(prev => [...prev, currentMarkDrill.id]);
                speakEnglish(currentMarkDrill.words.join(' '), slowAudio);
            }
        } else {
            setPickedWordIndices(prev => (prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]));
        }
    };

    const handleCheckMultiMark = () => {
        if (markSubmitted || pickedWordIndices.length === 0) return;
        setMarkSubmitted(true);
        const targetSet = new Set(currentMarkDrill.correctIndices);
        const exact =
            pickedWordIndices.length === targetSet.size && pickedWordIndices.every(i => targetSet.has(i));
        if (exact && !markCompletedIds.includes(currentMarkDrill.id)) {
            setMarkScore(s => s + 1);
            setMarkCompletedIds(prev => [...prev, currentMarkDrill.id]);
            speakEnglish(currentMarkDrill.words.join(' '), slowAudio);
        }
    };

    const handleNextMarkDrill = () => {
        setPickedWordIndices([]);
        setMarkSubmitted(false);
        setMarkIdx(i => (i + 1) % WORD_MARK_DRILLS.length);
    };

    const isMarkCorrect = useMemo(() => {
        if (!markSubmitted) return false;
        const targetSet = new Set(currentMarkDrill.correctIndices);
        return pickedWordIndices.length === targetSet.size && pickedWordIndices.every(i => targetSet.has(i));
    }, [markSubmitted, pickedWordIndices, currentMarkDrill]);

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-slate-900 pb-20">
            {/* Sticky Top Bar */}
            <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3">
                <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/dashboard/spoken-english"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 shrink-0"
                        >
                            <ArrowLeft size={15} /> Spoken Hub
                        </Link>
                        <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-black text-indigo-700">
                                <Sparkles size={12} /> 3D Visual Parts of Speech Academy
                            </span>
                            <h1 className="text-base sm:text-xl font-black text-slate-900 truncate">
                                Parts of Speech — Word ও Sentence দেখে চেনার আধুনিক ও 3D গাইড
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSlowAudio(s => !s)}
                            className={`px-3 py-2 rounded-xl border text-xs font-black cursor-pointer ${
                                slowAudio
                                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                                    : 'bg-white border-slate-200 text-slate-700'
                            }`}
                        >
                            {slowAudio ? '🐢 Slow Audio' : '🐇 Normal Audio'}
                        </button>
                        <Link
                            href="/dashboard/spoken-english/words"
                            className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-black hover:bg-indigo-700 transition"
                        >
                            3,600+ POS Words <ArrowUpRight size={14} />
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-3 sm:px-6 pt-5 space-y-5 overflow-x-hidden">
                {/* 3D Isometric Hero Showcase */}
                <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-5 sm:p-7 shadow-xl grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-center">
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-black text-emerald-300">
                                🗣️ Spoken English Fluency
                            </span>
                            <span className="rounded-full bg-sky-500/20 border border-sky-400/40 px-3 py-1 text-xs font-black text-sky-300">
                                🏫 School / SSC / HSC / Job
                            </span>
                            <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-1 text-xs font-black text-amber-300">
                                🎓 IELTS Band 7.5 – 8.5+
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-black leading-tight">
                            মুখস্থ নয় — চোখে দেখে ও Sentence-এর জায়গা বুঝেই চিনে নিন সব ৮টি Parts of Speech!
                        </h2>
                        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                            দুটি সহজ আধুনিক পদ্ধতিতে যেকোনো অজানা Word-এর POS ধরুন:
                            <strong className="text-white"> (১) Word-এর শেষের Suffix X-Ray দেখে</strong> এবং{' '}
                            <strong className="text-white">(২) Sentence-এর কোন Slot-এ বসেছে তা দেখে</strong> — সাথে সাথে Click করে Word Mark করার লাইভ অনুশীলন!
                        </p>

                        <div className="flex flex-wrap gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => setTab('mark-practice')}
                                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black px-5 py-3 text-sm shadow-lg cursor-pointer hover:brightness-105 transition"
                            >
                                <MousePointerClick size={17} /> Word Mark Exercise শুরু করুন ({WORD_MARK_DRILLS.length}টি)
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab('sentence-method')}
                                className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black px-4 py-3 text-sm cursor-pointer transition"
                            >
                                <Eye size={16} /> Sentence X-Ray দেখুন
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-2 shadow-2xl border border-white/20">
                        <img
                            src="/images/pos/sentence-slots-3d.jpg"
                            alt="3D Diagram: How Sentence Slots Reveal Parts of Speech"
                            className="w-full h-auto rounded-xl"
                        />
                    </div>
                </section>

                {/* Navigation Tabs */}
                <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-sm flex overflow-x-auto no-scrollbar lg:grid lg:grid-cols-6 gap-1.5">
                    {[
                        { id: 'visual-8', label: '🧊 ৩ডি ৮টি POS ব্লুপ্রিন্ট' },
                        { id: 'word-method', label: '🔍 ১. Word দেখে চেনার কৌশল' },
                        { id: 'sentence-method', label: '🧩 ২. Sentence দেখে ও X-Ray' },
                        { id: 'impact', label: '🎯 Spoken · School · IELTS' },
                        { id: 'mark-practice', label: `🖱️ Word Mark Lab (${markCompletedIds.length}/${WORD_MARK_DRILLS.length})` },
                        { id: 'quiz', label: '🏆 Suffix & IELTS Quiz' },
                    ].map(item => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setTab(item.id as MainTab)}
                            className={`shrink-0 lg:shrink px-3 py-2 sm:py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition cursor-pointer ${
                                tab === item.id
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'text-slate-700 hover:bg-indigo-50'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {/* TAB 1: 3D 8 PILLARS BLUEPRINT */}
                {tab === 'visual-8' && (
                    <div className="space-y-6">
                        {/* Interactive 3D Depth Cubes Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
                            {POS_8_PILLARS.map((p, idx) => {
                                const st = POS_STYLES[p.key];
                                const selected = selectedPillarKey === p.key;
                                return (
                                    <button
                                        key={p.key}
                                        type="button"
                                        onClick={() => setSelectedPillarKey(p.key)}
                                        className={`group relative text-left rounded-3xl p-4 sm:p-5 transition-all duration-200 cursor-pointer border-2 ${
                                            selected
                                                ? 'border-slate-900 bg-white -translate-y-1 shadow-xl'
                                                : 'border-slate-200 bg-white hover:-translate-y-1 hover:shadow-lg'
                                        }`}
                                        style={{
                                            boxShadow: selected
                                                ? '0 14px 0 -4px rgba(15,23,42,0.12), 0 20px 30px -10px rgba(79,70,229,0.22)'
                                                : '0 8px 0 -4px rgba(15,23,42,0.06)',
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-3">
                                            <div
                                                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${st.cube3d} text-white flex items-center justify-center text-2xl shadow-lg group-hover:scale-105 transition`}
                                            >
                                                {p.icon}
                                            </div>
                                            <span className="text-xs font-black text-slate-400">#{idx + 1}</span>
                                        </div>
                                        <h3 className="text-lg font-black text-slate-900">{p.nameEn}</h3>
                                        <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1 leading-snug">
                                            {p.nameBn}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Deep Spotlight Inspector for Selected 3D Card */}
                        {(() => {
                            const st = POS_STYLES[activePillar.key];
                            return (
                                <div className={`rounded-3xl border-2 ${st.border} bg-white p-5 sm:p-7 shadow-md space-y-5`}>
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${st.cube3d} text-white flex items-center justify-center text-3xl shadow-md`}>
                                                {activePillar.icon}
                                            </div>
                                            <div>
                                                <span className={`inline-block px-3 py-0.5 rounded-full text-xs font-black ${st.badge}`}>
                                                    {activePillar.nameEn} · গভীর বিশ্লেষণ
                                                </span>
                                                <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                                                    {activePillar.simpleHookBn}
                                                </h3>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-1.5">
                                            <span className="text-xs font-black text-indigo-700">🔍 ১. Word দেখেই চেনার উপায়</span>
                                            <p className="text-sm font-bold text-slate-800 leading-relaxed">{activePillar.wordClueBn}</p>
                                        </div>
                                        <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-1.5">
                                            <span className="text-xs font-black text-emerald-700">🧩 ২. Sentence-এর জায়গা দেখে চেনার উপায়</span>
                                            <p className="text-sm font-bold text-slate-800 leading-relaxed">{activePillar.sentenceClueBn}</p>
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-3 gap-3">
                                        {activePillar.examples.map(ex => (
                                            <div key={ex.word} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-base font-black text-slate-900">{ex.word}</p>
                                                        <p className="text-xs font-bold text-emerald-700">{ex.bn}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => speakEnglish(ex.sampleEn, slowAudio)}
                                                        className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center justify-center cursor-pointer shrink-0"
                                                    >
                                                        <Volume2 size={16} />
                                                    </button>
                                                </div>
                                                <p className="text-sm font-semibold text-slate-700">{ex.sampleEn}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-3 pt-1">
                                        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                                            <span className="text-xs font-black text-emerald-800 block mb-1">🗣️ Spoken English Tip</span>
                                            <p className="text-sm font-bold text-emerald-950">{activePillar.spokenUseBn}</p>
                                        </div>
                                        <div className="rounded-2xl bg-purple-50 border border-purple-200 p-4">
                                            <span className="text-xs font-black text-purple-800 block mb-1">🎓 IELTS & Exam Secret</span>
                                            <p className="text-sm font-bold text-purple-950">{activePillar.ieltsUseBn}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                )}

                {/* TAB 2: METHOD 1 — WORD SUFFIX X-RAY & FAMILY TRANSFORMER */}
                {tab === 'word-method' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
                            <div>
                                <span className="inline-block rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-black text-indigo-800">
                                    পদ্ধতি ১ · Word দেখেই POS ধরে ফেলা (Suffix X-Ray)
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                                    অর্থ না জানলেও শব্দের শেষের অংশ (Suffix) দেখে ৯৫% ক্ষেত্রেই POS বলা যায়!
                                </h2>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                {WORD_SUFFIX_RULES.map(rule => {
                                    const st = POS_STYLES[rule.pos];
                                    return (
                                        <div key={rule.pos} className={`rounded-3xl border-2 ${st.border} bg-[#FAF9F6] p-5 space-y-3`}>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className={`px-3 py-1 rounded-full text-xs font-black ${st.badge}`}>
                                                    {st.label} ({st.labelBn})
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {rule.endings.map(end => (
                                                    <span key={end} className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs sm:text-sm font-black text-slate-900">
                                                        {end}
                                                    </span>
                                                ))}
                                            </div>
                                            <p className="text-sm font-bold text-slate-700 leading-relaxed">{rule.trickBn}</p>
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {rule.examples.map(w => (
                                                    <button
                                                        key={w}
                                                        type="button"
                                                        onClick={() => speakEnglish(w, slowAudio)}
                                                        className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 px-2.5 py-1 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer"
                                                    >
                                                        {w} <Volume2 size={12} className="text-indigo-600" />
                                                    </button>
                                                ))}
                                            </div>
                                            {rule.trapWarningBn && (
                                                <p className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm font-bold text-amber-950">
                                                    {rule.trapWarningBn}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Interactive Word-Family Transformer */}
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
                            <div>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900">
                                    ✨ ১টি মূল শব্দ → ৪টি POS রূপান্তর (Spoken + IELTS Secret)
                                </h3>
                                <p className="text-sm text-slate-600 mt-1">
                                    যেকোনো Word-এ ক্লিক করে ব্রিটিশ উচ্চারণ শুনুন এবং দেখুন কীভাবে একই মূল অর্থ Noun, Verb, Adjective ও Adverb-এ বদলে যায়।
                                </p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse min-w-[680px]">
                                    <thead>
                                        <tr className="border-b-2 border-slate-200 text-xs font-black text-slate-600 bg-[#FAF9F6]">
                                            <th className="p-3">মূল ভাব</th>
                                            <th className="p-3 text-blue-700">📦 Noun</th>
                                            <th className="p-3 text-rose-700">⚡ Verb</th>
                                            <th className="p-3 text-amber-700">🎨 Adjective</th>
                                            <th className="p-3 text-emerald-700">⏱️ Adverb</th>
                                            <th className="p-3 text-purple-700">🎓 IELTS Use</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                        {WORD_FAMILY_TRANSFORMERS.map(row => (
                                            <tr key={row.rootBn} className="hover:bg-slate-50/80">
                                                <td className="p-3 font-bold text-slate-700">{row.rootBn}</td>
                                                {[row.noun, row.verb, row.adjective, row.adverb].map((cell, ci) => (
                                                    <td key={ci} className="p-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => speakEnglish(cell.split('/')[0], slowAudio)}
                                                            className="font-black text-slate-900 hover:text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
                                                        >
                                                            {cell} <Volume2 size={12} className="opacity-50" />
                                                        </button>
                                                    </td>
                                                ))}
                                                <td className="p-3 text-xs font-bold text-purple-900 bg-purple-50/50">
                                                    {row.ieltsTipBn}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: METHOD 2 — SENTENCE SLOTS & COLOR-CODED DISSECTION */}
                {tab === 'sentence-method' && (
                    <div className="space-y-6">
                        {/* Interactive Word-by-Word Dissection ("চোখে আঙুল দিয়ে দেখানো") */}
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                            <div>
                                <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black text-emerald-800">
                                    👆 চোখে আঙুল দিয়ে Sentence বিশ্লেষণ (Tap Any Word)
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                                    নিচের প্রতিটি রঙিন Word ব্লকে ট্যাপ করুন — সাথে সাথে দেখুন কেন ওটা কোন Parts of Speech!
                                </h2>
                            </div>

                            <div className="space-y-4">
                                {DISSECTED_SHOWCASES.map(sc => (
                                    <div key={sc.id} className="rounded-3xl border border-slate-200 bg-[#FAF9F6] p-4 sm:p-5 space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="px-3 py-0.5 rounded-full bg-slate-900 text-white text-xs font-black">
                                                {sc.levelTag}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => speakEnglish(sc.sentenceEn, slowAudio)}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 text-white px-3.5 py-1.5 text-xs font-black cursor-pointer"
                                            >
                                                <Volume2 size={14} /> পুরো Sentence শুনুন
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-2.5 pt-1">
                                            {sc.tokens.map((tok, ti) => {
                                                const st = POS_STYLES[tok.pos];
                                                const isPicked =
                                                    selectedToken?.showcaseId === sc.id &&
                                                    selectedToken.token.word === tok.word;
                                                return (
                                                    <button
                                                        key={ti}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedToken({ showcaseId: sc.id, token: tok });
                                                            speakEnglish(tok.word, slowAudio);
                                                        }}
                                                        className={`rounded-2xl border-2 px-3.5 py-2.5 text-left transition cursor-pointer active:scale-95 ${st.bg} ${st.border} ${
                                                            isPicked ? 'ring-4 ring-slate-900/20 -translate-y-0.5 shadow-md' : 'hover:-translate-y-0.5 shadow-2xs'
                                                        }`}
                                                    >
                                                        <span className={`block text-[11px] font-black uppercase ${st.text}`}>
                                                            {st.label}
                                                        </span>
                                                        <span className="block text-base sm:text-lg font-black text-slate-900">
                                                            {tok.word}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <p className="text-sm font-bold text-slate-700">বাংলা অর্থ: {sc.sentenceBn}</p>

                                        {selectedToken?.showcaseId === sc.id && (
                                            <div className={`rounded-2xl border-2 ${POS_STYLES[selectedToken.token.pos].border} bg-white p-4 flex items-start gap-3`}>
                                                <span className={`px-3 py-1 rounded-xl text-xs font-black shrink-0 ${POS_STYLES[selectedToken.token.pos].badge}`}>
                                                    {POS_STYLES[selectedToken.token.pos].label}
                                                </span>
                                                <div className="text-sm">
                                                    <p className="font-black text-slate-900">
                                                        “{selectedToken.token.word}” — {selectedToken.token.roleBn}
                                                    </p>
                                                    <p className="text-slate-700 font-semibold mt-0.5">
                                                        কেন? → {selectedToken.token.whyBn}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 5 Golden Position Slot Rules */}
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
                            <h3 className="text-xl font-black text-slate-900">
                                🧩 Sentence-এর ৫টি Golden Slot Formula (পজিশন দেখেই উত্তর বের করুন)
                            </h3>
                            <div className="grid md:grid-cols-2 gap-4">
                                {SENTENCE_SLOT_RULES.map(slot => {
                                    const st = POS_STYLES[slot.targetPos];
                                    return (
                                        <div key={slot.slotTitle} className={`rounded-2xl border-2 ${st.border} bg-[#FAF9F6] p-4 sm:p-5 space-y-2.5`}>
                                            <h4 className="text-sm sm:text-base font-black text-slate-900">{slot.slotTitle}</h4>
                                            <p className="rounded-xl bg-slate-900 text-teal-300 font-mono text-xs sm:text-sm font-bold px-3 py-2">
                                                {slot.formula}
                                            </p>
                                            <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 p-3">
                                                <p className="text-sm font-extrabold text-slate-900">
                                                    {slot.exampleEn.split(slot.highlightWord).map((part, i, arr) => (
                                                        <span key={i}>
                                                            {part}
                                                            {i < arr.length - 1 && (
                                                                <mark className={`px-1.5 py-0.5 rounded-md font-black ${st.badge}`}>
                                                                    {slot.highlightWord}
                                                                </mark>
                                                            )}
                                                        </span>
                                                    ))}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => speakEnglish(slot.exampleEn, slowAudio)}
                                                    className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
                                                >
                                                    <Volume2 size={14} />
                                                </button>
                                            </div>
                                            <p className="text-sm font-bold text-slate-700">{slot.bnExplain}</p>
                                            <p className="text-xs font-black text-indigo-800 bg-indigo-50 rounded-lg px-2.5 py-1.5">
                                                💡 {slot.examHackBn}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Same Word, Different POS (Chameleon Matrix) */}
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xl font-black text-slate-900">
                                        🦎 ১টি Word, ভিন্ন জায়গায় ভিন্ন Parts of Speech!
                                    </h3>
                                    <p className="text-sm text-slate-600 mt-0.5">
                                        সবসময় Word একা দেখে POS ঠিক হয় না — নিচের Word-গুলোতে ট্যাপ করে দেখুন জায়গা বদলে কী কী হয়!
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {CHAMELEON_WORDS.map((cw, idx) => (
                                        <button
                                            key={cw.word}
                                            type="button"
                                            onClick={() => setActiveChameleonIdx(idx)}
                                            className={`px-4 py-2 rounded-xl text-sm font-black border cursor-pointer transition ${
                                                activeChameleonIdx === idx
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-800 hover:border-indigo-300'
                                            }`}
                                        >
                                            {cw.word}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {(() => {
                                const cw = CHAMELEON_WORDS[activeChameleonIdx];
                                return (
                                    <div className="space-y-3">
                                        <p className="text-sm font-bold text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5">
                                            💡 {cw.meaningIntroBn}
                                        </p>
                                        <div className="grid md:grid-cols-3 gap-3">
                                            {cw.uses.map((u, ui) => {
                                                const st = POS_STYLES[u.pos];
                                                return (
                                                    <div key={ui} className={`rounded-2xl border-2 ${st.border} bg-[#FAF9F6] p-4 space-y-2`}>
                                                        <div className="flex items-center justify-between">
                                                            <span className={`px-3 py-0.5 rounded-full text-xs font-black ${st.badge}`}>
                                                                {st.label}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => speakEnglish(u.sentenceEn, slowAudio)}
                                                                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-indigo-700 flex items-center justify-center cursor-pointer"
                                                            >
                                                                <Volume2 size={14} />
                                                            </button>
                                                        </div>
                                                        <p className="text-base font-black text-slate-900">{u.sentenceEn}</p>
                                                        <p className="text-xs sm:text-sm font-bold text-emerald-800">{u.sentenceBn}</p>
                                                        <p className="text-xs font-semibold text-slate-600 border-t border-slate-200 pt-2">
                                                            {u.proofBn}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                )}

                {/* TAB 4: SPOKEN ENGLISH · SCHOOL/EXAM · IELTS REAL IMPACT */}
                {tab === 'impact' && (
                    <div className="grid lg:grid-cols-3 gap-5">
                        {POS_TRACK_IMPACT.map(card => (
                            <article key={card.track} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                                <div className={`bg-gradient-to-r ${card.accent} text-white p-5 space-y-2`}>
                                    <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-black">
                                        {card.badge}
                                    </span>
                                    <h3 className="text-lg sm:text-xl font-black leading-snug">{card.track}</h3>
                                </div>
                                <div className="p-5 space-y-4 flex-1">
                                    <p className="text-sm font-bold text-slate-700 leading-relaxed">{card.whyBn}</p>
                                    <div className="space-y-3">
                                        {card.examples.map((ex, i) => (
                                            <div key={i} className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-3.5 space-y-1.5">
                                                <p className="text-xs sm:text-sm font-bold text-rose-700">{ex.wrongOrWeak}</p>
                                                <div className="flex items-start justify-between gap-2">
                                                    <p className="text-sm font-black text-emerald-800">{ex.strong}</p>
                                                    <button
                                                        type="button"
                                                        onClick={() => speakEnglish(ex.strong.replace(/^[^A-Za-z]+/, ''), slowAudio)}
                                                        className="w-7 h-7 rounded-full bg-white border border-slate-200 text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
                                                    >
                                                        <Volume2 size={13} />
                                                    </button>
                                                </div>
                                                <p className="text-xs font-semibold text-slate-600">{ex.noteBn}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {/* TAB 5: HANDS-ON WORD MARKING LAB */}
                {tab === 'mark-practice' && currentMarkDrill && (
                    <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-sm space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-black text-emerald-800">
                                    প্রশ্ন {markIdx + 1} / {WORD_MARK_DRILLS.length}
                                </span>
                                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-black text-indigo-800">
                                    Target: {POS_STYLES[currentMarkDrill.targetPos].label} ({currentMarkDrill.impactTag})
                                </span>
                            </div>
                            <span className="text-sm font-black text-amber-700 inline-flex items-center gap-1">
                                <Trophy size={16} /> স্কোর: {markScore}/{WORD_MARK_DRILLS.length}
                            </span>
                        </div>

                        <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                            {currentMarkDrill.promptBn}
                        </h2>

                        {/* Clickable Word Pills */}
                        <div className="rounded-3xl bg-[#FAF9F6] border-2 border-dashed border-slate-300 p-5 flex flex-wrap gap-2.5 items-center justify-center">
                            {currentMarkDrill.words.map((w, wi) => {
                                const isPicked = pickedWordIndices.includes(wi);
                                const isTarget = currentMarkDrill.correctIndices.includes(wi);
                                let cls = 'bg-white border-slate-300 text-slate-900 hover:border-indigo-500 hover:-translate-y-0.5';
                                if (!markSubmitted && isPicked) {
                                    cls = 'bg-indigo-600 border-indigo-700 text-white shadow-md';
                                } else if (markSubmitted && isTarget) {
                                    cls = 'bg-emerald-600 border-emerald-700 text-white shadow-md ring-4 ring-emerald-200';
                                } else if (markSubmitted && isPicked && !isTarget) {
                                    cls = 'bg-rose-600 border-rose-700 text-white';
                                }
                                return (
                                    <button
                                        key={wi}
                                        type="button"
                                        disabled={markSubmitted}
                                        onClick={() => handleToggleWordPick(wi)}
                                        className={`px-4 py-2.5 rounded-2xl border-2 text-base sm:text-lg font-black transition cursor-pointer ${cls}`}
                                    >
                                        {w}
                                    </button>
                                );
                            })}
                        </div>

                        {currentMarkDrill.correctIndices.length > 1 && !markSubmitted && (
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-indigo-700">
                                    💡 এই Sentence-এ {currentMarkDrill.correctIndices.length}টি Word Mark করতে হবে — সবগুলো Select করে যাচাই করুন!
                                </span>
                                <button
                                    type="button"
                                    disabled={pickedWordIndices.length === 0}
                                    onClick={handleCheckMultiMark}
                                    className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-black disabled:opacity-40 cursor-pointer"
                                >
                                    ✓ যাচাই করুন
                                </button>
                            </div>
                        )}

                        {markSubmitted && (
                            <div className={`rounded-2xl border-2 p-4 space-y-2 ${isMarkCorrect ? 'bg-emerald-50 border-emerald-300' : 'bg-amber-50 border-amber-300'}`}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className={`text-sm sm:text-base font-black inline-flex items-center gap-1.5 ${isMarkCorrect ? 'text-emerald-900' : 'text-rose-800'}`}>
                                        {isMarkCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                                        {isMarkCorrect ? 'চমৎকার! একদম নির্ভুল Mark করেছেন!' : 'কাছাকাছি! সবুজ রঙের Word-টিই আসল উত্তর।'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => speakEnglish(currentMarkDrill.words.join(' '), slowAudio)}
                                        className="px-3 py-1 rounded-xl bg-white border border-slate-300 text-xs font-black text-indigo-700 cursor-pointer"
                                    >
                                        🔊 শুনুন
                                    </button>
                                </div>
                                <p className="text-sm font-bold text-slate-800">{currentMarkDrill.explanationBn}</p>
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setPickedWordIndices([]);
                                    setMarkSubmitted(false);
                                    setMarkIdx(i => (i - 1 + WORD_MARK_DRILLS.length) % WORD_MARK_DRILLS.length);
                                }}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-black text-slate-700 cursor-pointer"
                            >
                                ← আগের প্রশ্ন
                            </button>
                            <button
                                type="button"
                                onClick={handleNextMarkDrill}
                                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-sm font-black cursor-pointer"
                            >
                                পরের Sentence →
                            </button>
                        </div>
                    </div>
                )}

                {/* TAB 6: SUFFIX, SLOT & IELTS QUIZ */}
                {tab === 'quiz' && currentQuiz && (
                    <div className="max-w-3xl mx-auto space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {[
                                { id: 'all', label: `সব Quiz (${POS_MASTERY_QUIZZES.length})` },
                                { id: 'word-xray', label: '🔍 Word দেখে POS' },
                                { id: 'sentence-slot', label: '🧩 Sentence Slot' },
                                { id: 'real-impact', label: '🎓 Spoken & IELTS' },
                            ].map(f => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => {
                                        setQuizFilter(f.id as typeof quizFilter);
                                        setQuizIdx(0);
                                        setQuizPicked(null);
                                    }}
                                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black border cursor-pointer ${
                                        quizFilter === f.id
                                            ? 'bg-indigo-600 border-indigo-600 text-white'
                                            : 'bg-white border-slate-200 text-slate-700'
                                    }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>

                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-sm space-y-4">
                            <div className="flex items-center justify-between text-xs sm:text-sm font-black">
                                <span className="rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-violet-800">
                                    {currentQuiz.categoryLabel} · {(quizIdx % filteredQuiz.length) + 1}/{filteredQuiz.length}
                                </span>
                                <span className="text-emerald-700">সঠিক: {quizCorrect}</span>
                            </div>

                            <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">{currentQuiz.prompt}</h2>

                            <div className="grid gap-2.5">
                                {currentQuiz.options.map((opt, oi) => {
                                    const answered = quizPicked !== null;
                                    const isRight = oi === currentQuiz.correctIndex;
                                    const isPicked = oi === quizPicked;
                                    return (
                                        <button
                                            key={oi}
                                            type="button"
                                            disabled={answered}
                                            onClick={() => {
                                                setQuizPicked(oi);
                                                if (isRight) setQuizCorrect(c => c + 1);
                                            }}
                                            className={`p-4 rounded-2xl border-2 text-left text-sm sm:text-base font-bold cursor-pointer transition ${
                                                !answered
                                                    ? 'bg-[#FAF9F6] border-slate-200 hover:border-indigo-400'
                                                    : isRight
                                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                                        : isPicked
                                                            ? 'bg-rose-50 border-rose-500 text-rose-950'
                                                            : 'bg-slate-50 border-slate-200 text-slate-400'
                                            }`}
                                        >
                                            {opt}
                                        </button>
                                    );
                                })}
                            </div>

                            {quizPicked !== null && (
                                <div className="space-y-3 pt-1">
                                    <p className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-sm font-bold text-indigo-950">
                                        💡 {currentQuiz.explanationBn}
                                    </p>
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setQuizPicked(null);
                                                setQuizIdx(i => (i + 1) % filteredQuiz.length);
                                            }}
                                            className="rounded-xl bg-slate-900 text-white px-6 py-3 text-sm font-black cursor-pointer"
                                        >
                                            পরের প্রশ্ন →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
