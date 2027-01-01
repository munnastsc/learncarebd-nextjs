'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
    Volume2, Mic, CheckCircle2, Lock, BookOpen, Sparkles,
    MessageSquare, ArrowLeft, Play, Square, Lightbulb
} from 'lucide-react';
import {
    OXFORD_CONVERSATIONS,
    HEADWAY_BOOKS,
    getHeadwayBookId,
    type HeadwayBookId,
    type OxfordConversationItem,
} from '../lib/oxfordConversationsData';
import {
    type CefrLevel,
    type SpokenScoreResult,
    scoreSpokenMatch,
} from '../lib/spokenCurriculumHelpers';

interface OxfordConversationStudioProps {
    isTrial: boolean;
    onEarnXp: (amount: number) => void;
}

export default function OxfordConversationStudio({
    isTrial,
    onEarnXp,
}: OxfordConversationStudioProps) {
    const [levelFilter, setLevelFilter] = useState<CefrLevel | 'ALL'>('ALL');
    const [bookFilter, setBookFilter] = useState<HeadwayBookId | 'ALL'>('ALL');
    const [blindListenMode, setBlindListenMode] = useState(false);
    const [activeConv, setActiveConv] = useState<OxfordConversationItem | null>(null);
    const [showAllExplanations, setShowAllExplanations] = useState(true);
    const [openWhyIndex, setOpenWhyIndex] = useState<number | null>(0);
    const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);
    const [isPlayingFull, setIsPlayingFull] = useState(false);

    // Roleplay & Quiz state
    const [roleplayIdx, setRoleplayIdx] = useState(0);
    const [isListening, setIsListening] = useState(false);
    const [heardText, setHeardText] = useState('');
    const [speakResult, setSpeakResult] = useState<SpokenScoreResult | null>(null);
    const [micError, setMicError] = useState('');
    const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const playTokenRef = useRef(0);

    const stopAllPlayback = () => {
        playTokenRef.current++;
        setIsPlayingFull(false);
        setPlayingLineIdx(null);
        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    };

    useEffect(() => {
        return () => {
            stopAllPlayback();
            if (recognitionRef.current) {
                try { recognitionRef.current.stop(); } catch { /* ignore */ }
            }
        };
    }, []);

    const filteredConversations = useMemo(() => {
        return OXFORD_CONVERSATIONS.filter(c => {
            const levelMatch = levelFilter === 'ALL' || c.level === levelFilter;
            const bookMatch = bookFilter === 'ALL' || getHeadwayBookId(c) === bookFilter;
            return levelMatch && bookMatch;
        });
    }, [levelFilter, bookFilter]);

    const playSingleLine = (text: string, lineIdx: number, onFinished?: () => void) => {
        const clean = text.trim();
        if (!clean) {
            onFinished?.();
            return;
        }
        const token = ++playTokenRef.current;

        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }

        setPlayingLineIdx(lineIdx);

        const doneHandler = () => {
            if (playTokenRef.current !== token) return;
            setPlayingLineIdx(null);
            onFinished?.();
        };

        const speakFallback = () => {
            if (playTokenRef.current !== token) return;
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                const u = new SpeechSynthesisUtterance(clean);
                u.lang = 'en-GB';
                u.rate = 0.9;
                u.onend = doneHandler;
                u.onerror = doneHandler;
                window.speechSynthesis.speak(u);
            } else {
                doneHandler();
            }
        };

        const player = new Audio(`/api/audio/oxford?word=${encodeURIComponent(clean)}`);
        audioRef.current = player;
        player.onended = doneHandler;
        player.onerror = speakFallback;
        player.play().catch(speakFallback);
    };

    const handlePlayFullDialogue = (conv: OxfordConversationItem) => {
        if (isPlayingFull) {
            stopAllPlayback();
            return;
        }
        setIsPlayingFull(true);
        const playNext = (i: number) => {
            if (i >= conv.lines.length) {
                setIsPlayingFull(false);
                setPlayingLineIdx(null);
                return;
            }
            const tokenBefore = playTokenRef.current;
            playSingleLine(conv.lines[i].en, i, () => {
                // Only continue if user did not manually stop
                if (playTokenRef.current === tokenBefore + 1) {
                    setTimeout(() => playNext(i + 1), 350);
                }
            });
        };
        playNext(0);
    };

    const openConversation = (conv: OxfordConversationItem) => {
        if (isTrial && !conv.isFreePreview) return;
        stopAllPlayback();
        setActiveConv(conv);
        setRoleplayIdx(0);
        setQuizAnswers({});
        setSpeakResult(null);
        setHeardText('');
        setMicError('');
        setOpenWhyIndex(0);
    };

    const partnerBLines = useMemo(
        () => (activeConv ? activeConv.lines.filter(l => l.speaker === 'B') : []),
        [activeConv],
    );

    const activeRoleLine = partnerBLines[roleplayIdx] || partnerBLines[0];

    const startRoleplayMic = () => {
        if (!activeRoleLine) return;
        setMicError('');
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) {
            setMicError('ভয়েস Check-এর জন্য Chrome বা Edge Browser ব্যবহার করুন।');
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
                    const res = scoreSpokenMatch(transcript, activeRoleLine.en);
                    setSpeakResult(res);
                    setIsListening(false);
                    if (res.score >= 70) {
                        onEarnXp(15);
                    }
                };
                rec.onerror = () => {
                    setMicError('কথা স্পষ্ট শোনা যায়নি — আবার Mic চেপে বলুন।');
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

    if (activeConv) {
        return (
            <div className="mx-auto max-w-4xl px-4 pt-6 space-y-5">
                {/* Top Header */}
                <div className="bg-white rounded-3xl border border-red-200 border-l-4 border-l-red-600 p-4 sm:p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                stopAllPlayback();
                                setActiveConv(null);
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black cursor-pointer"
                        >
                            <ArrowLeft size={14} /> সব Oxford Dialogue
                        </button>
                        <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-black shadow-2xs">
                            {activeConv.level} · {activeConv.oxfordUnitRef}
                        </span>
                    </div>

                    <div className="border-l-4 border-red-600 pl-3">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-950">{activeConv.titleBn}</h2>
                        <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1">{activeConv.situationBn}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                            type="button"
                            onClick={() => handlePlayFullDialogue(activeConv)}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black text-white shadow-sm cursor-pointer transition ${
                                isPlayingFull ? 'bg-slate-900 hover:bg-slate-800' : 'bg-red-600 hover:bg-red-700'
                            }`}
                        >
                            {isPlayingFull ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                            {isPlayingFull ? 'থামান' : 'পুরো Dialogue Audio শুনুন'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowAllExplanations(v => !v)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                                showAllExplanations
                                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
                            }`}
                        >
                            <Lightbulb size={14} /> {showAllExplanations ? 'সব বাংলা ব্যাখ্যা খোলা' : 'ব্যাখ্যা টগল Mode'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setBlindListenMode(v => !v)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black border cursor-pointer transition ${
                                blindListenMode
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
                            }`}
                        >
                            👂 {blindListenMode ? 'টেক্সট লুকানো (শোনার পরীক্ষা)' : 'ব্লাইন্ড Listening Mode'}
                        </button>
                    </div>
                </div>

                {/* Line-by-Line Oxford Dialogue + Bangla Breakdown */}
                <div className="space-y-3">
                    {activeConv.lines.map((line, i) => {
                        const isPlayingThis = playingLineIdx === i;
                        const whyOpen = showAllExplanations || openWhyIndex === i;
                        const isA = line.speaker === 'A';
                        return (
                            <div
                                key={i}
                                className={`rounded-3xl border p-4 sm:p-5 transition ${
                                    isPlayingThis
                                        ? 'bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-200'
                                        : isA
                                            ? 'bg-white border-slate-200'
                                            : 'bg-[#FAF9F6] border-emerald-200/80'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1 min-w-0">
                                        <span className={`inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                                            isA ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                                        }`}>
                                            {line.speaker} · {line.name}
                                        </span>
                                        {blindListenMode ? (
                                            <p className="text-sm font-bold text-indigo-700 italic py-1">
                                                🔊 আগে Audio শুনুন ও বোঝার চেষ্টা করুন — তারপর উপরের Button চেপে টেক্সট মেলান!
                                            </p>
                                        ) : (
                                            <>
                                                <p className="text-base sm:text-lg font-black text-slate-900 leading-snug">{line.en}</p>
                                                <p className="text-xs sm:text-sm font-bold text-emerald-800">{line.bn}</p>
                                            </>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsPlayingFull(false);
                                            playSingleLine(line.en, i);
                                        }}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition ${
                                            isPlayingThis ? 'bg-indigo-700 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                        }`}
                                        title="এই লাইনটি শুনুন"
                                    >
                                        <Volume2 size={17} />
                                    </button>
                                </div>

                                {/* Deep Bangla Explanation ("কেন এভাবে বলল?") */}
                                {whyOpen ? (
                                    <div className="mt-3 rounded-2xl bg-amber-50/90 border border-amber-200/90 px-3.5 py-2.5 flex items-start gap-2">
                                        <Lightbulb size={15} className="text-amber-700 shrink-0 mt-0.5" />
                                        <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                                            <strong>কেন এভাবে বলল:</strong> {line.whyThisPhraseBn}
                                        </p>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setOpenWhyIndex(i)}
                                        className="mt-2 text-[11px] font-black text-indigo-700 hover:underline cursor-pointer"
                                    >
                                        💡 বাংলা ব্যাখ্যা দেখুন
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Key Takeaways Summary Box */}
                <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 space-y-3">
                    <h3 className="text-base font-black text-amber-300 flex items-center gap-2">
                        <BookOpen size={17} /> এই Oxford Dialogue থেকে ৩টি মূল শিক্ষা
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-200 font-medium">
                        {activeConv.keyTakeawaysBn.map((tk, ti) => (
                            <li key={ti} className="flex items-start gap-2">
                                <span className="text-emerald-400 font-black">✓</span>
                                <span>{tk}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Interactive Roleplay Mic Check on Partner B lines */}
                {activeRoleLine && (
                    <div className="bg-white rounded-3xl border border-indigo-200 p-5 sm:p-6 shadow-sm space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-3 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black">
                                🎤 Partner {activeRoleLine.name} হয়ে মুখে বলুন ({roleplayIdx + 1}/{partnerBLines.length})
                            </span>
                            <div className="flex gap-1.5">
                                {partnerBLines.map((_, bi) => (
                                    <button
                                        key={bi}
                                        type="button"
                                        onClick={() => {
                                            setRoleplayIdx(bi);
                                            setSpeakResult(null);
                                            setHeardText('');
                                        }}
                                        className={`w-7 h-7 rounded-full text-xs font-black cursor-pointer ${
                                            roleplayIdx === bi ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        {bi + 1}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-base sm:text-lg font-black text-slate-900">{activeRoleLine.en}</p>
                                <p className="text-xs font-semibold text-slate-600 mt-0.5">{activeRoleLine.bn}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => playSingleLine(activeRoleLine.en, 99)}
                                className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black shrink-0 cursor-pointer"
                            >
                                🔊 শুনুন
                            </button>
                        </div>

                        <div className="flex flex-col items-center gap-3">
                            <button
                                type="button"
                                onClick={startRoleplayMic}
                                disabled={isListening}
                                className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-black text-white shadow-md cursor-pointer ${
                                    isListening ? 'bg-rose-600 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-700'
                                }`}
                            >
                                <Mic size={16} />
                                {isListening ? 'শুনছি... এখনই বলুন' : '🎤 Roleplay Mic Test করুন'}
                            </button>
                            {micError && <p className="text-xs font-bold text-rose-700">{micError}</p>}
                        </div>

                        {speakResult && (
                            <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-slate-700">Roleplay ম্যাচ Score</span>
                                    <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                                        {speakResult.score}%
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {speakResult.wordResults.map((wr, wi) => (
                                        <span
                                            key={wi}
                                            className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${
                                                wr.matched ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'
                                            }`}
                                        >
                                            {wr.word}
                                        </span>
                                    ))}
                                </div>
                                {heardText && <p className="text-[11px] text-slate-500">আপনি বলেছেন: “{heardText}”</p>}
                                <p className="text-xs font-bold text-indigo-800">{speakResult.feedbackBn}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Comprehension & Usage Check */}
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                    <h3 className="text-base font-black text-slate-900">📝 বোঝা যাচাই Quiz (Oxford Usage Check)</h3>
                    {activeConv.quizzes.map((q, qi) => {
                        const picked = quizAnswers[qi];
                        const answered = picked !== undefined;
                        return (
                            <div key={qi} className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-2.5">
                                <p className="text-sm font-black text-slate-900">{qi + 1}. {q.promptBn}</p>
                                <div className="grid sm:grid-cols-2 gap-2">
                                    {q.options.map((opt, oi) => {
                                        const isRight = oi === q.correctIndex;
                                        const isPicked = picked === oi;
                                        return (
                                            <button
                                                key={oi}
                                                type="button"
                                                disabled={answered}
                                                onClick={() => {
                                                    setQuizAnswers(prev => ({ ...prev, [qi]: oi }));
                                                    if (isRight) onEarnXp(10);
                                                }}
                                                className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-bold transition cursor-pointer ${
                                                    !answered
                                                        ? 'bg-white border-slate-200 hover:border-indigo-400'
                                                        : isRight
                                                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                                            : isPicked
                                                                ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                                : 'bg-white border-slate-200 text-slate-400'
                                                }`}
                                            >
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                                {answered && (
                                    <p className="text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-xl p-2.5">
                                        💡 {q.explanationBn}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl px-4 pt-6 space-y-5">
            {/* Oxford Header Banner */}
            <div className="bg-gradient-to-br from-slate-950 via-red-950/90 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-red-900/50 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 border border-red-400/50 px-3 py-0.5 text-[11px] font-black text-white">
                        🎓 OXFORD CONVERSATIONS · বাংলা ব্যাখ্যাসহ
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black mt-2 border-l-4 border-red-500 pl-3">
                        Oxford বাস্তব সংলাপ ও <span className="text-red-400">লাইন-বাই-লাইন বাংলা বিশ্লেষণ</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 mt-1.5 max-w-2xl">
                        প্রতিটি সংলাপের সাথে ব্রিটিশ Audio, বাংলা অর্থ, <strong>“কেন এভাবে বলল?”</strong> নোট, Roleplay Mic Practice এবং ব্যবহার Quiz রয়েছে।
                    </p>
                </div>
                <Link
                    href="/dashboard/spoken-english/headway"
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 border border-red-400/50 text-white text-xs font-black shrink-0 shadow-sm"
                >
                    🎧 Headway 4B Audio Lab ↗
                </Link>
            </div>

            {/* Oxford 6-Book Student Series Filter Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
                <button
                    type="button"
                    onClick={() => { setBookFilter('ALL'); setLevelFilter('ALL'); }}
                    className={`rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                        bookFilter === 'ALL'
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300'
                    }`}
                >
                    <p className="text-xs font-black">📚 সব ৬টি বই</p>
                    <p className={`text-[10px] mt-0.5 ${bookFilter === 'ALL' ? 'text-slate-300' : 'text-slate-500'}`}>
                        {OXFORD_CONVERSATIONS.length} Dialogue
                    </p>
                </button>
                {HEADWAY_BOOKS.map((bk) => {
                    const active = bookFilter === bk.id;
                    return (
                        <button
                            key={bk.id}
                            type="button"
                            onClick={() => { setBookFilter(bk.id); setLevelFilter('ALL'); }}
                            className={`rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                                active
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                    : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
                            }`}
                        >
                            <p className="text-xs font-black truncate">{bk.badgeBn}</p>
                            <p className={`text-[10px] mt-0.5 truncate ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                                {bk.name}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* CEFR Filter Pills */}
            <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-2 pb-1">
                {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => (
                    <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevelFilter(lvl)}
                        className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-black border cursor-pointer transition ${
                            levelFilter === lvl
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        {lvl === 'ALL' ? `সব (${OXFORD_CONVERSATIONS.length})` : lvl}
                    </button>
                ))}
            </div>

            {/* Cards Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredConversations.map((conv) => {
                    const unlocked = !isTrial || conv.isFreePreview;
                    return (
                        <div
                            key={conv.id}
                            className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                                unlocked
                                    ? 'bg-white border-slate-200 hover:border-indigo-300 shadow-2xs'
                                    : 'bg-slate-50 border-slate-200/80'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black">
                                        {conv.level} · Dialogue #{conv.number}
                                    </span>
                                    {unlocked ? (
                                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                            {conv.isFreePreview ? 'ফ্রি Preview' : 'Unlocked'}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                            <Lock size={10} /> Pro
                                        </span>
                                    )}
                                </div>
                                <p className="text-[10px] font-bold text-slate-400">{conv.oxfordUnitRef}</p>
                                <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5 leading-snug">
                                    {conv.titleBn}
                                </h3>
                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{conv.situationBn}</p>
                            </div>

                            {unlocked ? (
                                <button
                                    type="button"
                                    onClick={() => openConversation(conv)}
                                    className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                                >
                                    <MessageSquare size={14} /> শুনুন ও বাংলা ব্যাখ্যা পড়ুন ({conv.lines.length} লাইন)
                                </button>
                            ) : (
                                <Link
                                    href="/dashboard/payment?plan=spoken"
                                    className="w-full py-2.5 px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black inline-flex items-center justify-center gap-1.5 transition"
                                >
                                    <Lock size={13} /> Subscription-এ সব Unlock করুন
                                </Link>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
