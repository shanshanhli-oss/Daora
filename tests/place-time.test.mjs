import assert from 'node:assert/strict';
import test from 'node:test';
import { computeMingpan } from '../src/divination/bazi.js';
import { placeTime } from '../src/platform/place-time.js';

// Synthetic clock readings for testing time-zone rules.
const london = ['伦敦', 'London'];
const beijing = ['北京', 'Beijing'];
const newYork = ['纽约', 'New York'];
const examples = [
  ['Europe/London', '1990-06-15', '05:27', london, 'BST, UTC+1', '12:27'],
  ['Europe/London', '1990-01-15', '05:27', london, 'GMT, UTC+0', '13:27'],
  ['Europe/London', '1970-01-15', '05:27', london, 'BST, UTC+1', '12:27'],
  ['Europe/London', '1970-07-15', '05:27', london, 'BST, UTC+1', '12:27'],
  ['Europe/London', '1947-07-15', '05:27', london, 'BDST, UTC+2', '11:27'],
  ['Europe/Paris', '1990-06-15', '05:27', ['巴黎', 'Paris'], 'CEST, UTC+2', '11:27'],
  ['Europe/Berlin', '1990-01-15', '05:27', ['柏林', 'Berlin'], 'CET, UTC+1', '12:27'],
  ['Asia/Shanghai', '1990-06-15', '10:30', beijing, 'UTC+9', '09:30'],
  ['Asia/Shanghai', '1988-07-20', '00:20', ['大连', 'Dalian'], 'UTC+9', '23:20', -1],
  ['Asia/Urumqi', '1990-06-15', '10:30', ['乌鲁木齐', 'Ürümqi'], 'UTC+6', '12:30'],
  ['America/New_York', '2000-07-15', '18:30', newYork, 'UTC−4', '06:30', 1],
  ['America/New_York', '2000-01-15', '05:30', newYork, 'UTC−5', '18:30'],
  ['America/Los_Angeles', '2000-07-15', '05:30', ['洛杉矶', 'Los Angeles'], 'UTC−7', '20:30'],
  ['Australia/Sydney', '2000-01-15', '01:30', ['悉尼', 'Sydney'], 'UTC+11', '22:30', -1],
  ['Asia/Kolkata', '2000-01-15', '05:30', ['加尔各答', 'Kolkata'], 'UTC+5:30', '08:00'],
];

function reading(timeZone, date, time, dstChoice) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return computeMingpan({ year, month, day, hour, minute, timeZone, dstChoice, xinjiangClock: 'local' });
}

function assertLabels(result, time, [zh, en], offset, hhmm, dayShift = 0) {
  const zhDay = { '-1': '（前一日）', 0: '', 1: '（次日）' }[dayShift];
  const enDay = { '-1': ' (previous day)', 0: '', 1: ' (next day)' }[dayShift];
  assert.equal(result.hhmm, hhmm);
  assert.equal(result.dayShift, dayShift);
  assert.equal(result.zh, `出生地时间 ${time} · ${zh} (${offset}) → 北京时间 ${hhmm} (UTC+8)${zhDay}`);
  assert.equal(result.en, `Birth-place time ${time} · ${en} (${offset}) → Beijing time ${hhmm} (UTC+8)${enDay}`);
}

for (const [tz, date, time, place, offset, hhmm, dayShift] of examples) {
  test(`fixed Beijing time for ${tz} on ${date} at ${time}`, () => {
    const stamp = reading(tz, date, time);
    assert.equal(stamp.status, 'unique');
    const result = placeTime({ date, time, place }, stamp);
    assertLabels(result, time, place, offset, hhmm, dayShift);
    assert.equal(result.chinaDst, tz === 'Asia/Shanghai');
  });
}

test('a clock gap and unknown birth time omit the conversion', () => {
  const gap = reading('America/New_York', '2024-03-10', '02:30');
  assert.equal(gap.status, 'nonexistent');
  assert.equal(placeTime({ date: '2024-03-10', time: '02:30', place: newYork }, gap), null);
  assert.equal(placeTime({ unknownTime: true }, null), null);
});

test('an overlap follows the chart’s selected interpretation', () => {
  const date = '2024-11-03';
  const time = '01:30';
  for (const [choice, offset, expected] of [['earlier', 'UTC−4', '13:30'], ['later', 'UTC−5', '14:30']]) {
    const stamp = reading('America/New_York', date, time, choice);
    assert.equal(stamp.status, 'ambiguous');
    assertLabels(placeTime({ date, time, place: newYork }, stamp), time, newYork, offset, expected);
  }
});
