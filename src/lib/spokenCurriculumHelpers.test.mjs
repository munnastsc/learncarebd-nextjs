import test from 'node:test';
import assert from 'node:assert/strict';
import {
    buildScrambledTiles,
    checkTileSentence,
    scoreSpokenMatch,
    isUnitAccessible,
    getCefrStats,
} from './spokenCurriculumHelpers.ts';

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
