import assert from 'node:assert/strict';
import test from 'node:test';
import { letterClip, phonemeClip, recordingCredits, wordClip } from './audio.ts';

test('letter, phoneme and word recordings remain separate', () => {
  assert.equal(letterClip('a')?.src, '/foundation-recordings/letter-a.ogg');
  assert.equal(phonemeClip('əʊ')?.src, '/foundation-recordings/phoneme-ou.ogg');
  assert.equal(wordClip('boat').src, '/api/foundation-audio/word/boat');
  assert.notEqual(phonemeClip('əʊ')?.src, wordClip('boat').src);
});

test('missing recordings are not replaced with synthetic or guessed audio', () => {
  assert.equal(letterClip('b'), undefined);
  assert.equal(phonemeClip('θ'), undefined);
  assert.equal(recordingCredits.length, 3);
});
