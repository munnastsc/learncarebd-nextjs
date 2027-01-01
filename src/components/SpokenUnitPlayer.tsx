'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
    X, Volume2, Mic, CheckCircle2, RotateCcw, ArrowRight,
    Sparkles, AlertTriangle, Trophy, ArrowUpRight, Lightbulb, Keyboard, Eye,
    BookOpen, Printer, Layers
} from 'lucide-react';
import {
    type SpokenCurriculumUnit,
    type ExpandedUnitPayload,
    type SpokenScoreResult,
    buildScrambledTiles,
    checkTileSentence,
    checkTypedSentence,
    scoreSpokenMatch,
    mergeExpandedUnit,
    getSetCount,
} from '../lib/spokenCurriculumHelpers';
import { POS_STYLES, type PosTagKey } from '../lib/posMasteryData';

interface SpokenUnitPlayerProps {
    unit: SpokenCurriculumUnit;
    alreadyCompleted: boolean;
    onComplete: (unitId: string, xpEarned: number) => void;
    onClose: () => void;
}

type LessonStep = 'vocab' | 'concept' | 'tiles' | 'typing' | 'quiz' | 'speaking' | 'done';

const STEP_ORDER: LessonStep[] = ['vocab', 'concept', 'tiles', 'typing', 'quiz', 'speaking'];

const STEP_LABELS: Record<Exclude<LessonStep, 'done'>, string> = {
    vocab: '১. শব্দ',
    concept: '২. Lecture Sheet',
    tiles: '৩. বাক্য সাজানো',
    typing: '৪. Typing',
    quiz: '৫. Quiz ও ভুল-ধরা',
    speaking: '৬. Speaking',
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
    phrasal_verb: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
    idiom: 'bg-orange-50 text-orange-800 border-orange-200',
};

const MASTERY_STORAGE_KEY = 'spoken_unit_mastery_v1';

export default function SpokenUnitPlayer({
    unit: baseUnit,
    alreadyCompleted,
    onComplete,
    onClose,
}: SpokenUnitPlayerProps) {
    const [step, setStep] = useState<LessonStep>('vocab');
    const [expandedPayload, setExpandedPayload] = useState<ExpandedUnitPayload | null>(null);
    const [isLoadingExpanded, setIsLoadingExpanded] = useState(true);
    const [slowMode, setSlowMode] = useState(false);

    // Per-unit granular mastery (up to 100 items)
    const [masteredKeys, setMasteredKeys] = useState<string[]>([]);

    // Set index (Sets of 10 per practice step)
    const [vocabSetIdx, setVocabSetIdx] = useState(0);
    const [vocabRecallMode, setVocabRecallMode] = useState(false);
    const [revealedVocab, setRevealedVocab] = useState<Record<string, boolean>>({});

    // Tile builder state
    const [tileIdx, setTileIdx] = useState(0);
    const [selectedTokenIndices, setSelectedTokenIndices] = useState<number[]>([]);
    const [tileStatus, setTileStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
    const [showTileHint, setShowTileHint] = useState(false);

    // Direct Typing Recall state (now supports ALL tileBuilders across sets)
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

    // Interactive POS X-Ray & Word-Marking inside Lecture Sheet
    const [xrayPicked, setXrayPicked] = useState<{ sentIdx: number; word: string; pos: string; roleBn: string } | null>(null);
    const [unitMarkIdx, setUnitMarkIdx] = useState(0);
    const [unitMarkPicked, setUnitMarkPicked] = useState<number[]>([]);
    const [unitMarkChecked, setUnitMarkChecked] = useState(false);
    const [heardText, setHeardText] = useState('');
    const [speakResult, setSpeakResult] = useState<SpokenScoreResult | null>(null);
    const [micError, setMicError] = useState('');

    // Audio playback
    const [playingText, setPlayingText] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);
    const playTokenRef = useRef(0);

    // Load expanded lectureSheet + 100 practices JSON on demand
    useEffect(() => {
        let cancelled = false;
        setIsLoadingExpanded(true);
        fetch(`/spoken-units/u${baseUnit.unitNumber}.json`)
            .then(r => (r.ok ? r.json() : null))
            .then((data: ExpandedUnitPayload | null) => {
                if (!cancelled && data && data.unitNumber === baseUnit.unitNumber) {
                    setExpandedPayload(data);
                }
            })
            .catch(() => { /* fallback cleanly to baseUnit */ })
            .finally(() => {
                if (!cancelled) setIsLoadingExpanded(false);
            });
        return () => { cancelled = true; };
    }, [baseUnit.unitNumber]);

    // Load saved mastery keys for this unit
    useEffect(() => {
        try {
            const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as Record<string, string[]>;
                const saved = parsed[baseUnit.id];
                if (Array.isArray(saved)) setMasteredKeys(saved);
            }
        } catch { /* ignore storage errors */ }
    }, [baseUnit.id]);

    const markMastered = (key: string) => {
        setMasteredKeys(prev => {
            if (prev.includes(key)) return prev;
            const next = [...prev, key];
            try {
                const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
                const map = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
                map[baseUnit.id] = next;
                localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(map));
            } catch { /* ignore storage errors */ }
            return next;
        });
    };

    const unit = useMemo(
        () => mergeExpandedUnit(baseUnit, expandedPayload),
        [baseUnit, expandedPayload]
    );

    const typingDrills = unit.tileBuilders;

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
                u.rate = slowMode ? 0.72 : 0.96;
                u.onend = () => { if (playTokenRef.current === token) setPlayingText(null); };
                u.onerror = () => { if (playTokenRef.current === token) setPlayingText(null); };
                window.speechSynthesis.speak(u);
            } else {
                setPlayingText(null);
            }
        };

        const player = new Audio(`/api/audio/oxford?word=${encodeURIComponent(clean)}`);
        player.playbackRate = slowMode ? 0.75 : 1.0;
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
    const totalPracticesCount =
        unit.vocab.length + unit.tileBuilders.length + unit.translations.length + unit.speakingDrills.length;

    const handleCheckTiles = () => {
        if (!currentTile) return;
        const pickedWords = selectedTokenIndices.map(idx => scrambledTokens[idx]);
        if (checkTileSentence(pickedWords, currentTile.targetEn)) {
            setTileStatus('correct');
            markMastered(`tile:${tileIdx}`);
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
            markMastered(`type:${typeIdx}`);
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
            setMicError('Speech Recognition-এর জন্য Chrome বা Edge Browser ব্যবহার করুন। চাইলে “সম্পন্ন করুন” দিয়ে এগোতে পারেন।');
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
                    const res = scoreSpokenMatch(transcript, currentSpeak.targetEn);
                    setSpeakResult(res);
                    if (res.score >= 60) markMastered(`speak:${speakIdx}`);
                    setIsListening(false);
                };
                rec.onerror = (e: any) => {
                    setMicError(
                        e.error === 'not-allowed'
                            ? 'মাইক্রোফোনের অনুমতি দিন, অথবা নিচের Button দিয়ে এগিয়ে যান।'
                            : 'স্পষ্টভাবে কথা শোনা যায়নি — আবার Mic চেপে বলুন।'
                    );
                    setIsListening(false);
                };
                rec.onend = () => setIsListening(false);
                recognitionRef.current = rec;
                rec.start();
            })
            .catch(() => {
                setIsListening(false);
                setMicError('মাইক্রোফোন চালু করা যায়নি। চাইলে নিচের Button-এ Click করে Lesson সম্পন্ন করতে পারেন।');
            });
    };

    const finishUnitOrNextSpeak = () => {
        markMastered(`speak:${speakIdx}`);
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

    const handlePrintLectureSheet = () => {
        const ls = unit.lectureSheet;
        const win = window.open('', '_blank', 'width=900,height=1000');
        if (!win) {
            window.print();
            return;
        }
        const rowsHtml = ls
            ? ls.patterns4Way
                  .map(
                      r => `<tr><td style="font-weight:700">${r.form}</td><td><code>${r.formula}</code></td><td><b>${r.en}</b><br/><span style="color:#475569">${r.bn}</span></td></tr>`
                  )
                  .join('')
            : '';
        const exHtml = ls
            ? ls.examples
                  .map((e, i) => `<li><b>${i + 1}. ${e.en}</b> — ${e.bn} <i>(${e.situationBn})</i></li>`)
                  .join('')
            : '';
        const errHtml = ls
            ? ls.mistakes
                  .map(m => `<li>❌ <del>${m.wrongEn}</del> → ✅ <b>${m.correctEn}</b><br/><small>${m.whyBn}</small></li>`)
                  .join('')
            : '';
        win.document.write(`<!doctype html>
<html><head><meta charset="utf-8"/><title>Unit ${unit.unitNumber} Lecture Sheet</title>
<style>
  body { font-family: system-ui, sans-serif; color: #0f172a; padding: 24px; max-width: 820px; margin: auto; line-height: 1.5; }
  h1 { margin: 0 0 4px; font-size: 20px; }
  .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 16px; margin: 12px 0; background: #faf9f6; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-size: 13px; vertical-align: top; }
  th { background: #f1f5f9; }
  ul { padding-left: 18px; font-size: 13px; }
  @media print { body { padding: 8px; } }
</style></head>
<body>
  <div style="font-size:11px;font-weight:700;color:#4f46e5">LearnCare Academy · ${unit.level} Module ${unit.unitNumber} (${unit.trackBadge})</div>
  <h1>${unit.titleBn}</h1>
  <p style="margin:0 0 12px;color:#475569;font-size:13px">${unit.subtitleBn}</p>
  <div class="box"><b>Golden Formula:</b> ${unit.grammarGuide.formula}<br/>${ls ? ls.overviewBn : unit.grammarGuide.bnExplanation}</div>
  <h3>৪-ধরনের রূপান্তর (4-Way Pattern Matrix)</h3>
  <table><thead><tr><th>ধরন</th><th>সূত্র</th><th>বাক্য ও অর্থ</th></tr></thead><tbody>${rowsHtml}</tbody></table>
  <h3>১২টি বাস্তব উদাহরণ</h3>
  <ul style="list-style:none;padding:0">${exHtml}</ul>
  <h3>বাঙালির কমন ভুল ও সঠিক সমাধান</h3>
  <ul>${errHtml}</ul>
  <script>window.onload = () => window.print();</script>
</body></html>`);
        win.document.close();
    };

    // Bite-sized set slices (10 per set)
    const vocabSetCount = getSetCount(unit.vocab.length, 10);
    const visibleVocab = unit.vocab.slice(vocabSetIdx * 10, vocabSetIdx * 10 + 10);
    const tileSetCount = getSetCount(unit.tileBuilders.length, 10);
    const activeTileSet = Math.floor(tileIdx / 10);
    const typeSetCount = getSetCount(typingDrills.length, 10);
    const activeTypeSet = Math.floor(typeIdx / 10);
    const quizSetCount = getSetCount(unit.translations.length, 10);
    const activeQuizSet = Math.floor(quizIdx / 10);
    const speakSetCount = getSetCount(unit.speakingDrills.length, 8);
    const activeSpeakSet = Math.floor(speakIdx / 8);

    const ls = unit.lectureSheet;

    return (
        <div className="min-h-screen bg-[#FAF9F6] pb-24">
            {/* Sticky Lesson Session Bar */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-4 py-2.5">
                <div className="max-w-4xl mx-auto space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer active:scale-95 transition shrink-0"
                        >
                            <X size={14} /> বের হন
                        </button>

                        <div className="text-center min-w-0">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 block truncate">
                                {unit.level} · Unit {unit.unitNumber} · {totalPracticesCount} Practice {isLoadingExpanded ? '⏳' : ''}
                            </span>
                            <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                {step === 'done' ? '🎉 Unit সম্পন্ন!' : unit.titleBn}
                            </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() => setSlowMode(s => !s)}
                                className={`px-2 py-1 rounded-xl border text-[11px] font-black cursor-pointer ${
                                    slowMode
                                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                                        : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
                                }`}
                                title="Audio-র গতি পরিবর্তন করুন"
                            >
                                {slowMode ? '🐢 ধীরে' : '🐇 স্বাভাবিক'}
                            </button>
                            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black">
                                ✓ {Math.min(totalPracticesCount, masteredKeys.length)}/{totalPracticesCount}
                            </span>
                        </div>
                    </div>

                    {/* Step Navigation Pills */}
                    <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                        {STEP_ORDER.map((s) => {
                            const active = step === s;
                            const countHint =
                                s === 'vocab'
                                    ? `(${unit.vocab.length})`
                                    : s === 'tiles'
                                        ? `(${unit.tileBuilders.length})`
                                        : s === 'typing'
                                            ? `(${typingDrills.length})`
                                            : s === 'quiz'
                                                ? `(${unit.translations.length})`
                                                : s === 'speaking'
                                                    ? `(${unit.speakingDrills.length})`
                                                    : '';
                            return (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setStep(s)}
                                    className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                        active
                                            ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    {STEP_LABELS[s]} {countHint}
                                </button>
                            );
                        })}
                    </div>

                    <div className="w-full h-1 rounded-full bg-slate-100 overflow-hidden">
                        <div
                            className="h-full bg-red-600 rounded-full transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-3 sm:px-4 pt-5">
                {/* STEP 1: WORDS, POS & SELF-TEST FLASHCARDS (SETS OF 10) */}
                {step === 'vocab' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 uppercase tracking-wide mb-1">
                                        ধাপ ১ / ৬ · শব্দ ভান্ডার ({unit.vocab.length} শব্দ)
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">{unit.titleBn}</h2>
                                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                                        প্রতিটি শব্দের Audio ও অর্থ পড়ে পরের ধাপে যান।
                                    </p>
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
                                    {vocabRecallMode ? '👁️ সব অর্থ দেখুন' : '🧠 নিজেকে যাচাই (Hide Bangla)'}
                                </button>
                            </div>

                            {vocabSetCount > 1 && (
                                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
                                    <span className="text-[11px] font-black text-slate-500 inline-flex items-center gap-1">
                                        <Layers size={12} /> Set নির্বাচন:
                                    </span>
                                    {Array.from({ length: vocabSetCount }, (_, si) => (
                                        <button
                                            key={si}
                                            type="button"
                                            onClick={() => setVocabSetIdx(si)}
                                            className={`px-3 py-1 rounded-lg text-xs font-black border cursor-pointer ${
                                                vocabSetIdx === si
                                                    ? 'bg-slate-900 border-slate-900 text-white'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-700'
                                            }`}
                                        >
                                            Set {si + 1} ({si * 10 + 1}–{Math.min((si + 1) * 10, unit.vocab.length)})
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3">
                            {visibleVocab.map((v) => {
                                const hiddenBn = vocabRecallMode && !revealedVocab[v.word];
                                const meaning = v.bn || v.bnMeaning || '';
                                const mastered = masteredKeys.includes(`vocab:${v.word}`);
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
                                                <p className="text-xs font-semibold text-indigo-700 mt-0.5">
                                                    {v.ipa} {v.bnPron && v.bnPron !== '-' ? `· উচ্চারণ: ${v.bnPron}` : ''}
                                                </p>
                                                {hiddenBn ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRevealedVocab(p => ({ ...p, [v.word]: true }))}
                                                        className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold cursor-pointer"
                                                    >
                                                        <Eye size={12} /> বাংলা অর্থ দেখুন
                                                    </button>
                                                ) : (
                                                    <p className="text-base font-extrabold text-emerald-700 mt-1">{meaning}</p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        markMastered(`vocab:${v.word}`);
                                                        playAudio(v.word);
                                                    }}
                                                    className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition ${
                                                        playingText === v.word
                                                            ? 'bg-indigo-700 text-white ring-4 ring-indigo-200'
                                                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                    }`}
                                                    title="উচ্চারণ শুনুন"
                                                >
                                                    <Volume2 size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => markMastered(`vocab:${v.word}`)}
                                                    className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer ${
                                                        mastered
                                                            ? 'bg-emerald-600 border-emerald-600 text-white'
                                                            : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-600'
                                                    }`}
                                                    title="শিখেছি চিহ্ন দিন"
                                                >
                                                    <CheckCircle2 size={15} />
                                                </button>
                                            </div>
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

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                            {vocabSetIdx + 1 < vocabSetCount ? (
                                <button
                                    type="button"
                                    onClick={() => setVocabSetIdx(s => s + 1)}
                                    className="px-4 py-3 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 text-xs font-black cursor-pointer"
                                >
                                    পরের ১০টি শব্দ দেখুন (Set {vocabSetIdx + 2}) →
                                </button>
                            ) : <span />}
                            <button
                                type="button"
                                onClick={() => setStep('concept')}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-md shadow-red-600/20 active:scale-95 transition cursor-pointer"
                            >
                                পরবর্তী ধাপ: পূর্ণাঙ্গ Lecture Sheet <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 2: FULL INTERACTIVE LECTURE SHEET */}
                {step === 'concept' && (
                    <div className="space-y-5">
                        {/* Sheet Header + Golden Formula + Core Usage */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 uppercase tracking-wide">
                                    <BookOpen size={14} /> ধাপ ২ / ৬ · Lecture Sheet
                                </span>
                                <button
                                    type="button"
                                    onClick={handlePrintLectureSheet}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition"
                                >
                                    <Printer size={13} /> Print / PDF
                                </button>
                            </div>

                            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                                {unit.grammarGuide.titleBn}
                            </h2>

                            <div className="rounded-xl bg-slate-900 text-white px-5 py-4 border border-slate-800 space-y-1.5">
                                <span className="text-[11px] font-bold uppercase tracking-widest text-rose-400 block">
                                    Golden Formula
                                </span>
                                <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                                    {unit.grammarGuide.formula}
                                </p>
                            </div>

                            {/* Split pipe-delimited notes into crisp breathable paragraphs */}
                            <div className="space-y-2 text-[15px] text-slate-700 font-normal leading-[1.8]">
                                {(ls?.overviewBn || unit.grammarGuide.bnExplanation)
                                    .split('|')
                                    .map((part) => part.trim())
                                    .filter(Boolean)
                                    .map((part, pIdx) => (
                                        <p key={pIdx}>{part}</p>
                                    ))}
                            </div>

                            {ls?.whenToUseBn && (
                                <div className="rounded-xl bg-slate-50 border border-slate-200 border-l-4 border-l-red-600 px-4 py-3.5 space-y-1">
                                    <span className="text-xs font-bold text-slate-900 block">
                                        কখন ও কোথায় ব্যবহার করবেন
                                    </span>
                                    <p className="text-sm font-normal text-slate-700 leading-relaxed">{ls.whenToUseBn}</p>
                                </div>
                            )}
                        </div>

                        {/* Sub-Rules Clean Editorial Cards */}
                        {ls?.subRules && ls.subRules.length > 0 && (
                            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-4">
                                <div className="border-b border-slate-100 pb-3">
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                        এই Module-এর ৪টি মূল নিয়ম
                                    </h3>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-3.5">
                                    {ls.subRules.map((sr, sIdx) => (
                                        <div
                                            key={sIdx}
                                            className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3"
                                        >
                                            <div className="space-y-2">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">{sr.title}</h4>
                                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold shrink-0">
                                                        {sr.badge}
                                                    </span>
                                                </div>
                                                <p className="text-xs sm:text-sm font-normal text-slate-600 leading-relaxed">{sr.ruleBn}</p>
                                            </div>
                                            <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3 flex items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-slate-900">{sr.exampleEn}</p>
                                                    <p className="text-xs font-normal text-slate-600 mt-0.5">{sr.exampleBn}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => playAudio(sr.exampleEn)}
                                                    className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-900 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition"
                                                    title="শুনুন"
                                                >
                                                    <Volume2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* 4-Way Matrix Table (Affirmative, Negative, Question, WH) */}
                        {ls?.patterns4Way && ls.patterns4Way.length > 0 && (
                            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-4">
                                <div className="border-b border-slate-100 pb-3">
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                        ৪-ধরনের বাক্য রূপান্তর
                                    </h3>
                                </div>
                                <div className="overflow-x-auto rounded-xl border border-slate-200">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                                <th className="py-2.5 px-3.5">ধরন</th>
                                                <th className="py-2.5 px-3.5">গঠন (Formula)</th>
                                                <th className="py-2.5 px-3.5">উদাহরণ ও বাংলা অর্থ</th>
                                                <th className="py-2.5 px-3 w-12 text-center">Audio</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-sm">
                                            {ls.patterns4Way.map((row, rIdx) => (
                                                <tr key={rIdx} className="hover:bg-slate-50/70 transition">
                                                    <td className="py-3 px-3.5 font-bold text-slate-900 whitespace-nowrap align-top">
                                                        {row.form}
                                                    </td>
                                                    <td className="py-3 px-3.5 align-top">
                                                        <code className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                                            {row.formula}
                                                        </code>
                                                    </td>
                                                    <td className="py-3 px-3.5 align-top">
                                                        <p className="font-semibold text-slate-900">{row.en}</p>
                                                        <p className="text-xs font-normal text-slate-600 mt-0.5">{row.bn}</p>
                                                    </td>
                                                    <td className="py-3 px-3 text-center align-top">
                                                        <button
                                                            type="button"
                                                            onClick={() => playAudio(row.en)}
                                                            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-900 text-slate-700 hover:text-white inline-flex items-center justify-center cursor-pointer transition"
                                                            title="শুনুন"
                                                        >
                                                            <Volume2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        )}

                        {/* Tips & Bangla vs Natural English Contrast */}
                        {((ls?.tipsAndTricks && ls.tipsAndTricks.length > 0) || (ls?.bnVsEnContrast && ls.bnVsEnContrast.length > 0)) && (
                            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-5">
                                {ls?.tipsAndTricks && ls.tipsAndTricks.length > 0 && (
                                    <div className="space-y-2.5">
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                            মনে রাখার সহজ Tips ও সতর্কতা
                                        </h3>
                                        <ul className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-4">
                                            {ls.tipsAndTricks.map((tip, tIdx) => (
                                                <li key={tIdx} className="text-sm font-normal text-slate-700 leading-relaxed flex items-start gap-2">
                                                    <span className="text-rose-600 font-bold mt-0.5">•</span>
                                                    <span>{tip}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {ls?.bnVsEnContrast && ls.bnVsEnContrast.length > 0 && (
                                    <div className="space-y-3 pt-2 border-t border-slate-100">
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                            বাংলা ভাবনা ↔ স্বাভাবিক ইংরেজি
                                        </h3>
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            {ls.bnVsEnContrast.map((c, cIdx) => (
                                                <div key={cIdx} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
                                                    <p className="text-xs font-medium text-slate-500">{c.thinkBn}</p>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-sm font-bold text-slate-900">✓ {c.naturalEn}</p>
                                                        <button
                                                            type="button"
                                                            onClick={() => playAudio(c.naturalEn)}
                                                            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-900 text-slate-700 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition"
                                                        >
                                                            <Volume2 size={13} />
                                                        </button>
                                                    </div>
                                                    <p className="text-xs font-normal text-slate-600">{c.whyBn}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* 12 Real Situational Examples - Clean Oxford List */}
                        {ls?.examples && ls.examples.length > 0 && (
                            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-4">
                                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                        বাস্তব জীবনের ১২টি উদাহরণ
                                    </h3>
                                    <span className="text-xs font-semibold text-slate-500">Audio সহ</span>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 divide-slate-100">
                                    {ls.examples.map((ex, eIdx) => (
                                        <div key={eIdx} className="py-3 border-b border-slate-100 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <span className="text-[11px] font-semibold text-slate-400 block">
                                                    {eIdx + 1}. {ex.situationBn}
                                                </span>
                                                <p className="text-sm font-semibold text-slate-900 mt-0.5">{ex.en}</p>
                                                <p className="text-xs font-normal text-slate-600 mt-0.5">{ex.bn}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => playAudio(ex.en)}
                                                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-900 text-slate-700 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition mt-1"
                                                title="শুনুন"
                                            >
                                                <Volume2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Common Mistakes & Real-World Impact */}
                        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-5">
                            <div className="space-y-3">
                                <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <AlertTriangle size={16} className="text-rose-600" /> সাধারণ ভুল ও সঠিক সমাধান
                                </h3>
                                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                                    {(ls?.mistakes && ls.mistakes.length > 0
                                        ? ls.mistakes
                                        : [{ wrongEn: 'Word-for-word Bengali order', correctEn: unit.tileBuilders[0]?.targetEn || '', whyBn: unit.grammarGuide.commonMistakeBn }]
                                    ).map((m, mi) => (
                                        <div key={mi} className="p-4 bg-white space-y-1 text-sm">
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                <span className="font-medium text-rose-700 line-through">✗ {m.wrongEn}</span>
                                                <span className="font-semibold text-emerald-700">✓ {m.correctEn}</span>
                                            </div>
                                            <p className="text-xs font-normal text-slate-600">{m.whyBn}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {ls?.realWorldUse && (
                                <div className="space-y-3 pt-3 border-t border-slate-100">
                                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                        Spoken · Exam · IELTS প্রয়োগ
                                    </h3>
                                    <div className="grid md:grid-cols-3 gap-3">
                                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Spoken English
                                            </span>
                                            <p className="text-xs sm:text-sm font-normal text-slate-700 leading-relaxed">{ls.realWorldUse.spokenBn}</p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-slate-700" /> School / SSC / Job
                                            </span>
                                            <p className="text-xs sm:text-sm font-normal text-slate-700 leading-relaxed">{ls.realWorldUse.schoolExamBn}</p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                                            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-red-600" /> IELTS Band 7.5+
                                            </span>
                                            <p className="text-xs sm:text-sm font-normal text-slate-700 leading-relaxed">{ls.realWorldUse.ieltsBn}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* Interactive Sentence X-Ray & Word Mark + Related Labs */}
                        {((ls?.wordXRay && ls.wordXRay.length > 0) || (ls?.wordMarkDrills && ls.wordMarkDrills.length > 0) || (ls?.relatedLabs && ls.relatedLabs.length > 0)) && (
                            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-2xs space-y-6">
                                {ls?.wordXRay && ls.wordXRay.length > 0 && (
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                                Sentence X-Ray (শব্দে ট্যাপ করুন)
                                            </h3>
                                            <Link
                                                href="/dashboard/spoken-english/pos-mastery"
                                                className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
                                            >
                                                3D POS Full Guide ↗
                                            </Link>
                                        </div>
                                        <div className="space-y-3">
                                            {ls.wordXRay.map((xray, xi) => (
                                                <div key={xi} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {xray.tokens.map((tok, ti) => {
                                                            const st = POS_STYLES[(tok.pos as PosTagKey)] || POS_STYLES.noun;
                                                            return (
                                                                <button
                                                                    key={ti}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setXrayPicked({ sentIdx: xi, word: tok.word, pos: st.label, roleBn: tok.roleBn });
                                                                        playAudio(tok.word);
                                                                    }}
                                                                    className={`rounded-lg border px-2.5 py-1 text-left transition cursor-pointer active:scale-95 ${st.bg} ${st.border}`}
                                                                >
                                                                    <span className={`block text-[10px] font-bold uppercase ${st.text}`}>{st.label}</span>
                                                                    <span className="block text-sm font-semibold text-slate-900">{tok.word}</span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2 text-xs font-normal text-slate-600">
                                                        <span>{xray.bn}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => playAudio(xray.en)}
                                                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold cursor-pointer shrink-0 hover:bg-slate-900 hover:text-white transition"
                                                        >
                                                            🔊 শুনুন
                                                        </button>
                                                    </div>
                                                    {xrayPicked?.sentIdx === xi && (
                                                        <p className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800">
                                                            “{xrayPicked.word}” → <strong className="text-slate-900">{xrayPicked.pos}</strong> ({xrayPicked.roleBn})
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {ls?.wordMarkDrills && ls.wordMarkDrills.length > 0 && (() => {
                                    const wm = ls.wordMarkDrills[unitMarkIdx % ls.wordMarkDrills.length];
                                    const targetSet = new Set(wm.correctIndices);
                                    const isExact = unitMarkChecked && unitMarkPicked.length === targetSet.size && unitMarkPicked.every(i => targetSet.has(i));
                                    return (
                                        <div className="space-y-3 pt-4 border-t border-slate-100">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                                    Word-Mark Exercise ({(unitMarkIdx % ls.wordMarkDrills.length) + 1}/{ls.wordMarkDrills.length})
                                                </h3>
                                                <span className="text-xs font-semibold text-slate-500">
                                                    সঠিক Word Click করুন
                                                </span>
                                            </div>
                                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                                                <p className="text-sm font-semibold text-slate-900">{wm.promptBn}</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {wm.words.map((w, wi) => {
                                                        const picked = unitMarkPicked.includes(wi);
                                                        const isRight = targetSet.has(wi);
                                                        let cls = 'bg-white border-slate-200 text-slate-900 hover:border-slate-400';
                                                        if (!unitMarkChecked && picked) cls = 'bg-slate-900 border-slate-900 text-white';
                                                        else if (unitMarkChecked && isRight) cls = 'bg-emerald-600 border-emerald-700 text-white';
                                                        else if (unitMarkChecked && picked && !isRight) cls = 'bg-rose-600 border-rose-700 text-white';
                                                        return (
                                                            <button
                                                                key={wi}
                                                                type="button"
                                                                disabled={unitMarkChecked}
                                                                onClick={() => {
                                                                    if (wm.correctIndices.length === 1) {
                                                                        setUnitMarkPicked([wi]);
                                                                        setUnitMarkChecked(true);
                                                                        if (wm.correctIndices.includes(wi)) playAudio(wm.words.join(' '));
                                                                    } else {
                                                                        setUnitMarkPicked(p => p.includes(wi) ? p.filter(x => x !== wi) : [...p, wi]);
                                                                    }
                                                                }}
                                                                className={`px-3.5 py-2 rounded-xl border text-sm font-semibold cursor-pointer transition ${cls}`}
                                                            >
                                                                {w}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                {wm.correctIndices.length > 1 && !unitMarkChecked && (
                                                    <button
                                                        type="button"
                                                        disabled={unitMarkPicked.length === 0}
                                                        onClick={() => { setUnitMarkChecked(true); playAudio(wm.words.join(' ')); }}
                                                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                                                    >
                                                        ✓ যাচাই করুন
                                                    </button>
                                                )}
                                                {unitMarkChecked && (
                                                    <div className={`rounded-xl p-3 text-xs sm:text-sm font-medium border flex flex-wrap items-center justify-between gap-2 ${
                                                        isExact ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
                                                    }`}>
                                                        <span>{isExact ? '✓ সঠিক!' : 'উত্তর:'} {wm.explanationBn}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setUnitMarkPicked([]);
                                                                setUnitMarkChecked(false);
                                                                setUnitMarkIdx(i => (i + 1) % (ls.wordMarkDrills?.length || 1));
                                                            }}
                                                            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer shrink-0"
                                                        >
                                                            পরের Sentence →
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })()}

                                {ls?.relatedLabs && ls.relatedLabs.length > 0 && (
                                    <div className="pt-3 border-t border-slate-100 space-y-2">
                                        <span className="text-xs font-bold text-slate-600 block">সম্পর্কিত Visual Sheet ও Labs</span>
                                        <div className="flex flex-wrap gap-2">
                                            {ls.relatedLabs.map((rl, ri) => (
                                                <Link
                                                    key={ri}
                                                    href={rl.href}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 transition"
                                                >
                                                    {rl.label} <ArrowUpRight size={13} />
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        )}

                        <div className="flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => setStep('vocab')}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-50 transition"
                            >
                                ← শব্দে ফিরুন
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep('tiles')}
                                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-xs active:scale-95 transition cursor-pointer"
                            >
                                বাক্য সাজানো শুরু করুন ({unit.tileBuilders.length}টি) <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3: DUOLINGO WORD-TILE SENTENCE BUILDER (SETS OF 10) */}
                {step === 'tiles' && currentTile && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 uppercase tracking-wide">
                                    ধাপ ৩ / ৬ · বাক্য সাজানো ({tileIdx + 1}/{unit.tileBuilders.length})
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {Array.from({ length: tileSetCount }, (_, si) => (
                                        <button
                                            key={si}
                                            type="button"
                                            onClick={() => {
                                                setTileIdx(si * 10);
                                                setSelectedTokenIndices([]);
                                                setTileStatus('idle');
                                            }}
                                            className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${
                                                activeTileSet === si
                                                    ? 'bg-slate-900 border-slate-900 text-white'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-600'
                                            }`}
                                        >
                                            Set {si + 1}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setShowTileHint(h => !h)}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline cursor-pointer ml-1"
                                    >
                                        <Lightbulb size={13} /> {showTileHint ? 'Hint লুকান' : 'Hint দেখুন'}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-semibold text-slate-500 mb-1">নিচের বাংলা বাক্যটি ইংরেজিতে সাজান:</p>
                                <h2 className="text-lg sm:text-xl font-bold text-slate-900">“{currentTile.promptBn}”</h2>
                                {showTileHint && (
                                    <p className="mt-2 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
                                        💡 {currentTile.hintBn}
                                    </p>
                                )}
                            </div>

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
                                        ❌ শব্দক্রম বা বাড়তি শব্দ Check করুন! আবার সাজিয়ে দেখুন।
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => { setSelectedTokenIndices([]); setTileStatus('idle'); }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                                    >
                                        <RotateCcw size={12} /> Reset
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
                                        {tileIdx + 1 < unit.tileBuilders.length ? 'পরের বাক্য →' : 'পরবর্তী ধাপ: Typing →'}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={selectedTokenIndices.length === 0}
                                        onClick={handleCheckTiles}
                                        className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-xs sm:text-sm font-black shadow-sm cursor-pointer active:scale-95"
                                    >
                                        ✓ যাচাই করুন
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 4: DIRECT BANGLA -> ENGLISH TYPING RECALL (SETS OF 10) */}
                {step === 'typing' && currentTypeDrill && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-0.5 text-[10px] font-black text-sky-800">
                                    <Keyboard size={11} /> ধাপ ৪ / ৬ · নিজে টাইপ করে অনুবাদ ({typeIdx + 1}/{typingDrills.length})
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {Array.from({ length: typeSetCount }, (_, si) => (
                                        <button
                                            key={si}
                                            type="button"
                                            onClick={() => {
                                                setTypeIdx(si * 10);
                                                setTypedValue('');
                                                setTypeStatus('idle');
                                            }}
                                            className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${
                                                activeTypeSet === si
                                                    ? 'bg-slate-900 border-slate-900 text-white'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-600'
                                            }`}
                                        >
                                            Set {si + 1}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setShowTypedAnswer(s => !s)}
                                        className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer ml-1"
                                    >
                                        {showTypedAnswer ? 'উত্তর লুকান' : '💡 সঠিক উত্তর'}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-semibold text-slate-500 mb-1">ধাপ ৪ / ৬ · বাংলা দেখে নিজে ইংরেজি বাক্যটি টাইপ করুন:</p>
                                <h2 className="text-lg sm:text-xl font-bold text-slate-900">“{currentTypeDrill.promptBn}”</h2>
                                <p className="text-[11px] font-medium text-slate-500 mt-1">Tips: {currentTypeDrill.hintBn}</p>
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
                                        ❌ বানান বা শব্দ একটু ভিন্ন হয়েছে — আরেকবার চেষ্টা করুন অথবা “সঠিক উত্তর” চাপুন।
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
                                        {typeIdx + 1 < typingDrills.length ? 'পরের Typing →' : 'পরবর্তী ধাপ: Quiz →'}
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

                {/* STEP 5: TRANSLATION, FILL-GAP & ERROR DETOX QUIZ (4 SETS OF 10 = 40) */}
                {step === 'quiz' && currentQuiz && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[10px] font-black text-violet-800">
                                    ধাপ ৫ / ৬ · Quiz ({quizIdx + 1}/{unit.translations.length})
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {Array.from({ length: quizSetCount }, (_, si) => (
                                        <button
                                            key={si}
                                            type="button"
                                            onClick={() => {
                                                setQuizIdx(si * 10);
                                                setQuizPicked(null);
                                            }}
                                            className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${
                                                activeQuizSet === si
                                                    ? 'bg-slate-900 border-slate-900 text-white'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-600'
                                            }`}
                                        >
                                            Set {si + 1} ({si * 10 + 1}–{Math.min((si + 1) * 10, unit.translations.length)})
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wide">
                                    {currentQuiz.direction === 'bn-to-en'
                                        ? 'ধাপ ৫ · বাংলা → ইংরেজি অনুবাদ'
                                        : currentQuiz.direction === 'en-to-bn'
                                            ? 'ধাপ ৫ · ইংরেজি → বাংলা অর্থ'
                                            : currentQuiz.direction === 'fix-mistake'
                                                ? 'ধাপ ৫ · ভুল সংশোধন'
                                                : 'ধাপ ৫ · সঠিক উত্তর নির্বাচন'}
                                </span>
                                <span className="text-xs font-bold text-emerald-700">সঠিক: {quizCorrectCount}</span>
                            </div>

                            <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">{currentQuiz.prompt}</h2>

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
                                                if (isRight) {
                                                    setQuizCorrectCount(c => c + 1);
                                                    markMastered(`quiz:${quizIdx}`);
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
                                            {quizIdx + 1 < unit.translations.length ? 'পরবর্তী প্রশ্ন →' : 'শেষ ধাপ: Speaking Check →'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* STEP 6: ELSA-STYLE SPEAK & PRONOUNCE (15 ITEMS IN 2 SETS) */}
                {step === 'speaking' && currentSpeak && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 uppercase tracking-wide">
                                    ধাপ ৬ / ৬ · Speaking Test ({speakIdx + 1}/{unit.speakingDrills.length})
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {Array.from({ length: speakSetCount }, (_, si) => (
                                        <button
                                            key={si}
                                            type="button"
                                            onClick={() => {
                                                setSpeakIdx(si * 8);
                                                setSpeakResult(null);
                                            }}
                                            className={`px-2 py-0.5 rounded-lg text-[10px] font-black border cursor-pointer ${
                                                activeSpeakSet === si
                                                    ? 'bg-slate-900 border-slate-900 text-white'
                                                    : 'bg-[#FAF9F6] border-slate-200 text-slate-600'
                                            }`}
                                        >
                                            Set {si + 1}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <span className="text-xs font-bold text-slate-500 block">{currentSpeak.contextBn}</span>

                            {currentSpeak.partnerLineEn && (
                                <div className="rounded-2xl bg-[#FAF9F6] border border-slate-200 p-3.5 flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-[10px] font-black uppercase text-slate-400 block mb-0.5">Partner বলছে:</span>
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

                            <div className="rounded-2xl bg-slate-50/70 border border-slate-200 p-4 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold uppercase text-rose-600">
                                        এবার আপনার পালা (Mic চেপে ইংরেজিতে বলুন):
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => playAudio(currentSpeak.targetEn)}
                                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer active:scale-95"
                                    >
                                        <Volume2 size={12} /> মডেল শুনুন
                                    </button>
                                </div>
                                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">{currentSpeak.targetEn}</h3>
                                <p className="text-xs font-semibold text-slate-600">{currentSpeak.targetBn}</p>
                                <p className="text-[11px] font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3 py-1.5">
                                    🎯 Tips: {currentSpeak.tipBn}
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
                                        : speakResult ? '🎉 Unit সম্পন্ন করুন' : 'সম্পন্ন করুন →'}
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
                                Quiz Score: {quizCorrectCount}/{unit.translations.length} · মোট Mastery: {masteredKeys.length}/{totalPracticesCount}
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
                                <CheckCircle2 size={16} className="text-emerald-600" /> A1–C1 Course পাথে ফিরুন
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
