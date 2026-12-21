'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { checkAnswer, hasPassed, questions, steps } from './lesson';

const storageKey = 'learncare-foundation-cvc-v1';
const button = 'rounded-lg border border-indigo-700 px-4 py-2 font-semibold text-indigo-800 disabled:opacity-40';

export default function FoundationPage() {
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [answer, setAnswer] = useState('');
  const [completed, setCompleted] = useState(false);
  const [notice, setNotice] = useState('');
  const current = steps[step];
  const question = questions[results.length];

  useEffect(() => {
    try {
      setCompleted(window.localStorage.getItem(storageKey) === 'passed');
    } catch {
      setNotice('এই Browser-এ অগ্রগতি সংরক্ষণ করা যাচ্ছে না।');
    }
    return () => window.speechSynthesis?.cancel();
  }, []);

  function play(text: string, accent: 'en-GB' | 'en-US') {
    const speech = window.speechSynthesis;
    const voice = speech?.getVoices().find(({ lang }) => lang.toLowerCase() === accent.toLowerCase());
    if (!voice || !('SpeechSynthesisUtterance' in window)) {
      setNotice('এই ডিভাইসে নির্বাচিত উচ্চারণের ভয়েস এখন পাওয়া যাচ্ছে না।');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = accent;
    utterance.rate = 0.85;
    utterance.onerror = () => setNotice('Audio চালানো যায়নি। আবার চেষ্টা করুন।');
    speech.cancel();
    setNotice('');
    speech.speak(utterance);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question || !answer.trim()) return;
    const correct = checkAnswer(results.length, answer);
    if (!correct) {
      setNotice(`${question.explanation} আবার চেষ্টা করুন।`);
      return;
    }
    const next = [...results, correct];
    setResults(next);
    setAnswer('');
    setNotice('সঠিক!');
    if (hasPassed(next)) {
      setCompleted(true);
      try {
        window.localStorage.setItem(storageKey, 'passed');
      } catch {
        setNotice('চেকপয়েন্ট শেষ হয়েছে, তবে এই Browser-এ ফল সংরক্ষণ করা যায়নি।');
      }
    }
  }

  return (
    <main lang="bn" className="mx-auto max-w-2xl space-y-6 px-5 py-10 text-slate-900">
      <header>
        <p className="font-semibold text-indigo-700">LearnCare · Starter</p>
        <h1 className="text-3xl font-bold">ধ্বনি জুড়ে প্রথম শব্দ পড়ুন</h1>
        <p className="mt-2">এই পাঠের লক্ষ্য: তিনটি ধ্বনি জুড়ে নতুন ছোট শব্দ পড়তে পারা।</p>
        <Link className="mt-2 inline-block font-semibold text-indigo-800 underline" href="/learn/foundations/sounds">আগে A–Z ধ্বনি ও বানানের ধরন অনুশীলন করুন →</Link>
        <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black text-rose-900">📚 LearnCare ৪-বই Interactive Phonics Series</p>
            <p className="text-xs font-semibold text-slate-700">প্রতিটি বইয়ের প্রথম ১০ পাতা ফ্রি! সম্পূর্ণ ৪টি বই (২৭০ পাতা + ১,৩৫০+ Audio) মাত্র ৳১৯৯ One-Time (নিয়মিত ৳৯৯৯)।</p>
          </div>
          <Link href="/dashboard/spoken-english/phonics-books" className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-black transition shrink-0">
            ফ্রি ১০ পাতা পড়ুন →
          </Link>
        </div>

        {completed && <p className="mt-2 font-semibold text-emerald-800">এই পাঠের চেকপয়েন্ট সম্পন্ন হয়েছে।</p>}
      </header>
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby="stage-title">
        {current ? <>
          <p>ধাপ {step + 1} / {steps.length}</p>
          <h2 id="stage-title" className="text-xl font-bold">{current.title}</h2>
          <p>{current.description}</p>
          <p lang="en" className="rounded bg-indigo-50 p-4 text-xl font-semibold">{current.example}</p>
          {step === 0 && <figure className="rounded-lg border border-indigo-200 p-3">
            <svg viewBox="0 0 360 115" className="mx-auto w-full max-w-sm" role="img" aria-labelledby="blend-figure-title">
              <title id="blend-figure-title">প্রথম ধ্বনি k, মাঝের ধ্বনি æ, শেষ ধ্বনি t; একসঙ্গে cat</title>
              <g fill="#e0e7ff" stroke="#4338ca">
                <rect x="10" y="10" width="76" height="44" rx="8" />
                <rect x="142" y="10" width="76" height="44" rx="8" />
                <rect x="274" y="10" width="76" height="44" rx="8" />
              </g>
              <path d="M48 58 Q48 78 158 80 M180 58 V80 M312 58 Q312 78 202 80" stroke="#4338ca" strokeWidth="2" fill="none" />
              <g fill="#312e81" textAnchor="middle" fontSize="20">
                <text x="48" y="39">/k/</text><text x="180" y="39">/æ/</text><text x="312" y="39">/t/</text>
                <text x="180" y="106" fontWeight="bold">cat</text>
              </g>
            </svg>
            <figcaption className="text-sm">ধ্বনিগুলো একবার আলাদা করে, তারপর বিরতি না দিয়ে একসঙ্গে পড়ুন।</figcaption>
          </figure>}
          <div className="flex flex-wrap gap-2">
            <button className={button} onClick={() => play(current.audio, 'en-GB')}>UK শুনুন</button>
            <button className={button} onClick={() => play(current.audio, 'en-US')}>US শুনুন</button>
          </div>
          <p className="text-sm">শব্দ ও বাক্যের জন্য ডিভাইসের কৃত্রিম ভয়েস; আলাদা ধ্বনির রেকর্ডিং নয়।</p>
          <div className="flex gap-2">
            <button className={button} disabled={step === 0} onClick={() => { setStep(step - 1); setNotice(''); }}>পেছনে</button>
            <button className={button} onClick={() => { setStep(step + 1); setNotice(''); }}>{step + 1 === steps.length ? 'চেকপয়েন্ট শুরু' : 'পরের ধাপ'}</button>
          </div>
        </> : <>
          <h2 id="stage-title" className="text-xl font-bold">চেকপয়েন্ট</h2>
          {question ? <form key={results.length} onSubmit={submit} className="space-y-3">
            <p>প্রশ্ন {results.length + 1} / {questions.length}</p>
            {'options' in question ? <fieldset className="space-y-2">
              <legend className="font-semibold">{question.prompt}</legend>
              {question.options.map((option, index) => <label key={option} className="flex gap-2">
                <input type="radio" name="choice" value={index} checked={answer === String(index)} onChange={(event) => setAnswer(event.target.value)} />
                <span lang="en">{option}</span>
              </label>)}
            </fieldset> : <label className="block font-semibold">{question.prompt}
              <input className="mt-2 block rounded border p-2" lang="en" autoComplete="off" value={answer} onChange={(event) => setAnswer(event.target.value)} />
            </label>}
            <button className={button} disabled={!answer.trim()}>উত্তর যাচাই</button>
          </form> : <p>অভিনন্দন! আপনি এই পাঠে নতুন শব্দে ধ্বনি জোড়া দেওয়ার কাজটি শেষ করেছেন।</p>}
          <button className={button} onClick={() => { setStep(0); setResults([]); setAnswer(''); setNotice(''); }}>পাঠ আবার দেখুন</button>
          {!question && <Link className="block font-semibold text-indigo-800 underline" href="/learn/foundations/reading">পরের ধাপ: পড়ার কৌশল →</Link>}

        </>}
        <p role="status" className="text-sm font-medium text-slate-700">{notice}</p>
      </section>
    </main>
  );
}
