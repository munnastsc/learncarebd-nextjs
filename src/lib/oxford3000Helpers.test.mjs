import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePosTags, getVerbForms, getVerbImportanceRank } from './oxford3000Helpers.ts';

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
