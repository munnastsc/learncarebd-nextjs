import assert from 'node:assert/strict';
import test from 'node:test';
import { checkUnit, units } from './units.ts';

test('reading units are complete and answerable', () => {
  assert.equal(units.length, 11);
  for (const [index, unit] of units.entries()) {
    assert.equal(unit.choices.length, 3);
    assert.equal(new Set(unit.choices).size, 3);
    assert.equal(checkUnit(index, unit.answer), true);
    assert.equal(checkUnit(index, (unit.answer + 1) % 3), false);
  }
  assert.equal(checkUnit(99, 0), false);
});
