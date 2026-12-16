import assert from 'node:assert/strict';
import test from 'node:test';
import { checkAnswer, hasPassed, questions } from './lesson.ts';

test('checks each question and rejects incorrect or unknown answers', () => {
  assert.equal(checkAnswer(0, '1'), true);
  assert.equal(checkAnswer(0, '0'), false);
  assert.equal(checkAnswer(1, '2'), true);
  assert.equal(checkAnswer(1, '3'), false);
  assert.equal(checkAnswer(2, ' SAT '), true);
  assert.equal(checkAnswer(2, 'set'), false);
  assert.equal(checkAnswer(2, ''), false);
  assert.equal(checkAnswer(99, 'sat'), false);
});

test('requires every checkpoint answer to be correct', () => {
  assert.equal(hasPassed(questions.map(() => true)), true);
  assert.equal(hasPassed([true, true]), false);
  assert.equal(hasPassed([true, false, true]), false);
  assert.equal(hasPassed(Array(questions.length)), false);
});
