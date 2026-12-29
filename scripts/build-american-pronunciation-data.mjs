import fs from 'fs';
import path from 'path';
import { PDFParse } from 'pdf-parse';

const SOURCE_ROOT = process.env.AMERICAN_PRON_SRC || 'E:/Pronunciation/remane file/New folder';
const OUT_ROOT = path.join(process.cwd(), 'public', 'data', 'american-pronunciation');
const LESSONS_DIR = path.join(OUT_ROOT, 'lessons');

function toSafeSlug(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[“”"‘’']/g, '')
    .replace(/\+/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72) || 'item';
}

function cleanDisplayTitle(raw) {
  return String(raw || '')
    .replace(/\.(pdf|mp3|mp4)$/i, '')
    .replace(/\(\d+\)\s*$/, '')
    .replace(/\+?POWERPOINT\+?AUDIO/i, '')
    .replace(/\b(PART\s*(ONE|TWO|THREE|FOUR|FIVE))\b/gi, '')
    .replace(/^\d+[\s._-]+/, '')
    .replace(/[+_-]+/g, ' ')
    .replace(/:\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function assignPhase(num, folderName) {
  const n = Number.isFinite(num) ? num : 999;
  const lower = folderName.toLowerCase();
  if (lower.includes('cheat sheet') || n <= 19) {
    return {
      id: 'phase-1',
      label: 'Phase 1 · Sound Map & Core Consonants',
      labelBn: 'ধাপ ১ · ধ্বনি মানচিত্র ও মূল ব্যঞ্জনধ্বনি (TH, V/W, P/T/K, R/L)',
    };
  }
  if (n <= 50) {
    return {
      id: 'phase-2',
      label: 'Phase 2 · R-Colored Sounds, T-Flap & Consonant Blends',
      labelBn: 'ধাপ ২ · R-সাউন্ড, T-Deletion, ED উচ্চারণ ও Consonant Blends',
    };
  }
  if (n <= 92) {
    return {
      id: 'phase-3',
      label: 'Phase 3 · American Vowels, Diphthongs & Silent/Tricky Spellings',
      labelBn: 'ধাপ ৩ · খাঁটি আমেরিকান Vowel, Schwa (/ə/), Silent Letters ও বানান সূত্র',
    };
  }
  return {
    id: 'phase-4',
    label: 'Phase 4 · Stress, Linking, Reductions & Interview Mastery',
    labelBn: 'ধাপ ৪ · Word Stress, Linking, Reductions, Intonation ও ইন্টারভিউ প্র্যাকটিস',
  };
}

function generateBanglaModuleTip(title, phaseId) {
  const t = title.toLowerCase();
  if (t.includes('cheat sheet')) {
    return 'সমস্ত ইংরেজি ধ্বনি ও IPA চিহ্নের এক পাতার পূর্ণাঙ্গ মাস্টার চার্ট — পুরো কোর্সের ভিত্তি।';
  }
  if (t.includes('th')) {
    return 'আমেরিকান ইংরেজিতে TH ধ্বনির জন্য জিহ্বার ডগা দুই দাঁতের মাঝখানে হালকা ছুঁয়ে বাতাস ছাড়ুন—বাংলা দ/ত বা ট/ড বলবেন না।';
  }
  if (t.includes('v+') || t.includes('v vs') || t.includes(' w ')) {
    return 'V বলার সময় ওপরের দাঁত নিচের ঠোঁটে ছোঁয়ান, আর W বলার সময় ঠোঁট গোল করে “ও” আকারে সামনে আনুন।';
  }
  if (t.includes('r vs l') || t.includes('r sounds') || t.includes('r vs w')) {
    return 'আমেরিকান R-এ জিহ্বা মুখের ছাদে লাগবে না—হালকা পেছনে গুটিয়ে রাখুন; L-এ জিহ্বার ডগা ওপরের মাড়িতে ছোঁবে।';
  }
  if (t.includes('t deletion') || t === 't' || t.includes('d vs t')) {
    return 'আমেরিকান স্পিচে দুই ভাওয়েলের মাঝে T-এর উচ্চারণ প্রায়ই নরম D/Flap-T (যেমন water → wader) হয়ে যায় বা n-এর পরে T বাদ পড়ে।';
  }
  if (t.includes('ed words')) {
    return 'শব্দের শেষে -ed তিনভাবে উচ্চারিত হয়: /t/ (worked), /d/ (played), অথবা /ɪd/ (wanted)—সব বাক্যে নিখুঁতভাবে আয়ত্ত করুন।';
  }
  if (t.includes('schwa')) {
    return 'ইংরেজির সবচেয়ে জরুরি সাউন্ড Schwa (/ə/)—যেকোনো আনস্ট্রেসড সিলেবলে জিহ্বা সম্পূর্ণ ঢিলে রেখে অতি হালকা “আ” ধ্বনি দিন।';
  }
  if (t.includes('linking')) {
    return 'আমেরিকানরা প্রতিটি শব্দ আলাদা না বলে এক শব্দের শেষ Consonant পরের শব্দের Vowel-এর সাথে জুড়ে (Link করে) মসৃণভাবে কথা বলে।';
  }
  if (t.includes('reduction') || t.includes('contraction') || t.includes('de-stressed')) {
    return 'দ্রুত ও স্বাভাবিক আমেরিকান কথায় ছোট শব্দগুলো (to, for, and, going to → gonna) সংকুচিত ও হালকা হয়—এখানে সেটির পূর্ণ প্র্যাকটিস পাবেন।';
  }
  if (t.includes('intonation') || t.includes('phrasing') || t.includes('stress')) {
    return 'শব্দ ও বাক্যে কোথায় জোর (Stress) দেবেন আর কোথায় কণ্ঠস্বর ওপরে-নিচে নামাবেন—তা আমেরিকান নেটিভ সুরে শিখুন।';
  }
  if (t.includes('interview') || t.includes('self assessment')) {
    return 'চাকরি ও ক্লায়েন্ট ইন্টারভিউতে ব্যবহৃত বহুল প্রচলিত বাক্য এবং আপনার উচ্চারণের চূড়ান্ত Self-Assessment মূল্যায়ন।';
  }
  if (phaseId === 'phase-2') {
    return 'R-সংযুক্ত Vowel ও দুই-তিনটি Consonant একসাথে সহজে উচ্চারণ করার বাস্তব অনুশীলন ও বাংলা গাইড।';
  }
  if (phaseId === 'phase-3') {
    return 'আমেরিকান Vowel-গুলোর সূক্ষ্ম দৈর্ঘ্য ও মুখের আকৃতি পার্থক্য (Minimal Pairs) হাতে-কলমে অনুশীলন করুন।';
  }
  return 'ধাপে ধাপে রুলস, শব্দ ও বাক্যের সাথে অডিও শুনে আমেরিকান অ্যাকসেন্ট নিখুঁত করার প্র্যাকটিস মডিউল।';
}

function parsePdfContent(rawText) {
  const cleaned = String(rawText || '')
    .replace(/\r/g, '')
    .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '')
    .replace(/\u00a0/g, ' ');

  const lines = cleaned
    .split('\n')
    .map(l => l.replace(/\s+/g, ' ').trim())
    .filter(l => l && !/^page\s+\d+$/i.test(l) && !/^\d+$/.test(l) && !/copyright|all rights reserved|pronunciationpro|annie rudden/i.test(l));

  const heading = lines[0] || '';
  const rules = [];
  const minimalPairs = [];
  const practiceWords = [];
  const practiceSentences = [];

  const seenWords = new Set();
  const seenSentences = new Set();
  const seenPairs = new Set();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.length < 2) continue;

    // Detect "word1 vs word2" or paired columns like "day they" or "1. word — word"
    const tabOrMulti = line.split(/\t|\s{2,}|\s+\/\s+|\s+-\s+|\s+vs\.?\s+/i).map(s => s.trim()).filter(Boolean);
    const wordTokens = line.split(/\s+/);

    // Check if looks like a complete sentence (has sentence punctuation or >= 5 words starting lowercase/caps sentence)
    const isSentence = /[.?!]$/.test(line) && wordTokens.length >= 4;
    const isRuleLine =
      line.length > 65 &&
      (/\b(sound|tongue|lips|teeth|voice|air|syllable|vowel|consonant|stress|pronounc|reduce|link|spelling|pattern|when|notice|remember|practice|rule)\b/i.test(line) || /:$/.test(line));

    if (isRuleLine) {
      if (rules.length < 10) rules.push(line);
      continue;
    }

    if (isSentence) {
      const cleanSent = line.replace(/^\d+[.)]\s*/, '').trim();
      if (cleanSent.length >= 10 && !seenSentences.has(cleanSent.toLowerCase()) && practiceSentences.length < 40) {
        seenSentences.add(cleanSent.toLowerCase());
        practiceSentences.push(cleanSent);
      }
      continue;
    }

    // Minimal pair heuristic: 2 short words separated cleanly (e.g. "den then", "day they", "1. bit beat")
    const strippedNum = line.replace(/^\d+[.)]\s*/, '').trim();
    const pairParts = strippedNum.split(/\s+/);
    if (
      pairParts.length === 2 &&
      /^[a-zA-Z'’-]{1,18}$/.test(pairParts[0]) &&
      /^[a-zA-Z'’-]{1,18}$/.test(pairParts[1]) &&
      pairParts[0].toLowerCase() !== pairParts[1].toLowerCase() &&
      !/^(the|a|an|in|on|at|to|for|of|is|are|was|were|and|or|but|see|for|part)$/i.test(pairParts[0])
    ) {
      const key = `${pairParts[0].toLowerCase()}|${pairParts[1].toLowerCase()}`;
      if (!seenPairs.has(key) && minimalPairs.length < 36) {
        seenPairs.add(key);
        minimalPairs.push({ left: pairParts[0], right: pairParts[1] });
      }
      for (const w of pairParts) {
        const lw = w.toLowerCase();
        if (!seenWords.has(lw) && practiceWords.length < 48) {
          seenWords.add(lw);
          practiceWords.push(w);
        }
      }
      continue;
    }

    // Multi-word word list on a single line (e.g. "father, mother, brother" or "bat cat hat" or single word)
    if (wordTokens.length <= 4 && !/[.:;]$/.test(line)) {
      const candidates = line.replace(/[,;•·]/g, ' ').split(/\s+/).map(s => s.replace(/^\d+[.)]$/, '').trim()).filter(Boolean);
      for (const w of candidates) {
        if (/^[a-zA-Z'’-]{2,24}$/.test(w) && !/^(voiced|voiceless|minimal|pairs|words|sentences|practice|part)$/i.test(w)) {
          const lw = w.toLowerCase();
          if (!seenWords.has(lw) && practiceWords.length < 48) {
            seenWords.add(lw);
            practiceWords.push(w);
          }
        }
      }
    } else if (wordTokens.length >= 4 && wordTokens.length <= 16 && !seenSentences.has(line.toLowerCase()) && practiceSentences.length < 40) {
      if (rules.length < 4 && line.length > 55) {
        rules.push(line);
      } else {
        seenSentences.add(line.toLowerCase());
        practiceSentences.push(line);
      }
    }
  }

  return {
    heading,
    rules,
    minimalPairs,
    practiceWords,
    practiceSentences,
    rawPreview: lines.slice(0, 28).join('\n').slice(0, 2400),
  };
}

function normMatchKey(filename) {
  return filename
    .toLowerCase()
    .replace(/\.(pdf|mp3|mp4)$/i, '')
    .replace(/\+?powerpoint\+?audio/gi, '')
    .replace(/\(\d+\)/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

async function main() {
  fs.mkdirSync(LESSONS_DIR, { recursive: true });

  const dirs = fs
    .readdirSync(SOURCE_ROOT, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name)
    .sort((a, b) => {
      const na = parseInt(a.match(/^\d+/)?.[0] || '999', 10);
      const nb = parseInt(b.match(/^\d+/)?.[0] || '999', 10);
      return na - nb || a.localeCompare(b) || (a.startsWith('001') ? -1 : 1);
    });

  // Put "001 English Sound Cheat Sheet" explicitly first
  dirs.sort((a, b) => {
    if (a.startsWith('001 ')) return -1;
    if (b.startsWith('001 ')) return 1;
    const na = parseInt(a.match(/^\d+/)?.[0] || '999', 10);
    const nb = parseInt(b.match(/^\d+/)?.[0] || '999', 10);
    return na - nb || a.localeCompare(b);
  });

  const indexList = [];
  const manifest = [];
  let totalPdfs = 0;
  let totalMp3s = 0;
  let totalMp4s = 0;
  let totalExtractedWords = 0;
  let totalExtractedSents = 0;

  for (let idx = 0; idx < dirs.length; idx++) {
    const dirName = dirs[idx];
    const dirPath = path.join(SOURCE_ROOT, dirName);
    const modCode = `m${String(idx).padStart(3, '0')}`;
    const numMatch = dirName.match(/^(\d+)/);
    const modNum = numMatch ? parseInt(numMatch[1], 10) : idx;
    const displayTitle = cleanDisplayTitle(dirName);
    const phase = assignPhase(idx === 0 ? 0 : modNum, dirName);
    const isFreeDemo = idx < 3; // First 3 modules free interactive preview

    const entries = fs.readdirSync(dirPath, { withFileTypes: true }).filter(e => e.isFile());
    const pdfs = entries.filter(e => /\.pdf$/i.test(e.name)).sort((a, b) => a.name.localeCompare(b.name));
    const mp3s = entries.filter(e => /\.mp3$/i.test(e.name)).sort((a, b) => a.name.localeCompare(b.name));
    const mp4s = entries.filter(e => /\.mp4$/i.test(e.name)).sort((a, b) => a.name.localeCompare(b.name));

    const usedMp3 = new Set();
    const mp3Items = mp3s.map((f, fIdx) => ({
      origName: f.name,
      norm: normMatchKey(f.name),
      r2Key: `american-pronunciation/${modCode}/${String(fIdx + 1).padStart(2, '0')}-${toSafeSlug(cleanDisplayTitle(f.name))}.mp3`,
      localPath: path.join(dirPath, f.name),
      sizeBytes: fs.statSync(path.join(dirPath, f.name)).size,
    }));

    const mp4Items = mp4s.map((f, fIdx) => {
      const r2Key = `american-pronunciation/${modCode}/video-${String(fIdx + 1).padStart(2, '0')}-${toSafeSlug(cleanDisplayTitle(f.name))}.mp4`;
      manifest.push({
        type: 'mp4',
        modCode,
        localPath: path.join(dirPath, f.name),
        r2Key,
        sizeBytes: fs.statSync(path.join(dirPath, f.name)).size,
      });
      return {
        id: `${modCode}-v${fIdx + 1}`,
        title: cleanDisplayTitle(f.name) || `${displayTitle} Mouth Video ${fIdx + 1}`,
        r2Key,
      };
    });

    const lessons = [];
    for (let pIdx = 0; pIdx < pdfs.length; pIdx++) {
      const f = pdfs[pIdx];
      const pdfLocalPath = path.join(dirPath, f.name);
      const pdfNorm = normMatchKey(f.name);
      const pdfR2Key = `american-pronunciation/${modCode}/pdf-${String(pIdx + 1).padStart(2, '0')}-${toSafeSlug(cleanDisplayTitle(f.name))}.pdf`;

      manifest.push({
        type: 'pdf',
        modCode,
        localPath: pdfLocalPath,
        r2Key: pdfR2Key,
        sizeBytes: fs.statSync(pdfLocalPath).size,
      });

      // Match MP3 cleanly by normalized stem or exact prefix number
      let matchedMp3 = mp3Items.find(m => !usedMp3.has(m.r2Key) && m.norm === pdfNorm);
      if (!matchedMp3) {
        matchedMp3 = mp3Items.find(m => !usedMp3.has(m.r2Key) && (m.norm.includes(pdfNorm.slice(0, 18)) || pdfNorm.includes(m.norm.slice(0, 18))));
      }
      if (!matchedMp3 && mp3Items[pIdx] && !usedMp3.has(mp3Items[pIdx].r2Key)) {
        matchedMp3 = mp3Items[pIdx];
      }
      if (matchedMp3) usedMp3.add(matchedMp3.r2Key);

      let parsed = { heading: '', rules: [], minimalPairs: [], practiceWords: [], practiceSentences: [], rawPreview: '' };
      try {
        const buf = fs.readFileSync(pdfLocalPath);
        const parser = new PDFParse({ data: buf });
        const textRes = await parser.getText();
        await parser.destroy();
        parsed = parsePdfContent(textRes.text);
      } catch (err) {
        console.warn(`PDF parse fallback for ${f.name}:`, err.message);
      }

      totalExtractedWords += parsed.practiceWords.length;
      totalExtractedSents += parsed.practiceSentences.length;

      lessons.push({
        id: `${modCode}-l${pIdx + 1}`,
        title: parsed.heading && parsed.heading.length < 75 ? parsed.heading : (cleanDisplayTitle(f.name) || `Lesson ${pIdx + 1}`),
        pdfR2Key,
        audioR2Key: matchedMp3 ? matchedMp3.r2Key : null,
        audioTitle: matchedMp3 ? cleanDisplayTitle(matchedMp3.origName) : null,
        rules: parsed.rules,
        minimalPairs: parsed.minimalPairs,
        practiceWords: parsed.practiceWords,
        practiceSentences: parsed.practiceSentences,
        rawPreview: parsed.rawPreview,
      });
    }

    // Add all MP3s to upload manifest + standalone audio tracks if any MP3 didn't match a PDF
    const extraAudio = [];
    for (const m of mp3Items) {
      manifest.push({
        type: 'mp3',
        modCode,
        localPath: m.localPath,
        r2Key: m.r2Key,
        sizeBytes: m.sizeBytes,
      });
      if (!usedMp3.has(m.r2Key)) {
        extraAudio.push({
          title: cleanDisplayTitle(m.origName),
          audioR2Key: m.r2Key,
        });
      }
    }

    totalPdfs += pdfs.length;
    totalMp3s += mp3s.length;
    totalMp4s += mp4s.length;

    const moduleDetail = {
      id: modCode,
      order: idx + 1,
      folderName: dirName,
      title: displayTitle,
      phaseId: phase.id,
      phaseLabel: phase.label,
      phaseLabelBn: phase.labelBn,
      banglaTip: generateBanglaModuleTip(displayTitle, phase.id),
      isFreeDemo,
      videos: mp4Items,
      lessons,
      extraAudio,
    };

    fs.writeFileSync(path.join(LESSONS_DIR, `${modCode}.json`), JSON.stringify(moduleDetail));

    indexList.push({
      id: modCode,
      order: idx + 1,
      title: displayTitle,
      phaseId: phase.id,
      phaseLabel: phase.label,
      phaseLabelBn: phase.labelBn,
      banglaTip: moduleDetail.banglaTip,
      isFreeDemo,
      lessonCount: lessons.length,
      audioCount: mp3s.length,
      videoCount: mp4s.length,
      wordCount: lessons.reduce((acc, l) => acc + l.practiceWords.length, 0),
      sentenceCount: lessons.reduce((acc, l) => acc + l.practiceSentences.length, 0),
      sampleWords: lessons.flatMap(l => l.practiceWords).slice(0, 5),
    });
  }

  const indexPayload = {
    courseTitle: 'American Pronunciation Practice Mastery',
    totalModules: indexList.length,
    totalPdfs,
    totalMp3s,
    totalMp4s,
    totalExtractedWords,
    totalExtractedSents,
    freeDemoCount: 3,
    modules: indexList,
  };

  fs.writeFileSync(path.join(OUT_ROOT, 'index.json'), JSON.stringify(indexPayload, null, 2));
  fs.writeFileSync(path.join(process.cwd(), 'scripts', 'american-pronunciation-manifest.json'), JSON.stringify({
    generatedAt: new Date().toISOString(),
    sourceRoot: SOURCE_ROOT,
    totalFiles: manifest.length,
    files: manifest,
  }, null, 2));

  // Measure JSON size under public/data/american-pronunciation
  let jsonBytes = 0;
  for (const f of fs.readdirSync(LESSONS_DIR)) {
    jsonBytes += fs.statSync(path.join(LESSONS_DIR, f)).size;
  }
  jsonBytes += fs.statSync(path.join(OUT_ROOT, 'index.json')).size;

  console.log(JSON.stringify({
    modules: indexList.length,
    totalPdfs,
    totalMp3s,
    totalMp4s,
    manifestFiles: manifest.length,
    totalExtractedWords,
    totalExtractedSents,
    webJsonMB: Number((jsonBytes / (1024 * 1024)).toFixed(2)),
  }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
