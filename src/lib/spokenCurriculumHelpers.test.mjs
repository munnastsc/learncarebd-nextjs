import test from 'node:test';
import assert from 'node:assert/strict';
import {
    buildScrambledTiles,
    checkTileSentence,
    checkTypedSentence,
    scoreSpokenMatch,
    isUnitAccessible,
    getCefrStats,
    buildPracticePool,
    getCurriculumTotals,
} from './spokenCurriculumHelpers.ts';
import {
    MATRIX_VERBS,
    TENSE_META_LIST,
    buildSvoTenseSentence,
} from './tenseMatrixData.ts';

test('buildScrambledTiles includes all words and checkTileSentence validates exact sentence', () => {
    const tiles = buildScrambledTiles('She speaks English.', ['are']);
    assert.equal(tiles.length, 4);
    assert.ok(tiles.includes('She'));
    assert.ok(tiles.includes('speaks'));
    assert.ok(tiles.includes('English'));
    assert.ok(tiles.includes('are'));

    assert.equal(checkTileSentence(['She', 'speaks', 'English'], 'She speaks English.'), true);
    assert.equal(checkTileSentence(['speaks', 'She', 'English'], 'She speaks English.'), false);
});

test('scoreSpokenMatch gives word-level breakdown and Bengali feedback', () => {
    const perfect = scoreSpokenMatch('I would like a cup of tea', 'I would like a cup of tea.');
    assert.equal(perfect.score, 100);
    assert.ok(perfect.wordResults.every(w => w.matched));

    const partial = scoreSpokenMatch('I want cup tea', 'I would like a cup of tea.');
    assert.ok(partial.score > 30 && partial.score < 80);
    assert.equal(partial.wordResults[0].matched, true);
    assert.equal(partial.wordResults[1].matched, false);
});

test('isUnitAccessible enforces free preview for trial users and unlocks all for subscribers', () => {
    assert.equal(isUnitAccessible({ isFreePreview: true }, true), true);
    assert.equal(isUnitAccessible({ isFreePreview: false }, true), false);
    assert.equal(isUnitAccessible({ isFreePreview: false }, false), true);
});

test('getCefrStats computes per-level and overall completion percentages', () => {
    const units = [
        { id: 'u1', level: 'A1' },
        { id: 'u2', level: 'A1' },
        { id: 'u3', level: 'A2' },
        { id: 'u4', level: 'C1' },
    ];
    const stats = getCefrStats(units, ['u1', 'u3']);
    assert.deepEqual(stats.A1, { total: 2, completed: 1, pct: 50 });
    assert.deepEqual(stats.A2, { total: 1, completed: 1, pct: 100 });
    assert.deepEqual(stats.C1, { total: 1, completed: 0, pct: 0 });
    assert.deepEqual(stats.ALL, { total: 4, completed: 2, pct: 50 });
});

test('checkTypedSentence accepts contractions and ignores punctuation', () => {
    assert.equal(checkTypedSentence("I'm not tired.", 'I am not tired'), true);
    assert.equal(checkTypedSentence("She doesn't know", 'She does not know.'), true);
    assert.equal(checkTypedSentence("They won't come", 'They will come'), false);
});

test('buildPracticePool respects trial access and getCurriculumTotals sums exercises', () => {
    const sampleUnits = [
        {
            id: 'u1', unitNumber: 1, level: 'A1', trackBadge: 'T', title: 'U1', titleBn: 'U1', subtitleBn: '',
            isFreePreview: true, deepLabHref: '/', deepLabLabel: 'L',
            vocab: [{ word: 'Go', ipa: '/gəʊ/', pos: 'verb', bn: 'যাওয়া', exampleEn: 'I go.', exampleBn: 'আমি যাই।' }],
            grammarGuide: { titleBn: '', formula: '', bnExplanation: '', bnVsEnOrder: '', commonMistakeBn: '' },
            tileBuilders: [{ promptBn: 'আমি যাই', targetEn: 'I go', hintBn: '' }],
            translations: [{ direction: 'bn-to-en', prompt: 'Q', options: ['A', 'B'], correctIndex: 0, explanationBn: '' }],
            speakingDrills: [{ contextBn: 'C', targetEn: 'I go.', targetBn: 'আমি যাই।', tipBn: '' }],
        },
        {
            id: 'u2', unitNumber: 2, level: 'B1', trackBadge: 'T', title: 'U2', titleBn: 'U2', subtitleBn: '',
            isFreePreview: false, deepLabHref: '/', deepLabLabel: 'L',
            vocab: [{ word: 'Wait', ipa: '/weɪt/', pos: 'verb', bn: 'অপেক্ষা', exampleEn: 'Wait here.', exampleBn: 'অপেক্ষা করো।' }],
            grammarGuide: { titleBn: '', formula: '', bnExplanation: '', bnVsEnOrder: '', commonMistakeBn: '' },
            tileBuilders: [{ promptBn: 'অপেক্ষা করো', targetEn: 'Wait here', hintBn: '' }],
            translations: [{ direction: 'fix-mistake', prompt: 'Q2', options: ['A', 'B'], correctIndex: 1, explanationBn: '' }],
            speakingDrills: [{ contextBn: 'C2', targetEn: 'Wait here.', targetBn: 'অপেক্ষা করো।', tipBn: '' }],
        },
    ];

    const trialPool = buildPracticePool(sampleUnits, true, 'ALL');
    assert.equal(trialPool.vocab.length, 1);
    assert.equal(trialPool.quizzes.length, 1);

    const proPool = buildPracticePool(sampleUnits, false, 'B1');
    assert.equal(proPool.vocab.length, 1);
    assert.equal(proPool.vocab[0].level, 'B1');

    const totals = getCurriculumTotals(sampleUnits);
    assert.equal(totals.units, 2);
    assert.equal(totals.totalExercises, 8);
});

test('buildSvoTenseSentence transforms only the verb slot accurately across 9/12 tenses', () => {
    const doVerb = MATRIX_VERBS.find(v => v.id === 'do');
    assert.ok(doVerb);
    assert.equal(TENSE_META_LIST.length, 12);
    assert.equal(TENSE_META_LIST.filter(t => t.isCore9).length, 9);

    assert.equal(buildSvoTenseSentence('I', doVerb, 'present_simple').fullEn, 'I do my work.');
    assert.equal(buildSvoTenseSentence('I', doVerb, 'present_continuous').fullEn, 'I am doing my work.');
    assert.equal(buildSvoTenseSentence('I', doVerb, 'present_perfect').fullEn, 'I have done my work.');
    assert.equal(buildSvoTenseSentence('I', doVerb, 'past_simple').fullEn, 'I did my work.');
    assert.equal(buildSvoTenseSentence('I', doVerb, 'past_continuous').fullEn, 'I was doing my work.');
    assert.equal(buildSvoTenseSentence('I', doVerb, 'future_simple').fullEn, 'I will do my work.');

    assert.equal(buildSvoTenseSentence('He', doVerb, 'present_simple').fullEn, 'He does my work.');
    assert.equal(buildSvoTenseSentence('He', doVerb, 'present_simple', 'negative').fullEn, "He doesn't do my work.");
    assert.equal(buildSvoTenseSentence('He', doVerb, 'past_simple', 'question').fullEn, 'Did he do my work?');
});
