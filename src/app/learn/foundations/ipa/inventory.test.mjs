import assert from 'node:assert/strict';
import test from 'node:test';
import { checkIpaAnswer, ipaSounds } from './inventory.ts';

test('IPA inventory contains 24 consonants, 12 vowels and 8 diphthongs', () => {
  assert.equal(ipaSounds.length, 44);
  assert.deepEqual(['consonant', 'vowel', 'diphthong'].map(kind => ipaSounds.filter(sound => sound.kind === kind).length), [24, 12, 8]);
  assert.equal(new Set(ipaSounds.map(sound => sound.ipa)).size, 44);
  for (const sound of ipaSounds) assert.ok(sound.example && sound.word && sound.bangla && sound.place);
});

test('classifies consonants and vowel sounds in checkpoint', () => {
  ipaSounds.forEach((sound, index) => {
    assert.equal(checkIpaAnswer(index, 0), sound.kind === 'consonant');
    assert.equal(checkIpaAnswer(index, 1), sound.kind !== 'consonant');
  });
  assert.equal(checkIpaAnswer(-1, 0), false);
});
