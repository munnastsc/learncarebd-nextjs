'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { checkUnit, units } from './units';

const key = 'learncare-reading-units-v1';
const button = 'min-h-11 rounded-lg border border-indigo-300 px-4 py-2 font-semibold text-indigo-900 disabled:opacity-40';

export default function ReadingUnitsPage() {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('');
  const unit = units[index];

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(saved)) setDone(saved.filter((value): value is number => Number.isInteger(value) && value >= 0 && value < units.length));
    } catch { /* lessons remain usable without storage */ }
  }, []);

  function answer(choice: number) {
    if (!checkUnit(index, choice)) {
      setFeedback('আবার ভাবুন। ব্যাখ্যা ও উদাহরণটি আরেকবার পড়ুন।');
      return;
    }
    const next = [...new Set([...done, index])];
    setDone(next);
    setFeedback(`সঠিক! ${unit.feedback}`);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { setFeedback(`সঠিক! ${unit.feedback} তবে অগ্রগতি সংরক্ষণ করা যায়নি।`); }
  }

  function go(next: number) {
    setIndex(next);
    setFeedback('');
  }

  return <main lang="bn" className="mx-auto max-w-2xl space-y-6 px-5 py-10 text-slate-900">
    <header className="space-y-2">
      <p className="font-semibold text-indigo-700">LearnCare · Reading Foundations</p>
      <h1 className="text-3xl font-bold">ইংরেজি পড়ার কৌশল</h1>
      <p>ছোট ব্যাখ্যা পড়ুন, উদাহরণ লক্ষ্য করুন, তারপর নতুন প্রশ্নে প্রয়োগ করুন।</p>
      <Link className="font-semibold text-indigo-800 underline" href="/learn/foundations/sounds">A–Z ধ্বনিতে ফিরে যান</Link>
    </header>
    <p>সম্পন্ন: {done.length}/{units.length}</p>
    <section className="space-y-4 rounded-xl border border-indigo-200 bg-white p-5">
      <p>পাঠ {index + 1}/{units.length}</p>
      <h2 className="text-2xl font-bold">{unit.title}</h2>
      <p>{unit.teach}</p>
      <p lang="en" className="rounded bg-indigo-50 p-4 text-lg font-semibold">{unit.example}</p>
      <fieldset className="space-y-2">
        <legend className="font-semibold">{unit.prompt}</legend>
        {unit.choices.map((choice, position) => <button key={choice} className={`${button} block w-full text-left`} lang="en" onClick={() => answer(position)}>{choice}</button>)}
      </fieldset>
      <p role="status">{feedback}</p>
      <div className="flex gap-2">
        <button className={button} disabled={index === 0} onClick={() => go(index - 1)}>আগের পাঠ</button>
        <button className={button} disabled={index === units.length - 1} onClick={() => go(index + 1)}>পরের পাঠ</button>
      </div>
    </section>
  </main>;
}
