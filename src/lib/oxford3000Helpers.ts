export type PosCategory =
    | 'verb'
    | 'noun'
    | 'adjective'
    | 'adverb'
    | 'phrasal_verb'
    | 'preposition'
    | 'conjunction'
    | 'pronoun'
    | 'other';

export type TopicKey =
    | 'home_daily'
    | 'food_dining'
    | 'education_study'
    | 'work_business'
    | 'health_body'
    | 'travel_transport'
    | 'tech_media'
    | 'nature_weather'
    | 'emotion_character'
    | 'society_law'
    | 'shopping_clothing'
    | 'sports_leisure'
    | 'time_numbers'
    | 'communication_action';

export const TOPIC_LIST: Array<{
    id: TopicKey;
    icon: string;
    labelBn: string;
    labelEn: string;
    badgeBg: string;
}> = [
    { id: 'home_daily', icon: '🏠', labelBn: 'দৈনন্দিন ও পরিবার', labelEn: 'Home & Daily Life', badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    { id: 'education_study', icon: '🎓', labelBn: 'শিক্ষা ও পড়াশোনা', labelEn: 'Education & Study', badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
    { id: 'work_business', icon: '💼', labelBn: 'কর্মক্ষেত্র ও ব্যবসা', labelEn: 'Work & Business', badgeBg: 'bg-sky-50 text-sky-800 border-sky-200' },
    { id: 'food_dining', icon: '🍽️', labelBn: 'খাবার ও রান্না', labelEn: 'Food & Dining', badgeBg: 'bg-amber-50 text-amber-800 border-amber-200' },
    { id: 'health_body', icon: '🏥', labelBn: 'স্বাস্থ্য ও শরীর', labelEn: 'Health & Body', badgeBg: 'bg-rose-50 text-rose-800 border-rose-200' },
    { id: 'travel_transport', icon: '✈️', labelBn: 'ভ্রমণ ও যাতায়াত', labelEn: 'Travel & Transport', badgeBg: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
    { id: 'communication_action', icon: '💬', labelBn: 'কথাবার্তা ও কাজ', labelEn: 'Communication & Action', badgeBg: 'bg-violet-50 text-violet-800 border-violet-200' },
    { id: 'emotion_character', icon: '💡', labelBn: 'অনুভূতি ও ব্যক্তিত্ব', labelEn: 'Emotions & Character', badgeBg: 'bg-pink-50 text-pink-800 border-pink-200' },
    { id: 'nature_weather', icon: '🌿', labelBn: 'প্রকৃতি ও আবহাওয়া', labelEn: 'Nature & Weather', badgeBg: 'bg-lime-50 text-lime-800 border-lime-200' },
    { id: 'tech_media', icon: '💻', labelBn: 'প্রযুক্তি ও মিডিয়া', labelEn: 'Tech & Media', badgeBg: 'bg-blue-50 text-blue-800 border-blue-200' },
    { id: 'society_law', icon: '⚖️', labelBn: 'সমাজ, আইন ও রাষ্ট্র', labelEn: 'Society & Law', badgeBg: 'bg-slate-100 text-slate-800 border-slate-300' },
    { id: 'shopping_clothing', icon: '🛍️', labelBn: 'কেনাকাটা ও পোশাক', labelEn: 'Shopping & Clothing', badgeBg: 'bg-orange-50 text-orange-800 border-orange-200' },
    { id: 'sports_leisure', icon: '⚽', labelBn: 'খেলাধুলা ও বিনোদন', labelEn: 'Sports & Leisure', badgeBg: 'bg-teal-50 text-teal-800 border-teal-200' },
    { id: 'time_numbers', icon: '⏱️', labelBn: 'সময় ও সংখ্যা', labelEn: 'Time & Numbers', badgeBg: 'bg-purple-50 text-purple-800 border-purple-200' },
];

const TOPIC_PATTERNS: Record<TopicKey, RegExp> = {
    home_daily: /\b(home|house|room|bed|sleep|wake|kitchen|door|window|chair|table|floor|wall|roof|clean|wash|family|mother|father|parent|child|baby|brother|sister|morning|evening|night|daily|garden|bath|key|cup|glass|lamp)\b|ঘর|বাড়ি|পরিবার|মা|বাবা|ঘুম|দরজা|জানালা|পরিষ্কার/,
    food_dining: /\b(food|eat|drink|cook|meal|breakfast|lunch|dinner|fruit|apple|meat|fish|rice|bread|cake|milk|tea|coffee|water|sugar|salt|taste|sweet|hungry|thirsty|restaurant|dish|plate|spoon|cup|bake|boil|fry)\b|খাবার|খাওয়া|রান্না|পান|চা|দুধ|মাছ|মাংস|ভাত|রুটি|ফল|মিষ্টি|ক্ষুধা/,
    education_study: /\b(school|college|university|student|teacher|study|learn|teach|book|read|write|exam|test|class|lesson|subject|degree|education|library|pen|paper|page|homework|science|history|math|language|word|dictionary|knowledge)\b|স্কুল|কলেজ|বিশ্ববিদ্যালয়|শিক্ষা|ছাত্র|শিক্ষক|পড়া|বই|পরীক্ষা|জ্ঞান|ভাষা/,
    work_business: /\b(work|job|office|company|business|money|bank|pay|salary|income|profit|loss|manager|boss|staff|worker|career|profession|meeting|project|contract|market|trade|industry|economy|tax|budget|finance|account)\b|কাজ|চাকরি|অফিস|ব্যবসা|টাকা|ব্যাংক|বেতন|আয়|লাভ|বাজার|অর্থনীতি/,
    health_body: /\b(health|healthy|sick|ill|disease|pain|doctor|hospital|medicine|nurse|cure|treat|injury|blood|heart|brain|head|hand|foot|leg|arm|eye|ear|mouth|tooth|body|skin|breathe|fever|cough|diet|fit|exercise)\b|স্বাস্থ্য|অসুস্থ|রোগ|ডাক্তার|হাসপাতাল|ওষুধ|ব্যথা|হৃদয়|মাথা|হাত|পা|চোখ|শরীর/,
    travel_transport: /\b(travel|trip|journey|tour|visit|road|street|highway|bridge|car|bus|train|plane|flight|airport|station|ticket|hotel|luggage|map|drive|ride|fly|ship|boat|traffic|passenger|border|foreign|arrive|depart)\b|ভ্রমণ|রাস্তা|গাড়ি|বাস|ট্রেন|বিমান|টিকিট|হোটেল|মানচিত্র|যাত্রা|যানবাহন/,
    tech_media: /\b(computer|laptop|phone|mobile|internet|online|website|email|data|software|program|app|digital|screen|camera|photo|video|television|tv|radio|news|newspaper|magazine|media|network|message|signal|machine|engine|technology|device|electric)\b|কম্পিউটার|ফোন|ইন্টারনেট|তথ্য|খবর|Video|ছবি|যন্ত্র|প্রযুক্তি|বিদ্যুৎ/,
    nature_weather: /\b(nature|environment|earth|world|land|forest|tree|plant|flower|grass|leaf|river|sea|ocean|lake|mountain|hill|island|weather|climate|rain|snow|wind|storm|sun|moon|star|sky|cloud|air|fire|animal|bird|fish|dog|cat)\b|প্রকৃতি|পরিবেশ|গাছ|ফুল|নদী|সাগর|পাহাড়|আবহাওয়া|বৃষ্টি|বাতাস|সূর্য|আকাশ|প্রাণী|পাখি/,
    emotion_character: /\b(happy|sad|angry|fear|afraid|scared|love|hate|like|hope|proud|ashamed|brave|kind|honest|polite|rude|patient|calm|nervous|worried|excited|bored|smile|laugh|cry|feel|emotion|mood|character|personality|attitude|respect|trust)\b|সুখী|দুঃখ|রাগ|ভয়|ভালোবাসা|আশা|সাহসী|দয়ালু|সৎ|ভদ্র|হাসি|কান্না|অনুভূতি/,
    society_law: /\b(law|legal|court|judge|crime|police|prison|government|president|minister|politics|election|vote|citizen|society|community|public|culture|tradition|religion|war|peace|army|freedom|right|justice|rule|tax|nation|country|state)\b|আইন|আদালত|পুলিশ|সরকার|রাজনীতি|সমাজ|সংস্কৃতি|যুদ্ধ|শান্তি|স্বাধীনতা|অধিকার|দেশ/,
    shopping_clothing: /\b(shop|store|buy|sell|purchase|price|cost|cheap|expensive|discount|bill|cash|card|customer|order|deliver|clothes|shirt|dress|coat|jacket|hat|shoe|sock|bag|wear|fashion|cotton|silk|size|fit)\b|দোকান|কেনা|বেচা|দাম|সস্তা|দামি|বিল|কাপড়|পোশাক|জুতা|ব্যাগ/,
    sports_leisure: /\b(sport|game|play|match|team|player|win|lose|score|goal|race|swim|run|jump|ball|football|tennis|music|song|sing|dance|film|movie|art|paint|draw|holiday|vacation|party|hobby|fun|enjoy|relax)\b|খেলা|দল|জয়|সাঁতার|গান|নাচ|ছবি|শিল্প|ছুটি|উৎসব|আনন্দ|বিনোদন/,
    time_numbers: /\b(time|hour|minute|second|day|week|month|year|decade|century|today|tomorrow|yesterday|now|soon|early|late|always|never|often|sometimes|first|second|third|hundred|thousand|million|number|count|half|quarter|many|much|few|several|age)\b|সময়|ঘণ্টা|মিনিট|দিন|সপ্তাহ|মাস|বছর|আজ|কাল|সংখ্যা|প্রথম|সর্বদা/,
    communication_action: /\b(say|tell|speak|talk|ask|answer|reply|explain|describe|call|invite|agree|promise|suggest|advise|warn|inform|discuss|chat|debate|listen|hear|help|start|finish|stop|try|decide|choose|remember|forget|understand|know|think)\b|বলা|জিজ্ঞাসা|উত্তর|ব্যাখ্যা|আলোচনা|পরামর্শ|শোনা|সাহায্য|শুরু|শেষ|সিদ্ধান্ত/,
};

/**
 * Classifies a word entry into 1+ thematic topics based on its word, Bengali meaning, and English example sentence.
 */
export function classifyWordTopics(word: string, mean: string, exen: string): TopicKey[] {
    const blob = `${word} ${mean} ${exen}`.toLowerCase();
    const matched: TopicKey[] = [];
    for (const item of TOPIC_LIST) {
        if (TOPIC_PATTERNS[item.id].test(blob)) {
            matched.push(item.id);
        }
    }
    return matched;
}

export interface VerbForms {
    v1: string;
    v2: string;
    v3: string;
    vIng: string;
    vS: string;
}

export const POS_META: Record<PosCategory, { label: string; labelBn: string; short: string; color: string }> = {
    verb: { label: 'Verb', labelBn: 'ক্রিয়া', short: 'V', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
    noun: { label: 'Noun', labelBn: 'বিশেষ্য', short: 'N', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    adjective: { label: 'Adjective', labelBn: 'বিশেষণ', short: 'ADJ', color: 'bg-amber-100 text-amber-800 border-amber-200' },
    adverb: { label: 'Adverb', labelBn: 'ক্রিয়া বিশেষণ', short: 'ADV', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    phrasal_verb: { label: 'Phrasal Verb', labelBn: 'ফ্রেজাল Verb', short: 'PHR V', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
    preposition: { label: 'Preposition', labelBn: 'পদান্বয়ী অব্যয়', short: 'PREP', color: 'bg-rose-100 text-rose-800 border-rose-200' },
    conjunction: { label: 'Conjunction', labelBn: 'সংযোজক অব্যয়', short: 'CONJ', color: 'bg-sky-100 text-sky-800 border-sky-200' },
    pronoun: { label: 'Pronoun/Det', labelBn: 'সর্বনাম', short: 'PRON', color: 'bg-teal-100 text-teal-800 border-teal-200' },
    other: { label: 'Other', labelBn: 'অন্যান্য', short: 'WORD', color: 'bg-slate-100 text-slate-700 border-slate-200' },
};

/**
 * Extracts all matching Parts of Speech from CSV parenthetical tags such as `(v)`, `(n)/v`, `(phr. v)`, `(adj)/adv`.
 */
export function parsePosTags(extra: string): { posList: PosCategory[]; primaryPos: PosCategory } {
    const raw = (extra || '').toLowerCase().trim();
    if (!raw) return { posList: ['other'], primaryPos: 'other' };

    const cleaned = raw
        .replace(/phr\.?\s*v/g, 'PHRV')
        .replace(/modal\s*v|m\.v/g, 'VERB')
        .replace(/indefinite\s*article|det/g, 'PRON')
        .replace(/interj|\bint\b/g, 'OTHER')
        .replace(/[()[\],.]/g, ' ');

    const tokens = cleaned.split(/[\s/]+/).filter(Boolean);
    const found: PosCategory[] = [];

    const add = (pos: PosCategory) => {
        if (!found.includes(pos)) found.push(pos);
    };

    for (const tok of tokens) {
        if (tok === 'PHRV') add('phrasal_verb');
        else if (tok === 'VERB' || tok === 'v') add('verb');
        else if (tok === 'n' || tok === 'num') add('noun');
        else if (tok === 'adj') add('adjective');
        else if (tok === 'adv') add('adverb');
        else if (tok === 'prep') add('preposition');
        else if (tok === 'conj') add('conjunction');
        else if (tok === 'PRON' || tok === 'pron') add('pronoun');
    }

    if (found.length === 0) {
        return { posList: ['other'], primaryPos: 'other' };
    }
    return { posList: found, primaryPos: found[0] };
}

/**
 * Highest-utility spoken & IELTS verbs prioritized into the "Most Important 500 Verbs" list.
 */
const PRIORITY_CORE_VERBS = new Set([
    'accept', 'achieve', 'act', 'add', 'admit', 'advise', 'affect', 'afford', 'agree', 'allow',
    'answer', 'appear', 'apply', 'argue', 'arrange', 'arrive', 'ask', 'assume', 'attack', 'attend',
    'avoid', 'awake', 'bake', 'balance', 'ban', 'be', 'bear', 'beat', 'become', 'begin',
    'behave', 'believe', 'belong', 'bend', 'bet', 'bite', 'blame', 'bleed', 'bless', 'blow',
    'boil', 'borrow', 'bother', 'break', 'breathe', 'bring', 'build', 'burn', 'burst', 'bury',
    'buy', 'calculate', 'call', 'can', 'care', 'carry', 'catch', 'cause', 'celebrate', 'challenge',
    'change', 'charge', 'chase', 'cheat', 'check', 'cheer', 'choose', 'claim', 'clean', 'clear',
    'climb', 'close', 'collect', 'combine', 'come', 'comfort', 'command', 'comment', 'commit', 'communicate',
    'compare', 'compete', 'complain', 'complete', 'concentrate', 'concern', 'confirm', 'connect', 'consider', 'consist',
    'contain', 'continue', 'contribute', 'control', 'convince', 'cook', 'copy', 'correct', 'cost', 'count',
    'cover', 'crash', 'create', 'criticize', 'cross', 'cry', 'cure', 'cut', 'cycle', 'damage',
    'dance', 'dare', 'deal', 'debate', 'decide', 'declare', 'decorate', 'decrease', 'defeat', 'defend',
    'define', 'delay', 'deliver', 'demand', 'demonstrate', 'deny', 'depend', 'describe', 'deserve', 'design',
    'desire', 'destroy', 'detect', 'determine', 'develop', 'die', 'differ', 'dig', 'direct', 'disagree',
    'disappear', 'discover', 'discuss', 'dislike', 'display', 'distribute', 'divide', 'do', 'doubt', 'drag',
    'draw', 'dream', 'dress', 'drink', 'drive', 'drop', 'earn', 'eat', 'educate', 'effect',
    'employ', 'enable', 'encourage', 'end', 'enjoy', 'ensure', 'enter', 'entertain', 'escape', 'establish',
    'estimate', 'evaluate', 'examine', 'exchange', 'excuse', 'exercise', 'exist', 'expand', 'expect', 'experience',
    'explain', 'explore', 'express', 'extend', 'face', 'fail', 'fall', 'fear', 'feed', 'feel',
    'fight', 'fill', 'find', 'finish', 'fit', 'fix', 'float', 'flood', 'flow', 'fly',
    'focus', 'fold', 'follow', 'forbid', 'force', 'forget', 'forgive', 'form', 'freeze', 'fry',
    'gain', 'gather', 'generate', 'get', 'give', 'go', 'grab', 'grow', 'guarantee', 'guard',
    'guess', 'guide', 'handle', 'hang', 'happen', 'harm', 'hate', 'have', 'head', 'heal',
    'hear', 'heat', 'help', 'hesitate', 'hide', 'hit', 'hold', 'hope', 'host', 'hug',
    'hunt', 'hurry', 'hurt', 'identify', 'ignore', 'illustrate', 'imagine', 'implement', 'imply', 'import',
    'improve', 'include', 'increase', 'indicate', 'influence', 'inform', 'injure', 'insist', 'inspect', 'inspire',
    'install', 'intend', 'interest', 'interfere', 'interpret', 'interrupt', 'introduce', 'invent', 'invest', 'investigate',
    'invite', 'involve', 'iron', 'join', 'joke', 'judge', 'jump', 'justify', 'keep', 'kick',
    'kill', 'kiss', 'knock', 'know', 'lack', 'land', 'last', 'laugh', 'launch', 'lay',
    'lead', 'lean', 'learn', 'leave', 'lend', 'let', 'lie', 'lift', 'light', 'like',
    'limit', 'link', 'listen', 'live', 'load', 'locate', 'lock', 'look', 'lose', 'love',
    'lower', 'maintain', 'make', 'manage', 'mark', 'marry', 'match', 'matter', 'may', 'mean',
    'measure', 'meet', 'melt', 'mention', 'mind', 'miss', 'mix', 'monitor', 'motivate', 'move',
    'must', 'name', 'need', 'neglect', 'negotiate', 'nod', 'note', 'notice', 'obey', 'object',
    'observe', 'obtain', 'occur', 'offer', 'open', 'operate', 'oppose', 'order', 'organize', 'ought',
    'overcome', 'owe', 'own', 'pack', 'paint', 'park', 'participate', 'pass', 'pause', 'pay',
    'perform', 'permit', 'persuade', 'pick', 'place', 'plan', 'plant', 'play', 'please', 'point',
    'polish', 'pollute', 'pour', 'practice', 'practise', 'praise', 'pray', 'predict', 'prefer', 'prepare',
    'present', 'preserve', 'press', 'pretend', 'prevent', 'print', 'produce', 'promise', 'promote', 'protect',
    'prove', 'provide', 'publish', 'pull', 'punish', 'push', 'put', 'qualify', 'question', 'quit',
    'race', 'rain', 'raise', 'reach', 'react', 'read', 'realize', 'receive', 'recognize', 'recommend',
    'record', 'recover', 'reduce', 'refer', 'reflect', 'refuse', 'regret', 'reject', 'relate', 'relax',
    'release', 'rely', 'remain', 'remember', 'remind', 'remove', 'rent', 'repair', 'repeat', 'replace',
    'reply', 'report', 'represent', 'request', 'require', 'rescue', 'research', 'reserve', 'resist', 'resolve',
    'respect', 'respond', 'rest', 'restore', 'result', 'retire', 'return', 'reveal', 'review', 'reward',
    'ride', 'ring', 'rise', 'risk', 'rob', 'roll', 'rub', 'ruin', 'rule', 'run',
    'rush', 'sail', 'satisfy', 'save', 'say', 'scare', 'schedule', 'score', 'scream', 'search',
    'see', 'seek', 'seem', 'select', 'sell', 'send', 'sense', 'separate', 'serve', 'set',
    'settle', 'shake', 'shape', 'share', 'shine', 'shoot', 'shop', 'shout', 'show', 'shut',
    'sigh', 'sign', 'sing', 'sink', 'sit', 'sleep', 'slide', 'slip', 'smell', 'smile',
    'smoke', 'solve', 'sort', 'sound', 'speak', 'spend', 'spill', 'spin', 'split', 'spoil',
    'spread', 'stand', 'stare', 'start', 'state', 'stay', 'steal', 'step', 'stick', 'stop',
    'store', 'stretch', 'strike', 'struggle', 'study', 'succeed', 'suffer', 'suggest', 'suit', 'supply',
    'support', 'suppose', 'surprise', 'survive', 'suspect', 'swear', 'sweep', 'swim', 'swing', 'switch',
    'take', 'talk', 'taste', 'teach', 'tear', 'tell', 'tend', 'test', 'thank', 'think',
    'threaten', 'throw', 'tie', 'touch', 'trade', 'train', 'transfer', 'transform', 'translate', 'travel',
    'treat', 'trust', 'try', 'turn', 'twist', 'type', 'understand', 'unite', 'unlock', 'update',
    'upload', 'use', 'value', 'vary', 'verify', 'visit', 'vote', 'wait', 'wake', 'walk',
    'wander', 'want', 'warn', 'wash', 'waste', 'watch', 'water', 'wave', 'wear', 'weigh',
    'welcome', 'whisper', 'win', 'wish', 'wonder', 'work', 'worry', 'wrap', 'write', 'yell',
]);

export function getVerbImportanceRank(word: string, primaryPos: PosCategory, posList: PosCategory[]): number {
    if (!posList.includes('verb')) return 9999;
    const base = word.toLowerCase().replace(/[0-9]+$/g, '').trim();
    const isCore = PRIORITY_CORE_VERBS.has(base);
    if (isCore && primaryPos === 'verb') return 1;
    if (isCore) return 2;
    if (primaryPos === 'verb') return 3;
    return 4;
}

// Irregular & tricky verbs table: [v2, v3, optional vIng, optional vS]
const IRREGULAR_MAP: Record<string, [string, string, string?, string?]> = {
    be: ['was / were', 'been', 'being', 'is / am / are'],
    have: ['had', 'had', 'having', 'has'],
    do: ['did', 'done', 'doing', 'does'],
    go: ['went', 'gone', 'going', 'goes'],
    say: ['said', 'said', 'saying', 'says'],
    get: ['got', 'got / gotten', 'getting', 'gets'],
    make: ['made', 'made', 'making', 'makes'],
    know: ['knew', 'known', 'knowing', 'knows'],
    think: ['thought', 'thought', 'thinking', 'thinks'],
    take: ['took', 'taken', 'taking', 'takes'],
    see: ['saw', 'seen', 'seeing', 'sees'],
    come: ['came', 'come', 'coming', 'comes'],
    give: ['gave', 'given', 'giving', 'gives'],
    find: ['found', 'found', 'finding', 'finds'],
    tell: ['told', 'told', 'telling', 'tells'],
    become: ['became', 'become', 'becoming', 'becomes'],
    leave: ['left', 'left', 'leaving', 'leaves'],
    feel: ['felt', 'felt', 'feeling', 'feels'],
    put: ['put', 'put', 'putting', 'puts'],
    bring: ['brought', 'brought', 'bringing', 'brings'],
    begin: ['began', 'begun', 'beginning', 'begins'],
    keep: ['kept', 'kept', 'keeping', 'keeps'],
    hold: ['held', 'held', 'holding', 'holds'],
    write: ['wrote', 'written', 'writing', 'writes'],
    stand: ['stood', 'stood', 'standing', 'stands'],
    hear: ['heard', 'heard', 'hearing', 'hears'],
    let: ['let', 'let', 'letting', 'lets'],
    mean: ['meant', 'meant', 'meaning', 'means'],
    set: ['set', 'set', 'setting', 'sets'],
    meet: ['met', 'met', 'meeting', 'meets'],
    run: ['ran', 'run', 'running', 'runs'],
    pay: ['paid', 'paid', 'paying', 'pays'],
    sit: ['sat', 'sat', 'sitting', 'sits'],
    speak: ['spoke', 'spoken', 'speaking', 'speaks'],
    lie: ['lay', 'lain', 'lying', 'lies'],
    lead: ['led', 'led', 'leading', 'leads'],
    read: ['read', 'read', 'reading', 'reads'],
    grow: ['grew', 'grown', 'growing', 'grows'],
    lose: ['lost', 'lost', 'losing', 'loses'],
    fall: ['fell', 'fallen', 'falling', 'falls'],
    send: ['sent', 'sent', 'sending', 'sends'],
    build: ['built', 'built', 'building', 'builds'],
    understand: ['understood', 'understood', 'understanding', 'understands'],
    draw: ['drew', 'drawn', 'drawing', 'draws'],
    break: ['broke', 'broken', 'breaking', 'breaks'],
    spend: ['spent', 'spent', 'spending', 'spends'],
    cut: ['cut', 'cut', 'cutting', 'cuts'],
    rise: ['rose', 'risen', 'rising', 'rises'],
    drive: ['drove', 'driven', 'driving', 'drives'],
    buy: ['bought', 'bought', 'buying', 'buys'],
    wear: ['wore', 'worn', 'wearing', 'wears'],
    choose: ['chose', 'chosen', 'choosing', 'chooses'],
    sell: ['sold', 'sold', 'selling', 'sells'],
    catch: ['caught', 'caught', 'catching', 'catches'],
    teach: ['taught', 'taught', 'teaching', 'teaches'],
    eat: ['ate', 'eaten', 'eating', 'eats'],
    win: ['won', 'won', 'winning', 'wins'],
    forget: ['forgot', 'forgotten', 'forgetting', 'forgets'],
    forgive: ['forgave', 'forgiven', 'forgiving', 'forgives'],
    sleep: ['slept', 'slept', 'sleeping', 'sleeps'],
    fly: ['flew', 'flown', 'flying', 'flies'],
    fight: ['fought', 'fought', 'fighting', 'fights'],
    throw: ['threw', 'thrown', 'throwing', 'throws'],
    sing: ['sang', 'sung', 'singing', 'sings'],
    swim: ['swam', 'swum', 'swimming', 'swims'],
    drink: ['drank', 'drunk', 'drinking', 'drinks'],
    ring: ['rang', 'rung', 'ringing', 'rings'],
    wake: ['woke', 'woken', 'waking', 'wakes'],
    hit: ['hit', 'hit', 'hitting', 'hits'],
    hurt: ['hurt', 'hurt', 'hurting', 'hurts'],
    cost: ['cost', 'cost', 'costing', 'costs'],
    shut: ['shut', 'shut', 'shutting', 'shuts'],
    spread: ['spread', 'spread', 'spreading', 'spreads'],
    split: ['split', 'split', 'splitting', 'splits'],
    quit: ['quit', 'quit', 'quitting', 'quits'],
    beat: ['beat', 'beaten', 'beating', 'beats'],
    bite: ['bit', 'bitten', 'biting', 'bites'],
    blow: ['blew', 'blown', 'blowing', 'blows'],
    burn: ['burnt / burned', 'burnt / burned', 'burning', 'burns'],
    deal: ['dealt', 'dealt', 'dealing', 'deals'],
    dig: ['dug', 'dug', 'digging', 'digs'],
    dream: ['dreamt / dreamed', 'dreamt / dreamed', 'dreaming', 'dreams'],
    feed: ['fed', 'fed', 'feeding', 'feeds'],
    freeze: ['froze', 'frozen', 'freezing', 'freezes'],
    hang: ['hung', 'hung', 'hanging', 'hangs'],
    hide: ['hid', 'hidden', 'hiding', 'hides'],
    lay: ['laid', 'laid', 'laying', 'lays'],
    lend: ['lent', 'lent', 'lending', 'lends'],
    light: ['lit', 'lit', 'lighting', 'lights'],
    ride: ['rode', 'ridden', 'riding', 'rides'],
    seek: ['sought', 'sought', 'seeking', 'seeks'],
    shake: ['shook', 'shaken', 'shaking', 'shakes'],
    shine: ['shone', 'shone', 'shining', 'shines'],
    shoot: ['shot', 'shot', 'shooting', 'shoots'],
    sink: ['sank', 'sunk', 'sinking', 'sinks'],
    slide: ['slid', 'slid', 'sliding', 'slides'],
    smell: ['smelt / smelled', 'smelt / smelled', 'smelling', 'smells'],
    steal: ['stole', 'stolen', 'stealing', 'steals'],
    stick: ['stuck', 'stuck', 'sticking', 'sticks'],
    strike: ['struck', 'struck', 'striking', 'strikes'],
    swear: ['swore', 'sworn', 'swearing', 'swears'],
    sweep: ['swept', 'swept', 'sweeping', 'sweeps'],
    swing: ['swung', 'swung', 'swinging', 'swings'],
    tear: ['tore', 'torn', 'tearing', 'tears'],
    bend: ['bent', 'bent', 'bending', 'bends'],
    bet: ['bet', 'bet', 'betting', 'bets'],
    bleed: ['bled', 'bled', 'bleeding', 'bleeds'],
    burst: ['burst', 'burst', 'bursting', 'bursts'],
    die: ['died', 'died', 'dying', 'dies'],
    tie: ['tied', 'tied', 'tying', 'ties'],
    stop: ['stopped', 'stopped', 'stopping', 'stops'],
    plan: ['planned', 'planned', 'planning', 'plans'],
    prefer: ['preferred', 'preferred', 'preferring', 'prefers'],
    refer: ['referred', 'referred', 'referring', 'refers'],
    occur: ['occurred', 'occurred', 'occurring', 'occurs'],
    admit: ['admitted', 'admitted', 'admitting', 'admits'],
    permit: ['permitted', 'permitted', 'permitting', 'permits'],
    commit: ['committed', 'committed', 'committing', 'commits'],
    drop: ['dropped', 'dropped', 'dropping', 'drops'],
    grab: ['grabbed', 'grabbed', 'grabbing', 'grabs'],
    rub: ['rubbed', 'rubbed', 'rubbing', 'rubs'],
    slip: ['slipped', 'slipped', 'slipping', 'slips'],
    wrap: ['wrapped', 'wrapped', 'wrapping', 'wraps'],
    fit: ['fitted / fit', 'fitted / fit', 'fitting', 'fits'],
    ban: ['banned', 'banned', 'banning', 'bans'],
    nod: ['nodded', 'nodded', 'nodding', 'nods'],
    rob: ['robbed', 'robbed', 'robbing', 'robs'],
    travel: ['travelled', 'travelled', 'travelling', 'travels'],
    control: ['controlled', 'controlled', 'controlling', 'controls'],
};

const DOUBLE_CVC_VERBS = new Set([
    'beg', 'chat', 'chop', 'clap', 'clip', 'drag', 'drip', 'hug', 'jog', 'mop',
    'nap', 'pat', 'pin', 'plug', 'pop', 'regret', 'rip', 'scan', 'shop', 'skip',
    'snap', 'spin', 'step', 'stir', 'swap', 'tap', 'tip', 'trap', 'trim', 'trip', 'zip',
]);

export function getVerbForms(rawWord: string): VerbForms {
    const clean = rawWord.replace(/[0-9]+$/g, '').trim();
    const lower = clean.toLowerCase();

    const irr = IRREGULAR_MAP[lower];
    if (irr) {
        return {
            v1: clean,
            v2: irr[0],
            v3: irr[1],
            vIng: irr[2] || `${lower}ing`,
            vS: irr[3] || `${lower}s`,
        };
    }

    // Modal auxiliaries do not conjugate normally
    if (lower === 'can' || lower === 'may' || lower === 'must' || lower === 'ought') {
        return { v1: clean, v2: lower === 'can' ? 'could' : lower === 'may' ? 'might' : clean, v3: '—', vIng: '—', vS: clean };
    }

    let vS = `${lower}s`;
    if (/(s|x|z|ch|sh|o)$/i.test(lower)) {
        vS = `${lower}es`;
    } else if (/[^aeiou]y$/i.test(lower)) {
        vS = `${lower.slice(0, -1)}ies`;
    }

    let vIng = `${lower}ing`;
    let vEd = `${lower}ed`;

    if (DOUBLE_CVC_VERBS.has(lower)) {
        const last = lower.slice(-1);
        vIng = `${lower}${last}ing`;
        vEd = `${lower}${last}ed`;
    } else if (/ie$/i.test(lower)) {
        vIng = `${lower.slice(0, -2)}ying`;
        vEd = `${lower}d`;
    } else if (/[^aeiou]y$/i.test(lower)) {
        vEd = `${lower.slice(0, -1)}ied`;
    } else if (/e$/i.test(lower) && !/(ee|ye|oe)$/i.test(lower)) {
        vIng = `${lower.slice(0, -1)}ing`;
        vEd = `${lower}d`;
    } else if (/c$/i.test(lower)) {
        vIng = `${lower}king`;
        vEd = `${lower}ked`;
    }

    return {
        v1: clean,
        v2: vEd,
        v3: vEd,
        vIng,
        vS,
    };
}

const DEMO_SHOWCASE_ORDER = [
    'achieve', 'speak', 'write', 'study', 'go',
    'work', 'ability', 'advice', 'breakfast', 'business',
    'computer', 'doctor', 'education', 'government', 'travel',
    'happy', 'important', 'actually', 'according to', 'abandon',
];

/**
 * Selects a balanced set of up to `limit` curated demo words for unactivated preview.
 */
export function selectDemoWords<T extends { word: string }>(allWords: T[], limit = 20): T[] {
    if (allWords.length === 0 || limit <= 0) return [];
    const picked: T[] = [];
    const seenWords = new Set<string>();
    const normalize = (w: string) => w.toLowerCase().replace(/[0-9]+$/g, '').trim();

    for (const target of DEMO_SHOWCASE_ORDER) {
        if (picked.length >= limit) break;
        const found = allWords.find((item) => {
            const key = normalize(item.word);
            return key === target && !seenWords.has(key);
        });
        if (found) {
            seenWords.add(normalize(found.word));
            picked.push(found);
        }
    }

    for (const item of allWords) {
        if (picked.length >= limit) break;
        const key = normalize(item.word);
        if (!key || seenWords.has(key)) continue;
        seenWords.add(key);
        picked.push(item);
    }

    return picked;
}

export interface WordConversationLine {
    speaker: 'A' | 'B';
    en: string;
    bn: string;
}

export interface WordConversation {
    contextLabel: string;
    lines: [WordConversationLine, WordConversationLine];
}

const CURATED_CONVERSATIONS: Record<string, WordConversation> = {
    announce: {
        contextLabel: '🏫 ক্যাম্পাস / দৈনন্দিন ঘোষণা',
        lines: [
            { speaker: 'A', en: 'Did you hear the new notice from the principal?', bn: 'অধ্যক্ষের নতুন নোটিশটা কি শুনেছো?' },
            { speaker: 'B', en: 'Yes! The school announced a holiday for tomorrow.', bn: 'হ্যাঁ! স্কুল আগামীকালের জন্য ছুটি ঘোষণা করেছে।' },
        ],
    },
    wait: {
        contextLabel: '⏱️ দৈনন্দিন অপেক্ষা',
        lines: [
            { speaker: 'A', en: 'Hold on a second—please wait here for me.', bn: 'একটু দাঁড়াও—দয়া করে আমার জন্য এখানে অপেক্ষা করো।' },
            { speaker: 'B', en: 'No problem, take your time. I will wait right here.', bn: 'সমস্যা নেই, ধীরেসুস্থে আসো। আমি এখানেই অপেক্ষা করছি।' },
        ],
    },
    achieve: {
        contextLabel: '🎯 লক্ষ্য ও সাফল্য',
        lines: [
            { speaker: 'A', en: 'You studied so hard all year! How does it feel?', bn: 'তুমি সারা বছর এত পরিশ্রম করেছো! এখন কেমন লাগছে?' },
            { speaker: 'B', en: 'Amazing! I finally managed to achieve my target.', bn: 'দারুণ! অবশেষে আমি আমার লক্ষ্য অর্জন করতে পেরেছি।' },
        ],
    },
    speak: {
        contextLabel: '🗣️ ইংরেজি কথাবার্তা',
        lines: [
            { speaker: 'A', en: 'Can you speak English clearly in meetings?', bn: 'তুমি কি মিটিংয়ে স্পষ্টভাবে ইংরেজি বলতে পারো?' },
            { speaker: 'B', en: 'Yes, I practice daily so I can speak fluently.', bn: 'হ্যাঁ, সাবলীলভাবে কথা বলতে আমি প্রতিদিন অনুশীলন করি।' },
        ],
    },
    write: {
        contextLabel: '✍️ লেখালেখি ও কাজ',
        lines: [
            { speaker: 'A', en: 'Did you write down today’s homework notes?', bn: 'তুমি কি আজকের হোমওয়ার্কের নোটগুলো লিখে নিয়েছো?' },
            { speaker: 'B', en: 'Sure, let me write the final point right now.', bn: 'হ্যাঁ, এখনই শেষ Point-টা লিখে নিচ্ছি।' },
        ],
    },
    study: {
        contextLabel: '📚 পড়াশোনা',
        lines: [
            { speaker: 'A', en: 'Where do you usually study in the evening?', bn: 'সন্ধ্যায় তুমি সাধারণত কোথায় পড়াশোনা করো?' },
            { speaker: 'B', en: 'I usually study quietly in my room after tea.', bn: 'চায়ের পর আমি সাধারণত নিজের রুমে নিরিবিলি পড়াশোনা করি।' },
        ],
    },
    go: {
        contextLabel: '🚶 যাতায়াত ও পরিকল্পনা',
        lines: [
            { speaker: 'A', en: 'Are you ready to go to the market now?', bn: 'তুমি কি এখন বাজারে যাওয়ার জন্য প্রস্তুত?' },
            { speaker: 'B', en: 'Yes, let’s go before it gets too crowded.', bn: 'হ্যাঁ, ভিড় বাড়ার আগেই চলো রওনা দিই।' },
        ],
    },
    work: {
        contextLabel: '💼 অফিস ও ক্যারিয়ার',
        lines: [
            { speaker: 'A', en: 'What time do you finish work on weekdays?', bn: 'কর্মদিবসে তুমি কয়টার সময় কাজ শেষ করো?' },
            { speaker: 'B', en: 'I normally work until 5 p.m. and then head home.', bn: 'আমি সাধারণত বিকাল ৫টা পর্যন্ত কাজ করে বাসায় ফিরি।' },
        ],
    },
    ability: {
        contextLabel: '💪 দক্ষতা',
        lines: [
            { speaker: 'A', en: 'Why did they select Rina for the team lead role?', bn: 'তারা রিনাকে টিম লিডের জন্য বেছে নিল কেন?' },
            { speaker: 'B', en: 'Because she has the ability to solve problems calmly.', bn: 'কারণ শান্ত মাথায় সমস্যা সমাধান করার সক্ষমতা ওর আছে।' },
        ],
    },
    able: {
        contextLabel: '✅ সক্ষমতা',
        lines: [
            { speaker: 'A', en: 'Will you be able to join the live class tonight?', bn: 'আজ রাতে Live Class-এ কি তুমি যোগ দিতে পারবে?' },
            { speaker: 'B', en: 'Yes, I’ll finish dinner early so I’m able to join.', bn: 'হ্যাঁ, রাতের খাবার আগে সেরে নেব যাতে যোগ দিতে পারি।' },
        ],
    },
    advice: {
        contextLabel: '🤝 পরামর্শ',
        lines: [
            { speaker: 'A', en: 'I feel nervous before my IELTS speaking test.', bn: 'IELTS Speaking পরীক্ষার আগে আমার খুব নার্ভাস লাগছে।' },
            { speaker: 'B', en: 'Take my advice: speak slowly and stay relaxed.', bn: 'আমার পরামর্শ নাও: ধীরেসুস্থে ও চাপমুক্ত হয়ে কথা বলো।' },
        ],
    },
    breakfast: {
        contextLabel: '🍳 সকালের খাবার',
        lines: [
            { speaker: 'A', en: 'What did you have for breakfast this morning?', bn: 'আজ সকালে নাশতায় কী খেয়েছো?' },
            { speaker: 'B', en: 'I had eggs, toast, and tea for breakfast.', bn: 'সকালের নাশতায় ডিম, টোস্ট আর চা খেয়েছি।' },
        ],
    },
    business: {
        contextLabel: '📈 ব্যবসা',
        lines: [
            { speaker: 'A', en: 'How is your uncle’s online business doing now?', bn: 'তোমার চাচার Online ব্যবসা এখন কেমন চলছে?' },
            { speaker: 'B', en: 'Great! His business grew a lot this year.', bn: 'দারুণ! এ বছর ওনার ব্যবসা অনেক এগিয়েছে।' },
        ],
    },
    doctor: {
        contextLabel: '🩺 স্বাস্থ্য ও চিকিৎসা',
        lines: [
            { speaker: 'A', en: 'Your cough sounds serious. Have you seen a doctor?', bn: 'তোমার কাশিটা বেশি মনে হচ্ছে। ডাক্তার দেখিয়েছো কি?' },
            { speaker: 'B', en: 'Yes, I have an appointment with the doctor at 6.', bn: 'হ্যাঁ, সন্ধ্যা ৬টায় ডাক্তারের সাথে অ্যাপয়েন্টমেন্ট আছে।' },
        ],
    },
    education: {
        contextLabel: '🎓 শিক্ষা',
        lines: [
            { speaker: 'A', en: 'Why do parents invest so much in education?', bn: 'বাবা-মা শিক্ষার পেছনে এত গুরুত্ব দেন কেন?' },
            { speaker: 'B', en: 'Because quality education opens every door in life.', bn: 'কারণ মানসম্মত শিক্ষা জীবনের সব দুয়ার খুলে দেয়।' },
        ],
    },
    travel: {
        contextLabel: '✈️ ভ্রমণ',
        lines: [
            { speaker: 'A', en: 'Do you like to travel by train or by bus?', bn: 'তুমি ট্রেনে ভ্রমণ করতে ভালোবাসো নাকি বাসে?' },
            { speaker: 'B', en: 'I love to travel by train because it feels relaxing.', bn: 'ট্রেনে ভ্রমণ করতে আমার খুব ভালো লাগে, আরামদায়ক।' },
        ],
    },
    computer: {
        contextLabel: '💻 প্রযুক্তি',
        lines: [
            { speaker: 'A', en: 'Is your computer working faster after the update?', bn: 'আপডেটের পর তোমার কম্পিউটার কি এখন দ্রুত কাজ করছে?' },
            { speaker: 'B', en: 'Much faster! Now I use my computer smoothly all day.', bn: 'অনেক দ্রুত! এখন সারাদিন নির্বিঘ্নে কাজ করতে পারি।' },
        ],
    },
    happy: {
        contextLabel: '😊 অনুভূতি',
        lines: [
            { speaker: 'A', en: 'You look really happy today—what’s the good news?', bn: 'আজ তোমাকে খুব খুশি দেখাচ্ছে—ভালো খবর কী?' },
            { speaker: 'B', en: 'I’m super happy because I passed my exam!', bn: 'আমি পরীক্ষায় পাস করেছি, তাই মনটা ভীষণ ভালো!' },
        ],
    },
    government: {
        contextLabel: '🏛️ সমাজ ও প্রশাসন',
        lines: [
            { speaker: 'A', en: 'Did the government announce any new digital project?', bn: 'সরকার কি কোনো নতুন ডিজিটাল প্রকল্প ঘোষণা করেছে?' },
            { speaker: 'B', en: 'Yes, the government launched free IT training centers.', bn: 'হ্যাঁ, সরকার ফ্রি আইটি প্রশিক্ষণ কেন্দ্র চালু করেছে।' },
        ],
    },
    actually: {
        contextLabel: '💬 বাস্তব কথা',
        lines: [
            { speaker: 'A', en: 'Did you think learning English takes many years?', bn: 'তুমি কি ভাবতে ইংরেজি শিখতে অনেক বছর লাগে?' },
            { speaker: 'B', en: 'Actually, practicing 20 minutes daily changes everything.', bn: 'আসলে, প্রতিদিন ২০ মিনিট চর্চা করলেই সব বদলে যায়।' },
        ],
    },
    abandon: {
        contextLabel: '🚪 সিদ্ধান্ত ও ত্যাগ',
        lines: [
            { speaker: 'A', en: 'Why did they decide to abandon the old plan?', bn: 'তারা পুরনো পরিকল্পনাটা বাদ দেওয়ার সিদ্ধান্ত নিল কেন?' },
            { speaker: 'B', en: 'It cost too much, so we had to abandon it.', bn: 'খরচ অনেক বেশি হচ্ছিল, তাই সেটা বাদ দিতে হলো।' },
        ],
    },
    important: {
        contextLabel: '⭐ গুরুত্ব',
        lines: [
            { speaker: 'A', en: 'Is vocabulary really important for spoken English?', bn: 'স্পোকেন ইংরেজির জন্য Vocabulary কি আসলেই গুরুত্বপূর্ণ?' },
            { speaker: 'B', en: 'Yes, daily words are very important to speak clearly.', bn: 'হ্যাঁ, স্পষ্টভাবে কথা বলার জন্য দৈনন্দিন শব্দ জানা খুব জরুরি।' },
        ],
    },
};

const TOPIC_LEAD_INS: Record<TopicKey, { en: string; bn: string; label: string }> = {
    home_daily: { label: '🏠 দৈনন্দিন আলাপ', en: 'How is your day going so far?', bn: 'আজ তোমার দিনটা কেমন যাচ্ছে?' },
    education_study: { label: '🎓 পড়াশোনা ও Class', en: 'Any updates from class or study today?', bn: 'আজ Class বা পড়াশোনার কী খবর?' },
    work_business: { label: '💼 কাজ ও অফিস', en: 'How did things go at work today?', bn: 'আজ অফিস বা কাজের অবস্থা কেমন?' },
    food_dining: { label: '🍽️ খাবার ও রান্না', en: 'What is on the menu for today?', bn: 'আজ খাবারের Menu-তে কী আছে?' },
    health_body: { label: '🩺 স্বাস্থ্য ও যত্ন', en: 'How are you feeling physically today?', bn: 'আজ শরীর ও স্বাস্থ্য কেমন লাগছে?' },
    travel_transport: { label: '✈️ ভ্রমণ ও যাতায়াত', en: 'How is your travel plan looking?', bn: 'তোমার ভ্রমণ বা যাতায়াতের কী অবস্থা?' },
    communication_action: { label: '💬 বাস্তব কথোপকথন', en: 'Tell me quickly—what happened next?', bn: 'দ্রুত বলো তো—তারপর কী ঘটলো?' },
    emotion_character: { label: '😊 অনুভূতি ও আচরণ', en: 'How does everyone feel about it?', bn: 'বিষয়টি নিয়ে সবার অনুভূতি কেমন?' },
    nature_weather: { label: '🌿 প্রকৃতি ও আবহাওয়া', en: 'What is it like outside right now?', bn: 'এখন বাইরের পরিবেশ ও আবহাওয়া কেমন?' },
    tech_media: { label: '💻 প্রযুক্তি ও মিডিয়া', en: 'Did you check it online or on your phone?', bn: 'Online-এ বা ফোনে বিষয়টা দেখেছো কি?' },
    society_law: { label: '🏛️ সমাজ ও সংবাদ', en: 'Did you hear the latest news about this?', bn: 'এই বিষয়ের নতুন খবরটা শুনেছো কি?' },
    shopping_clothing: { label: '🛍️ কেনাকাটা', en: 'Did you find what you needed at the shop?', bn: 'দোকানে যা দরকার ছিল তা কি পেয়েছো?' },
    sports_leisure: { label: '⚽ খেলাধুলা ও অবসর', en: 'What are you doing in your free time?', bn: 'অবসর সময়ে কী করছো?' },
    time_numbers: { label: '⏰ সময় ও হিসাব', en: 'When did all of this take place?', bn: 'এই সবকিছু কখন ঘটেছে?' },
};

/**
 * Generates a realistic 2-line (Speaker A / Speaker B) conversation for any Oxford 3000 word.
 */
export function buildWordConversation(
    word: string,
    mean: string,
    exen: string,
    exbn: string,
    primaryPos: PosCategory,
    topics: TopicKey[],
): WordConversation {
    const cleanKey = word.toLowerCase().replace(/[0-9]+$/g, '').trim();
    const curated = CURATED_CONVERSATIONS[cleanKey];
    if (curated) return curated;

    const cleanExEn = (exen || '').trim();
    const cleanExBn = (exbn || '').trim();
    const topicKey = topics[0] || 'home_daily';
    const lead = TOPIC_LEAD_INS[topicKey];

    if (!cleanExEn) {
        return {
            contextLabel: lead.label,
            lines: [
                {
                    speaker: 'A',
                    en: `How do we use "${cleanKey}" in daily English?`,
                    bn: `দৈনন্দিন ইংরেজিতে আমরা "${cleanKey}" (${mean}) কীভাবে ব্যবহার করি?`,
                },
                {
                    speaker: 'B',
                    en: primaryPos === 'verb'
                        ? `You can say: "I want to ${cleanKey} right now."`
                        : `You can say: "This ${cleanKey} is very helpful today."`,
                    bn: primaryPos === 'verb'
                        ? `বলতে পারো: "আমি এখনই ${mean} চাই।"`
                        : `বলতে পারো: "আজ এটি (${mean}) বেশ উপকারী।"`,
                },
            ],
        };
    }

    // Case 1: The example sentence itself is a question
    if (cleanExEn.endsWith('?')) {
        const lowerQ = cleanExEn.toLowerCase();
        const reply = /^(can|could|would|will|may)\b/.test(lowerQ)
            ? { en: 'Yes, of course! Let us do that right away.', bn: 'হ্যাঁ, অবশ্যই! চলো এখনই সেটা করি।' }
            : /^(do|does|did|are|is|was|were|have|has)\b/.test(lowerQ)
                ? { en: 'Yes, definitely—everything is clear now.', bn: 'হ্যাঁ, অবশ্যই—বিষয়টা এখন পুরোপুরি পরিষ্কার।' }
                : { en: 'Good question! Let me explain it simply.', bn: 'ভালো প্রশ্ন! আমি সহজভাবে বিষয়টি বুঝিয়ে বলছি।' };

        return {
            contextLabel: lead.label,
            lines: [
                { speaker: 'A', en: cleanExEn, bn: cleanExBn || `${word} নিয়ে প্রশ্ন।` },
                { speaker: 'B', en: reply.en, bn: reply.bn },
            ],
        };
    }

    // Case 2: Imperative / direct request
    if (/^(please|wait|stop|look|don't|do not|try|keep|take|check|speak|listen|remember|be|stay|come|go)\b/i.test(cleanExEn)) {
        return {
            contextLabel: lead.label,
            lines: [
                { speaker: 'A', en: cleanExEn, bn: cleanExBn || `${mean} করতে বলা হচ্ছে।` },
                { speaker: 'B', en: 'Sure, got it! I will do that right away.', bn: 'ঠিক আছে, বুঝেছি! আমি এখনই তা করছি।' },
            ],
        };
    }

    // Case 3: Statement — pair natural contextual question + the example sentence as the authentic answer
    const firstPersonLead = /^(i|we|my|our|i'm|we're|i've)\b/i.test(cleanExEn)
        ? { en: lead.en, bn: lead.bn }
        : {
            en: topicKey === 'communication_action'
                ? 'Did you see or hear what happened?'
                : lead.en,
            bn: topicKey === 'communication_action'
                ? 'কী ঘটেছে তা কি দেখেছো বা শুনেছো?'
                : lead.bn,
        };

    return {
        contextLabel: lead.label,
        lines: [
            { speaker: 'A', en: firstPersonLead.en, bn: firstPersonLead.bn },
            { speaker: 'B', en: cleanExEn, bn: cleanExBn || `${word} (${mean})` },
        ],
    };
}

/**
 * Selects a deterministic daily batch of `count` words based on the calendar day.
 */
export function getDailyWords<T>(pool: T[], count = 10, date = new Date()): T[] {
    if (pool.length === 0 || count <= 0) return [];
    const safeCount = Math.min(count, pool.length);
    const startOfYear = new Date(date.getFullYear(), 0, 0);
    const diffMs = date.getTime() - startOfYear.getTime();
    const dayOfYear = Math.max(0, Math.floor(diffMs / 86400000));
    const startIdx = (dayOfYear * safeCount) % pool.length;

    const batch: T[] = [];
    for (let i = 0; i < safeCount; i++) {
        batch.push(pool[(startIdx + i) % pool.length]);
    }
    return batch;
}

export interface LearnerStats {
    xp: number;
    streak: number;
    lastActiveDate: string;
}

export function getLocalDateKey(date = new Date()): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Updates learner XP and consecutive-day streak cleanly.
 */
export function updateDailyStreakAndXp(
    prev: LearnerStats,
    xpDelta: number,
    date = new Date(),
): LearnerStats {
    const todayKey = getLocalDateKey(date);
    const yesterday = new Date(date);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getLocalDateKey(yesterday);

    let nextStreak = prev.streak;
    if (prev.lastActiveDate === todayKey) {
        nextStreak = Math.max(1, prev.streak);
    } else if (prev.lastActiveDate === yesterdayKey) {
        nextStreak = Math.max(1, prev.streak + 1);
    } else {
        nextStreak = 1;
    }

    return {
        xp: Math.max(0, prev.xp + xpDelta),
        streak: nextStreak,
        lastActiveDate: todayKey,
    };
}

export function getVocabularyLevel(xp: number): { label: string; emoji: string; nextXp: number } {
    if (xp >= 700) return { label: 'Oxford Master', emoji: '🏆', nextXp: 1000 };
    if (xp >= 300) return { label: 'Scholar', emoji: '🎓', nextXp: 700 };
    if (xp >= 100) return { label: 'Explorer', emoji: '📘', nextXp: 300 };
    return { label: 'Starter', emoji: '🌱', nextXp: 100 };
}

export type SrsReviewRating = 'again' | 'good' | 'easy';

export interface SrsProgressItem {
    intervalDays: number;
    nextReviewAt: number;
    reps: number;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Computes next spaced-repetition interval and timestamp for a review rating.
 */
export function computeNextSrsState(
    current: SrsProgressItem | undefined,
    rating: SrsReviewRating,
    nowMs = Date.now(),
): SrsProgressItem {
    if (rating === 'again') {
        return {
            intervalDays: 0,
            nextReviewAt: nowMs + 10 * 60 * 1000,
            reps: 0,
        };
    }

    const prevInterval = current?.intervalDays || 0;
    const prevReps = current?.reps || 0;
    let nextInterval = 1;

    if (rating === 'easy') {
        if (prevInterval <= 1) nextInterval = 3;
        else if (prevInterval <= 4) nextInterval = 7;
        else if (prevInterval <= 10) nextInterval = 21;
        else nextInterval = 45;
    } else {
        if (prevInterval === 0) nextInterval = 1;
        else if (prevInterval === 1) nextInterval = 3;
        else if (prevInterval <= 4) nextInterval = 7;
        else if (prevInterval <= 10) nextInterval = 21;
        else nextInterval = 30;
    }

    return {
        intervalDays: nextInterval,
        nextReviewAt: nowMs + nextInterval * ONE_DAY_MS,
        reps: prevReps + 1,
    };
}

/**
 * Returns valid word SNOs that are due for spaced-repetition review at `nowMs`.
 */
export function getDueSrsSnos(
    srsMap: Record<string, SrsProgressItem>,
    validSnos: Set<string>,
    nowMs = Date.now(),
): string[] {
    const due: string[] = [];
    for (const [sno, item] of Object.entries(srsMap)) {
        if (validSnos.has(sno) && item && typeof item.nextReviewAt === 'number' && item.nextReviewAt <= nowMs) {
            due.push(sno);
        }
    }
    return due;
}
