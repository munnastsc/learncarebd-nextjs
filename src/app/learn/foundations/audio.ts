export type Clip = { label: string; src: string };

// Only verified recordings are listed here; add a source + licence line when extending.
export const recordings = {
  // Verified human audio: the Commons clip says "oh" with the target GOAT vowel.
  letters: { a: '/foundation-recordings/letter-a.ogg' } as Record<string, string>,
  phonemes: { 'əʊ': '/foundation-recordings/phoneme-ou.ogg', 'ə': '/foundation-recordings/phoneme-schwa.ogg' } as Record<string, string>,
} as const;

export const recordingCredits = [
  'Letter A (US): Wikimedia Commons File:En-us-A.ogg, Muke Tever, public domain.',
  'UK "oh" /əʊ/: Wikimedia Commons File:En-uk-oh.ogg, Rockrunnerthecard, CC BY-SA 4.0.',
  'Schwa /ə/: Wikimedia Commons File:Mid-central vowel.ogg, Denelson83, CC BY-SA 3.0.',
];

export function letterClip(letter: string): Clip | undefined {
  const src = recordings.letters[letter];
  return src ? { label: `অক্ষরের নাম: ${letter.toUpperCase()} (রেকর্ডিং)`, src } : undefined;
}

export function wordClip(word: string): Clip {
  return { label: `পুরো শব্দ: ${word} (রেকর্ডিং)`, src: `/api/foundation-audio/word/${word}` };
}

export function phonemeClip(ipa: string): Clip | undefined {
  const src = recordings.phonemes[ipa];
  return src ? { label: ipa === 'əʊ' ? 'ধ্বনির নমুনা: /əʊ/ (UK “oh”)' : `শুধু ধ্বনি: /${ipa}/ (রেকর্ডিং)`, src } : undefined;
}

