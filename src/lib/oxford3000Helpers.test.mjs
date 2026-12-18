import test from 'node:test';
import assert from 'node:assert/strict';
import {
    parsePosTags,
    getVerbForms,
    getVerbImportanceRank,
    classifyWordTopics,
    selectDemoWords,
    buildWordConversation,
    getDailyWords,
    updateDailyStreakAndXp,
    getVocabularyLevel,
    computeNextSrsState,
    getDueSrsSnos,
} from './oxford3000Helpers.ts';

test('parsePosTags parses single and multi-POS CSV strings cleanly', () => {
    assert.deepEqual(parsePosTags('(n)'), { posList: ['noun'], primaryPos: 'noun' });
    assert.deepEqual(parsePosTags('(n)/v'), { posList: ['noun', 'verb'], primaryPos: 'noun' });
    assert.deepEqual(parsePosTags('(phr. v)'), { posList: ['phrasal_verb'], primaryPos: 'phrasal_verb' });
    assert.deepEqual(parsePosTags('(prep/adv)'), { posList: ['preposition', 'adverb'], primaryPos: 'preposition' });
    assert.deepEqual(parsePosTags('(m.v)'), { posList: ['verb'], primaryPos: 'verb' });
});

test('getVerbForms generates accurate irregular and regular conjugations', () => {
    assert.deepEqual(getVerbForms('Abandon'), {
        v1: 'Abandon',
        v2: 'abandoned',
        v3: 'abandoned',
        vIng: 'abandoning',
        vS: 'abandons',
    });
    assert.deepEqual(getVerbForms('Go'), {
        v1: 'Go',
        v2: 'went',
        v3: 'gone',
        vIng: 'going',
        vS: 'goes',
    });
    assert.deepEqual(getVerbForms('Study'), {
        v1: 'Study',
        v2: 'studied',
        v3: 'studied',
        vIng: 'studying',
        vS: 'studies',
    });
});

test('getVerbImportanceRank ranks core verbs ahead of secondary n/v forms', () => {
    const coreRank = getVerbImportanceRank('Achieve', 'verb', ['verb']);
    const secondaryRank = getVerbImportanceRank('Zip', 'noun', ['noun', 'verb']);
    assert.ok(coreRank < secondaryRank);
});

test('classifyWordTopics classifies words into accurate topic keys', () => {
    const topics1 = classifyWordTopics('Doctor', 'ডাক্তার', 'She works at a city hospital.');
    assert.ok(topics1.includes('health_body'));
    const topics2 = classifyWordTopics('Breakfast', 'সকালের নাশতা', 'I cook healthy food every morning.');
    assert.ok(topics2.includes('food_dining'));
});

test('selectDemoWords prioritizes curated showcase words and caps at limit', () => {
    const sample = Array.from({ length: 26 }, (_, i) => ({ word: `sample-${String.fromCharCode(97 + i)}` }));
    sample.push({ word: 'Speak' }, { word: 'Achieve1' }, { word: 'Achieve2' }, { word: 'Doctor' });
    const demo = selectDemoWords(sample, 20);
    assert.equal(demo.length, 20);
    assert.equal(demo[0].word, 'Achieve1');
    assert.equal(demo[1].word, 'Speak');
    assert.equal(demo[2].word, 'Doctor');
    assert.equal(demo.filter(w => w.word.startsWith('Achieve')).length, 1);
});

test('buildWordConversation generates 2-line A/B conversations with Bangla translations', () => {
    const conv1 = buildWordConversation('Announce', 'ঘোষণা করা', 'The school announced a holiday.', 'স্কুলটি ছুটির ঘোষণা করলো।', 'verb', ['education_study']);
    assert.equal(conv1.lines.length, 2);
    assert.equal(conv1.lines[0].speaker, 'A');
    assert.equal(conv1.lines[1].speaker, 'B');
    assert.ok(conv1.lines[1].en.toLowerCase().includes('announced'));

    const conv2 = buildWordConversation('Customword', 'নমুনা', 'Can you help me today?', 'আজ কি তুমি আমাকে সাহায্য করতে পারবে?', 'noun', ['work_business']);
    assert.equal(conv2.lines[0].en, 'Can you help me today?');
    assert.equal(conv2.lines[1].speaker, 'B');
});

test('getDailyWords returns a deterministic daily slice of requested count', () => {
    const items = Array.from({ length: 25 }, (_, i) => `w${i}`);
    const dayA = getDailyWords(items, 10, new Date(2026, 11, 18));
    const dayASame = getDailyWords(items, 10, new Date(2026, 11, 18));
    const dayB = getDailyWords(items, 10, new Date(2026, 11, 19));
    assert.equal(dayA.length, 10);
    assert.deepEqual(dayA, dayASame);
    assert.notDeepEqual(dayA, dayB);
});

test('updateDailyStreakAndXp increments streak across consecutive days and upgrades level', () => {
    const d1 = new Date(2026, 11, 18);
    const d2 = new Date(2026, 11, 19);
    const dGap = new Date(2026, 11, 22);

    const s1 = updateDailyStreakAndXp({ xp: 90, streak: 0, lastActiveDate: '' }, 20, d1);
    assert.equal(s1.streak, 1);
    assert.equal(s1.xp, 110);
    assert.equal(getVocabularyLevel(s1.xp).label, 'Explorer');

    const s2 = updateDailyStreakAndXp(s1, 10, d2);
    assert.equal(s2.streak, 2);

    const sGap = updateDailyStreakAndXp(s2, 5, dGap);
    assert.equal(sGap.streak, 1);
});

test('computeNextSrsState schedules intervals and getDueSrsSnos finds due items', () => {
    const now = 1_700_000_000_000;
    const good1 = computeNextSrsState(undefined, 'good', now);
    assert.equal(good1.intervalDays, 1);
    assert.equal(good1.reps, 1);

    const good2 = computeNextSrsState(good1, 'good', now);
    assert.equal(good2.intervalDays, 3);

    const easy1 = computeNextSrsState(undefined, 'easy', now);
    assert.equal(easy1.intervalDays, 3);

    const again = computeNextSrsState(good2, 'again', now);
    assert.equal(again.intervalDays, 0);
    assert.equal(again.reps, 0);

    const due = getDueSrsSnos(
        {
            '1': { intervalDays: 1, nextReviewAt: now - 1000, reps: 1 },
            '2': { intervalDays: 3, nextReviewAt: now + 50_000, reps: 2 },
            '999': { intervalDays: 1, nextReviewAt: now - 1000, reps: 1 },
        },
        new Set(['1', '2']),
        now,
    );
    assert.deepEqual(due, ['1']);
});
