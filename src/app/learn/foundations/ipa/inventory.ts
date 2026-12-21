export type IpaSound = {
  ipa: string; kind: 'consonant' | 'vowel' | 'diphthong'; example: string; word: string;
  bangla: string; place: 'lips' | 'teeth' | 'alveolar' | 'postalveolar' | 'palate' | 'velar' | 'glottis' | 'front-vowel' | 'central-vowel' | 'back-vowel' | 'glide'; voiced?: boolean; caveat?: string;
};
const consonants: IpaSound[] = [
  { ipa: 'p', kind: 'consonant', example: 'pen', word: 'কলম', bangla: 'দুই ঠোঁট বন্ধ করুন, তারপর হাওয়া ছাড়ুন। গলায় কম্পন নেই।', place: 'lips' },
  { ipa: 'b', kind: 'consonant', example: 'bat', word: 'ব্যাট', bangla: 'দুই ঠোঁট বন্ধ করে ছাড়ুন; গলায় কম্পন হবে।', place: 'lips', voiced: true },
  { ipa: 't', kind: 'consonant', example: 'tea', word: 'চা', bangla: 'জিভের ডগা ওপরের দাঁতের পেছনের মাড়িতে ঠেকিয়ে ছাড়ুন।', place: 'alveolar' },
  { ipa: 'd', kind: 'consonant', example: 'day', word: 'দিন', bangla: 'জিভের ডগা ওপরের দাঁতের পেছনে; গলায় কম্পন হবে।', place: 'alveolar', voiced: true },
  { ipa: 'k', kind: 'consonant', example: 'key', word: 'চাবি', bangla: 'জিভের পেছনের অংশ নরম তালুর কাছে তুলে ছেড়ে দিন।', place: 'velar' },
  { ipa: 'ɡ', kind: 'consonant', example: 'go', word: 'যাওয়া', bangla: 'জিভের পেছনে বাধা দিয়ে ছাড়ুন; গলায় কম্পন হবে।', place: 'velar', voiced: true },
  { ipa: 'f', kind: 'consonant', example: 'fan', word: 'পাখা', bangla: 'ওপরের দাঁত নিচের ঠোঁটে ছুঁইয়ে বাতাস ছাড়ুন।', place: 'teeth' },
  { ipa: 'v', kind: 'consonant', example: 'van', word: 'ভ্যান', bangla: 'f-এর মতো ঠোঁট-দাঁত রাখুন; এবার গলায় কম্পন হবে।', place: 'teeth', voiced: true },
  { ipa: 'θ', kind: 'consonant', example: 'thin', word: 'পাতলা', bangla: 'জিভের ডগা দাঁতের কাছে; নরমভাবে বাতাস ছাড়ুন, গলায় কম্পন নয়।', place: 'teeth' },
  { ipa: 'ð', kind: 'consonant', example: 'this', word: 'এটি', bangla: 'θ-এর মতো জিভের অবস্থান; এবার গলায় কম্পন হবে।', place: 'teeth', voiced: true },
  { ipa: 's', kind: 'consonant', example: 'sip', word: 'চুমুক', bangla: 'জিভের ডগা মাড়ির কাছে; সরু পথে বাতাস ছাড়ুন।', place: 'alveolar' },
  { ipa: 'z', kind: 'consonant', example: 'zip', word: 'জিপ টানা', bangla: 's-এর মতো জিভের অবস্থান; গলায় কম্পন হবে।', place: 'alveolar', voiced: true },
  { ipa: 'ʃ', kind: 'consonant', example: 'ship', word: 'জাহাজ', bangla: 'জিভ সামান্য পেছনে; ঠোঁট হালকা Goal করে শ-এর মতো বাতাস ছাড়ুন।', place: 'postalveolar' },
  { ipa: 'ʒ', kind: 'consonant', example: 'vision', word: 'দৃষ্টিভঙ্গি', bangla: 'ʃ-এর মতো জিভের অবস্থান; গলায় কম্পন হবে।', place: 'postalveolar', voiced: true },
  { ipa: 'h', kind: 'consonant', example: 'hat', word: 'টুপি', bangla: 'গলা দিয়ে হালকা বাতাস বের হতে দিন; মুখ পরের vowel-এর জন্য তৈরি করুন।', place: 'glottis' },
  { ipa: 'tʃ', kind: 'consonant', example: 'chin', word: 'থুতনি', bangla: 'আগে /t/ আটকে তারপর /ʃ/ ছাড়ুন—একটি affricate।', place: 'postalveolar' },
  { ipa: 'dʒ', kind: 'consonant', example: 'jam', word: 'জ্যাম', bangla: 'আগে /d/ আটকে তারপর voiced /ʒ/ ছাড়ুন।', place: 'postalveolar', voiced: true },
  { ipa: 'm', kind: 'consonant', example: 'map', word: 'মানচিত্র', bangla: 'দুই ঠোঁট বন্ধ; কণ্ঠের ধ্বনি নাক দিয়ে বের হতে দিন।', place: 'lips', voiced: true },
  { ipa: 'n', kind: 'consonant', example: 'net', word: 'জাল', bangla: 'জিভের ডগা মাড়িতে; কণ্ঠের ধ্বনি নাক দিয়ে বের হতে দিন।', place: 'alveolar', voiced: true },
  { ipa: 'ŋ', kind: 'consonant', example: 'sing', word: 'গান গাওয়া', bangla: 'জিভের পেছন নরম তালুতে; নাক দিয়ে ধ্বনি দিন।', place: 'velar', voiced: true },
  { ipa: 'l', kind: 'consonant', example: 'leg', word: 'পা', bangla: 'জিভের ডগা মাড়িতে; বাতাস জিভের দুপাশ দিয়ে যায়।', place: 'alveolar', voiced: true },
  { ipa: 'ɹ', kind: 'consonant', example: 'red', word: 'লাল', bangla: 'জিভের ডগা বাঁকাবেন না; তালুর দিকে তুলুন, স্পর্শ নয়।', place: 'postalveolar', voiced: true },
  { ipa: 'j', kind: 'consonant', example: 'yes', word: 'হ্যাঁ', bangla: 'ই-ধ্বনির মতো জিভ তুলে শব্দের শুরুতে দ্রুত বলুন; ইংরেজি yes-এর y।', place: 'palate', voiced: true },
  { ipa: 'w', kind: 'consonant', example: 'wet', word: 'ভেজা', bangla: 'ঠোঁট Goal করে শুরু করে পরের vowel-এ দ্রুত খুলুন।', place: 'lips', voiced: true },
];

const vowels: IpaSound[] = [
  { ipa: 'iː', kind: 'vowel', example: 'see', word: 'দেখা', bangla: 'জিভ উঁচু ও সামনের দিকে; ঠোঁট হালকা ছড়ানো; দীর্ঘ স্বর।', place: 'front-vowel' },
  { ipa: 'ɪ', kind: 'vowel', example: 'sit', word: 'বসা', bangla: 'জিভ সামনের দিকে, iː-এর চেয়ে একটু নিচে ও শিথিল।', place: 'front-vowel' },
  { ipa: 'e', kind: 'vowel', example: 'bed', word: 'বিছানা', bangla: 'জিভ মাঝারি-সামনে; ঠোঁট স্বাভাবিক।', place: 'front-vowel' },
  { ipa: 'æ', kind: 'vowel', example: 'cat', word: 'বিড়াল', bangla: 'জিভ সামনের দিকে নিচু; মুখ bed-এর চেয়ে বেশি খুলুন।', place: 'front-vowel' },
  { ipa: 'ɑː', kind: 'vowel', example: 'car', word: 'গাড়ি', bangla: 'জিভ নিচু ও কিছুটা পেছনে; non-rhotic UK মডেল।', place: 'back-vowel', caveat: 'UK-তে car-এর উচ্চারণ অঞ্চলভেদে বদলায়; এটি একটি মডেল।' },
  { ipa: 'ɒ', kind: 'vowel', example: 'hot', word: 'গরম', bangla: 'জিভ নিচু-পেছনে, ঠোঁট সামান্য Goal; UK মডেল।', place: 'back-vowel' },
  { ipa: 'ɔː', kind: 'vowel', example: 'saw', word: 'করাত / দেখা (অতীত)', bangla: 'জিভ মধ্য-পেছনে ও ঠোঁট Goal; UK মডেল।', place: 'back-vowel', caveat: 'saw-এর vowel accent অনুযায়ী ভিন্ন হতে পারে।' },
  { ipa: 'ʊ', kind: 'vowel', example: 'book', word: 'বই', bangla: 'জিভ উঁচু-পেছনে, তবে uː-এর চেয়ে নিচে ও শিথিল।', place: 'back-vowel' },
  { ipa: 'uː', kind: 'vowel', example: 'food', word: 'খাবার', bangla: 'জিভ উঁচু-পেছনে; ঠোঁট Goal; দীর্ঘ স্বর।', place: 'back-vowel' },
  { ipa: 'ʌ', kind: 'vowel', example: 'cup', word: 'কাপ', bangla: 'জিভ মাঝামাঝি ও শিথিল; মুখ আরাম করে খুলুন।', place: 'central-vowel' },
  { ipa: 'ɜː', kind: 'vowel', example: 'bird', word: 'পাখি', bangla: 'জিভ মাঝামাঝি স্থির; non-rhotic UK-তে শেষে আলাদা r নয়।', place: 'central-vowel', caveat: 'rhotic accent-এ bird-এর শেষে /ɹ/ শোনা যায়।' },
  { ipa: 'ə', kind: 'vowel', example: 'about', word: 'সম্পর্কে', bangla: 'জিভ ও ঠোঁট আরাম করে রাখুন; দুর্বল syllable-এর ছোট schwa।', place: 'central-vowel' },
];
const diphthongs: IpaSound[] = [
  { ipa: 'eɪ', kind: 'diphthong', example: 'day', word: 'দিন', bangla: 'জিভ মাঝারি-সামনে থেকে আরও উঁচু-সামনে যায়।', place: 'glide' },
  { ipa: 'aɪ', kind: 'diphthong', example: 'my', word: 'আমার', bangla: 'মুখ খোলা অবস্থান থেকে জিভ উঁচু-সামনে যায়।', place: 'glide' },
  { ipa: 'ɔɪ', kind: 'diphthong', example: 'boy', word: 'ছেলে', bangla: 'Goal-মধ্য অবস্থান থেকে জিভ উঁচু-সামনে যায়।', place: 'glide' },
  { ipa: 'əʊ', kind: 'diphthong', example: 'go', word: 'যাওয়া', bangla: 'মাঝামাঝি থেকে ঠোঁট Goal করে পেছনে যান; UK মডেল।', place: 'glide' },
  { ipa: 'aʊ', kind: 'diphthong', example: 'now', word: 'এখন', bangla: 'মুখ খোলা অবস্থা থেকে জিভ ও ঠোঁট Goal অবস্থায় যান।', place: 'glide' },
  { ipa: 'ɪə', kind: 'diphthong', example: 'near', word: 'কাছে', bangla: 'জিভ উঁচু-সামনে থেকে আরামদায়ক মাঝামাঝিতে যায়।', place: 'glide', caveat: 'কিছু UK accent-এ vowel + r-ধ্বনিতে বলা হয়।' },
  { ipa: 'eə', kind: 'diphthong', example: 'hair', word: 'চুল', bangla: 'জিভ সামনের-মধ্য থেকে আরামদায়ক মাঝামাঝিতে যায়।', place: 'glide', caveat: 'hair-এর vowel accent অনুযায়ী বদলায়; এটি একটি UK মডেল।' },
  { ipa: 'ʊə', kind: 'diphthong', example: 'tour', word: 'ভ্রমণ', bangla: 'জিভ পেছনের-উঁচু থেকে মাঝামাঝিতে যায়।', place: 'glide', caveat: 'tour-এ এই diphthong সব UK speaker ব্যবহার করেন না।' },
];
export const ipaSounds: readonly IpaSound[] = [...consonants, ...vowels, ...diphthongs];
export const placeLabels: Record<IpaSound['place'], string> = {
  lips: 'ঠোঁট', teeth: 'দাঁত/ঠোঁট', alveolar: 'দাঁতের পেছনের মাড়ি', postalveolar: 'মাড়ির একটু পেছনে', palate: 'শক্ত তালু', velar: 'নরম তালু', glottis: 'গলার স্বরযন্ত্র',
  'front-vowel': 'জিভ সামনের দিকে', 'central-vowel': 'জিভ মাঝামাঝি', 'back-vowel': 'জিভ পেছনের দিকে', glide: 'এক অবস্থান থেকে অন্য অবস্থানে',
};
export function checkIpaAnswer(index: number, choice: number): boolean {
  const sound = ipaSounds[index];
  return Boolean(sound && choice >= 0 && choice < 2 && (choice === 0) === (sound.kind === 'consonant'));
}

