'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { alphabet, cardKey, patterns, spellingHint } from '../sound-cards';
import AudioButtons from '../AudioButtons';
import { letterClip, phonemeClip, wordClip, type Clip } from '../audio';

const key = 'learncare-sound-practice-v1';
const button = 'min-h-11 rounded-lg border border-indigo-300 px-4 py-2 font-semibold text-indigo-900 disabled:opacity-40';

export default function SoundPracticePage() {
  const [section, setSection] = useState<'alphabet' | 'patterns'>('alphabet');
  const [index, setIndex] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [revealed, setRevealed] = useState(false);
  const cards = section === 'alphabet' ? alphabet : patterns;
  const item = cards[index];
  const id = cardKey(item);
  const examples = index % 2 === 0 ? [item.contrast, item.example] : [item.example, item.contrast];

  useEffect(() => {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      const known = new Set([...alphabet, ...patterns].map(cardKey));
      if (Array.isArray(data)) setCompleted([...new Set(data.filter((entry): entry is string => typeof entry === 'string' && known.has(entry)))]);
    } catch { /* practice still works without storage */ }
    return () => window.speechSynthesis?.cancel();
  }, []);

  function choose(word: string) {
    if (word !== item.example) {
      setFeedback('আবার শুনুন। কোন শব্দটি মডেল অডিওতে উচ্চারণ করা হয়েছে?');
      return;
    }
    setRevealed(true);
    const next = [...new Set([...completed, id])];
    setCompleted(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFeedback('সঠিক! এবার শব্দটি মুখে বলুন।');
    } catch {
      setFeedback('সঠিক! তবে এই ব্রাউজারে ফল সংরক্ষণ করা যায়নি।');
    }
  }

  function go(next: number) {
    window.speechSynthesis?.cancel();
    setIndex(next);
    setRevealed(false);
    setFeedback('');
  }

  return <main lang="bn" className="mx-auto max-w-2xl space-y-6 px-5 py-10 text-slate-900">
    <header className="space-y-2">
      <p className="font-semibold text-indigo-700">LearnCare · Starter</p>
      <h1 className="text-3xl font-bold">অক্ষর থেকে ধ্বনি</h1>
      <p>আগে অক্ষর ও ধ্বনি চিনুন, তারপর ধ্বনি জুড়ে শব্দ পড়ুন। A–Z-তে প্রতিটি অক্ষরের একটি সাধারণ শব্দের উদাহরণ আছে—ইংরেজিতে একই অক্ষরের একাধিক ধ্বনি হতে পারে।</p>
      <Link className="font-semibold text-indigo-800 underline" href="/learn/foundations">ধ্বনি জোড়া দেওয়ার পাঠ →</Link> · <Link className="font-semibold text-indigo-800 underline" href="/learn/foundations/ipa">৪৪টি IPA sound →</Link>
    </header>
    <nav className="flex flex-wrap gap-2" aria-label="প্র্যাকটিসের ধরন">
      <button className={button} aria-pressed={section === 'alphabet'} onClick={() => { setSection('alphabet'); go(0); }}>A–Z</button>
      <button className={button} aria-pressed={section === 'patterns'} onClick={() => { setSection('patterns'); go(0); }}>বানানের ধরন</button>
    </nav>
    <label className="block">কার্ড বেছে নিন
      <select className="mt-1 sm:mt-0 sm:ml-2 w-full sm:w-auto max-w-full rounded border px-2 py-2" value={index} onChange={(event) => go(Number(event.currentTarget.value))}>
        {cards.map((entry, position) => <option key={cardKey(entry)} value={position}>{entry.spelling} — {entry.example}</option>)}
      </select>
    </label>
    <section className="space-y-4 rounded-xl border border-indigo-200 bg-white p-5">
      <p>কার্ড {index + 1}/{cards.length} · অনুশীলন সম্পন্ন {cards.filter((entry) => completed.includes(cardKey(entry))).length}</p>
      <h2 className="text-3xl font-bold text-indigo-900" lang="en">{item.spelling} → /{item.ipa}/</h2>
      <p>{spellingHint(item)}</p>
      {revealed && <p><strong lang="en">{item.example}</strong> — {item.meaning}</p>}
      <div className="flex flex-wrap gap-2">
        <AudioButtons key={id} clips={[section === 'alphabet' ? letterClip(item.spelling) : undefined, phonemeClip(item.ipa), wordClip(item.example)].filter((clip): clip is Clip => Boolean(clip))} />
        {section === 'alphabet' && !letterClip(item.spelling) && <p className="text-sm">এই অক্ষরের নামের আলাদা recording বাকি।</p>}
        {!phonemeClip(item.ipa) && <p className="text-sm">এই IPA sound-এর আলাদা recording বাকি; এখন whole-word audio-ই আছে।</p>}
        {section === 'patterns' && item.spelling === 'oa' && <p className="rounded bg-indigo-50 p-3"><strong>বানান:</strong> oa · <strong>UK sound:</strong> /əʊ/ · <strong>US sound:</strong> /oʊ/ · <strong>whole word:</strong> boat</p>}
      </div>
      {item.spelling === 'oa' && <p className="rounded bg-indigo-50 p-3"><strong>বানান:</strong> oa · <strong>UK:</strong> /əʊ/ → boat /bəʊt/ · <strong>US:</strong> /oʊ/ → boat /boʊt/</p>}
      <p className="font-semibold">পুরো শব্দটি শুনে সঠিক বানান বেছে নিন।</p>
      <div className="flex flex-wrap gap-2">{examples.map(word => <button key={word} className={button} lang="en" onClick={() => choose(word)}>{word}</button>)}</div>
      <p role="status">{feedback}</p>
      <div className="flex flex-wrap gap-2">
        <button className={button} disabled={index === 0} onClick={() => go(index - 1)}>আগের কার্ড</button>
        <button className={button} disabled={index === cards.length - 1} onClick={() => go(index + 1)}>পরের কার্ড</button>
      </div>
    </section>
  </main>;
}
