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
    phrasal_verb: { label: 'Phrasal Verb', labelBn: 'ফ্রেজাল ভার্ব', short: 'PHR V', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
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
