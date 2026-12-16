export const steps = [
  { title: 'অক্ষর আর ধ্বনি', description: 'c, a ও t হলো অক্ষর। cat শব্দে এগুলো মিলে /k/, /æ/ ও /t/ ধ্বনি শোনা যায়। অক্ষরের নাম নয়, ধ্বনিগুলো জুড়ে পড়ুন।', example: '/k/ + /æ/ + /t/ → cat', audio: 'cat' },
  { title: 'শব্দ ভেঙে পড়ুন', description: 'প্রথমে m, a ও p আলাদা করে দেখুন। তারপর বিরতি ছোট করে ধ্বনিগুলো জুড়ে map পড়ুন। এবার একইভাবে mat পড়ুন।', example: 'm · a · p → map   |   m · a · t → mat', audio: 'map, mat' },
  { title: 'বাক্যে প্রয়োগ', description: 'নিচের বাক্যটি আগে নিজে পড়ুন। এরপর মডেলটি শুনে আবার পড়ুন। sat এখানে বসে থাকার অতীত বোঝায়।', example: 'The cat sat on the mat.', audio: 'The cat sat on the mat.' },
] as const;

export const questions = [
  { prompt: '/m/ + /æ/ + /t/ জুড়ে কোন শব্দ হবে?', options: ['map', 'mat', 'met'], correct: 1, explanation: 'শেষের /t/ দিয়ে mat হয়। map-এর শেষ ধ্বনি /p/।' },
  { prompt: 'নতুন শব্দ: /t/ + /æ/ + /p/। কোনটি ঠিক?', options: ['top', 'tip', 'tap'], correct: 2, explanation: 'tap শব্দে মাঝের a এখানে /æ/।' },
  { prompt: 'টাইপ করুন: /s/ + /æ/ + /t/', accepted: 'sat', explanation: 's, a ও t জুড়ে sat হয়।' },
] as const;

export function checkAnswer(index: number, answer: string): boolean {
  const question = questions[index];
  if (!question) return false;
  const cleaned = answer.trim().toLowerCase();
  return 'accepted' in question ? cleaned === question.accepted : cleaned === String(question.correct);
}

export function hasPassed(results: readonly boolean[]): boolean {
  return results.length === questions.length && questions.every((_, index) => results[index] === true);
}
