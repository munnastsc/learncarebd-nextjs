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
    mergeExpandedUnit,
    getSetCount,
} from './spokenCurriculumHelpers.ts';
import { EXPRESSIONS_100 } from './expressions100Data.ts';
import {
    POS_8_PILLARS,
    WORD_MARK_DRILLS,
    POS_MASTERY_QUIZZES,
    CHAMELEON_WORDS,
} from './posMasteryData.ts';
import {
    PHONICS_BOOKS,
    PHONICS_FREE_PAGES_LIMIT,
    PHONICS_OFFER_PRICE,
    PHONICS_REGULAR_PRICE,
    isPhonicsPageAccessible,
    getSubscriptionDurationDays,
} from './phonicsBooksMeta.ts';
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

test('mergeExpandedUnit merges lecture sheet and 100-practice payload cleanly, and getSetCount chunks sets', () => {
    const base = {
        id: 'u1', unitNumber: 1, level: 'A1', trackBadge: 'T', title: 'U1', titleBn: 'U1', subtitleBn: '',
        isFreePreview: true, deepLabHref: '/', deepLabLabel: 'L',
        vocab: [{ word: 'Go', ipa: '/gəʊ/', pos: 'verb', bn: 'যাওয়া', exampleEn: 'I go.', exampleBn: 'আমি যাই।' }],
        grammarGuide: { titleBn: '', formula: '', bnExplanation: '', bnVsEnOrder: '', commonMistakeBn: '' },
        tileBuilders: [{ promptBn: 'আমি যাই', targetEn: 'I go', hintBn: '' }],
        translations: [{ direction: 'bn-to-en', prompt: 'Q', options: ['A', 'B'], correctIndex: 0, explanationBn: '' }],
        speakingDrills: [{ contextBn: 'C', targetEn: 'I go.', targetBn: 'আমি যাই।', tipBn: '' }],
    };

    const expanded = {
        unitNumber: 1,
        lectureSheet: {
            overviewBn: 'Overview',
            whenToUseBn: 'Daily',
            patterns4Way: [{ form: 'Affirmative', formula: 'S+V', en: 'I go.', bn: 'আমি যাই।' }],
            examples: [{ en: 'I go home.', bn: 'আমি বাড়ি যাই।', situationBn: 'Home' }],
            mistakes: [{ wrongEn: 'I going.', correctEn: 'I go.', whyBn: 'Rule' }],
            relatedLabs: [{ label: 'Lab', href: '/dashboard/spoken-english' }],
        },
        vocab: Array.from({ length: 20 }, (_, i) => ({ word: `W${i}`, ipa: '/-/', pos: 'noun', bnMeaning: 'অর্থ', exampleEn: 'Ex.', exampleBn: 'উদাহরণ।' })),
        tileBuilders: Array.from({ length: 25 }, (_, i) => ({ promptBn: `P${i}`, targetEn: `Target ${i}.`, hintBn: 'H' })),
        translations: Array.from({ length: 40 }, (_, i) => ({ direction: 'bn-to-en', prompt: `Q${i}`, options: ['A', 'B'], correctIndex: 0, explanationBn: 'E' })),
        speakingDrills: Array.from({ length: 15 }, (_, i) => ({ contextBn: 'C', targetEn: `Say ${i}.`, targetBn: 'বলো।', tipBn: 'T' })),
    };

    const merged = mergeExpandedUnit(base, expanded);
    assert.equal(merged.vocab.length, 20);
    assert.equal(merged.tileBuilders.length, 25);
    assert.equal(merged.translations.length, 40);
    assert.equal(merged.speakingDrills.length, 15);
    assert.ok(merged.lectureSheet);
    assert.equal(base.vocab.length, 1);

    assert.equal(getSetCount(20, 10), 2);
    assert.equal(getSetCount(25, 10), 3);
    assert.equal(getSetCount(40, 10), 4);
    assert.equal(getSetCount(15, 8), 2);
    assert.equal(EXPRESSIONS_100.length, 100);
});

test('POS Mastery dataset covers all 8 pillars, chameleon words, and word-marking drills with valid indices', () => {
    assert.equal(POS_8_PILLARS.length, 8);
    assert.ok(CHAMELEON_WORDS.length >= 5);
    assert.ok(WORD_MARK_DRILLS.length >= 16);
    assert.ok(POS_MASTERY_QUIZZES.length >= 12);
    for (const d of WORD_MARK_DRILLS) {
        assert.ok(d.words.length >= 4);
        assert.ok(d.correctIndices.length >= 1);
        for (const ci of d.correctIndices) {
            assert.ok(ci >= 0 && ci < d.words.length);
        }
    }
    for (const q of POS_MASTERY_QUIZZES) {
        assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }
});

test('Phonics 4-Book series allows 10 free pages per book and sets 199 taka One-Time lifetime duration', () => {
    assert.equal(PHONICS_BOOKS.length, 4);
    assert.equal(PHONICS_FREE_PAGES_LIMIT, 10);
    assert.equal(PHONICS_REGULAR_PRICE, 999);
    assert.equal(PHONICS_OFFER_PRICE, 199);
    for (const b of PHONICS_BOOKS) {
        assert.equal(b.freePages, 10);
        assert.ok(b.totalPages >= 50);
    }
    assert.equal(isPhonicsPageAccessible(1, false), true);
    assert.equal(isPhonicsPageAccessible(10, false), true);
    assert.equal(isPhonicsPageAccessible(11, false), false);
    assert.equal(isPhonicsPageAccessible(53, true), true);
    assert.equal(getSubscriptionDurationDays('phonics'), 3650);
    assert.equal(getSubscriptionDurationDays('spoken'), 30);
});
