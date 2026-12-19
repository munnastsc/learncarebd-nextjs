'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
    X, Volume2, Mic, CheckCircle2, RotateCcw, ArrowRight,
    Sparkles, AlertTriangle, Trophy, ArrowUpRight, Lightbulb, Keyboard, Eye
} from 'lucide-react';
import {
    type SpokenCurriculumUnit,
    type SpokenScoreResult,
    buildScrambledTiles,
    checkTileSentence,
    checkTypedSentence,
    scoreSpokenMatch,
} from '../lib/spokenCurriculumHelpers';

interface SpokenUnitPlayerProps {
    unit: SpokenCurriculumUnit;
    alreadyCompleted: boolean;
    onComplete: (unitId: string, xpEarned: number) => void;
    onClose: () => void;
}

type LessonStep = 'vocab' | 'concept' | 'tiles' | 'typing' | 'quiz' | 'speaking' | 'done';

const STEP_ORDER: LessonStep[] = ['vocab', 'concept', 'tiles', 'typing', 'quiz', 'speaking'];

const STEP_LABELS: Record<Exclude<LessonStep, 'done'>, string> = {
    vocab: '১. শব্দ ও POS',
    concept: '২. গঠন ও সূত্র',
    tiles: '৩. বাক্য সাজানো',
    typing: '৪. টাইপিং প্র্যাকটিস',
    quiz: '৫. অনুবাদ ও ভুল-ধরা',
    speaking: '৬. স্পিকিং চেক',
};

const POS_BADGE_COLORS: Record<string, string> = {
    noun: 'bg-blue-50 text-blue-700 border-blue-200',
    pronoun: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    verb: 'bg-rose-50 text-rose-700 border-rose-200',
    adjective: 'bg-amber-50 text-amber-800 border-amber-200',
    adverb: 'bg-teal-50 text-teal-700 border-teal-200',
    preposition: 'bg-purple-50 text-purple-700 border-purple-200',
    conjunction: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    phrase: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function SpokenUnitPlayer({
    unit,
    alreadyCompleted,
    onComplete,
    onClose,
}: SpokenUnitPlayerProps) {
    const [step, setStep] = useState<LessonStep>('vocab');

    // Vocab Flashcard flip mode toggle
    const [vocabRecallMode, setVocabRecallMode] = useState(false);
    const [revealedVocab, setRevealedVocab] = useState<Record<string, boolean>>({});

    // Tile builder state
    const [tileIdx, setTileIdx] = useState(0);
    const [selectedTokenIndices, setSelectedTokenIndices] = useState<number[]>([]);
    const [tileStatus, setTileStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
    const [showTileHint, setShowTileHint] = useState(false);

    // Direct Typing Recall state (uses tileBuilders items)
    const typingDrills = useMemo(() => unit.tileBuilders.slice(0, 3), [unit.tileBuilders]);
    const [typeIdx, setTypeIdx] = useState(0);
    const [typedValue, setTypedValue] = useState('');
    const [typeStatus, setTypeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
    const [showTypedAnswer, setShowTypedAnswer] = useState(false);

    // Translation & Error Detox quiz state
    const [quizIdx, setQuizIdx] = useState(0);
    const [quizPicked, setQuizPicked] = useState<number | null>(null);
    const [quizCorrectCount, setQuizCorrectCount] = useState(0);

    // ELSA speaking check state
    const [speakIdx, setSpeakIdx] = useState(0);
    const [isListening, setIsListening] = useState(false);
    const [heardText, setHeardText] = useState('');
    const [speakResult, setSpeakResult] = useState<SpokenScoreResult | null>(null);
    const [micError, setMicError] = useState('');

    // Audio playback
    const [playingText, setPlayingText] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const playTokenRef = useRef(0);

    useEffect(() => {
        return () => {
            playTokenRef.current++;
            if (audioRef.current) {
                audioRef.current.pause();
            }
            if (recognitionRef.current) {
                try { recognitionRef.current.stop(); } catch { /* ignore */ }
            }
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

    const currentTile = unit.tileBuilders[tileIdx];
    const scrambledTokens = useMemo(() => {
        if (!currentTile) return [];
        return buildScrambledTiles(currentTile.targetEn, currentTile.distractors || []);
    }, [currentTile]);

    const currentTypeDrill = typingDrills[typeIdx];
    const currentQuiz = unit.translations[quizIdx];
    const currentSpeak = unit.speakingDrills[speakIdx];

    const stepNumber = step === 'done' ? STEP_ORDER.length : STEP_ORDER.indexOf(step) + 1;
    const progressPct = step === 'done' ? 100 : Math.round(((stepNumber - 0.4) / STEP_ORDER.length) * 100);

    const handleCheckTiles = () => {
        if (!currentTile) return;
        const pickedWords = selectedTokenIndices.map(idx => scrambledTokens[idx]);
        if (checkTileSentence(pickedWords, currentTile.targetEn)) {
            setTileStatus('correct');
            playAudio(currentTile.targetEn);
        } else {
            setTileStatus('wrong');
        }
    };

    const handleNextTile = () => {
        setSelectedTokenIndices([]);
        setTileStatus('idle');
        setShowTileHint(false);
        if (tileIdx + 1 < unit.tileBuilders.length) {
            setTileIdx(i => i + 1);
        } else {
            setStep(typingDrills.length > 0 ? 'typing' : 'quiz');
        }
    };

    const handleCheckTyped = () => {
        if (!currentTypeDrill) return;
        if (checkTypedSentence(typedValue, currentTypeDrill.targetEn)) {
            setTypeStatus('correct');
            playAudio(currentTypeDrill.targetEn);
        } else {
            setTypeStatus('wrong');
        }
    };

    const handleNextTyped = () => {
        setTypedValue('');
        setTypeStatus('idle');
        setShowTypedAnswer(false);
        if (typeIdx + 1 < typingDrills.length) {
            setTypeIdx(i => i + 1);
        } else {
            setStep('quiz');
        }
    };

    const handleNextQuiz = () => {
        setQuizPicked(null);
        if (quizIdx + 1 < unit.translations.length) {
            setQuizIdx(i => i + 1);
        } else {
            setStep('speaking');
        }
    };

    const startSpeechCheck = () => {
        if (!currentSpeak) return;
        setMicError('');
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) {
            setMicError('স্পিচ রিকগনিশনের জন্য Chrome বা Edge ব্রাউজার ব্যবহার করুন। চাইলে “সম্পন্ন করুন” দিয়ে এগোতে পারেন।');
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
                    setSpeakResult(scoreSpokenMatch(transcript, currentSpeak.targetEn));
                    setIsListening(false);
                };
                rec.onerror = (e: any) => {
                    setMicError(
                        e.error === 'not-allowed'
                            ? 'মাইক্রোফোনের অনুমতি দিন, অথবা নিচের বাটন দিয়ে এগিয়ে যান।'
                            : 'স্পষ্টভাবে কথা শোনা যায়নি — আবার মাইক চেপে বলুন।'
                    );
                    setIsListening(false);
                };
                rec.onend = () => setIsListening(false);
                recognitionRef.current = rec;
                rec.start();
            })
            .catch(() => {
                setIsListening(false);
                setMicError('মাইক্রোফোন চালু করা যায়নি। চাইলে নিচের বাটনে ক্লিক করে লেসন সম্পন্ন করতে পারেন।');
            });
    };

    const finishUnitOrNextSpeak = () => {
        setSpeakResult(null);
        setHeardText('');
        setMicError('');
        if (speakIdx + 1 < unit.speakingDrills.length) {
            setSpeakIdx(i => i + 1);
        } else {
            onComplete(unit.id, alreadyCompleted ? 25 : 75);
            setStep('done');
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] pb-24">
            {/* Sticky Lesson Session Bar */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3">
                <div className="max-w-3xl mx-auto space-y-2">
                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer active:scale-95 transition"
                        >
                            <X size={14} /> বের হন
                        </button>

                        <div className="text-center min-w-0">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 block">
                                {unit.level} · Unit {unit.unitNumber} · {unit.trackBadge}
                            </span>
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                {step === 'done' ? '🎉 ইউনিট সম্পন্ন!' : STEP_LABELS[step]}
                            </p>
                        </div>

                        <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-black shrink-0">
                            +{alreadyCompleted ? 25 : 75} XP
                        </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 rounded-full transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 pt-5">
                {/* STEP 1: WORDS, POS & SELF-TEST FLASHCARDS */}
                {step === 'vocab' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-black text-indigo-700 mb-1.5">
                                    ধাপ ১ / ৬ · শব্দ ভান্ডার ({unit.vocab.length} শব্দ) ও POS
                                </span>
                                <h2 className="text-lg sm:text-xl font-black text-slate-900">{unit.titleBn}</h2>
                                <p className="text-xs text-slate-600 mt-1">{unit.subtitleBn}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setVocabRecallMode(m => !m);
                                    setRevealedVocab({});
                                }}
                                className={`px-3.5 py-2 rounded-xl text-xs font-black border transition cursor-pointer ${
                                    vocabRecallMode
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:bg-indigo-50'
                                }`}
                            >
                                {vocabRecallMode ? '👁️ সব অর্থ দেখুন' : '🧠 নিজেকে যাচাই করুন (Hide Bangla)'}
                            </button>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            {unit.vocab.map((v) => {
                                const hiddenBn = vocabRecallMode && !revealedVocab[v.word];
                                return (
                                    <div key={v.word} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between gap-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-lg font-black text-slate-900">{v.word}</h3>
                                                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${POS_BADGE_COLORS[v.pos] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                                                        {v.pos}
                                                    </span>
                                                </div>
                                                <p className="text-xs font-semibold text-indigo-700 mt-0.5">{v.ipa}</p>
                                                {hiddenBn ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRevealedVocab(p => ({ ...p, [v.word]: true }))}
                                                        className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold cursor-pointer"
                                                    >
                                                        <Eye size={12} /> বাংলা অর্থ দেখুন
                                                    </button>
                                                ) : (
                                                    <p className="text-base font-extrabold text-emerald-700 mt-1">{v.bn}</p>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => playAudio(v.word)}
                                                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition ${
                                                    playingText === v.word
                                                        ? 'bg-indigo-700 text-white ring-4 ring-indigo-200'
                                                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                }`}
                                                title="উচ্চারণ শুনুন"
                                            >
                                                <Volume2 size={18} />
                                            </button>
                                        </div>

                                        <div className="rounded-xl bg-[#FAF9F6] border border-slate-200/80 p-2.5 flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900">{v.exampleEn}</p>
                                                {!hiddenBn && (
                                                    <p className="text-[11px] font-medium text-slate-600 mt-0.5">{v.exampleBn}</p>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => playAudio(v.exampleEn)}
                                                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-indigo-700 flex items-center justify-center shrink-0 hover:bg-indigo-50 cursor-pointer active:scale-90"
                                                title="বাক্য শুনুন"
                                            >
                                                <Volume2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={() => setStep('concept')}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-black text-sm shadow-md hover:from-indigo-700 hover:to-violet-700 active:scale-95 transition cursor-pointer"
                            >
                                পরবর্তী ধাপ: গঠন ও সূত্র <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 2: CONCEPT & WORD ORDER */}
                {step === 'concept' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-black text-teal-800">
                                ধাপ ২ / ৬ · সহজ গঠন ও বাংলা-ইংরেজি নিয়ম
                            </span>
                            <h2 className="text-xl font-black text-slate-900">{unit.grammarGuide.titleBn}</h2>

                            <div className="rounded-2xl bg-slate-900 text-white p-4 font-bold text-xs sm:text-sm tracking-wide leading-relaxed">
                                <span className="text-[10px] uppercase tracking-widest text-teal-300 block mb-1">গোল্ডেন ফর্মুলা</span>
                                {unit.grammarGuide.formula}
                            </div>

                            <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                {unit.grammarGuide.bnExplanation}
                            </p>

                            <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200 p-4">
                                <span className="text-[11px] font-black text-indigo-800 block mb-1">🔄 বাংলা ↔ ইংরেজি রূপান্তর</span>
                                <p className="text-xs sm:text-sm font-extrabold text-slate-900">{unit.grammarGuide.bnVsEnOrder}</p>
                            </div>

                            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5">
                                <AlertTriangle className="text-rose-600 shrink-0 mt-0.5" size={18} />
                                <div>
                                    <span className="text-[11px] font-black text-rose-800 block">বাঙালির কমন ভুল সতর্কতা</span>
                                    <p className="text-xs sm:text-sm font-semibold text-rose-900 mt-0.5">{unit.grammarGuide.commonMistakeBn}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => setStep('vocab')}
                                className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-extrabold cursor-pointer"
                            >
                                ← শব্দে ফিরুন
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep('tiles')}
                                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-sm shadow-md active:scale-95 transition cursor-pointer"
                            >
                                বাক্য সাজানো শুরু করুন ({unit.tileBuilders.length}টি) <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3: DUOLINGO WORD-TILE SENTENCE BUILDER */}
                {step === 'tiles' && currentTile && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-black text-emerald-800">
                                    ধাপ ৩ / ৬ · বাক্য সাজানো ({tileIdx + 1}/{unit.tileBuilders.length})
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowTileHint(h => !h)}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                                >
                                    <Lightbulb size={13} /> {showTileHint ? 'হিন্ট লুকান' : 'হিন্ট দেখুন'}
                                </button>
                            </div>

                            <div>
                                <p className="text-xs font-bold text-slate-500 mb-1">নিচের বাংলা বাক্যটি ইংরেজিতে সাজান:</p>
                                <h2 className="text-lg sm:text-xl font-black text-slate-900">“{currentTile.promptBn}”</h2>
                                {showTileHint && (
                                    <p className="mt-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                                        💡 {currentTile.hintBn}
                                    </p>
                                )}
                            </div>

                            {/* Answer Drop Tray */}
                            <div className="min-h-[68px] rounded-2xl border-2 border-dashed border-slate-300 bg-[#FAF9F6] p-3 flex flex-wrap gap-2 items-center">
                                {selectedTokenIndices.length === 0 ? (
                                    <span className="text-xs font-semibold text-slate-400">নিচের শব্দগুলোতে ট্যাপ করে এখানে বাক্য সাজান...</span>
                                ) : (
                                    selectedTokenIndices.map((tokenIdx, pos) => (
                                        <button
                                            key={`${tokenIdx}-${pos}`}
                                            type="button"
                                            disabled={tileStatus === 'correct'}
                                            onClick={() => {
                                                setTileStatus('idle');
                                                setSelectedTokenIndices(prev => prev.filter((_, i) => i !== pos));
                                            }}
                                            className="px-3.5 py-2 rounded-xl bg-white border border-indigo-300 border-b-2 text-sm font-extrabold text-slate-900 shadow-2xs cursor-pointer active:scale-95"
                                        >
                                            {scrambledTokens[tokenIdx]}
                                        </button>
                                    ))
                                )}
                            </div>

                            {/* Word Bank */}
                            <div className="flex flex-wrap gap-2 justify-center py-2">
                                {scrambledTokens.map((tok, idx) => {
                                    const used = selectedTokenIndices.includes(idx);
                                    return (
                                        <button
                                            key={`${tok}-${idx}`}
                                            type="button"
                                            disabled={used || tileStatus === 'correct'}
                                            onClick={() => {
                                                setTileStatus('idle');
                                                setSelectedTokenIndices(prev => [...prev, idx]);
                                            }}
                                            className={`px-3.5 py-2 rounded-xl text-sm font-extrabold border transition ${
                                                used
                                                    ? 'bg-slate-100 border-slate-200 text-transparent select-none cursor-default'
                                                    : 'bg-white border-slate-200 border-b-2 text-slate-900 hover:border-indigo-400 shadow-2xs cursor-pointer active:scale-95'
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
                                        🎉 একদম সঠিক! “{currentTile.targetEn}”
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentTile.targetEn)}
                                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                        🔊 শুনুন
                                    </button>
                                </div>
                            )}

                            {tileStatus === 'wrong' && (
                                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-rose-800">
                                        ❌ শব্দক্রম বা বাড়তি শব্দ চেক করুন! আবার সাজিয়ে দেখুন।
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => { setSelectedTokenIndices([]); setTileStatus('idle'); }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                                    >
                                        <RotateCcw size={12} /> রিসেট
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => { setSelectedTokenIndices([]); setTileStatus('idle'); }}
                                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                                >
                                    🔄 মুছে ফেলুন
                                </button>
                                {tileStatus === 'correct' ? (
                                    <button
                                        type="button"
                                        onClick={handleNextTile}
                                        className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        {tileIdx + 1 < unit.tileBuilders.length ? 'পরের বাক্য →' : 'পরবর্তী ধাপ: টাইপিং →'}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={selectedTokenIndices.length === 0}
                                        onClick={handleCheckTiles}
                                        className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        ✓ যাচাই করুন
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 4: DIRECT BANGLA -> ENGLISH TYPING RECALL */}
                {step === 'typing' && currentTypeDrill && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[10px] font-black text-sky-800">
                                    <Keyboard size={11} /> ধাপ ৪ / ৬ · নিজে টাইপ করে অনুবাদ ({typeIdx + 1}/{typingDrills.length})
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowTypedAnswer(s => !s)}
                                    className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                                >
                                    {showTypedAnswer ? 'উত্তর লুকান' : '💡 সঠিক উত্তর দেখুন'}
                                </button>
                            </div>

                            <div>
                                <p className="text-xs font-bold text-slate-500 mb-1">বাংলা দেখে নিজে ইংরেজি বাক্যটি টাইপ করুন:</p>
                                <h2 className="text-lg sm:text-xl font-black text-slate-900">“{currentTypeDrill.promptBn}”</h2>
                                <p className="text-[11px] font-semibold text-slate-500 mt-1">টিপস: {currentTypeDrill.hintBn}</p>
                            </div>

                            {showTypedAnswer && (
                                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-3 flex items-center justify-between gap-2">
                                    <span className="text-xs sm:text-sm font-black text-indigo-900">{currentTypeDrill.targetEn}</span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentTypeDrill.targetEn)}
                                        className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                        🔊 শুনুন
                                    </button>
                                </div>
                            )}

                            <textarea
                                rows={2}
                                value={typedValue}
                                disabled={typeStatus === 'correct'}
                                onChange={(e) => {
                                    setTypeStatus('idle');
                                    setTypedValue(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        if (typeStatus !== 'correct' && typedValue.trim()) {
                                            handleCheckTyped();
                                        }
                                    }
                                }}
                                placeholder="এখানে ইংরেজি বাক্যটি লিখুন..."
                                className="w-full rounded-2xl border-2 border-slate-200 focus:border-indigo-500 bg-[#FAF9F6] p-3.5 text-sm sm:text-base font-bold text-slate-900 outline-none resize-none"
                            />

                            {typeStatus === 'correct' && (
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between gap-2">
                                    <span className="text-xs sm:text-sm font-extrabold text-emerald-800">
                                        🎉 চমৎকার! নির্ভুল ইংরেজি লিখেছেন!
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentTypeDrill.targetEn)}
                                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                        🔊 শুনুন
                                    </button>
                                </div>
                            )}

                            {typeStatus === 'wrong' && (
                                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-1">
                                    <p className="text-xs font-extrabold text-rose-800">
                                        ❌ বানান বা শব্দ একটু ভিন্ন হয়েছে — আরেকবার চেষ্টা করুন অথবা “সঠিক উত্তর দেখুন” চাপুন।
                                    </p>
                                </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={handleNextTyped}
                                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                                >
                                    এগিয়ে যান →
                                </button>
                                {typeStatus === 'correct' ? (
                                    <button
                                        type="button"
                                        onClick={handleNextTyped}
                                        className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        {typeIdx + 1 < typingDrills.length ? 'পরের টাইপিং →' : 'পরবর্তী ধাপ: কুইজ →'}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={!typedValue.trim()}
                                        onClick={handleCheckTyped}
                                        className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        ✓ উত্তর যাচাই করুন
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 5: TRANSLATION, FILL-GAP & ERROR DETOX QUIZ */}
                {step === 'quiz' && currentQuiz && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[10px] font-black text-violet-800">
                                    ধাপ ৫ / ৬ · অনুবাদ ও ভুল-সংশোধন ({quizIdx + 1}/{unit.translations.length})
                                </span>
                                <span className="text-xs font-extrabold text-slate-500">
                                    {currentQuiz.direction === 'bn-to-en'
                                        ? '🇧🇩 বাংলা → ইংরেজি'
                                        : currentQuiz.direction === 'en-to-bn'
                                            ? '🇬🇧 ইংরেজি → বাংলা'
                                            : currentQuiz.direction === 'fix-mistake'
                                                ? '🛠️ ভুল সংশোধন'
                                                : '✍️ শূন্যস্থান'}
                                </span>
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
                                                if (isRight) setQuizCorrectCount(c => c + 1);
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
                                        quizPicked === currentQuiz.correctIndex
                                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                            : 'bg-amber-50 border-amber-200 text-amber-900'
                                    }`}>
                                        💡 {currentQuiz.explanationBn}
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={handleNextQuiz}
                                            className="px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer active:scale-95"
                                        >
                                            {quizIdx + 1 < unit.translations.length ? 'পরবর্তী প্রশ্ন →' : 'শেষ ধাপ: স্পিকিং চেক →'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* STEP 6: ELSA-STYLE SPEAK & PRONOUNCE */}
                {step === 'speaking' && currentSpeak && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[10px] font-black text-rose-700">
                                    ধাপ ৬ / ৬ · ELSA স্পিকিং টেস্ট ({speakIdx + 1}/{unit.speakingDrills.length})
                                </span>
                                <span className="text-xs font-bold text-slate-500">{currentSpeak.contextBn}</span>
                            </div>

                            {currentSpeak.partnerLineEn && (
                                <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-3.5 flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-[10px] font-black uppercase text-slate-400 block mb-0.5">পার্টনার বলছে:</span>
                                        <p className="text-sm font-bold text-slate-900">{currentSpeak.partnerLineEn}</p>
                                        <p className="text-xs font-medium text-slate-600 mt-0.5">{currentSpeak.partnerLineBn}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentSpeak.partnerLineEn || '')}
                                        className="w-9 h-9 rounded-full bg-white border border-slate-200 text-indigo-700 flex items-center justify-center shrink-0 cursor-pointer"
                                    >
                                        <Volume2 size={16} />
                                    </button>
                                </div>
                            )}

                            <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-white border-2 border-indigo-200 p-4 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-black uppercase text-indigo-700">এবার আপনার পালা (মুখে বলুন):</span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentSpeak.targetEn)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold cursor-pointer active:scale-95"
                                    >
                                        <Volume2 size={12} /> মডেল শুনুন
                                    </button>
                                </div>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">{currentSpeak.targetEn}</h3>
                                <p className="text-xs font-semibold text-slate-600">{currentSpeak.targetBn}</p>
                                <p className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3 py-1.5">
                                    🎯 টিপস: {currentSpeak.tipBn}
                                </p>
                            </div>

                            <div className="flex flex-col items-center gap-3 py-2">
                                <button
                                    type="button"
                                    onClick={startSpeechCheck}
                                    disabled={isListening}
                                    className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-black text-sm text-white shadow-lg transition cursor-pointer active:scale-95 ${
                                        isListening
                                            ? 'bg-rose-600 animate-pulse'
                                            : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                                    }`}
                                >
                                    <Mic size={18} />
                                    {isListening ? 'শুনছি... এখনই বলুন' : '🎤 মাইক চেপে বলুন'}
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
                                        <span className="text-xs font-black text-slate-700">উচ্চারণ স্কোর</span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-black ${
                                            speakResult.score >= 80
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : speakResult.score >= 50
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : 'bg-rose-100 text-rose-800'
                                        }`}>
                                            {speakResult.score}% ম্যাচ
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {speakResult.wordResults.map((wr, idx) => (
                                            <span
                                                key={idx}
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

                            <div className="flex justify-end pt-1">
                                <button
                                    type="button"
                                    onClick={finishUnitOrNextSpeak}
                                    className="px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer active:scale-95"
                                >
                                    {speakIdx + 1 < unit.speakingDrills.length
                                        ? 'পরের সংলাপ →'
                                        : speakResult ? '🎉 ইউনিট সম্পন্ন করুন' : 'সম্পন্ন করুন →'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* COMPLETION CELEBRATION */}
                {step === 'done' && (
                    <div className="bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 text-center shadow-lg space-y-5">
                        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                            <Trophy size={32} />
                        </div>
                        <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-xs font-black mb-2">
                                <Sparkles size={12} /> +{alreadyCompleted ? 25 : 75} XP অর্জিত!
                            </span>
                            <h2 className="text-2xl font-black text-slate-900">চমৎকার! {unit.titleBn} সম্পন্ন হয়েছে</h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                কুইজ স্কোর: {quizCorrectCount}/{unit.translations.length} · ৬ ধাপের সম্পূর্ণ অনুশীলন সম্পন্ন!
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 pt-2">
                            <Link
                                href={unit.deepLabHref}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-md transition"
                            >
                                {unit.deepLabLabel} <ArrowUpRight size={16} />
                            </Link>
                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-slate-200 bg-[#FAF9F6] hover:bg-slate-100 text-slate-900 font-black text-xs sm:text-sm cursor-pointer transition"
                            >
                                <CheckCircle2 size={16} className="text-emerald-600" /> A1–C1 কোর্স পাথে ফিরুন
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
