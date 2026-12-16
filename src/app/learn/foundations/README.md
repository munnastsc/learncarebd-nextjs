# LearnCare Foundations — phased roadmap

Current prototype routes:
- `/learn/foundations/sounds`: A–Z one common sound per letter + initial spelling-pattern listening cards.
- `/learn/foundations`: first CVC blending lesson (`cat`, `map`, `mat`, `tap`, `sat`).
- `/learn/foundations/reading`: eleven original micro-lessons based on reading topics in the supplied book. These are not a conversion of all 24 chapters.
- `/learn/foundations/ipa`: 44 UK-oriented English IPA sounds with original mouth-position diagrams, Bengali guidance, examples and a category checkpoint. Browser speech synthesis reads full example words; it is not recorded phoneme audio.

## Curriculum phases
1. Letter sound cards; listening discrimination; consonant–vowel–consonant blending and segmenting.
2. Consonant digraphs/blends, short/long vowels, common spelling patterns, decodable words and sentence reading.
3. Map and review the supplied `How to Read English` book, chapter by chapter: patterns, schwa, syllables, endings, UK/US differences, rhythm/intonation and IPA. Expert-review examples and exceptions before release.
4. Add reusable beginner practice: phrase listening, vocabulary retrieval, basic conversation, dictation and short writing.
5. CEFR-tagged A1–C2 reading, writing, listening and speaking tracks; distinct IELTS study/mocks after the general foundations.

The current A–Z list teaches one frequent spelling-to-sound example per letter, not every sound or a rule for every word. “Patterns” is an early sample, not a full phonics scope-and-sequence. Do not label this prototype a complete A1–C2 curriculum or certificate.

## Recorded audio

- Pages never fall back to browser text-to-speech. Each card keeps letter-name, phoneme and whole-word clips separate.
- Three verified human clips are bundled in `public/foundation-recordings` with attribution in `credits.txt`: letter A, UK /əʊ/ and schwa.
- Whole-word clips use `OXFORD_AUDIO_DIR` in local development only. Production and APK use need confirmed distribution rights and an approved audio CDN.
- Remaining A–Z letter names and IPA phonemes must be recorded or licensed from a verified UK/US speaker before release.

## Media and speech
- The CVC blending page still uses device speech synthesis for full words and sentences. The IPA and A–Z sound cards use recordings only. The UK /əʊ/ sample is a recording of the interjection “oh”, not an excerpt from “boat”.
- Oxford audio in `F:\Arena api\english app iltes iste\Oxford_Audios` is separate from the repository. Build a validated word-to-file index before integrating it; keep audio on an authorized CDN rather than committing thousands of MP3s.
- Use Jolly Phonics only as a general instructional reference (systematic sound–spelling instruction, blending, segmenting and multisensory practice). Create original LearnCare Bengali explanations, task wording, illustrations and audio. Do not copy branded songs, stories, artwork, actions, readers or app content.
- Check rights for book/PDF, publisher text and any IELTS recordings before redistributing them inside a paid web or Android app.

## Progress and release
Prototype progress is browser-local only; it is not synced to the LearnCare account, LMS, other devices or subscription. Checkpoints demonstrate mechanics, not validated reading proficiency. Add authenticated server-side mastery records and language-reviewed CEFR rubrics before awarding real levels/certificates. Keep all work on `feature/guided-foundation` and use a Vercel preview; don't merge or deploy to production until content, payment, auth, privacy and Android QA pass.
