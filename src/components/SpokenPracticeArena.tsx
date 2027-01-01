'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
    Volume2, Mic, RotateCcw, Shuffle, Sparkles, Flame, Lock,
    CheckCircle2, Keyboard, Lightbulb, Eye, ArrowRight, Headphones, RefreshCw
} from 'lucide-react';
import {
    type CefrLevel,
    type SpokenCurriculumUnit,
    type SpokenScoreResult,
    buildPracticePool,
    buildScrambledTiles,
    checkTileSentence,
    checkTypedSentence,
    scoreSpokenMatch,
} from '../lib/spokenCurriculumHelpers';
import {
    MATRIX_VERBS,
    SUBJECT_OPTIONS,
    TENSE_META_LIST,
    buildSvoTenseSentence,
} from '../lib/tenseMatrixData';

type ArenaMode = 'tiles' | 'quiz' | 'flashcard' | 'typing' | 'dictation' | 'tense-flip' | 'speaking';

interface SpokenPracticeArenaProps {
    units: SpokenCurriculumUnit[];
    isTrial: boolean;
    onEarnXp: (amount: number) => void;
}

const MODE_META: Array<{ id: ArenaMode; icon: string; title: string; subtitle: string; badgeColor: string }> = [
    { id: 'tiles', icon: '🧩', title: 'বাক্য সাজানো', subtitle: 'Word-Tile ম্যারাথন', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'quiz', icon: '⚡', title: 'স্পিড Quiz', subtitle: 'অনুবাদ ও ভুল-সংশোধন', badgeColor: 'bg-violet-50 text-violet-700 border-violet-200' },
    { id: 'flashcard', icon: '🗂️', title: 'Flashcard', subtitle: 'শব্দ + IPA + Audio', badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { id: 'typing', icon: '✍️', title: 'Typing Studio', subtitle: 'বাংলা → ইংরেজি লিখুন', badgeColor: 'bg-sky-50 text-sky-700 border-sky-200' },
    { id: 'dictation', icon: '🎧', title: 'শুনে লিখুন', subtitle: 'Audio Dictation গেম', badgeColor: 'bg-amber-50 text-amber-800 border-amber-200' },
    { id: 'tense-flip', icon: '🔄', title: '৯/১২ Tense ফ্লিপ', subtitle: 'S+[V]+O অর্থ পরিবর্তন', badgeColor: 'bg-teal-50 text-teal-800 border-teal-200' },
    { id: 'speaking', icon: '🎤', title: 'ELSA Speaking', subtitle: 'Live Mic উচ্চারণ', badgeColor: 'bg-rose-50 text-rose-700 border-rose-200' },
];

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
    return arr
        .map((item, idx) => ({
            item,
            weight: ((idx * 131 + seed * 73 + 17) % 997),
        }))
        .sort((a, b) => a.weight - b.weight)
        .map(x => x.item);
}

export default function SpokenPracticeArena({
    units,
    isTrial,
    onEarnXp,
}: SpokenPracticeArenaProps) {
    const [mode, setMode] = useState<ArenaMode>('tiles');
    const [levelFilter, setLevelFilter] = useState<CefrLevel | 'ALL'>('ALL');
    const [shuffleSeed, setShuffleSeed] = useState(1);
    const [sessionStreak, setSessionStreak] = useState(0);
    const [sessionSolved, setSessionSolved] = useState(0);

    // Indexes per mode
    const [idx, setIdx] = useState(0);

    // Tile state
    const [selectedTokens, setSelectedTokens] = useState<number[]>([]);
    const [tileStatus, setTileStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
    const [showHint, setShowHint] = useState(false);

    // Quiz state
    const [quizPicked, setQuizPicked] = useState<number | null>(null);

    // Flashcard state
    const [cardFlipped, setCardFlipped] = useState(false);
    const [reviewQueue, setReviewQueue] = useState<number[]>([]);

    // Typing state
    const [typedText, setTypedText] = useState('');
    const [typeStatus, setTypeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
    const [showTypedAnswer, setShowTypedAnswer] = useState(false);

    // Dictation state
    const [dictationInput, setDictationInput] = useState('');
    const [dictationStatus, setDictationStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
    const [showDictationText, setShowDictationText] = useState(false);

    // Tense Flip state
    const [tenseFlipPicked, setTenseFlipPicked] = useState<number | null>(null);

    // Speaking state
    const [isListening, setIsListening] = useState(false);
    const [heardText, setHeardText] = useState('');
    const [speakResult, setSpeakResult] = useState<SpokenScoreResult | null>(null);
    const [micError, setMicError] = useState('');

    // Audio
    const [playingText, setPlayingText] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const playTokenRef = useRef(0);

    useEffect(() => {
        return () => {
            playTokenRef.current++;
            if (audioRef.current) audioRef.current.pause();
            if (recognitionRef.current) {
                try { recognitionRef.current.stop(); } catch { /* ignore */ }
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const fullPool = useMemo(() => buildPracticePool(units, false, 'ALL'), [units]);
    const pool = useMemo(
        () => buildPracticePool(units, isTrial, levelFilter),
        [units, isTrial, levelFilter],
    );

    const shuffledTiles = useMemo(() => deterministicShuffle(pool.tiles, shuffleSeed), [pool.tiles, shuffleSeed]);
    const shuffledQuizzes = useMemo(() => deterministicShuffle(pool.quizzes, shuffleSeed), [pool.quizzes, shuffleSeed]);
    const shuffledVocab = useMemo(() => deterministicShuffle(pool.vocab, shuffleSeed), [pool.vocab, shuffleSeed]);
    const shuffledSpeaking = useMemo(() => deterministicShuffle(pool.speaking, shuffleSeed), [pool.speaking, shuffleSeed]);

    const resetRoundState = () => {
        setSelectedTokens([]);
        setTileStatus('idle');
        setShowHint(false);
        setQuizPicked(null);
        setCardFlipped(false);
        setTypedText('');
        setTypeStatus('idle');
        setShowTypedAnswer(false);
        setDictationInput('');
        setDictationStatus('idle');
        setShowDictationText(false);
        setTenseFlipPicked(null);
        setSpeakResult(null);
        setHeardText('');
        setMicError('');
    };

    const handleChangeMode = (m: ArenaMode) => {
        setMode(m);
        setIdx(0);
        setReviewQueue([]);
        resetRoundState();
    };

    const handleChangeFilter = (lvl: CefrLevel | 'ALL') => {
        setLevelFilter(lvl);
        setIdx(0);
        setReviewQueue([]);
        resetRoundState();
    };

    const handleShuffle = () => {
        setShuffleSeed(s => s + 1);
        setIdx(0);
        setReviewQueue([]);
        resetRoundState();
    };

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

    const rewardSuccess = (points: number) => {
        setSessionStreak(s => s + 1);
        setSessionSolved(s => s + 1);
        onEarnXp(points);
    };

    // Active items per mode
    const activeListLength =
        mode === 'tiles' || mode === 'typing' || mode === 'dictation'
            ? shuffledTiles.length
            : mode === 'quiz'
                ? shuffledQuizzes.length
                : mode === 'flashcard'
                    ? shuffledVocab.length
                    : mode === 'tense-flip'
                        ? 96
                        : shuffledSpeaking.length;

    const currentIndex = activeListLength > 0 ? idx % activeListLength : 0;

    // Tense-flip challenge item derived deterministically from MATRIX_VERBS x SUBJECTS x 12 Tenses
    const tenseFlipChallenge = useMemo(() => {
        const seed = idx + shuffleSeed * 13;
        const sub = SUBJECT_OPTIONS[(seed * 3 + 1) % SUBJECT_OPTIONS.length].id;
        const verb = MATRIX_VERBS[(seed * 5 + 2) % MATRIX_VERBS.length];
        const fromTense = TENSE_META_LIST[(seed * 7) % TENSE_META_LIST.length];
        const toTense = TENSE_META_LIST[(seed * 7 + 2 + (seed % 5)) % TENSE_META_LIST.length];

        const baseSent = buildSvoTenseSentence(sub, verb, fromTense.id, 'affirmative');
        const targetSent = buildSvoTenseSentence(sub, verb, toTense.id, 'affirmative');

        const wrongTenses = TENSE_META_LIST
            .filter(t => t.id !== toTense.id)
            .map((t, wi) => ({ t, w: (seed * 19 + wi * 11) % 67 }))
            .sort((a, b) => a.w - b.w)
            .slice(0, 3)
            .map(x => ({
                tenseName: x.t.nameEn,
                conj: buildSvoTenseSentence(sub, verb, x.t.id, 'affirmative'),
                isCorrect: false,
            }));

        const opts = [
            { tenseName: toTense.nameEn, conj: targetSent, isCorrect: true },
            ...wrongTenses,
        ]
            .map((o, oi) => ({ o, w: (seed * 23 + oi * 13) % 53 }))
            .sort((a, b) => a.w - b.w)
            .map(x => x.o);

        return { sub, verb, fromTense, toTense, baseSent, targetSent, opts };
    }, [idx, shuffleSeed]);

    const currentTileEntry = shuffledTiles[currentIndex];
    const scrambledTokens = useMemo(() => {
        if (!currentTileEntry) return [];
        return buildScrambledTiles(currentTileEntry.item.targetEn, currentTileEntry.item.distractors || []);
    }, [currentTileEntry]);

    const currentQuizEntry = shuffledQuizzes[currentIndex];
    const activeFlashcardIdx = reviewQueue.length > 0 && idx % 3 === 2
        ? reviewQueue[0]
        : currentIndex;
    const currentVocabEntry = shuffledVocab[activeFlashcardIdx] || shuffledVocab[0];
    const currentSpeakEntry = shuffledSpeaking[currentIndex];

    const goNextItem = () => {
        resetRoundState();
        if (reviewQueue.length > 0 && mode === 'flashcard' && idx % 3 === 2) {
            setReviewQueue(q => q.slice(1));
        }
        setIdx(i => i + 1);
    };

    const startMicCheck = () => {
        if (!currentSpeakEntry) return;
        setMicError('');
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) {
            setMicError('Speech Recognition-এর জন্য Chrome বা Edge ব্যবহার করুন।');
            return;
        }
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch { /* ignore */ }
        }
        setIsListening(true);
        setSpeakResult(null);
        setHeardText('');

        navigator.mediaDevices.getUserMedia({ audio: true })
            .then((stream) => {
                stream.getTracks().forEach(t => t.stop());
                const rec = new SR();
                rec.lang = 'en-US';
                rec.continuous = false;
                rec.interimResults = false;
                rec.maxAlternatives = 3;

                rec.onresult = (e: any) => {
                    const transcript = e.results?.[0]?.[0]?.transcript || '';
                    setHeardText(transcript);
                    const res = scoreSpokenMatch(transcript, currentSpeakEntry.item.targetEn);
                    setSpeakResult(res);
                    setIsListening(false);
                    if (res.score >= 70) {
                        rewardSuccess(15);
                    }
                };
                rec.onerror = () => {
                    setMicError('স্পষ্ট শোনা যায়নি — আবার Mic চেপে চেষ্টা করুন।');
                    setIsListening(false);
                };
                rec.onend = () => setIsListening(false);
                recognitionRef.current = rec;
                rec.start();
            })
            .catch(() => {
                setIsListening(false);
                setMicError('মাইক্রোফোনের অনুমতি দিন।');
            });
    };

    return (
        <div className="mx-auto max-w-5xl px-4 pt-6 space-y-5">
            {/* Arena Summary Banner */}
            <div className="bg-gradient-to-br from-slate-950 via-red-950/90 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-red-900/50 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 border border-red-400/50 px-3 py-0.5 text-[11px] font-black text-white">
                        ⚡ UNLIMITED PRACTICE STUDIO
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black mt-2 border-l-4 border-red-500 pl-3">
                        Mega Practice <span className="text-red-400">এরিনা</span> (৭টি মজার গেম ও Live Mode)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 mt-1.5">
                        মোট ভান্ডার: {fullPool.tiles.length}টি বাক্য সাজানো · {fullPool.quizzes.length}টি Quiz · {fullPool.vocab.length}টি শব্দ Card · {fullPool.speaking.length}টি Speaking + Dictation + ১২ Tense ফ্লিপ
                    </p>
                </div>
                <div className="flex items-center gap-2.5">
                    <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2 text-center">
                        <p className="text-base sm:text-lg font-black text-amber-300 flex items-center gap-1 justify-center">
                            <Flame size={16} /> {sessionStreak}
                        </p>
                        <p className="text-[10px] text-slate-300 font-bold">কম্বো Streak</p>
                    </div>
                    <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2 text-center">
                        <p className="text-base sm:text-lg font-black text-emerald-300">{sessionSolved}</p>
                        <p className="text-[10px] text-slate-300 font-bold">আজকের সলভ</p>
                    </div>
                </div>
            </div>

            {/* Trial Lock Callout */}
            {isTrial && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                        <Lock size={18} className="text-amber-700 shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm font-bold text-amber-950">
                            ফ্রি Preview-তে A1 Units 1–2-এর Practice চলছে। সব ১০০টি Unit-এর ({fullPool.tiles.length + fullPool.quizzes.length + fullPool.vocab.length + fullPool.speaking.length}+ ড্রিল) আনলিমিটেড অ্যাক্সেস নিতে Pro Unlock করুন।
                        </p>
                    </div>
                    <Link
                        href="/dashboard/payment?plan=spoken"
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black shrink-0"
                    >
                        🔓 সম্পূর্ণ Unlock (৳১৯৯)
                    </Link>
                </div>
            )}

            {/* 7 Mode Selector Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {MODE_META.map((m) => {
                    const active = mode === m.id;
                    return (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => handleChangeMode(m.id)}
                            className={`rounded-2xl border p-3 text-left transition cursor-pointer ${
                                active
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                                    : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300'
                            }`}
                        >
                            <span className="text-xl block mb-1">{m.icon}</span>
                            <p className="text-xs sm:text-sm font-black leading-tight">{m.title}</p>
                            <p className={`text-[10px] mt-0.5 font-semibold ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                                {m.subtitle}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* CEFR Filter + Shuffle Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1.5 pb-1">
                    {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => {
                        const active = levelFilter === lvl;
                        return (
                            <button
                                key={lvl}
                                type="button"
                                onClick={() => handleChangeFilter(lvl)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-black border transition cursor-pointer shrink-0 ${
                                    active
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                {lvl === 'ALL' ? 'সব Level' : lvl}
                            </button>
                        );
                    })}
                </div>
                <button
                    type="button"
                    onClick={handleShuffle}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-black cursor-pointer"
                >
                    <Shuffle size={13} /> র‍্যান্ডম শাফল ({activeListLength}টি)
                </button>
            </div>

            {/* EMPTY POOL GUARD (e.g., Trial user picks B2/C1) */}
            {activeListLength === 0 ? (
                <div className="bg-white rounded-3xl border border-amber-200 p-8 text-center space-y-4">
                    <Lock size={34} className="text-amber-600 mx-auto" />
                    <h3 className="text-lg font-black text-slate-900">
                        {levelFilter} Level-এর Practice ড্রিল Pro Subscription-এ অন্তর্ভুক্ত
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                        ফ্রি Preview-তে “সব Level” বা “A1” বেছে Practice করতে পারেন, অথবা এখনই সব ৬০টি Unit Unlock করতে পারেন।
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => handleChangeFilter('A1')}
                            className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black cursor-pointer"
                        >
                            A1 ফ্রি Preview দেখুন
                        </button>
                        <Link
                            href="/dashboard/payment?plan=spoken"
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
                        >
                            🔓 সম্পূর্ণ Unlock (৳১৯৯)
                        </Link>
                    </div>
                </div>
            ) : (
                <>
                    {/* MODE 1: TILE MARATHON */}
                    {mode === 'tiles' && currentTileEntry && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black">
                                    🧩 {currentTileEntry.level} · Unit {currentTileEntry.unitNumber} · ড্রিল {currentIndex + 1}/{activeListLength}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowHint(h => !h)}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                                >
                                    <Lightbulb size={13} /> {showHint ? 'Hint লুকান' : 'Hint দেখুন'}
                                </button>
                            </div>

                            <div>
                                <p className="text-xs font-bold text-slate-500 mb-1">নিচের বাংলা বাক্যটি ইংরেজিতে সাজান:</p>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900">“{currentTileEntry.item.promptBn}”</h3>
                                {showHint && (
                                    <p className="mt-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                                        💡 {currentTileEntry.item.hintBn}
                                    </p>
                                )}
                            </div>

                            <div className="min-h-[68px] rounded-2xl border-2 border-dashed border-slate-300 bg-[#FAF9F6] p-3 flex flex-wrap gap-2 items-center">
                                {selectedTokens.length === 0 ? (
                                    <span className="text-xs font-semibold text-slate-400">ট্যাপ করে শব্দ সাজান...</span>
                                ) : (
                                    selectedTokens.map((tIdx, pos) => (
                                        <button
                                            key={`${tIdx}-${pos}`}
                                            type="button"
                                            disabled={tileStatus === 'correct'}
                                            onClick={() => {
                                                setTileStatus('idle');
                                                setSelectedTokens(prev => prev.filter((_, i) => i !== pos));
                                            }}
                                            className="px-3.5 py-2 rounded-xl bg-white border border-indigo-300 border-b-2 text-sm font-extrabold text-slate-900 cursor-pointer"
                                        >
                                            {scrambledTokens[tIdx]}
                                        </button>
                                    ))
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2 justify-center py-2">
                                {scrambledTokens.map((tok, tIdx) => {
                                    const used = selectedTokens.includes(tIdx);
                                    return (
                                        <button
                                            key={`${tok}-${tIdx}`}
                                            type="button"
                                            disabled={used || tileStatus === 'correct'}
                                            onClick={() => {
                                                setTileStatus('idle');
                                                setSelectedTokens(prev => [...prev, tIdx]);
                                            }}
                                            className={`px-3.5 py-2 rounded-xl text-sm font-extrabold border transition ${
                                                used
                                                    ? 'bg-slate-100 border-slate-200 text-transparent select-none'
                                                    : 'bg-white border-slate-200 border-b-2 text-slate-900 hover:border-indigo-400 cursor-pointer active:scale-95'
                                            }`}
                                        >
                                            {tok}
                                        </button>
                                    );
                                })}
                            </div>

                            {tileStatus === 'correct' && (
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between gap-2">
                                    <span className="text-xs sm:text-sm font-extrabold text-emerald-800">
                                        🎉 সঠিক (+10 XP)! “{currentTileEntry.item.targetEn}”
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentTileEntry.item.targetEn)}
                                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                        🔊 শুনুন
                                    </button>
                                </div>
                            )}

                            {tileStatus === 'wrong' && (
                                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-rose-800">❌ শব্দক্রম আরেকবার Check করুন!</span>
                                    <button
                                        type="button"
                                        onClick={() => { setSelectedTokens([]); setTileStatus('idle'); }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                                    >
                                        <RotateCcw size={12} /> Reset
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={goNextItem}
                                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                                >
                                    স্কিপ করুন →
                                </button>
                                {tileStatus === 'correct' ? (
                                    <button
                                        type="button"
                                        onClick={goNextItem}
                                        className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        পরের বাক্য →
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={selectedTokens.length === 0}
                                        onClick={() => {
                                            const words = selectedTokens.map(i => scrambledTokens[i]);
                                            if (checkTileSentence(words, currentTileEntry.item.targetEn)) {
                                                setTileStatus('correct');
                                                rewardSuccess(10);
                                                playAudio(currentTileEntry.item.targetEn);
                                            } else {
                                                setTileStatus('wrong');
                                                setSessionStreak(0);
                                            }
                                        }}
                                        className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        ✓ যাচাই করুন
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* MODE 2: SPEED QUIZ MARATHON */}
                    {mode === 'quiz' && currentQuizEntry && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-violet-800 text-[10px] font-black">
                                    ⚡ {currentQuizEntry.level} · Unit {currentQuizEntry.unitNumber} · প্রশ্ন {currentIndex + 1}/{activeListLength}
                                </span>
                                <span className="text-xs font-extrabold text-slate-500">
                                    {currentQuizEntry.item.direction === 'bn-to-en'
                                        ? '🇧🇩 বাংলা → ইংরেজি'
                                        : currentQuizEntry.item.direction === 'en-to-bn'
                                            ? '🇬🇧 ইংরেজি → বাংলা'
                                            : currentQuizEntry.item.direction === 'fix-mistake'
                                                ? '🛠️ ভুল সংশোধন'
                                                : '✍️ শূন্যস্থান'}
                                </span>
                            </div>

                            <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">{currentQuizEntry.item.prompt}</h3>

                            <div className="grid gap-2.5">
                                {currentQuizEntry.item.options.map((opt, oi) => {
                                    const answered = quizPicked !== null;
                                    const isRight = oi === currentQuizEntry.item.correctIndex;
                                    const isPicked = oi === quizPicked;
                                    return (
                                        <button
                                            key={oi}
                                            type="button"
                                            disabled={answered}
                                            onClick={() => {
                                                setQuizPicked(oi);
                                                if (isRight) {
                                                    rewardSuccess(10);
                                                } else {
                                                    setSessionStreak(0);
                                                }
                                            }}
                                            className={`p-3.5 rounded-xl border text-left text-sm font-bold transition cursor-pointer ${
                                                !answered
                                                    ? 'bg-[#FAF9F6] border-slate-200 hover:border-indigo-400 text-slate-900'
                                                    : isRight
                                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                                        : isPicked
                                                            ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                            : 'bg-slate-50 border-slate-200 text-slate-400'
                                            }`}
                                        >
                                            {opt}
                                        </button>
                                    );
                                })}
                            </div>

                            {quizPicked !== null && (
                                <div className="space-y-3">
                                    <div className={`rounded-xl p-3 text-xs sm:text-sm font-bold border ${
                                        quizPicked === currentQuizEntry.item.correctIndex
                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                            : 'bg-amber-50 border-amber-200 text-amber-900'
                                    }`}>
                                        💡 {currentQuizEntry.item.explanationBn}
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={goNextItem}
                                            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer active:scale-95"
                                        >
                                            পরবর্তী প্রশ্ন <ArrowRight size={15} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* MODE 3: SMART FLASHCARD SPRINT */}
                    {mode === 'flashcard' && currentVocabEntry && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-black">
                                    🗂️ {currentVocabEntry.level} · Unit {currentVocabEntry.unitNumber} · Card {currentIndex + 1}/{activeListLength}
                                </span>
                                <span className="text-[11px] font-extrabold text-slate-500 uppercase">
                                    {currentVocabEntry.item.pos}
                                </span>
                            </div>

                            <div className="rounded-3xl bg-[#FAF9F6] border-2 border-slate-200 p-6 sm:p-8 text-center space-y-4">
                                <div>
                                    <h3 className="text-3xl sm:text-4xl font-black text-slate-900">{currentVocabEntry.item.word}</h3>
                                    <p className="text-sm font-bold text-indigo-600 mt-1">{currentVocabEntry.item.ipa}</p>
                                </div>

                                <div className="flex justify-center">
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentVocabEntry.item.word)}
                                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black text-white cursor-pointer transition ${
                                            playingText === currentVocabEntry.item.word
                                                ? 'bg-indigo-700 ring-4 ring-indigo-200'
                                                : 'bg-indigo-600 hover:bg-indigo-700'
                                        }`}
                                    >
                                        <Volume2 size={16} /> উচ্চারণ শুনুন
                                    </button>
                                </div>

                                {!cardFlipped ? (
                                    <button
                                        type="button"
                                        onClick={() => setCardFlipped(true)}
                                        className="inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs sm:text-sm font-black cursor-pointer transition"
                                    >
                                        <Eye size={16} /> বাংলা অর্থ ও উদাহরণ দেখুন
                                    </button>
                                ) : (
                                    <div className="pt-3 border-t border-slate-200 space-y-2 text-left max-w-lg mx-auto">
                                        <p className="text-lg font-black text-emerald-700 text-center">{currentVocabEntry.item.bn}</p>
                                        <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-2">
                                            <div>
                                                <p className="text-xs sm:text-sm font-bold text-slate-900">{currentVocabEntry.item.exampleEn}</p>
                                                <p className="text-xs text-slate-600 mt-0.5">{currentVocabEntry.item.exampleBn}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => playAudio(currentVocabEntry.item.exampleEn)}
                                                className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
                                            >
                                                <Volume2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setReviewQueue(q => [...q, currentIndex]);
                                        goNextItem();
                                    }}
                                    className="py-3 px-4 rounded-2xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-black cursor-pointer"
                                >
                                    🔁 একটু কঠিন, পরে আবার দেখব
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        rewardSuccess(8);
                                        goNextItem();
                                    }}
                                    className="py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black cursor-pointer inline-flex items-center justify-center gap-1.5"
                                >
                                    <CheckCircle2 size={16} /> পারি! (+8 XP)
                                </button>
                            </div>
                        </div>
                    )}

                    {/* MODE 4: BANGLA -> ENGLISH TYPING STUDIO */}
                    {mode === 'typing' && currentTileEntry && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[10px] font-black">
                                    <Keyboard size={11} /> {currentTileEntry.level} · Unit {currentTileEntry.unitNumber} · টাইপ {currentIndex + 1}/{activeListLength}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowTypedAnswer(s => !s)}
                                    className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                                >
                                    {showTypedAnswer ? 'উত্তর লুকান' : '💡 উত্তর দেখুন'}
                                </button>
                            </div>

                            <div>
                                <p className="text-xs font-bold text-slate-500 mb-1">নিচের বাংলা বাক্যটির ইংরেজি নিজে টাইপ করুন:</p>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900">“{currentTileEntry.item.promptBn}”</h3>
                                <p className="text-[11px] font-semibold text-slate-500 mt-1">Hint: {currentTileEntry.item.hintBn}</p>
                            </div>

                            {showTypedAnswer && (
                                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 flex items-center justify-between gap-2">
                                    <span className="text-xs sm:text-sm font-black text-indigo-900">{currentTileEntry.item.targetEn}</span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentTileEntry.item.targetEn)}
                                        className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                        🔊 শুনুন
                                    </button>
                                </div>
                            )}

                            <textarea
                                rows={2}
                                value={typedText}
                                disabled={typeStatus === 'correct'}
                                onChange={(e) => {
                                    setTypeStatus('idle');
                                    setTypedText(e.target.value);
                                }}
                                placeholder="ইংরেজি বাক্যটি এখানে লিখুন..."
                                className="w-full rounded-2xl border-2 border-slate-200 focus:border-sky-500 bg-[#FAF9F6] p-3.5 text-sm sm:text-base font-bold text-slate-900 outline-none resize-none"
                            />

                            {typeStatus === 'correct' && (
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm font-extrabold text-emerald-800">
                                    🎉 অসাধারণ (+12 XP)! সঠিক লিখেছেন: “{currentTileEntry.item.targetEn}”
                                </div>
                            )}

                            {typeStatus === 'wrong' && (
                                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-extrabold text-rose-800">
                                    ❌ শব্দ বা Tense একটু ভিন্ন হয়েছে — আবার চেষ্টা করুন বা “উত্তর দেখুন” চেপে মিলাতে পারেন।
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={goNextItem}
                                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                                >
                                    পরেরটি →
                                </button>
                                {typeStatus === 'correct' ? (
                                    <button
                                        type="button"
                                        onClick={goNextItem}
                                        className="px-6 py-3 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-black cursor-pointer"
                                    >
                                        পরের বাক্য →
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={!typedText.trim()}
                                        onClick={() => {
                                            if (checkTypedSentence(typedText, currentTileEntry.item.targetEn)) {
                                                setTypeStatus('correct');
                                                rewardSuccess(12);
                                                playAudio(currentTileEntry.item.targetEn);
                                            } else {
                                                setTypeStatus('wrong');
                                                setSessionStreak(0);
                                            }
                                        }}
                                        className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-xs sm:text-sm font-black cursor-pointer"
                                    >
                                        ✓ যাচাই করুন
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* MODE 5: AUDIO DICTATION GAME (LISTEN & WRITE) */}
                    {mode === 'dictation' && currentTileEntry && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-black">
                                    <Headphones size={11} /> {currentTileEntry.level} · Unit {currentTileEntry.unitNumber} · Dictation {currentIndex + 1}/{activeListLength}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowDictationText(s => !s)}
                                    className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                                >
                                    {showDictationText ? 'উত্তর লুকান' : '👁️ Audio টেক্সট দেখুন'}
                                </button>
                            </div>

                            <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-white border border-amber-200 p-5 text-center space-y-3">
                                <p className="text-xs font-bold text-amber-900">প্রথমে Audio শুনুন, তারপর শুনে ইংরেজি বাক্যটি নিচে লিখুন:</p>
                                <button
                                    type="button"
                                    onClick={() => playAudio(currentTileEntry.item.targetEn)}
                                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-black text-white shadow-md cursor-pointer transition ${
                                        playingText === currentTileEntry.item.targetEn ? 'bg-indigo-700 ring-4 ring-indigo-200' : 'bg-indigo-600 hover:bg-indigo-700'
                                    }`}
                                >
                                    <Volume2 size={18} /> ব্রিটিশ Audio শুনুন
                                </button>
                                <p className="text-xs font-semibold text-slate-600">বাংলা সূত্র: “{currentTileEntry.item.promptBn}”</p>
                            </div>

                            {showDictationText && (
                                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 text-center text-sm font-black text-indigo-900">
                                    {currentTileEntry.item.targetEn}
                                </div>
                            )}

                            <textarea
                                rows={2}
                                value={dictationInput}
                                disabled={dictationStatus === 'correct'}
                                onChange={(e) => {
                                    setDictationStatus('idle');
                                    setDictationInput(e.target.value);
                                }}
                                placeholder="যা শুনেছেন তা ইংরেজিতে লিখুন..."
                                className="w-full rounded-2xl border-2 border-slate-200 focus:border-amber-500 bg-[#FAF9F6] p-3.5 text-sm sm:text-base font-bold text-slate-900 outline-none resize-none"
                            />

                            {dictationStatus === 'correct' && (
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm font-extrabold text-emerald-800">
                                    🎉 দারুণ কান! (+12 XP) একদম সঠিক শুনেছেন: “{currentTileEntry.item.targetEn}”
                                </div>
                            )}

                            {dictationStatus === 'wrong' && (
                                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-extrabold text-rose-800">
                                    ❌ বানান বা একটি শব্দ বাদ পড়েছে — Audio আরেকবার শুনে চেষ্টা করুন!
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={goNextItem}
                                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                                >
                                    স্কিপ করুন →
                                </button>
                                {dictationStatus === 'correct' ? (
                                    <button
                                        type="button"
                                        onClick={goNextItem}
                                        className="px-6 py-3 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-black cursor-pointer"
                                    >
                                        পরের Audio →
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={!dictationInput.trim()}
                                        onClick={() => {
                                            if (checkTypedSentence(dictationInput, currentTileEntry.item.targetEn)) {
                                                setDictationStatus('correct');
                                                rewardSuccess(12);
                                            } else {
                                                setDictationStatus('wrong');
                                                setSessionStreak(0);
                                            }
                                        }}
                                        className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs sm:text-sm font-black cursor-pointer"
                                    >
                                        ✓ যাচাই করুন
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* MODE 6: 1-VERB SVO TENSE FLIP GAME */}
                    {mode === 'tense-flip' && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-black">
                                    <RefreshCw size={11} /> S + [ONLY VERB] + O রূপান্তর চ্যালেঞ্জ
                                </span>
                                <span className="text-xs font-bold text-slate-500">Verb: {tenseFlipChallenge.verb.labelBn}</span>
                            </div>

                            <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-2">
                                <p className="text-[11px] font-black text-slate-500">মূল বাক্য ({tenseFlipChallenge.fromTense.nameEn}):</p>
                                <p className="text-base sm:text-lg font-black text-slate-800">
                                    “{tenseFlipChallenge.baseSent.fullEn}” <span className="text-slate-500 font-bold text-sm">({tenseFlipChallenge.baseSent.fullBn})</span>
                                </p>
                                <div className="pt-2 border-t border-slate-200">
                                    <p className="text-xs font-black text-indigo-700">এবার নিচের বাংলা অনুভূতিতে রূপান্তর করুন ({tenseFlipChallenge.toTense.nameEn}):</p>
                                    <h3 className="text-xl sm:text-2xl font-black text-emerald-800 mt-0.5">“{tenseFlipChallenge.targetSent.fullBn}”</h3>
                                    <p className="text-[11px] font-semibold text-teal-700 mt-0.5">💡 {tenseFlipChallenge.toTense.feelBn}</p>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-slate-900 text-white p-3.5 text-center text-base sm:text-xl font-black">
                                <span>{tenseFlipChallenge.sub}</span>{' '}
                                <span className="px-3 py-0.5 mx-1 rounded-lg bg-amber-400 text-slate-950">
                                    {tenseFlipPicked !== null && tenseFlipChallenge.opts[tenseFlipPicked]?.isCorrect
                                        ? tenseFlipChallenge.opts[tenseFlipPicked].conj.verbSlotEn
                                        : '_____'}
                                </span>{' '}
                                <span>{tenseFlipChallenge.verb.objectEn}.</span>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-2.5">
                                {tenseFlipChallenge.opts.map((opt, oi) => {
                                    const answered = tenseFlipPicked !== null;
                                    const isPicked = tenseFlipPicked === oi;
                                    return (
                                        <button
                                            key={oi}
                                            type="button"
                                            disabled={answered}
                                            onClick={() => {
                                                setTenseFlipPicked(oi);
                                                if (opt.isCorrect) {
                                                    rewardSuccess(12);
                                                    playAudio(opt.conj.fullEn);
                                                } else {
                                                    setSessionStreak(0);
                                                }
                                            }}
                                            className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                                                !answered
                                                    ? 'bg-[#FAF9F6] border-slate-200 hover:border-teal-400 text-slate-900'
                                                    : opt.isCorrect
                                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                                        : isPicked
                                                            ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                            : 'bg-slate-50 border-slate-200 text-slate-400'
                                            }`}
                                        >
                                            <p className="text-base font-black">{opt.conj.verbSlotEn}</p>
                                            {answered && <p className="text-[11px] font-bold mt-1">{opt.tenseName}: “{opt.conj.fullBn}”</p>}
                                        </button>
                                    );
                                })}
                            </div>

                            {tenseFlipPicked !== null && (
                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={goNextItem}
                                        className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer"
                                    >
                                        পরের Tense ফ্লিপ <ArrowRight size={15} />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* MODE 7: ELSA SPEAKING MARATHON */}
                    {mode === 'speaking' && currentSpeakEntry && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black">
                                    🎤 {currentSpeakEntry.level} · Unit {currentSpeakEntry.unitNumber} · সংলাপ {currentIndex + 1}/{activeListLength}
                                </span>
                                <span className="text-xs font-bold text-slate-500">{currentSpeakEntry.item.contextBn}</span>
                            </div>

                            {currentSpeakEntry.item.partnerLineEn && (
                                <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-3.5 flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-[10px] font-black uppercase text-slate-400 block mb-0.5">Partner বলছে:</span>
                                        <p className="text-sm font-bold text-slate-900">{currentSpeakEntry.item.partnerLineEn}</p>
                                        <p className="text-xs font-medium text-slate-600 mt-0.5">{currentSpeakEntry.item.partnerLineBn}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentSpeakEntry.item.partnerLineEn || '')}
                                        className="w-9 h-9 rounded-full bg-white border border-slate-200 text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
                                    >
                                        <Volume2 size={16} />
                                    </button>
                                </div>
                            )}

                            <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-white border-2 border-indigo-200 p-4 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-black uppercase text-indigo-700">আপনি মুখে বলুন:</span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentSpeakEntry.item.targetEn)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
                                    >
                                        <Volume2 size={12} /> মডেল শুনুন
                                    </button>
                                </div>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">{currentSpeakEntry.item.targetEn}</h3>
                                <p className="text-xs font-semibold text-slate-600">{currentSpeakEntry.item.targetBn}</p>
                                <p className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3 py-1.5">
                                    🎯 Tips: {currentSpeakEntry.item.tipBn}
                                </p>
                            </div>

                            <div className="flex justify-center py-2">
                                <button
                                    type="button"
                                    onClick={startMicCheck}
                                    disabled={isListening}
                                    className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-black text-sm text-white shadow-lg transition cursor-pointer active:scale-95 ${
                                        isListening
                                            ? 'bg-rose-600 animate-pulse'
                                            : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                                    }`}
                                >
                                    <Mic size={18} />
                                    {isListening ? 'শুনছি... এখনই বলুন' : '🎤 Mic চেপে বলুন'}
                                </button>
                            </div>

                            {micError && (
                                <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 text-center">
                                    {micError}
                                </p>
                            )}

                            {speakResult && (
                                <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-black text-slate-700">উচ্চারণ Score</span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-black ${
                                            speakResult.score >= 80
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : speakResult.score >= 50
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-rose-100 text-rose-800'
                                        }`}>
                                            {speakResult.score}% ম্যাচ {speakResult.score >= 70 ? '(+15 XP!)' : ''}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {speakResult.wordResults.map((wr, wi) => (
                                            <span
                                                key={wi}
                                                className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${
                                                    wr.matched
                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                                        : 'bg-rose-50 border-rose-200 text-rose-700'
                                                }`}
                                            >
                                                {wr.word}
                                            </span>
                                        ))}
                                    </div>
                                    {heardText && (
                                        <p className="text-[11px] text-slate-500">আপনি বলেছেন: <strong className="text-slate-800">“{heardText}”</strong></p>
                                    )}
                                    <p className="text-xs font-bold text-indigo-800">{speakResult.feedbackBn}</p>
                                </div>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={goNextItem}
                                    className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer"
                                >
                                    পরের সংলাপ <Sparkles size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
