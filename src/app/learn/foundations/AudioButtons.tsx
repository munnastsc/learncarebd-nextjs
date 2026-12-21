'use client';

import { useEffect, useRef, useState } from 'react';
import type { Clip } from './audio';

const button = 'min-h-11 rounded-lg border border-indigo-300 bg-white px-4 py-2 font-semibold text-indigo-900';

// Plays only real recordings. Missing files are reported, never replaced by a synthetic voice.
export default function AudioButtons({ clips }: { clips: Clip[] }) {
  const player = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState('');

  useEffect(() => () => player.current?.pause(), []);

  function play(clip: Clip) {
    player.current?.pause();
    const audio = new Audio(clip.src);
    player.current = audio;
    setStatus(`▶ ${clip.label}`);
    audio.onended = () => { if (player.current === audio) setStatus(''); };
    audio.play().catch(() => {
      if (player.current === audio) setStatus(`${clip.label} — Audio চালানো গেল না; File-টি অনুপস্থিতও থাকতে পারে।`);
    });
  }

  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">
      {clips.map(clip => <button key={clip.src} type="button" className={button} onClick={() => play(clip)}>🔊 {clip.label}</button>)}
    </div>
    <p role="status" className="text-sm text-slate-700">{status}</p>
  </div>;
}
