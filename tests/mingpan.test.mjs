import test from 'node:test';
import assert from 'node:assert/strict';
import { Solar } from 'lunar-javascript';
import { computeMingpan, palaces } from '../src/divination/bazi.js';
import { dayunCurve } from '../src/divination/dayun.js';
import { meridianSeconds } from '../src/divination/meridian.js';
import { clockReassurance, comparisonLine, gapCopy, startCopy, ukClockNote } from '../src/divination/clock-copy.js';
import fixtures from './divination/mingpan-golden.json' with { type: 'json' };

const { CASES, QY, NEAR, PAL, FOOT, MISS, NOTE, E1, E2 } = fixtures;
const input = ([year, month, day, hour, minute], timeZone, extra = {}) => ({
  year,
  month,
  day,
  hour,
  minute,
  timeZone,
  ...extra,
});
const pillars = (chart) => Object.values(chart.pillars).join(' ');
const gender = (n) => (n === 1 ? '男' : '女');
const shanghai = 'Asia/Shanghai';
const london = 'Europe/London';
const chen = () => computeMingpan(input([1995, 2, 4, 15, 19], shanghai, { gender: '男' }));
const jingzhe = () => computeMingpan(input([1998, 3, 6, 2, 52], shanghai, { gender: '女' }));

for (const [label, wall, timeZone, status, expected] of CASES) {
  test(label, () => {
    const same = computeMingpan(input(wall, timeZone));
    const next = computeMingpan(input(wall, timeZone, { ziRule: 'next_day' }));
    assert.equal(same.status, status === 'ok' ? 'unique' : status);
    assert.equal(same.readings.length, status === 'nonexistent' ? 2 : expected.length);
    assert.deepEqual(
      expected.map((_, i) => [
        same.readings[i].standard,
        pillars(same.readings[i].chart),
        pillars(next.readings[i].chart),
      ]),
      expected,
    );
  });
}
for (const [label, wall, timeZone, sex, term, years, months, days, hours, start] of QY) {
  test(label, () => {
    const { luck } = computeMingpan(input(wall, timeZone, { gender: gender(sex) })).chart;
    assert.deepEqual(
      [luck.term, luck.years, luck.months, luck.days, luck.hours, luck.start],
      [term, years, months, days, hours, start],
    );
  });
}
for (const [label, wall, timeZone, sex, term, delta, main, other, start, altStart, changed] of NEAR) {
  test(label, () => {
    const result = computeMingpan(input(wall, timeZone, { gender: gender(sex) }));
    assert.equal(result.near.name, term);
    assert.ok(Math.abs(result.near.minutes - delta) < 0.11);
    assert.deepEqual(
      [pillars(result.chart), pillars(result.alternate), result.chart.luck.start, result.alternate.luck.start],
      [main, other, start, altStart],
    );
    assert.deepEqual(
      result.near.changes,
      changed.map((i) => ['year', 'month'][i]),
    );
  });
}
test('林小姐 is outside the solar-term window', () => {
  assert.equal(computeMingpan(input([1990, 6, 15, 10, 30], shanghai)).alternate, null);
});
test('longitude affects the day and hour path alone', () => {
  const wall = input([1998, 3, 5, 18, 50], london, { gender: '女', longitude: -74 });
  const a = computeMingpan(wall);
  const b = computeMingpan({ ...wall, useTrueSolar: true });
  assert.equal(b.near.instant, a.near.instant);
  assert.equal(b.chart.luck.start, a.chart.luck.start);
  assert.equal(b.chart.pillars.month, a.chart.pillars.month);
  assert.notEqual(b.chart.pillars.hour, a.chart.pillars.hour);
});
for (const [label, side, expected] of PAL) {
  test(label, () => {
    const result = chen();
    const chart = side === 'main' ? result.chart : result.alternate;
    assert.deepEqual([chart.zodiac, chart.taiyuan, chart.minggong, ...Object.values(chart.naYin)], expected);
  });
}
test('generic palaces agree with the independent lunar-javascript implementation on 600 deterministic moments', () => {
  let seed = 25;
  for (let i = 0; i < 600; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const date = new Date(Date.UTC(1930, 0, 1) + (seed % (60 * 24 * 365 * 90)) * 60000);
    const eight = Solar.fromYmdHms(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      date.getUTCDate(),
      date.getUTCHours(),
      date.getUTCMinutes(),
      0,
    )
      .getLunar()
      .getEightChar();
    const result = palaces({
      year: eight.getYear(),
      month: eight.getMonth(),
      day: eight.getDay(),
      hour: eight.getTime(),
    });
    assert.deepEqual([result.taiyuan, result.minggong], [eight.getTaiYuan(), eight.getMingGong()]);
  }
});
test('立春 comparison uses the ruled Chinese copy', () => assert.equal(comparisonLine(chen(), false), E1));
test('other-节 comparison uses the ruled Chinese copy', () => assert.equal(comparisonLine(jingzhe(), false), E2));
test('English 立春 comparison mentions the animal sign and the other term identifies the month', () => {
  assert.match(comparisonLine(chen(), true), /animal sign/);
  assert.match(comparisonLine(jingzhe(), false), /甲寅 ↔ 乙卯/);
});
test('short starting age displays in hours, with no zero-length calendar breakdown', () => {
  assert.equal(startCopy(chen().chart.luck, false, false), '出生后不到 1 天起运（约 12 小时）');
  assert.match(startCopy(jingzhe().chart.luck, false, false), /交运/);
});
for (const [label, wall, zone, ziRule, expected] of FOOT) {
  test(label, () => {
    const result = computeMingpan(input(wall, zone, { ziRule }));
    assert.equal(result.status, 'ambiguous');
    assert.ok(clockReassurance(result, false).startsWith(expected));
    assert.ok(clockReassurance(result, true));
  });
}
for (const [label, wall, zone, expectedPillars, expectedCopy] of MISS) {
  test(label, () => {
    const result = computeMingpan(input(wall, zone));
    assert.equal(result.status, 'nonexistent');
    assert.deepEqual(
      result.readings.map(({ chart }) => pillars(chart)),
      expectedPillars,
    );
    assert.equal(clockReassurance(result, false), expectedCopy);
  });
}
test('gap copy offers the standard-time interpretation gently', () => {
  assert.match(gapCopy.zh, /可能是按标准时写的/);
  assert.match(gapCopy.en, /may have been written in standard time/);
});
test('1970 clock experiment uses GMT for the hour pillar', () => {
  const wall = [1969, 7, 15, 15, 30];
  assert.equal(computeMingpan(input(wall, london)).chart.pillars.hour, '乙未');
  assert.equal(computeMingpan(input(wall, 'UTC')).chart.pillars.hour, '丙申');
});
test('UK note distinguishes double summer time, year-round shift and ordinary BST', () => {
  for (const [wall, zh, en] of NOTE) {
    const result = computeMingpan(input(wall, london));
    assert.equal(ukClockNote(result, false), zh ?? '');
    assert.equal(ukClockNote(result, true), en ?? '');
  }
});
test('English other-term comparison identifies the solar term by pinyin', () => {
  assert.match(comparisonLine(jingzhe(), true), /Jīngzhé/);
  assert.doesNotMatch(comparisonLine(jingzhe(), true), /Lìchūn/);
});
test('49th case: non-立春 comparator holds direction and annual cycles fixed', () => {
  const result = jingzhe();
  assert.equal(comparisonLine(result, false), E2);
  assert.deepEqual(result.near.changes, ['month']);
  assert.equal(result.chart.luck.forward, result.alternate.luck.forward);
  assert.notEqual(result.chart.taiyuan, result.alternate.taiyuan);
  assert.deepEqual([result.chart.naYin.month, result.alternate.naYin.month], ['大溪水', '大溪水']);
});

const eras = [
  ['Asia/Kuala_Lumpur', '1980-01-01', '1982-01-01', 27000, 28800],
  ['Asia/Singapore', '1980-01-01', '1982-01-01', 27000, 28800],
  ['Europe/Paris', '1939-01-01', '1950-01-01', 0, 3600],
  ['Europe/Madrid', '1939-01-01', '1950-01-01', 0, 3600],
  ['Asia/Seoul', '1957-01-01', '1962-01-01', 30600, 32400],
  ['Europe/Moscow', '1925-01-01', '2012-01-01', 7200, 14400],
  ['Europe/Moscow', '2014-01-01', '2015-01-01', 14400, 10800],
  ['Europe/Amsterdam', '1930-01-01', '1950-01-01', 1172, 3600],
  ['Europe/London', '1944-01-01', '1970-01-01', 0, 0],
];
for (const [zone, earlier, later, earlierSeconds, laterSeconds] of eras) {
  test(`historical meridian · ${zone} ${earlier} → ${later}`, () => {
    assert.equal(meridianSeconds(zone, Date.parse(earlier)), earlierSeconds);
    assert.equal(meridianSeconds(zone, Date.parse(later)), laterSeconds);
  });
}
test('Xinjiang defaults to Beijing time, permits UTC+6, and calculates solar time from UTC', () => {
  const wall = input([2000, 6, 15, 10, 30], 'Asia/Urumqi', { longitude: 87.6168 });
  const beijing = computeMingpan(wall);
  const xinjiang = computeMingpan({ ...wall, xinjiangClock: 'local' });
  const solar = computeMingpan({ ...wall, useTrueSolar: true });
  assert.equal(beijing.timeZone, shanghai);
  assert.equal(beijing.instant, Date.parse('2000-06-15T02:30:00Z'));
  assert.equal(xinjiang.instant, Date.parse('2000-06-15T04:30:00Z'));
  assert.equal(xinjiang.meridian, 21600);
  assert.equal(solar.clock, '2000-06-15 08:20');
});
test('unknown time withholds the hour and suppresses the precise start date in the copy', () => {
  const result = computeMingpan(input([1990, 6, 15, 10, 30], shanghai, { unknownTime: true, gender: '女' }));
  assert.equal(result.chart.pillars.hour, null);
  assert.equal(result.chart.minggong, null);
  assert.doesNotMatch(startCopy(result.chart.luck, true, false), /交运|1993/);
});
test('Huizhou onboarding sample retains its computed pillars', () => {
  assert.equal(pillars(computeMingpan(input([1990, 8, 16, 6, 8], shanghai)).chart), '庚午 甲申 癸丑 乙卯');
});
test('Southern Hemisphere keeps the same solar-term seasons', () => {
  const result = computeMingpan(input([2018, 11, 4, 12, 30], 'America/Sao_Paulo'));
  assert.equal(result.chart.pillars.month, '壬戌');
  assert.equal(result.standard, '2018-11-04 11:30');
});
test('ten cycle cards have bounded curve coordinates', () => {
  const points = dayunCurve(chen().chart);
  assert.equal(points.length, 10);
  assert.ok(points.flat().every((value) => Math.abs(value) <= 1.25));
});

test('林小姐 curve matches the ruled first-half and second-half reference points', () => {
  const { chart } = computeMingpan(input([1990, 6, 15, 10, 30], shanghai, { gender: '女' }));
  const expected = [
    [0.68, 0.25],
    [0.92, 0.82],
    [0.95, -0.45],
    [0.49, -0.19],
    [0.04, 0.76],
    [-0.12, 0.37],
    [-0.54, -0.27],
    [-0.63, 0.53],
    [0.3, 0.7],
    [0.17, 0.39],
  ];
  dayunCurve(chart).forEach((points, index) =>
    points.forEach((value, part) =>
      assert.ok(Math.abs(value - expected[index][part]) < 0.006, chart.luck.cycles[index].ganZhi),
    ),
  );
});
