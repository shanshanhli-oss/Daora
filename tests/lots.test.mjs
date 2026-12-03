import assert from 'node:assert/strict';
import test from 'node:test';
import { lots } from '../src/divination/data/lots.js';
import { civilDate, pickLot, shakeLot, todayLot } from '../src/divination/lots.js';

const banned = /凶|灾|祸|破财|[%％]|\b(?:energy|bad omen|accuracy|prediction)\b/i;

test('all 64 lots contain original verse and complete bilingual reading fields', () => {
  assert.deepEqual(lots.map(({ no }) => no), Array.from({ length: 64 }, (_, i) => i + 1));
  for (const lang of ['zh-Hans', 'en']) {
    assert.equal(new Set(lots.map((lot) => lot.title[lang])).size, 64);
    assert.equal(new Set(lots.map((lot) => lot.poem[lang].join('\n'))).size, 64);
    for (const lot of lots) {
      for (const field of ['title', 'image', 'grade', 'overall']) assert.ok(lot[field][lang].trim());
      for (const field of ['poem', 'plain']) {
        assert.equal(lot[field][lang].length, 4);
        assert.ok(lot[field][lang].every((line) => line.trim()));
      }
      for (const field of ['general', 'work', 'relationships', 'health', 'travel']) {
        assert.ok(lot.guidance[field][lang].trim());
      }
      assert.doesNotMatch(JSON.stringify(lot), banned);
    }
  }
});

test('date and question can seed a repeatable lot, with unseeded draws in range', () => {
  const seed = JSON.stringify(['2026-12-03', 'What should I consider?']);
  assert.equal(pickLot(seed), pickLot(seed));
  assert.ok(new Set(lots.map(({ no }) => pickLot(seed + no).no)).size > 20);
  assert.ok(lots.includes(pickLot()));
  assert.equal(civilDate(new Date(2026, 11, 3, 23, 59)), '2026-12-03');
});

test('the first shake keeps its lot and question until the next civil date', async () => {
  const map = new Map();
  const storage = { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
  const date = '2026-12-03';
  const first = await shakeLot(storage, { question: '  Can I begin?  ', date, seed: 'first' });
  assert.equal(first.created, true);
  const again = await shakeLot(storage, { question: 'A different question', date, seed: 'different' });
  assert.deepEqual(again, { ...first, created: false });
  assert.deepEqual(todayLot(storage, date), { date, no: first.no, question: 'Can I begin?', lot: first.lot });
  assert.equal(todayLot(storage, '2026-12-04'), null);
  assert.equal((await shakeLot(storage, { date: '2026-12-04' })).created, true);
  assert.equal(map.size, 1);
});

test('guidance in each lot is distinct from the overall reading and from the other fields', () => {
  for (const lang of ['zh-Hans', 'en']) {
    for (const lot of lots) {
      const fields = [
        lot.overall[lang],
        ...Object.values(lot.guidance).map((entry) => entry[lang]),
      ];
      assert.equal(new Set(fields).size, fields.length, `lot ${lot.no} ${lang}`);
      for (const text of Object.values(lot.guidance).map((entry) => entry[lang])) {
        assert.ok(!text.includes(lot.overall[lang]));
      }
    }
  }
});
