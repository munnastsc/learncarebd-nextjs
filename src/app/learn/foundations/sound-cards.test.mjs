import assert from 'node:assert/strict';
import test from 'node:test';
import { alphabet, cardKey, patterns, spellingHint } from './sound-cards.ts';

test('alphabet covers a to z once in order', () => {
  assert.deepEqual(alphabet.map(({ spelling }) => spelling).join(''), 'abcdefghijklmnopqrstuvwxyz');
});

test('cards have a distinct contrast and unique keys', () => {
  const cards = [...alphabet, ...patterns];
  assert.equal(new Set(cards.map(cardKey)).size, cards.length);
  for (const item of cards) {
    assert.ok(item.ipa && item.example && item.meaning && item.contrast);
    assert.notEqual(item.example, item.contrast);
  }
});

test('hints distinguish voiceless and voiced th and limit generalization', () => {
  const th = patterns.filter(({ spelling }) => spelling === 'th');
  assert.deepEqual(th.map(({ ipa }) => ipa), ['θ', 'ð']);
  assert.notEqual(spellingHint(th[0]), spellingHint(th[1]));
  assert.match(spellingHint(alphabet[0]), /অন্য শব্দে/);
});
