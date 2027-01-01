'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import SmartBackLink from '../../../../components/SmartBackLink';
import { useSearchParams } from 'next/navigation';
import {
    ArrowLeft, Search, Zap, MessageSquare, Clock, ShieldCheck,
    CheckCircle2, ExternalLink, Download, Flame, Trophy, Sparkles,
    Play, RotateCcw
} from 'lucide-react';
import {
    ACADEMY_LABS_DATA,
    ACADEMY_LAB_CATEGORIES,
    type AcademyLabItem
} from '../../../../lib/academyLabsData';

interface LabSectionGroup {
    id: string;
    title: string;
    subtitle: string;
    items: AcademyLabItem[];
}

function getEffectiveCategory(cat: AcademyLabItem['category']): 'mega-labs' | 'conversations' | 'tenses' | 'modals' {
    if (cat === 'masterclass') return 'mega-labs';
    return cat;
}

function getLevelPillStyle(level: AcademyLabItem['level']): string {
    switch (level) {
        case 'Beginner':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'Intermediate':
            return 'bg-amber-50 text-amber-800 border-amber-200';
        case 'Advanced':
            return 'bg-rose-50 text-rose-700 border-rose-200';
        default:
            return 'bg-slate-100 text-slate-700 border-slate-200';
    }
}

function AcademyLabsPortalContent() {
    const searchParams = useSearchParams();
    const initialCat = searchParams.get('category') || 'all';
    const validCat = ACADEMY_LAB_CATEGORIES.some(c => c.id === initialCat) ? initialCat : 'all';

    const [selectedCategory, setSelectedCategory] = useState<string>(validCat);
    const [selectedLevel, setSelectedLevel] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [completedLabs, setCompletedLabs] = useState<string[]>([]);
    const [xp, setXp] = useState<number>(0);

    useEffect(() => {
        const cat = searchParams.get('category') || 'all';
        if (ACADEMY_LAB_CATEGORIES.some(c => c.id === cat)) {
            setSelectedCategory(cat);
        }
    }, [searchParams]);

    useEffect(() => {
        try {
            const stored = JSON.parse(localStorage.getItem('academy_labs_completed') || '[]');
            setCompletedLabs(Array.isArray(stored) ? stored : []);
            const userXp = Number(localStorage.getItem('spoken_xp') || 120);
            setXp(Number.isFinite(userXp) ? userXp : 120);
        } catch {
            // ignore
        }
    }, []);

    const toggleComplete = (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        let updated: string[];
        let xpDelta = 0;
        if (completedLabs.includes(id)) {
            updated = completedLabs.filter(x => x !== id);
            xpDelta = -30;
        } else {
            updated = [...completedLabs, id];
            xpDelta = 30;
        }
        setCompletedLabs(updated);
        localStorage.setItem('academy_labs_completed', JSON.stringify(updated));

        const newXp = Math.max(0, xp + xpDelta);
        setXp(newXp);
        localStorage.setItem('spoken_xp', String(newXp));
    };

    const filteredLabs = useMemo(() => {
        return ACADEMY_LABS_DATA.filter(item => {
            const effCat = getEffectiveCategory(item.category);
            const matchesCat = selectedCategory === 'all' || effCat === selectedCategory;
            const matchesLevel = selectedLevel === 'all' || item.level === selectedLevel;
            const isDone = completedLabs.includes(item.id);
            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'completed' && isDone) ||
                (statusFilter === 'pending' && !isDone);
            const q = searchQuery.toLowerCase().trim();
            const matchesSearch =
                !q ||
                item.title.toLowerCase().includes(q) ||
                item.titleBn.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                item.descriptionBn.toLowerCase().includes(q) ||
                item.badge.toLowerCase().includes(q);
            return matchesCat && matchesLevel && matchesStatus && matchesSearch;
        });
    }, [selectedCategory, selectedLevel, statusFilter, searchQuery, completedLabs]);

    const groupedSections = useMemo<LabSectionGroup[]>(() => {
        const defs: Array<{ id: 'mega-labs' | 'conversations' | 'tenses' | 'modals'; title: string; subtitle: string }> = [
            {
                id: 'mega-labs',
                title: 'Mega Labs ও Masterclass',
                subtitle: 'সবচেয়ে জনপ্রিয় ইন্টারঅ্যাক্টিভ ল্যাব, Grammar Portal ও ১০০ নম্বরের পরীক্ষা'
            },
            {
                id: 'conversations',
                title: 'রিয়েল-লাইফ Conversation Labs',
                subtitle: 'বাস্তব জীবনের ৩০০+ পরিস্থিতি ও কথোপকথন প্র্যাকটিস'
            },
            {
                id: 'tenses',
                title: '১২টি Tense Practice Sheets',
                subtitle: 'প্রতিটি Tense-এর ৫০টি বাক্য, গঠন ও ২০ নম্বরের Quiz'
            },
            {
                id: 'modals',
                title: '২২টি Modal Verbs Master Sheets',
                subtitle: 'Can, Could, Should, Must, Had better ও তুলনামূলক শীট'
            }
        ];

        return defs
            .map(def => ({
                ...def,
                items: filteredLabs.filter(item => getEffectiveCategory(item.category) === def.id)
            }))
            .filter(group => group.items.length > 0);
    }, [filteredLabs]);

    const categoryCounts = useMemo(() => {
        const counts = {
            all: ACADEMY_LABS_DATA.length,
            'mega-labs': 0,
            conversations: 0,
            tenses: 0,
            modals: 0
        };
        for (const item of ACADEMY_LABS_DATA) {
            const eff = getEffectiveCategory(item.category);
            counts[eff] += 1;
        }
        return counts;
    }, []);

    const progressPercent = ACADEMY_LABS_DATA.length > 0
        ? Math.round((completedLabs.length / ACADEMY_LABS_DATA.length) * 100)
        : 0;

    const selectCategoryAndScroll = (catId: string) => {
        setSelectedCategory(catId);
        const el = document.getElementById('labs-catalog');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] font-sans pb-24 text-slate-900">
            {/* Top Sticky Header */}
            <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-3">
                <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <SmartBackLink
                            fallbackHref="/dashboard/spoken-english"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shrink-0"
                        >
                            <ArrowLeft size={14} />
                            <span>ফিরে যান</span>
                        </SmartBackLink>
                        <div className="h-5 w-px bg-slate-200 hidden sm:block" />
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-600" />
                                <span>LearnCare Academy</span>
                            </p>
                            <h1 className="text-sm sm:text-base font-black text-slate-900 truncate">
                                Interactive Master Labs ({ACADEMY_LABS_DATA.length}টি স্পেশাল Module)
                            </h1>
                        </div>
                    </div>

                    {/* XP & Completion Badges */}
                    <div className="flex items-center gap-2 sm:gap-2.5">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                            <Flame size={14} className="text-amber-500 fill-amber-500" />
                            <span>{xp} XP</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-black">
                            <Trophy size={14} className="text-red-600" />
                            <span>{completedLabs.length} / {ACADEMY_LABS_DATA.length} সম্পন্ন</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Crimson Hero Banner (Concise & Organized) */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#450A0A] to-[#88131B] text-white px-4 sm:px-6 py-8 sm:py-10 border-b border-red-900/40">
                <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-red-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-rose-500/15 blur-3xl" />

                <div className="relative max-w-7xl mx-auto space-y-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                        <div className="space-y-2.5 max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-100 text-xs font-black tracking-wide uppercase">
                                <Sparkles size={13} className="text-red-300" />
                                <span>All-in-One Spoken & Grammar Portal</span>
                            </div>
                            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                                লার্ন কেয়ার স্পোকেন English মাস্টার Labs
                            </h2>
                            <p className="text-red-100/85 text-xs sm:text-sm font-semibold">
                                ৪টি সুবিন্যস্ত ক্যাটাগরিতে ৫০টি ইন্টারঅ্যাক্টিভ ল্যাব ও প্র্যাকটিস শিট — নিচ থেকে সরাসরি শুরু করুন।
                            </p>
                        </div>

                        {/* Overall Progress Card */}
                        <div className="w-full lg:w-72 p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm space-y-2">
                            <div className="flex items-center justify-between text-xs font-bold text-red-100">
                                <span>আপনার অগ্রগতি</span>
                                <span className="text-white font-black">{progressPercent}%</span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-black/30 overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-red-500 to-rose-400 transition-all duration-500"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <p className="text-[11px] text-red-100/80 font-medium">
                                {completedLabs.length}টি সম্পন্ন · {ACADEMY_LABS_DATA.length - completedLabs.length}টি বাকি
                            </p>
                        </div>
                    </div>

                    {/* 4 Interactive Quick-Jump Category Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                        <button
                            type="button"
                            onClick={() => selectCategoryAndScroll('mega-labs')}
                            className="text-left p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 hover:border-red-300/60 transition group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xl sm:text-2xl font-black text-white">{categoryCounts['mega-labs']}টি</span>
                                <Zap size={18} className="text-red-300 group-hover:scale-110 transition" />
                            </div>
                            <p className="text-xs sm:text-sm font-black text-white mt-1">Mega Labs ও Masterclass</p>
                        </button>

                        <button
                            type="button"
                            onClick={() => selectCategoryAndScroll('conversations')}
                            className="text-left p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 hover:border-red-300/60 transition group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xl sm:text-2xl font-black text-white">৩০০+</span>
                                <MessageSquare size={18} className="text-rose-300 group-hover:scale-110 transition" />
                            </div>
                            <p className="text-xs sm:text-sm font-black text-white mt-1">রিয়েল-লাইফ Conversation</p>
                        </button>

                        <button
                            type="button"
                            onClick={() => selectCategoryAndScroll('tenses')}
                            className="text-left p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 hover:border-red-300/60 transition group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xl sm:text-2xl font-black text-white">{categoryCounts.tenses}টি</span>
                                <Clock size={18} className="text-amber-300 group-hover:scale-110 transition" />
                            </div>
                            <p className="text-xs sm:text-sm font-black text-white mt-1">১২টি Tense Practice</p>
                        </button>

                        <button
                            type="button"
                            onClick={() => selectCategoryAndScroll('modals')}
                            className="text-left p-3.5 sm:p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 hover:border-red-300/60 transition group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xl sm:text-2xl font-black text-white">{categoryCounts.modals}টি</span>
                                <ShieldCheck size={18} className="text-emerald-300 group-hover:scale-110 transition" />
                            </div>
                            <p className="text-xs sm:text-sm font-black text-white mt-1">২২টি Modal Verbs</p>
                        </button>
                    </div>
                </div>
            </section>

            {/* Main Organized Content */}
            <main id="labs-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 pt-7 space-y-8">
                {/* Search & Filter Toolbar */}
                <section className="bg-white p-4 sm:p-5 rounded-3xl border border-red-100 shadow-xs space-y-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        {/* Search Input */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={17} />
                            <input
                                type="text"
                                placeholder="Tense, Modal, Conversation বা Lab-এর নাম দিয়ে খুঁজুন..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-16 py-2.5 rounded-2xl bg-[#FAF9F6] border border-slate-200 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/25 focus:border-red-500 focus:bg-white transition"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-red-600 hover:text-red-800"
                                >
                                    ক্লিয়ার
                                </button>
                            )}
                        </div>

                        {/* Status Filter Pills */}
                        <div className="flex items-center gap-1.5 bg-[#FAF9F6] p-1 rounded-2xl border border-slate-200 self-start md:self-auto">
                            {[
                                { id: 'all', label: 'সব' },
                                { id: 'pending', label: 'বাকি আছে' },
                                { id: 'completed', label: 'সম্পন্ন' }
                            ].map((st) => (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setStatusFilter(st.id as 'all' | 'pending' | 'completed')}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                                        statusFilter === st.id
                                            ? 'bg-red-600 text-white shadow-2xs'
                                            : 'text-slate-600 hover:text-red-700'
                                    }`}
                                >
                                    {st.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Category Tabs */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        {ACADEMY_LAB_CATEGORIES.map((cat) => {
                            const isActive = selectedCategory === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
                                        isActive
                                            ? 'bg-red-600 text-white shadow-sm shadow-red-600/20'
                                            : 'bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-700'
                                    }`}
                                >
                                    <span>{cat.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Level Pills & Result Count */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-slate-500">
                        <span className="text-slate-700 font-black">Level:</span>
                        {['all', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                            <button
                                key={lvl}
                                type="button"
                                onClick={() => setSelectedLevel(lvl)}
                                className={`px-3 py-1 rounded-lg transition ${
                                    selectedLevel === lvl
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-600'
                                }`}
                            >
                                {lvl === 'all' ? 'সকল Level' : lvl}
                            </button>
                        ))}

                        <div className="ml-auto flex items-center gap-2">
                            {(selectedCategory !== 'all' || selectedLevel !== 'all' || statusFilter !== 'all' || searchQuery) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSelectedCategory('all');
                                        setSelectedLevel('all');
                                        setStatusFilter('all');
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-black transition"
                                >
                                    <RotateCcw size={12} />
                                    <span>Reset</span>
                                </button>
                            )}
                            <span className="text-slate-500 text-xs">
                                দেখানো হচ্ছে: <b className="text-red-600 font-black">{filteredLabs.length}</b>টি Lab
                            </span>
                        </div>
                    </div>
                </section>

                {/* Grouped Organized Sections (No Duplicate Cards & Hidden Verbose Paragraphs) */}
                {groupedSections.length > 0 ? (
                    <div className="space-y-9">
                        {groupedSections.map((group) => {
                            const doneInGroup = group.items.filter(i => completedLabs.includes(i.id)).length;
                            const isTwoCol = group.items.length === 2;

                            return (
                                <section key={group.id} className="space-y-4">
                                    {/* Crisp Red Section Header */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-red-100">
                                        <div className="flex items-start sm:items-center gap-3">
                                            <span className="w-1.5 h-8 rounded-full bg-red-600 flex-shrink-0 mt-0.5 sm:mt-0" />
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-lg sm:text-xl font-black text-slate-900">
                                                        {group.title}
                                                    </h3>
                                                    <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-black">
                                                        {group.items.length}টি
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500 font-semibold">
                                                    {group.subtitle}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="text-xs font-black text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
                                            সম্পন্ন: <span className="text-red-600">{doneInGroup}</span>/{group.items.length}
                                        </span>
                                    </div>

                                    {/* Clean Cards Grid */}
                                    <div className={`grid grid-cols-1 gap-4 ${isTwoCol ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                                        {group.items.map((item) => {
                                            const isDone = completedLabs.includes(item.id);
                                            const isMega = getEffectiveCategory(item.category) === 'mega-labs';

                                            return (
                                                <article
                                                    key={item.id}
                                                    className={`group relative p-5 rounded-2xl bg-white border transition-all flex flex-col justify-between gap-4 hover:shadow-lg hover:shadow-red-600/5 ${
                                                        isDone
                                                            ? 'border-emerald-300 bg-emerald-50/15'
                                                            : isMega
                                                            ? 'border-red-200/80 border-t-4 border-t-red-600 hover:border-red-400'
                                                            : 'border-slate-200 hover:border-red-300'
                                                    }`}
                                                >
                                                    {/* Card Top: Badge, Level & Completion Check */}
                                                    <div className="space-y-3">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-lg border ${
                                                                    isMega
                                                                        ? 'bg-red-50 text-red-700 border-red-200'
                                                                        : item.category === 'conversations'
                                                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                                        : item.category === 'tenses'
                                                                        ? 'bg-red-50/70 text-red-800 border-red-200/80'
                                                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                                                }`}>
                                                                    {item.badge}
                                                                </span>
                                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getLevelPillStyle(item.level)}`}>
                                                                    {item.level}
                                                                </span>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                onClick={(e) => toggleComplete(item.id, e)}
                                                                className={`p-1.5 rounded-xl border transition flex-shrink-0 ${
                                                                    isDone
                                                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                                                                        : 'bg-slate-50 border-slate-200 text-slate-300 hover:text-red-600 hover:border-red-200'
                                                                }`}
                                                                title={isDone ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন মার্ক করুন'}
                                                            >
                                                                <CheckCircle2 size={17} className={isDone ? 'fill-emerald-600 text-white' : ''} />
                                                            </button>
                                                        </div>

                                                        {/* Clean Card Title (Verbose description & duplicate English subline hidden) */}
                                                        <h4 className="text-[15px] sm:text-base font-black text-slate-900 leading-snug group-hover:text-red-700 transition">
                                                            {item.titleBn}
                                                        </h4>
                                                    </div>

                                                    {/* Card Bottom: Metric Pills + Red CTA */}
                                                    <div className="space-y-3 pt-3 border-t border-slate-100">
                                                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600 bg-[#FAF9F6] px-3 py-1.5 rounded-xl border border-slate-100">
                                                            <span className="truncate">📊 {item.totalItems}</span>
                                                            <span className="flex-shrink-0 text-red-700">⏱️ {item.estimatedTime}</span>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            <Link
                                                                href={`/dashboard/spoken-english/academy-labs/view?file=${encodeURIComponent(item.filename)}`}
                                                                className="flex-1 text-center py-2.5 px-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black transition flex items-center justify-center gap-1.5 shadow-sm shadow-red-600/20"
                                                            >
                                                                <Play size={13} className="fill-white" />
                                                                <span>Lab শুরু করুন</span>
                                                            </Link>
                                                            <a
                                                                href={`/academy-labs/${encodeURIComponent(item.filename)}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition"
                                                                title="নতুন ফুল ট্যাবে খুলুন"
                                                            >
                                                                <ExternalLink size={14} />
                                                            </a>
                                                            {item.pdfUrl && (
                                                                <a
                                                                    href={item.pdfUrl}
                                                                    download
                                                                    className="p-2.5 rounded-xl bg-rose-50 text-red-700 hover:bg-red-100 border border-red-200 transition"
                                                                    title="PDF Lecture Sheet Download করুন"
                                                                >
                                                                    <Download size={14} />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-3xl border border-red-100 space-y-3 shadow-2xs">
                        <p className="text-3xl">🔍</p>
                        <h4 className="text-base font-black text-slate-900">কোনো Module পাওয়া যায়নি</h4>
                        <p className="text-xs text-slate-500">অনুগ্রহ করে ভিন্ন কোনো শব্দ বা ক্যাটাগরি দিয়ে চেষ্টা করুন।</p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                                setSelectedLevel('all');
                                setStatusFilter('all');
                            }}
                            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-black transition"
                        >
                            সব Filter Reset করুন
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}

export default function AcademyLabsPortalPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm font-bold text-red-700">
                    লোড হচ্ছে...
                </div>
            }
        >
            <AcademyLabsPortalContent />
        </Suspense>
    );
}
