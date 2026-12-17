"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Papa from 'papaparse';
import Navbar from '../../components/Navbar';
import {
    POS_META,
    type PosCategory,
    parsePosTags,
    getVerbImportanceRank,
    getVerbForms,
} from '../../lib/oxford3000Helpers';

const LCBD_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzHMI1Ix_DpDj90ZxnTXlsYlzTq7H2-b9CX4a6fDa1s7ZxAjiG_pVvHcDIjvmaCd_qr/exec';
const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSV6cs8uPi3qHVNcOVWMK8VtFB6DkWMD8vduvrXzv9MndBTw60ekitqFn_yvBE9VRnnWyLihUWOKxG9/pub?output=csv';

const GITHUB_OXFORD_AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/munnastsc/oxford-3000-dictionary@main/audio/';
const GITHUB_PAGES_OXFORD_BASE = 'https://munnastsc.github.io/oxford-3000-dictionary/audio/';

type ActiveFilterTab =
    | 'all'
    | 'top500_verbs'
    | 'noun'
    | 'adjective'
    | 'verb'
    | 'adverb'
    | 'phrasal_verb'
    | 'other_pos'
    | 'saved';

type StudyMode = 'list' | 'flashcard' | 'quiz';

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
    verbRank: number;
}

export default function ThreeThousandWordsApp() {
    // Auth State
    const [isActivated, setIsActivated] = useState<boolean>(false);
    const [codeInput, setCodeInput] = useState('');
    const [gateMsg, setGateMsg] = useState({ text: '', type: '' });
    const [isUnlocking, setIsUnlocking] = useState(false);
    const [hasMicPerm, setHasMicPerm] = useState(true);

    // App State
    const [words, setWords] = useState<WordData[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<ActiveFilterTab>('all');
    const [studyMode, setStudyMode] = useState<StudyMode>('list');
    const [activeLetter, setActiveLetter] = useState('A');
    const [searchQuery, setSearchQuery] = useState('');
    const [openWordSno, setOpenWordSno] = useState<string | null>(null);
    const [visibleLimit, setVisibleLimit] = useState(60);

    // Bookmarks & Mastered Progress (localStorage)
    const [savedSnos, setSavedSnos] = useState<string[]>([]);
    const [masteredSnos, setMasteredSnos] = useState<string[]>([]);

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
            }
            try {
                const s = JSON.parse(localStorage.getItem('lcbd_saved_v1') || '[]');
                if (Array.isArray(s)) setSavedSnos(s);
                const m = JSON.parse(localStorage.getItem('lcbd_mastered_v1') || '[]');
                if (Array.isArray(m)) setMasteredSnos(m);
            } catch {
                // ignore storage errors
            }
            checkMicPerm();
        }
    }, []);

    useEffect(() => {
        if (isActivated) {
            loadData();
        }
    }, [isActivated]);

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
                setIsActivated(true);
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

    const loadData = () => {
        Papa.parse(CSV_URL, {
            download: true,
            header: false,
            skipEmptyLines: true,
            complete: (r) => {
                const parsedWords: WordData[] = r.data.slice(1).map((v: any) => {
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
                    const verbRank = getVerbImportanceRank(word, primaryPos, posList);
                    return {
                        sno: (v[0] || '').toString().trim(),
                        word,
                        extra,
                        ipa: v[2] || '',
                        pron: v[3] || '',
                        mean: v[4] || '',
                        exen: v[5] || '',
                        exbn: v[6] || '',
                        audioFile,
                        audio: resolvedAudio,
                        posList,
                        primaryPos,
                        verbRank,
                    };
                }).filter(w => Boolean(w.word));
                setWords(parsedWords);
                setLoading(false);
            },
            error: () => {
                setLoading(false);
            }
        });
    };

    const top500Verbs = useMemo(() => {
        const seen = new Set<string>();
        const verbs = words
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
    }, [words]);

    const tabPool = useMemo(() => {
        switch (activeTab) {
            case 'top500_verbs':
                return top500Verbs;
            case 'noun':
                return words.filter(w => w.posList.includes('noun'));
            case 'adjective':
                return words.filter(w => w.posList.includes('adjective'));
            case 'verb':
                return words.filter(w => w.posList.includes('verb'));
            case 'adverb':
                return words.filter(w => w.posList.includes('adverb'));
            case 'phrasal_verb':
                return words.filter(w => w.posList.includes('phrasal_verb'));
            case 'other_pos':
                return words.filter(w =>
                    w.posList.includes('preposition') ||
                    w.posList.includes('conjunction') ||
                    w.posList.includes('pronoun')
                );
            case 'saved':
                return words.filter(w => savedSnos.includes(w.sno));
            case 'all':
            default:
                return words;
        }
    }, [words, top500Verbs, activeTab, savedSnos]);

    const tabCounts = useMemo(() => ({
        all: words.length,
        top500_verbs: top500Verbs.length,
        noun: words.filter(w => w.posList.includes('noun')).length,
        adjective: words.filter(w => w.posList.includes('adjective')).length,
        verb: words.filter(w => w.posList.includes('verb')).length,
        adverb: words.filter(w => w.posList.includes('adverb')).length,
        phrasal_verb: words.filter(w => w.posList.includes('phrasal_verb')).length,
        other_pos: words.filter(w =>
            w.posList.includes('preposition') ||
            w.posList.includes('conjunction') ||
            w.posList.includes('pronoun')
        ).length,
        saved: savedSnos.length,
    }), [words, top500Verbs, savedSnos]);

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

    const poolMasteredCount = useMemo(() => {
        if (masteredSnos.length === 0) return 0;
        const mSet = new Set(masteredSnos);
        return tabPool.filter(w => mSet.has(w.sno)).length;
    }, [tabPool, masteredSnos]);

    const handleSelectTab = (tab: ActiveFilterTab) => {
        setActiveTab(tab);
        setSearchQuery('');
        setVisibleLimit(60);
        setOpenWordSno(null);
        setFlashIndex(0);
        setFlashFlipped(false);
        setActiveLetter(tab === 'all' ? 'A' : 'ALL');
        if (studyMode === 'quiz') {
            setStudyMode('list');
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
        setMasteredSnos(prev => {
            const next = prev.includes(sno) ? prev.filter(id => id !== sno) : [...prev, sno];
            localStorage.setItem('lcbd_mastered_v1', JSON.stringify(next));
            return next;
        });
    };

    const startQuizFromPool = () => {
        const pool = filteredWords.length >= 4 ? filteredWords : tabPool;
        if (pool.length < 4) {
            alert('কুইজ শুরু করতে এই তালিকায় অন্তত ৪টি শব্দ থাকতে হবে।');
            return;
        }
        const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
        const questions = shuffled.map((w) => {
            const distractors = words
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
        if (activeAudioRef.current) {
            activeAudioRef.current.onended = null;
            activeAudioRef.current.onerror = null;
            activeAudioRef.current.pause();
            activeAudioRef.current = null;
        }
        if (sno) setPlayingSno(sno);
        const url = `/api/audio/oxford?word=${encodeURIComponent(clean)}`;
        const player = new Audio(url);
        activeAudioRef.current = player;
        player.onended = () => {
            if (playTokenRef.current === token && sno) setPlayingSno(prev => (prev === sno ? null : prev));
        };
        player.onerror = () => speakWordFallback(clean, sno);
        player.play().catch(() => speakWordFallback(clean, sno));
    };

    const toggleDetails = (sno: string) => {
        setOpenWordSno(prev => prev === sno ? null : sno);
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
        const token = ++playTokenRef.current;

        if (activeAudioRef.current) {
            activeAudioRef.current.onended = null;
            activeAudioRef.current.onerror = null;
            activeAudioRef.current.pause();
            activeAudioRef.current = null;
        }
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }

        const candidates: string[] = [];
        if (w.audioFile || cleanWord) {
            candidates.push(
                `/api/audio/oxford?${w.audioFile ? `file=${encodeURIComponent(w.audioFile)}&` : ''}word=${encodeURIComponent(cleanWord || w.audioFile)}`
            );
        }
        if (w.audioFile) {
            const enc = encodeURIComponent(w.audioFile);
            candidates.push(`${GITHUB_OXFORD_AUDIO_BASE}${enc}`, `${GITHUB_PAGES_OXFORD_BASE}${enc}`);
        }

        if (candidates.length === 0) {
            if (cleanWord) {
                setPlayingSno(w.sno);
                speakWordFallback(cleanWord, w.sno);
            }
            return;
        }

        setPlayingSno(w.sno);

        const tryPlay = (idx: number) => {
            if (playTokenRef.current !== token) return;
            if (idx >= candidates.length) {
                if (cleanWord) speakWordFallback(cleanWord, w.sno);
                else setPlayingSno(null);
                return;
            }

            const player = new Audio(candidates[idx]);
            player.preload = 'auto';
            activeAudioRef.current = player;

            let advanced = false;
            const advance = () => {
                if (advanced || playTokenRef.current !== token) return;
                advanced = true;
                tryPlay(idx + 1);
            };

            player.onended = () => {
                if (playTokenRef.current === token) {
                    setPlayingSno((prev) => (prev === w.sno ? null : prev));
                }
            };
            player.onerror = advance;
            player.play().catch(advance);
        };

        tryPlay(0);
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
        if (!SR) { alert('Chrome বা Edge ব্রাউজার ব্যবহার করুন'); return; }
        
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

    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <Navbar />
            <div className="py-5 sm:py-10 px-3 sm:px-4">
            <style dangerouslySetInnerHTML={{__html: `
                .lcbd-wrap * { box-sizing: border-box; }
                .lcbd-header { background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 28px 18px 22px; text-align: center; border-radius: 16px 16px 0 0; position: relative; overflow: hidden; }
                .lcbd-header::before { content: ''; position: absolute; top: -40px; right: -40px; width: 160px; height: 160px; background: rgba(255,255,255,0.06); border-radius: 50%; }
                .lcbd-header::after { content: ''; position: absolute; bottom: -30px; left: -20px; width: 120px; height: 120px; background: rgba(255,255,255,0.04); border-radius: 50%; }
                .lcbd-header h2 { color: white; font-size: 22px; font-weight: 800; font-family: 'Hind Siliguri', sans-serif; letter-spacing: -0.3px; position: relative; margin: 0; }
                .lcbd-header p { color: rgba(255,255,255,0.78); font-size: 12px; margin-top: 6px; font-family: 'Hind Siliguri', sans-serif; position: relative; }
                .lcbd-wrap { font-family: 'Inter', sans-serif; max-width: 880px; margin: 0 auto; }
                .lcbd-body { padding: 16px 12px 40px; background: #f1f5f9; border-radius: 0 0 16px 16px; min-height: 500px; }
                .lcbd-sw { position: relative; margin-bottom: 14px; }
                .lcbd-sw-icon { position: absolute; left: 15px; top: 50%; transform: translateY(-50%); font-size: 15px; pointer-events: none; z-index: 1; line-height: 1; }
                .lcbd-search { width: 100%; padding: 13px 16px 13px 44px; border: 2px solid #e2e8f0; border-radius: 12px; font-size: 14px; font-family: 'Inter', sans-serif; outline: none; background: white; box-shadow: 0 1px 6px rgba(0,0,0,0.06); transition: border-color 0.2s, box-shadow 0.2s; color: #1e293b; }
                .lcbd-search:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.12); }
                .lcbd-alpha { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; margin-bottom: 16px; background: white; padding: 12px; border-radius: 12px; border: 1px solid #e8ecf0; box-shadow: 0 1px 4px rgba(0,0,0,0.05); }
                .lcbd-lbtn { padding: 5px 9px; border: 1.5px solid #e2e8f0; background: #f8fafc; color: #64748b; cursor: pointer; border-radius: 7px; font-weight: 700; font-size: 12px; transition: all 0.15s; font-family: 'Inter', sans-serif; line-height: 1; }
                .lcbd-lbtn:hover { border-color: #4f46e5; color: #4f46e5; background: #eef2ff; }
                .lcbd-lbtn.active { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; border-color: transparent; box-shadow: 0 2px 8px rgba(79,70,229,0.35); }
                .lcbd-item { background: white; border: 1px solid #e8ecf4; margin-bottom: 8px; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 6px rgba(0,0,0,0.05); transition: box-shadow 0.2s, transform 0.15s; }
                .lcbd-item:hover { box-shadow: 0 4px 16px rgba(79,70,229,0.12); transform: translateY(-1px); }
                .lcbd-head { padding: 12px 14px; display: flex; align-items: center; cursor: pointer; gap: 0; border-left: 3px solid #4f46e5; transition: background 0.15s; }
                .lcbd-head:hover { background: #fafbff; }
                .lcbd-sno { font-size: 10px; color: #94a3b8; font-weight: 700; min-width: 28px; width: 28px; font-family: 'Inter', sans-serif; flex-shrink: 0; line-height: 1; }
                .lcbd-wstack { flex: 1; min-width: 0; padding-right: 10px; }
                .lcbd-wrow { display: flex; align-items: baseline; gap: 5px; flex-wrap: wrap; }
                .lcbd-wmain { font-weight: 700; color: #0f172a; font-size: 19px; line-height: 1.2; word-break: break-word; }
                .lcbd-wextra { font-size: 11px; color: #94a3b8; font-style: italic; flex-shrink: 0; }
                .lcbd-ipa { display: block; color: #6d28d9; font-style: italic; font-size: 12.5px; margin-top: 3px; opacity: 0.9; word-break: break-all; line-height: 1.3; }
                .lcbd-btns { display: flex; gap: 7px; flex-shrink: 0; }
                .lcbd-sbtn { font-size: 15px; color: white; background: linear-gradient(135deg, #4f46e5, #7c3aed); border: none; border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(79,70,229,0.3); transition: transform 0.15s, box-shadow 0.15s; flex-shrink: 0; }
                .lcbd-sbtn:hover { transform: scale(1.1); box-shadow: 0 4px 12px rgba(79,70,229,0.45); }
                .lcbd-mbtn { font-size: 15px; color: white; background: linear-gradient(135deg, #059669, #047857); border: none; border-radius: 50%; width: 36px; height: 36px; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(5,150,105,0.3); transition: transform 0.15s, box-shadow 0.15s; flex-shrink: 0; }
                .lcbd-mbtn:hover { transform: scale(1.1); box-shadow: 0 4px 12px rgba(5,150,105,0.45); }
                .lcbd-mbtn.recording { background: linear-gradient(135deg, #ef4444, #dc2626); box-shadow: 0 2px 8px rgba(239,68,68,0.4); animation: lcbd-pulse 1s infinite; }
                @keyframes lcbd-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }
                .lcbd-details { padding: 16px 16px 18px 42px; background: #fafbff; border-top: 1px solid #eef2f7; }
                .lcbd-dgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
                @media(max-width:540px){ .lcbd-dgrid { grid-template-columns: 1fr; } .lcbd-details { padding: 14px; } .lcbd-wmain { font-size: 17px; } }
                .lcbd-dcard { background: white; border: 1px solid #eef2f7; border-radius: 10px; padding: 11px 13px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
                .lcbd-dlabel { font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 5px; }
                .lcbd-pron { color: #dc2626; font-weight: 700; font-size: 19px; font-family: 'Hind Siliguri', sans-serif; }
                .lcbd-mean { color: #0f172a; font-weight: 600; font-size: 18px; font-family: 'Hind Siliguri', sans-serif; }
                .lcbd-exbox { background: linear-gradient(135deg, #eff6ff, #f5f3ff); padding: 13px 15px; border-radius: 10px; border-left: 3px solid #4f46e5; }
                .lcbd-exlabel { font-size: 9px; color: #4f46e5; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 6px; }
                .lcbd-exen { font-size: 16px; font-weight: 600; color: #0f172a; display: block; margin-bottom: 4px; line-height: 1.4; }
                .lcbd-exbn { font-size: 14px; color: #4b5563; display: block; font-family: 'Hind Siliguri', sans-serif; line-height: 1.4; }
                .lcbd-loading { text-align: center; padding: 50px 20px; color: #94a3b8; font-size: 15px; font-family: 'Hind Siliguri', sans-serif; }
                .lcbd-spinner { width: 36px; height: 36px; border: 3px solid #e2e8f0; border-top-color: #4f46e5; border-radius: 50%; animation: lcbd-spin 0.8s linear infinite; margin: 0 auto 14px; }
                @keyframes lcbd-spin { to { transform: rotate(360deg); } }
                .lcbd-gate { max-width: 420px; margin: 30px auto; background: white; border-radius: 20px; box-shadow: 0 8px 40px rgba(79,70,229,0.15); overflow: hidden; }
                .lcbd-gate-top { background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 32px 24px 28px; text-align: center; }
                .lcbd-gate-icon { font-size: 48px; margin-bottom: 10px; }
                .lcbd-gate-top h3 { color: white; font-size: 20px; font-weight: 800; font-family: 'Hind Siliguri', sans-serif; }
                .lcbd-gate-top p { color: rgba(255,255,255,0.75); font-size: 13px; margin-top: 5px; font-family: 'Hind Siliguri', sans-serif; }
                .lcbd-gate-body { padding: 24px; }
                .lcbd-gate-body label { display: block; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
                .lcbd-code-input { width: 100%; padding: 14px 16px; border: 2px solid #e2e8f0; border-radius: 12px; font-size: 18px; font-weight: 700; font-family: 'Inter', sans-serif; text-align: center; letter-spacing: 3px; text-transform: uppercase; outline: none; color: #1e293b; transition: border-color 0.2s, box-shadow 0.2s; }
                .lcbd-code-input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.12); }
                .lcbd-code-input::placeholder { letter-spacing: 1px; font-size: 14px; font-weight: 400; color: #cbd5e1; }
                .lcbd-unlock-btn { width: 100%; margin-top: 14px; padding: 14px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; border: none; border-radius: 12px; font-size: 16px; font-weight: 700; cursor: pointer; font-family: 'Hind Siliguri', sans-serif; box-shadow: 0 4px 14px rgba(79,70,229,0.35); transition: transform 0.15s, box-shadow 0.15s; }
                .lcbd-unlock-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(79,70,229,0.45); }
                .lcbd-unlock-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
                .lcbd-gate-msg { margin-top: 12px; padding: 10px 14px; border-radius: 10px; font-size: 13px; text-align: center; font-family: 'Hind Siliguri', sans-serif; }
                .lcbd-gate-msg.error { background: #fff1f1; color: #dc2626; border: 1px solid #fca5a5; }
                .lcbd-gate-msg.loading { background: #eff6ff; color: #4f46e5; border: 1px solid #bfdbfe; }
                .lcbd-gate-note { margin-top: 16px; font-size: 12px; color: #94a3b8; text-align: center; line-height: 1.6; font-family: 'Hind Siliguri', sans-serif; }
            `}} />

            {/* Google Fonts used in the design */}
            <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

            {!isActivated ? (
                <div className="lcbd-gate">
                    <div className="lcbd-gate-top">
                        <div className="lcbd-gate-icon">📖</div>
                        <h3>শিখতেই হবে ৩০০০ শব্দ</h3>
                        <p>বইয়ের ভেতরে দেওয়া Activation Code টাইপ করুন</p>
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
                            🔒 Unlock করুন
                        </button>
                        {gateMsg.text && (
                            <div className={`lcbd-gate-msg ${gateMsg.type}`}>
                                {gateMsg.text}
                            </div>
                        )}
                        <div className="lcbd-gate-note">
                            বইয়ের ভেতরে থাকা Code টাইপ করুন • প্রতিটি Code শুধুমাত্র একজন ব্যবহার করতে পারবেন
                        </div>
                    </div>
                </div>
            ) : (
                <div className="lcbd-wrap">
                    <div className="lcbd-header">
                        <h2>📖 শিখতেই হবে ৩০০০ শব্দ</h2>
                        <p>Oxford Dictionary — উচ্চারণ শুনুন ও নিজে পরীক্ষা করুন</p>
                    </div>

                    {!hasMicPerm && (
                        <div style={{ background: 'linear-gradient(135deg,#fef3c7,#fde68a)', border: '1.5px solid #f59e0b', borderRadius: '14px', padding: '14px 16px', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '26px' }}>🎤</span>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, color: '#92400e', fontSize: '14px', marginBottom: '2px' }}>Microphone চালু করুন</div>
                                <div style={{ fontSize: '12px', color: '#78350f' }}>উচ্চারণ test করতে mic permission দিন</div>
                            </div>
                            <button onClick={requestMic} style={{ background: '#f59e0b', color: 'white', border: 'none', borderRadius: '10px', padding: '10px 18px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' }}>
                                ✅ Allow করুন
                            </button>
                        </div>
                    )}

                    <div className="lcbd-body">
                        {/* Top Category / POS Option Strip */}
                        <div className="mb-3.5 rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-3 shadow-2xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
                                <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                                    ক্যাটাগরি ও Parts of Speech ফিল্টার
                                </span>
                                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                    শেখা হয়েছে: {poolMasteredCount} / {tabPool.length}
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {([
                                    { id: 'all', label: '📚 সকল শব্দ', badge: tabCounts.all },
                                    { id: 'top500_verbs', label: '🔥 Top 500 Verbs', badge: tabCounts.top500_verbs },
                                    { id: 'noun', label: '📦 Noun', badge: tabCounts.noun },
                                    { id: 'adjective', label: '🎨 Adjective', badge: tabCounts.adjective },
                                    { id: 'verb', label: '🏃 Verb', badge: tabCounts.verb },
                                    { id: 'adverb', label: '⏱️ Adverb', badge: tabCounts.adverb },
                                    { id: 'phrasal_verb', label: '⚡ Phrasal Verb', badge: tabCounts.phrasal_verb },
                                    { id: 'other_pos', label: '🔗 Prep / Conj / Pron', badge: tabCounts.other_pos },
                                    { id: 'saved', label: '⭐ Saved', badge: tabCounts.saved },
                                ] as const).map((tab) => {
                                    const active = activeTab === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => handleSelectTab(tab.id)}
                                            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                                                active
                                                    ? tab.id === 'top500_verbs'
                                                        ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white border-transparent shadow-sm'
                                                        : 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                                            }`}
                                        >
                                            <span>{tab.label}</span>
                                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                                                active ? 'bg-white/25 text-white' : 'bg-white text-slate-500 border border-slate-200'
                                            }`}>
                                                {tab.badge}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {activeTab === 'top500_verbs' && (
                                <div className="mt-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 font-semibold">
                                    🔥 দৈনন্দিন স্পোকেন ও রাইটিংয়ের সবচেয়ে গুরুত্বপূর্ণ ৫০০টি Verb — প্রতিটি Verb-এর ভেতরে <b>V1 · V2 · V3 · V-ing · V-s/es</b> রূপ এবং অডিও পাবেন।
                                </div>
                            )}

                            {/* Study Mode Switcher */}
                            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setStudyMode('list')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            studyMode === 'list' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                    >
                                        📖 তালিকা ({filteredWords.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFlashIndex(0);
                                            setFlashFlipped(false);
                                            setStudyMode('flashcard');
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            studyMode === 'flashcard' ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100'
                                        }`}
                                    >
                                        🎴 ফ্ল্যাশকার্ড প্র্যাকটিস
                                    </button>
                                    <button
                                        type="button"
                                        onClick={startQuizFromPool}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                            studyMode === 'quiz' ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-800 border border-violet-200 hover:bg-violet-100'
                                        }`}
                                    >
                                        🧠 ১০ নম্বরের কুইজ
                                    </button>
                                </div>
                                <span className="text-[11px] font-bold text-slate-500">
                                    অডিও + মাইক স্পিকিং সক্রিয়
                                </span>
                            </div>
                        </div>

                        {studyMode === 'list' && (
                            <>
                                <div className="lcbd-sw">
                                    <span className="lcbd-sw-icon">🔍</span>
                                    <input
                                        type="text"
                                        className="lcbd-search"
                                        value={searchQuery}
                                        onChange={handleSearch}
                                        placeholder="ইংরেজি বা বাংলা অর্থ দিয়ে খুঁজুন (যেমন: achieve, যাওয়া, সুন্দর)..."
                                    />
                                </div>

                                <div className="lcbd-alpha">
                                    {activeTab !== 'all' && (
                                        <button
                                            className={`lcbd-lbtn ${activeLetter === 'ALL' && !searchQuery ? 'active' : ''}`}
                                            onClick={() => filterLetter('ALL')}
                                        >
                                            সব
                                        </button>
                                    )}
                                    {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => (
                                        <button
                                            key={c}
                                            className={`lcbd-lbtn ${activeLetter === c && !searchQuery ? 'active' : ''}`}
                                            onClick={() => filterLetter(c)}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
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
                                    return (
                                        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm text-center space-y-4">
                                            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                                                <span>কার্ড {idx + 1} / {deck.length}</span>
                                                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${POS_META[card.primaryPos].color}`}>
                                                    {POS_META[card.primaryPos].label}
                                                </span>
                                            </div>

                                            <div
                                                onClick={() => setFlashFlipped(f => !f)}
                                                className="cursor-pointer rounded-2xl border-2 border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-6 sm:p-8 transition hover:border-indigo-400"
                                            >
                                                <h3 className="text-2xl sm:text-4xl font-black text-slate-900">{card.word}</h3>
                                                <p className="text-sm text-indigo-700 italic mt-1">{card.ipa} · {card.pron}</p>

                                                {flashFlipped ? (
                                                    <div className="mt-5 pt-4 border-t border-indigo-100 space-y-3">
                                                        <p className="text-xl sm:text-2xl font-extrabold text-emerald-700">{card.mean}</p>
                                                        {forms && (
                                                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center mt-3">
                                                                <div className="rounded-lg bg-white border border-slate-200 p-1.5"><span className="block text-[9px] text-slate-400 font-bold">V1</span><strong className="text-xs text-slate-800">{forms.v1}</strong></div>
                                                                <div className="rounded-lg bg-white border border-slate-200 p-1.5"><span className="block text-[9px] text-slate-400 font-bold">V2</span><strong className="text-xs text-indigo-700">{forms.v2}</strong></div>
                                                                <div className="rounded-lg bg-white border border-slate-200 p-1.5"><span className="block text-[9px] text-slate-400 font-bold">V3</span><strong className="text-xs text-purple-700">{forms.v3}</strong></div>
                                                                <div className="rounded-lg bg-white border border-slate-200 p-1.5"><span className="block text-[9px] text-slate-400 font-bold">V-ing</span><strong className="text-xs text-teal-700">{forms.vIng}</strong></div>
                                                                <div className="rounded-lg bg-white border border-slate-200 p-1.5 col-span-2 sm:col-span-1"><span className="block text-[9px] text-slate-400 font-bold">V-s/es</span><strong className="text-xs text-amber-700">{forms.vS}</strong></div>
                                                            </div>
                                                        )}
                                                        <p className="text-xs sm:text-sm text-slate-700 font-medium">{card.exen}</p>
                                                        <p className="text-xs text-slate-500">{card.exbn}</p>
                                                    </div>
                                                ) : (
                                                    <p className="mt-4 text-xs font-bold text-indigo-600">👆 অর্থ ও উদাহরণ দেখতে কার্ডে ক্লিক করুন</p>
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
                                        <h3 className="text-xl font-black text-slate-900">কুইজ সম্পন্ন হয়েছে!</h3>
                                        <p className="text-3xl sm:text-4xl font-black text-indigo-600">{quizScore} / {quizItems.length}</p>
                                        <p className="text-xs sm:text-sm text-slate-600">
                                            {quizScore >= 8 ? 'অসাধারণ! এই শব্দগুলো আপনার দারুণ আয়ত্তে আছে।' : 'আরও প্র্যাকটিস করলে আরও ভালো হবে!'}
                                        </p>
                                        <div className="flex flex-wrap justify-center gap-2">
                                            <button type="button" onClick={startQuizFromPool} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
                                                🔄 নতুন কুইজ দিন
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
                                            <span>স্কোর: {quizScore}</span>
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
                                                            if (isRight) setQuizScore(s => s + 1);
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

                        {studyMode === 'list' && (
                        <div id="lcbdList">
                            {loading ? (
                                <div className="lcbd-loading">
                                    <div className="lcbd-spinner"></div>
                                    শব্দ লোড হচ্ছে...
                                </div>
                            ) : filteredWords.length === 0 ? (
                                <div className="lcbd-loading" style={{ padding: '30px 20px' }}>
                                    এই ফিল্টারে কোনো শব্দ পাওয়া যায়নি।
                                </div>
                            ) : (
                                <>
                                {displayedWords.map((w, i) => {
                                    const isSaved = savedSnos.includes(w.sno);
                                    const isMastered = masteredSnos.includes(w.sno);
                                    const showVerbForms =
                                        w.posList.includes('verb') &&
                                        (activeTab === 'top500_verbs' || activeTab === 'verb' || openWordSno === w.sno);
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
                                                <span className="lcbd-ipa">{w.ipa} · <span className="text-slate-600 not-italic font-medium">{w.mean}</span></span>
                                            </div>
                                            <div className="lcbd-btns items-center">
                                                <button
                                                    type="button"
                                                    title={isSaved ? 'Saved সরান' : 'কঠিন শব্দ হিসেবে সংরক্ষণ করুন'}
                                                    onClick={(e) => { e.stopPropagation(); toggleSaved(w.sno); }}
                                                    className={`w-8 h-8 rounded-full border text-sm flex items-center justify-center cursor-pointer transition ${
                                                        isSaved ? 'bg-amber-100 border-amber-300 text-amber-600' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-500'
                                                    }`}
                                                >
                                                    {isSaved ? '★' : '☆'}
                                                </button>
                                                <button
                                                    className={`lcbd-sbtn ${playingSno === w.sno ? 'opacity-80 ring-2 ring-indigo-300' : ''}`}
                                                    title="উচ্চারণ শুনুন"
                                                    onClick={(e) => { e.stopPropagation(); playAudio(w) }}
                                                >
                                                    {playingSno === w.sno ? '🔉' : '🔊'}
                                                </button>
                                                <button className={`lcbd-mbtn ${recordingSno === w.sno ? 'recording' : ''}`} title="নিজে বলুন" onClick={(e) => { e.stopPropagation(); startMic(w.sno, w.word) }}>
                                                    {recordingSno === w.sno ? '⏹' : '🎤'}
                                                </button>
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

                                        {openWordSno === w.sno && (
                                            <div className="lcbd-details" style={{ display: 'block' }}>
                                                {recordingResult[w.sno] && (
                                                    <div dangerouslySetInnerHTML={{ __html: recordingResult[w.sno].html }} />
                                                )}

                                                {verbForms && (
                                                    <div className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-2.5">
                                                        <div className="text-[10px] font-black uppercase tracking-wider text-indigo-700 mb-1.5">
                                                            Verb Conjugations (ট্যাপ করলে উচ্চারণ শুনবেন)
                                                        </div>
                                                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center">
                                                            <button type="button" onClick={() => playRawText(verbForms.v1, w.sno)} className="rounded-lg bg-white border border-slate-200 p-1.5 cursor-pointer hover:border-indigo-400">
                                                                <span className="block text-[9px] text-slate-400 font-bold">V1 (Base)</span>
                                                                <strong className="text-xs text-slate-900">{verbForms.v1}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.v2, w.sno)} className="rounded-lg bg-white border border-slate-200 p-1.5 cursor-pointer hover:border-indigo-400">
                                                                <span className="block text-[9px] text-slate-400 font-bold">V2 (Past)</span>
                                                                <strong className="text-xs text-indigo-700">{verbForms.v2}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.v3, w.sno)} className="rounded-lg bg-white border border-slate-200 p-1.5 cursor-pointer hover:border-indigo-400">
                                                                <span className="block text-[9px] text-slate-400 font-bold">V3 (Past Part.)</span>
                                                                <strong className="text-xs text-purple-700">{verbForms.v3}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.vIng, w.sno)} className="rounded-lg bg-white border border-slate-200 p-1.5 cursor-pointer hover:border-indigo-400">
                                                                <span className="block text-[9px] text-slate-400 font-bold">V-ing</span>
                                                                <strong className="text-xs text-teal-700">{verbForms.vIng}</strong>
                                                            </button>
                                                            <button type="button" onClick={() => playRawText(verbForms.vS, w.sno)} className="rounded-lg bg-white border border-slate-200 p-1.5 col-span-2 sm:col-span-1 cursor-pointer hover:border-indigo-400">
                                                                <span className="block text-[9px] text-slate-400 font-bold">V-s / es</span>
                                                                <strong className="text-xs text-amber-700">{verbForms.vS}</strong>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                <div className="lcbd-dgrid">
                                                    <div className="lcbd-dcard">
                                                        <span className="lcbd-dlabel">ব্রিটিশ উচ্চারণ</span>
                                                        <span className="lcbd-pron">{w.pron}</span>
                                                    </div>
                                                    <div className="lcbd-dcard">
                                                        <span className="lcbd-dlabel">বাংলা অর্থ</span>
                                                        <span className="lcbd-mean">{w.mean}</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="lcbd-exbox">
                                                    <div className="flex items-center justify-between gap-2 mb-1">
                                                        <span className="lcbd-exlabel" style={{ marginBottom: 0 }}>Example</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => playRawText(w.exen, w.sno)}
                                                            className="text-[11px] font-bold text-indigo-700 bg-white border border-indigo-200 px-2 py-0.5 rounded-lg hover:bg-indigo-50 cursor-pointer"
                                                        >
                                                            🔊 বাক্য শুনুন
                                                        </button>
                                                    </div>
                                                    <span className="lcbd-exen">{w.exen}</span>
                                                    <span className="lcbd-exbn">অনুবাদ: {w.exbn}</span>
                                                </div>

                                                <div className="mt-3 flex justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleMastered(w.sno)}
                                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                                            isMastered
                                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                                                        }`}
                                                    >
                                                        {isMastered ? '✓ মুখস্থ সম্পন্ন' : '✓ মুখস্থ হিসেবে মার্ক করুন'}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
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
                    </div>
                </div>
            )}
            </div>
        </div>
    );
}
