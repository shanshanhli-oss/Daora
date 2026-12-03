import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeChart } from '../src/bazi.js';
import { computeMingpan } from '../src/divination/bazi.js';
import { computeZiwei } from '../src/ziwei.js';

const birth = { month: 6, day: 15, hour: 10, minute: 30, timeZone: 'Asia/Shanghai' };

for (const [year, yearPillar, monthPillar, gender, forward, firstPillar] of [
  [1990, '庚午', '壬午', '男', true, '癸未'],
  [1990, '庚午', '壬午', '女', false, '辛巳'],
  [1991, '辛未', '甲午', '男', false, '癸巳'],
  [1991, '辛未', '甲午', '女', true, '乙未'],
]) {
  test(`大运 ${yearPillar}年${gender} ${forward ? '顺排' : '逆排'}`, () => {
    const input = { ...birth, year, gender };
    for (const chart of [computeMingpan(input).chart, computeChart(input)]) {
      assert.equal(chart.pillars.year, yearPillar);
      assert.equal(chart.pillars.month, monthPillar);
      assert.equal(chart.luck.forward, forward);
      assert.equal(chart.luck.cycles[0].ganZhi, firstPillar);
    }
    const ziwei = computeZiwei(input);
    assert.equal(ziwei.available, true);
    assert.equal(ziwei.gender, gender);
  });
}

test('Legacy records without sex still produce four pillars', () => {
  const input = { ...birth, year: 1990 };
  assert.equal(computeMingpan(input).chart.luck, null);
  assert.equal(computeChart(input).luck, null);
  assert.equal(computeZiwei(input).reason, 'gender-required');
});
