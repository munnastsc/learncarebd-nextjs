type Unit = {
  title: string;
  teach: string;
  example: string;
  prompt: string;
  choices: readonly string[];
  answer: 0 | 1 | 2;
  feedback: string;
};

// Original micro-lessons based on topics in LearnCare's How to Read English.
export const units: readonly Unit[] = [
  { title: 'ধ্বনি ভেঙে বানান', teach: 'পড়ার সময় ধ্বনি জোড়া দিই। বানান করার সময় উল্টো কাজ করি: শব্দটি ধীরে বলে প্রথম, মাঝের ও শেষের ধ্বনি আলাদা করি।', example: 'map → /m/ /æ/ /p/', prompt: 'tap-এর শেষ ধ্বনি কোনটি?', choices: ['/t/', '/æ/', '/p/'], answer: 2, feedback: 'tap-এর শেষে p দিয়ে /p/ শোনা যায়।' },
  { title: 'শেষের silent e', teach: 'কিছু শব্দে শেষের e নিজে শোনা যায় না, কিন্তু আগের vowel বদলায়। এটা সাধারণ pattern, সব শব্দের নিয়ম নয়: have-এর vowel /æ/।', example: 'hop → hope; cap → cape', prompt: 'কোন জোড়াটি এই pattern দেখায়?', choices: ['kit → kite', 'cat → cats', 'hat → hats'], answer: 0, feedback: 'kit-এ /ɪ/, kite-এ /aɪ/। শেষের e আলাদা ধ্বনি নয়।' },
  { title: 'Digraph ও blend', teach: 'ship-এ sh মিলে একটি ধ্বনি /ʃ/। stop-এ st পাশাপাশি থাকলেও /s/ ও /t/ দুটোই শোনা যায়।', example: 'ship → /ʃɪp/; stop → /stɒp/ (UK)', prompt: 'কোন শব্দের শুরুতে লেখা দুই অক্ষর একটি ধ্বনি বোঝায়?', choices: ['flag', 'chin', 'spin'], answer: 1, feedback: 'chin-এ ch মিলে /tʃ/।' },
  { title: 'এক বানান, একাধিক vowel sound', teach: 'একই দুই vowel পাশাপাশি থাকলেও সব শব্দে একই ধ্বনি হয় না। নতুন শব্দে অনুমান করে পড়ুন; তারপর Audio বা অভিধান দিয়ে মিলিয়ে নিন।', example: 'food /fuːd/; foot /fʊt/', prompt: 'foot-এর vowel-এর সঙ্গে কোনটি মেলে?', choices: ['moon', 'food', 'book'], answer: 2, feedback: 'foot ও book—দুটোতেই /ʊ/।' },
  { title: 'শব্দের syllable ও schwa', teach: 'বড় শব্দ শুনে উচ্চারণের অংশগুলো ধরুন। unstressed syllable-এ প্রায়ই হালকা /ə/ শোনা যায়, যদিও বানান আলাদা হতে পারে।', example: 'about /əˈbaʊt/', prompt: 'about-এ কোন syllable-এ মূল জোর?', choices: ['প্রথম', 'দ্বিতীয়', 'দুটিতেই সমান'], answer: 1, feedback: 'ˈ চিহ্নটি /baʊt/-এর আগে: দ্বিতীয় syllable-এ মূল জোর।' },
  { title: 'নীরব অক্ষর', teach: 'কিছু শব্দে বানানে অক্ষর আছে, কিন্তু উচ্চারণে তার আলাদা ধ্বনি নেই। পরিচিত উদাহরণ ধরে নতুন শব্দ শিখুন।', example: 'knee /niː/; lamb /læm/', prompt: 'write-এ শুরুতে কোন অক্ষরটি শোনা যায় না?', choices: ['w', 'r', 'i'], answer: 0, feedback: 'write-এর প্রথম ধ্বনি /ɹ/; w আলাদা করে বলা হয় না।' },
  { title: 'শব্দের শেষাংশ শুনুন', teach: 'শব্দের শেষে -tion প্রায়ই /ʃən/। তবে -sion-এর একাধিক উচ্চারণ হয়; যেমন mission ও vision তুলনা করুন।', example: 'mission /ˈmɪʃən/; vision /ˈvɪʒən/', prompt: 'vision-এর শেষাংশে কোন ধ্বনিটি আছে?', choices: ['/ʃ/', '/s/', '/ʒ/'], answer: 2, feedback: 'vision-এ /ʒ/, mission-এ /ʃ/।' },
  { title: 'UK ও US মডেল', teach: 'অনেক UK উচ্চারণে শব্দের শেষে লেখা r আলাদা শোনা যায় না; অনেক US উচ্চারণে শোনা যায়। দুই দেশেই একাধিক accent আছে।', example: 'car: non-rhotic /kɑː/; rhotic /kɑɹ/', prompt: 'মডেল দুটি কী দেখায়?', choices: ['একটির বানান ভুল', 'একই শব্দের বৈধ উচ্চারণ আলাদা হতে পারে', 'UK-এ সব r নীরব'], answer: 1, feedback: 'দুটি উচ্চারণই ব্যবহার হয়; লক্ষ্য দুটোই বুঝতে পারা।' },
  { title: 'বাক্য অর্থ ধরে ভাগ করুন', teach: 'প্রতিটি শব্দের পরে থামবেন না। একসঙ্গে যে শব্দগুলো একটি ভাব প্রকাশ করে সেগুলো এক ভাগে পড়ুন।', example: 'After the class / we went home.', prompt: 'কোনভাবে ভাগ করলে অর্থ স্পষ্ট থাকে?', choices: ['In the morning / I read a book.', 'In the / morning I read a book.', 'In the morning I read a / book.'], answer: 0, feedback: 'In the morning একটি সময়ের phrase; একসঙ্গে পড়ুন।' },
  { title: 'অক্ষর, IPA sound আর পুরো শব্দ', teach: 'oa হলো বানান; /əʊ/ হলো UK phoneme (অনেক US dictionary-তে /oʊ/); boat হলো পুরো শব্দ। তিনটি আলাদা করে শিখুন—একটির Audio অন্যটির বদলি নয়।', example: 'oa → /əʊ/ → boat /bəʊt/', prompt: 'এই তিনটির সঠিক মিল কোনটি?', choices: ['oa বানান · /əʊ/ UK phoneme · boat পুরো শব্দ', 'oa phoneme · /əʊ/ বানান · boat letter name', 'boat phoneme · /əʊ/ পুরো শব্দ'], answer: 0, feedback: 'বানান grapheme, IPA ধ্বনি, আর boat সম্পূর্ণ শব্দ।' },
  { title: 'অভিধানের IPA পড়ুন', teach: 'স্ল্যাশের মধ্যে dictionary pronunciation থাকে। ˈ হলো primary stress-এর চিহ্ন। আগে চিহ্ন দেখুন, তারপর উদাহরণটি শুনে বলুন।', example: 'teacher /ˈtiːtʃə/ (একটি UK মডেল)', prompt: 'ˈ চিহ্নটি কী বোঝায়?', choices: ['লম্বা vowel', 'পরের syllable-এ মূল জোর', 'বাক্যের শেষে বিরতি'], answer: 1, feedback: 'ˈ চিহ্নের পরের syllable-এ মূল জোর।' },
];

export function checkUnit(index: number, choice: number): boolean {
  return units[index]?.answer === choice;
}
