'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
    Volume2, Mic, CheckCircle2, Lock, Search, ArrowRight,
    Sparkles, Play, Square, RotateCcw
} from 'lucide-react';
import {
    FLUENCY_500_SENTENCES,
    PRACTICAL_250_SCRIPTS,
    type FluencySentenceItem,
} from '../lib/fluency500SentencesData';
import {
    type SpokenScoreResult,
    scoreSpokenMatch,
} from '../lib/spokenCurriculumHelpers';

interface Fluency500StudioProps {
    isTrial: boolean;
    onEarnXp: (amount: number) => void;
}

type PackKind = 'short500' | 'scripts250';
type PracticeView = 'list' | 'sprint' | 'quiz';

export default function Fluency500Studio({ isTrial, onEarnXp }: Fluency500StudioProps) {
    const [packKind, setPackKind] = useState<PackKind>('short500');
    const [partFilter, setPartFilter] = useState<number>(1);
    const [viewMode, setViewMode] = useState<PracticeView>('list');
    const [searchQuery, setSearchQuery] = useState('');
    const [practicedIds, setPracticedIds] = useState<number[]>([]);

    // Sprint & Quiz state
    const [sprintIdx, setSprintIdx] = useState(0);
    const [showEnInSprint, setShowEnInSprint] = useState(true);
    const [isListening, setIsListening] = useState(false);
    const [heardText, setHeardText] = useState('');
    const [speakResult, setSpeakResult] = useState<SpokenScoreResult | null>(null);
    const [micError, setMicError] = useState('');
    const [quizIdx, setQuizIdx] = useState(0);
    const [quizPicked, setQuizPicked] = useState<number | null>(null);

    const [playingId, setPlayingId] = useState<string | null>(null);
    const [autoPlaySeq, setAutoPlaySeq] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const playTokenRef = useRef(0);
    const autoPlayRef = useRef(false);

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem('fluency_750_practiced_ids') || '[]');
            if (Array.isArray(raw)) setPracticedIds(raw);
        } catch { /* ignore */ }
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

    const activeDataset = packKind === 'short500' ? FLUENCY_500_SENTENCES : PRACTICAL_250_SCRIPTS;

    const partTabs = useMemo(() => {
        const map = new Map<number, string>();
        for (const item of activeDataset) {
            if (!map.has(item.partIndex)) map.set(item.partIndex, item.partTitleBn);
        }
        return Array.from(map.entries()).map(([partIndex, titleBn]) => ({ partIndex, titleBn }));
    }, [activeDataset]);

    const isPartLocked = (pk: PackKind, pIdx: number) => isTrial && !(pk === 'short500' && pIdx === 1);

    const visibleSentences = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return activeDataset.filter(item => {
            if (!q && item.partIndex !== partFilter) return false;
            if (isTrial && !(item.group === 'short500' && item.partIndex === 1)) return false;
            if (!q) return true;
            return item.en.toLowerCase().includes(q) || item.bn.toLowerCase().includes(q);
        });
    }, [activeDataset, partFilter, searchQuery, isTrial]);

    const stopAudio = () => {
        playTokenRef.current++;
        autoPlayRef.current = false;
        setAutoPlaySeq(false);
        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setPlayingId(null);
    };

    const playVoice = (
        text: string,
        tag: string,
        slow = false,
        item?: Pick<FluencySentenceItem, 'id' | 'group'>,
        onFinished?: () => void
    ) => {
        const clean = text.replace(/\.\.\./g, ' ').replace(/\s+/g, ' ').trim();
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
        setPlayingId(tag);

        const done = () => {
            if (playTokenRef.current !== token) return;
            setPlayingId(null);
            if (onFinished) onFinished();
        };

        const speakFallback = () => {
            if (playTokenRef.current !== token) return;
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                const u = new SpeechSynthesisUtterance(clean);
                u.lang = 'en-GB';
                u.rate = slow ? 0.65 : 0.92;
                u.onend = done;
                u.onerror = done;
                window.speechSynthesis.speak(u);
            } else {
                done();
            }
        };

        // Use real studio MP3 clips extracted from the 500 short sentences recordings when available
        const fallbackAfterClip = () => {
            if (playTokenRef.current !== token) return;
            if (slow) {
                speakFallback();
                return;
            }
            const ox = new Audio(`/api/audio/oxford?word=${encodeURIComponent(clean)}`);
            audioRef.current = ox;
            ox.onended = done;
            ox.onerror = speakFallback;
            ox.play().catch(speakFallback);
        };

        if (item?.group === 'short500' && item.id >= 1 && item.id <= 500) {
            const clipUrl = `/fluency500-audio/${item.id}-${slow ? 's' : 'f'}.mp3`;
            const player = new Audio(clipUrl);
            audioRef.current = player;
            player.onended = done;
            player.onerror = fallbackAfterClip;
            player.play().catch(fallbackAfterClip);
            return;
        }

        fallbackAfterClip();
    };

    const startSequentialPlay = (startIdx = 0) => {
        if (autoPlaySeq) {
            stopAudio();
            return;
        }
        if (visibleSentences.length === 0) return;
        autoPlayRef.current = true;
        setAutoPlaySeq(true);

        const playStep = (idx: number) => {
            if (!autoPlayRef.current || idx >= visibleSentences.length) {
                autoPlayRef.current = false;
                setAutoPlaySeq(false);
                setPlayingId(null);
                return;
            }
            const item = visibleSentences[idx];
            playVoice(item.slowEn, `${item.id}-slow`, true, item, () => {
                if (!autoPlayRef.current) return;
                setTimeout(() => {
                    if (!autoPlayRef.current) return;
                    playVoice(item.en, `${item.id}-fast`, false, item, () => {
                        markPracticed(item.id);
                        if (!autoPlayRef.current) return;
                        setTimeout(() => playStep(idx + 1), 350);
                    });
                }, 260);
            });
        };
        playStep(startIdx);
    };

    const markPracticed = (id: number) => {
        setPracticedIds(prev => {
            if (prev.includes(id)) return prev;
            const next = [...prev, id];
            localStorage.setItem('fluency_750_practiced_ids', JSON.stringify(next));
            onEarnXp(5);
            return next;
        });
    };

    const currentSprintItem: FluencySentenceItem | undefined =
        visibleSentences.length > 0 ? visibleSentences[sprintIdx % visibleSentences.length] : undefined;

    const currentQuizItem: FluencySentenceItem | undefined =
        visibleSentences.length > 0 ? visibleSentences[quizIdx % visibleSentences.length] : undefined;

    const quizOptions = useMemo(() => {
        if (!currentQuizItem || visibleSentences.length < 4) return [];
        const poolOthers = visibleSentences
            .filter(x => x.id !== currentQuizItem.id)
            .map((x, i) => ({ x, w: (quizIdx * 19 + i * 7 + x.id) % 89 }))
            .sort((a, b) => a.w - b.w)
            .slice(0, 3)
            .map(d => ({ en: d.x.en, isCorrect: false }));

        return [
            { en: currentQuizItem.en, isCorrect: true },
            ...poolOthers,
        ]
            .map((o, i) => ({ o, w: (quizIdx * 23 + i * 11) % 67 }))
            .sort((a, b) => a.w - b.w)
            .map(x => x.o);
    }, [currentQuizItem, visibleSentences, quizIdx]);

    const startMic = () => {
        if (!currentSprintItem) return;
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
                    const res = scoreSpokenMatch(transcript, currentSprintItem.en);
                    setSpeakResult(res);
                    setIsListening(false);
                    if (res.score >= 70) markPracticed(currentSprintItem.id);
                };
                rec.onerror = () => {
                    setMicError('স্পষ্ট শোনা যায়নি — আবার চেষ্টা করুন।');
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

    const lockedSelectedTab = isPartLocked(packKind, partFilter) && !searchQuery.trim();

    return (
        <div className="mx-auto max-w-5xl px-4 pt-6 space-y-5">
            {/* Hero Header */}
            <div className="bg-gradient-to-br from-slate-950 via-red-950/90 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-red-900/50 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 border border-red-400/50 px-3 py-0.5 text-[11px] font-black text-white">
                        ⚡ ৫০০ ছোট বাক্য + ২৫০ বাস্তব স্ক্রিপ্ট (৭৫০ বাক্য ভান্ডার)
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black mt-2 border-l-4 border-red-500 pl-3">
                        মুখের জড়তা কাটানোর <span className="text-red-400">৭৫০টি ছোট ইংরেজি বাক্য</span> ও Roleplay স্প্রিন্ট
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 mt-1.5 max-w-2xl">
                        প্রতিটি বাক্য <strong>ধীরে ভেঙে উচ্চারণ (🐢)</strong> এবং <strong>স্বাভাবিক গতি (🐇)</strong> দুইভাবেই শুনে সাথে সাথে মুখে বলে Practice করুন।
                    </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-red-400/30 px-4 py-2.5 text-center shrink-0">
                    <p className="text-xl font-black text-red-300">{practicedIds.length} / 750</p>
                    <p className="text-[10px] font-bold text-slate-200">বাক্য Practice সম্পন্ন</p>
                </div>
            </div>

            {/* Pack Switcher: 500 Easy Short vs 250 Video Scripts */}
            <div className="grid sm:grid-cols-2 gap-2.5">
                <button
                    type="button"
                    onClick={() => { stopAudio(); setPackKind('short500'); setPartFilter(1); setSprintIdx(0); setQuizIdx(0); }}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                        packKind === 'short500'
                            ? 'bg-red-600 text-white border-red-700 shadow-md shadow-red-600/20'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-red-300'
                    }`}
                >
                    <p className="text-sm sm:text-base font-black">⚡ ৫০০টি ২–৪ শব্দের অতি-সহজ বাক্য</p>
                    <p className={`text-xs mt-0.5 ${packKind === 'short500' ? 'text-red-100' : 'text-slate-500'}`}>
                        রিয়েল Studio Audio · ধীরে ভেঙে বলা (“I... agree.”) + স্বাভাবিক (“I agree.”) · ১–১০০ ফ্রি!
                    </p>
                </button>
                <button
                    type="button"
                    onClick={() => { stopAudio(); setPackKind('scripts250'); setPartFilter(1); setSprintIdx(0); setQuizIdx(0); }}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                        packKind === 'scripts250'
                            ? 'bg-red-600 text-white border-red-700 shadow-md shadow-red-600/20'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-red-300'
                    }`}
                >
                    <p className="text-sm sm:text-base font-black">🎯 ২৫০টি বাস্তব পরিস্থিতি বাক্য (৫ পর্ব)</p>
                    <p className={`text-xs mt-0.5 ${packKind === 'scripts250' ? 'text-red-100' : 'text-slate-500'}`}>
                        অফিস, ফোন কল, কেনাকাটা-রেস্তোরাঁ, ভ্রমণ-এয়ারপোর্ট ও বন্ধুদের আড্ডা
                    </p>
                </button>
            </div>

            {/* Part Filter Pills */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-1">
                {partTabs.map((pt) => {
                    const active = partFilter === pt.partIndex;
                    const locked = isPartLocked(packKind, pt.partIndex);
                    return (
                        <button
                            key={pt.partIndex}
                            type="button"
                            onClick={() => { stopAudio(); setPartFilter(pt.partIndex); setSprintIdx(0); setQuizIdx(0); }}
                            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-black border transition cursor-pointer ${
                                active
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            {locked && <Lock size={11} />}
                            {pt.titleBn}
                        </button>
                    );
                })}
            </div>

            {/* Mode Bar & Search */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
                    {([
                        { id: 'list', label: '📋 সব বাক্য ও Audio' },
                        { id: 'sprint', label: '🎤 Shadowing স্প্রিন্ট' },
                        { id: 'quiz', label: '⚡ র‍্যাপিড Quiz' },
                    ] as const).map(v => (
                        <button
                            key={v.id}
                            type="button"
                            onClick={() => { stopAudio(); setViewMode(v.id); setQuizPicked(null); }}
                            className={`px-3.5 py-2 rounded-lg text-xs font-black cursor-pointer transition ${
                                viewMode === v.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            {v.label}
                        </button>
                    ))}
                </div>

                {viewMode === 'list' && (
                    <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
                        <button
                            type="button"
                            onClick={() => startSequentialPlay(0)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black border cursor-pointer transition ${
                                autoPlaySeq
                                    ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                                    : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                            }`}
                        >
                            {autoPlaySeq ? <Square size={12} /> : <Play size={12} />}
                            {autoPlaySeq ? 'অটো-প্লে বন্ধ করুন' : '▶️ একটানা সব শুনুন'}
                        </button>
                        <div className="flex-1 min-w-[180px] max-w-xs bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center gap-2">
                            <Search size={14} className="text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="বাংলা বা ইংরেজি শব্দ খুঁজুন..."
                                className="w-full text-xs font-bold text-slate-800 outline-none bg-transparent"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* LOCK SCREEN IF TRIAL USER CLICKS PART 2+ OR SCRIPTS 250 */}
            {lockedSelectedTab ? (
                <div className="bg-white rounded-3xl border border-amber-200 p-8 text-center space-y-4">
                    <Lock size={34} className="text-amber-600 mx-auto" />
                    <h3 className="text-lg font-black text-slate-900">
                        বাকি ৬৫০টি বাক্য (১০১–৫০০ এবং ২৫০টি বাস্তব পরিস্থিতি) Pro Subscription-এ!
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                        ফ্রি Preview-তে Part 1-এর প্রথম ১০০টি বাক্য সম্পূর্ণ আনলিমিটেড Practice করতে পারবেন। Spoken Pro নিয়ে পুরো ৭৫০টি বাক্য Unlock করুন।
                    </p>
                    <Link
                        href="/dashboard/payment?plan=spoken"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black"
                    >
                        🔓 সম্পূর্ণ Spoken Academy Unlock করুন (৳১৯৯)
                    </Link>
                </div>
            ) : viewMode === 'list' ? (
                <div className="grid sm:grid-cols-2 gap-3">
                    {visibleSentences.map((s) => {
                        const isDone = practicedIds.includes(s.id);
                        return (
                            <div
                                key={s.id}
                                className={`rounded-2xl border p-4 flex flex-col justify-between gap-2.5 transition ${
                                    isDone ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-slate-200'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <span className="text-[10px] font-black text-indigo-600">#{s.id}</span>
                                        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">{s.en}</h3>
                                        {s.slowEn !== s.en && (
                                            <p className="text-[11px] font-semibold text-slate-400">ধীরে: {s.slowEn}</p>
                                        )}
                                        <p className="text-xs sm:text-sm font-bold text-emerald-700 mt-1">{s.bn}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => markPracticed(s.id)}
                                        title="Practice সম্পন্ন চিহ্নিত করুন"
                                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition ${
                                            isDone ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-emerald-100 hover:text-emerald-700'
                                        }`}
                                    >
                                        <CheckCircle2 size={16} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => { autoPlayRef.current = false; setAutoPlaySeq(false); playVoice(s.slowEn, `${s.id}-slow`, true, s); }}
                                        className={`flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-black border cursor-pointer transition ${
                                            playingId === `${s.id}-slow`
                                                ? 'bg-amber-500 text-white border-amber-500'
                                                : 'bg-[#FAF9F6] text-slate-700 border-slate-200 hover:bg-amber-50'
                                        }`}
                                    >
                                        🐢 ধীরে শুনুন
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { autoPlayRef.current = false; setAutoPlaySeq(false); playVoice(s.en, `${s.id}-fast`, false, s); markPracticed(s.id); }}
                                        className={`flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-black text-white cursor-pointer transition inline-flex items-center justify-center gap-1 ${
                                            playingId === `${s.id}-fast` ? 'bg-indigo-700' : 'bg-indigo-600 hover:bg-indigo-700'
                                        }`}
                                    >
                                        <Volume2 size={13} /> স্বাভাবিক Audio
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : viewMode === 'sprint' && currentSprintItem ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-black">
                            বাক্য #{currentSprintItem.id} · স্প্রিন্ট {(sprintIdx % visibleSentences.length) + 1}/{visibleSentences.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowEnInSprint(v => !v)}
                            className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                        >
                            {showEnInSprint ? 'ইংরেজি লুকান (চ্যালেঞ্জ)' : 'ইংরেজি দেখান'}
                        </button>
                    </div>

                    <div className="rounded-3xl bg-[#FAF9F6] border-2 border-slate-200 p-6 text-center space-y-3">
                        <p className="text-lg sm:text-xl font-black text-emerald-700">{currentSprintItem.bn}</p>
                        {showEnInSprint ? (
                            <>
                                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">{currentSprintItem.en}</h3>
                                {currentSprintItem.slowEn !== currentSprintItem.en && (
                                    <p className="text-xs font-semibold text-slate-500">ধীরে ভেঙে বলুন: {currentSprintItem.slowEn}</p>
                                )}
                            </>
                        ) : (
                            <p className="text-sm font-bold text-indigo-700 py-3">🤔 বাংলা দেখে নিজে ইংরেজিতে বলার চেষ্টা করুন!</p>
                        )}
                        <div className="flex flex-wrap justify-center gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => playVoice(currentSprintItem.slowEn, 'sp-slow', true, currentSprintItem)}
                                className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-black cursor-pointer"
                            >
                                🐢 ধীরে শুনুন
                            </button>
                            <button
                                type="button"
                                onClick={() => playVoice(currentSprintItem.en, 'sp-fast', false, currentSprintItem)}
                                className="px-5 py-2 rounded-full bg-indigo-600 text-white text-xs font-black cursor-pointer inline-flex items-center gap-1.5"
                            >
                                <Volume2 size={14} /> স্বাভাবিক Audio
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <button
                            type="button"
                            onClick={startMic}
                            disabled={isListening}
                            className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-black text-sm text-white shadow-md cursor-pointer ${
                                isListening ? 'bg-rose-600 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                        >
                            <Mic size={18} />
                            {isListening ? 'শুনছি... এখনই বলুন' : '🎤 Mic-এ বলে Test করুন'}
                        </button>
                        {micError && <p className="text-xs font-bold text-rose-700">{micError}</p>}
                    </div>

                    {speakResult && (
                        <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-700">উচ্চারণ Score</span>
                                <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">{speakResult.score}%</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {speakResult.wordResults.map((wr, wi) => (
                                    <span key={wi} className={`px-2 py-0.5 rounded-lg text-xs font-extrabold border ${wr.matched ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                                        {wr.word}
                                    </span>
                                ))}
                            </div>
                            {heardText && <p className="text-[11px] text-slate-500">আপনি বলেছেন: “{heardText}”</p>}
                            <p className="text-xs font-bold text-indigo-800">{speakResult.feedbackBn}</p>
                        </div>
                    )}

                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => { setSprintIdx(i => Math.max(0, i - 1)); setSpeakResult(null); setHeardText(''); }}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-700 cursor-pointer"
                        >
                            ← আগের বাক্য
                        </button>
                        <button
                            type="button"
                            onClick={() => { markPracticed(currentSprintItem.id); setSprintIdx(i => i + 1); setSpeakResult(null); setHeardText(''); }}
                            className="px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer inline-flex items-center gap-1.5"
                        >
                            পরের বাক্য <ArrowRight size={15} />
                        </button>
                    </div>
                </div>
            ) : currentQuizItem ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
                    <span className="px-3 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-violet-800 text-[10px] font-black">
                        ⚡ Quiz {(quizIdx % visibleSentences.length) + 1}/{visibleSentences.length} · দ্রুত বাংলা → ইংরেজি
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">“{currentQuizItem.bn}”</h3>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                        {quizOptions.map((opt, oi) => {
                            const answered = quizPicked !== null;
                            const isPicked = quizPicked === oi;
                            return (
                                <button
                                    key={oi}
                                    type="button"
                                    disabled={answered}
                                    onClick={() => {
                                        setQuizPicked(oi);
                                        if (opt.isCorrect) {
                                            markPracticed(currentQuizItem.id);
                                            playVoice(opt.en, 'qz-win', false, currentQuizItem);
                                        }
                                    }}
                                    className={`p-4 rounded-2xl border text-left text-sm sm:text-base font-black transition cursor-pointer ${
                                        !answered
                                            ? 'bg-[#FAF9F6] border-slate-200 hover:border-indigo-400 text-slate-900'
                                            : opt.isCorrect
                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                                                : isPicked
                                                    ? 'bg-rose-50 border-rose-500 text-rose-900'
                                                    : 'bg-slate-50 border-slate-200 text-slate-400'
                                    }`}
                                >
                                    {opt.en}
                                </button>
                            );
                        })}
                    </div>

                    {quizPicked !== null && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => { setQuizPicked(null); setQuizIdx(i => i + 1); }}
                                className="px-6 py-3 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-black cursor-pointer inline-flex items-center gap-1.5"
                            >
                                পরের প্রশ্ন <Sparkles size={14} />
                            </button>
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
}
