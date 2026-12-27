'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Lock, Play, Sparkles, Volume2 } from 'lucide-react';

interface DemoSound {
    slug: string;
    ipa: string;
    sub: string;
    voiced: boolean;
    bnSound: string;
    keyWord: string;
    keyIpa: string;
    lipsBn: string;
    tongueBn: string;
    airBn: string;
    trapBn: string;
    bookPage: number;
    words: Array<[string, string, string]>;
    sentence: [string, string, string];
}

const DEMO_SOUNDS: DemoSound[] = [
    {
        slug: 'i_long',
        ipa: 'iː',
        sub: 'Long Close Front Vowel',
        voiced: true,
        bnSound: 'দীর্ঘ ঈ (টেনে বলবে)',
        keyWord: 'sheep',
        keyIpa: '/ʃiːp/',
        lipsBn: 'হাসির মতো দুই ঠোঁট পাশে টেনে চওড়া করো (Wide Smile)।',
        tongueBn: 'জিহ্বার সামনের অংশ উঁচু করে ওপরের তালুর কাছাকাছি রাখো।',
        airBn: "কণ্ঠস্বর চালু রেখে লম্বা করে (ː = দীর্ঘ) 'ঈঈঈ' বলো।",
        trapBn: 'বাঙালিরা sheep (/ʃiːp/) আর ship (/ʃɪp/) একইভাবে বলে! /iː/ অবশ্যই লম্বা ও হাসি-ঠোঁটে বলতে হবে।',
        bookPage: 9,
        words: [
            ['see', '/siː/', 'দেখা'],
            ['sea', '/siː/', 'সাগর'],
            ['sheep', '/ʃiːp/', 'ভেড়া'],
            ['tree', '/triː/', 'গাছ'],
            ['green', '/ɡriːn/', 'সবুজ'],
            ['sleep', '/sliːp/', 'ঘুমানো'],
            ['sweet', '/swiːt/', 'মিষ্টি'],
            ['read', '/riːd/', 'পড়া'],
        ],
        sentence: [
            'Please keep the sweet green tea clean.',
            '/pliːz kiːp ðə swiːt ɡriːn tiː kliːn/',
            'দয়া করে মিষ্টি গ্রিন টি পরিষ্কার রাখো।',
        ],
    },
    {
        slug: 'i_short',
        ipa: 'ɪ',
        sub: 'Short Near-Close Front Vowel',
        voiced: true,
        bnSound: 'হ্রস্ব ই (খুব দ্রুত ও হালকা)',
        keyWord: 'ship',
        keyIpa: '/ʃɪp/',
        lipsBn: 'ঠোঁট একদম স্বাভাবিক ও হালকা খোলা রাখো (হাসির মতো টানবে না)।',
        tongueBn: 'জিহ্বা /iː/-এর চেয়ে একটু নিচে ও শিথিল রাখো।',
        airBn: "খুব দ্রুত ও ছোট্ট করে 'ই' বলে থেমে যাও।",
        trapBn: "অনেকে 'live' (/lɪv/ = বাস করা) কে 'leave' (/liːv/ = চলে যাওয়া) বলে ফেলে! /ɪ/ হবে খুব খাটো।",
        bookPage: 10,
        words: [
            ['ship', '/ʃɪp/', 'জাহাজ'],
            ['sit', '/sɪt/', 'বসা'],
            ['big', '/bɪɡ/', 'বড়'],
            ['fish', '/fɪʃ/', 'মাছ'],
            ['milk', '/mɪlk/', 'দুধ'],
            ['drink', '/drɪŋk/', 'পান করা'],
            ['live', '/lɪv/', 'বাস করা'],
            ['give', '/ɡɪv/', 'দেওয়া'],
        ],
        sentence: [
            'The big fish can swim quick in this river.',
            '/ðə bɪɡ fɪʃ kən swɪm kwɪk ɪn ðɪs ˈrɪv.ə/',
            'বড় মাছটি এই নদীতে দ্রুত সাঁতার কাটতে পারে।',
        ],
    },
    {
        slug: 'ae_short',
        ipa: 'æ',
        sub: 'Short Near-Open Front Vowel',
        voiced: true,
        bnSound: "খোলা 'অ্যা' (বড় করে হাঁ)",
        keyWord: 'cat',
        keyIpa: '/kæt/',
        lipsBn: 'মুখ বড় করে খোলো এবং ঠোঁট পাশে টানো।',
        tongueBn: 'জিহ্বার সামনের অংশ একদম নিচে নামিয়ে রাখো।',
        airBn: "স্পষ্ট ও প্রাণবন্ত করে 'অ্যা' বলো (cat, hat, apple)।",
        trapBn: 'man (/mæn/) ও men (/men/) গুলিয়ে ফেলো না! /æ/ বলতে চোয়াল নিচে নামাও।',
        bookPage: 17,
        words: [
            ['cat', '/kæt/', 'বিড়াল'],
            ['hat', '/hæt/', 'টুপি'],
            ['bat', '/bæt/', 'ব্যাট'],
            ['man', '/mæn/', 'মানুষ'],
            ['bag', '/bæɡ/', 'ব্যাগ'],
            ['hand', '/hænd/', 'হাত'],
            ['apple', '/ˈæp.əl/', 'আপেল'],
            ['happy', '/ˈhæp.i/', 'খুশি'],
        ],
        sentence: [
            'The happy black cat sat on a flat mat.',
            '/ðə ˈhæp.i blæk kæt sæt ɒn ə flæt mæt/',
            'খুশি কালো বিড়ালটি সমান মাদুরে বসল।',
        ],
    },
    {
        slug: 'schwa',
        ipa: 'ə',
        sub: 'Central Weak Vowel (Schwa)',
        voiced: true,
        bnSound: "অত্যন্ত হালকা 'আ/অ' (রিল্যাক্সড)",
        keyWord: 'about',
        keyIpa: '/əˈbaʊt/',
        lipsBn: 'মুখ, চোয়াল ও ঠোঁট ১০০% শিথিল (রিল্যাক্স) রাখো।',
        tongueBn: 'জিহ্বা একদম মাঝখানে আরামে শুয়ে থাকবে — কোনো চাপ নেই!',
        airBn: "অতি হালকা নিঃশ্বাসের মতো 'অ্যা/আ' বলো (কখনো জোর দেবে না)।",
        trapBn: "ইংরেজির সবচেয়ে বেশি ব্যবহৃত ধ্বনি /ə/! doctor (/ˈdɒk.tə/), teacher (/ˈtiː.tʃə/)-এর শেষে 'র' না বলে হালকা /ə/ বলো।",
        bookPage: 14,
        words: [
            ['about', '/əˈbaʊt/', 'সম্পর্কে'],
            ['again', '/əˈɡen/', 'আবার'],
            ['alone', '/əˈləʊn/', 'একা'],
            ['agree', '/əˈɡriː/', 'একমত হওয়া'],
            ['banana', '/bəˈnɑː.nə/', 'কলা'],
            ['teacher', '/ˈtiː.tʃə/', 'শিক্ষক'],
            ['doctor', '/ˈdɒk.tə/', 'ডাক্তার'],
            ['water', '/ˈwɔː.tə/', 'পানি'],
        ],
        sentence: [
            'The teacher and doctor talked about a banana today.',
            '/ðə ˈtiː.tʃər ən ˈdɒk.tə tɔːkt əˈbaʊt ə bəˈnɑː.nə təˈdeɪ/',
            'শিক্ষক ও ডাক্তার আজ একটি কলা নিয়ে কথা বললেন।',
        ],
    },
    {
        slug: 'th_u',
        ipa: 'θ',
        sub: 'Voiceless Dental Fricative',
        voiced: false,
        bnSound: "জিহ্বার ডগায় নরম 'থ্' (আরবি ث-এর মতো)",
        keyWord: 'think',
        keyIpa: '/θɪŋk/',
        lipsBn: 'ঠোঁট হালকা খোলা রাখো যাতে জিহ্বার ডগা দেখা যায়।',
        tongueBn: 'জিহ্বার ডগা ওপর ও নিচের দাঁতের মাঝখানে আলতো করে বের করো।',
        airBn: "গলা না কাঁপিয়ে (Voiceless) শুধু নরম বাতাস ছাড়ো (আরবি 'সা/ث'-এর মতো)!",
        trapBn: "'thank' কে বাংলা 'থ্যাংক' বা 'ট্যাংক' বোলো না! জিহ্বা দাঁতের মাঝে দিয়ে বাতাস ছাড়ো: /θæŋk/!",
        bookPage: 39,
        words: [
            ['think', '/θɪŋk/', 'ভাবা'],
            ['thank', '/θæŋk/', 'ধন্যবাদ দেওয়া'],
            ['thin', '/θɪn/', 'পাতলা'],
            ['three', '/θriː/', 'তিন'],
            ['thing', '/θɪŋ/', 'জিনিস'],
            ['bath', '/bɑːθ/', 'গোসল'],
            ['mouth', '/maʊθ/', 'মুখ'],
            ['earth', '/ɜːθ/', 'পৃথিবী'],
        ],
        sentence: [
            'Thank you for thinking of three healthy things on Thursday.',
            '/θæŋk juː fə ˈθɪŋ.kɪŋ əv θriː ˈhel.θi θɪŋz ɒn ˈθɜːz.deɪ/',
            'বৃহস্পতিবারে তিনটি ভালো জিনিস ভাবার জন্য ধন্যবাদ।',
        ],
    },
    {
        slug: 'th_v',
        ipa: 'ð',
        sub: 'Voiced Dental Fricative',
        voiced: true,
        bnSound: "জিহ্বার ডগায় নরম 'দ্' (আরবি ذ-এর মতো)",
        keyWord: 'this',
        keyIpa: '/ðɪs/',
        lipsBn: '/θ/-এর মতোই ঠোঁট হালকা খোলা রাখো।',
        tongueBn: 'জিহ্বার ডগা দুই পাটি দাঁতের মাঝে আলতো করে রাখো।',
        airBn: "গলায় কম্পন (Voiced!) দিয়ে নরম করে 'দ্' বলো (আরবি 'যাল/ذ'-এর মতো)!",
        trapBn: "the (/ðə/), this (/ðɪs/), mother (/ˈmʌð.ə/) — জিহ্বা দাঁতের মাঝে আনলে 'দা/দিস' একদম ন্যাচারাল ইংরেজি শোনাবে!",
        bookPage: 40,
        words: [
            ['the', '/ðə/', 'টি/টা'],
            ['this', '/ðɪs/', 'এইটি'],
            ['that', '/ðæt/', 'ঐটি'],
            ['they', '/ðeɪ/', 'তারা'],
            ['mother', '/ˈmʌð.ə/', 'মা'],
            ['father', '/ˈfɑː.ðə/', 'বাবা'],
            ['brother', '/ˈbrʌð.ə/', 'ভাই'],
            ['with', '/wɪð/', 'সাথে'],
        ],
        sentence: [
            'This mother and that father live together with their brothers.',
            '/ðɪs ˈmʌð.ər ənd ðæt ˈfɑː.ðə lɪv təˈɡeð.ə wɪð ðeə ˈbrʌð.əz/',
            'এই মা ও ওই বাবা তাঁদের ভাইদের সাথে একসাথে থাকেন।',
        ],
    },
];

const LOCKED_PREVIEW_SYMBOLS = [
    'ʊ', 'uː', 'e', 'ɜː', 'ɔː', 'ʌ', 'ɑː', 'ɒ',
    'ɪə', 'eɪ', 'ʊə', 'ɔɪ', 'əʊ', 'eə', 'aɪ', 'aʊ',
    'p', 'b', 't', 'd', 'k', 'ɡ', 'tʃ', 'dʒ',
    'f', 'v', 's', 'z', 'ʃ', 'ʒ', 'h', 'm', 'n', 'ŋ', 'l', 'r', 'j', 'w',
];

export default function IpaCoursePreviewWidget({ buyHref = '#buy' }: { buyHref?: string }) {
    const [activeSlug, setActiveSlug] = useState<string>(DEMO_SOUNDS[0].slug);
    const [playingToken, setPlayingToken] = useState<string>('');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const blobCacheRef = useRef<Map<string, string>>(new Map());
    const inflightRef = useRef<Map<string, Promise<string | null>>>(new Map());

    const active = DEMO_SOUNDS.find((s) => s.slug === activeSlug) || DEMO_SOUNDS[0];

    const preloadSrc = (src: string): Promise<string | null> => {
        const cached = blobCacheRef.current.get(src);
        if (cached) return Promise.resolve(cached);
        const inflight = inflightRef.current.get(src);
        if (inflight) return inflight;
        const p = fetch(src)
            .then((r) => (r.ok ? r.blob() : null))
            .then((blob) => {
                inflightRef.current.delete(src);
                if (!blob) return null;
                const url = URL.createObjectURL(blob);
                blobCacheRef.current.set(src, url);
                return url;
            })
            .catch(() => {
                inflightRef.current.delete(src);
                return null;
            });
        inflightRef.current.set(src, p);
        return p;
    };

    useEffect(() => {
        // Prefetch 6 demo phonemes + active sound's 8 words so clicks play instantaneously
        for (const s of DEMO_SOUNDS) {
            preloadSrc(`/ipa-master/assets/ipa_sounds/${s.slug}.mp3`);
        }
        for (const [word] of active.words) {
            const slug = word.toLowerCase().replace(/[^a-z]/g, '');
            if (slug) preloadSrc(`/ipa-master/assets/words/${slug}.mp3`);
        }
    }, [active]);

    const playAudioFile = (src: string, token: string) => {
        setPlayingToken(token);
        const start = (resolvedSrc: string) => {
            try {
                if (!audioRef.current) {
                    audioRef.current = new Audio();
                }
                const player = audioRef.current;
                player.pause();
                player.currentTime = 0;
                player.src = resolvedSrc;
                player.onended = () => setPlayingToken('');
                player.onerror = () => setPlayingToken('');
                player.play().catch(() => setPlayingToken(''));
            } catch {
                setPlayingToken('');
            }
        };

        const cached = blobCacheRef.current.get(src);
        if (cached) {
            start(cached);
        } else {
            preloadSrc(src).then((blobUrl) => start(blobUrl || src));
        }
    };

    const speakSentence = (text: string) => {
        setPlayingToken('sentence');
        try {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(text);
                u.lang = 'en-GB';
                u.rate = 0.88;
                const voices = window.speechSynthesis.getVoices() || [];
                const uk = voices.find((v) => /en-GB/i.test(v.lang)) || voices.find((v) => /en/i.test(v.lang));
                if (uk) u.voice = uk;
                u.onend = () => setPlayingToken('');
                u.onerror = () => setPlayingToken('');
                window.speechSynthesis.speak(u);
            } else {
                setPlayingToken('');
            }
        } catch {
            setPlayingToken('');
        }
    };

    return (
        <div className="rounded-3xl border-2 border-red-200 bg-white shadow-xl overflow-hidden">
            {/* Interactive Studio Ribbon */}
            <div className="bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#0F766E] text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-amber-300/60 px-2.5 py-0.5 text-[10px] font-black text-amber-200 uppercase">
                        <Sparkles size={11} /> Free Live Demo · ৬টি গুরুত্বপূর্ণ IPA ধ্বনি
                    </span>
                    <h3 className="text-base sm:text-xl font-black mt-1">
                        Interactive 44 IPA 3D Articulation Studio (Preview)
                    </h3>
                </div>
                <a
                    href={buyHref}
                    className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2 text-xs font-black transition shadow-sm"
                >
                    সব ৪৪টি ধ্বনি + ৭৮ পাতার বই আনলক করুন (৳১৯৯) →
                </a>
            </div>

            <div className="p-4 sm:p-6 space-y-6 bg-[#FAF9F6]">
                {/* 6 Free Interactive Tiles + 38 Locked Preview Strip */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <p className="text-xs sm:text-sm font-black text-slate-800">
                            নিচের ৬টি ফ্রি ধ্বনিতে ক্লিক করে 3D মুখ-জিহ্বার চিত্র ও অডিও টেস্ট করুন:
                        </p>
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            ৬/৪৪ ফ্রি ডেমো চালু
                        </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                        {DEMO_SOUNDS.map((item) => {
                            const isSelected = item.slug === active.slug;
                            return (
                                <button
                                    key={item.slug}
                                    type="button"
                                    onClick={() => {
                                        setActiveSlug(item.slug);
                                        playAudioFile(`/ipa-master/assets/ipa_sounds/${item.slug}.mp3`, `phoneme-${item.slug}`);
                                    }}
                                    className={`rounded-2xl border-2 p-3 text-center transition cursor-pointer ${
                                        isSelected
                                            ? 'bg-red-600 border-red-800 text-white shadow-md scale-[1.02]'
                                            : 'bg-white border-emerald-300 hover:border-red-500 text-slate-900'
                                    }`}
                                >
                                    <div className={`text-2xl font-black leading-none ${isSelected ? 'text-white' : 'text-red-700'}`}>
                                        /{item.ipa}/
                                    </div>
                                    <div className={`text-xs font-extrabold mt-1 ${isSelected ? 'text-amber-200' : 'text-slate-700'}`}>
                                        {item.keyWord}
                                    </div>
                                    <div className={`text-[10px] font-bold mt-0.5 ${isSelected ? 'text-red-100' : 'text-emerald-700'}`}>
                                        ▶ ফ্রি পাতা #{item.bookPage}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Locked 38 IPA Chips Preview */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-black text-slate-600 flex items-center gap-1.5">
                                <Lock size={12} className="text-red-600" />
                                বাকি ৩৮টি ধ্বনি (Diphthongs, Consonants ও ৮৮০ শব্দ) কোর্স আনলক করলে চালু হবে:
                            </span>
                            <a href={buyHref} className="text-[11px] font-black text-red-600 hover:underline">
                                আনলক করুন ৳১৯৯ →
                            </a>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {LOCKED_PREVIEW_SYMBOLS.map((sym) => (
                                <a
                                    key={sym}
                                    href={buyHref}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-500 hover:border-red-300 hover:text-red-700 transition"
                                >
                                    <span>/{sym}/</span>
                                    <Lock size={9} />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Stage Detail Panel for Active Free IPA Sound */}
                <div className="rounded-3xl border-2 border-red-500 bg-white p-4 sm:p-6 space-y-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <button
                                type="button"
                                onClick={() => playAudioFile(`/ipa-master/assets/ipa_sounds/${active.slug}.mp3`, `phoneme-${active.slug}`)}
                                className={`rounded-2xl border-2 px-4 py-2 text-3xl sm:text-4xl font-black transition cursor-pointer flex items-center gap-2 ${
                                    playingToken === `phoneme-${active.slug}`
                                        ? 'bg-amber-100 border-amber-500 text-red-700'
                                        : 'bg-red-50 border-red-500 text-red-700 hover:bg-red-100'
                                }`}
                                title="ধ্বনির আসল ব্রিটিশ উচ্চারণ শুনুন"
                            >
                                <span>/{active.ipa}/</span>
                                <Volume2 size={22} />
                            </button>
                            <div>
                                <h4 className="text-base sm:text-lg font-black text-slate-900">{active.sub}</h4>
                                <p className="text-xs sm:text-sm font-bold text-red-700">
                                    বাংলা ধ্বনি: {active.bnSound} ·{' '}
                                    <span className={active.voiced ? 'text-emerald-700' : 'text-slate-600'}>
                                        {active.voiced ? '🔴 Voiced (গলা কাঁপবে)' : '⚪ Voiceless (শুধু বাতাস)'}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => playAudioFile(`/ipa-master/assets/words/${active.keyWord.toLowerCase()}.mp3`, `kw-${active.keyWord}`)}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 text-xs font-black transition cursor-pointer shadow-xs"
                        >
                            <Play size={13} className="fill-white" />
                            <span>Key Word: {active.keyWord} ({active.keyIpa})</span>
                        </button>
                    </div>

                    {/* 3-Stage 3D Articulation Image */}
                    <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-2 sm:p-3">
                        <img
                            src={`/ipa-master/assets/mouth_3d/${active.slug}.png`}
                            alt={`3D articulation diagram for /${active.ipa}/`}
                            className="w-full max-h-72 object-contain mx-auto rounded-xl"
                        />
                    </div>

                    {/* Bangla Step Guide + Trap */}
                    <div className="grid md:grid-cols-2 gap-3.5">
                        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 space-y-1.5">
                            <h5 className="text-xs sm:text-sm font-black text-blue-800">🎯 ধাপে ধাপে উচ্চারণ (Bangla Guide)</h5>
                            <p className="text-xs text-slate-800 leading-relaxed">
                                <strong>১. ঠোঁট:</strong> {active.lipsBn}
                                <br />
                                <strong>২. জিহ্বা:</strong> {active.tongueBn}
                                <br />
                                <strong>৩. বাতাস ও কণ্ঠ:</strong> {active.airBn}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 space-y-1.5">
                            <h5 className="text-xs sm:text-sm font-black text-red-800">⚠️ বাঙালিদের সাধারণ ভুল ও সমাধান</h5>
                            <p className="text-xs text-slate-800 leading-relaxed font-medium">{active.trapBn}</p>
                        </div>
                    </div>

                    {/* 8 Clickable Example Words */}
                    <div className="space-y-2.5">
                        <p className="text-xs sm:text-sm font-black text-teal-800">
                            📚 উদাহরণ শব্দসমূহ (ট্যাপ করলেই ব্রিটিশ স্টুডিও Audio শোনা যাবে · ফুল কোর্সে প্রতি ধ্বনিতে ২০টি করে ৮৮০ শব্দ):
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {active.words.map(([word, ipa, bn]) => {
                                const slugWord = word.toLowerCase().replace(/[^a-z]/g, '');
                                const isActiveWord = playingToken === `word-${slugWord}`;
                                return (
                                    <button
                                        key={word}
                                        type="button"
                                        onClick={() => playAudioFile(`/ipa-master/assets/words/${slugWord}.mp3`, `word-${slugWord}`)}
                                        className={`rounded-xl border p-2.5 text-center transition cursor-pointer ${
                                            isActiveWord
                                                ? 'border-amber-500 bg-amber-50 shadow-sm'
                                                : 'border-slate-200 bg-slate-50 hover:border-red-400 hover:bg-red-50/40'
                                        }`}
                                    >
                                        <div className="text-sm font-black text-slate-900">{word} 🔊</div>
                                        <div className="text-xs font-bold text-red-700 font-mono">{ipa}</div>
                                        <div className="text-[11px] font-bold text-teal-700">{bn}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Practice Sentence Bar */}
                    <button
                        type="button"
                        onClick={() => speakSentence(active.sentence[0])}
                        className={`w-full text-left rounded-2xl border-l-4 border-l-emerald-600 border p-3.5 transition cursor-pointer ${
                            playingToken === 'sentence'
                                ? 'bg-amber-50 border-amber-300'
                                : 'bg-emerald-50/70 border-emerald-200 hover:bg-emerald-100/70'
                        }`}
                    >
                        <p className="text-xs sm:text-sm font-black text-slate-900">🔊 Practice Sentence: {active.sentence[0]}</p>
                        <p className="text-xs font-bold text-red-700 mt-0.5 font-mono">{active.sentence[1]}</p>
                        <p className="text-xs font-bold text-teal-800 mt-0.5">{active.sentence[2]}</p>
                    </button>
                </div>

                {/* Bottom Action Link */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 text-white p-4">
                    <p className="text-xs sm:text-sm font-bold text-slate-200">
                        বাকি <strong className="text-amber-300">৩৮টি IPA ধ্বনি, ৮৮০ শব্দ, 44 Classifier, ৭৮ পৃষ্ঠার বই ও ৫টি গেম</strong> পেতে এখনই এনরোল করুন!
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <a
                            href={buyHref}
                            className="rounded-xl bg-red-600 hover:bg-red-500 text-white px-4 py-2 text-xs font-black transition"
                        >
                            এখনই কিনুন (৳১৯৯) →
                        </a>
                        <Link
                            href="/dashboard/ipa-phonetics"
                            className="rounded-xl bg-white/10 hover:bg-white/20 text-white px-4 py-2 text-xs font-black transition"
                        >
                            কোর্স ওয়ার্কস্পেস
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
