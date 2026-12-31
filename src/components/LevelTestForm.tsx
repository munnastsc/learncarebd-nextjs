'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Volume2, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import {
    grammarQuestions,
    phonicsQuestions,
    readingPassage,
    readingQuestions,
    listeningQuestions,
    translationQuestions,
    liveReadingPassages,
    Question
} from '../data/level-test-questions';

type Answers = Record<string, string>;

export default function LevelTestForm() {
    const [step, setStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const [details, setDetails] = useState({ name: '', phone: '', email: '', level: '' });
    const [grammarAnswers, setGrammarAnswers] = useState<Answers>({});
    const [phonicsAnswers, setPhonicsAnswers] = useState<Answers>({});
    const [readingAnswers, setReadingAnswers] = useState<Answers>({});
    const [listeningAnswers, setListeningAnswers] = useState<Answers>({});
    const [translationAnswers, setTranslationAnswers] = useState<Answers>({});

    const handleNext = () => setStep(s => s + 1);
    const handlePrev = () => setStep(s => s - 1);

    const calculateScore = (questions: Question[], answers: Answers) => {
        let score = 0;
        questions.forEach(q => {
            if (answers[q.id] === q.answer) score++;
        });
        return score;
    };

    const playAudioPrompt = (text: string) => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-GB';
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError('');

        const grammarScore = calculateScore(grammarQuestions, grammarAnswers);
        const phonicsScore = calculateScore(phonicsQuestions, phonicsAnswers);
        const readingScore = calculateScore(readingQuestions, readingAnswers);
        const listeningScore = calculateScore(listeningQuestions, listeningAnswers);
        const totalObjectiveScore = grammarScore + phonicsScore + readingScore + listeningScore;
        const maxObjectiveScore = grammarQuestions.length + phonicsQuestions.length + readingQuestions.length + listeningQuestions.length;
        const pct = maxObjectiveScore > 0 ? Math.round((totalObjectiveScore / maxObjectiveScore) * 100) : 0;

        const levelGrade =
            pct >= 75 ? 'Level: Advanced / IELTS Ready' :
            pct >= 45 ? 'Level: Intermediate (Spoken)' :
            'Level: Beginner (Foundations)';

        const weaknesses: string[] = [];
        if (phonicsScore < phonicsQuestions.length * 0.6) weaknesses.push('Phonics & Sounds');
        if (grammarScore < grammarQuestions.length * 0.6) weaknesses.push('Basic Grammar');
        if (readingScore < readingQuestions.length * 0.6) weaknesses.push('Reading Comprehension');
        if (listeningScore < listeningQuestions.length * 0.6) weaknesses.push('Listening');

        const translationMistakes = translationQuestions.map(q => ({
            question: `[Level Test] ${q.question}`,
            studentAnswer: translationAnswers[q.id] || 'Not answered',
            correctAnswer: `Phone: ${details.phone || 'N/A'} | Level: ${details.level || 'N/A'}`
        }));

        try {
            const res = await fetch('/api/exam-submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentName: details.name || 'Level Test Student',
                    studentEmail: details.email || details.phone || 'leveltest@learncarebd.com',
                    score: totalObjectiveScore,
                    total: maxObjectiveScore,
                    percentage: pct,
                    grade: levelGrade,
                    timeTakenSeconds: 0,
                    tensesScore: grammarScore,
                    modalsScore: phonicsScore,
                    compliment: `Level Test (${pct}%) - Reading: ${readingScore}/${readingQuestions.length}, Listening: ${listeningScore}/${listeningQuestions.length}`,
                    weaknesses,
                    mistakes: translationMistakes,
                }),
            });

            if (!res.ok) {
                setSubmitError('রেজাল্ট সেভ করতে সাময়িক সমস্যা হয়েছে, তবে আপনার ফলাফল নিচে দেখানো হচ্ছে।');
            }
        } catch {
            setSubmitError('নেটওয়ার্ক সমস্যার কারণে সার্ভারে সেভ করা যায়নি, তবে নিচে ফলাফল দেওয়া হলো।');
        } finally {
            setSubmitted(true);
            setIsSubmitting(false);
        }
    };

    if (submitted) {
        const gScore = calculateScore(grammarQuestions, grammarAnswers);
        const pScore = calculateScore(phonicsQuestions, phonicsAnswers);
        const rScore = calculateScore(readingQuestions, readingAnswers);
        const lScore = calculateScore(listeningQuestions, listeningAnswers);
        const total = gScore + pScore + rScore + lScore;
        const max = grammarQuestions.length + phonicsQuestions.length + readingQuestions.length + listeningQuestions.length;
        const pct = max > 0 ? Math.round((total / max) * 100) : 0;

        const recommendation =
            pct >= 75
                ? {
                    title: 'IELTS Band 7.5+ ও Advanced ট্র্যাক',
                    desc: 'আপনার ইংরেজির ভিত্তি বেশ মজবুত! সরাসরি Cambridge IELTS Practice ও AI Writing/Speaking শুরু করুন।',
                    href: '/dashboard',
                    cta: 'IELTS Workspace খুলুন'
                }
                : pct >= 45
                ? {
                    title: 'Spoken English & Grammar Mastery ট্র্যাক',
                    desc: 'আপনার Basic ধারণা আছে—এখন ৪৮টি Interactive Lab ও Daily স্পোকেন ড্রিল দিয়ে Fluency বাড়ান।',
                    href: '/dashboard/spoken-english',
                    cta: 'Spoken Hub শুরু করুন'
                }
                : {
                    title: 'Starter ৩-প্যাকেজ: Phonics, IPA ও Reading ট্র্যাক',
                    desc: 'শুরুটা শক্ত করতে প্রথমে Phonics ৪-বই, ৪৪টি ব্রিটিশ IPA ও How to Read English প্যাকেজ দিয়ে অনুশীলন শুরু করুন।',
                    href: '/starter',
                    cta: 'Starter ৩-প্যাকেজ খুলুন'
                };

        return (
            <div className="max-w-3xl mx-auto p-6 sm:p-10 bg-white rounded-3xl shadow-xl border border-slate-200 text-center space-y-6">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 size={36} />
                </div>
                <div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Level Test সম্পন্ন হয়েছে!</h2>
                    <p className="text-slate-600 mt-2 text-sm sm:text-base">
                        ধন্যবাদ, <strong>{details.name || 'শিক্ষার্থী'}</strong>। আপনার প্রাপ্ত Score: <strong className="text-indigo-700">{total} / {max} ({pct}%)</strong>
                    </p>
                    {submitError && <p className="text-xs text-amber-700 mt-2">{submitError}</p>}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                        <p className="text-xs text-slate-500 font-bold">Grammar</p>
                        <p className="text-lg font-black text-slate-900">{gScore} / {grammarQuestions.length}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                        <p className="text-xs text-slate-500 font-bold">Phonics</p>
                        <p className="text-lg font-black text-slate-900">{pScore} / {phonicsQuestions.length}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                        <p className="text-xs text-slate-500 font-bold">Reading</p>
                        <p className="text-lg font-black text-slate-900">{rScore} / {readingQuestions.length}</p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                        <p className="text-xs text-slate-500 font-bold">Listening</p>
                        <p className="text-lg font-black text-slate-900">{lScore} / {listeningQuestions.length}</p>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-2xl text-left space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300 uppercase">
                        <Sparkles size={14} /> আপনার জন্য সেরা পরামর্শ
                    </div>
                    <h3 className="text-xl font-black">{recommendation.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{recommendation.desc}</p>
                    <div className="pt-2 flex flex-wrap gap-3">
                        <Link
                            href={recommendation.href}
                            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs transition"
                        >
                            {recommendation.cta} <ArrowRight size={15} />
                        </Link>
                        <Link
                            href="/study-plan"
                            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition"
                        >
                            ৩০-দিনের Study Roadmap দেখুন
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const renderQuestions = (questions: Question[], answers: Answers, setAnswers: React.Dispatch<React.SetStateAction<Answers>>) => {
        return (
            <div className="space-y-6">
                {questions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                        <p className="font-bold text-slate-800 mb-3 text-base">
                            <span className="text-indigo-600 mr-2">{idx + 1}.</span> {q.question}
                        </p>
                        <div className="space-y-2.5">
                            {q.options.map((opt, i) => (
                                <label key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 cursor-pointer transition">
                                    <input
                                        type="radio"
                                        name={q.id}
                                        value={opt}
                                        checked={answers[q.id] === opt}
                                        onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                                        className="w-4 h-4 text-indigo-600"
                                    />
                                    <span className="text-sm text-slate-700">{opt}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-100 h-2 w-full">
                <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${(step / 6) * 100}%` }} />
            </div>

            <div className="p-6 sm:p-10">
                <div className="text-xs font-bold text-indigo-600 mb-4 uppercase tracking-wider">
                    ধাপ {step + 1} / ৭
                </div>

                {step === 0 && (
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2">শিক্ষার্থীর তথ্য (Student Info)</h2>
                        <p className="text-slate-500 text-sm mb-6">আপনার নাম ও যোগাযোগের তথ্য দিয়ে ফ্রি Level Test শুরু করুন।</p>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">পূর্ণ নাম (Full Name)</label>
                                <input type="text" value={details.name} onChange={e => setDetails({ ...details, name: e.target.value })} className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="আপনার নাম লিখুন" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">মোবাইল নম্বর (Phone Number)</label>
                                <input type="tel" value={details.phone} onChange={e => setDetails({ ...details, phone: e.target.value })} className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="017xxxxxxxx" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">ইমেইল (Optional)</label>
                                <input type="email" value={details.email} onChange={e => setDetails({ ...details, email: e.target.value })} className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="student@example.com" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">বর্তমান পড়াশোনা / ইংরেজি Level</label>
                                <input type="text" value={details.level} onChange={e => setDetails({ ...details, level: e.target.value })} className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none" placeholder="যেমন: HSC, Honours, Beginner" />
                            </div>
                        </div>
                    </div>
                )}

                {step === 1 && (
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Part 1: Grammar & Vocabulary</h2>
                        <p className="text-slate-500 text-sm mb-6">সকল {grammarQuestions.length}টি প্রশ্নের উত্তর দিন।</p>
                        {renderQuestions(grammarQuestions, grammarAnswers, setGrammarAnswers)}
                    </div>
                )}

                {step === 2 && (
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Part 2: Phonics & Phonetics</h2>
                        <p className="text-slate-500 text-sm mb-6">উচ্চারণ ও বানানের {phonicsQuestions.length}টি প্রশ্ন।</p>
                        {renderQuestions(phonicsQuestions, phonicsAnswers, setPhonicsAnswers)}
                    </div>
                )}

                {step === 3 && (
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Part 3: Reading Comprehension</h2>
                        <p className="text-slate-500 text-sm mb-5">প্যাসেজটি পড়ে নিচের প্রশ্নগুলোর উত্তর দিন।</p>
                        <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 text-indigo-950 mb-6 text-base leading-relaxed">
                            {readingPassage}
                        </div>
                        {renderQuestions(readingQuestions, readingAnswers, setReadingAnswers)}
                    </div>
                )}

                {step === 4 && (
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Part 4: Listening</h2>
                        <p className="text-slate-500 text-sm mb-6">Audio Button-এ Click করে শুনুন এবং সঠিক উত্তর বাছাই করুন।</p>
                        <div className="space-y-6">
                            {listeningQuestions.map((q, idx) => (
                                <div key={q.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                                    <p className="font-bold text-slate-800 mb-3 text-base">
                                        <span className="text-indigo-600 mr-2">{idx + 1}.</span> {q.question}
                                    </p>

                                    <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4 flex flex-wrap items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => playAudioPrompt(q.textPrompt || q.question)}
                                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-xs font-black transition"
                                        >
                                            <Volume2 size={16} />
                                            <span>Audio শুনুন (Play Prompt)</span>
                                        </button>
                                        <span className="text-xs text-slate-500 italic">{q.textPrompt}</span>
                                    </div>

                                    <div className="space-y-2.5">
                                        {q.options.map((opt, i) => (
                                            <label key={i} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 cursor-pointer transition">
                                                <input
                                                    type="radio"
                                                    name={q.id}
                                                    value={opt}
                                                    checked={listeningAnswers[q.id] === opt}
                                                    onChange={(e) => setListeningAnswers({ ...listeningAnswers, [q.id]: e.target.value })}
                                                    className="w-4 h-4 text-indigo-600"
                                                />
                                                <span className="text-sm text-slate-700">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 5 && (
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Part 5: Translation</h2>
                        <p className="text-slate-500 text-sm mb-6">নিচের বাক্যগুলো ইংরেজি বা বাংলায় অনুবাদ করুন।</p>
                        <div className="space-y-6">
                            {translationQuestions.map((q, idx) => (
                                <div key={q.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                        <p className="font-bold text-slate-800 text-base">
                                            <span className="text-indigo-600 mr-2">{idx + 1}.</span> {q.question}
                                        </p>
                                        <span className="bg-indigo-100 text-indigo-700 text-[10px] font-black px-2 py-1 rounded uppercase">
                                            {q.type === 'b2e' ? 'Bangla to English' : 'English to Bangla'}
                                        </span>
                                    </div>
                                    <textarea
                                        value={translationAnswers[q.id] || ''}
                                        onChange={(e) => setTranslationAnswers({ ...translationAnswers, [q.id]: e.target.value })}
                                        rows={2}
                                        className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none resize-none text-sm"
                                        placeholder="আপনার অনুবাদ লিখুন..."
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 6 && (
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Part 6: Live Reading Passages</h2>
                        <p className="text-slate-500 text-sm mb-6">এই প্যাসেজগুলো জোরে পড়ে অনুশীলন করুন এবং Test Submit করুন।</p>
                        <div className="space-y-4 mb-8">
                            {liveReadingPassages.map((p) => (
                                <div key={p.id} className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-xl">
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <h4 className="font-bold text-amber-900 text-sm">{p.title}</h4>
                                        <button
                                            type="button"
                                            onClick={() => playAudioPrompt(p.content)}
                                            className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
                                        >
                                            <Volume2 size={14} /> শুনুন
                                        </button>
                                    </div>
                                    <p className="text-amber-900 italic leading-relaxed text-sm sm:text-base">"{p.content}"</p>
                                </div>
                            ))}
                        </div>

                        <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl text-center">
                            <h3 className="text-xl font-black mb-2">পরীক্ষা শেষ!</h3>
                            <p className="text-slate-400 text-sm mb-6">ফলাফল ও সঠিক Course পরামর্শ দেখতে নিচের Button-এ Click করুন।</p>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-brand hover:bg-brand-dark text-white px-8 py-3.5 rounded-xl font-black text-base transition shadow-lg w-full sm:w-auto disabled:opacity-50"
                            >
                                {isSubmitting ? 'যাচাই হচ্ছে...' : 'ফলাফল দেখুন (Submit Test)'}
                            </button>
                        </div>
                    </div>
                )}

                {!submitted && step < 6 && (
                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
                        <button
                            onClick={handlePrev}
                            disabled={step === 0}
                            className="px-5 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition disabled:opacity-30"
                        >
                            ← পেছনে
                        </button>
                        <button
                            onClick={handleNext}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-black transition shadow-md"
                        >
                            পরবর্তী: {['Grammar', 'Phonics', 'Reading', 'Listening', 'Translation', 'Submission'][step]} →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
