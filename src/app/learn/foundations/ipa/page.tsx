'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ipaSounds, placeLabels, type IpaSound } from './inventory';
import AudioButtons from '../AudioButtons';
import { phonemeClip, recordingCredits, wordClip, type Clip } from '../audio';

const key = 'learncare-ipa-practice-v1';
const button = 'min-h-11 rounded-lg border border-indigo-300 px-4 py-2 font-semibold text-indigo-900 disabled:opacity-40';

// Simple labelled side view: lips on the left, throat on the right.
const consonantPoint: Partial<Record<IpaSound['place'], [number, number]>> = {
  lips: [42, 112], teeth: [70, 104], alveolar: [104, 82], postalveolar: [140, 80], palate: [186, 74], velar: [250, 92], glottis: [318, 156],
};
const vowelPoint: Record<string, [number, number]> = {
  'iː': [130, 112], 'ɪ': [140, 120], e: [140, 132], 'æ': [146, 146], 'ɑː': [228, 148], 'ɒ': [232, 140], 'ɔː': [228, 126],
  'ʊ': [222, 114], 'uː': [230, 104], 'ʌ': [190, 138], 'ɜː': [186, 124], 'ə': [186, 128],
};
const glide: Record<string, [[number, number], [number, number]]> = {
  'eɪ': [[140, 132], [132, 112]], 'aɪ': [[170, 148], [132, 112]], 'ɔɪ': [[228, 126], [132, 112]], 'əʊ': [[186, 128], [226, 108]],
  'aʊ': [[170, 148], [226, 108]], 'ɪə': [[138, 118], [186, 128]], 'eə': [[140, 132], [186, 128]], 'ʊə': [[222, 114], [186, 128]],
};

function SoundDiagram({ sound }: { sound: IpaSound }) {
  const point = sound.kind === 'consonant' ? consonantPoint[sound.place] : vowelPoint[sound.ipa];
  const move = glide[sound.ipa];
  const rounded = ['ʃ', 'ʒ', 'w', 'ɔː', 'ʊ', 'uː', 'ɒ', 'ɔɪ', 'əʊ', 'aʊ', 'ʊə'].includes(sound.ipa);
  return <figure className="space-y-2">
    <svg viewBox="0 0 360 230" className="w-full max-w-lg rounded-xl border bg-white" role="img" aria-labelledby="mouth-title">
      <title id="mouth-title">মুখের পাশ থেকে চিত্র: বাঁয়ে ঠোঁট, ডানে গলা। লাল দাগ জিভ।</title>
      <path d="M30 70 Q40 40 90 42 L250 42 Q320 50 330 110 L330 210" fill="none" stroke="#334155" strokeWidth="4" />
      <path d="M30 150 Q40 190 100 196 L330 200" fill="none" stroke="#334155" strokeWidth="4" />
      <path d={rounded ? 'M30 92 Q16 110 30 128' : 'M30 96 Q22 110 30 124'} fill="none" stroke="#db2777" strokeWidth="6" />
      <rect x="62" y="64" width="12" height="22" fill="#f8fafc" stroke="#64748b" />
      <path d="M70 150 Q110 112 170 124 Q240 112 290 150 Q250 182 170 180 Q100 182 70 150Z" fill="#fecdd3" stroke="#e11d48" strokeWidth="3" />
      {point && <circle cx={point[0]} cy={point[1]} r="11" fill="#2563eb" stroke="white" strokeWidth="3" />}
      {move && <path d={`M${move[0][0]} ${move[0][1]} L${move[1][0]} ${move[1][1]}`} stroke="#f97316" strokeWidth="5" markerEnd="url(#arrow)" />}
      {sound.voiced && <path d="M300 172 q8 -8 16 0 t16 0" fill="none" stroke="#f97316" strokeWidth="3" />}
      <text x="12" y="222" fontSize="14">ঠোঁট</text><text x="58" y="58" fontSize="14">দাঁত</text>
      <text x="150" y="34" fontSize="14">তালু</text><text x="292" y="222" fontSize="14">গলা</text>
      <defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M0 0 L0 8 L9 4 z" fill="#f97316" /></marker></defs>
    </svg>
    <figcaption className="text-sm">নীল বিন্দু = জিভ বা ঠোঁটের মূল জায়গা{move ? '; কমলা তীর = একটিই স্বরধ্বনি বলার সময় জিভের চলন' : ''}{sound.voiced ? '; ঢেউ = গলায় কম্পন' : ''}। এটি শেখানোর সরল চিত্র, MRI নয়।</figcaption>
  </figure>;
}

export default function IpaPracticePage() {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('');
  const sound = ipaSounds[index];

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(saved)) setDone([...new Set(saved.filter((item): item is number => Number.isInteger(item) && item >= 0 && item < ipaSounds.length))]);
    } catch { /* optional local progress */ }
  }, []);

  function answer(choice: number) {
    const correct = sound.kind === 'consonant' ? choice === 0 : choice === 1;
    if (!correct) { setFeedback('আবার চেষ্টা করুন: vowel-এ সুর শোনা যায়; consonant-এ বায়ু কোথাও বাধা পায়।'); return; }
    const next = [...new Set([...done, index])]; setDone(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* optional */ }
    setFeedback(`সঠিক। /${sound.ipa}/ — ${sound.example}. ${sound.caveat ?? ''}`);
  }
  function go(next: number) { setIndex(next); setFeedback(''); }


  return <main lang="bn" className="mx-auto max-w-2xl space-y-6 px-5 py-10 text-slate-900">
    <header className="space-y-2">
      <p className="font-semibold text-indigo-700">LearnCare · Starter Pronunciation</p>
      <h1 className="text-3xl font-bold">ইংরেজির ৪৪টি IPA sound</h1>
      <p>UK-oriented teaching model: ২৪ consonants, ১২ vowels, ৮ diphthongs। প্রতিটি Card-এ আলাদা <strong>ধ্বনি</strong> ও <strong>পুরো শব্দ</strong>-এর Audio। কৃত্রিম ভয়েস ব্যবহার করা হয় না—রেকর্ডিং না থাকলে স্পষ্ট জানানো হবে।</p>
      <Link className="font-semibold text-indigo-800 underline" href="/learn/foundations/sounds">A–Z ধ্বনি →</Link> · <Link className="font-semibold text-indigo-800 underline" href="/learn/foundations/reading">Reading lessons →</Link> · <Link className="font-semibold text-indigo-800 underline" href="/learn/foundations">CVC পাঠ →</Link>
    </header>
    <p className="text-sm">Audio: কোনো Button কাজ না করলে বোঝবেন সেই File এখনো যোগ হয়নি। ব্যবহার করা রেকর্ডিংয়ের সূত্র: {recordingCredits.join(' ')}</p>
    <section className="space-y-4 rounded-xl border border-indigo-200 bg-white p-5">
      <p>Sound {index + 1}/{ipaSounds.length} · অনুশীলন {done.length}/{ipaSounds.length}</p>
      <label className="block">Sound বেছে নিন <select className="mt-1 sm:mt-0 sm:ml-2 w-full sm:w-auto max-w-full rounded border p-2" value={index} onChange={event => go(Number(event.currentTarget.value))}>{ipaSounds.map((item, i) => <option key={item.ipa} value={i}>/{item.ipa}/ — {item.example}</option>)}</select></label>
      <h2 className="text-4xl font-bold text-indigo-900">/{sound.ipa}/</h2>
      <p><strong>উচ্চারণের জায়গা:</strong> {placeLabels[sound.place]}{sound.voiced ? ' · voiced (গলায় কম্পন)' : sound.kind === 'consonant' ? ' · voiceless (গলায় কম্পন নেই)' : ''}</p>
      <p>{sound.bangla}</p>
      <SoundDiagram sound={sound} />
      <p lang="en" className="text-xl font-bold">{sound.example}</p><p>বাংলা অর্থ: {sound.word}</p>
      {sound.caveat && <p className="rounded bg-amber-50 p-3">Accent note: {sound.caveat}</p>}
      <AudioButtons key={sound.ipa} clips={[phonemeClip(sound.ipa), wordClip(sound.example)].filter((clip): clip is Clip => Boolean(clip))} />
      <p className="text-sm">{phonemeClip(sound.ipa)
        ? 'উপরের প্রথম Button শুধু ধ্বনির রেকর্ডিং, দ্বিতীয়টি পুরো শব্দের—দুটো আলাদা।'
        : 'এই ধ্বনির আলাদা রেকর্ডিং এখনো যোগ করা হয়নি; শুধু শব্দের Audio আছে। কৃত্রিম ভয়েস দিয়ে ভরাট করা হচ্ছে না।'}</p>
      <fieldset className="space-y-2"><legend className="font-semibold">এটি consonant, না vowel/diphthong?</legend><div className="flex flex-wrap gap-2"><button className={button} onClick={() => answer(0)}>Consonant</button><button className={button} onClick={() => answer(1)}>Vowel / diphthong</button></div></fieldset>
      <p role="status">{feedback}</p>
      <div className="flex gap-2"><button className={button} disabled={index === 0} onClick={() => go(index - 1)}>আগের sound</button><button className={button} disabled={index === ipaSounds.length - 1} onClick={() => go(index + 1)}>পরের sound</button></div>
    </section>
  </main>;
}
