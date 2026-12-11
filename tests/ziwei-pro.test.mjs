import assert from 'node:assert/strict';
import test from 'node:test';
import { ziweiFromClock, douJun } from '../src/ziwei.js';

const today = new Date(2026, 11, 11);
const z = ziweiFromClock('1990-06-15 09:30', '女', { today, cursorDate: today });

test('fixture 1990-05-17 辰时 女: 命宫丑 身宫酉 火六局 命主巨门 身主火星; 生年(庚)四化 太阳禄 武曲权 太阴科 天同忌', () => {
  const g = ziweiFromClock('1990-05-17 07:30', '女', { today });
  assert.equal(g.palaces.find((p) => p.name === '命宫').branch, '丑'); assert.equal(g.palaces.find((p) => p.isBody).branch, '酉');
  assert.deepEqual([g.fiveElementsClass, g.soul, g.body], ['火六局', '巨门', '火星']);
  assert.deepEqual(Object.fromEntries(g.birthMutagen.map((m) => [m.mutagen, m.star])), { 禄: '太阳', 权: '武曲', 科: '太阴', 忌: '天同' });
});

test('7-level brightness on main stars; four 十二神 sets, 小限 ages, one 来因宫 per chart', () => {
  const levels = new Set(['庙', '旺', '得', '利', '平', '不', '陷', '']);
  for (const p of z.palaces) {
    for (const s of p.major) assert.ok(levels.has(s.brightness), s.name + s.brightness);
    for (const k of ['changsheng', 'boshi', 'suiqian', 'jiangqian']) assert.ok(p.gods[k], k);
    assert.ok(p.ages.length >= 5);
  }
  assert.equal(z.palaces.filter((p) => p.isOriginal).length, 1);
  assert.equal(new Set(z.palaces.map((p) => p.gods.changsheng)).size, 12);
});

test('飞化: every palace flies 禄权科忌 from its own 宫干; 自化 markers match', () => {
  for (const p of z.palaces) { assert.equal(p.flies.length, 4, p.name); for (const m of p.selfMutagen) assert.ok(p.flies.some((f) => f.mutagen === m && f.to === p.name), `${p.name} 自化${m}`); }
});

test('layers via horoscope(): 大限/小限/流年/流月/流日 with their 四化', () => {
  for (const k of ['decadal', 'age', 'yearly', 'monthly', 'daily']) { assert.ok(z.layers[k], k); assert.equal(z.layers[k].mutagen.length, 4, k); }
  assert.equal(z.layers.yearly.stem + z.layers.yearly.branch, '丙午');
  assert.equal(z.layers.age.nominalAge, 37);
});

test('斗君 helper: year branch as 正月, back to the birth month, forward to the hour', () => {
  assert.equal(douJun(0, 1, 0), '子'); assert.equal(douJun(0, 5, 4), '子'); assert.equal(douJun(0, 5, 5), '丑');
  assert.equal(douJun(0, 12, 0), '丑'); assert.equal(douJun(6, 3, 2), '午'); assert.equal(douJun(0, 2, 0), '亥');
  assert.equal(z.ziDouJun.branch, douJun(0, z.lunarMonth, z.hourIdx));
});

test('Pass 15 rules still hold: 晚子时 next day, 闰月 中分', () => {
  assert.equal(ziweiFromClock('1990-06-15 23:30', '女', { today }).lateZi, true);
  const leap = ziweiFromClock('2023-04-10 10:00', '女', { today }); assert.equal(leap.isLeapMonth, true); assert.equal(leap.lunarMonth, 3, '闰二月二十 counts into 三月');
});
