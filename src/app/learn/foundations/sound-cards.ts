export type SoundCard = {
  spelling: string;
  ipa: string;
  example: string;
  meaning: string;
  contrast: string;
};

type Entry = [string, string, string, string, string];
const card = ([spelling, ipa, example, meaning, contrast]: Entry): SoundCard =>
  ({ spelling, ipa, example, meaning, contrast });

// One common sound per letter to start. These are examples, not universal spelling rules.
export const alphabet = ([
  ['a', 'æ', 'ant', 'পিঁপড়া', 'egg'], ['b', 'b', 'bat', 'ব্যাট', 'pat'],
  ['c', 'k', 'cap', 'টুপি', 'map'], ['d', 'd', 'dog', 'কুকুর', 'log'],
  ['e', 'ɛ', 'egg', 'ডিম', 'ant'], ['f', 'f', 'fan', 'পাখা', 'van'],
  ['g', 'ɡ', 'goat', 'ছাগল', 'coat'], ['h', 'h', 'hat', 'টুপি', 'mat'],
  ['i', 'ɪ', 'ink', 'কালি', 'ankle'], ['j', 'dʒ', 'jam', 'জ্যাম', 'ham'],
  ['k', 'k', 'kit', 'সরঞ্জামের সেট', 'sit'], ['l', 'l', 'lip', 'ঠোঁট', 'tip'],
  ['m', 'm', 'map', 'মানচিত্র', 'cap'], ['n', 'n', 'net', 'জাল', 'pet'],
  ['o', 'ɒ', 'pot', 'পাত্র', 'pet'], ['p', 'p', 'pen', 'কলম', 'ten'],
  ['q', 'kw', 'queen', 'রানি', 'keen'], ['r', 'ɹ', 'red', 'লাল', 'bed'],
  ['s', 's', 'sun', 'সূর্য', 'fun'], ['t', 't', 'tap', 'কল', 'cap'],
  ['u', 'ʌ', 'cup', 'কাপ', 'cap'], ['v', 'v', 'van', 'ভ্যান', 'fan'],
  ['w', 'w', 'wet', 'ভেজা', 'vet'], ['x', 'ks', 'box', 'বাক্স', 'bog'],
  ['y', 'j', 'yes', 'হ্যাঁ', 'less'], ['z', 'z', 'zip', 'জিপ টানা', 'sip'],
] satisfies Entry[]).map(card);

export const patterns = ([
  ['sh', 'ʃ', 'ship', 'জাহাজ', 'sip'], ['ch', 'tʃ', 'chin', 'থুতনি', 'shin'],
  ['th', 'θ', 'thin', 'পাতলা', 'tin'], ['th', 'ð', 'then', 'তারপর', 'ten'],
  ['ng', 'ŋ', 'sing', 'গান গাওয়া', 'sin'], ['ck', 'k', 'back', 'পেছন', 'bag'],
  ['a_e', 'eɪ', 'cape', 'চাদর', 'cap'], ['i_e', 'aɪ', 'kite', 'ঘুড়ি', 'kit'],
  ['o_e', 'əʊ', 'hope', 'আশা', 'hop'], ['u_e', 'juː', 'cube', 'ঘনক', 'cub'],
  ['ai', 'eɪ', 'rain', 'বৃষ্টি', 'ran'], ['ee', 'iː', 'feet', 'পা (বহুবচন)', 'fit'],
  ['oa', 'əʊ', 'boat', 'নৌকা', 'bat'], ['oo', 'uː', 'pool', 'জলাধার', 'pull'],
  ['oo', 'ʊ', 'book', 'বই', 'back'], ['oi', 'ɔɪ', 'coin', 'মুদ্রা', 'cone'],
  ['ou', 'aʊ', 'out', 'বাইরে', 'oat'], ['ar', 'ɑː', 'car', 'গাড়ি', 'care'],
  ['or', 'ɔː', 'fork', 'কাঁটাচামচ', 'folk'], ['er', 'ɜː', 'her', 'তাকে / তার', 'hare'],
] satisfies Entry[]).map(card);

export function cardKey(item: SoundCard): string {
  return `${item.spelling}:${item.example}`;
}

export function spellingHint(item: SoundCard): string {
  if (item.spelling === 'q') return 'queen-এ q-এর পরে u আসে। qu একসঙ্গে /kw/।';
  if (item.spelling === 'x') return 'box-এর শেষে x দিয়ে /k/ ও /s/—দুটি ধ্বনি শোনা যায়।';
  if (item.spelling.includes('_')) return 'মাঝে ব্যঞ্জন থাকে। শেষের e এখানে শোনা যায় না।';
  if (item.spelling === 'th') return item.ipa === 'θ'
    ? 'জিভের ডগা দাঁতের কাছে রেখে বাতাস ছাড়ুন; গলায় কম্পন নেই।'
    : 'জিভের ডগা একই জায়গায় রাখুন; এবার গলায় কম্পন হবে।';
  return `এই শব্দে ${item.spelling} বানানটি /${item.ipa}/ ধ্বনি বোঝায়। অন্য শব্দে একই বানানের ধ্বনি বদলাতে পারে।`;
}
