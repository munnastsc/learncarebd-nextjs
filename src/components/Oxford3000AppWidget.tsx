"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Papa from 'papaparse';
import Navbar from './Navbar';
import {
    POS_META,
    TOPIC_LIST,
    type PosCategory,
    type TopicKey,
    parsePosTags,
    classifyWordTopics,
    getVerbImportanceRank,
    getVerbForms,
    selectDemoWords,
    buildWordConversation,
    getDailyWords,
    type LearnerStats,
    type SrsProgressItem,
    type SrsReviewRating,
    updateDailyStreakAndXp,
    getVocabularyLevel,
    computeNextSrsState,
    getDueSrsSnos,
} from '../lib/oxford3000Helpers';
import { playFastAudio, prefetchAudio, stopFastAudio } from '../lib/fastAudioPlayer';

const LCBD_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzHMI1Ix_DpDj90ZxnTXlsYlzTq7H2-b9CX4a6fDa1s7ZxAjiG_pVvHcDIjvmaCd_qr/exec';
const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSV6cs8uPi3qHVNcOVWMK8VtFB6DkWMD8vduvrXzv9MndBTw60ekitqFn_yvBE9VRnnWyLihUWOKxG9/pub?output=csv';

const GITHUB_OXFORD_AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/';
const GITHUB_PAGES_OXFORD_BASE = 'https://munnastsc.github.io/oxford-3000-dictionary/audio/';

type ActiveFilterTab = 'daily' | 'all' | 'top500_verbs' | 'topics' | 'pos' | 'saved' | 'mistakes';
type PosFilterSub = 'noun' | 'adjective' | 'verb' | 'adverb' | 'phrasal_verb' | 'other_pos';
type StudyMode = 'home' | 'list' | 'flashcard' | 'quiz' | 'playlist' | 'revision';

interface WordData {
    sno: string;
    word: string;
    extra: string;
    ipa: string;
    pron: string;
    mean: string;
    exen: string;
    exbn: string;
    audioFile: string;
    audio: string;
    posList: PosCategory[];
    primaryPos: PosCategory;
    topics: TopicKey[];
    verbRank: number;
}

export default function Oxford3000AppWidget({ embeddedDemo = false }: { embeddedDemo?: boolean }) {
    // Auth State
    const [isActivated, setIsActivated] = useState<boolean>(false);
    const effectiveActivated = embeddedDemo ? false : isActivated;
    const [codeInput, setCodeInput] = useState('');
    const [gateMsg, setGateMsg] = useState({ text: '', type: '' });
    const [isUnlocking, setIsUnlocking] = useState(false);
    const [hasMicPerm, setHasMicPerm] = useState(true);

    // App State
    const [words, setWords] = useState<WordData[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<ActiveFilterTab>('all');
    const [selectedTopic, setSelectedTopic] = useState<TopicKey>('home_daily');
    const [selectedPos, setSelectedPos] = useState<PosFilterSub>('noun');
    const [studyMode, setStudyMode] = useState<StudyMode>('home');
    const [activeLetter, setActiveLetter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [openWordSno, setOpenWordSno] = useState<string | null>(null);
    const [visibleLimit, setVisibleLimit] = useState(60);
    const [showCodeBar, setShowCodeBar] = useState(false);
    const [showAlpha, setShowAlpha] = useState(false);

    // Bookmarks, Mastered, Mistakes, SRS & Gamification Stats (localStorage)
    const [savedSnos, setSavedSnos] = useState<string[]>([]);
    const [masteredSnos, setMasteredSnos] = useState<string[]>([]);
    const [mistakeSnos, setMistakeSnos] = useState<string[]>([]);
    const [srsMap, setSrsMap] = useState<Record<string, SrsProgressItem>>({});
    const [learnerStats, setLearnerStats] = useState<LearnerStats>({ xp: 0, streak: 0, lastActiveDate: '' });

    // Playlist (Hands-Free Autoplay) State
    const [playlistIndex, setPlaylistIndex] = useState(0);
    const [isPlaylistPlaying, setIsPlaylistPlaying] = useState(false);
    const [playlistIncludeConv, setPlaylistIncludeConv] = useState(true);
    const playlistTokenRef = useRef(0);

    // SRS Revision State
    const [revisionIndex, setRevisionIndex] = useState(0);
    const [revisionRevealed, setRevisionRevealed] = useState(false);

    // Flashcard State
    const [flashIndex, setFlashIndex] = useState(0);
    const [flashFlipped, setFlashFlipped] = useState(false);

    // Quiz State
    const [quizItems, setQuizItems] = useState<Array<{
        word: WordData;
        options: string[];
        correctIndex: number;
    }>>([]);
    const [quizIndex, setQuizIndex] = useState(0);
    const [quizSelected, setQuizSelected] = useState<number | null>(null);
    const [quizScore, setQuizScore] = useState(0);
    const [quizDone, setQuizDone] = useState(false);

    // Recording & Audio State
    const [recordingSno, setRecordingSno] = useState<string | null>(null);
    const [playingSno, setPlayingSno] = useState<string | null>(null);
    const [recordingResult, setRecordingResult] = useState<{ [key: string]: { html: string } }>({});

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (localStorage.getItem('lcbd_activated') === '1') {
                setIsActivated(true);
                setActiveLetter('A');
            }
            // Check account-based entitlement so paid/redeemed students stay unlocked across devices
            fetch('/api/account/me')
                .then((r) => (r.ok ? r.json() : null))
                .then((acc) => {
                    const ids: string[] = acc?.activeProductIds || [];
                    if (
                        ids.includes('oxford_3000') ||
                        ids.includes('spoken') ||
                        ids.includes('ielts_spoken') ||
                        ids.includes('unlimited_chat')
                    ) {
                        localStorage.setItem('lcbd_activated', '1');
                        setIsActivated(true);
                        setActiveLetter((prev) => (prev === 'ALL' ? 'A' : prev));
                    }
                })
                .catch(() => {});
            try {
                const s = JSON.parse(localStorage.getItem('lcbd_saved_v1') || '[]');
                if (Array.isArray(s)) setSavedSnos(s);
                const m = JSON.parse(localStorage.getItem('lcbd_mastered_v1') || '[]');
                if (Array.isArray(m)) setMasteredSnos(m);
                const mk = JSON.parse(localStorage.getItem('lcbd_mistakes_v1') || '[]');
                if (Array.isArray(mk)) setMistakeSnos(mk);
                const srs = JSON.parse(localStorage.getItem('lcbd_srs_v1') || '{}');
                if (srs && typeof srs === 'object') setSrsMap(srs);
                const st = JSON.parse(localStorage.getItem('lcbd_stats_v1') || 'null');
                if (st && typeof st.xp === 'number') setLearnerStats(st);
            } catch {
                // ignore storage errors
            }
            checkMicPerm();
        }
    }, []);

    useEffect(() => {
        loadData();
    }, []);

    const getDeviceId = () => {
        let id = localStorage.getItem('lcbd_did');
        if (!id) {
            id = 'D' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
            localStorage.setItem('lcbd_did', id);
        }
        return id;
    };

    const checkMicPerm = () => {
        if (localStorage.getItem('lcbd_mic_ok') === '1') {
            setHasMicPerm(true);
            return;
        }
        if (navigator.permissions) {
            navigator.permissions.query({ name: 'microphone' as PermissionName }).then((r) => {
                if (r.state === 'granted') {
                    localStorage.setItem('lcbd_mic_ok', '1');
                    setHasMicPerm(true);
                } else {
                    setHasMicPerm(false);
                }
            }).catch(() => {
                setHasMicPerm(false);
            });
        } else {
            setHasMicPerm(false);
        }
    };

    const requestMic = () => {
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then((stream) => {
                stream.getTracks().forEach((t) => t.stop());
                localStorage.setItem('lcbd_mic_ok', '1');
                setHasMicPerm(true);
            })
            .catch(() => {
                alert("Permission denied — Settings → Apps → Learncarebd → Microphone → Allow");
            });
    };

    const handleCodeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        let v = e.target.value.replace(/[^A-Z0-9]/gi, '').toUpperCase();
        let parts = [];
        if (v.length > 0) parts.push(v.substring(0, 4));
        if (v.length > 4) parts.push(v.substring(4, 8));
        if (v.length > 8) parts.push(v.substring(8, 12));
        setCodeInput(parts.join('-'));
    };

    const activateApp = () => {
        if (!codeInput) {
            setGateMsg({ text: 'Code লিখুন', type: 'error' });
            return;
        }
        setIsUnlocking(true);
        setGateMsg({ text: 'ভ্যালিডেশন হচ্ছে...', type: 'loading' });

        const deviceId = getDeviceId();
        const cbName = 'lcbdCb' + Date.now();

        (window as any)[cbName] = function (res: any) {
            delete (window as any)[cbName];
            setIsUnlocking(false);
            if (res.success) {
                localStorage.setItem('lcbd_activated', '1');
                localStorage.setItem('lcbd_code', codeInput);
                setGateMsg({ text: '', type: '' });
                setIsActivated(true);
                if (activeTab === 'all') {
                    setActiveLetter('A');
                }
                // Persist unlock to student's account if logged in
                fetch('/api/account/redeem', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code: codeInput, source: 'google_sheet' }),
                }).catch(() => {});
            } else {
                const msgs: any = {
                    'used': '❌ এই Code আজ ওকটি Device এ ব্যবহার হয়েছে',
                    'invalid': '❌ Code সঠিক নয় — মিলিয়ে দেখুন',
                    'missing': '❌ Code লিখুন',
                    'server': '❌ সার্ভার Error — পুনরায় চেষ্টা করুন'
                };
                setGateMsg({ text: msgs[res.error] || '❌ ভুল হয়েছে', type: 'error' });
            }
        };

        const s = document.createElement('script');
        s.src = `${LCBD_SCRIPT_URL}?code=${encodeURIComponent(codeInput)}&device=${encodeURIComponent(deviceId)}&callback=${cbName}`;
        s.onerror = () => {
            delete (window as any)[cbName];
            setIsUnlocking(false);
            setGateMsg({ text: '❌ সার্ভার সংযোগ নেই — শিঘ্রই চেষ্টা করুন', type: 'error' });
        };
        document.head.appendChild(s);
    };

    const parseCsvRows = (rows: any[][]) => {
        return rows.slice(1).map((v: any) => {
            let word = (v[1] || '').toString().trim();
            let extra = '';
            if (word.includes('(')) {
                const p = word.split('(');
                word = p[0].trim();
                extra = '(' + p[1];
            }
            const rawFile = (v[7] || '').toString().trim();
            const rawUrl = (v[8] || '').toString().trim();
            const fallbackName = rawUrl ? rawUrl.split('/').pop()?.split('?')[0] || '' : '';
            const audioFile = rawFile || fallbackName;
            const resolvedAudio = audioFile
                ? `${GITHUB_OXFORD_AUDIO_BASE}${encodeURIComponent(audioFile)}`
                : '';
            const { posList, primaryPos } = parsePosTags(extra);
            const mean = (v[4] || '').toString();
            const exen = (v[5] || '').toString();
            const topics = classifyWordTopics(word, mean, exen);
            const verbRank = getVerbImportanceRank(word, primaryPos, posList);
            return {
                sno: (v[0] || '').toString().trim(),
                word,
                extra,
                ipa: v[2] || '',
                pron: v[3] || '',
                mean,
                exen,
                exbn: v[6] || '',
                audioFile,
                audio: resolvedAudio,
                posList,
                primaryPos,
                topics,
                verbRank,
            };
        }).filter(w => Boolean(w.word));
    };

    const loadData = () => {
        // 1. Instant localStorage cache hit (0ms boot instead of 11s CSV wait)
        let hadCache = false;
        try {
            const rawCached = localStorage.getItem('lcbd_csv_raw_v1');
            const cachedAt = Number(localStorage.getItem('lcbd_csv_ts_v1') || '0');
            if (rawCached && Date.now() - cachedAt < 1000 * 60 * 60 * 24) {
                const parsed = Papa.parse(rawCached, { header: false, skipEmptyLines: true });
                const list = parseCsvRows(parsed.data as any[][]);
                if (list.length > 0) {
                    setWords(list);
                    setLoading(false);
                    hadCache = true;
                }
            }
        } catch {
            /* ignore localStorage quota errors */
        }

        // 2. Fetch fast server/CDN cached CSV (/api/dictionary-3000) with fallback to direct CSV_URL
        fetch('/api/dictionary-3000')
            .then(r => (r.ok ? r.text() : Promise.reject(new Error('edge miss'))))
            .then(csvText => {
                const parsed = Papa.parse(csvText, { header: false, skipEmptyLines: true });
                const list = parseCsvRows(parsed.data as any[][]);
                if (list.length > 0) {
                    setWords(list);
                    setLoading(false);
                    try {
                        localStorage.setItem('lcbd_csv_raw_v1', csvText);
                        localStorage.setItem('lcbd_csv_ts_v1', String(Date.now()));
                    } catch { /* ignore quota */ }
                }
            })
            .catch(() => {
                if (hadCache) return;
                Papa.parse(CSV_URL, {
                    download: true,
                    header: false,
                    skipEmptyLines: true,
                    complete: (r) => {
                        const parsedWords = parseCsvRows(r.data as any[][]);
                        setWords(parsedWords);
                        setLoading(false);
                    },
                    error: () => {
                        setLoading(false);
                    },
                });
            });
    };

    const demoWords = useMemo(() => selectDemoWords(words, 20), [words]);
    const activeDataset = effectiveActivated ? words : demoWords;
    const dailyWords = useMemo(() => getDailyWords(activeDataset, 10), [activeDataset]);

    const top500Verbs = useMemo(() => {
        const seen = new Set<string>();
        const verbs = activeDataset
            .filter(w => w.posList.includes('verb'))
            .sort((a, b) => a.verbRank - b.verbRank || a.word.localeCompare(b.word));
        const unique500: WordData[] = [];
        for (const v of verbs) {
            const key = v.word.toLowerCase().replace(/[0-9]+$/g, '').trim();
            if (seen.has(key)) continue;
            seen.add(key);
            unique500.push(v);
            if (unique500.length >= 500) break;
        }
        return unique500;
    }, [activeDataset]);

    const topicCounts = useMemo(() => {
        const map: Record<TopicKey, number> = {
            home_daily: 0,
            education_study: 0,
            work_business: 0,
            food_dining: 0,
            health_body: 0,
            travel_transport: 0,
            communication_action: 0,
            emotion_character: 0,
            nature_weather: 0,
            tech_media: 0,
            society_law: 0,
            shopping_clothing: 0,
            sports_leisure: 0,
            time_numbers: 0,
        };
        for (const w of activeDataset) {
            for (const t of w.topics) map[t]++;
        }
        return map;
    }, [activeDataset]);

    const posCounts = useMemo(() => ({
        noun: activeDataset.filter(w => w.posList.includes('noun')).length,
        adjective: activeDataset.filter(w => w.posList.includes('adjective')).length,
        verb: activeDataset.filter(w => w.posList.includes('verb')).length,
        adverb: activeDataset.filter(w => w.posList.includes('adverb')).length,
        phrasal_verb: activeDataset.filter(w => w.posList.includes('phrasal_verb')).length,
        other_pos: activeDataset.filter(w =>
            w.posList.includes('preposition') ||
            w.posList.includes('conjunction') ||
            w.posList.includes('pronoun')
        ).length,
    }), [activeDataset]);

    const tabPool = useMemo(() => {
        switch (activeTab) {
            case 'daily':
                return dailyWords;
            case 'top500_verbs':
                return top500Verbs;
            case 'topics':
                return activeDataset.filter(w => w.topics.includes(selectedTopic));
            case 'pos':
                if (selectedPos === 'other_pos') {
                    return activeDataset.filter(w =>
                        w.posList.includes('preposition') ||
                        w.posList.includes('conjunction') ||
                        w.posList.includes('pronoun')
                    );
                }
                return activeDataset.filter(w => w.posList.includes(selectedPos));
            case 'saved':
                return activeDataset.filter(w => savedSnos.includes(w.sno));
            case 'mistakes':
                return activeDataset.filter(w => mistakeSnos.includes(w.sno));
            case 'all':
            default:
                return activeDataset;
        }
    }, [activeDataset, dailyWords, top500Verbs, activeTab, selectedTopic, selectedPos, savedSnos, mistakeSnos]);

    const tabCounts = useMemo(() => ({
        daily: dailyWords.length,
        all: activeDataset.length,
        top500_verbs: top500Verbs.length,
        topics: TOPIC_LIST.length,
        pos: posCounts.noun + posCounts.adjective + posCounts.verb,
        saved: savedSnos.filter(sno => activeDataset.some(w => w.sno === sno)).length,
        mistakes: mistakeSnos.filter(sno => activeDataset.some(w => w.sno === sno)).length,
    }), [activeDataset, dailyWords.length, top500Verbs.length, posCounts, savedSnos, mistakeSnos]);

    const dueSrsWords = useMemo(() => {
        const validSet = new Set(activeDataset.map(w => w.sno));
        const dueSnos = new Set(getDueSrsSnos(srsMap, validSet));
        return activeDataset.filter(w => dueSnos.has(w.sno));
    }, [activeDataset, srsMap]);

    const dailyMasteredCount = useMemo(() => {
        if (masteredSnos.length === 0) return 0;
        const mSet = new Set(masteredSnos);
        return dailyWords.filter(w => mSet.has(w.sno)).length;
    }, [dailyWords, masteredSnos]);

    const levelInfo = useMemo(() => getVocabularyLevel(learnerStats.xp), [learnerStats.xp]);

    const filteredWords = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        if (q) {
            return tabPool.filter(w =>
                w.word.toLowerCase().includes(q) ||
                w.mean.toLowerCase().includes(q) ||
                w.pron.toLowerCase().includes(q)
            );
        }
        if (activeLetter === 'ALL') return tabPool;
        return tabPool.filter(w => w.word.toUpperCase().startsWith(activeLetter));
    }, [tabPool, searchQuery, activeLetter]);

    const displayedWords = useMemo(() => {
        return filteredWords.slice(0, visibleLimit);
    }, [filteredWords, visibleLimit]);

    // Pre-warm audio cache for first visible words so pronunciation plays instantly on tap
    useEffect(() => {
        if (!displayedWords.length) return;
        const timer = window.setTimeout(() => {
            displayedWords.slice(0, 6).forEach((w) => {
                const clean = w.word.replace(/[0-9]+$/g, '').trim();
                if (clean || w.audioFile) void prefetchAudio(clean, w.audioFile);
            });
        }, 120);
        return () => window.clearTimeout(timer);
    }, [displayedWords]);

    const poolMasteredCount = useMemo(() => {
        if (masteredSnos.length === 0) return 0;
        const mSet = new Set(masteredSnos);
        return tabPool.filter(w => mSet.has(w.sno)).length;
    }, [tabPool, masteredSnos]);

    const stopPlaylistPlayback = () => {
        playlistTokenRef.current++;
        setIsPlaylistPlaying(false);
        stopFastAudio();
    };

    const handleSelectTab = (tab: ActiveFilterTab) => {
        stopPlaylistPlayback();
        setActiveTab(tab);
        setSearchQuery('');
        setVisibleLimit(60);
        setOpenWordSno(null);
        setFlashIndex(0);
        setFlashFlipped(false);
        setActiveLetter(!effectiveActivated ? 'ALL' : tab === 'all' ? 'A' : 'ALL');
        setStudyMode('list');
    };

    const awardXp = (delta: number) => {
        if (delta <= 0) return;
        setLearnerStats(prev => {
            const next = updateDailyStreakAndXp(prev, delta);
            localStorage.setItem('lcbd_stats_v1', JSON.stringify(next));
            return next;
        });
    };

    const recordMistake = (sno: string) => {
        setMistakeSnos(prev => {
            if (prev.includes(sno)) return prev;
            const next = [sno, ...prev];
            localStorage.setItem('lcbd_mistakes_v1', JSON.stringify(next));
            return next;
        });
    };

    const clearMistake = (sno: string) => {
        setMistakeSnos(prev => {
            if (!prev.includes(sno)) return prev;
            const next = prev.filter(id => id !== sno);
            localStorage.setItem('lcbd_mistakes_v1', JSON.stringify(next));
            return next;
        });
    };

    const rateSrsWord = (sno: string, rating: SrsReviewRating, totalPoolLen: number) => {
        setSrsMap(prev => {
            const next = { ...prev, [sno]: computeNextSrsState(prev[sno], rating) };
            localStorage.setItem('lcbd_srs_v1', JSON.stringify(next));
            return next;
        });
        if (rating === 'again') {
            recordMistake(sno);
        } else {
            clearMistake(sno);
            awardXp(5);
        }
        setRevisionRevealed(false);
        if (totalPoolLen > 1) {
            setRevisionIndex(i => (i + 1) % totalPoolLen);
        }
    };

    const filterLetter = (letter: string) => {
        setActiveLetter(letter);
        setSearchQuery('');
        setVisibleLimit(60);
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
        setVisibleLimit(60);
    };

    const toggleSaved = (sno: string) => {
        setSavedSnos(prev => {
            const next = prev.includes(sno) ? prev.filter(id => id !== sno) : [...prev, sno];
            localStorage.setItem('lcbd_saved_v1', JSON.stringify(next));
            return next;
        });
    };

    const toggleMastered = (sno: string) => {
        const adding = !masteredSnos.includes(sno);
        setMasteredSnos(prev => {
            const next = prev.includes(sno) ? prev.filter(id => id !== sno) : [...prev, sno];
            localStorage.setItem('lcbd_mastered_v1', JSON.stringify(next));
            return next;
        });
        if (adding) {
            clearMistake(sno);
            awardXp(5);
            setSrsMap(prev => {
                if (prev[sno]) return prev;
                const next = { ...prev, [sno]: computeNextSrsState(undefined, 'good') };
                localStorage.setItem('lcbd_srs_v1', JSON.stringify(next));
                return next;
            });
        }
    };

    const startQuizFromPool = () => {
        stopPlaylistPlayback();
        const pool = filteredWords.length >= 4 ? filteredWords : tabPool;
        if (pool.length < 4) {
            alert('Quiz শুরু করতে এই তালিকায় অন্তত ৪টি শব্দ থাকতে হবে।');
            return;
        }
        const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
        const questions = shuffled.map((w) => {
            const distractors = activeDataset
                .filter(other => other.sno !== w.sno && other.mean.trim() && other.mean.trim() !== w.mean.trim())
                .sort(() => Math.random() - 0.5)
                .slice(0, 3)
                .map(d => d.mean);
            const allOpts = [w.mean, ...distractors].sort(() => Math.random() - 0.5);
            return {
                word: w,
                options: allOpts,
                correctIndex: allOpts.indexOf(w.mean),
            };
        });
        setQuizItems(questions);
        setQuizIndex(0);
        setQuizSelected(null);
        setQuizScore(0);
        setQuizDone(false);
        setStudyMode('quiz');
    };

    const playRawText = (text: string, sno?: string) => {
        const clean = text.split('/')[0].replace(/[0-9]+$/g, '').trim();
        if (!clean || clean === '—') return;
        const token = ++playTokenRef.current;
        if (sno) setPlayingSno(sno);
        playFastAudio({
            text: clean,
            onEnd: () => {
                if (playTokenRef.current === token && sno) {
                    setPlayingSno(prev => (prev === sno ? null : prev));
                }
            },
        });
    };

    const playConversation = (lines: string[], sno?: string) => {
        const cleanLines = lines.map(l => l.trim()).filter(Boolean);
        if (cleanLines.length === 0) return;
        const token = ++playTokenRef.current;
        if (sno) setPlayingSno(sno);

        // Prefetch second line while first line plays
        if (cleanLines[1]) void prefetchAudio(cleanLines[1]);

        const playAt = (idx: number) => {
            if (playTokenRef.current !== token || idx >= cleanLines.length) {
                if (playTokenRef.current === token && sno) {
                    setPlayingSno(prev => (prev === sno ? null : prev));
                }
                return;
            }
            if (cleanLines[idx + 1]) void prefetchAudio(cleanLines[idx + 1]);
            playFastAudio({
                text: cleanLines[idx],
                rate: 0.94,
                onEnd: () => {
                    if (playTokenRef.current !== token) return;
                    if (idx + 1 < cleanLines.length) {
                        window.setTimeout(() => playAt(idx + 1), 180);
                    } else if (sno) {
                        setPlayingSno(prev => (prev === sno ? null : prev));
                    }
                },
            });
        };

        playAt(0);
    };

    const startPlaylistAt = (idx: number, deck: WordData[], includeConv: boolean) => {
        if (deck.length === 0) return;
        const safeIdx = ((idx % deck.length) + deck.length) % deck.length;
        const w = deck[safeIdx];
        const token = ++playlistTokenRef.current;
        setPlaylistIndex(safeIdx);
        setIsPlaylistPlaying(true);

        const conv = buildWordConversation(w.word, w.mean, w.exen, w.exbn, w.primaryPos, w.topics);
        const queue: string[] = [
            w.word.replace(/[0-9]+$/g, '').trim(),
            ...(includeConv ? [conv.lines[0].en, conv.lines[1].en] : []),
        ].filter(Boolean);

        // Prefetch next playlist word
        const nextWord = deck[(safeIdx + 1) % deck.length];
        if (nextWord) void prefetchAudio(nextWord.word, nextWord.audioFile);

        const playStep = (step: number) => {
            if (playlistTokenRef.current !== token) return;
            if (step >= queue.length) {
                window.setTimeout(() => {
                    if (playlistTokenRef.current === token) {
                        startPlaylistAt(safeIdx + 1, deck, includeConv);
                    }
                }, 750);
                return;
            }

            playFastAudio({
                text: queue[step],
                audioFile: step === 0 ? w.audioFile : undefined,
                rate: 0.94,
                onEnd: () => {
                    if (playlistTokenRef.current !== token) return;
                    window.setTimeout(() => playStep(step + 1), step === 0 ? 280 : 200);
                },
            });
        };

        playStep(0);
    };

    const toggleDetails = (sno: string) => {
        setOpenWordSno(prev => {
            const next = prev === sno ? null : sno;
            if (next) {
                const target = activeDataset.find(item => item.sno === sno);
                if (target) {
                    const conv = buildWordConversation(target.word, target.mean, target.exen, target.exbn, target.primaryPos, target.topics);
                    if (target.exen) void prefetchAudio(target.exen);
                    if (conv.lines[0]?.en) void prefetchAudio(conv.lines[0].en);
                }
            }
            return next;
        });
    };

    const playTokenRef = useRef(0);
    const activeAudioRef = useRef<HTMLAudioElement | null>(null);

    const speakWordFallback = (wordText: string, sno?: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            setPlayingSno(null);
            return;
        }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(wordText);
        u.lang = 'en-GB';
        u.rate = 0.9;
        u.onend = () => setPlayingSno((prev) => (prev === sno ? null : prev));
        u.onerror = () => setPlayingSno((prev) => (prev === sno ? null : prev));
        window.speechSynthesis.speak(u);
    };

    const playAudio = (w: WordData) => {
        const cleanWord = w.word.replace(/[0-9]+$/g, '').trim();
        if (!cleanWord && !w.audioFile) return;
        const token = ++playTokenRef.current;
        setPlayingSno(w.sno);

        playFastAudio({
            text: cleanWord || w.audioFile,
            audioFile: w.audioFile,
            onEnd: () => {
                if (playTokenRef.current === token) {
                    setPlayingSno((prev) => (prev === w.sno ? null : prev));
                }
            },
        });
    };

    // Speech Recognition Logic
    const lcbdLev = (a: string, b: string) => {
        const dp = Array.from({ length: b.length + 1 }, (_, i) => [i]);
        for (let j = 0; j <= a.length; j++) dp[0][j] = j;
        for (let i = 1; i <= b.length; i++)
            for (let j = 1; j <= a.length; j++)
                dp[i][j] = b[i - 1] === a[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i][j - 1], dp[i - 1][j]);
        return dp[b.length][a.length];
    };

    const lcbdScore = (h: string, e: string) => {
        if (!h) return 0;
        if (h === e) return 100;
        if (h.includes(e)) return 95;
        const d = lcbdLev(h, e);
        return Math.max(0, Math.round((1 - d / Math.max(h.length, e.length)) * 100));
    };

    const playSound = (score: number) => {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const p = (f: number, t: number, d: number) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.connect(g); g.connect(ctx.destination);
            o.type = 'sine'; o.frequency.value = f;
            g.gain.setValueAtTime(0.3, ctx.currentTime + t);
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + d);
            o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + d);
        };
        if (score >= 90) [[523, 0], [659, 0.15], [784, 0.3], [1047, 0.5]].forEach(([f, t]) => p(f, t, 0.35));
        else if (score >= 70) [[440, 0], [523, 0.22]].forEach(([f, t]) => p(f, t, 0.32));
        else if (score >= 50) p(330, 0, 0.45);
        else [[280, 0], [200, 0.22]].forEach(([f, t]) => p(f, t, 0.35));
    };

    const generateResultHTML = (score: number, heard: string) => {
        playSound(score);
        const c = score >= 90 ? '#059669' : score >= 70 ? '#2563eb' : score >= 50 ? '#d97706' : '#dc2626';
        const e = score >= 90 ? '🎉' : score >= 70 ? '👍' : score >= 50 ? '💪' : '🔄';
        const l = score >= 90 ? 'অসাধারণ! নিখুঁত উচ্চারণ!' : score >= 70 ? 'বেশ ভালো!' : score >= 50 ? 'আরেকটু চেষ্টা করুন' : 'আবার বলুন';
        return `<div style="background:${c}10;border:1.5px solid ${c}35;border-radius:12px;padding:14px 15px;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                <span style="font-size:36px;font-weight:900;color:${c};line-height:1;font-family:'Inter',sans-serif;">${score}%</span>
                <span style="font-size:26px;line-height:1">${e}</span>
                <div style="flex:1;min-width:0;">
                    <div style="font-size:15px;font-weight:700;color:${c}">${l}</div>
                    <div style="font-size:11px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">আপনি বলেছেন: "<strong style="color:#475569">${heard || 'বোঝা যায়নি'}</strong>"</div>
                </div>
            </div>
            <div style="background:#e5e7eb;border-radius:6px;height:8px;overflow:hidden;">
                <div style="width:${score}%;height:100%;background:linear-gradient(90deg,${c},${c}aa);border-radius:6px;transition:width 1s ease"></div>
            </div>
        </div>`;
    };

    const startMic = (sno: string, word: string) => {
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) { alert('Chrome বা Edge Browser ব্যবহার করুন'); return; }
        
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        setOpenWordSno(sno); // Ensure details panel is open
        setRecordingSno(sno);
        
        setRecordingResult(prev => ({
            ...prev,
            [sno]: { html: `<div style="display:flex;align-items:center;gap:10px;padding:11px 14px;background:#eff6ff;border-radius:10px;margin-bottom:12px;"><span style="font-size:20px">⏳</span><span style="color:#4f46e5;font-weight:600;font-size:14px;">মাইক্রোফোন চালু হচ্ছে...</span></div>` }
        }));

        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                stream.getTracks().forEach(t => t.stop());
                
                setRecordingResult(prev => ({
                    ...prev,
                    [sno]: { html: `<div style="display:flex;align-items:center;gap:10px;padding:11px 14px;background:#eff6ff;border-radius:10px;margin-bottom:12px;"><span style="font-size:20px;animation:lcbd-pulse 1s infinite;display:inline-block">🎤</span><span style="color:#4f46e5;font-weight:600;font-size:14px;">বলুন... "${word}"</span></div>` }
                }));

                const r = new SR();
                r.lang = 'en-US'; r.continuous = false; r.interimResults = false; r.maxAlternatives = 5;
                
                r.onresult = (e: any) => {
                    let best = 0, heard = '';
                    const exp = word.toLowerCase();
                    for (let i = 0; i < e.results[0].length; i++) {
                        const t = e.results[0][i].transcript.trim().toLowerCase();
                        const s = lcbdScore(t, exp);
                        if (s > best) { best = s; heard = t; }
                    }
                    setRecordingResult(prev => ({ ...prev, [sno]: { html: generateResultHTML(best, heard) } }));
                    setRecordingSno(null);
                };
                
                r.onerror = (e: any) => {
                    const msgs: any = { 'not-allowed': '❌ অনুমতি নেই', 'no-speech': '🔇 কথা শোনা যায়নি — আবার বলুন', 'audio-capture': '🎤 মাইক্রোফোন পাওয়া যাচ্ছে না', 'network': '🌐 Internet সংযোগ প্রয়োজন', 'aborted': '⏹ বাতিল' };
                    setRecordingResult(prev => ({
                        ...prev,
                        [sno]: { html: `<div style="background:#fff1f1;border:1.5px solid #fca5a5;border-radius:10px;padding:12px;margin-bottom:12px;text-align:center;"><div style="font-weight:700;color:#dc2626;font-size:14px;margin-bottom:3px">${msgs[e.error] || '❌ ' + e.error}</div></div>` }
                    }));
                    setRecordingSno(null);
                };
                
                r.onend = () => { setRecordingSno(null); };
                
                try { r.start(); recognitionRef.current = r; } catch (e) { setRecordingSno(null); }
            })
            .catch(() => {
                setRecordingResult(prev => ({
                    ...prev,
                    [sno]: { html: `<div style="background:#fff1f1;border:1.5px solid #fca5a5;border-radius:12px;padding:16px;margin-bottom:12px;text-align:center;"><div style="font-size:32px;margin-bottom:6px">🎤</div><div style="font-weight:700;color:#dc2626;font-size:15px;margin-bottom:10px">মাইক্রোফোন অনুমতি দিন</div><div style="font-size:11px;color:#9ca3af;line-height:1.6">🔒 Address bar → Microphone → Allow → Reload</div></div>` }
                }));
                setRecordingSno(null);
            });
    };

    const buyHref = embeddedDemo ? '#buy' : '/courses/oxford-3000-vocabulary-mastery#buy';

    return (
        <div className={embeddedDemo ? 'rounded-[28px] border-2 border-indigo-200/90 bg-[#FAF9F6] shadow-xl overflow-hidden' : 'min-h-screen bg-[#FAF9F6] pb-24 md:pb-10'}>
            {!embeddedDemo && <Navbar />}
            <div className="py-3.5 sm:py-8 px-3 sm:px-5">
            <style dangerouslySetInnerHTML={{__html: `
                .lcbd-wrap, .lcbd-wrap * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; font-family: 'Plus Jakarta Sans', 'Hind Siliguri', 'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, sans-serif !important; }
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                .lcbd-wrap { max-width: 820px; margin: 0 auto; }
                .lcbd-header { background: #ffffff; border: 1px solid rgba(15,23,42,0.08); padding: 16px 15px; border-radius: 22px; box-shadow: 0 8px 28px rgba(15,23,42,0.045); margin-bottom: 12px; position: relative; overflow: hidden; }
                .lcbd-header::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #4f46e5, #0d9488, #f59e0b); }
                .lcbd-header h2 { color: #0f172a; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; margin: 0; line-height: 1.25; }
                .lcbd-header p { color: #475569; font-size: 12.5px; font-weight: 500; margin-top: 4px; line-height: 1.45; }
                .lcbd-body { padding: 2px 0 28px; background: transparent; min-height: 480px; }
                .lcbd-sw { position: relative; margin-bottom: 10px; }
                .lcbd-sw-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 15px; pointer-events: none; z-index: 1; line-height: 1; }
                .lcbd-search { width: 100%; padding: 12px 14px 12px 40px; border: 1.5px solid rgba(15,23,42,0.1); border-radius: 15px; font-size: 14px; font-weight: 500; outline: none; background: #ffffff; box-shadow: 0 2px 10px rgba(15,23,42,0.03); transition: border-color 0.2s, box-shadow 0.2s; color: #0f172a; }
                .lcbd-search:focus { border-color: #4f46e5; box-shadow: 0 0 0 4px rgba(79,70,229,0.1); }
                .lcbd-alpha { display: flex; flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; gap: 6px; justify-content: flex-start; margin-bottom: 10px; background: #ffffff; padding: 8px 10px; border-radius: 15px; border: 1px solid rgba(15,23,42,0.08); box-shadow: 0 2px 8px rgba(15,23,42,0.025); scrollbar-width: none; }
                .lcbd-alpha::-webkit-scrollbar { display: none; }
                .lcbd-lbtn { flex-shrink: 0; min-width: 34px; height: 31px; padding: 0 10px; border: 1px solid rgba(15,23,42,0.08); background: #faf9f6; color: #475569; cursor: pointer; border-radius: 10px; font-weight: 700; font-size: 12px; transition: all 0.15s; line-height: 1; display: inline-flex; align-items: center; justify-content: center; }
                .lcbd-lbtn:hover { border-color: #4f46e5; color: #4f46e5; background: #eef2ff; }
                .lcbd-lbtn.active { background: #0f172a; color: white; border-color: #0f172a; box-shadow: 0 3px 8px rgba(15,23,42,0.2); }
                .lcbd-item { background: #ffffff; border: 1px solid rgba(15,23,42,0.08); margin-bottom: 8px; border-radius: 18px; overflow: hidden; box-shadow: 0 2px 10px rgba(15,23,42,0.03); transition: transform 0.15s ease, box-shadow 0.2s, border-color 0.15s; }
                .lcbd-item:hover { border-color: #c7d2fe; box-shadow: 0 6px 18px rgba(79,70,229,0.08); }
                .lcbd-head { padding: 11px 12px; display: flex; align-items: center; cursor: pointer; gap: 9px; transition: background 0.15s; }
                .lcbd-head:active { background: #f8fafc; }
                .lcbd-sno { font-size: 11px; color: #4f46e5; font-weight: 800; min-width: 28px; height: 28px; flex-shrink: 0; line-height: 1; display: flex; align-items: center; justify-content: center; background: #eef2ff; border: 1px solid #e0e7ff; border-radius: 9px; padding: 0 5px; }
                .lcbd-wstack { flex: 1; min-width: 0; padding-right: 4px; }
                .lcbd-wrow { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
                .lcbd-wmain { font-weight: 800; color: #0f172a; font-size: 17.5px; line-height: 1.2; letter-spacing: -0.02em; word-break: break-word; }
                .lcbd-wextra { font-size: 11px; color: #64748b; font-weight: 600; flex-shrink: 0; }
                .lcbd-ipa { display: block; color: #4338ca; font-size: 12.5px; font-weight: 600; margin-top: 2px; word-break: break-word; line-height: 1.35; }
                .lcbd-btns { display: flex; gap: 5px; flex-shrink: 0; align-items: center; }
                .lcbd-sbtn { font-size: 14px; color: white; background: linear-gradient(135deg, #4f46e5, #6366f1); border: none; border-radius: 50%; width: 34px; height: 34px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 10px rgba(79,70,229,0.28); transition: transform 0.14s; flex-shrink: 0; }
                .lcbd-sbtn:active { transform: scale(0.9); }
                .lcbd-mbtn { font-size: 14px; color: white; background: linear-gradient(135deg, #059669, #10b981); border: none; border-radius: 50%; width: 34px; height: 34px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 10px rgba(5,150,105,0.28); transition: transform 0.14s; flex-shrink: 0; }
                .lcbd-mbtn:active { transform: scale(0.9); }
                .lcbd-mbtn.recording { background: linear-gradient(135deg, #ef4444, #dc2626); box-shadow: 0 3px 12px rgba(239,68,68,0.45); animation: lcbd-pulse 1s infinite; }
                @keyframes lcbd-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.14)} }
                .lcbd-details { padding: 10px 12px 12px; background: #faf9f6; border-top: 1px solid rgba(15,23,42,0.08); }
                .lcbd-dgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
                @media(min-width:768px){ .lcbd-alpha { flex-wrap: wrap; justify-content: center; } .lcbd-header { padding: 20px 22px; } }
                @media(max-width:540px){ .lcbd-wmain { font-size: 16.5px; } }
                .lcbd-dcard { background: white; border: 1px solid rgba(15,23,42,0.08); border-radius: 12px; padding: 9px 11px; }
                .lcbd-dlabel { font-size: 10px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 2px; }
                .lcbd-pron { color: #b91c1c; font-weight: 700; font-size: 15.5px; line-height: 1.3; display: block; }
                .lcbd-mean { color: #0f172a; font-weight: 700; font-size: 15.5px; line-height: 1.3; display: block; }
                .lcbd-exbox { background: #ffffff; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(15,23,42,0.08); border-left: 3.5px solid #4f46e5; }
                .lcbd-exlabel { font-size: 10px; color: #4338ca; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; display: block; }
                .lcbd-exen { font-size: 14.5px; font-weight: 700; color: #0f172a; display: block; margin-bottom: 3px; line-height: 1.4; }
                .lcbd-exbn { font-size: 13.5px; font-weight: 500; color: #334155; display: block; line-height: 1.45; }
                .lcbd-loading { text-align: center; padding: 48px 20px; color: #64748b; font-size: 15px; font-weight: 600; }
                .lcbd-spinner { width: 36px; height: 36px; border: 3px solid #e2e8f0; border-top-color: #4f46e5; border-radius: 50%; animation: lcbd-spin 0.8s linear infinite; margin: 0 auto 14px; }
                @keyframes lcbd-spin { to { transform: rotate(360deg); } }
                .lcbd-gate { max-width: 460px; margin: 20px auto 12px; background: white; border: 1px solid rgba(15,23,42,0.08); border-radius: 22px; box-shadow: 0 12px 34px rgba(15,23,42,0.07); overflow: hidden; }
                .lcbd-gate-top { background: linear-gradient(180deg, #faf9f6 0%, #f1f5f9 100%); border-bottom: 1px solid rgba(15,23,42,0.08); padding: 20px 18px 16px; text-align: center; }
                .lcbd-gate-icon { font-size: 36px; margin-bottom: 4px; }
                .lcbd-gate-top h3 { color: #0f172a; font-size: 18.5px; font-weight: 800; margin: 0; }
                .lcbd-gate-top p { color: #475569; font-size: 13px; font-weight: 500; margin-top: 5px; }
                .lcbd-gate-body { padding: 18px; background: #ffffff; }
                .lcbd-gate-body label { display: block; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
                .lcbd-code-input { width: 100%; padding: 13px 14px; border: 2px solid #e2e8f0; border-radius: 14px; font-size: 17px; font-weight: 800; text-align: center; letter-spacing: 3px; text-transform: uppercase; outline: none; color: #0f172a; background: #faf9f6; transition: border-color 0.2s, box-shadow 0.2s; }
                .lcbd-code-input:focus { border-color: #4f46e5; background: #ffffff; box-shadow: 0 0 0 4px rgba(79,70,229,0.12); }
                .lcbd-code-input::placeholder { letter-spacing: 1px; font-size: 14px; font-weight: 500; color: #94a3b8; }
                .lcbd-unlock-btn { width: 100%; margin-top: 12px; padding: 13px; background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; border: none; border-radius: 14px; font-size: 15.5px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px rgba(79,70,229,0.28); transition: transform 0.15s, box-shadow 0.15s; }
                .lcbd-unlock-btn:active { transform: scale(0.98); }
                .lcbd-unlock-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
                .lcbd-gate-msg { margin-top: 12px; padding: 10px 14px; border-radius: 12px; font-size: 13px; font-weight: 600; text-align: center; }
                .lcbd-gate-msg.error { background: #fff1f1; color: #dc2626; border: 1px solid #fca5a5; }
                .lcbd-gate-msg.loading { background: #eff6ff; color: #4f46e5; border: 1px solid #bfdbfe; }
                .lcbd-gate-note { margin-top: 12px; font-size: 12px; color: #64748b; text-align: center; line-height: 1.5; }
            `}} />

            {/* Google Fonts used in the design */}
            <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@500;600;700&family=Noto+Sans+Bengali:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />

                <div className="lcbd-wrap">
                    <div className="lcbd-header !p-3 sm:!p-3.5 !mb-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => { stopPlaylistPlayback(); setStudyMode('home'); }}
                                    className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25 flex items-center justify-center text-base shrink-0 cursor-pointer active:scale-95"
                                    title="হোমে যান"
                                >
                                    📘
                                </button>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <h2 className="!text-[15px] sm:!text-lg !m-0 truncate">Oxford 3000+</h2>
                                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                                            effectiveActivated
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                : 'bg-amber-50 border-amber-200 text-amber-800'
                                        }`}>
                                            {effectiveActivated ? '✓ Pro' : `ডেমো ${demoWords.length}`}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5 text-[10.5px] font-bold text-slate-500">
                                        <span className="text-amber-600 font-extrabold">🔥 {learnerStats.streak}d</span>
                                        <span>·</span>
                                        <span className="text-indigo-700 font-extrabold">{levelInfo.emoji} {learnerStats.xp} XP</span>
                                        <span className="hidden sm:inline">· 🎯 {masteredSnos.length} মুখস্থ</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                                <a
                                    href="/downloads/LearnCare-Oxford-3000.apk"
                                    download="LearnCare-Oxford-3000.apk"
                                    className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold transition active:scale-95 inline-flex items-center gap-1"
                                    title="Android App ডাউনলোড (.apk)"
                                >
                                    📱 App
                                </a>
                                <a
                                    href={buyHref}
                                    className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-extrabold transition active:scale-95"
                                >
                                    কিনুন ৳১৪৯
                                </a>
                                {studyMode !== 'home' && (
                                    <button
                                        type="button"
                                        onClick={() => { stopPlaylistPlayback(); setStudyMode('home'); }}
                                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold cursor-pointer active:scale-95 transition"
                                    >
                                        ← হোম
                                    </button>
                                )}
                                {!effectiveActivated && (
                                    <button
                                        type="button"
                                        onClick={() => setShowCodeBar(v => !v)}
                                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition active:scale-95 cursor-pointer ${
                                            showCodeBar
                                                ? 'bg-slate-900 text-white border-slate-900'
                                                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                                        }`}
                                    >
                                        {showCodeBar ? '✕' : '🔑 কোড'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {!effectiveActivated && showCodeBar && (
                            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center gap-2">
                                <input
                                    type="text"
                                    className="flex-1 min-w-0 px-3 py-1.5 rounded-xl border-2 border-slate-200 focus:border-indigo-500 bg-[#FAF9F6] focus:bg-white text-xs sm:text-sm font-extrabold tracking-widest uppercase text-slate-900 outline-none"
                                    value={codeInput}
                                    onChange={handleCodeInput}
                                    placeholder="LCBD-XXXX-XXXX"
                                    maxLength={14}
                                    onKeyDown={(e) => { if (e.key === 'Enter') activateApp() }}
                                />
                                <button
                                    type="button"
                                    onClick={activateApp}
                                    disabled={isUnlocking}
                                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold cursor-pointer active:scale-95 disabled:opacity-60 whitespace-nowrap"
                                >
                                    {isUnlocking ? 'যাচাই...' : 'Unlock'}
                                </button>
                            </div>
                        )}
                        {!effectiveActivated && gateMsg.text && (
                            <div className={`lcbd-gate-msg mt-2 ${gateMsg.type}`}>
                                {gateMsg.text}
                            </div>
                        )}
                    </div>

                    {!hasMicPerm && (
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-2.5 flex items-center gap-2.5">
                            <span className="text-xl">🎤</span>
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-amber-900 text-xs sm:text-sm">Microphone চালু করুন</div>
                                <div className="text-[11px] text-amber-800">উচ্চারণ Test করতে permission দিন</div>
                            </div>
                            <button onClick={requestMic} className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer">
                                ✅ Allow
                            </button>
                        </div>
                    )}

                    <div className="lcbd-body">
                        {studyMode === 'home' && (
                            <div className="space-y-3">
                                {/* Hero Daily Target Card */}
                                <div className="rounded-[22px] bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-4 sm:p-5 text-white shadow-lg shadow-indigo-500/20">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-extrabold text-indigo-100 mb-1.5">
                                                {levelInfo.emoji} Level: {levelInfo.label} · 🔥 {learnerStats.streak} দিনের Streak
                                            </span>
                                            <h3 className="text-lg sm:text-xl font-black leading-snug">
                                                আজকের Daily Goal ({dailyMasteredCount}/{dailyWords.length})
                                            </h3>
                                            <p className="text-xs text-indigo-100/90 mt-0.5">
                                                প্রতিদিন ১০টি শব্দ + ২ লাইনের বাস্তব সংলাপ Practice করুন
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="text-lg sm:text-2xl font-black leading-none">{learnerStats.xp}</div>
                                            <div className="text-[10px] font-bold text-indigo-200 uppercase">Total XP</div>
                                        </div>
                                    </div>

                                    <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden mt-3 mb-3.5">
                                        <div
                                            className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                                            style={{ width: `${dailyWords.length > 0 ? Math.min(100, Math.round((dailyMasteredCount / dailyWords.length) * 100)) : 0}%` }}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleSelectTab('daily')}
                                            className="px-3 py-2.5 rounded-xl bg-white text-indigo-700 font-black text-xs sm:text-sm shadow-sm hover:bg-indigo-50 active:scale-95 transition cursor-pointer"
                                        >
                                            ▶ আজকের পড়া শুরু
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                stopPlaylistPlayback();
                                                setActiveTab('daily');
                                                setPlaylistIndex(0);
                                                setStudyMode('playlist');
                                            }}
                                            className="px-3 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-extrabold text-xs sm:text-sm active:scale-95 transition cursor-pointer"
                                        >
                                            🎧 Audio প্লেলিস্ট
                                        </button>
                                    </div>
                                </div>

                                {/* Smart SRS Revision & Mistake Alerts */}
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            stopPlaylistPlayback();
                                            setRevisionIndex(0);
                                            setRevisionRevealed(false);
                                            setStudyMode('revision');
                                        }}
                                        className="rounded-2xl border border-emerald-200/90 bg-white p-3.5 text-left shadow-2xs hover:border-emerald-400 active:scale-[0.98] transition cursor-pointer"
                                    >
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-base">🔄</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                                dueSrsWords.length > 0 ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {dueSrsWords.length} বাকি
                                            </span>
                                        </div>
                                        <div className="text-xs sm:text-sm font-black text-slate-900">আজকের রিভিশন</div>
                                        <div className="text-[11px] font-medium text-slate-500 mt-0.5">Spaced Repetition</div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleSelectTab('mistakes')}
                                        className="rounded-2xl border border-rose-200/90 bg-white p-3.5 text-left shadow-2xs hover:border-rose-400 active:scale-[0.98] transition cursor-pointer"
                                    >
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-base">⚠️</span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                                tabCounts.mistakes > 0 ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {tabCounts.mistakes}টি
                                            </span>
                                        </div>
                                        <div className="text-xs sm:text-sm font-black text-slate-900">দুর্বল শব্দ</div>
                                        <div className="text-[11px] font-medium text-slate-500 mt-0.5">Quiz-এ ভুল হওয়া তালিকা</div>
                                    </button>
                                </div>

                                {/* 8-Card Interactive App Module Grid */}
                                <div>
                                    <div className="flex items-center justify-between px-1 mb-2">
                                        <span className="text-xs font-extrabold text-slate-600">সব Feature ও অনুশীলন Module</span>
                                        <span className="text-[11px] font-bold text-slate-400">ট্যাপ করে ভেতরে যান</span>
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSelectTab('all')}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-indigo-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-lg mb-2">📚</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">Dictionary</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{tabCounts.all} শব্দ · A–Z</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleSelectTab('top500_verbs')}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-amber-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg mb-2">🔥</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">Top 500 Verbs</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{tabCounts.top500_verbs}টি V1–V5</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleSelectTab('topics')}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-teal-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center text-lg mb-2">🗂️</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">বিষয়ভিত্তিক</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{TOPIC_LIST.length}টি বিষয়</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleSelectTab('pos')}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-blue-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-lg mb-2">🧩</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">Parts of Speech</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Noun, Verb, Adj</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                stopPlaylistPlayback();
                                                setFlashIndex(0);
                                                setFlashFlipped(false);
                                                setStudyMode('flashcard');
                                            }}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-emerald-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg mb-2">🎴</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">Flashcard</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">ফ্লিপ করে মুখস্থ</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={startQuizFromPool}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-violet-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center text-lg mb-2">🧠</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">১০ নম্বরের Quiz</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">+১০ XP প্রতি উত্তর</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                stopPlaylistPlayback();
                                                setPlaylistIndex(0);
                                                setStudyMode('playlist');
                                            }}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-sky-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center text-lg mb-2">🎧</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">Audio প্লেলিস্ট</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">হাত ছাড়াই শোনা</div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleSelectTab('saved')}
                                            className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs hover:border-amber-300 active:scale-[0.97] transition cursor-pointer"
                                        >
                                            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg mb-2">⭐</span>
                                            <div className="text-xs sm:text-sm font-black text-slate-900">সংরক্ষিত শব্দ</div>
                                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{tabCounts.saved}টি বুকমার্ক</div>
                                        </button>
                                    </div>
                                </div>

                                {/* Android App Download + Direct Purchase Strip */}
                                <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-indigo-50 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xl shrink-0">
                                            📱
                                        </div>
                                        <div>
                                            <p className="text-xs sm:text-sm font-black text-slate-900">
                                                LearnCare Android App (অফলাইন ও ফোনে ব্যবহারের জন্য)
                                            </p>
                                            <p className="text-[11px] text-slate-600">
                                                সরাসরি Android APK ডাউনলোড করুন (4.4 MB) অথবা বই / App প্যাকেজ অর্ডার করুন।
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <a
                                            href="/downloads/LearnCare-Oxford-3000.apk"
                                            download="LearnCare-Oxford-3000.apk"
                                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition shadow-xs"
                                        >
                                            📥 Android APK ডাউনলোড
                                        </a>
                                        <a
                                            href={buyHref}
                                            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black transition shadow-xs"
                                        >
                                            💳 প্যাকেজ ও বই কিনুন →
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Slim Single-Row Navigation & Practice Rail (Shown inside active modules) */}
                        {studyMode !== 'home' && (
                        <div className="mb-2.5 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xs space-y-2">
                            <div className="flex flex-nowrap md:flex-wrap overflow-x-auto no-scrollbar gap-1.5 items-center">
                                {([
                                    { id: 'daily', label: '📅 Daily', badge: tabCounts.daily },
                                    { id: 'all', label: '📚 সকল', badge: tabCounts.all },
                                    { id: 'top500_verbs', label: '🔥 Verbs', badge: tabCounts.top500_verbs },
                                    { id: 'topics', label: '🗂️ বিষয়', badge: tabCounts.topics },
                                    { id: 'pos', label: '🧩 POS', badge: tabCounts.pos },
                                    { id: 'mistakes', label: '⚠️ দুর্বল', badge: tabCounts.mistakes },
                                    { id: 'saved', label: '⭐ সেভ', badge: tabCounts.saved },
                                ] as const).map((tab) => {
                                    const active = studyMode === 'list' && activeTab === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => handleSelectTab(tab.id)}
                                            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer active:scale-95 ${
                                                active
                                                    ? tab.id === 'daily'
                                                        ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent shadow-xs'
                                                        : tab.id === 'top500_verbs'
                                                            ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white border-transparent shadow-xs'
                                                            : tab.id === 'topics'
                                                                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white border-transparent shadow-xs'
                                                                : 'bg-slate-900 text-white border-slate-900 shadow-xs'
                                                    : 'bg-[#FAF9F6] hover:bg-slate-100 text-slate-700 border-slate-200'
                                            }`}
                                        >
                                            <span>{tab.label}</span>
                                            <span className={`text-[10px] px-1.5 rounded-full font-extrabold ${
                                                active ? 'bg-white/25 text-white' : 'bg-white text-slate-500 border border-slate-200'
                                            }`}>
                                                {tab.badge}
                                            </span>
                                        </button>
                                    );
                                })}

                                <span className="h-5 w-px bg-slate-200 shrink-0 mx-0.5" />

                                <button
                                    type="button"
                                    onClick={() => {
                                        setFlashIndex(0);
                                        setFlashFlipped(false);
                                        setStudyMode('flashcard');
                                    }}
                                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer active:scale-95 ${
                                        studyMode === 'flashcard'
                                            ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                                            : 'bg-teal-50/80 text-teal-800 border-teal-200 hover:bg-teal-100'
                                    }`}
                                >
                                    🎴 Flashcard
                                </button>
                                <button
                                    type="button"
                                    onClick={startQuizFromPool}
                                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer active:scale-95 ${
                                        studyMode === 'quiz'
                                            ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                                            : 'bg-violet-50/80 text-violet-800 border-violet-200 hover:bg-violet-100'
                                    }`}
                                >
                                    🧠 Quiz
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        stopPlaylistPlayback();
                                        setPlaylistIndex(0);
                                        setStudyMode('playlist');
                                    }}
                                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer active:scale-95 ${
                                        studyMode === 'playlist'
                                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                                            : 'bg-sky-50/80 text-sky-800 border-sky-200 hover:bg-sky-100'
                                    }`}
                                >
                                    🎧 প্লেলিস্ট
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        stopPlaylistPlayback();
                                        setRevisionIndex(0);
                                        setRevisionRevealed(false);
                                        setStudyMode('revision');
                                    }}
                                    className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer active:scale-95 ${
                                        studyMode === 'revision'
                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                            : 'bg-emerald-50/80 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                    }`}
                                >
                                    🔄 রিভিশন ({dueSrsWords.length})
                                </button>
                            </div>

                            {activeTab === 'daily' && studyMode === 'list' && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-50/70 border border-indigo-200/80 px-3 py-1.5 text-xs">
                                    <span className="font-bold text-indigo-900">
                                        📅 আজকের Daily {dailyWords.length} শব্দ — প্রতিদিন নতুন Batch!
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFlashIndex(0);
                                                setFlashFlipped(false);
                                                setStudyMode('flashcard');
                                            }}
                                            className="px-2.5 py-1 rounded-lg bg-white border border-teal-200 text-teal-800 text-[11px] font-extrabold cursor-pointer active:scale-95"
                                        >
                                            🎴 Card
                                        </button>
                                        <button
                                            type="button"
                                            onClick={startQuizFromPool}
                                            className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-extrabold cursor-pointer active:scale-95"
                                        >
                                            🧠 Quiz
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Sub-panel 1: Top 500 Verbs Tip */}
                            {activeTab === 'top500_verbs' && (
                                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 font-semibold">
                                    🔥 স্পোকেন ও IELTS রাইটিংয়ের সবচেয়ে গুরুত্বপূর্ণ ৫০০টি Verb — প্রতিটি Verb-এর ভেতরে <b>V1 · V2 · V3 · V-ing · V-s/es</b> রূপ এবং Audio পাবেন।
                                </div>
                            )}

                            {/* Sub-panel 2: 14 Thematic Topics (বিষয়ভিত্তিক) */}
                            {activeTab === 'topics' && (
                                <div className="pt-2 border-t border-slate-100">
                                    <p className="text-[11px] font-extrabold text-slate-500 mb-2">
                                        বিষয় নির্বাচন করুন ({TOPIC_LIST.find(t => t.id === selectedTopic)?.labelBn}):
                                    </p>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                                        {TOPIC_LIST.map((topic) => {
                                            const active = selectedTopic === topic.id;
                                            return (
                                                <button
                                                    key={topic.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedTopic(topic.id);
                                                        setVisibleLimit(60);
                                                        setFlashIndex(0);
                                                        setFlashFlipped(false);
                                                    }}
                                                    className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                                                        active
                                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                            : 'bg-[#FAF9F6] hover:bg-emerald-50/60 text-slate-700 border-slate-200'
                                                    }`}
                                                >
                                                    <span className="truncate">{topic.icon} {topic.labelBn}</span>
                                                    <span className={`text-[10px] px-1.5 rounded-full font-extrabold shrink-0 ${
                                                        active ? 'bg-white/25 text-white' : 'bg-white text-slate-500 border border-slate-200'
                                                    }`}>
                                                        {topicCounts[topic.id]}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Sub-panel 3: Parts of Speech Selector */}
                            {activeTab === 'pos' && (
                                <div className="pt-2 border-t border-slate-100">
                                    <p className="text-[11px] font-extrabold text-slate-500 mb-2">
                                        Parts of Speech বেছে নিন:
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {([
                                            { id: 'noun', label: '📦 Noun (বিশেষ্য)', badge: posCounts.noun },
                                            { id: 'adjective', label: '🎨 Adjective (বিশেষণ)', badge: posCounts.adjective },
                                            { id: 'verb', label: '🏃 Verb (ক্রিয়া)', badge: posCounts.verb },
                                            { id: 'adverb', label: '⏱️ Adverb (ক্রিয়া বিশেষণ)', badge: posCounts.adverb },
                                            { id: 'phrasal_verb', label: '⚡ Phrasal Verb', badge: posCounts.phrasal_verb },
                                            { id: 'other_pos', label: '🔗 Prep / Conj / Pron', badge: posCounts.other_pos },
                                        ] as const).map((posTab) => {
                                            const active = selectedPos === posTab.id;
                                            return (
                                                <button
                                                    key={posTab.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedPos(posTab.id);
                                                        setVisibleLimit(60);
                                                        setFlashIndex(0);
                                                        setFlashFlipped(false);
                                                    }}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                                        active
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                            : 'bg-[#FAF9F6] hover:bg-indigo-50/60 text-slate-700 border-slate-200'
                                                    }`}
                                                >
                                                    <span>{posTab.label}</span>
                                                    <span className={`text-[10px] px-1.5 rounded-full font-extrabold ${
                                                        active ? 'bg-white/25 text-white' : 'bg-white text-slate-500 border border-slate-200'
                                                    }`}>
                                                        {posTab.badge}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Compact Search + Inline A-Z Drawer Toggle (Removed bulky desktop switcher bar) */}
                        </div>
                        )}

                        {studyMode === 'playlist' && (
                            <div className="mb-4">
                                {(() => {
                                    const pDeck = (filteredWords.length > 0 ? filteredWords : tabPool.length > 0 ? tabPool : dailyWords);
                                    if (pDeck.length === 0) {
                                        return (
                                            <div className="lcbd-loading rounded-2xl bg-white border border-slate-200">
                                                প্লেলিস্ট চালানোর জন্য এই তালিকায় কোনো শব্দ নেই।
                                            </div>
                                        );
                                    }
                                    const safeIdx = playlistIndex % pDeck.length;
                                    const cur = pDeck[safeIdx];
                                    const conv = buildWordConversation(cur.word, cur.mean, cur.exen, cur.exbn, cur.primaryPos, cur.topics);
                                    return (
                                        <div className="rounded-[22px] border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-[11px] font-extrabold text-sky-800">
                                                    🎧 Hands-Free প্লেলিস্ট ({safeIdx + 1}/{pDeck.length})
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setPlaylistIncludeConv(v => !v)}
                                                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer transition ${
                                                        playlistIncludeConv
                                                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                                            : 'bg-slate-50 text-slate-600 border-slate-200'
                                                    }`}
                                                >
                                                    {playlistIncludeConv ? '💬 সংলাপসহ' : '🔊 শুধু শব্দ'}
                                                </button>
                                            </div>

                                            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 text-center space-y-2 shadow-md">
                                                <div className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider">
                                                    {POS_META[cur.primaryPos].label} · {cur.ipa}
                                                </div>
                                                <h3 className="text-3xl sm:text-4xl font-black tracking-tight">{cur.word}</h3>
                                                <p className="text-sm text-rose-300 font-bold">{cur.pron}</p>
                                                <p className="text-lg sm:text-xl font-extrabold text-emerald-300 pt-1">{cur.mean}</p>
                                            </div>

                                            <div className="space-y-1.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 p-3">
                                                {conv.lines.map((ln) => (
                                                    <div key={ln.speaker} className="text-xs sm:text-sm">
                                                        <span className={`font-black mr-1.5 ${ln.speaker === 'A' ? 'text-indigo-700' : 'text-emerald-700'}`}>{ln.speaker}:</span>
                                                        <span className="font-bold text-slate-900">{ln.en}</span>
                                                        <span className="block text-[11px] text-slate-500 pl-4">{ln.bn}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex items-center justify-center gap-3 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const prevIdx = (safeIdx - 1 + pDeck.length) % pDeck.length;
                                                        startPlaylistAt(prevIdx, pDeck, playlistIncludeConv);
                                                    }}
                                                    className="w-11 h-11 rounded-full border border-slate-200 bg-[#FAF9F6] text-slate-800 text-base font-black flex items-center justify-center cursor-pointer active:scale-90"
                                                >
                                                    ⏮
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (isPlaylistPlaying) {
                                                            stopPlaylistPlayback();
                                                        } else {
                                                            startPlaylistAt(safeIdx, pDeck, playlistIncludeConv);
                                                        }
                                                    }}
                                                    className={`px-6 h-12 rounded-full text-white text-sm font-black shadow-md flex items-center gap-2 cursor-pointer active:scale-95 transition ${
                                                        isPlaylistPlaying
                                                            ? 'bg-rose-600 hover:bg-rose-700'
                                                            : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700'
                                                    }`}
                                                >
                                                    {isPlaylistPlaying ? '⏸ থামান' : '▶ অটো প্লে করুন'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const nextIdx = (safeIdx + 1) % pDeck.length;
                                                        startPlaylistAt(nextIdx, pDeck, playlistIncludeConv);
                                                    }}
                                                    className="w-11 h-11 rounded-full border border-slate-200 bg-[#FAF9F6] text-slate-800 text-base font-black flex items-center justify-center cursor-pointer active:scale-90"
                                                >
                                                    ⏭
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {studyMode === 'revision' && (
                            <div className="mb-4">
                                {(() => {
                                    const revPool = dueSrsWords.length > 0
                                        ? dueSrsWords
                                        : mistakeSnos.length > 0
                                            ? activeDataset.filter(w => mistakeSnos.includes(w.sno))
                                            : dailyWords;

                                    if (revPool.length === 0) {
                                        return (
                                            <div className="lcbd-loading rounded-2xl bg-white border border-slate-200">
                                                রিভিশনের জন্য শব্দ লোড হচ্ছে...
                                            </div>
                                        );
                                    }

                                    const safeRevIdx = revisionIndex % revPool.length;
                                    const rWord = revPool[safeRevIdx];
                                    const rConv = buildWordConversation(rWord.word, rWord.mean, rWord.exen, rWord.exbn, rWord.primaryPos, rWord.topics);

                                    return (
                                        <div className="rounded-[22px] border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800 font-extrabold">
                                                    {dueSrsWords.length > 0
                                                        ? `🔄 Smart রিভিশন (${safeRevIdx + 1}/${revPool.length})`
                                                        : `✨ বোনাস রিভিশন (${safeRevIdx + 1}/${revPool.length})`}
                                                </span>
                                                <span className="text-slate-400">Spaced Repetition</span>
                                            </div>

                                            <div
                                                onClick={() => setRevisionRevealed(v => !v)}
                                                className="cursor-pointer rounded-2xl border-2 border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50/50 to-white p-5 sm:p-7 text-center transition hover:border-emerald-400"
                                            >
                                                <h3 className="text-2xl sm:text-4xl font-black text-slate-900">{rWord.word}</h3>
                                                <p className="text-sm text-indigo-700 font-semibold mt-1">{rWord.ipa} · {rWord.pron}</p>

                                                {revisionRevealed ? (
                                                    <div className="mt-4 pt-4 border-t border-emerald-100 space-y-2.5 text-left">
                                                        <p className="text-xl font-extrabold text-emerald-700 text-center">{rWord.mean}</p>
                                                        <div className="space-y-1.5 rounded-xl bg-white border border-slate-200/80 p-3">
                                                            {rConv.lines.map((ln) => (
                                                                <div key={ln.speaker} className="text-xs sm:text-sm">
                                                                    <span className={`font-black mr-1.5 ${ln.speaker === 'A' ? 'text-indigo-700' : 'text-emerald-700'}`}>{ln.speaker}:</span>
                                                                    <span className="font-bold text-slate-900">{ln.en}</span>
                                                                    <span className="block text-[11px] text-slate-500 pl-4">{ln.bn}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="mt-4 text-xs font-bold text-emerald-700">👆 অর্থ মনে করতে পারছেন? যাচাই করতে Click করুন</p>
                                                )}
                                            </div>

                                            <div className="flex justify-center">
                                                <button type="button" onClick={() => playAudio(rWord)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer active:scale-95">
                                                    🔊 উচ্চারণ শুনুন
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-3 gap-2 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => rateSrsWord(rWord.sno, 'again', revPool.length)}
                                                    className="p-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-[11px] font-extrabold text-center cursor-pointer active:scale-95"
                                                >
                                                    🔄 আবার দেখব
                                                    <span className="block text-[9.5px] font-semibold opacity-75">কঠিন</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => rateSrsWord(rWord.sno, 'good', revPool.length)}
                                                    className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 text-[11px] font-extrabold text-center cursor-pointer active:scale-95"
                                                >
                                                    👍 মনে আছে
                                                    <span className="block text-[9.5px] font-semibold opacity-75">+৫ XP</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => rateSrsWord(rWord.sno, 'easy', revPool.length)}
                                                    className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-600 text-white text-[11px] font-extrabold text-center cursor-pointer active:scale-95"
                                                >
                                                    ⚡ একদম সহজ
                                                    <span className="block text-[9.5px] font-semibold opacity-90">+৫ XP</span>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {studyMode === 'list' && (
                            <>
                                {activeTab !== 'daily' && (
                                <div className="flex items-center gap-1.5 mb-2">
                                    <div className="lcbd-sw flex-1 !mb-0">
                                        <span className="lcbd-sw-icon">🔍</span>
                                        <input
                                            type="text"
                                            className="lcbd-search !py-2.5 !rounded-xl"
                                            value={searchQuery}
                                            onChange={handleSearch}
                                            placeholder="ইংরেজি বা বাংলা অর্থ দিয়ে খুঁজুন..."
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowAlpha(v => !v)}
                                        className={`shrink-0 h-[42px] px-3 rounded-xl border text-xs font-extrabold transition active:scale-95 cursor-pointer ${
                                            showAlpha || activeLetter !== 'ALL'
                                                ? 'bg-slate-900 text-white border-slate-900'
                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        🔤 {activeLetter === 'ALL' ? 'A–Z' : activeLetter}
                                    </button>
                                </div>
                                )}

                                {showAlpha && activeTab !== 'daily' && (
                                <div className="lcbd-alpha">
                                    {(!effectiveActivated || activeTab !== 'all') && (
                                        <button
                                            className={`lcbd-lbtn ${activeLetter === 'ALL' && !searchQuery ? 'active' : ''}`}
                                            onClick={() => { filterLetter('ALL'); setShowAlpha(false); }}
                                        >
                                            সব
                                        </button>
                                    )}
                                    {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => (
                                        <button
                                            key={c}
                                            className={`lcbd-lbtn ${activeLetter === c && !searchQuery ? 'active' : ''}`}
                                            onClick={() => { filterLetter(c); setShowAlpha(false); }}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                                )}
                            </>
                        )}

                        {studyMode === 'flashcard' && (
                            <div className="mb-4">
                                {(() => {
                                    const deck = filteredWords.length > 0 ? filteredWords : tabPool;
                                    if (deck.length === 0) {
                                        return (
                                            <div className="lcbd-loading rounded-2xl bg-white border border-slate-200">
                                                এই ক্যাটাগরিতে কোনো শব্দ পাওয়া যায়নি।
                                            </div>
                                        );
                                    }
                                    const idx = flashIndex % deck.length;
                                    const card = deck[idx];
                                    const isVerb = card.posList.includes('verb');
                                    const forms = isVerb ? getVerbForms(card.word) : null;
                                    const cardConv = buildWordConversation(card.word, card.mean, card.exen, card.exbn, card.primaryPos, card.topics);
                                    return (
                                        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm text-center space-y-4">
                                            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                                                <span>Card {idx + 1} / {deck.length}</span>
                                                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${POS_META[card.primaryPos].color}`}>
                                                    {POS_META[card.primaryPos].label}
                                                </span>
                                            </div>

                                            <div
                                                onClick={() => setFlashFlipped(f => !f)}
                                                className="cursor-pointer rounded-2xl border-2 border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-5 sm:p-7 transition hover:border-indigo-400"
                                            >
                                                <h3 className="text-2xl sm:text-4xl font-black text-slate-900">{card.word}</h3>
                                                <p className="text-sm text-indigo-700 font-semibold mt-1">{card.ipa} · {card.pron}</p>

                                                {flashFlipped ? (
                                                    <div className="mt-4 pt-4 border-t border-indigo-100 space-y-3 text-left">
                                                        <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 text-center">{card.mean}</p>
                                                        {forms && (
                                                            <div className="flex flex-wrap justify-center gap-1.5">
                                                                <span className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-800">V1: {forms.v1}</span>
                                                                <span className="rounded-lg bg-white border border-indigo-200 px-2.5 py-1 text-xs font-bold text-indigo-700">V2: {forms.v2}</span>
                                                                <span className="rounded-lg bg-white border border-purple-200 px-2.5 py-1 text-xs font-bold text-purple-700">V3: {forms.v3}</span>
                                                                <span className="rounded-lg bg-white border border-teal-200 px-2.5 py-1 text-xs font-bold text-teal-700">V-ing: {forms.vIng}</span>
                                                                <span className="rounded-lg bg-white border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-700">V-s: {forms.vS}</span>
                                                            </div>
                                                        )}
                                                        <div className="space-y-1.5 rounded-xl bg-white/90 border border-indigo-100 p-3">
                                                            {cardConv.lines.map((ln) => (
                                                                <div key={ln.speaker} className="text-xs sm:text-sm">
                                                                    <span className={`font-black mr-1.5 ${ln.speaker === 'A' ? 'text-indigo-700' : 'text-emerald-700'}`}>{ln.speaker}:</span>
                                                                    <span className="font-bold text-slate-900">{ln.en}</span>
                                                                    <span className="block text-[11px] text-slate-500 pl-4">{ln.bn}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="mt-4 text-xs font-bold text-indigo-600">👆 অর্থ ও কথোপকথন দেখতে Card-এ Click করুন</p>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center justify-center gap-2">
                                                <button type="button" onClick={() => playAudio(card)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition cursor-pointer">
                                                    🔊 শুনুন
                                                </button>
                                                <button type="button" onClick={() => toggleMastered(card.sno)} className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${masteredSnos.includes(card.sno) ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}`}>
                                                    {masteredSnos.includes(card.sno) ? '✓ শিখেছি' : '✓ শিখেছি মার্ক করুন'}
                                                </button>
                                                <button type="button" onClick={() => { setFlashFlipped(false); setFlashIndex((idx - 1 + deck.length) % deck.length); }} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 cursor-pointer">
                                                    ← আগেরটি
                                                </button>
                                                <button type="button" onClick={() => { setFlashFlipped(false); setFlashIndex((idx + 1) % deck.length); }} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer">
                                                    পরেরটি →
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {studyMode === 'quiz' && (
                            <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
                                {quizDone ? (
                                    <div className="text-center space-y-4">
                                        <div className="text-4xl">🏆</div>
                                        <h3 className="text-xl font-black text-slate-900">Quiz সম্পন্ন হয়েছে!</h3>
                                        <p className="text-3xl sm:text-4xl font-black text-indigo-600">{quizScore} / {quizItems.length}</p>
                                        <p className="text-xs sm:text-sm text-slate-600">
                                            {quizScore >= 8 ? 'অসাধারণ! এই শব্দগুলো আপনার দারুণ আয়ত্তে আছে।' : 'আরও Practice করলে আরও ভালো হবে!'}
                                        </p>
                                        <div className="flex flex-wrap justify-center gap-2">
                                            <button type="button" onClick={startQuizFromPool} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
                                                🔄 নতুন Quiz দিন
                                            </button>
                                            <button type="button" onClick={() => setStudyMode('list')} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold cursor-pointer">
                                                📖 তালিকায় ফিরুন
                                            </button>
                                        </div>
                                    </div>
                                ) : quizItems[quizIndex] ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                                            <span>প্রশ্ন {quizIndex + 1} / {quizItems.length}</span>
                                            <span>Score: {quizScore}</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3 rounded-xl bg-indigo-50/70 border border-indigo-100 p-4">
                                            <div>
                                                <p className="text-xs font-bold text-indigo-700 mb-1">এই শব্দটির সঠিক বাংলা অর্থ কোনটি?</p>
                                                <h3 className="text-2xl font-black text-slate-900">{quizItems[quizIndex].word.word}</h3>
                                                <p className="text-xs text-slate-500 italic">{quizItems[quizIndex].word.ipa} · {quizItems[quizIndex].word.pron}</p>
                                            </div>
                                            <button type="button" onClick={() => playAudio(quizItems[quizIndex].word)} className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer shrink-0">
                                                🔊 শুনুন
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {quizItems[quizIndex].options.map((opt, oi) => {
                                                const answered = quizSelected !== null;
                                                const isRight = oi === quizItems[quizIndex].correctIndex;
                                                const isPicked = oi === quizSelected;
                                                return (
                                                    <button
                                                        key={oi}
                                                        type="button"
                                                        disabled={answered}
                                                        onClick={() => {
                                                            setQuizSelected(oi);
                                                            const qSno = quizItems[quizIndex].word.sno;
                                                            if (isRight) {
                                                                setQuizScore(s => s + 1);
                                                                clearMistake(qSno);
                                                                awardXp(10);
                                                            } else {
                                                                recordMistake(qSno);
                                                            }
                                                        }}
                                                        className={`p-3.5 rounded-xl border text-left text-sm font-bold transition cursor-pointer ${
                                                            !answered
                                                                ? 'bg-white border-slate-200 hover:border-indigo-400 text-slate-800'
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
                                        {quizSelected !== null && (
                                            <div className="flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (quizIndex + 1 >= quizItems.length) {
                                                            setQuizDone(true);
                                                        } else {
                                                            setQuizIndex(i => i + 1);
                                                            setQuizSelected(null);
                                                        }
                                                    }}
                                                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                                                >
                                                    {quizIndex + 1 >= quizItems.length ? 'ফলাফল দেখুন →' : 'পরবর্তী প্রশ্ন →'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : null}
                            </div>
                        )}

                        {studyMode === 'playlist' && (
                            <div className="mb-4">
                                {(() => {
                                    const pDeck = (filteredWords.length > 0 ? filteredWords : tabPool.length > 0 ? tabPool : dailyWords);
                                    if (pDeck.length === 0) {
                                        return (
                                            <div className="lcbd-loading rounded-2xl bg-white border border-slate-200">
                                                প্লেলিস্ট চালানোর জন্য এই তালিকায় কোনো শব্দ নেই।
                                            </div>
                                        );
                                    }
                                    const safeIdx = playlistIndex % pDeck.length;
                                    const cur = pDeck[safeIdx];
                                    const conv = buildWordConversation(cur.word, cur.mean, cur.exen, cur.exbn, cur.primaryPos, cur.topics);
                                    return (
                                        <div className="rounded-[22px] border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-[11px] font-extrabold text-sky-800">
                                                    🎧 Hands-Free প্লেলিস্ট ({safeIdx + 1}/{pDeck.length})
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setPlaylistIncludeConv(v => !v)}
                                                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer transition ${
                                                        playlistIncludeConv
                                                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                                            : 'bg-slate-50 text-slate-600 border-slate-200'
                                                    }`}
                                                >
                                                    {playlistIncludeConv ? '💬 সংলাপসহ' : '🔊 শুধু শব্দ'}
                                                </button>
                                            </div>

                                            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 text-center space-y-2 shadow-md">
                                                <div className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider">
                                                    {POS_META[cur.primaryPos].label} · {cur.ipa}
                                                </div>
                                                <h3 className="text-3xl sm:text-4xl font-black tracking-tight">{cur.word}</h3>
                                                <p className="text-sm text-rose-300 font-bold">{cur.pron}</p>
                                                <p className="text-lg sm:text-xl font-extrabold text-emerald-300 pt-1">{cur.mean}</p>
                                            </div>

                                            <div className="space-y-1.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 p-3">
                                                {conv.lines.map((ln) => (
                                                    <div key={ln.speaker} className="text-xs sm:text-sm">
                                                        <span className={`font-black mr-1.5 ${ln.speaker === 'A' ? 'text-indigo-700' : 'text-emerald-700'}`}>{ln.speaker}:</span>
                                                        <span className="font-bold text-slate-900">{ln.en}</span>
                                                        <span className="block text-[11px] text-slate-500 pl-4">{ln.bn}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex items-center justify-center gap-3 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const prevIdx = (safeIdx - 1 + pDeck.length) % pDeck.length;
                                                        startPlaylistAt(prevIdx, pDeck, playlistIncludeConv);
                                                    }}
                                                    className="w-11 h-11 rounded-full border border-slate-200 bg-[#FAF9F6] text-slate-800 text-base font-black flex items-center justify-center cursor-pointer active:scale-90"
                                                >
                                                    ⏮
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (isPlaylistPlaying) {
                                                            stopPlaylistPlayback();
                                                        } else {
                                                            startPlaylistAt(safeIdx, pDeck, playlistIncludeConv);
                                                        }
                                                    }}
                                                    className={`px-6 h-12 rounded-full text-white text-sm font-black shadow-md flex items-center gap-2 cursor-pointer active:scale-95 transition ${
                                                        isPlaylistPlaying
                                                            ? 'bg-rose-600 hover:bg-rose-700'
                                                            : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700'
                                                    }`}
                                                >
                                                    {isPlaylistPlaying ? '⏸ থামান' : '▶ অটো প্লে করুন'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const nextIdx = (safeIdx + 1) % pDeck.length;
                                                        startPlaylistAt(nextIdx, pDeck, playlistIncludeConv);
                                                    }}
                                                    className="w-11 h-11 rounded-full border border-slate-200 bg-[#FAF9F6] text-slate-800 text-base font-black flex items-center justify-center cursor-pointer active:scale-90"
                                                >
                                                    ⏭
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {studyMode === 'revision' && (
                            <div className="mb-4">
                                {(() => {
                                    const revPool = dueSrsWords.length > 0
                                        ? dueSrsWords
                                        : mistakeSnos.length > 0
                                            ? activeDataset.filter(w => mistakeSnos.includes(w.sno))
                                            : dailyWords;

                                    if (revPool.length === 0) {
                                        return (
                                            <div className="lcbd-loading rounded-2xl bg-white border border-slate-200">
                                                রিভিশনের জন্য শব্দ লোড হচ্ছে...
                                            </div>
                                        );
                                    }

                                    const safeRevIdx = revisionIndex % revPool.length;
                                    const rWord = revPool[safeRevIdx];
                                    const rConv = buildWordConversation(rWord.word, rWord.mean, rWord.exen, rWord.exbn, rWord.primaryPos, rWord.topics);

                                    return (
                                        <div className="rounded-[22px] border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-800 font-extrabold">
                                                    {dueSrsWords.length > 0
                                                        ? `🔄 Smart রিভিশন (${safeRevIdx + 1}/${revPool.length})`
                                                        : `✨ বোনাস রিভিশন (${safeRevIdx + 1}/${revPool.length})`}
                                                </span>
                                                <span className="text-slate-400">Spaced Repetition</span>
                                            </div>

                                            <div
                                                onClick={() => setRevisionRevealed(v => !v)}
                                                className="cursor-pointer rounded-2xl border-2 border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50/50 to-white p-5 sm:p-7 text-center transition hover:border-emerald-400"
                                            >
                                                <h3 className="text-2xl sm:text-4xl font-black text-slate-900">{rWord.word}</h3>
                                                <p className="text-sm text-indigo-700 font-semibold mt-1">{rWord.ipa} · {rWord.pron}</p>

                                                {revisionRevealed ? (
                                                    <div className="mt-4 pt-4 border-t border-emerald-100 space-y-2.5 text-left">
                                                        <p className="text-xl font-extrabold text-emerald-700 text-center">{rWord.mean}</p>
                                                        <div className="space-y-1.5 rounded-xl bg-white border border-slate-200/80 p-3">
                                                            {rConv.lines.map((ln) => (
                                                                <div key={ln.speaker} className="text-xs sm:text-sm">
                                                                    <span className={`font-black mr-1.5 ${ln.speaker === 'A' ? 'text-indigo-700' : 'text-emerald-700'}`}>{ln.speaker}:</span>
                                                                    <span className="font-bold text-slate-900">{ln.en}</span>
                                                                    <span className="block text-[11px] text-slate-500 pl-4">{ln.bn}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="mt-4 text-xs font-bold text-emerald-700">👆 অর্থ মনে করতে পারছেন? যাচাই করতে Click করুন</p>
                                                )}
                                            </div>

                                            <div className="flex justify-center">
                                                <button type="button" onClick={() => playAudio(rWord)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer active:scale-95">
                                                    🔊 উচ্চারণ শুনুন
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-3 gap-2 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => rateSrsWord(rWord.sno, 'again', revPool.length)}
                                                    className="p-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-[11px] font-extrabold text-center cursor-pointer active:scale-95"
                                                >
                                                    🔄 আবার দেখব
                                                    <span className="block text-[9.5px] font-semibold opacity-75">কঠিন</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => rateSrsWord(rWord.sno, 'good', revPool.length)}
                                                    className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 text-[11px] font-extrabold text-center cursor-pointer active:scale-95"
                                                >
                                                    👍 মনে আছে
                                                    <span className="block text-[9.5px] font-semibold opacity-75">+৫ XP</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => rateSrsWord(rWord.sno, 'easy', revPool.length)}
                                                    className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-600 text-white text-[11px] font-extrabold text-center cursor-pointer active:scale-95"
                                                >
                                                    ⚡ একদম সহজ
                                                    <span className="block text-[9.5px] font-semibold opacity-90">+৫ XP</span>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {studyMode === 'list' && (
                        <div id="lcbdList">
                            {loading ? (
                                <div className="lcbd-loading">
                                    <div className="lcbd-spinner"></div>
                                    শব্দ লোড হচ্ছে...
                                </div>
                            ) : filteredWords.length === 0 ? (
                                <div className="lcbd-loading" style={{ padding: '30px 20px' }}>
                                    এই Filter-এ কোনো শব্দ পাওয়া যায়নি।
                                </div>
                            ) : (
                                <>
                                {displayedWords.map((w, i) => {
                                    const isSaved = savedSnos.includes(w.sno);
                                    const isMastered = masteredSnos.includes(w.sno);
                                    const showVerbForms =
                                        w.posList.includes('verb') &&
                                        (activeTab === 'top500_verbs' || (activeTab === 'pos' && selectedPos === 'verb') || openWordSno === w.sno);
                                    const verbForms = showVerbForms ? getVerbForms(w.word) : null;
                                    const posMeta = POS_META[w.primaryPos];
                                    return (
                                    <div key={w.sno + i} className={`lcbd-item ${isMastered ? 'border-emerald-300 bg-emerald-50/20' : ''}`}>
                                        <div className="lcbd-head" onClick={() => toggleDetails(w.sno)}>
                                            <div className="lcbd-sno">
                                                {activeTab === 'top500_verbs' ? i + 1 : w.sno}
                                            </div>
                                            <div className="lcbd-wstack">
                                                <div className="lcbd-wrow">
                                                    <span className="lcbd-wmain">{w.word}</span>
                                                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${posMeta.color}`}>
                                                        {posMeta.short}
                                                    </span>
                                                    <span className="lcbd-wextra">{w.extra}</span>
                                                </div>
                                                    <span className="lcbd-ipa">{w.ipa} · <span className="text-slate-700 font-semibold">{w.mean}</span></span>
                                            </div>
                                            <div className="lcbd-btns">
                                                <button
                                                    type="button"
                                                    title={isSaved ? 'Saved সরান' : 'কঠিন শব্দ হিসেবে সংরক্ষণ করুন'}
                                                    onClick={(e) => { e.stopPropagation(); toggleSaved(w.sno); }}
                                                    className={`w-8 h-8 rounded-full border text-sm flex items-center justify-center cursor-pointer transition active:scale-90 ${
                                                        isSaved ? 'bg-amber-100 border-amber-300 text-amber-600' : 'bg-[#FAF9F6] border-slate-200 text-slate-400 hover:text-amber-500'
                                                    }`}
                                                >
                                                    {isSaved ? '★' : '☆'}
                                                </button>
                                                <button
                                                    className={`lcbd-sbtn ${playingSno === w.sno ? 'opacity-85 ring-2 ring-indigo-300' : ''}`}
                                                    title="উচ্চারণ শুনুন"
                                                    onClick={(e) => { e.stopPropagation(); playAudio(w) }}
                                                >
                                                    {playingSno === w.sno ? '🔉' : '🔊'}
                                                </button>
                                                <button className={`lcbd-mbtn ${recordingSno === w.sno ? 'recording' : ''}`} title="নিজে বলুন" onClick={(e) => { e.stopPropagation(); startMic(w.sno, w.word) }}>
                                                    {recordingSno === w.sno ? '⏹' : '🎤'}
                                                </button>
                                                <span className={`text-slate-400 text-xs font-bold transition-transform duration-200 pl-0.5 ${openWordSno === w.sno ? 'rotate-180 text-indigo-600' : ''}`}>
                                                    ▾
                                                </span>
                                            </div>
                                        </div>

                                        {verbForms && openWordSno !== w.sno && (
                                            <div className="px-3.5 pb-2.5 pt-0.5 flex flex-wrap gap-1.5 text-[11px] border-t border-slate-100 bg-slate-50/70">
                                                <button type="button" onClick={() => playRawText(verbForms.v1, w.sno)} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-bold cursor-pointer">V1: {verbForms.v1}</button>
                                                <button type="button" onClick={() => playRawText(verbForms.v2, w.sno)} className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold cursor-pointer">V2: {verbForms.v2}</button>
                                                <button type="button" onClick={() => playRawText(verbForms.v3, w.sno)} className="px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-purple-800 font-bold cursor-pointer">V3: {verbForms.v3}</button>
                                                <button type="button" onClick={() => playRawText(verbForms.vIng, w.sno)} className="px-2 py-0.5 rounded bg-teal-50 border border-teal-200 text-teal-800 font-bold cursor-pointer">V-ing: {verbForms.vIng}</button>
                                            </div>
                                        )}

                                        {openWordSno === w.sno && (() => {
                                            const conv = buildWordConversation(w.word, w.mean, w.exen, w.exbn, w.primaryPos, w.topics);
                                            return (
                                            <div className="lcbd-details space-y-2.5" style={{ display: 'block' }}>
                                                {recordingResult[w.sno] && (
                                                    <div dangerouslySetInnerHTML={{ __html: recordingResult[w.sno].html }} />
                                                )}

                                                {/* Unified Split Strip: British Pronunciation + Bengali Meaning */}
                                                <div className="grid grid-cols-2 divide-x divide-slate-200/90 rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs">
                                                    <div className="px-3 py-2.5">
                                                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block mb-0.5">ব্রিটিশ উচ্চারণ</span>
                                                        <span className="text-[15.5px] sm:text-base font-extrabold text-rose-700 leading-snug block">{w.pron}</span>
                                                    </div>
                                                    <div className="px-3 py-2.5">
                                                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block mb-0.5">বাংলা অর্থ</span>
                                                        <span className="text-[15.5px] sm:text-base font-extrabold text-slate-900 leading-snug block">{w.mean}</span>
                                                    </div>
                                                </div>

                                                {verbForms && (
                                                    <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-2.5">
                                                        <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
                                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
                                                                🔥 Verb Forms (ট্যাপে Audio)
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            <button type="button" onClick={() => playRawText(verbForms.v1, w.sno)} className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1 cursor-pointer hover:border-indigo-400 active:scale-95 transition">
                                                                <span className="text-[9.5px] text-slate-400 font-bold">V1</span>
                                                                <strong className="text-xs font-extrabold text-slate-900">{verbForms.v1}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.v2, w.sno)} className="inline-flex items-center gap-1 rounded-xl bg-white border border-indigo-200/70 px-2.5 py-1 cursor-pointer hover:border-indigo-400 active:scale-95 transition">
                                                                <span className="text-[9.5px] text-indigo-400 font-bold">V2</span>
                                                                <strong className="text-xs font-extrabold text-indigo-700">{verbForms.v2}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.v3, w.sno)} className="inline-flex items-center gap-1 rounded-xl bg-white border border-purple-200/70 px-2.5 py-1 cursor-pointer hover:border-purple-400 active:scale-95 transition">
                                                                <span className="text-[9.5px] text-purple-400 font-bold">V3</span>
                                                                <strong className="text-xs font-extrabold text-purple-700">{verbForms.v3}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.vIng, w.sno)} className="inline-flex items-center gap-1 rounded-xl bg-white border border-teal-200/70 px-2.5 py-1 cursor-pointer hover:border-teal-400 active:scale-95 transition">
                                                                <span className="text-[9.5px] text-teal-500 font-bold">V-ing</span>
                                                                <strong className="text-xs font-extrabold text-teal-700">{verbForms.vIng}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.vS, w.sno)} className="inline-flex items-center gap-1 rounded-xl bg-white border border-amber-200/70 px-2.5 py-1 cursor-pointer hover:border-amber-400 active:scale-95 transition">
                                                                <span className="text-[9.5px] text-amber-500 font-bold">V-s/es</span>
                                                                <strong className="text-xs font-extrabold text-amber-700">{verbForms.vS}</strong>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* 2-Line Real-Life Conversation Card */}
                                                <div className="rounded-2xl border border-slate-200/90 bg-white p-2.5 sm:p-3 space-y-2 shadow-2xs">
                                                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                            <span className="text-[10.5px] font-extrabold uppercase tracking-wide text-indigo-700">💬 বাস্তব কথোপকথন</span>
                                                            <span className="text-[10px] font-bold text-slate-400 truncate hidden sm:inline">· {conv.contextLabel}</span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => playConversation(conv.lines.map(l => l.en), w.sno)}
                                                            className="shrink-0 text-[11px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 rounded-xl hover:bg-indigo-100 active:scale-95 transition cursor-pointer"
                                                        >
                                                            🔊 সংলাপ শুনুন
                                                        </button>
                                                    </div>

                                                    <div className="space-y-1.5">
                                                        {conv.lines.map((line) => (
                                                            <div
                                                                key={line.speaker}
                                                                className={`flex items-start gap-2 rounded-xl px-2.5 py-2 border ${
                                                                    line.speaker === 'A'
                                                                        ? 'bg-[#FAF9F6] border-slate-200/70'
                                                                        : 'bg-indigo-50/45 border-indigo-100'
                                                                }`}
                                                            >
                                                                <span className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                                                                    line.speaker === 'A'
                                                                        ? 'bg-slate-800 text-white'
                                                                        : 'bg-indigo-600 text-white'
                                                                }`}>
                                                                    {line.speaker}
                                                                </span>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-[13.5px] sm:text-sm font-bold text-slate-900 leading-snug">{line.en}</p>
                                                                    <p className="text-[12px] font-medium text-slate-600 leading-snug mt-0.5">{line.bn}</p>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    title="এই লাইনটি শুনুন"
                                                                    onClick={() => playRawText(line.en, w.sno)}
                                                                    className="w-7 h-7 rounded-full bg-white border border-slate-200 text-xs flex items-center justify-center shrink-0 hover:border-indigo-400 active:scale-90 transition cursor-pointer"
                                                                >
                                                                    🔊
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {w.topics.slice(0, 3).map((tKey) => {
                                                            const tMeta = TOPIC_LIST.find(t => t.id === tKey);
                                                            if (!tMeta) return null;
                                                            return (
                                                                <button
                                                                    key={tKey}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedTopic(tKey);
                                                                        setActiveTab('topics');
                                                                        setActiveLetter('ALL');
                                                                        setSearchQuery('');
                                                                        setVisibleLimit(60);
                                                                    }}
                                                                    className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${tMeta.badgeBg}`}
                                                                >
                                                                    {tMeta.icon} {tMeta.labelBn}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleMastered(w.sno)}
                                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ml-auto active:scale-95 ${
                                                            isMastered
                                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                                                        }`}
                                                    >
                                                        {isMastered ? '✓ মুখস্থ সম্পন্ন' : '✓ মুখস্থ মার্ক'}
                                                    </button>
                                                </div>
                                            </div>
                                            );
                                        })()}
                                    </div>
                                    );
                                })}

                                {filteredWords.length > visibleLimit && (
                                    <div className="pt-3 text-center">
                                        <button
                                            type="button"
                                            onClick={() => setVisibleLimit(v => v + 60)}
                                            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                                        >
                                            আরও দেখুন ({filteredWords.length - visibleLimit}টি বাকি)
                                        </button>
                                    </div>
                                )}
                                </>
                            )}
                        </div>
                        )}
                        <audio ref={audioRef} preload="none"></audio>

                        {!effectiveActivated && (
                            <div className="lcbd-gate">
                                <div className="lcbd-gate-top">
                                    <div className="lcbd-gate-icon">🔒</div>
                                    <h3>সম্পূর্ণ ৩,৭০০+ শব্দ Unlock করুন</h3>
                                    <p>বইয়ের ভেতরে দেওয়া Activation Code দিয়ে সব শব্দ, Top 500 Verbs ও ১৪টি বিষয় Unlock করুন</p>
                                </div>
                                <div className="lcbd-gate-body">
                                    <label>বইয়ের Activation Code</label>
                                    <input
                                        type="text"
                                        className="lcbd-code-input"
                                        value={codeInput}
                                        onChange={handleCodeInput}
                                        placeholder="LCBD-XXXX-XXXX"
                                        maxLength={14}
                                        onKeyDown={(e) => { if (e.key === 'Enter') activateApp() }}
                                    />
                                    <button
                                        className="lcbd-unlock-btn"
                                        onClick={activateApp}
                                        disabled={isUnlocking}
                                    >
                                        🔑 সম্পূর্ণ App Unlock করুন
                                    </button>
                                    {gateMsg.text && (
                                        <div className={`lcbd-gate-msg ${gateMsg.type}`}>
                                            {gateMsg.text}
                                        </div>
                                    )}
                                    <div className="lcbd-gate-note">
                                        বইয়ের ভেতরে থাকা Code টাইপ করুন • প্রতিটি Code শুধুমাত্র একজন ব্যবহার করতে পারবেন
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-slate-200 grid sm:grid-cols-2 gap-2.5">
                                        <a
                                            href={buyHref}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white py-2.5 px-3 text-xs font-black transition text-center"
                                        >
                                            💳 কোড কিনুন (৳১৪৯ App / ৳৪০০ বই)
                                        </a>
                                        <a
                                            href="/downloads/LearnCare-Oxford-3000.apk"
                                            download="LearnCare-Oxford-3000.apk"
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 text-xs font-black transition text-center"
                                        >
                                            📱 Android App (.apk) ডাউনলোড
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Sticky Bottom Mobile App Navigation Dock */}
            {!embeddedDemo && (<nav
                aria-label="Oxford 3000 App Navigation"
                className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur-lg border-t border-slate-200/80 shadow-[0_-8px_28px_rgba(15,23,42,0.08)] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
            >
                <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
                    <button
                        type="button"
                        onClick={() => {
                            stopPlaylistPlayback();
                            setStudyMode('home');
                        }}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10.5px] font-extrabold transition active:scale-95 cursor-pointer ${
                            studyMode === 'home'
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-500 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🏠</span>
                        <span>হোম</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSelectTab('daily')}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10.5px] font-extrabold transition active:scale-95 cursor-pointer ${
                            studyMode === 'list' && activeTab === 'daily'
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-500 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">📅</span>
                        <span>Daily</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            stopPlaylistPlayback();
                            setPlaylistIndex(0);
                            setStudyMode('playlist');
                        }}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10.5px] font-extrabold transition active:scale-95 cursor-pointer ${
                            studyMode === 'playlist'
                                ? 'bg-sky-600 text-white'
                                : 'text-slate-500 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🎧</span>
                        <span>শুনুন</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            stopPlaylistPlayback();
                            setFlashIndex(0);
                            setFlashFlipped(false);
                            setStudyMode('flashcard');
                        }}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10.5px] font-extrabold transition active:scale-95 cursor-pointer ${
                            studyMode === 'flashcard'
                                ? 'bg-teal-600 text-white'
                                : 'text-slate-500 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🎴</span>
                        <span>Card</span>
                    </button>
                    <button
                        type="button"
                        onClick={startQuizFromPool}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10.5px] font-extrabold transition active:scale-95 cursor-pointer ${
                            studyMode === 'quiz'
                                ? 'bg-violet-600 text-white'
                                : 'text-slate-500 hover:bg-slate-50'
                        }`}
                    >
                        <span className="text-base leading-none mb-0.5">🧠</span>
                        <span>Quiz</span>
                    </button>
                </div>
            </nav>)}
        </div>
    );
}
