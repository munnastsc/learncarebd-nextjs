'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Download,
    FileText,
    Headphones,
    KeyRound,
    Lock,
    Menu,
    Mic,
    Pause,
    Play,
    RotateCcw,
    Search,
    Sparkles,
    Square,
    Video,
    Volume2,
    X,
} from 'lucide-react';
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

interface LessonItem {
    id: string;
    title: string;
    pdfR2Key: string;
    audioR2Key: string | null;
    audioTitle: string | null;
    rules: string[];
    minimalPairs: Array<{ left: string; right: string }>;
    practiceWords: string[];
    practiceSentences: string[];
    rawPreview: string;
    audioSync?: AudioSyncCue[];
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

type PracticeTab = 'practice' | 'sentences' | 'shadowing' | 'rules';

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
    // Prefer bundled local demo MP3/MP4 for Free Demo modules when custom CDN env is unset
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

    // Audio player state (supports visible native MP3 + single-word studio clip + Guided Auto-Word-Shift + Pause/Resume)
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
    const setHighlightedItemKey = useCallback((k: string | null) => {
        setHighlightedKeys(k ? [k] : []);
    }, []);
    const isKeyHighlighted = useCallback((k: string) => highlightedKeys.includes(k), [highlightedKeys]);
    const [mp3ErrorMsg, setMp3ErrorMsg] = useState('');

    const guidedTokenRef = useRef(0);
    const guidedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const guidedQueueRef = useRef<Array<{ key: string; text: string; tab: PracticeTab }>>([]);
    const guidedIdxRef = useRef(0);
    const guidedRateRef = useRef<0.75 | 1.0>(1.0);
    const guidedPausedRef = useRef(false);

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
        setMp3ErrorMsg('');
    }, []);

    // Load active module JSON on demand (only ~7KB per module)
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

    // Reset sub-tabs & audio when switching modules
    const selectModule = (modId: string) => {
        stopAllAudio();
        setSelectedModId(modId);
        setActiveLessonIdx(0);
        setPracticeTab('practice');
        setShadowHeard('');
        setShadowScore(null);
        setMobileSidebarOpen(false);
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

    // Update shadow target automatically when active lesson changes
    useEffect(() => {
        if (!activeLesson) return;
        const firstTarget =
            activeLesson.practiceSentences[0] ||
            activeLesson.practiceWords.slice(0, 3).join(', ') ||
            activeLesson.title;
        setShadowTarget(firstTarget);
        setShadowHeard('');
        setShadowScore(null);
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

    const syncStudioTime = useCallback(
        (curSec: number, lesson: LessonItem | null) => {
            const syncList = lesson?.audioSync;
            if (!syncList || syncList.length === 0) return;
            let active: AudioSyncCue | null = null;
            for (let i = 0; i < syncList.length; i++) {
                const cur = syncList[i];
                const nextT = i + 1 < syncList.length ? syncList[i + 1].t : cur.e + 0.8;
                const winEnd = Math.min(cur.e + 0.5, nextT - 0.03);
                if (curSec >= cur.t - 0.08 && curSec < Math.max(cur.e, winEnd)) {
                    active = cur;
                    break;
                }
            }
            if (!active) {
                setHighlightedKeys((prev) => (prev.length === 0 ? prev : []));
                return;
            }
            setHighlightedKeys((prev) =>
                prev.length === active!.keys.length && prev.every((k, idx) => k === active!.keys[idx])
                    ? prev
                    : active!.keys
            );
            if (autoWordShift) {
                setPracticeTab((prevTab) => (prevTab === active!.tab ? prevTab : active!.tab));
            }
        },
        [autoWordShift]
    );

    // 60fps audio sync loop while Studio MP3 is actively playing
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

    // Smooth auto-scroll whenever highlightedKeys updates during playback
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
            return;
        }
        const item = queue[idx];
        setHighlightedItemKey(item.key);
        setPracticeTab(item.tab);
        setActiveSpeakLabel(`Word ${idx + 1}/${queue.length}: "${item.text.slice(0, 32)}${item.text.length > 32 ? '...' : ''}"`);

        speakAmerican(item.text, guidedRateRef.current, () => {
            if (token !== guidedTokenRef.current || guidedPausedRef.current) return;
            guidedTimerRef.current = setTimeout(() => {
                if (token !== guidedTokenRef.current || guidedPausedRef.current) return;
                guidedIdxRef.current = idx + 1;
                stepGuidedSequence(token);
            }, 340);
        });
    }, []);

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

    const playStandaloneAudio = (url: string, title: string, rate: 0.75 | 1.0) => {
        stopAllAudio();
        setAudioRate(rate);
        const audio = new Audio(url);
        audio.playbackRate = rate;
        audioRef.current = audio;
        setAudioMode('mp3');
        setAudioState('playing');
        setActiveSpeakLabel(title);

        audio.ontimeupdate = () => {
            const cur = audio.currentTime || 0;
            const dur = audio.duration || 0;
            setAudioProgress({ cur, dur });
        };

        audio.onended = () => {
            if (audioRef.current === audio) audioRef.current = null;
            setAudioState('idle');
            setAudioMode('none');
            setAudioProgress({ cur: 0, dur: 0 });
        };

        audio.onerror = () => {
            if (audioRef.current === audio) audioRef.current = null;
            setAudioState('idle');
            setAudioMode('none');
        };

        audio.play().catch(() => {
            if (audio.onerror) audio.onerror(new Event('error'));
        });
    };

    // Play an individual word/pair/sentence directly from user's Studio MP3 slice (fallback to TTS only when no MP3 cue exists)
    const playStudioItem = useCallback(
        (key: string, fallbackText: string, rate = 1.0) => {
            const syncList = activeLesson?.audioSync;
            const cueIdx = syncList ? syncList.findIndex((c) => c.keys.includes(key)) : -1;
            const cue = cueIdx >= 0 && syncList ? syncList[cueIdx] : null;
            const nextCue = cueIdx >= 0 && syncList && cueIdx + 1 < syncList.length ? syncList[cueIdx + 1] : null;

            setHighlightedKeys(cue ? cue.keys : [key]);

            // Stop any TTS or prior single-clip playback cleanly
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

            // Pause full lecture player without resetting its timestamp so user never loses place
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

    const playStudioMp3 = (lesson: LessonItem, rate: 0.75 | 1.0) => {
        const mp3Url = buildCdnUrl(lesson.audioR2Key);
        if (!mp3Url) return;
        if (clipAudioRef.current && !clipAudioRef.current.paused) {
            clipAudioRef.current.pause();
        }
        if (nativeAudioRef.current) {
            guidedTokenRef.current++;
            guidedPausedRef.current = false;
            if (guidedTimerRef.current) {
                clearTimeout(guidedTimerRef.current);
                guidedTimerRef.current = null;
            }
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            setHighlightedItemKey(null);
            setMp3ErrorMsg('');
            setAudioRate(rate);
            const el = nativeAudioRef.current;
            el.playbackRate = rate;
            setAudioMode('mp3');
            setAudioState('playing');
            setActiveSpeakLabel(lesson.audioTitle || lesson.title);
            el.play().catch(() => {
                setMp3ErrorMsg('MP3 প্লে হতে সমস্যা হলে উপরের "শব্দ-সিঙ্ক অডিও" বাটনে ক্লিক করুন।');
            });
            return;
        }
        playStandaloneAudio(mp3Url, lesson.audioTitle || lesson.title, rate);
    };

    // Main Word-Synced Audio: plays user's real studio MP3 synced to audioSync cues when available
    const playLessonAudio = (lesson: LessonItem, rate: 0.75 | 1.0) => {
        const mp3Url = buildCdnUrl(lesson.audioR2Key);
        if (mp3Url && lesson.audioSync && lesson.audioSync.length > 0) {
            playStudioMp3(lesson, rate);
            return;
        }
        startGuidedReadAll(lesson, rate);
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
            } else if (typeof window !== 'undefined' && window.speechSynthesis.speaking) {
                window.speechSynthesis.pause();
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
            } else if (typeof window !== 'undefined' && window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
            setAudioState('playing');
        }
    };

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
                <p className="text-xs font-bold text-slate-600">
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
        <div className={`min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col ${audioState !== 'idle' ? 'pb-28' : ''}`}>
            {/* Studio Control Ribbon */}
            <header className="border-b border-red-100 bg-[#FAF9F6] px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(true)}
                        className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-red-400"
                        aria-label="Open module list"
                    >
                        <Menu size={18} />
                    </button>

                    <Link
                        href="/courses/american-pronunciation-practice"
                        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-red-700 hover:border-red-300 transition shrink-0"
                    >
                        <ArrowLeft size={14} />
                        <span className="hidden sm:inline">কোর্স পেজ</span>
                    </Link>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            {unlocked ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 uppercase">
                                    <CheckCircle2 size={11} /> Lifetime Active
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800 uppercase">
                                    <Sparkles size={10} /> Free 3 Modules Demo
                                </span>
                            )}
                        </div>
                        <h1 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                            American Pronunciation Practice ({indexData.totalModules} Modules)
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold">
                        <span className="text-slate-500">Progress:</span>
                        <span className="text-emerald-700 font-black">
                            {completedIds.length}/{indexData.totalModules} ({completionPct}%)
                        </span>
                    </div>

                    {!unlocked && (
                        <button
                            type="button"
                            onClick={() => setShowCheckoutModal(true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 text-xs font-black shadow-sm transition cursor-pointer"
                        >
                            💳 আনলক ৳২৯৯
                        </button>
                    )}
                </div>
            </header>

            {/* Main 2-Column Studio */}
            <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 grid lg:grid-cols-12 gap-6 items-start">
                {/* Left Sidebar: 110 Modules Navigation */}
                <aside
                    className={`${
                        mobileSidebarOpen ? 'fixed inset-0 z-50 bg-black/45 flex' : 'hidden lg:block lg:col-span-4'
                    }`}
                    onClick={() => mobileSidebarOpen && setMobileSidebarOpen(false)}
                >
                    <div
                        className="w-80 sm:w-96 lg:w-full bg-white lg:rounded-3xl border border-slate-200 shadow-lg lg:shadow-sm p-4 flex flex-col gap-3 h-full lg:h-auto lg:max-h-[calc(100vh-6rem)] lg:sticky lg:top-20"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-black text-slate-900">
                                📚 সব মডিউল ({indexData.totalModules})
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

                        {/* Search Modules */}
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="টপিক খুঁজুন (th, flap, schwa, linking)..."
                                className="w-full rounded-xl border border-slate-200 bg-[#FAF9F6] pl-8 pr-3 py-2 text-xs font-medium outline-none focus:border-red-500"
                            />
                        </div>

                        {/* Phase Filter Chips */}
                        <div className="flex flex-wrap gap-1.5">
                            {PHASE_FILTERS.map((pf) => (
                                <button
                                    key={pf.id}
                                    type="button"
                                    onClick={() => setPhaseFilter(pf.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                        phaseFilter === pf.id
                                            ? 'bg-red-600 text-white'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                >
                                    {pf.label}
                                </button>
                            ))}
                        </div>

                        {/* Scrollable Module List */}
                        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                            {filteredModules.map((mod) => {
                                const isSel = mod.id === selectedModId;
                                const isLocked = !unlocked && !mod.isFreeDemo;
                                const isDone = completedIds.includes(mod.id);
                                return (
                                    <button
                                        key={mod.id}
                                        type="button"
                                        onClick={() => selectModule(mod.id)}
                                        className={`w-full text-left rounded-2xl border px-3 py-2.5 transition flex items-start justify-between gap-2 cursor-pointer ${
                                            isSel
                                                ? 'border-red-600 bg-red-50/70 shadow-2xs'
                                                : 'border-slate-200 bg-[#FAF9F6] hover:border-red-300'
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[10px] font-black text-indigo-700">
                                                    #{String(mod.order).padStart(3, '0')}
                                                </span>
                                                {mod.isFreeDemo && (
                                                    <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.2 text-[9px] font-black uppercase">
                                                        FREE
                                                    </span>
                                                )}
                                                {mod.videoCount > 0 && (
                                                    <span className="text-[10px] text-amber-700 font-bold">🎥</span>
                                                )}
                                            </div>
                                            <p className="text-xs font-black text-slate-900 truncate mt-0.5">
                                                {mod.title}
                                            </p>
                                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                                                {mod.lessonCount} Lessons · {mod.wordCount} Words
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

                {/* Right Main Workspace */}
                <main className="lg:col-span-8 space-y-5">
                    {!canAccessCurrent && currentMeta ? (
                        /* Locked Module Screen */
                        <div className="space-y-6">
                            <div className="rounded-3xl border-2 border-red-200 bg-white p-6 sm:p-8 text-center space-y-4 shadow-sm">
                                <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                                    <Lock size={28} />
                                </div>
                                <div className="space-y-1.5 max-w-xl mx-auto">
                                    <span className="text-[11px] font-black uppercase text-indigo-700">
                                        Module #{String(currentMeta.order).padStart(3, '0')} · {currentMeta.phaseLabel}
                                    </span>
                                    <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                        {currentMeta.title}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600">
                                        {currentMeta.banglaTip}
                                    </p>
                                </div>

                                {isPending ? (
                                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs font-bold text-amber-900 max-w-lg mx-auto">
                                        ⏳ আপনার ৳২৯৯ পেমেন্ট রিকোয়েস্টটি অ্যাডমিন ভেরিফিকেশনের অপেক্ষায় আছে। কনফার্ম হলেই সব ১১০টি মডিউল স্বয়ংক্রিয়ভাবে আনলক হয়ে যাবে!
                                    </div>
                                ) : (
                                    <div className="space-y-3 pt-1">
                                        <p className="text-xs font-bold text-slate-600">
                                            প্রথম ৩টি মডিউল সম্পূর্ণ ফ্রি। বাকি সব ১০৭টি মডিউল, ৩৭৪টি লেসন, ৩৬৫ অডিও ও ৭১ ভিডিও আনলক করুন:
                                        </p>
                                        <div className="flex flex-wrap justify-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setShowCheckoutModal(true)}
                                                className="rounded-2xl bg-red-600 hover:bg-red-700 text-white px-6 py-3 text-xs sm:text-sm font-black shadow-md transition cursor-pointer"
                                            >
                                                💳 মাত্র ৳২৯৯ দিয়ে Lifetime আনলক করুন →
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => selectModule('m001')}
                                                className="rounded-2xl border border-slate-300 bg-[#FAF9F6] hover:bg-slate-100 text-slate-800 px-5 py-3 text-xs sm:text-sm font-black transition cursor-pointer"
                                            >
                                                🆓 ফ্রি ডেমো মডিউল দেখুন
                                            </button>
                                        </div>

                                        {/* Voucher Code Input */}
                                        <form onSubmit={redeemVoucher} className="max-w-sm mx-auto pt-3 flex gap-2">
                                            <div className="relative flex-1">
                                                <KeyRound size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    type="text"
                                                    value={voucherCode}
                                                    onChange={(e) => setVoucherCode(e.target.value)}
                                                    placeholder="Access / Voucher Code"
                                                    className="w-full rounded-xl border border-slate-300 bg-[#FAF9F6] pl-8 pr-3 py-2 text-xs font-bold uppercase outline-none focus:border-red-500"
                                                />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={voucherBusy}
                                                className="rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-black hover:bg-slate-800"
                                            >
                                                {voucherBusy ? '...' : 'Unlock'}
                                            </button>
                                        </form>
                                        {voucherStatus && (
                                            <p className="text-xs font-bold text-red-700">{voucherStatus}</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <AmericanPronunciationPaymentSection onUnlocked={() => setUnlocked(true)} />
                        </div>
                    ) : modLoading || !currentDetail ? (
                        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3">
                            <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto" />
                            <p className="text-xs font-bold text-slate-600">মডিউল ডেটা লোড হচ্ছে...</p>
                        </div>
                    ) : (
                        <>
                            {/* Module Header & Bangla Guide */}
                            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="space-y-1">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-[10px] font-black text-indigo-800">
                                            Module #{String(currentDetail.order).padStart(3, '0')} · {currentDetail.phaseLabelBn}
                                        </span>
                                        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                                            {currentDetail.title}
                                        </h2>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => toggleModuleCompleted(currentDetail.id)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black border transition cursor-pointer ${
                                                completedIds.includes(currentDetail.id)
                                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                                    : 'border-slate-300 bg-[#FAF9F6] text-slate-700 hover:border-emerald-400'
                                            }`}
                                        >
                                            <CheckCircle2 size={14} />
                                            {completedIds.includes(currentDetail.id) ? 'সম্পন্ন হয়েছে' : 'প্র্যাকটিস মার্ক করুন'}
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                    <strong className="text-red-700">💡 বাংলা উচ্চারণ টিপস:</strong> {currentDetail.banglaTip}
                                </div>

                                {/* Mouth-Position Videos Section */}
                                {currentDetail.videos.length > 0 && (
                                    <div className="space-y-2.5 pt-1">
                                        <p className="text-xs font-black text-slate-700 flex items-center gap-1.5 uppercase">
                                            <Video size={14} className="text-red-600" />
                                            Mouth &amp; Tongue Position Video Demo ({currentDetail.videos.length})
                                        </p>
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            {currentDetail.videos.map((v) => {
                                                const vUrl = buildCdnUrl(v.r2Key);
                                                return (
                                                    <div
                                                        key={v.id}
                                                        className="rounded-2xl border border-slate-200 bg-slate-950 text-white p-3 space-y-2"
                                                    >
                                                        <p className="text-xs font-bold text-amber-300 truncate">
                                                            🎥 {v.title}
                                                        </p>
                                                        {vUrl ? (
                                                            <video
                                                                controls
                                                                preload="metadata"
                                                                playsInline
                                                                src={vUrl}
                                                                className="w-full rounded-xl max-h-52 bg-black"
                                                            />
                                                        ) : (
                                                            <div className="rounded-xl bg-white/10 border border-white/15 p-4 text-center space-y-1">
                                                                <Video size={22} className="mx-auto text-amber-300" />
                                                                <p className="text-[11px] font-bold text-slate-200">
                                                                    R2 Media CDN সেট করলে HD ভিডিও স্ট্রিম চালু হবে
                                                                </p>
                                                                <p className="text-[10px] text-slate-400">
                                                                    নিচের সব শব্দ, অডিও ও AI Shadowing এখনই চালু আছে
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Lesson Selector inside Module (if multiple PDFs) */}
                                {currentDetail.lessons.length > 1 && (
                                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                                        <p className="text-[11px] font-black text-slate-500 uppercase">
                                            এই মডিউলের লেসনসমূহ ({currentDetail.lessons.length}):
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
                                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                                        idx === activeLessonIdx
                                                            ? 'bg-slate-900 text-white'
                                                            : 'bg-[#FAF9F6] border border-slate-200 text-slate-700 hover:border-red-300'
                                                    }`}
                                                >
                                                    {idx + 1}. {l.title}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* Active Lesson Interactive Studio */}
                            {activeLesson && (
                                <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
                                    {/* Audio Bar + PDF Link */}
                                    {/* Word-Synced Interactive Practice Player (100% matched to highlighted word) */}
                                    <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 flex flex-wrap items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <span className="text-[10px] font-black text-red-600 uppercase flex items-center gap-1">
                                                <Headphones size={12} /> Word-by-Word Synced Practice Audio
                                            </span>
                                            <h3 className="text-sm sm:text-base font-black text-slate-900 truncate">
                                                {activeLesson.title}
                                            </h3>
                                            {activeSpeakLabel && (
                                                <p className="text-[11px] font-bold text-emerald-700 mt-0.5">
                                                    {audioState === 'paused' ? '⏸ বিরতিতে:' : '🔊 চলছে:'} {activeSpeakLabel} ({audioRate}x)
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => playLessonAudio(activeLesson, 0.75)}
                                                className="inline-flex items-center gap-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 text-xs font-black transition cursor-pointer"
                                                title="ধীরে প্রতিটি শব্দ উচ্চারণ ও সিঙ্কড হাইলাইট"
                                            >
                                                🐢 Slow (0.75x)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => playLessonAudio(activeLesson, 1.0)}
                                                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 text-xs font-black transition cursor-pointer"
                                                title="প্রতিটি শব্দ ও বাক্য হাইলাইটের সাথে ১০০% মিলিয়ে পড়বে"
                                            >
                                                <Play size={13} /> Word Synced (1.0x)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={togglePauseResume}
                                                disabled={audioState === 'idle'}
                                                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black transition cursor-pointer ${
                                                    audioState === 'paused'
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'border border-slate-300 bg-white text-slate-800 disabled:opacity-45'
                                                }`}
                                            >
                                                {audioState === 'paused' ? <Play size={13} /> : <Pause size={13} />}
                                                {audioState === 'paused' ? 'Resume' : 'Pause'}
                                            </button>
                                            {audioState !== 'idle' && (
                                                <button
                                                    type="button"
                                                    onClick={stopAllAudio}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 text-white px-3 py-2 text-xs font-black cursor-pointer"
                                                >
                                                    <Square size={12} /> Stop
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setAutoWordShift((v) => !v)}
                                                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-black border transition cursor-pointer ${
                                                    autoWordShift
                                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                                        : 'border-slate-200 bg-white text-slate-500'
                                                }`}
                                                title="শব্দের সাথে স্বয়ংক্রিয় স্ক্রল ও হাইলাইট"
                                            >
                                                🎯 Auto-Shift: {autoWordShift ? 'ON' : 'OFF'}
                                            </button>
                                            {buildCdnUrl(activeLesson.pdfR2Key) && (
                                                <a
                                                    href={buildCdnUrl(activeLesson.pdfR2Key) || '#'}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 px-3 py-2 text-xs font-black hover:bg-indigo-100"
                                                >
                                                    <Download size={13} /> PDF
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    {activeLessonMp3Url && (
                                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                <span className="font-black text-emerald-900 flex items-center gap-1.5">
                                                    <Headphones size={14} className="text-emerald-700" />
                                                    স্টুডিও ফুল লেকচার অডিও (MP3 — {activeLesson.audioTitle || activeLesson.title})
                                                    {activeLesson.audioSync && activeLesson.audioSync.length > 0 && (
                                                        <span className="rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-black">
                                                            ✓ Word-Synced
                                                        </span>
                                                    )}
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => playStudioMp3(activeLesson, 0.75)}
                                                        className="rounded-lg bg-white border border-emerald-300 px-2 py-1 text-[10px] font-black text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                                                    >
                                                        0.75x
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => playStudioMp3(activeLesson, 1.0)}
                                                        className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-black text-white hover:bg-emerald-700 cursor-pointer"
                                                    >
                                                        1.0x ▶
                                                    </button>
                                                </div>
                                            </div>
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
                                                    setHighlightedItemKey(null);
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
                                                    setAudioProgress({ cur: 0, dur: 0 });
                                                }}
                                                onError={() => {
                                                    setMp3ErrorMsg('স্টুডিও MP3 লোড হতে সময় নিচ্ছে — উপরের Word Synced বাটনে সরাসরি প্রতিটি শব্দ শুনতে পারেন।');
                                                }}
                                                className="w-full h-10"
                                            />
                                            {mp3ErrorMsg && (
                                                <p className="text-[11px] font-bold text-amber-800">{mp3ErrorMsg}</p>
                                            )}
                                            {/* Hidden Studio Clip Player for instant single-word/pair/sentence taps without losing main lecture position */}
                                            <audio
                                                key={`${activeLessonMp3Url}-clip`}
                                                ref={clipAudioRef}
                                                preload="auto"
                                                src={activeLessonMp3Url}
                                                className="hidden"
                                            />
                                        </div>
                                    )}

                                    {audioMode === 'mp3' && audioProgress.dur > 0 && (
                                        <div className="space-y-1 px-1">
                                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                                <span>🎧 অডিও প্রোগ্রেস</span>
                                                <span>
                                                    {formatSec(audioProgress.cur)} / {formatSec(audioProgress.dur)}
                                                </span>
                                            </div>
                                            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                                                <div
                                                    className="h-full bg-red-600 transition-all duration-200"
                                                    style={{ width: `${Math.min(100, (audioProgress.cur / audioProgress.dur) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Practice Sub-Tabs */}
                                    <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                                        {[
                                            { id: 'practice', label: `🔤 Words & Minimal Pairs (${activeLesson.practiceWords.length})` },
                                            { id: 'sentences', label: `💬 Sentences (${activeLesson.practiceSentences.length})` },
                                            { id: 'shadowing', label: '🎙️ AI Voice Shadowing' },
                                            { id: 'rules', label: '📖 Rules & PDF Sheet' },
                                        ].map((tb) => (
                                            <button
                                                key={tb.id}
                                                type="button"
                                                onClick={() => setPracticeTab(tb.id as PracticeTab)}
                                                className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                                                    practiceTab === tb.id
                                                        ? 'bg-red-600 text-white shadow-xs'
                                                        : 'bg-[#FAF9F6] border border-slate-200 text-slate-700 hover:border-red-300'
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
                                                    <h4 className="text-xs font-black text-slate-700 uppercase">
                                                        Minimal Pairs (পাশাপাশি দুটি শব্দের উচ্চারণ পার্থক্য ট্যাপ করে শুনুন)
                                                    </h4>
                                                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                                        {activeLesson.minimalPairs.map((pair, pIdx) => {
                                                            const lKey = `pair-${pIdx}-left`;
                                                            const rKey = `pair-${pIdx}-right`;
                                                            return (
                                                                <div
                                                                    key={`${pair.left}-${pair.right}-${pIdx}`}
                                                                    className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-2.5 flex items-center justify-between gap-2"
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        data-auto-key={lKey}
                                                                        onClick={() => playStudioItem(lKey, pair.left, 0.9)}
                                                                        className={`flex-1 rounded-xl border py-2 px-2.5 text-center text-sm font-black transition cursor-pointer ${
                                                                            isKeyHighlighted(lKey)
                                                                                ? 'border-red-600 bg-red-600 text-white ring-2 ring-red-300 shadow-sm scale-[1.03]'
                                                                                : 'bg-white hover:bg-sky-50 border-slate-200 text-slate-900'
                                                                        }`}
                                                                    >
                                                                        🔊 {pair.left}
                                                                    </button>
                                                                    <span className="text-[10px] font-black text-slate-400">VS</span>
                                                                    <button
                                                                        type="button"
                                                                        data-auto-key={rKey}
                                                                        onClick={() => playStudioItem(rKey, pair.right, 0.9)}
                                                                        className={`flex-1 rounded-xl border py-2 px-2.5 text-center text-sm font-black transition cursor-pointer ${
                                                                            isKeyHighlighted(rKey)
                                                                                ? 'border-red-600 bg-red-600 text-white ring-2 ring-red-300 shadow-sm scale-[1.03]'
                                                                                : 'bg-white hover:bg-amber-50 border-slate-200 text-red-700'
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
                                                <h4 className="text-xs font-black text-slate-700 uppercase">
                                                    Practice Words (যেকোনো শব্দে ট্যাপ করলে US উচ্চারণ শুনবেন)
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
                                                                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                                                                        isHi
                                                                            ? 'border-red-600 bg-red-600 text-white ring-2 ring-red-300 shadow-sm scale-105'
                                                                            : 'border-slate-200 bg-[#FAF9F6] hover:border-red-400 hover:bg-red-50/40 text-slate-900'
                                                                    }`}
                                                                >
                                                                    <Volume2 size={13} className={isHi ? 'text-amber-300' : 'text-red-600'} />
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
                                                    এই PDF লেসনে আলাদা বাক্য নেই — Words & Minimal Pairs এবং Rules ট্যাব অনুশীলন করুন।
                                                </p>
                                            ) : (
                                                activeLesson.practiceSentences.map((sent, sIdx) => {
                                                    const sKey = `sent-${sIdx}`;
                                                    const isHi = isKeyHighlighted(sKey);
                                                    return (
                                                        <div
                                                            key={sIdx}
                                                            data-auto-key={sKey}
                                                            className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                                                                isHi
                                                                    ? 'border-red-600 bg-red-50/80 ring-2 ring-red-200 shadow-sm'
                                                                    : 'border-slate-200 bg-[#FAF9F6]'
                                                            }`}
                                                        >
                                                            <p className="text-sm font-bold text-slate-900 leading-relaxed">
                                                                <span className="text-red-600 font-black mr-2">{sIdx + 1}.</span>
                                                                {sent}
                                                            </p>
                                                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => playStudioItem(sKey, sent, 0.75)}
                                                                    className="rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 px-2.5 py-1.5 text-[11px] font-black cursor-pointer"
                                                                >
                                                                    🐢 0.75x
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => playStudioItem(sKey, sent, 1.0)}
                                                                    className="rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 px-2.5 py-1.5 text-[11px] font-black cursor-pointer"
                                                                >
                                                                    ▶ 1.0x
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => playFromStudioKey(sKey, audioRate)}
                                                                    className="rounded-lg bg-slate-900 text-white hover:bg-slate-800 px-2.5 py-1.5 text-[11px] font-black cursor-pointer"
                                                                    title="এই বাক্য থেকে একটানা পরেরগুলো পড়া শুরু করুন"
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
                                                                    className="rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 px-2.5 py-1.5 text-[11px] font-black cursor-pointer"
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

                                    {/* TAB 3: AI Voice Shadowing */}
                                    {practiceTab === 'shadowing' && (
                                        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-4">
                                            <div>
                                                <span className="text-[10px] font-black uppercase text-indigo-700">
                                                    AI American Accent Mirror
                                                </span>
                                                <h4 className="text-base font-black text-slate-900 mt-0.5">
                                                    নিচের বাক্য বা শব্দটি শুনে মাইক্রোফোনে একইভাবে বলুন
                                                </h4>
                                            </div>

                                            <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-3">
                                                <p className="text-base sm:text-lg font-black text-slate-900 leading-relaxed">
                                                    “{shadowTarget}”
                                                </p>

                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => speakAmerican(shadowTarget, 0.88)}
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-black hover:bg-slate-800 cursor-pointer"
                                                    >
                                                        <Volume2 size={14} /> আগে শুনুন (US Voice)
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => startShadowing(shadowTarget)}
                                                        disabled={shadowListening}
                                                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-black text-white transition cursor-pointer ${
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
                                                    <div className="rounded-xl bg-[#FAF9F6] border border-slate-200 p-3 space-y-1">
                                                        <p className="text-xs font-bold text-slate-600">
                                                            আপনার উচ্চারণ: <span className="text-slate-900 font-black">“{shadowHeard}”</span>
                                                        </p>
                                                        {shadowScore !== null && (
                                                            <p
                                                                className={`text-sm font-black ${
                                                                    shadowScore >= 75 ? 'text-emerald-700' : 'text-amber-700'
                                                                }`}
                                                            >
                                                                Accuracy Match: {shadowScore}%{' '}
                                                                {shadowScore >= 80 ? '— দারুণ হয়েছে! 🎉' : '— আরেকবার ধীরে চেষ্টা করুন 💪'}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Quick target selector */}
                                            {(activeLesson.practiceSentences.length > 0 || activeLesson.practiceWords.length > 0) && (
                                                <div className="space-y-1.5">
                                                    <p className="text-[11px] font-bold text-slate-600">অন্য শব্দ/বাক্য বেছে নিন:</p>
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
                                                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-400 cursor-pointer"
                                                            >
                                                                {item.slice(0, 42)}{item.length > 42 ? '...' : ''}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* TAB 4: Rules & PDF Guide */}
                                    {practiceTab === 'rules' && (
                                        <div className="space-y-4">
                                            {activeLesson.rules.length > 0 && (
                                                <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-2">
                                                    <h4 className="text-xs font-black text-amber-900 uppercase flex items-center gap-1.5">
                                                        <BookOpen size={14} /> Accent Rules &amp; Mouth Notes
                                                    </h4>
                                                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed list-disc pl-5">
                                                        {activeLesson.rules.map((r, rIdx) => (
                                                            <li key={rIdx}>{r}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2">
                                                <h4 className="text-xs font-black text-slate-700 uppercase flex items-center gap-1.5">
                                                    <FileText size={14} /> লেসন শিট প্রিভিউ
                                                </h4>
                                                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                                                    {activeLesson.rawPreview || 'এই লেসনের বিস্তারিত উপরের Words ও Sentences ট্যাবে সাজানো আছে।'}
                                                </pre>
                                            </div>
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Standalone Extra Audio Tracks (if any MP3 in module didn't share a PDF filename) */}
                            {currentDetail.extraAudio && currentDetail.extraAudio.length > 0 && (
                                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
                                    <h3 className="text-xs font-black text-slate-700 uppercase flex items-center gap-1.5">
                                        <Headphones size={14} className="text-red-600" />
                                        এই মডিউলের অতিরিক্ত প্র্যাকটিস অডিও ({currentDetail.extraAudio.length})
                                    </h3>
                                    <div className="grid sm:grid-cols-2 gap-2.5">
                                        {currentDetail.extraAudio.map((ea, idx) => {
                                            const eaUrl = buildCdnUrl(ea.audioR2Key);
                                            return (
                                                <div
                                                    key={idx}
                                                    className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-3 space-y-2"
                                                >
                                                    <p className="text-xs font-bold text-slate-800 truncate">{ea.title}</p>
                                                    {eaUrl && (
                                                        <audio controls preload="none" src={eaUrl} className="w-full h-9" />
                                                    )}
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
                                    className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-black text-slate-800 disabled:opacity-40 cursor-pointer"
                                >
                                    <ChevronLeft size={15} /> আগের মডিউল
                                </button>
                                <button
                                    type="button"
                                    disabled={!nextMod}
                                    onClick={() => nextMod && selectModule(nextMod.id)}
                                    className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 hover:bg-red-700 text-white px-4 py-2.5 text-xs font-black disabled:opacity-40 cursor-pointer"
                                >
                                    পরের মডিউল <ChevronRight size={15} />
                                </button>
                            </div>
                        </>
                    )}
                </main>
            </div>

            {/* Sticky Floating Audio Controls — stays accessible while scrolling on Phone & Desktop */}
            {audioState !== 'idle' && (
                <div className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-5 sm:w-[440px] z-40 rounded-2xl border border-slate-700 bg-slate-950/95 backdrop-blur-md text-white shadow-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0 flex items-center gap-2">
                            <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                    audioState === 'playing' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                                }`}
                            />
                            <span className="font-bold truncate text-slate-100">
                                {activeSpeakLabel || activeLesson?.title || 'Audio Playing'}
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
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-black transition cursor-pointer ${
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
                            className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-black text-amber-300 cursor-pointer shrink-0"
                            title="গতি পরিবর্তন করুন"
                        >
                            {audioRate}x
                        </button>
                        <button
                            type="button"
                            onClick={() => setAutoWordShift((v) => !v)}
                            className={`rounded-xl border px-2.5 py-2 text-[11px] font-black cursor-pointer shrink-0 ${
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
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-500 px-3 py-2 text-xs font-black text-white cursor-pointer shrink-0"
                        >
                            <Square size={12} /> Stop
                        </button>
                    </div>
                </div>
            )}

            {/* Quick Checkout Modal when clicking Unlock ৳299 */}
            {showCheckoutModal && !unlocked && (
                <div
                    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto flex items-start justify-center"
                    onClick={() => setShowCheckoutModal(false)}
                >
                    <div className="w-full max-w-5xl my-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setShowCheckoutModal(false)}
                            className="absolute right-4 top-4 z-10 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-black text-slate-700"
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
