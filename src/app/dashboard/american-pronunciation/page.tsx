'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Download,
    FileText,
    Flame,
    Headphones,
    KeyRound,
    Lock,
    Menu,
    Mic,
    Pause,
    Play,
    RotateCcw,
    Search,
    SkipBack,
    SkipForward,
    Sparkles,
    Square,
    Target,
    Video,
    Volume2,
    X,
} from 'lucide-react';
import SmartBackLink from '../../../components/SmartBackLink';
import AmericanPronunciationPaymentSection from '../../../components/AmericanPronunciationPaymentSection';

interface ModuleIndexItem {
    id: string;
    order: number;
    title: string;
    phaseId: string;
    phaseLabel: string;
    phaseLabelBn: string;
    banglaTip: string;
    isFreeDemo: boolean;
    lessonCount: number;
    audioCount: number;
    videoCount: number;
    wordCount: number;
    sentenceCount: number;
    sampleWords: string[];
}

interface CourseIndexData {
    courseTitle: string;
    totalModules: number;
    totalPdfs: number;
    totalMp3s: number;
    totalMp4s: number;
    totalExtractedWords: number;
    totalExtractedSents: number;
    freeDemoCount: number;
    modules: ModuleIndexItem[];
}

interface AudioSyncCue {
    t: number;
    e: number;
    keys: string[];
    tab: PracticeTab;
}

interface AudioCaptionCue {
    t: number;
    e: number;
    text: string;
    kind: 'intro' | 'target' | 'coach';
    keys?: string[];
}

interface LessonItem {
    id: string;
    title: string;
    pdfR2Key: string;
    audioR2Key: string | null;
    audioTitle: string | null;
    lessonGoalBn?: string;
    rules: string[];
    rulesBn?: string[];
    minimalPairs: Array<{ left: string; right: string }>;
    practiceWords: string[];
    practiceSentences: string[];
    rawPreview: string;
    audioSync?: AudioSyncCue[];
    audioCaptions?: AudioCaptionCue[];
}

interface ModuleDetailData {
    id: string;
    order: number;
    folderName: string;
    title: string;
    phaseId: string;
    phaseLabel: string;
    phaseLabelBn: string;
    banglaTip: string;
    isFreeDemo: boolean;
    videos: Array<{ id: string; title: string; r2Key: string }>;
    lessons: LessonItem[];
    extraAudio: Array<{ title: string; audioR2Key: string }>;
}

type PracticeTab = 'practice' | 'sentences' | 'ear-quiz' | 'shadowing' | 'rules';

const PHASE_FILTERS = [
    { id: 'all', label: 'All (110)' },
    { id: 'phase-1', label: '1 · Consonants' },
    { id: 'phase-2', label: '2 · Blends & T-Flap' },
    { id: 'phase-3', label: '3 · Vowels & Schwa' },
    { id: 'phase-4', label: '4 · Fluency & Stress' },
];

const CDN_BASE = (
    process.env.NEXT_PUBLIC_AMERICAN_PRONUNCIATION_CDN_URL ||
    'https://raw.githubusercontent.com/munnastsc/learncarebd-nextjs/american-pron-media'
).replace(/\/$/, '');
const PROGRESS_KEY = 'learncare_american_pron_completed_v1';

function buildCdnUrl(key: string | null | undefined): string | null {
    if (!key) return null;
    const cleanKey = key.replace(/^\//, '');
    if (
        !process.env.NEXT_PUBLIC_AMERICAN_PRONUNCIATION_CDN_URL &&
        (cleanKey.startsWith('american-pronunciation/m001/') ||
            cleanKey.startsWith('american-pronunciation/m002/')) &&
        /\.(mp3|mp4)$/i.test(cleanKey)
    ) {
        return `/data/american-pronunciation/demo-media/${cleanKey.replace(/^american-pronunciation\//, '')}`;
    }
    return `${CDN_BASE}/${cleanKey}`;
}

function formatSec(sec: number): string {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
}

function speakAmerican(text: string, rate = 0.9, onEnd?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        if (onEnd) setTimeout(onEnd, 600);
        return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const usVoice = voices.find((v) => v.lang === 'en-US') || voices.find((v) => v.lang.startsWith('en'));
    if (usVoice) u.voice = usVoice;

    if (onEnd) {
        let done = false;
        const finish = () => {
            if (done) return;
            done = true;
            clearTimeout(safetyTimer);
            onEnd();
        };
        const wordCount = Math.max(1, text.trim().split(/\s+/).length);
        const safetyMs = Math.max(2500, Math.round((wordCount * 850) / Math.max(0.5, rate)));
        const safetyTimer = setTimeout(finish, safetyMs);
        u.onend = finish;
        u.onerror = finish;
    }
    window.speechSynthesis.speak(u);
}

function computeSpeechMatchPercent(target: string, spoken: string): number {
    const clean = (s: string) =>
        s
            .toLowerCase()
            .replace(/[^a-z0-9\s']/g, '')
            .split(/\s+/)
            .filter(Boolean);
    const tWords = clean(target);
    const sWords = new Set(clean(spoken));
    if (tWords.length === 0) return 0;
    let hits = 0;
    for (const w of tWords) {
        if (sWords.has(w)) hits++;
    }
    return Math.round((hits / tWords.length) * 100);
}

export default function AmericanPronunciationDashboardPage() {
    const [loading, setLoading] = useState(true);
    const [unlocked, setUnlocked] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [indexData, setIndexData] = useState<CourseIndexData | null>(null);
    const [selectedModId, setSelectedModId] = useState('m001');
    const [moduleCache, setModuleCache] = useState<Record<string, ModuleDetailData>>({});
    const [modLoading, setModLoading] = useState(false);

    const [phaseFilter, setPhaseFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    const [activeLessonIdx, setActiveLessonIdx] = useState(0);
    const [practiceTab, setPracticeTab] = useState<PracticeTab>('practice');
    const [completedIds, setCompletedIds] = useState<string[]>([]);
    const [topRulesOpen, setTopRulesOpen] = useState(true);

    // Live Cinema Stage & Audio Player state
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const nativeAudioRef = useRef<HTMLAudioElement | null>(null);
    const clipAudioRef = useRef<HTMLAudioElement | null>(null);
    const clipStopAtRef = useRef<number | null>(null);
    const clipRafRef = useRef<number | null>(null);

    const [audioState, setAudioState] = useState<'idle' | 'playing' | 'paused'>('idle');
    const [audioMode, setAudioMode] = useState<'none' | 'mp3' | 'guided'>('none');
    const [audioRate, setAudioRate] = useState<0.75 | 1.0>(1.0);
    const [activeSpeakLabel, setActiveSpeakLabel] = useState('');
    const [audioProgress, setAudioProgress] = useState<{ cur: number; dur: number }>({ cur: 0, dur: 0 });
    const [autoWordShift, setAutoWordShift] = useState(true);
    const [highlightedKeys, setHighlightedKeys] = useState<string[]>([]);
    const [liveStageState, setLiveStageState] = useState<{
        kind: 'idle' | 'intro' | 'coach' | 'target' | 'repeat';
        text: string;
        subtext?: string;
    }>({ kind: 'idle', text: '' });
    const [mp3ErrorMsg, setMp3ErrorMsg] = useState('');

    const setHighlightedItemKey = useCallback((k: string | null) => {
        setHighlightedKeys(k ? [k] : []);
    }, []);
    const isKeyHighlighted = useCallback((k: string) => highlightedKeys.includes(k), [highlightedKeys]);

    const guidedTokenRef = useRef(0);
    const guidedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const guidedQueueRef = useRef<Array<{ key: string; text: string; tab: PracticeTab }>>([]);
    const guidedIdxRef = useRef(0);
    const guidedRateRef = useRef<0.75 | 1.0>(1.0);
    const guidedPausedRef = useRef(false);

    // Ear Listening Quiz state
    const [earQuizSeed, setEarQuizSeed] = useState(0);
    const [earQuizPicked, setEarQuizPicked] = useState<string | null>(null);
    const [earQuizStreak, setEarQuizStreak] = useState(0);

    // AI Shadowing state
    const [shadowTarget, setShadowTarget] = useState('');
    const [shadowListening, setShadowListening] = useState(false);
    const [shadowHeard, setShadowHeard] = useState('');
    const [shadowScore, setShadowScore] = useState<number | null>(null);
    const recognitionRef = useRef<any>(null);

    // Voucher code redeem state
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [voucherCode, setVoucherCode] = useState('');
    const [voucherStatus, setVoucherStatus] = useState('');
    const [voucherBusy, setVoucherBusy] = useState(false);

    // Load saved progress + account entitlement + index catalog
    useEffect(() => {
        try {
            const raw = localStorage.getItem(PROGRESS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) setCompletedIds(parsed);
            }
            const params = new URLSearchParams(window.location.search);
            const m = params.get('mod');
            if (m) setSelectedModId(m);
        } catch {}

        Promise.all([
            fetch('/data/american-pronunciation/index.json').then((r) => (r.ok ? r.json() : null)),
            fetch('/api/account/me', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
        ])
            .then(([idxJson, acc]) => {
                if (idxJson) setIndexData(idxJson);
                if (acc?.loggedIn) {
                    const activeIds: string[] = acc.activeProductIds || [];
                    if (activeIds.includes('american_pronunciation')) {
                        setUnlocked(true);
                    }
                    const pendingPay = (acc.payments || []).some(
                        (p: any) => p.plan === 'american_pronunciation' && p.status === 'PENDING'
                    );
                    setIsPending(pendingPay);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const stopAllAudio = useCallback(() => {
        guidedTokenRef.current++;
        guidedPausedRef.current = false;
        if (guidedTimerRef.current) {
            clearTimeout(guidedTimerRef.current);
            guidedTimerRef.current = null;
        }
        if (clipRafRef.current !== null) {
            window.cancelAnimationFrame(clipRafRef.current);
            clipRafRef.current = null;
        }
        clipStopAtRef.current = null;
        if (clipAudioRef.current) {
            clipAudioRef.current.pause();
        }
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current = null;
        }
        if (nativeAudioRef.current) {
            nativeAudioRef.current.pause();
            nativeAudioRef.current.currentTime = 0;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        setAudioState('idle');
        setAudioMode('none');
        setActiveSpeakLabel('');
        setAudioProgress({ cur: 0, dur: 0 });
        setHighlightedKeys([]);
        setLiveStageState({ kind: 'idle', text: '' });
        setMp3ErrorMsg('');
    }, []);

    useEffect(() => {
        if (!indexData) return;
        const meta = indexData.modules.find((m) => m.id === selectedModId);
        if (!meta) return;
        if (!unlocked && !meta.isFreeDemo) return;
        if (moduleCache[selectedModId]) return;

        setModLoading(true);
        fetch(`/data/american-pronunciation/lessons/${selectedModId}.json`)
            .then((r) => (r.ok ? r.json() : null))
            .then((detail: ModuleDetailData | null) => {
                if (detail) {
                    setModuleCache((prev) => ({ ...prev, [selectedModId]: detail }));
                }
            })
            .catch(() => {})
            .finally(() => setModLoading(false));
    }, [indexData, selectedModId, unlocked, moduleCache]);

    const selectModule = (modId: string) => {
        stopAllAudio();
        setSelectedModId(modId);
        setActiveLessonIdx(0);
        setPracticeTab('practice');
        setEarQuizPicked(null);
        setEarQuizSeed(0);
        setShadowHeard('');
        setShadowScore(null);
        setMobileSidebarOpen(false);
        try {
            const url = new URL(window.location.href);
            url.searchParams.set('mod', modId);
            window.history.replaceState({}, '', url.pathname + url.search);
        } catch {}
    };

    const filteredModules = useMemo(() => {
        if (!indexData) return [];
        const q = searchQuery.trim().toLowerCase();
        return indexData.modules.filter((m) => {
            if (phaseFilter !== 'all' && m.phaseId !== phaseFilter) return false;
            if (!q) return true;
            return (
                m.title.toLowerCase().includes(q) ||
                m.phaseLabel.toLowerCase().includes(q) ||
                m.sampleWords.some((w) => w.toLowerCase().includes(q)) ||
                String(m.order).includes(q)
            );
        });
    }, [indexData, phaseFilter, searchQuery]);

    const currentMeta = useMemo(
        () => indexData?.modules.find((m) => m.id === selectedModId) || null,
        [indexData, selectedModId]
    );
    const canAccessCurrent = Boolean(unlocked || currentMeta?.isFreeDemo);
    const currentDetail = moduleCache[selectedModId] || null;
    const activeLesson = currentDetail?.lessons[activeLessonIdx] || currentDetail?.lessons[0] || null;
    const activeLessonMp3Url = buildCdnUrl(activeLesson?.audioR2Key);

    // Map every target key to its display label + paired counterpart for Live Cinema Stage
    const keyLabelMap = useMemo(() => {
        const map = new Map<string, { text: string; pairHint?: string }>();
        if (!activeLesson) return map;
        activeLesson.minimalPairs.forEach((p, idx) => {
            map.set(`pair-${idx}-left`, { text: p.left, pairHint: `vs ${p.right}` });
            map.set(`pair-${idx}-right`, { text: p.right, pairHint: `${p.left} vs` });
        });
        activeLesson.practiceWords.forEach((w, idx) => {
            if (!map.has(`word-${idx}`)) map.set(`word-${idx}`, { text: w });
        });
        activeLesson.practiceSentences.forEach((s, idx) => {
            map.set(`sent-${idx}`, { text: s });
        });
        return map;
    }, [activeLesson]);

    useEffect(() => {
        if (!activeLesson) return;
        const firstTarget =
            activeLesson.practiceSentences[0] ||
            activeLesson.practiceWords.slice(0, 3).join(', ') ||
            activeLesson.title;
        setShadowTarget(firstTarget);
        setShadowHeard('');
        setShadowScore(null);
        setEarQuizPicked(null);
    }, [activeLesson?.id]);

    const toggleModuleCompleted = (modId: string) => {
        setCompletedIds((prev) => {
            const next = prev.includes(modId) ? prev.filter((x) => x !== modId) : [...prev, modId];
            try {
                localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
            } catch {}
            return next;
        });
    };

    const buildLessonSequence = useCallback((lesson: LessonItem) => {
        const seq: Array<{ key: string; text: string; tab: PracticeTab }> = [];
        lesson.minimalPairs.forEach((p, idx) => {
            seq.push({ key: `pair-${idx}-left`, text: p.left, tab: 'practice' });
            seq.push({ key: `pair-${idx}-right`, text: p.right, tab: 'practice' });
        });
        lesson.practiceWords.forEach((w, idx) => {
            seq.push({ key: `word-${idx}`, text: w, tab: 'practice' });
        });
        lesson.practiceSentences.forEach((s, idx) => {
            seq.push({ key: `sent-${idx}`, text: s, tab: 'sentences' });
        });
        return seq;
    }, []);

    // Live 60fps Sync Engine: resolves spoken subtitle (intro/coach/target) OR "Repeat Now" gap + card highlight
    const syncStudioTime = useCallback(
        (curSec: number, lesson: LessonItem | null) => {
            if (!lesson) return;
            const syncList = lesson.audioSync || [];
            const capList = lesson.audioCaptions || [];

            // 1. Check exact spoken caption first if trainer is explaining intro or extra coaching
            let activeCap: AudioCaptionCue | null = null;
            for (let i = 0; i < capList.length; i++) {
                const c = capList[i];
                if (curSec >= c.t - 0.1 && curSec <= c.e + 0.12) {
                    activeCap = c;
                    break;
                }
            }

            // 2. Check active target cue
            let activeSync: AudioSyncCue | null = null;
            let lastFinishedSync: AudioSyncCue | null = null;
            let nextSync: AudioSyncCue | null = null;

            for (let i = 0; i < syncList.length; i++) {
                const cur = syncList[i];
                const nxt = i + 1 < syncList.length ? syncList[i + 1] : null;
                const winEnd = nxt ? Math.min(cur.e + 0.35, nxt.t - 0.04) : cur.e + 0.45;
                if (curSec >= cur.t - 0.08 && curSec < Math.max(cur.e, winEnd)) {
                    activeSync = cur;
                    break;
                }
                if (curSec >= Math.max(cur.e, winEnd)) {
                    lastFinishedSync = cur;
                    nextSync = nxt;
                }
            }

            if (activeSync) {
                const primaryKey = activeSync.keys[0];
                const info = keyLabelMap.get(primaryKey);
                const text = info?.text || activeCap?.text || lesson.title;
                setHighlightedKeys((prev) =>
                    prev.length === activeSync!.keys.length && prev.every((k, idx) => k === activeSync!.keys[idx])
                        ? prev
                        : activeSync!.keys
                );
                setLiveStageState({
                    kind: 'target',
                    text,
                    subtext: info?.pairHint ? `Minimal Pair (${info.pairHint})` : 'ভালো করে শুনুন',
                });
                if (autoWordShift && activeSync.tab !== 'rules' && activeSync.tab !== 'shadowing' && activeSync.tab !== 'ear-quiz') {
                    setPracticeTab((prevTab) =>
                        prevTab === 'ear-quiz' || prevTab === 'shadowing' || prevTab === 'rules' || prevTab === activeSync!.tab
                            ? prevTab
                            : activeSync!.tab
                    );
                }
                return;
            }

            // 3. Trainer intro or extra mid-lesson coaching talk
            if (activeCap && (activeCap.kind === 'intro' || activeCap.kind === 'coach')) {
                setHighlightedKeys((prev) => (prev.length === 0 ? prev : []));
                setLiveStageState({
                    kind: activeCap.kind,
                    text: activeCap.text,
                    subtext: activeCap.kind === 'intro' ? 'লেসনের ভূমিকা ও নির্দেশনা' : 'ট্রেইনারের টিপস',
                });
                return;
            }

            // 4. Repeat-After-Me Silence Beat right after a pronounced word/sentence
            const gapEnd = nextSync ? nextSync.t - 0.1 : (lastFinishedSync ? lastFinishedSync.e + 2.8 : 0);
            if (lastFinishedSync && curSec >= lastFinishedSync.e && curSec < gapEnd && gapEnd - lastFinishedSync.e >= 0.9) {
                const primaryKey = lastFinishedSync.keys[0];
                const info = keyLabelMap.get(primaryKey);
                const word = info?.text || '';
                setHighlightedKeys(lastFinishedSync.keys);
                if (word) {
                    setLiveStageState({
                        kind: 'repeat',
                        text: word,
                        subtext: '🎤 এখন আপনার পালা — ট্রেইনারের মতো জোরে উচ্চারণ করুন!',
                    });
                }
                return;
            }

            setHighlightedKeys((prev) => (prev.length === 0 ? prev : []));
            if (syncList.length > 0 && curSec < syncList[0].t) {
                setLiveStageState({
                    kind: 'intro',
                    text: activeCap?.text || lesson.title,
                    subtext: 'লেসন শুরু হচ্ছে — মনোযোগ দিয়ে শুনুন',
                });
            }
        },
        [autoWordShift, keyLabelMap]
    );

    useEffect(() => {
        if (audioMode !== 'mp3' || audioState !== 'playing') return;
        let rafId = 0;
        const tick = () => {
            const el = nativeAudioRef.current;
            if (el && !el.paused) {
                syncStudioTime(el.currentTime || 0, activeLesson);
            }
            rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
        return () => window.cancelAnimationFrame(rafId);
    }, [audioMode, audioState, activeLesson, syncStudioTime]);

    const primaryHighlightKey = highlightedKeys[0] || null;
    useEffect(() => {
        if (!primaryHighlightKey || !autoWordShift) return;
        const timer = window.setTimeout(() => {
            const el = document.querySelector(`[data-auto-key="${primaryHighlightKey}"]`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }, 30);
        return () => window.clearTimeout(timer);
    }, [primaryHighlightKey, autoWordShift]);

    const stepGuidedSequence = useCallback((token: number) => {
        if (token !== guidedTokenRef.current || guidedPausedRef.current) return;
        const queue = guidedQueueRef.current;
        const idx = guidedIdxRef.current;
        if (idx >= queue.length) {
            setAudioState('idle');
            setAudioMode('none');
            setActiveSpeakLabel('');
            setHighlightedItemKey(null);
            setLiveStageState({ kind: 'idle', text: '' });
            return;
        }
        const item = queue[idx];
        setHighlightedItemKey(item.key);
        setLiveStageState({
            kind: 'target',
            text: item.text,
            subtext: `Word ${idx + 1} / ${queue.length} · US Voice`,
        });
        setPracticeTab((prev) => (prev === 'ear-quiz' || prev === 'shadowing' || prev === 'rules' ? prev : item.tab));
        setActiveSpeakLabel(`${idx + 1}/${queue.length}: "${item.text.slice(0, 32)}${item.text.length > 32 ? '...' : ''}"`);

        speakAmerican(item.text, guidedRateRef.current, () => {
            if (token !== guidedTokenRef.current || guidedPausedRef.current) return;
            setLiveStageState({
                kind: 'repeat',
                text: item.text,
                subtext: '🎤 এবার নিজে বলুন...',
            });
            guidedTimerRef.current = setTimeout(() => {
                if (token !== guidedTokenRef.current || guidedPausedRef.current) return;
                guidedIdxRef.current = idx + 1;
                stepGuidedSequence(token);
            }, 650);
        });
    }, [setHighlightedItemKey]);

    const startGuidedReadAll = (lesson: LessonItem, rate: 0.75 | 1.0, startFromKey?: string) => {
        const seq = buildLessonSequence(lesson);
        if (seq.length === 0) return;
        stopAllAudio();
        const token = ++guidedTokenRef.current;
        guidedPausedRef.current = false;
        guidedQueueRef.current = seq;
        const foundIdx = startFromKey ? seq.findIndex((x) => x.key === startFromKey) : 0;
        guidedIdxRef.current = foundIdx >= 0 ? foundIdx : 0;
        guidedRateRef.current = rate;
        setAudioRate(rate);
        setAudioMode('guided');
        setAudioState('playing');
        stepGuidedSequence(token);
    };

    const playStudioItem = useCallback(
        (key: string, fallbackText: string, rate = 1.0) => {
            const syncList = activeLesson?.audioSync;
            const cueIdx = syncList ? syncList.findIndex((c) => c.keys.includes(key)) : -1;
            const cue = cueIdx >= 0 && syncList ? syncList[cueIdx] : null;
            const nextCue = cueIdx >= 0 && syncList && cueIdx + 1 < syncList.length ? syncList[cueIdx + 1] : null;

            setHighlightedKeys(cue ? cue.keys : [key]);
            setLiveStageState({
                kind: 'target',
                text: fallbackText,
                subtext: cue ? 'স্টুডিও অডিও ক্লিপ' : 'US Pronunciation',
            });

            guidedTokenRef.current++;
            guidedPausedRef.current = false;
            if (guidedTimerRef.current) {
                clearTimeout(guidedTimerRef.current);
                guidedTimerRef.current = null;
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            if (clipRafRef.current !== null) {
                window.cancelAnimationFrame(clipRafRef.current);
                clipRafRef.current = null;
            }

            if (nativeAudioRef.current && !nativeAudioRef.current.paused) {
                nativeAudioRef.current.pause();
                setAudioState('paused');
            }

            const clipEl = clipAudioRef.current;
            if (cue && activeLessonMp3Url && clipEl) {
                const startT = Math.max(0, cue.t - 0.03);
                const nextT = nextCue ? nextCue.t : cue.e + 0.15;
                const stopAt = Math.min(cue.e + 0.06, Math.max(startT + 0.28, nextT - 0.02));
                clipStopAtRef.current = stopAt;

                try {
                    const startClipPlayback = () => {
                        clipEl.playbackRate = rate;
                        clipEl.currentTime = startT;
                        const watch = () => {
                            const targetStop = clipStopAtRef.current;
                            if (!clipEl || targetStop === null || clipEl.paused) {
                                clipRafRef.current = null;
                                return;
                            }
                            if (clipEl.currentTime >= targetStop) {
                                clipEl.pause();
                                clipStopAtRef.current = null;
                                clipRafRef.current = null;
                                return;
                            }
                            clipRafRef.current = window.requestAnimationFrame(watch);
                        };
                        clipEl
                            .play()
                            .then(() => {
                                clipRafRef.current = window.requestAnimationFrame(watch);
                            })
                            .catch(() => {
                                speakAmerican(fallbackText, rate);
                            });
                    };

                    clipEl.pause();
                    if (clipEl.readyState >= 1) {
                        startClipPlayback();
                    } else {
                        clipEl.addEventListener('loadedmetadata', startClipPlayback, { once: true });
                        clipEl.load();
                    }
                    return;
                } catch {
                    speakAmerican(fallbackText, rate);
                    return;
                }
            }

            speakAmerican(fallbackText, rate);
        },
        [activeLesson, activeLessonMp3Url]
    );

    const playFromStudioKey = (key: string, rate: 0.75 | 1.0) => {
        const syncList = activeLesson?.audioSync;
        const cue = syncList?.find((c) => c.keys.includes(key));
        if (cue && nativeAudioRef.current && activeLessonMp3Url) {
            if (clipAudioRef.current && !clipAudioRef.current.paused) {
                clipAudioRef.current.pause();
            }
            guidedTokenRef.current++;
            guidedPausedRef.current = false;
            if (guidedTimerRef.current) {
                clearTimeout(guidedTimerRef.current);
                guidedTimerRef.current = null;
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            setMp3ErrorMsg('');
            setAudioRate(rate);
            const el = nativeAudioRef.current;
            el.playbackRate = rate;
            el.currentTime = Math.max(0, cue.t - 0.02);
            setAudioMode('mp3');
            setAudioState('playing');
            setActiveSpeakLabel(activeLesson?.audioTitle || activeLesson?.title || '');
            el.play().catch(() => {
                if (activeLesson) startGuidedReadAll(activeLesson, rate, key);
            });
            return;
        }
        if (activeLesson) startGuidedReadAll(activeLesson, rate, key);
    };

    const playLessonAudio = (lesson: LessonItem, rate: 0.75 | 1.0) => {
        const mp3Url = buildCdnUrl(lesson.audioR2Key);
        if (mp3Url && nativeAudioRef.current && lesson.audioSync && lesson.audioSync.length > 0) {
            if (clipAudioRef.current && !clipAudioRef.current.paused) {
                clipAudioRef.current.pause();
            }
            guidedTokenRef.current++;
            guidedPausedRef.current = false;
            if (guidedTimerRef.current) {
                clearTimeout(guidedTimerRef.current);
                guidedTimerRef.current = null;
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            setMp3ErrorMsg('');
            setAudioRate(rate);
            const el = nativeAudioRef.current;
            el.playbackRate = rate;
            setAudioMode('mp3');
            setAudioState('playing');
            setActiveSpeakLabel(lesson.audioTitle || lesson.title);
            el.play().catch(() => startGuidedReadAll(lesson, rate));
            return;
        }
        startGuidedReadAll(lesson, rate);
    };

    const jumpRelativeCue = (delta: -1 | 1) => {
        const syncList = activeLesson?.audioSync;
        if (!syncList || syncList.length === 0 || !nativeAudioRef.current || !activeLessonMp3Url) return;
        const curT = nativeAudioRef.current.currentTime || 0;
        let idx = syncList.findIndex((c) => curT >= c.t - 0.2 && curT <= c.e + 0.5);
        if (idx === -1) {
            idx = syncList.findIndex((c) => c.t > curT);
            if (idx === -1) idx = syncList.length - 1;
        }
        const nextIdx = Math.max(0, Math.min(syncList.length - 1, idx + delta));
        const target = syncList[nextIdx];
        nativeAudioRef.current.currentTime = Math.max(0, target.t - 0.02);
        syncStudioTime(target.t, activeLesson);
        if (nativeAudioRef.current.paused) {
            nativeAudioRef.current.play().catch(() => {});
            setAudioMode('mp3');
            setAudioState('playing');
        }
    };

    const togglePauseResume = () => {
        if (audioState === 'playing') {
            if (audioMode === 'guided') {
                guidedPausedRef.current = true;
                if (guidedTimerRef.current) {
                    clearTimeout(guidedTimerRef.current);
                    guidedTimerRef.current = null;
                }
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                }
            } else if (audioMode === 'mp3' && nativeAudioRef.current && !nativeAudioRef.current.paused) {
                nativeAudioRef.current.pause();
            } else if (audioRef.current && !audioRef.current.paused) {
                audioRef.current.pause();
            }
            setAudioState('paused');
        } else if (audioState === 'paused') {
            if (audioMode === 'guided') {
                guidedPausedRef.current = false;
                setAudioState('playing');
                stepGuidedSequence(guidedTokenRef.current);
                return;
            }
            if (audioMode === 'mp3' && nativeAudioRef.current) {
                nativeAudioRef.current.play().catch(() => {});
            } else if (audioRef.current) {
                audioRef.current.play().catch(() => {});
            }
            setAudioState('playing');
        }
    };

    // Ear Listening Quiz Generator (Minimal Pairs first, else Words)
    const earQuizItem = useMemo(() => {
        if (!activeLesson) return null;
        if (activeLesson.minimalPairs.length > 0) {
            const pIdx = earQuizSeed % activeLesson.minimalPairs.length;
            const pair = activeLesson.minimalPairs[pIdx];
            const pickRight = (earQuizSeed * 7 + pIdx) % 2 === 1;
            const key = pickRight ? `pair-${pIdx}-right` : `pair-${pIdx}-left`;
            const target = pickRight ? pair.right : pair.left;
            return {
                targetKey: key,
                targetText: target,
                options: [
                    { key: `pair-${pIdx}-left`, text: pair.left },
                    { key: `pair-${pIdx}-right`, text: pair.right },
                ],
                isMinimalPair: true,
            };
        }
        const words = activeLesson.practiceWords;
        if (words.length >= 2) {
            const wIdx = earQuizSeed % words.length;
            const target = words[wIdx];
            const distractors = words
                .map((w, i) => ({ w, i }))
                .filter((x) => x.i !== wIdx)
                .slice(0, 3);
            const opts = [{ key: `word-${wIdx}`, text: target }, ...distractors.map((d) => ({ key: `word-${d.i}`, text: d.w }))];
            opts.sort((a, b) => ((a.text.charCodeAt(0) + earQuizSeed) % 11) - ((b.text.charCodeAt(0) + earQuizSeed) % 11));
            return {
                targetKey: `word-${wIdx}`,
                targetText: target,
                options: opts,
                isMinimalPair: false,
            };
        }
        return null;
    }, [activeLesson, earQuizSeed]);

    const startShadowing = (targetText: string) => {
        setShadowTarget(targetText);
        setShadowHeard('');
        setShadowScore(null);

        if (typeof window === 'undefined') return;
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) {
            setShadowHeard('এই ব্রাউজারে Speech Recognition সাপোর্ট করছে না (Chrome ব্যবহার করুন)।');
            return;
        }

        try {
            if (recognitionRef.current) recognitionRef.current.stop();
        } catch {}

        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recognitionRef.current = rec;
        setShadowListening(true);

        rec.onresult = (evt: any) => {
            const transcript = evt.results?.[0]?.[0]?.transcript || '';
            setShadowHeard(transcript);
            setShadowScore(computeSpeechMatchPercent(targetText, transcript));
        };
        rec.onerror = () => {
            setShadowHeard('ভয়েস ধরা যায়নি — মাইক্রোফোন অনুমতি দিয়ে আবার চেষ্টা করুন।');
            setShadowListening(false);
        };
        rec.onend = () => {
            setShadowListening(false);
        };
        rec.start();
    };

    const redeemVoucher = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!voucherCode.trim()) return;
        setVoucherBusy(true);
        setVoucherStatus('');
        try {
            const res = await fetch('/api/account/redeem', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: voucherCode.trim(), productId: 'american_pronunciation' }),
            });
            const data = await res.json();
            if (!res.ok) {
                setVoucherStatus(data.error || 'কোড সঠিক নয়।');
                return;
            }
            setUnlocked(true);
            setVoucherStatus('🎉 কোড সফলভাবে অ্যাক্টিভেট হয়েছে!');
        } catch {
            setVoucherStatus('নেটওয়ার্ক সমস্যা হয়েছে।');
        } finally {
            setVoucherBusy(false);
        }
    };

    if (loading || !indexData) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center gap-3 text-slate-700">
                <div className="w-9 h-9 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-semibold text-slate-600">
                    American Pronunciation Practice স্টুডিও লোড হচ্ছে...
                </p>
            </div>
        );
    }

    const currentIndexPos = indexData.modules.findIndex((m) => m.id === selectedModId);
    const prevMod = currentIndexPos > 0 ? indexData.modules[currentIndexPos - 1] : null;
    const nextMod =
        currentIndexPos >= 0 && currentIndexPos < indexData.modules.length - 1
            ? indexData.modules[currentIndexPos + 1]
            : null;
    const completionPct = Math.round((completedIds.length / indexData.totalModules) * 100);

    return (
        <div className={`min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col ${audioState !== 'idle' ? 'pb-28' : 'pb-10'}`}>
            {/* Studio Top Ribbon */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(true)}
                        className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                        aria-label="Open module list"
                    >
                        <Menu size={18} />
                    </button>

                    <SmartBackLink
                        fallbackHref="/courses/american-pronunciation-practice"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shrink-0"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">ফিরে যান</span>
                    </SmartBackLink>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            {unlocked ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 uppercase">
                                    <CheckCircle2 size={11} /> Lifetime Active
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                    Free 3 Modules Demo
                                </span>
                            )}
                        </div>
                        <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            American Pronunciation Studio ({indexData.totalModules} Modules)
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-semibold">
                        <span className="text-slate-500">অগ্রগতি:</span>
                        <span className="text-slate-900 font-bold">
                            {completedIds.length}/{indexData.totalModules} ({completionPct}%)
                        </span>
                    </div>

                    {!unlocked && (
                        <button
                            type="button"
                            onClick={() => setShowCheckoutModal(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 text-xs font-bold shadow-xs transition cursor-pointer"
                        >
                            আনলক ৳২৯৯
                        </button>
                    )}
                </div>
            </header>

            {/* Main 2-Column Interactive Video Classroom */}
            <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 grid lg:grid-cols-12 gap-6 items-start">
                {/* Left Sidebar: 110 Modules Navigation */}
                <aside
                    className={`${
                        mobileSidebarOpen ? 'fixed inset-0 z-50 bg-black/45 flex' : 'hidden lg:block lg:col-span-4'
                    }`}
                    onClick={() => mobileSidebarOpen && setMobileSidebarOpen(false)}
                >
                    <div
                        className="w-80 sm:w-96 lg:w-full bg-white lg:rounded-2xl border border-slate-200 shadow-lg lg:shadow-2xs p-4 flex flex-col gap-3 h-full lg:h-auto lg:max-h-[calc(100vh-5.5rem)] lg:sticky lg:top-16"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-bold text-slate-900">
                                কোর্স মডিউল ({indexData.totalModules})
                            </h2>
                            {mobileSidebarOpen && (
                                <button
                                    type="button"
                                    onClick={() => setMobileSidebarOpen(false)}
                                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="খুঁজুন (th, flap, schwa, linking)..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs font-medium outline-none focus:bg-white focus:border-slate-400"
                            />
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {PHASE_FILTERS.map((pf) => (
                                <button
                                    key={pf.id}
                                    type="button"
                                    onClick={() => setPhaseFilter(pf.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                                        phaseFilter === pf.id
                                            ? 'bg-slate-900 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {pf.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                            {filteredModules.map((mod) => {
                                const isSel = mod.id === selectedModId;
                                const isLocked = !unlocked && !mod.isFreeDemo;
                                const isDone = completedIds.includes(mod.id);
                                return (
                                    <button
                                        key={mod.id}
                                        type="button"
                                        onClick={() => selectModule(mod.id)}
                                        className={`w-full text-left px-3 py-2.5 transition flex items-start justify-between gap-2 cursor-pointer ${
                                            isSel
                                                ? 'bg-rose-50/50 border-l-4 border-l-red-600'
                                                : 'hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                                                <span>#{String(mod.order).padStart(3, '0')}</span>
                                                {mod.isFreeDemo && (
                                                    <span className="rounded bg-emerald-50 text-emerald-700 px-1.5 py-0.2 font-bold">
                                                        FREE
                                                    </span>
                                                )}
                                                {mod.videoCount > 0 && <span>🎥</span>}
                                            </div>
                                            <p className={`text-xs font-bold truncate mt-0.5 ${isSel ? 'text-slate-900' : 'text-slate-800'}`}>
                                                {mod.title}
                                            </p>
                                            <p className="text-[11px] text-slate-500 mt-0.5">
                                                {mod.lessonCount} Lessons · {mod.wordCount + mod.sentenceCount} Drills
                                            </p>
                                        </div>

                                        <div className="shrink-0 pt-1">
                                            {isDone ? (
                                                <CheckCircle2 size={15} className="text-emerald-600" />
                                            ) : isLocked ? (
                                                <Lock size={14} className="text-slate-400" />
                                            ) : (
                                                <ChevronRight size={15} className="text-slate-400" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </aside>

                {/* Right Main Interactive Classroom */}
                <main className="lg:col-span-8 space-y-5 min-w-0">
                    {!canAccessCurrent && currentMeta ? (
                        <div className="space-y-6">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-4 shadow-2xs">
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
                                    <Lock size={24} />
                                </div>
                                <div className="space-y-1.5 max-w-xl mx-auto">
                                    <span className="text-[11px] font-bold uppercase text-rose-600">
                                        Module #{String(currentMeta.order).padStart(3, '0')} · {currentMeta.phaseLabel}
                                    </span>
                                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                                        {currentMeta.title}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                        {currentMeta.banglaTip}
                                    </p>
                                </div>

                                {isPending ? (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900 max-w-lg mx-auto">
                                        ⏳ আপনার ৳২৯৯ পেমেন্ট রিকোয়েস্টটি যাচাই চলছে। কনফার্ম হলেই সব ১১০টি মডিউল আনলক হবে।
                                    </div>
                                ) : (
                                    <div className="space-y-3 pt-1">
                                        <p className="text-xs text-slate-600">
                                            প্রথম ৩টি মডিউল সম্পূর্ণ ফ্রি। বাকি সব ১০৭টি মডিউল, ৩৬৫ অডিও ও ৭১ ভিডিও আনলক করুন:
                                        </p>
                                        <div className="flex flex-wrap justify-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setShowCheckoutModal(true)}
                                                className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer"
                                            >
                                                মাত্র ৳২৯৯ দিয়ে Lifetime আনলক →
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => selectModule('m001')}
                                                className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 px-5 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer"
                                            >
                                                ফ্রি ডেমো মডিউল দেখুন
                                            </button>
                                        </div>

                                        <form onSubmit={redeemVoucher} className="max-w-sm mx-auto pt-3 flex gap-2">
                                            <div className="relative flex-1">
                                                <KeyRound size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="text"
                                                    value={voucherCode}
                                                    onChange={(e) => setVoucherCode(e.target.value)}
                                                    placeholder="Access / Voucher Code"
                                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs font-semibold uppercase outline-none focus:border-slate-400"
                                                />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={voucherBusy}
                                                className="rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-bold hover:bg-slate-800"
                                            >
                                                {voucherBusy ? '...' : 'Unlock'}
                                            </button>
                                        </form>
                                        {voucherStatus && (
                                            <p className="text-xs font-semibold text-red-700">{voucherStatus}</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <AmericanPronunciationPaymentSection onUnlocked={() => setUnlocked(true)} />
                        </div>
                    ) : modLoading || !currentDetail ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
                            <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" />
                            <p className="text-xs font-semibold text-slate-600">মডিউল ডেটা লোড হচ্ছে...</p>
                        </div>
                    ) : (
                        <>
                            {/* Module Header + Lesson Switcher */}
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="space-y-1">
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-wide">
                                            Module #{String(currentDetail.order).padStart(3, '0')} · {currentDetail.phaseLabelBn}
                                        </span>
                                        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                                            {currentDetail.title}
                                        </h2>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => toggleModuleCompleted(currentDetail.id)}
                                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                            completedIds.includes(currentDetail.id)
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                        }`}
                                    >
                                        <CheckCircle2 size={14} />
                                        {completedIds.includes(currentDetail.id) ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন মার্ক করুন'}
                                    </button>
                                </div>

                                {currentDetail.lessons.length > 1 && (
                                    <div className="space-y-2 pt-2 border-t border-slate-100">
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                                            এই মডিউলের লেসন ({currentDetail.lessons.length}টি)
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {currentDetail.lessons.map((l, idx) => (
                                                <button
                                                    key={l.id}
                                                    type="button"
                                                    onClick={() => {
                                                        stopAllAudio();
                                                        setActiveLessonIdx(idx);
                                                    }}
                                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                                        idx === activeLessonIdx
                                                            ? 'bg-slate-900 text-white shadow-2xs'
                                                            : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    {idx + 1}. {l.title}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Mouth-Position Videos Section */}
                                {currentDetail.videos.length > 0 && (
                                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                                        <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                            <Video size={14} className="text-red-600" />
                                            Mouth &amp; Tongue Video Demo ({currentDetail.videos.length})
                                        </p>
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            {currentDetail.videos.map((v) => {
                                                const vUrl = buildCdnUrl(v.r2Key);
                                                return (
                                                    <div
                                                        key={v.id}
                                                        className="rounded-xl border border-slate-200 bg-slate-900 text-white p-3 space-y-2"
                                                    >
                                                        <p className="text-xs font-semibold text-slate-200 truncate">
                                                            🎥 {v.title}
                                                        </p>
                                                        {vUrl && (
                                                            <video
                                                                controls
                                                                preload="metadata"
                                                                playsInline
                                                                src={vUrl}
                                                                className="w-full rounded-lg max-h-52 bg-black"
                                                            />
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* Active Lesson Classroom Workspace */}
                            {activeLesson && (
                                <section className="space-y-5">
                                    {/* TOP CLICKABLE LESSON GOAL & BANGLA RULES PANEL */}
                                    <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                                        <button
                                            type="button"
                                            onClick={() => setTopRulesOpen((o) => !o)}
                                            className="w-full px-5 py-3.5 bg-slate-50/70 hover:bg-slate-50 flex items-center justify-between gap-3 text-left cursor-pointer transition border-b border-slate-100"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 text-rose-700 px-2 py-0.5 text-[11px] font-bold">
                                                        🎯 বাংলায় লেসন গাইড ও নিয়ম
                                                    </span>
                                                    <span className="text-xs font-semibold text-slate-500">
                                                        (পড়তে ক্লিক করুন — এখানে কী শিখানো হচ্ছে)
                                                    </span>
                                                </div>
                                                <p className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                                                    {activeLesson.lessonGoalBn || currentDetail.banglaTip}
                                                </p>
                                            </div>
                                            {topRulesOpen ? (
                                                <ChevronUp size={18} className="text-slate-500 shrink-0" />
                                            ) : (
                                                <ChevronDown size={18} className="text-slate-500 shrink-0" />
                                            )}
                                        </button>

                                        {topRulesOpen && (
                                            <div className="p-4 sm:p-5 space-y-3 bg-white">
                                                <div className="rounded-xl bg-slate-50 border border-slate-200 border-l-4 border-l-red-600 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                                    <strong className="text-slate-900 font-bold">মুখ ও জিহ্বার পজিশন: </strong>
                                                    {currentDetail.banglaTip}
                                                </div>

                                                {activeLesson.rules.length > 0 && (
                                                    <div className="grid sm:grid-cols-2 gap-3">
                                                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                                                            <p className="text-xs font-bold text-slate-900">
                                                                🇧🇩 বাংলায় সহজ ব্যাখ্যা
                                                            </p>
                                                            <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                                                                {(activeLesson.rulesBn && activeLesson.rulesBn.length > 0
                                                                    ? activeLesson.rulesBn
                                                                    : [activeLesson.lessonGoalBn || currentDetail.banglaTip]
                                                                ).map((rb, i) => (
                                                                    <li key={i} className="flex items-start gap-1.5">
                                                                        <span className="text-red-600 font-bold">•</span>
                                                                        <span>{rb}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                                                            <p className="text-xs font-bold text-slate-700">
                                                                📖 মূল PDF Rule (English)
                                                            </p>
                                                            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                                                                {activeLesson.rules.map((r, rIdx) => (
                                                                    <li key={rIdx}>{r}</li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPracticeTab('rules')}
                                                        className="text-xs font-semibold text-slate-600 hover:text-red-600 cursor-pointer"
                                                    >
                                                        📄 পূর্ণাঙ্গ PDF শিট প্রিভিউ দেখুন →
                                                    </button>
                                                    {buildCdnUrl(activeLesson.pdfR2Key) && (
                                                        <a
                                                            href={buildCdnUrl(activeLesson.pdfR2Key) || '#'}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 px-3 py-1.5 text-xs font-semibold transition"
                                                        >
                                                            <Download size={13} /> মূল PDF ডাউনলোড
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* CINEMA VIDEO-STYLE LIVE SYNC STAGE (Single Unified Studio Player) */}
                                    <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 shadow-md border border-slate-800 space-y-4">
                                        {/* Stage Top Strip */}
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-400 uppercase tracking-wide">
                                                    <span className={`w-2 h-2 rounded-full ${audioState === 'playing' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                                                    Interactive Video-Style Audio Stage
                                                </span>
                                                <h3 className="text-base sm:text-lg font-bold text-white truncate mt-0.5">
                                                    {activeLesson.title}
                                                </h3>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const nextRate: 0.75 | 1.0 = audioRate === 1.0 ? 0.75 : 1.0;
                                                        setAudioRate(nextRate);
                                                        guidedRateRef.current = nextRate;
                                                        if (nativeAudioRef.current) nativeAudioRef.current.playbackRate = nextRate;
                                                    }}
                                                    className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-1.5 text-xs font-bold text-amber-300 cursor-pointer"
                                                    title="Audio গতি"
                                                >
                                                    {audioRate === 0.75 ? '🐢 0.75x' : '🐇 1.0x'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setAutoWordShift((v) => !v)}
                                                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer transition ${
                                                        autoWordShift
                                                            ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                                                            : 'border-white/15 bg-white/5 text-slate-400'
                                                    }`}
                                                >
                                                    🎯 Auto-Shift: {autoWordShift ? 'ON' : 'OFF'}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Live Centered Teleprompter Screen */}
                                        <div className="rounded-xl bg-slate-950/90 border border-slate-800 px-4 py-6 sm:py-8 text-center min-h-[145px] flex flex-col items-center justify-center gap-2">
                                            {liveStageState.kind === 'idle' ? (
                                                <>
                                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                                        শব্দের সাথে লাইভ স্ক্রিন সিঙ্ক
                                                    </p>
                                                    <p className="text-lg sm:text-2xl font-bold text-slate-100 max-w-2xl leading-snug">
                                                        {activeLesson.minimalPairs[0]
                                                            ? `${activeLesson.minimalPairs[0].left}  ⚡  ${activeLesson.minimalPairs[0].right}`
                                                            : activeLesson.practiceWords[0] ||
                                                              activeLesson.practiceSentences[0] ||
                                                              activeLesson.title}
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => playLessonAudio(activeLesson, audioRate)}
                                                        className="mt-2 inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-xs sm:text-sm font-bold shadow-sm cursor-pointer transition"
                                                    >
                                                        <Play size={15} fill="currentColor" /> ভিডিও-স্টাইল ক্লাস শুরু করুন
                                                    </button>
                                                </>
                                            ) : liveStageState.kind === 'intro' || liveStageState.kind === 'coach' ? (
                                                <>
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-0.5 text-[11px] font-bold text-amber-300">
                                                        🎙️ {liveStageState.subtext || 'ট্রেইনার বলছেন'}
                                                    </span>
                                                    <p className="text-base sm:text-xl font-semibold text-slate-100 max-w-2xl leading-relaxed">
                                                        “{liveStageState.text}”
                                                    </p>
                                                </>
                                            ) : liveStageState.kind === 'repeat' ? (
                                                <>
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-0.5 text-[11px] font-bold text-emerald-300 animate-pulse">
                                                        {liveStageState.subtext}
                                                    </span>
                                                    <p className="text-2xl sm:text-4xl font-bold text-emerald-300 tracking-tight max-w-2xl leading-snug">
                                                        {liveStageState.text}
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/30 border border-red-400/50 px-3 py-0.5 text-[11px] font-bold text-rose-200">
                                                        🔊 {liveStageState.subtext || 'শুনুন'}
                                                    </span>
                                                    <p className="text-2xl sm:text-4xl font-bold text-white tracking-tight max-w-2xl leading-snug">
                                                        {liveStageState.text}
                                                    </p>
                                                </>
                                            )}
                                        </div>

                                        {/* Integrated Scrubber + Controls */}
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => jumpRelativeCue(-1)}
                                                    disabled={!activeLesson.audioSync?.length}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 px-3 py-2 text-xs font-semibold cursor-pointer"
                                                    title="আগের শব্দ"
                                                >
                                                    <SkipBack size={14} /> আগের
                                                </button>
                                                {audioState === 'idle' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => playLessonAudio(activeLesson, audioRate)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                                                    >
                                                        <Play size={14} fill="currentColor" /> Play Class
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={togglePauseResume}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2 text-xs font-bold cursor-pointer"
                                                    >
                                                        {audioState === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                                                        {audioState === 'paused' ? 'Resume' : 'Pause'}
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => jumpRelativeCue(1)}
                                                    disabled={!activeLesson.audioSync?.length}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 px-3 py-2 text-xs font-semibold cursor-pointer"
                                                    title="পরের শব্দ"
                                                >
                                                    পরের <SkipForward size={14} />
                                                </button>
                                                {audioState !== 'idle' && (
                                                    <button
                                                        type="button"
                                                        onClick={stopAllAudio}
                                                        className="inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-2 text-xs font-semibold cursor-pointer"
                                                    >
                                                        <Square size={12} /> Stop
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => startGuidedReadAll(activeLesson, audioRate)}
                                                    className="ml-auto inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 cursor-pointer"
                                                    title="অতিরিক্ত কথা ছাড়া শুধু শব্দ/বাক্য একটানা শুনুন"
                                                >
                                                    <Volume2 size={13} /> শুধু Words Play
                                                </button>
                                            </div>

                                            {activeLessonMp3Url && (
                                                <>
                                                    <audio
                                                        key={activeLessonMp3Url}
                                                        ref={nativeAudioRef}
                                                        controls
                                                        preload="metadata"
                                                        src={activeLessonMp3Url}
                                                        onPlay={() => {
                                                            guidedTokenRef.current++;
                                                            guidedPausedRef.current = false;
                                                            if (guidedTimerRef.current) {
                                                                clearTimeout(guidedTimerRef.current);
                                                                guidedTimerRef.current = null;
                                                            }
                                                            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                                                                window.speechSynthesis.cancel();
                                                            }
                                                            if (nativeAudioRef.current) {
                                                                nativeAudioRef.current.playbackRate = audioRate;
                                                            }
                                                            setAudioMode('mp3');
                                                            setAudioState('playing');
                                                            setActiveSpeakLabel(activeLesson.audioTitle || activeLesson.title);
                                                        }}
                                                        onPause={() => {
                                                            if (
                                                                nativeAudioRef.current &&
                                                                !nativeAudioRef.current.ended &&
                                                                audioMode === 'mp3'
                                                            ) {
                                                                setAudioState('paused');
                                                            }
                                                        }}
                                                        onTimeUpdate={() => {
                                                            const el = nativeAudioRef.current;
                                                            if (!el) return;
                                                            const cur = el.currentTime || 0;
                                                            setAudioProgress({ cur, dur: el.duration || 0 });
                                                            syncStudioTime(cur, activeLesson);
                                                        }}
                                                        onEnded={() => {
                                                            setAudioState('idle');
                                                            setAudioMode('none');
                                                            setHighlightedKeys([]);
                                                            setLiveStageState({ kind: 'idle', text: '' });
                                                            setAudioProgress({ cur: 0, dur: 0 });
                                                        }}
                                                        onError={() => {
                                                            setMp3ErrorMsg('স্টুডিও MP3 লোড হচ্ছে না — ডানপাশের "শুধু Words Play" ব্যবহার করুন।');
                                                        }}
                                                        className="w-full h-9 rounded-lg"
                                                    />
                                                    <audio
                                                        key={`${activeLessonMp3Url}-clip`}
                                                        ref={clipAudioRef}
                                                        preload="auto"
                                                        src={activeLessonMp3Url}
                                                        className="hidden"
                                                    />
                                                </>
                                            )}
                                            {mp3ErrorMsg && <p className="text-xs font-semibold text-amber-300">{mp3ErrorMsg}</p>}
                                        </div>
                                    </div>

                                    {/* Interactive Sub-Tabs */}
                                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
                                        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
                                            {[
                                                { id: 'practice', label: `🔤 Words & Pairs (${activeLesson.practiceWords.length})` },
                                                { id: 'sentences', label: `💬 Sentences (${activeLesson.practiceSentences.length})` },
                                                { id: 'ear-quiz', label: '🎯 Ear Quiz (শুনুন ও ধরুন)' },
                                                { id: 'shadowing', label: '🎙️ AI Speaking' },
                                                { id: 'rules', label: '📖 Rules & PDF Sheet' },
                                            ].map((tb) => (
                                                <button
                                                    key={tb.id}
                                                    type="button"
                                                    onClick={() => setPracticeTab(tb.id as PracticeTab)}
                                                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                                        practiceTab === tb.id
                                                            ? 'bg-slate-900 text-white shadow-2xs'
                                                            : 'text-slate-600 hover:text-slate-900'
                                                    }`}
                                                >
                                                    {tb.label}
                                                </button>
                                            ))}
                                        </div>

                                        {/* TAB 1: Minimal Pairs & Words */}
                                        {practiceTab === 'practice' && (
                                            <div className="space-y-5">
                                                {activeLesson.minimalPairs.length > 0 && (
                                                    <div className="space-y-2.5">
                                                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                                            Minimal Pairs (ট্যাপ করে দুটি শব্দের উচ্চারণ পার্থক্য শুনুন)
                                                        </h4>
                                                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                                            {activeLesson.minimalPairs.map((pair, pIdx) => {
                                                                const lKey = `pair-${pIdx}-left`;
                                                                const rKey = `pair-${pIdx}-right`;
                                                                return (
                                                                    <div
                                                                        key={`${pair.left}-${pair.right}-${pIdx}`}
                                                                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-2 flex items-center justify-between gap-2"
                                                                    >
                                                                        <button
                                                                            type="button"
                                                                            data-auto-key={lKey}
                                                                            onClick={() => playStudioItem(lKey, pair.left, 0.9)}
                                                                            className={`flex-1 rounded-lg border py-2 px-2.5 text-center text-sm font-bold transition cursor-pointer ${
                                                                                isKeyHighlighted(lKey)
                                                                                    ? 'border-red-600 bg-red-600 text-white ring-2 ring-red-200 shadow-xs'
                                                                                    : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-900'
                                                                            }`}
                                                                        >
                                                                            🔊 {pair.left}
                                                                        </button>
                                                                        <span className="text-[10px] font-bold text-slate-400">VS</span>
                                                                        <button
                                                                            type="button"
                                                                            data-auto-key={rKey}
                                                                            onClick={() => playStudioItem(rKey, pair.right, 0.9)}
                                                                            className={`flex-1 rounded-lg border py-2 px-2.5 text-center text-sm font-bold transition cursor-pointer ${
                                                                                isKeyHighlighted(rKey)
                                                                                    ? 'border-red-600 bg-red-600 text-white ring-2 ring-red-200 shadow-xs'
                                                                                    : 'bg-white hover:bg-rose-50 border-slate-200 text-red-700'
                                                                            }`}
                                                                        >
                                                                            🔊 {pair.right}
                                                                        </button>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="space-y-2.5">
                                                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                                        Practice Words &amp; Phrases (যেকোনোটিতে ট্যাপ করলে শুনবেন)
                                                    </h4>
                                                    {activeLesson.practiceWords.length === 0 ? (
                                                        <p className="text-xs text-slate-500">
                                                            এই লেসনে মূলত বাক্য ও নিয়ম রয়েছে — উপরের <strong>Sentences</strong> বা <strong>Rules</strong> ট্যাব দেখুন।
                                                        </p>
                                                    ) : (
                                                        <div className="flex flex-wrap gap-2">
                                                            {activeLesson.practiceWords.map((w, wIdx) => {
                                                                const wKey = `word-${wIdx}`;
                                                                const isHi = isKeyHighlighted(wKey);
                                                                return (
                                                                    <button
                                                                        key={`${w}-${wIdx}`}
                                                                        type="button"
                                                                        data-auto-key={wKey}
                                                                        onClick={() => playStudioItem(wKey, w, 0.9)}
                                                                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                                                                            isHi
                                                                                ? 'border-red-600 bg-red-600 text-white ring-2 ring-red-200 shadow-xs'
                                                                                : 'border-slate-200 bg-slate-50/70 hover:border-slate-400 hover:bg-white text-slate-900'
                                                                        }`}
                                                                    >
                                                                        <Volume2 size={13} className={isHi ? 'text-white' : 'text-red-600'} />
                                                                        {w}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* TAB 2: Practice Sentences */}
                                        {practiceTab === 'sentences' && (
                                            <div className="space-y-3">
                                                {activeLesson.practiceSentences.length === 0 ? (
                                                    <p className="text-xs text-slate-500">
                                                        এই PDF লেসনে আলাদা বাক্য নেই — Words &amp; Minimal Pairs এবং Rules ট্যাব অনুশীলন করুন।
                                                    </p>
                                                ) : (
                                                    activeLesson.practiceSentences.map((sent, sIdx) => {
                                                        const sKey = `sent-${sIdx}`;
                                                        const isHi = isKeyHighlighted(sKey);
                                                        return (
                                                            <div
                                                                key={sIdx}
                                                                data-auto-key={sKey}
                                                                className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                                                                    isHi
                                                                        ? 'border-red-600 bg-rose-50/50 ring-2 ring-red-200'
                                                                        : 'border-slate-200 bg-slate-50/60'
                                                                }`}
                                                            >
                                                                <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                                                                    <span className="text-red-600 font-bold mr-2">{sIdx + 1}.</span>
                                                                    {sent}
                                                                </p>
                                                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => playStudioItem(sKey, sent, 0.75)}
                                                                        className="rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                                                                    >
                                                                        🐢 0.75x
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => playStudioItem(sKey, sent, 1.0)}
                                                                        className="rounded-lg bg-slate-900 text-white hover:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                                                                    >
                                                                        ▶ শুনুন
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => playFromStudioKey(sKey, audioRate)}
                                                                        className="rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                                                                    >
                                                                        ⏭ এখান থেকে
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setPracticeTab('shadowing');
                                                                            setShadowTarget(sent);
                                                                            setShadowHeard('');
                                                                            setShadowScore(null);
                                                                        }}
                                                                        className="rounded-lg bg-red-600 text-white hover:bg-red-700 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                                                                    >
                                                                        🎙️ বলুন
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        )}

                                        {/* TAB 3: Interactive Listening Ear Quiz (No Boredom Minimal Pair Game!) */}
                                        {practiceTab === 'ear-quiz' && (
                                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <span className="text-[11px] font-bold uppercase text-rose-600">
                                                            Ear Training Challenge
                                                        </span>
                                                        <h4 className="text-base font-bold text-slate-900">
                                                            শুনুন — আমি কোন শব্দটি উচ্চারণ করলাম?
                                                        </h4>
                                                    </div>
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-bold text-slate-800">
                                                        <Flame size={14} className="text-orange-500" /> Streak: {earQuizStreak}
                                                    </span>
                                                </div>

                                                {earQuizItem ? (
                                                    <div className="space-y-4">
                                                        <div className="flex justify-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => playStudioItem(earQuizItem.targetKey, earQuizItem.targetText, 0.9)}
                                                                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-red-600 text-white px-6 py-3.5 text-sm font-bold shadow-sm transition cursor-pointer"
                                                            >
                                                                <Volume2 size={18} /> শব্দটি শুনুন (Click to Listen)
                                                            </button>
                                                        </div>

                                                        <div className={`grid gap-3 ${earQuizItem.options.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
                                                            {earQuizItem.options.map((opt) => {
                                                                const picked = earQuizPicked === opt.text;
                                                                const isRight = opt.text === earQuizItem.targetText;
                                                                const answered = earQuizPicked !== null;
                                                                let cls = 'bg-white border-slate-200 hover:border-slate-400 text-slate-900';
                                                                if (answered && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200';
                                                                else if (answered && picked && !isRight) cls = 'bg-rose-50 border-rose-500 text-rose-900';

                                                                return (
                                                                    <button
                                                                        key={opt.key + opt.text}
                                                                        type="button"
                                                                        disabled={answered}
                                                                        onClick={() => {
                                                                            setEarQuizPicked(opt.text);
                                                                            if (opt.text === earQuizItem.targetText) {
                                                                                setEarQuizStreak((s) => s + 1);
                                                                            } else {
                                                                                setEarQuizStreak(0);
                                                                            }
                                                                        }}
                                                                        className={`rounded-xl border p-4 text-center text-base font-bold transition cursor-pointer ${cls}`}
                                                                    >
                                                                        {opt.text}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>

                                                        {earQuizPicked !== null && (
                                                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-slate-200 p-3.5">
                                                                <p className="text-xs sm:text-sm font-semibold text-slate-800">
                                                                    {earQuizPicked === earQuizItem.targetText
                                                                        ? `✓ একদম ঠিক ধরেছেন! শব্দটি ছিল “${earQuizItem.targetText}”।`
                                                                        : `✗ সঠিক উত্তর: “${earQuizItem.targetText}” — আরেকবার শুনে পার্থক্য বুঝে নিন।`}
                                                                </p>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEarQuizPicked(null);
                                                                        setEarQuizSeed((s) => s + 1);
                                                                    }}
                                                                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                                                                >
                                                                    পরের প্রশ্ন →
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-slate-500">
                                                        এই লেসনে কুইজের জন্য কমপক্ষে ২টি শব্দ প্রয়োজন। অন্য লেসন চেষ্টা করুন।
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {/* TAB 4: AI Voice Shadowing */}
                                        {practiceTab === 'shadowing' && (
                                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                                                <div>
                                                    <span className="text-[11px] font-bold uppercase text-rose-600">
                                                        AI American Accent Mirror
                                                    </span>
                                                    <h4 className="text-base font-bold text-slate-900 mt-0.5">
                                                        নিচের বাক্য বা শব্দটি শুনে মাইক্রোফোনে একইভাবে বলুন
                                                    </h4>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                                                    <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                                                        “{shadowTarget}”
                                                    </p>

                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => speakAmerican(shadowTarget, 0.88)}
                                                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold hover:bg-slate-800 cursor-pointer"
                                                        >
                                                            <Volume2 size={14} /> আগে শুনুন (US Voice)
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => startShadowing(shadowTarget)}
                                                            disabled={shadowListening}
                                                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition cursor-pointer ${
                                                                shadowListening
                                                                    ? 'bg-rose-600 animate-pulse'
                                                                    : 'bg-red-600 hover:bg-red-700'
                                                            }`}
                                                        >
                                                            <Mic size={14} />
                                                            {shadowListening ? 'শোনা হচ্ছে... বলুন' : 'মাইক্রোফোনে বলুন'}
                                                        </button>
                                                    </div>

                                                    {shadowHeard && (
                                                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                                                            <p className="text-xs font-semibold text-slate-600">
                                                                আপনার উচ্চারণ: <span className="text-slate-900 font-bold">“{shadowHeard}”</span>
                                                            </p>
                                                            {shadowScore !== null && (
                                                                <p
                                                                    className={`text-sm font-bold ${
                                                                        shadowScore >= 75 ? 'text-emerald-700' : 'text-amber-700'
                                                                    }`}
                                                                >
                                                                    Accuracy Match: {shadowScore}%{' '}
                                                                    {shadowScore >= 80 ? '— দারুণ হয়েছে! 🎉' : '— আরেকবার ধীরে চেষ্টা করুন'}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {(activeLesson.practiceSentences.length > 0 || activeLesson.practiceWords.length > 0) && (
                                                    <div className="space-y-1.5">
                                                        <p className="text-xs font-semibold text-slate-600">অন্য শব্দ/বাক্য বেছে নিন:</p>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {[
                                                                ...activeLesson.practiceSentences.slice(0, 4),
                                                                ...activeLesson.practiceWords.slice(0, 6),
                                                            ].map((item, idx) => (
                                                                <button
                                                                    key={idx}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setShadowTarget(item);
                                                                        setShadowHeard('');
                                                                        setShadowScore(null);
                                                                    }}
                                                                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-slate-400 cursor-pointer"
                                                                >
                                                                    {item.slice(0, 42)}{item.length > 42 ? '...' : ''}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* TAB 5: Rules & PDF Guide */}
                                        {practiceTab === 'rules' && (
                                            <div className="space-y-4">
                                                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                                                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                                                        <BookOpen size={14} className="text-red-600" /> বাংলায় বিস্তারিত লেসন গাইড ও উচ্চারণ সূত্র
                                                    </h4>
                                                    <p className="text-sm font-medium text-slate-800 leading-relaxed">
                                                        {activeLesson.lessonGoalBn || currentDetail.banglaTip}
                                                    </p>
                                                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                                                        {currentDetail.banglaTip}
                                                    </p>
                                                    {activeLesson.rulesBn && activeLesson.rulesBn.length > 0 && (
                                                        <ul className="space-y-1.5 pt-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                                            {activeLesson.rulesBn.map((rb, idx) => (
                                                                <li key={idx} className="flex items-start gap-2">
                                                                    <span className="text-red-600 font-bold">•</span>
                                                                    <span>{rb}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>

                                                {activeLesson.rules.length > 0 && (
                                                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                                                        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                                                            Original PDF Notes (English)
                                                        </h4>
                                                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-5">
                                                            {activeLesson.rules.map((r, rIdx) => (
                                                                <li key={rIdx}>{r}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <h4 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                                                            <FileText size={14} /> মূল PDF শিট কনটেন্ট
                                                        </h4>
                                                        {buildCdnUrl(activeLesson.pdfR2Key) && (
                                                            <a
                                                                href={buildCdnUrl(activeLesson.pdfR2Key) || '#'}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-red-600 text-white px-3 py-1 text-xs font-bold transition"
                                                            >
                                                                <Download size={12} /> PDF ওপেন করুন
                                                            </a>
                                                        )}
                                                    </div>
                                                    <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                                                        {activeLesson.rawPreview || 'এই লেসনের বিস্তারিত উপরের Words ও Sentences ট্যাবে সাজানো আছে।'}
                                                    </pre>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            )}

                            {/* Extra Audio */}
                            {currentDetail.extraAudio && currentDetail.extraAudio.length > 0 && (
                                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                                    <h3 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                                        <Headphones size={14} className="text-red-600" />
                                        অতিরিক্ত প্র্যাকটিস অডিও ({currentDetail.extraAudio.length})
                                    </h3>
                                    <div className="grid sm:grid-cols-2 gap-2.5">
                                        {currentDetail.extraAudio.map((ea, idx) => {
                                            const eaUrl = buildCdnUrl(ea.audioR2Key);
                                            return (
                                                <div
                                                    key={idx}
                                                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2"
                                                >
                                                    <p className="text-xs font-semibold text-slate-800 truncate">{ea.title}</p>
                                                    {eaUrl && <audio controls preload="none" src={eaUrl} className="w-full h-9" />}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            )}

                            {/* Next / Prev Module Footer */}
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <button
                                    type="button"
                                    disabled={!prevMod}
                                    onClick={() => prevMod && selectModule(prevMod.id)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 disabled:opacity-40 cursor-pointer hover:bg-slate-50"
                                >
                                    <ChevronLeft size={15} /> আগের মডিউল
                                </button>
                                <button
                                    type="button"
                                    disabled={!nextMod}
                                    onClick={() => nextMod && selectModule(nextMod.id)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-red-600 text-white px-4 py-2.5 text-xs font-bold disabled:opacity-40 cursor-pointer transition"
                                >
                                    পরের মডিউল <ChevronRight size={15} />
                                </button>
                            </div>
                        </>
                    )}
                </main>
            </div>

            {/* Sticky Floating Audio Controls */}
            {audioState !== 'idle' && (
                <div className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-5 sm:w-[440px] z-40 rounded-2xl border border-slate-700 bg-slate-950/95 backdrop-blur-md text-white shadow-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0 flex items-center gap-2">
                            <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                    audioState === 'playing' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                                }`}
                            />
                            <span className="font-semibold truncate text-slate-100">
                                {liveStageState.text || activeSpeakLabel || activeLesson?.title || 'Audio Playing'}
                            </span>
                        </div>
                        {audioMode === 'mp3' && audioProgress.dur > 0 && (
                            <span className="font-mono text-[11px] font-bold text-amber-300 shrink-0">
                                {formatSec(audioProgress.cur)} / {formatSec(audioProgress.dur)}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={togglePauseResume}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-bold transition cursor-pointer ${
                                audioState === 'paused'
                                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            }`}
                        >
                            {audioState === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                            {audioState === 'paused' ? 'Resume' : 'Pause'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const nextRate: 0.75 | 1.0 = audioRate === 1.0 ? 0.75 : 1.0;
                                setAudioRate(nextRate);
                                guidedRateRef.current = nextRate;
                                if (nativeAudioRef.current) nativeAudioRef.current.playbackRate = nextRate;
                                if (audioRef.current) audioRef.current.playbackRate = nextRate;
                            }}
                            className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-bold text-amber-300 cursor-pointer shrink-0"
                        >
                            {audioRate}x
                        </button>
                        <button
                            type="button"
                            onClick={() => setAutoWordShift((v) => !v)}
                            className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold cursor-pointer shrink-0 ${
                                autoWordShift
                                    ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                                    : 'border-slate-700 bg-slate-800 text-slate-400'
                            }`}
                        >
                            Auto: {autoWordShift ? 'ON' : 'OFF'}
                        </button>
                        <button
                            type="button"
                            onClick={stopAllAudio}
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-500 px-3 py-2 text-xs font-bold text-white cursor-pointer shrink-0"
                        >
                            <Square size={12} /> Stop
                        </button>
                    </div>
                </div>
            )}

            {/* Quick Checkout Modal */}
            {showCheckoutModal && !unlocked && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto flex items-start justify-center"
                    onClick={() => setShowCheckoutModal(false)}
                >
                    <div className="w-full max-w-5xl my-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setShowCheckoutModal(false)}
                            className="absolute right-4 top-4 z-10 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                        >
                            ✕ বন্ধ করুন
                        </button>
                        <AmericanPronunciationPaymentSection
                            onUnlocked={() => {
                                setUnlocked(true);
                                setShowCheckoutModal(false);
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
