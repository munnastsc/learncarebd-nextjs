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
  if (t.includes('t deletion') || t === 't' || t.includes('d vs t') || t.includes('flap')) {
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

function generateBanglaLessonGoal(moduleTitle, lessonTitle, stats) {
  const lt = (lessonTitle || '').toLowerCase();
  const mt = (moduleTitle || '').toLowerCase();

  let scopeBn = 'নির্বাচিত শব্দ ও বাক্যের আমেরিকান উচ্চারণ';
  if (lt.includes('minimal pair') || stats.pairs > 0) {
    scopeBn = `প্রায় একরকম শুনতে পাওয়া ${stats.pairs || 'কয়েক'} জোড়া শব্দের (Minimal Pairs) সূক্ষ্ম ধ্বনি পার্থক্য`;
  } else if (lt.includes('initial')) {
    scopeBn = 'শব্দের একদম শুরুতে (Initial Position) এই ধ্বনির সঠিক আমেরিকান উচ্চারণ';
  } else if (lt.includes('middle') || lt.includes('medial')) {
    scopeBn = 'শব্দের মাঝখানে (Middle Position) জিহ্বা ও ঠোঁটের নিয়ন্ত্রণ রেখে উচ্চারণ';
  } else if (lt.includes('end') || lt.includes('final')) {
    scopeBn = 'শব্দের একদম শেষে (Final Position) অক্ষরটি না গিলে পরিষ্কারভাবে শেষ করা';
  } else if (lt.includes('phrase')) {
    scopeBn = '২–৩ শব্দের ছোট ফ্রেজ একসাথে জড়তা ছাড়া আমেরিকান ফ্লো-তে বলা';
  } else if (lt.includes('sentence')) {
    scopeBn = 'পূর্ণ বাক্যের ভেতর এই ধ্বনিটি ব্যবহার করে স্বাভাবিক গতি ও সুরে কথা বলা';
  } else if (mt.includes('cheat sheet')) {
    scopeBn = 'সমস্ত ইংরেজি ধ্বনির IPA চিহ্ন ও উচ্চারণের স্থান একসাথে চিনে নেওয়া';
  }

  let howToBn = 'আগে অডিও শুনে ট্রেইনারের দেওয়া ২ সেকেন্ড বিরতিতে একইভাবে জোরে বলুন।';
  if (mt.includes('th')) {
    howToBn = 'TH উচ্চারণে জিহ্বার ডগা দুই দাঁতের মাঝে আলতো করে রেখে বাতাস ছাড়ুন (Voiced-এ গলায় কম্পন থাকবে, Voiceless-এ শুধু বাতাস)।';
  } else if (mt.includes('v') && mt.includes('w')) {
    howToBn = 'V-তে ওপরের দাঁত নিচের ঠোঁট ছোঁবে; W-তে ঠোঁট গোল হবে (দাঁত লাগবে না)।';
  } else if (mt.includes('t') && (mt.includes('flap') || mt.includes('deletion') || mt.includes('d vs t'))) {
    howToBn = 'আমেরিকান ইংরেজিতে দুই ভাওয়েলের মাঝের T নরম /d/-এর মতো শোনায় এবং N-এর পর T প্রায়ই সাইলেন্ট থাকে।';
  } else if (mt.includes('schwa')) {
    howToBn = 'যে সিলেবলে চাপ (Stress) নেই, সেখানে জিহ্বা ও চোয়াল শিথিল করে খুব ছোট ও হালকা “আ” (/ə/) ধ্বনি দিন।';
  }

  return `এই লেসনে আপনি শিখবেন: ${scopeBn}। ${howToBn}`;
}

function translateRuleToBangla(ruleText, moduleTitle) {
  const r = (ruleText || '').trim();
  const rl = r.toLowerCase();
  const parts = [];

  if (rl.includes('minimal pair')) {
    parts.push('Minimal Pair মানে এমন দুটি শব্দ যাদের মাত্র একটি ধ্বনি আলাদা—আর তাতেই পুরো শব্দের অর্থ বদলে যায়।');
  }
  if (rl.includes('substitut') || rl.includes('replaced with')) {
    parts.push('আমরা বাংলা ভাষার প্রভাবে মূল ধ্বনির বদলে অন্য সহজ ধ্বনি (যেমন TH-এর বদলে D বা T) বলে ফেলি—এখানে সেটি সংশোধন করা হবে।');
  }
  if (rl.includes('tongue tip between') || rl.includes('between your teeth') || rl.includes('tongue between')) {
    parts.push('জিহ্বার ডগা ওপরের ও নিচের সামনের দাঁতের মাঝখানে হালকা ছুঁয়ে বাতাস বের হতে দিন।');
  }
  if (rl.includes('voiceless')) {
    parts.push('Voiceless ধ্বনিতে গলার ভোকাল কর্ড কাঁপবে না—শুধু মুখ দিয়ে বাতাস বের হবে।');
  }
  if (rl.includes('voiced') || rl.includes('vibrat')) {
    parts.push('Voiced ধ্বনিতে গলায় হাত দিলে স্পষ্ট কম্পন (Vibration) অনুভব করবেন।');
  }
  if (rl.includes('memorize') || rl.includes('all other')) {
    parts.push('এই তালিকার শব্দগুলো মনে রাখুন—কারণ প্রাত্যহিক কথাবার্তায় এগুলোই সবচেয়ে বেশি ব্যবহৃত হয়।');
  }
  if (rl.includes('puff of air') || rl.includes('aspiration') || rl.includes('air')) {
    parts.push('শব্দের শুরুতে P, T, K বলার সময় মুখ থেকে হালকা বাতাসের ধাক্কা (Puff of air) ছাড়ুন।');
  }
  if (rl.includes('lip') || rl.includes('teeth')) {
    parts.push('ঠোঁট ও দাঁতের সঠিক অবস্থান লক্ষ্য করে আয়নায় দেখে বা ভিডিও অনুসরণ করে প্র্যাকটিস করুন।');
  }
  if (rl.includes('stress') || rl.includes('syllable')) {
    parts.push('গুরুত্বপূর্ণ শব্দাংশে (Stressed Syllable) কণ্ঠস্বর একটু উঁচু, স্পষ্ট ও দীর্ঘ করুন।');
  }
  if (rl.includes('link') || rl.includes('connect')) {
    parts.push('শব্দগুলো আলাদা আলাদা না থামিয়ে এক শব্দের শেষ ধ্বনির সাথে পরের শব্দের শুরু জুড়ে বলুন।');
  }
  if (rl.includes('reduce') || rl.includes('schwa') || rl.includes('unstressed')) {
    parts.push('আনস্ট্রেসড অংশগুলো দ্রুত ও হালকা করে বলুন যাতে মূল শব্দের ছন্দ ঠিক থাকে।');
  }

  if (parts.length === 0) {
    return `${moduleTitle} নিয়ম: অডিওতে ট্রেইনার যেভাবে প্রতিটি ধ্বনি দীর্ঘ ও স্পষ্ট করে উচ্চারণ করছেন, ঠিক সেভাবেই জিহ্বা ও ঠোঁট রেখে সাথে সাথে অনুশীলন করুন।`;
  }
  return parts.join(' ');
}

function isRuleProseLine(line) {
  const words = line.split(/\s+/);
  if (/^\/[^/]+\/\s*(vs\.?|or)\s*\/[^/]+\/$/i.test(line)) return true;
  if (words.length >= 4 && /:$/.test(line)) return true;
  if (/^(silent\s+t\s+words|french\s+words|other\s+words|exception\s+words|notice\s+that|words\s+(ending|starting|beginning|with)\b)/i.test(line)) {
    return true;
  }
  if (words.length >= 6 && /\b(below is a|memorize|all other|refers to|substituted with|replaced with|as you say|put your tongue|feel vibration|minimal pair|vocal cords|notice how|remember to|see the list|in the list|at the beginning of words|in the middle of words|at the end of words|will be voiceless|will be voiced|is often|are often|pronounce it|pronounced as|spelled with|tongue tip|upper teeth|lower lip|releasing air|focus on|here is the list|be aware of|no rules to explain)\b/i.test(line)) {
    return true;
  }
  return false;
}

function parsePdfContent(rawText, fileName = '', moduleTitle = '') {
  const cleaned = String(rawText || '')
    .replace(/\r/g, '')
    .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '')
    .replace(/\u00a0/g, ' ');

  const rawLines = cleaned
    .split('\n')
    .map(l => l.replace(/\s+/g, ' ').trim())
    .filter(l => l && !/^page\s+\d+$/i.test(l) && !/^\d+$/.test(l) && !/copyright|all rights reserved|pronunciationpro|annie rudden/i.test(l));

  // Merge wrapped prose lines when a rule or long sentence clearly continues onto the next line
  const lines = [];
  for (let i = 0; i < rawLines.length; i++) {
    let cur = rawLines[i];
    if (i === 0) {
      lines.push(cur);
      continue;
    }
    const prev = lines[lines.length - 1];
    const prevWords = prev.split(/\s+/).length;
    const curStartsLower = /^[a-z“"'(]/.test(cur);
    const prevLooksIncompleteSentence =
      lines.length > 1 &&
      prevWords >= 5 &&
      !/[.?!:]$/.test(prev) &&
      (curStartsLower || cur.split(/\s+/).length <= 5) &&
      (isRuleProseLine(prev) || /[,;]$/.test(prev) || /\b(and|or|to|with|the|a|of|for|because|that|which)$/i.test(prev));

    if (prevLooksIncompleteSentence) {
      lines[lines.length - 1] = `${prev} ${cur}`.replace(/\s+/g, ' ').trim();
    } else {
      lines.push(cur);
    }
  }

  const heading = lines[0] || '';
  const combinedHint = `${heading} ${fileName} ${moduleTitle}`.toLowerCase();
  const isPhraseLesson = /\bphrases?\b/.test(combinedHint);
  const isSentenceLesson = /\bsentences?\b/.test(combinedHint);
  const isPairLesson = /\bminimal\s*pairs?\b|\bvs\.?\b/.test(`${heading} ${fileName}`.toLowerCase());

  const rules = [];
  const minimalPairs = [];
  const practiceWords = [];
  const practiceSentences = [];

  const seenWords = new Set();
  const seenSentences = new Set();
  const seenPairs = new Set();

  for (let i = 1; i < lines.length; i++) {
    let line = lines[i];
    if (line.length < 2) continue;

    // Skip section labels
    if (/^(part\s*(one|two|three|four|five)|practice\s*(words|phrases|sentences)|minimal\s*pairs?):?$/i.test(line)) {
      continue;
    }

    // Remove inline phonetic respellings like Thomas “tah mus” or Asthma (The “th” here...) while keeping the target word
    const phoneticStrip = line
      .replace(/\s*[“"][^”"]+[”"]\s*/g, ' ')
      .replace(/\s*\([^)]*(?:silent|pronounced|sound|as a \/)[^)]*\)\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    const strippedNum = (phoneticStrip || line).replace(/^\d+[.)]\s*/, '').trim();
    const wordTokens = strippedNum.split(/\s+/).filter(Boolean);

    // 1. Rules prose detection FIRST (never leak PDF instructions into practiceSentences!)
    if (isRuleProseLine(line) || (line.length > 70 && !/[?]$/.test(line) && /\b(vowel|consonant|syllable|sound|pronunci|tongue|teeth|lips|stress|reduction|linking)\b/i.test(line))) {
      if (rules.length < 14) rules.push(line);
      continue;
    }

    // 2. Sentences: either explicitly ends in .?! (>= 3 words) OR inside a Sentences lesson (>= 3 words)
    const endsPunct = /[.?!]$/.test(strippedNum);
    if ((endsPunct && wordTokens.length >= 3) || (isSentenceLesson && wordTokens.length >= 3)) {
      if (strippedNum.length >= 7 && !seenSentences.has(strippedNum.toLowerCase()) && practiceSentences.length < 45) {
        seenSentences.add(strippedNum.toLowerCase());
        practiceSentences.push(strippedNum);
      }
      continue;
    }

    // 3. Minimal pairs ONLY when the lesson actually compares pairs! (Never turn "bus stop" or "often soften" into fake minimal pairs)
    const slashOrVsParts = strippedNum.split(/\s+\/\s+|\s+vs\.?\s+/i).map(s => s.trim()).filter(Boolean);
    const pairCandidates = slashOrVsParts.length === 2 ? slashOrVsParts : (wordTokens.length === 2 ? wordTokens : []);
    if (
      isPairLesson &&
      !isPhraseLesson &&
      !isSentenceLesson &&
      pairCandidates.length === 2 &&
      /^[a-zA-Z'’-]{1,20}$/.test(pairCandidates[0]) &&
      /^[a-zA-Z'’-]{1,20}$/.test(pairCandidates[1]) &&
      pairCandidates[0].toLowerCase() !== pairCandidates[1].toLowerCase()
    ) {
      const key = `${pairCandidates[0].toLowerCase()}|${pairCandidates[1].toLowerCase()}`;
      if (!seenPairs.has(key) && minimalPairs.length < 45) {
        seenPairs.add(key);
        minimalPairs.push({ left: pairCandidates[0], right: pairCandidates[1] });
      }
      for (const w of pairCandidates) {
        const lw = w.toLowerCase();
        if (!seenWords.has(lw) && practiceWords.length < 72) {
          seenWords.add(lw);
          practiceWords.push(w);
        }
      }
      continue;
    }

    // 4. Phrases (keep intact instead of splitting into disconnected words!)
    if (isPhraseLesson || (wordTokens.length >= 2 && wordTokens.length <= 6 && !/[.:;]$/.test(strippedNum) && /^(bus stop|flip flop|doorstop|ice cream|cell phone|high school|living room)/i.test(strippedNum))) {
      const phraseClean = strippedNum.replace(/([a-zA-Z]+)\/[a-zA-Z]+/g, '$1').trim();
      const lp = phraseClean.toLowerCase();
      if (phraseClean.length >= 2 && !seenWords.has(lp) && practiceWords.length < 72) {
        seenWords.add(lp);
        practiceWords.push(phraseClean);
      }
      continue;
    }

    // 5. Multi-word lines inside non-pair Word lessons (like "often soften" or "bus stop")
    if (wordTokens.length === 2 && /^[a-zA-Z'’-]{2,20}$/.test(wordTokens[0]) && /^[a-zA-Z'’-]{2,20}$/.test(wordTokens[1])) {
      // Treat spaced columns ("often soften") as two individual words unless phrase lesson
      for (const w of wordTokens) {
        const lw = w.toLowerCase();
        if (!seenWords.has(lw) && practiceWords.length < 72) {
          seenWords.add(lw);
          practiceWords.push(w);
        }
      }
      continue;
    }

    // 6. Single words or comma/tab separated list
    const candidates = strippedNum
      .replace(/[,;•·]/g, ' ')
      .split(/\s+/)
      .map(s => s.replace(/([a-zA-Z]+)\/[a-zA-Z]+/g, '$1').replace(/^\d+[.)]$/, '').trim())
      .filter(Boolean);

    for (const w of candidates) {
      if (/^[a-zA-Z'’-]{1,28}$/.test(w) && !/^(voiced|voiceless|minimal|pairs|words|sentences|phrases|practice|part)$/i.test(w)) {
        const lw = w.toLowerCase();
        if (!seenWords.has(lw) && practiceWords.length < 72) {
          seenWords.add(lw);
          practiceWords.push(w);
        }
      }
    }
  }

  return {
    heading,
    rules,
    minimalPairs,
    practiceWords,
    practiceSentences,
    rawPreview: lines.slice(0, 32).join('\n').slice(0, 2600),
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
    const isFreeDemo = idx < 3;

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
        parsed = parsePdfContent(textRes.text, f.name, displayTitle);
      } catch (err) {
        console.warn(`PDF parse fallback for ${f.name}:`, err.message);
      }

      const lessonTitle = parsed.heading && parsed.heading.length < 75 ? parsed.heading : (cleanDisplayTitle(f.name) || `Lesson ${pIdx + 1}`);
      const lessonGoalBn = generateBanglaLessonGoal(displayTitle, lessonTitle, {
        pairs: parsed.minimalPairs.length,
        words: parsed.practiceWords.length,
        sentences: parsed.practiceSentences.length,
      });
      const rulesBn = parsed.rules.map(r => translateRuleToBangla(r, displayTitle));

      totalExtractedWords += parsed.practiceWords.length;
      totalExtractedSents += parsed.practiceSentences.length;

      lessons.push({
        id: `${modCode}-l${pIdx + 1}`,
        title: lessonTitle,
        pdfR2Key,
        audioR2Key: matchedMp3 ? matchedMp3.r2Key : null,
        audioTitle: matchedMp3 ? cleanDisplayTitle(matchedMp3.origName) : null,
        lessonGoalBn,
        rules: parsed.rules,
        rulesBn,
        minimalPairs: parsed.minimalPairs,
        practiceWords: parsed.practiceWords,
        practiceSentences: parsed.practiceSentences,
        rawPreview: parsed.rawPreview,
      });
    }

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
