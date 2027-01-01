'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Volume2, Sparkles, Flame, ArrowRight, CheckCircle2, RotateCcw, Lock } from 'lucide-react';
import {
    MATRIX_VERBS,
    SUBJECT_OPTIONS,
    TENSE_META_LIST,
    type MatrixSubject,
    type TenseId,
    buildSvoTenseSentence,
} from '../lib/tenseMatrixData';

interface TenseMatrixStudioProps {
    onEarnXp: (amount: number) => void;
}

type StudioMode = 'matrix' | 'feel-quiz' | 'chain';

export default function TenseMatrixStudio({ onEarnXp }: TenseMatrixStudioProps) {
    const [studioMode, setStudioMode] = useState<StudioMode>('matrix');
    const [showAll12, setShowAll12] = useState(false);
    const [subject, setSubject] = useState<MatrixSubject>('I');
    const [verbId, setVerbId] = useState<string>('do');
    const [polarity, setPolarity] = useState<'affirmative' | 'negative' | 'question'>('affirmative');
    const [activeTenseId, setActiveTenseId] = useState<TenseId>('present_simple');
    const [autoSpeak, setAutoSpeak] = useState(false);

    // Feel Quiz state
    const [quizSeed, setQuizSeed] = useState(1);
    const [quizPicked, setQuizPicked] = useState<number | null>(null);
    const [quizCombo, setQuizCombo] = useState(0);

    // Chain Challenge state
    const [chainVerbIdx, setChainVerbIdx] = useState(0);
    const [chainStepIdx, setChainStepIdx] = useState(0);
    const [chainPicked, setChainPicked] = useState<number | null>(null);
    const [chainScore, setChainScore] = useState(0);

    // Audio
    const [playingText, setPlayingText] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const playTokenRef = useRef(0);

    useEffect(() => {
        return () => {
            playTokenRef.current++;
            if (audioRef.current) audioRef.current.pause();
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const playAudio = (text: string) => {
        const clean = text.trim();
        if (!clean) return;
        const token = ++playTokenRef.current;

        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setPlayingText(clean);

        const speakFallback = () => {
            if (playTokenRef.current !== token) return;
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                const u = new SpeechSynthesisUtterance(clean);
                u.lang = 'en-GB';
                u.rate = 0.9;
                u.onend = () => { if (playTokenRef.current === token) setPlayingText(null); };
                u.onerror = () => { if (playTokenRef.current === token) setPlayingText(null); };
                window.speechSynthesis.speak(u);
            } else {
                setPlayingText(null);
            }
        };

        const player = new Audio(`/api/audio/oxford?word=${encodeURIComponent(clean)}`);
        audioRef.current = player;
        player.onended = () => { if (playTokenRef.current === token) setPlayingText(null); };
        player.onerror = speakFallback;
        player.play().catch(speakFallback);
    };

    const selectedVerb = useMemo(
        () => MATRIX_VERBS.find(v => v.id === verbId) || MATRIX_VERBS[0],
        [verbId],
    );

    const visibleTenses = useMemo(
        () => (showAll12 ? TENSE_META_LIST : TENSE_META_LIST.filter(t => t.isCore9)),
        [showAll12],
    );

    const activeTenseMeta = useMemo(
        () => visibleTenses.find(t => t.id === activeTenseId) || visibleTenses[0],
        [visibleTenses, activeTenseId],
    );

    const activeSentence = useMemo(
        () => buildSvoTenseSentence(subject, selectedVerb, activeTenseMeta.id, polarity),
        [subject, selectedVerb, activeTenseMeta.id, polarity],
    );

    // Deterministic Feel Quiz question generator across all verbs, subjects, and 9/12 tenses
    const feelQuizItem = useMemo(() => {
        const tensesPool = showAll12 ? TENSE_META_LIST : TENSE_META_LIST.filter(t => t.isCore9);
        const sIdx = (quizSeed * 5 + 1) % SUBJECT_OPTIONS.length;
        const vIdx = (quizSeed * 3 + 2) % MATRIX_VERBS.length;
        const tIdx = (quizSeed * 7 + 3) % tensesPool.length;

        const qSub = SUBJECT_OPTIONS[sIdx].id;
        const qVerb = MATRIX_VERBS[vIdx];
        const qTense = tensesPool[tIdx];
        const correct = buildSvoTenseSentence(qSub, qVerb, qTense.id, 'affirmative');

        // Pick 3 distinct distractor tenses from the same verb & subject so ONLY the Verb Slot differs!
        const distractors = tensesPool
            .filter(t => t.id !== qTense.id)
            .map((t, i) => ({ t, w: (quizSeed * 19 + i * 11) % 53 }))
            .sort((a, b) => a.w - b.w)
            .slice(0, 3)
            .map(x => ({
                tenseMeta: x.t,
                conj: buildSvoTenseSentence(qSub, qVerb, x.t.id, 'affirmative'),
            }));

        const rawOptions = [
            { verbSlotEn: correct.verbSlotEn, tenseName: qTense.nameEn, isCorrect: true, conj: correct },
            ...distractors.map(d => ({ verbSlotEn: d.conj.verbSlotEn, tenseName: d.tenseMeta.nameEn, isCorrect: false, conj: d.conj })),
        ];

        const ordered = rawOptions
            .map((o, i) => ({ o, w: (quizSeed * 29 + i * 17) % 61 }))
            .sort((a, b) => a.w - b.w)
            .map(x => x.o);

        return {
            subjectEn: correct.subjectEn,
            subjectBn: correct.subjectBn,
            objectEn: correct.objectEn,
            objectBn: correct.objectBn,
            targetBn: correct.fullBn,
            targetEn: correct.fullEn,
            tenseMeta: qTense,
            options: ordered,
        };
    }, [quizSeed, showAll12]);

    // Chain mode: Walk one verb through 9 (or 12) tenses in sequence
    const chainVerb = MATRIX_VERBS[chainVerbIdx % MATRIX_VERBS.length];
    const chainSteps = visibleTenses;
    const currentChainMeta = chainSteps[chainStepIdx % chainSteps.length];
    const currentChainItem = useMemo(() => {
        const target = buildSvoTenseSentence('I', chainVerb, currentChainMeta.id, 'affirmative');
        const others = chainSteps
            .filter(t => t.id !== currentChainMeta.id)
            .map((t, i) => ({ t, w: (chainStepIdx * 13 + i * 7 + chainVerbIdx * 5) % 41 }))
            .sort((a, b) => a.w - b.w)
            .slice(0, 3)
            .map(x => ({
                textEn: buildSvoTenseSentence('I', chainVerb, x.t.id, 'affirmative').fullEn,
                tenseName: x.t.nameEn,
                isCorrect: false,
            }));
        const allOpts = [
            { textEn: target.fullEn, tenseName: currentChainMeta.nameEn, isCorrect: true },
            ...others,
        ]
            .map((o, i) => ({ o, w: (chainStepIdx * 17 + i * 23) % 59 }))
            .sort((a, b) => a.w - b.w)
            .map(x => x.o);

        return { target, allOpts };
    }, [chainVerb, currentChainMeta, chainSteps, chainStepIdx, chainVerbIdx]);

    const handleSelectTenseCard = (tid: TenseId) => {
        setActiveTenseId(tid);
        if (autoSpeak) {
            const s = buildSvoTenseSentence(subject, selectedVerb, tid, polarity);
            playAudio(s.fullEn);
        }
    };

    return (
        <div className="mx-auto max-w-5xl px-3 sm:px-4 pt-5 space-y-5 overflow-x-hidden">
            {/* Hero Concept Banner */}
            <div className="bg-gradient-to-br from-slate-950 via-red-950/90 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-red-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 border border-red-400/50 px-3 py-0.5 text-[11px] font-black text-white shadow-xs">
                        ⭐ স্যারের স্পেশাল মেথড · 1-Verb × {showAll12 ? '12' : '9'} Tenses + SVO Verb Slot
                    </span>
                    <button
                        type="button"
                        onClick={() => setShowAll12(v => !v)}
                        className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-black transition cursor-pointer"
                    >
                        {showAll12 ? '✓ সব ১২টি Tense চালু (৯টি দেখুন)' : '+ বাকি ৩টি সহ সব ১২ Tense দেখুন'}
                    </button>
                </div>
                <h2 className="text-xl sm:text-2xl font-black leading-snug border-l-4 border-red-500 pl-3">
                    একটি মাত্র Verb দিয়ে <span className="text-red-400">{showAll12 ? '১২টি' : '৯টি'} Tense</span> + S + [Verb] + O অর্থ অনুভব করুন!
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
                    ভালো করে লক্ষ্য করুন: <strong className="text-emerald-300">Subject (কর্তা)</strong> এবং <strong className="text-amber-300">Object (কর্ম)</strong> একদম একই থাকে — <strong className="text-red-300 underline decoration-red-400">শুধুমাত্র মাঝের Verb-এর জায়গাটি বদলালেই</strong> পুরো Tense এবং বাংলা অর্থ (<em className="text-teal-200">করি → করছি → করেছি → করলাম → করছিলাম → করব</em>) বদলে যায়!
                </p>

                {/* Studio Mode Switcher */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <button
                        type="button"
                        onClick={() => setStudioMode('matrix')}
                        className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                            studioMode === 'matrix' ? 'bg-white text-slate-950 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                    >
                        🎛️ SVO টেবিল ও অনুভব
                    </button>
                    <button
                        type="button"
                        onClick={() => { setStudioMode('feel-quiz'); setQuizPicked(null); }}
                        className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                            studioMode === 'feel-quiz' ? 'bg-emerald-400 text-slate-950 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                    >
                        🎯 অর্থ বুঝে Verb বাছাই
                    </button>
                    <button
                        type="button"
                        onClick={() => { setStudioMode('chain'); setChainStepIdx(0); setChainPicked(null); }}
                        className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition cursor-pointer ${
                            studioMode === 'chain' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                    >
                        🔗 ১-শব্দে {showAll12 ? '১২' : '৯'} Tense চেইন
                    </button>
                </div>
            </div>

            {/* MODE 1: INTERACTIVE SVO VERB-SLOT MATRIX */}
            {studioMode === 'matrix' && (
                <div className="space-y-4">
                    {/* Selectors: Subject + Core Verb + Polarity */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <span className="text-[11px] font-black uppercase text-slate-500 block mb-1.5">
                                    ১. Subject (কর্তা স্থির রাখুন):
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {SUBJECT_OPTIONS.map((s) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setSubject(s.id)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-black border transition cursor-pointer ${
                                                subject === s.id
                                                    ? 'bg-slate-900 text-white border-slate-900'
                                                    : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:border-indigo-300'
                                            }`}
                                        >
                                            {s.id} ({s.bn})
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="text-[11px] font-black uppercase text-slate-500 block mb-1.5">
                                    ২. বাক্যের ধরন ও Audio:
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {([
                                        { id: 'affirmative', label: 'হ্যাঁ (+)' },
                                        { id: 'negative', label: 'না (−)' },
                                        { id: 'question', label: 'প্রশ্ন (?)' },
                                    ] as const).map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => setPolarity(p.id)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-black border transition cursor-pointer ${
                                                polarity === p.id
                                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                                    : 'bg-[#FAF9F6] text-slate-700 border-slate-200'
                                            }`}
                                        >
                                            {p.label}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setAutoSpeak(a => !a)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-black border transition cursor-pointer ml-auto ${
                                            autoSpeak ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-[#FAF9F6] text-slate-600 border-slate-200'
                                        }`}
                                    >
                                        {autoSpeak ? '🔊 Click-এই Audio ON' : '🔇 Audio Manual'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div>
                            <span className="text-[11px] font-black uppercase text-slate-500 block mb-1.5">
                                ৩. ১টি Verb বেছে নিন (এই ১টি Verb দিয়েই সব Tense!):
                            </span>
                            <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-1.5 pb-1">
                                {MATRIX_VERBS.map((v) => (
                                    <button
                                        key={v.id}
                                        type="button"
                                        onClick={() => setVerbId(v.id)}
                                        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-black border transition cursor-pointer ${
                                            verbId === v.id
                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                                        }`}
                                    >
                                        {v.labelBn} · {v.objectEn}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* GLOWING S + [V] + O TRANSFORMER RAIL */}
                    <div className="bg-white rounded-3xl border-2 border-indigo-300 p-5 sm:p-6 shadow-md space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black">
                                #{activeTenseMeta.order} · {activeTenseMeta.nameEn} ({activeTenseMeta.nameBn})
                            </span>
                            <button
                                type="button"
                                onClick={() => playAudio(activeSentence.fullEn)}
                                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black text-white cursor-pointer transition ${
                                    playingText === activeSentence.fullEn ? 'bg-indigo-700 ring-4 ring-indigo-200' : 'bg-indigo-600 hover:bg-indigo-700'
                                }`}
                            >
                                <Volume2 size={14} /> ইংরেজি শুনুন
                            </button>
                        </div>

                        {/* Visual 3-Slot Rail */}
                        {polarity === 'question' ? (
                            <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 text-center space-y-2">
                                <p className="text-xl sm:text-3xl font-black text-slate-900">{activeSentence.fullEn}</p>
                                <p className="text-sm sm:text-lg font-extrabold text-emerald-700">{activeSentence.fullBn}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-stretch">
                                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                                    <span className="text-[10px] font-black uppercase text-slate-400 inline-flex items-center gap-1">
                                        <Lock size={10} /> S · কর্তা (স্থির)
                                    </span>
                                    <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{activeSentence.subjectEn}</p>
                                    <p className="text-xs font-bold text-slate-500 mt-0.5">{activeSentence.subjectBn}</p>
                                </div>

                                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-3.5 text-center shadow-md ring-4 ring-indigo-100">
                                    <span className="text-[10px] font-black uppercase text-amber-200 block">
                                        🔥 ONLY VERB SLOT (এটুকুই বদলায়!)
                                    </span>
                                    <p className="text-xl sm:text-2xl font-black mt-1">{activeSentence.verbSlotEn}</p>
                                    <p className="text-xs font-extrabold text-amber-200 mt-0.5">{activeSentence.verbSlotBn}</p>
                                </div>

                                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                                    <span className="text-[10px] font-black uppercase text-slate-400 inline-flex items-center gap-1">
                                        <Lock size={10} /> O · কর্ম (স্থির)
                                    </span>
                                    <p className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{activeSentence.objectEn}</p>
                                    <p className="text-xs font-bold text-slate-500 mt-0.5">{activeSentence.objectBn}</p>
                                </div>
                            </div>
                        )}

                        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3.5 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-sm sm:text-base font-black text-slate-900">
                                    {activeSentence.fullEn} <span className="text-emerald-800 mx-1.5">→</span> {activeSentence.fullBn}
                                </p>
                                <p className="text-xs font-bold text-teal-800 mt-0.5">
                                    💡 অনুভূতি (Feel): {activeTenseMeta.feelBn} (যেমন: <em>{activeTenseMeta.timeMarkerEn}</em>)
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Full 9 / 12 Tense Comparison Grid for THIS single verb */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {visibleTenses.map((tm) => {
                            const s = buildSvoTenseSentence(subject, selectedVerb, tm.id, polarity);
                            const isSelected = activeTenseMeta.id === tm.id;
                            return (
                                <button
                                    key={tm.id}
                                    type="button"
                                    onClick={() => handleSelectTenseCard(tm.id)}
                                    className={`text-left rounded-2xl border p-4 transition cursor-pointer flex flex-col justify-between gap-2 ${
                                        isSelected
                                            ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200 shadow-sm'
                                            : 'bg-white border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${tm.colorClass}`}>
                                                {tm.order}. {tm.nameEn}
                                            </span>
                                            <span className="text-[10px] font-bold text-slate-400">{tm.group}</span>
                                        </div>
                                        <p className="text-base font-black text-slate-900 mt-2">
                                            {s.fullEn}
                                        </p>
                                        <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                                            {s.fullBn}
                                        </p>
                                    </div>
                                    <p className="text-[11px] font-semibold text-slate-500 border-t border-slate-100 pt-1.5">
                                        {tm.feelBn}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* MODE 2: FEEL THE MEANING & PICK THE VERB SLOT GAME */}
            {studioMode === 'feel-quiz' && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black">
                            🎯 অর্থ অনুভব করে সঠিক Verb Slot বাছাই করুন
                        </span>
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                            <Flame size={13} /> কম্বো: {quizCombo}
                        </span>
                    </div>

                    <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 sm:p-5 space-y-2">
                        <span className="text-[11px] font-black uppercase text-indigo-700 block">বাংলা অর্থ ও সময়-অনুভূতি:</span>
                        <h3 className="text-xl sm:text-2xl font-black text-slate-900">“{feelQuizItem.targetBn}”</h3>
                        <p className="text-xs font-bold text-teal-800">
                            💡 অনুভূতি: {feelQuizItem.tenseMeta.feelBn} ({feelQuizItem.tenseMeta.timeMarkerEn})
                        </p>
                    </div>

                    {/* Locked S + [?] + O prompt */}
                    <div className="rounded-2xl bg-slate-900 text-white p-4 text-center text-lg sm:text-2xl font-black tracking-wide">
                        <span>{feelQuizItem.subjectEn}</span>{' '}
                        <span className="inline-block px-4 py-1 mx-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-dashed border-white">
                            {quizPicked !== null && feelQuizItem.options[quizPicked]?.isCorrect
                                ? feelQuizItem.options[quizPicked].verbSlotEn
                                : '________'}
                        </span>{' '}
                        <span>{feelQuizItem.objectEn}.</span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        {feelQuizItem.options.map((opt, idx) => {
                            const answered = quizPicked !== null;
                            const isPicked = quizPicked === idx;
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={answered}
                                    onClick={() => {
                                        setQuizPicked(idx);
                                        if (opt.isCorrect) {
                                            setQuizCombo(c => c + 1);
                                            onEarnXp(10);
                                            playAudio(feelQuizItem.targetEn);
                                        } else {
                                            setQuizCombo(0);
                                        }
                                    }}
                                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                                        !answered
                                            ? 'bg-[#FAF9F6] border-slate-200 hover:border-indigo-400 text-slate-900'
                                            : opt.isCorrect
                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                                : isPicked
                                                    ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                    }`}
                                >
                                    <p className="text-lg font-black">{opt.verbSlotEn}</p>
                                    {answered && (
                                        <p className="text-xs font-bold mt-1">
                                            {opt.tenseName} → “{opt.conj.fullBn}”
                                        </p>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {quizPicked !== null && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => playAudio(feelQuizItem.targetEn)}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-800 text-xs font-black cursor-pointer"
                            >
                                <Volume2 size={15} /> সঠিক বাক্য শুনুন
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setQuizPicked(null);
                                    setQuizSeed(s => s + 1);
                                }}
                                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer"
                            >
                                পরের চ্যালেঞ্জ <ArrowRight size={15} />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* MODE 3: 1-VERB SEQUENCE CHAIN CHALLENGE */}
            {studioMode === 'chain' && (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
                                🔗 ১ Verb চেইন: “{chainVerb.labelBn}” ({chainStepIdx + 1}/{chainSteps.length})
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-emerald-700">Score: {chainScore}</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setChainVerbIdx(i => i + 1);
                                    setChainStepIdx(0);
                                    setChainPicked(null);
                                    setChainScore(0);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-50"
                            >
                                <RotateCcw size={12} /> Verb বদলান
                            </button>
                        </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-amber-500 to-emerald-600 rounded-full transition-all"
                            style={{ width: `${Math.round(((chainStepIdx + 1) / chainSteps.length) * 100)}%` }}
                        />
                    </div>

                    <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-5 text-center space-y-1.5">
                        <span className="text-[11px] font-black text-indigo-700">{currentChainMeta.nameEn} ({currentChainMeta.nameBn})</span>
                        <h3 className="text-2xl font-black text-slate-900">“{currentChainItem.target.fullBn}”</h3>
                        <p className="text-xs text-slate-500 font-semibold">{currentChainMeta.feelBn}</p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        {currentChainItem.allOpts.map((opt, idx) => {
                            const answered = chainPicked !== null;
                            const isPicked = chainPicked === idx;
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={answered}
                                    onClick={() => {
                                        setChainPicked(idx);
                                        if (opt.isCorrect) {
                                            setChainScore(s => s + 1);
                                            onEarnXp(10);
                                            playAudio(opt.textEn);
                                        }
                                    }}
                                    className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                                        !answered
                                            ? 'bg-white border-slate-200 hover:border-indigo-400 text-slate-900'
                                            : opt.isCorrect
                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                                : isPicked
                                                    ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                    }`}
                                >
                                    <p className="text-base font-black">{opt.textEn}</p>
                                    {answered && <p className="text-[11px] font-bold mt-1">{opt.tenseName}</p>}
                                </button>
                            );
                        })}
                    </div>

                    {chainPicked !== null && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setChainPicked(null);
                                    if (chainStepIdx + 1 < chainSteps.length) {
                                        setChainStepIdx(i => i + 1);
                                    } else {
                                        setChainStepIdx(0);
                                        setChainVerbIdx(i => i + 1);
                                    }
                                }}
                                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer"
                            >
                                {chainStepIdx + 1 < chainSteps.length ? (
                                    <>পরবর্তী Tense ({chainStepIdx + 2}/{chainSteps.length}) <ArrowRight size={15} /></>
                                ) : (
                                    <><CheckCircle2 size={15} /> নতুন Verb দিয়ে আবার শুরু</>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
