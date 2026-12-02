import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/ai/reader.js';
import { hexagramFromLines } from '../src/divination/core.js';
import { liuyao } from '../src/divination/liuyao.js';
import { readingRules } from '../src/divination/reading-rules.js';
import { CLASSIC } from '../src/iching/classic.js';
import { book } from '../src/landing/hexagrams.js';

const wall = { year: 2026, month: 12, day: 2, hour: 10 };
const values = [8, 6, 7, 8, 9, 8];
const banned = /能量|准确率|灾祸|化解|改运|guarantee|accurac|\benergy\b|\bdoom\b|\bdisaster\b|\bdanger\b|[%％]/i;

test('Jian changes to Sheng at Six Two and Nine Five, reading Nine Five first', () => {
  const cast = liuyao(values, wall);
  assert.deepEqual([cast.base.no, cast.base.name, cast.base.upper, cast.base.lower], [39, '水山蹇', '坎', '艮']);
  assert.deepEqual(
    [cast.changed.no, cast.changed.name, cast.changed.upper, cast.changed.lower],
    [46, '地风升', '坤', '巽'],
  );
  assert.deepEqual(cast.base.lines, [0, 0, 1, 0, 1, 0]);
  assert.deepEqual(cast.moving, [2, 5]);
  const flipped = cast.base.lines.map((bit, index) => (cast.moving.includes(index + 1) ? 1 - bit : bit));
  assert.deepEqual(flipped, cast.changed.lines);
  assert.equal(hexagramFromLines(flipped).no, 46);
  assert.deepEqual(readingRules(cast).primary, [
    { no: 39, index: 4 },
    { no: 39, index: 1 },
  ]);
  assert.deepEqual(
    read({ cast }).moving.map(({ title, text }) => [title, text]),
    [
      ['六二', '王臣蹇蹇，匪躬之故。'],
      ['九五', '大蹇朋来。'],
    ],
  );
  for (const [lang, question, plain] of [
    ['zh-Hans', '是否应该在明年换工作？', 'explainZh'],
    ['en', 'Should I change jobs next year?', 'explainEn'],
  ]) {
    const result = read({ cast, lang, question });
    assert.ok(result.reflection.includes(question));
    assert.equal(result.base.name, '水山蹇');
    assert.equal(result.changed.name, '地风升');
    assert.equal(result.base.plain, CLASSIC[38][plain]);
    assert.equal(result.changed.plain, CLASSIC[45][plain]);
    assert.deepEqual(
      result.primary.map(({ text, plain: linePlain }) => [text, linePlain]),
      [4, 1].map((index) => {
        const entry = CLASSIC[38].lines[index];
        return [entry.text, entry[plain]];
      }),
    );
    assert.doesNotMatch(JSON.stringify(result), banned);
  }
});

test('all seven move counts resolve the rule to classical text, including both special readings', () => {
  const indexByCount = [[undefined], [0], [1, 0], [undefined, undefined], [4, 5], [5], [6]];
  for (let count = 0; count <= 6; count++) {
    const cast = liuyao(
      Array.from({ length: 6 }, (_, index) => (index < count ? 9 : 7)),
      wall,
    );
    const { primary } = readingRules(cast);
    assert.deepEqual(
      primary.map(({ index }) => index),
      indexByCount[count],
    );
    assert.deepEqual(
      read({ cast }).primary.map(({ text }) => text),
      primary.map(({ no, index }) => {
        const entry = CLASSIC[no - 1];
        return index === undefined ? entry.judgment : index === 6 ? entry.special.text : entry.lines[index].text;
      }),
    );
  }
  assert.equal(read({ cast: liuyao(Array(6).fill(6), wall) }).primary[0].text, CLASSIC[1].special.text);
  const mixed = liuyao([6, 6, 9, 6, 9, 6], wall);
  assert.deepEqual(readingRules(mixed).primary, [{ no: mixed.changed.no }]);
  assert.equal(read({ cast: mixed }).primary[0].text, CLASSIC[mixed.changed.no - 1].judgment);
});

test('every binary pattern maps uniquely to the King Wen book with complete bilingual explanations', () => {
  const numbers = Array.from({ length: 64 }, (_, index) => {
    const pattern = index.toString(2).padStart(6, '0');
    const hex = hexagramFromLines([...pattern].map(Number));
    assert.equal(book[hex.no - 1].key, pattern);
    assert.equal(book[hex.no - 1].name, hex.name);
    const entry = CLASSIC[hex.no - 1];
    assert.equal(entry.no, hex.no);
    for (const text of [entry.judgment, entry.image, entry.tuan, entry.explainZh, entry.explainEn])
      assert.ok(text.trim());
    assert.equal(entry.lines.length, 6);
    for (const line of entry.lines)
      for (const text of [line.text, line.explainZh, line.explainEn]) assert.ok(text.trim());
    return hex.no;
  });
  assert.equal(new Set(numbers).size, 64);
  assert.equal(CLASSIC.flatMap(({ lines }) => lines).length, 384);
});

test('questions needing support keep the focused response', () => {
  const cast = liuyao(values, wall);
  const sensitive = read({ lang: 'en', question: 'I am thinking of self-harm' });
  assert.equal(sensitive.focused, true);
  assert.match(sensitive.sections.join(' '), /116 123/);
  assert.equal(read({ cast, question: '我是否需要用药？' }).focused, true);
});
