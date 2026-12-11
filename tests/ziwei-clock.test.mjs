import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ziweiFromClock, ZIWEI_ENGINE } from '../src/ziwei.js';
import { computeMingpan } from '../src/divination/bazi.js';

const lin = computeMingpan({ year: 1990, month: 6, day: 15, hour: 10, minute: 30, timeZone: 'Asia/Shanghai', ziRule: 'next_day', gender: '女' });
const today = new Date(2026, 11, 11);

test('iztro is pinned to exactly 2.5.7', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  assert.equal(pkg.dependencies.iztro, '2.5.7');
  assert.equal(ZIWEI_ENGINE.version, '2.5.7');
});

test('示例·林小姐 golden: fed from computeMingpan().clock, 命宫丑 太阳禄太阴科, 火六局', () => {
  const z = ziweiFromClock(lin.clock, '女', { today, baziYear: lin.chart.pillars.year });
  const ming = z.palaces.find((p) => p.name === '命宫');
  assert.equal(ming.branch, '丑');
  assert.deepEqual(ming.major.map((s) => s.name), ['太阳', '太阴']);
  assert.equal(z.fiveElementsClass, '火六局'); assert.equal(z.soul, '巨门'); assert.equal(z.body, '火星');
  assert.equal(z.palaces.length, 12);
  assert.ok(z.palaces.some((p) => p.name === '交友宫'), '仆役 shown as 交友宫');
  assert.equal(z.lateZi, false); assert.equal(z.yearBoundaryNote, false);
});

test('虚岁 大限 carry Gregorian years (lunar birth year + 虚岁 − 1); current 大限 and 流年 located', () => {
  const z = ziweiFromClock(lin.clock, '女', { today });
  for (const p of z.palaces) assert.equal(p.decadal.years[0], 1990 + p.decadal.range[0] - 1);
  const cur = z.palaces[z.decadalIndex];
  assert.ok(cur.decadal.years[0] <= 2026 && 2026 <= cur.decadal.years[1]);
  assert.ok(z.yearlyIndex >= 0 && z.yearlyIndex < 12);
});

test('晚子时 23:30 is cast as the next day 子时; 23:30 and next-day 00:30 give the same chart', () => {
  const late = ziweiFromClock('1990-06-15 23:30', '女', { today });
  const early = ziweiFromClock('1990-06-16 00:30', '女', { today });
  assert.equal(late.lateZi, true);
  assert.deepEqual(late.palaces.map((p) => p.major.map((s) => s.name).join()), early.palaces.map((p) => p.major.map((s) => s.name).join()));
});

test('立春 vs 正月初一: a birth between them flags the year-boundary note', () => {
  // 2024-02-08: after 立春 (Feb 4, 八字 甲辰) but before 春节 (Feb 10, lunar year still 癸卯)
  const z = ziweiFromClock('2024-02-08 09:00', '男', { today, baziYear: '甲辰' });
  assert.equal(z.lunarYearGz, '癸卯'); assert.equal(z.yearBoundaryNote, true);
});

test('闰月 uses 中分法: 闰二月 day 20 (2023-04-10) is a leap-month birth', () => {
  const z = ziweiFromClock('2023-04-10 10:00', '女', { today });
  assert.equal(z.isLeapMonth, true);
  assert.equal(z.rules.leap, '闰月十五日中分');
});

test('missing hour throws a coded error; missing gender withholds the chart', () => {
  assert.throws(() => ziweiFromClock('1990-06-15', '女'), (e) => e.code === 'unknown-hour');
  assert.equal(ziweiFromClock('1990-06-15 10:30', '').available, false);
});

test('示例·陈先生 / 周师傅 / 何师傅: every chart has 14 main stars across 12 palaces', () => {
  for (const [clock, g] of [['1985-03-08 07:20', '男'], ['1972-11-02 16:45', '男'], ['1968-08-19 21:10', '男']]) {
    const z = ziweiFromClock(clock, g, { today });
    assert.equal(z.palaces.flatMap((p) => p.major).length, 14, clock);
  }
});
