import test from 'node:test';
import assert from 'node:assert/strict';
import { XIANTIAN_RING, TRIGRAMS } from '../src/divination/core.js';

test('Earlier Heaven ring proceeds clockwise from Qian with bottom-first lines', () => {
  assert.equal(XIANTIAN_RING.join(''), '乾巽坎艮坤震离兑');
  assert.deepEqual(
    XIANTIAN_RING.map((name) => TRIGRAMS[name].lines.join('')),
    ['111', '011', '010', '001', '000', '100', '101', '110'],
  );
});
