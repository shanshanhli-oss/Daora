import assert from 'node:assert/strict';
import test from 'node:test';
import { Solar, LunarUtil } from 'lunar-javascript';
import { computeMingpan } from '../src/divination/bazi.js';
import { taiXi, shenGong, rawLifeStage, xunKong, siling, shensha, buildColumn, flowSelection, proMatrix, elementCounts, yearGanZhi } from '../src/divination/bazi-pro.js';
import { matrixRelations, pairRelations, groupRelations } from '../src/divination/relations.js';
import { chartLinks, lifeStage } from '../src/divination/chart-details.js';
import { tenGod } from '../src/divination/flow-layers.js';
import { STEMS, BRANCHES } from '../src/divination/core.js';

const g1 = computeMingpan({ year: 1990, month: 5, day: 17, hour: 8, minute: 30, timeZone: 'Asia/Shanghai', ziRule: 'next_day', gender: '男' });
const lin = computeMingpan({ year: 1990, month: 6, day: 15, hour: 10, minute: 30, timeZone: 'Asia/Shanghai', ziRule: 'next_day', gender: '女' });

test('G1 1990-05-17 08:30 Beijing 男: pillars, 胎元, 胎息, 命宫, 身宫, 日空, 年空', () => {
  assert.deepEqual(g1.chart.pillars, { year: '庚午', month: '辛巳', day: '壬午', hour: '甲辰' });
  assert.equal(g1.chart.taiyuan, '壬申'); assert.equal(g1.chart.minggong, '甲申');
  assert.equal(taiXi(g1.chart.pillars.day), '丁未'); assert.equal(shenGong(g1.clock), '丙戌');
  assert.equal(xunKong(g1.chart.pillars.day), '申酉'); assert.equal(xunKong(g1.chart.pillars.year), '戌亥');
});

test('起运 aligns with lunar-javascript getYun(g, 2) on the same standard clock (1990 China DST explains the 林小姐 5-day gap)', () => {
  // 1990-06-15 10:30 was summer time (UTC+9); the pillar/standard clock is 09:30. One clock hour = 5 days of 起运 (×120).
  for (const [r, g] of [[lin, 0], [g1, 1]]) {
    const [d, t] = r.clock.split(' '); const [y, m, day] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
    const yun = Solar.fromYmdHms(y, m, day, h, mi, 0).getLunar().getEightChar().getYun(g, 2);
    const lib = yun.getStartYear() * 360 + yun.getStartMonth() * 30 + yun.getStartDay() + yun.getStartHour() / 24;
    const ours = r.chart.luck.years * 360 + r.chart.luck.months * 30 + r.chart.luck.days + (r.chart.luck.hours + r.chart.luck.minutes / 60) / 24;
    assert.ok(Math.abs(lib - ours) <= 1, `${r.clock}: library ${lib.toFixed(2)} vs Daora ${ours.toFixed(2)} days`);
  }
  // naive 10:30 (ignoring DST) is what produced the old mismatch: 5 days later.
  const naive = Solar.fromYmdHms(1990, 6, 15, 10, 30, 0).getLunar().getEightChar().getYun(0, 2);
  assert.equal(naive.getStartDay() - lin.chart.luck.days >= 4, true);
});

test('G4 晚子时 2024-03-10 23:30: 胎息 follows the cast day (sect 1 甲戌 → 己卯; sect 2 癸酉 → 戊辰)', () => {
  assert.equal(taiXi('甲戌'), '己卯'); assert.equal(taiXi('癸酉'), '戊辰');
  for (const sect of [1, 2]) { const ec = Solar.fromYmdHms(2024, 3, 10, 23, 30, 0).getLunar().getEightChar(); ec.setSect(sect); assert.equal(taiXi(ec.getDay()), ec.getTaiXi()); }
});

test('G5/G9 十二长生: raw stages equal the library for all 120 cells; soft labels only in Basic', () => {
  assert.equal(rawLifeStage('乙', '午'), '长生'); assert.equal(rawLifeStage('乙', '亥'), '死'); assert.equal(rawLifeStage('甲', '亥'), '长生');
  assert.equal(rawLifeStage('辛', '子'), '长生'); assert.equal(rawLifeStage('壬', '申'), '长生');
  for (const s of STEMS) for (const b of BRANCHES) { const raw = rawLifeStage(s, b); assert.ok(LunarUtil.CHANG_SHENG.includes(raw)); assert.ok(!['病', '死', '墓', '绝'].includes(lifeStage(s, b))); }
});

test('G9 十神: tenGod equals LunarUtil.SHI_SHEN on all 100 stem pairs', () => {
  for (const a of STEMS) for (const b of STEMS) assert.equal(tenGod(a, b), LunarUtil.SHI_SHEN[a + b], a + b);
});

test('身宫 and 胎息 cross-check against lunar-javascript on 200 sampled births', () => {
  for (let i = 0; i < 200; i++) {
    const y = 1950 + (i % 70); const m = 1 + (i * 7) % 12; const d = 1 + (i * 11) % 28; const h = (i * 5) % 23;
    const ec = Solar.fromYmdHms(y, m, d, h, 15, 0).getLunar().getEightChar(); ec.setSect(1);
    assert.equal(shenGong(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')} ${String(h).padStart(2, '0')}:15`), ec.getShenGong());
    assert.equal(taiXi(ec.getDay()), ec.getTaiXi());
  }
});

test('人元司令分野 (渊海子平 table): segments sum to 30 days; 巳月 day 12 → 庚', () => {
  for (const b of BRANCHES) assert.equal(siling(b, 0).table.reduce((n, [, d]) => n + d, 0), 30, b);
  assert.equal(siling('巳', 12).stem, '庚'); assert.equal(siling('巳', 2).stem, '戊'); assert.equal(siling('子', 25).stem, '癸');
});

test('神煞: 太极贵人, 禄神, 羊刃, 将星, 魁罡 tables', () => {
  const p = { year: '庚午', month: '辛巳', day: '壬午', hour: '甲辰' };
  assert.ok(shensha('甲申', p).includes('太极贵人'), '壬 → 巳申');
  assert.ok(shensha('辛亥', p).includes('禄神'), '壬禄在亥');
  assert.ok(shensha('丙子', p).includes('羊刃'), '壬刃在子');
  assert.ok(shensha('壬午', p).includes('将星'), '寅午戌 → 午');
  assert.ok(shensha('庚辰', { ...p, day: '庚辰' }, { isDay: true }).includes('魁罡'));
});

test('G8 relations: 五合, 六合, 三合 full/half, 三会, 六冲, 三刑, 自刑, 六害, 相破', () => {
  const c = (key, gz) => ({ key, gz });
  const types = (a, b) => pairRelations(c('a', a), c('b', b)).map((r) => r.type);
  assert.ok(types('甲子', '己丑').includes('天干五合') && types('甲子', '己丑').includes('六合'));
  assert.ok(types('甲子', '庚午').includes('六冲') && types('甲子', '庚午').includes('天干相冲'));
  assert.ok(types('甲子', '丁卯').includes('子卯刑')); assert.ok(types('甲寅', '丁巳').includes('寅巳申刑'));
  assert.ok(types('乙丑', '丙戌').includes('丑戌未刑')); assert.ok(types('甲午', '丙午').includes('自刑'));
  assert.ok(types('甲子', '乙未').includes('六害')); assert.ok(types('甲子', '乙酉').includes('相破'));
  assert.deepEqual(groupRelations([c('a', '甲申'), c('b', '丙子'), c('c', '戊辰')]).map((r) => r.type), ['三合']);
  const half = groupRelations([c('a', '甲申'), c('b', '丙子')]); assert.equal(half[0].type, '半合'); assert.equal(half[0].missing, '辰');
  assert.equal(groupRelations([c('a', '甲申'), c('b', '戊辰')]).length, 0, '半合 needs the middle 子');
  assert.ok(groupRelations([c('a', '甲寅'), c('b', '乙卯'), c('c', '丙辰')]).some((r) => r.type === '三会'));
  const m = matrixRelations([{ key: 'year', gz: '甲子' }, { key: 'dy', gz: '庚午', dynamic: true }, { key: 'ly', gz: '庚午', dynamic: true }]);
  assert.ok(m.every((r) => !(r.members.includes('dy') && r.members.includes('ly'))), 'never dynamic vs dynamic');
});

test('chartLinks keeps its plain pre-Pass-16 output through the shared module', () => {
  const links = chartLinks({ year: '庚午', month: '辛巳', day: '壬午', hour: '甲辰' });
  assert.deepEqual(links.map((l) => `${l.first}-${l.second}:${l.term}`), ['year-day:自我较劲', 'year-hour:冲']);
});

test('时运 cursor: 大运 → 流年 → 流月 → 流日; 小运 before 起运; columns and dynamic rows', () => {
  const today = new Date(2026, 11, 11);
  const f = flowSelection(lin.chart, 1990, {}, today);
  assert.equal(f.columns.map((c) => c.label).join(), '大运,流年'); assert.equal(f.ly, 2026); assert.equal(f.columns[1].gz, '丙午');
  const deep = flowSelection(lin.chart, 1990, { dy: f.dy, ly: 2026, lm: 11, ld: '2026-12-11' }, today);
  assert.equal(deep.columns.map((c) => c.label).join(), '大运,流年,流月,流日'); assert.equal(deep.columns[2].gz, '庚子'); assert.equal(deep.columns[3].gz, '己未');
  const early = flowSelection(lin.chart, 1990, { dy: -1, ly: 1991 }, today);
  assert.equal(early.columns[0].label, '小运');
  const out = flowSelection(lin.chart, 1990, { dy: 0, ly: 2030 }, today); assert.equal(out.ly, lin.chart.luck.cycles[0].startYear, 'ly outside the decade resets to its first year');
  const mx = proMatrix(lin.chart, deep);
  assert.equal(mx.cols.length, 8); const dy = mx.cols[4];
  for (const k of ['god', 'hidden', 'stage', 'selfStage', 'kong', 'naYin', 'shensha']) assert.ok(k in dy, k);
  assert.equal(yearGanZhi(2026), '丙午');
});

test('五行 counted (8 characters, no percentages)', () => {
  const c = elementCounts(lin.chart.pillars); assert.equal(Object.values(c).reduce((a, b) => a + b, 0), 8);
});

test('G7 unknown hour: no 时柱, no 身宫; 胎息 still present', () => {
  const r = computeMingpan({ year: 1990, month: 6, day: 15, unknownTime: true, timeZone: 'Asia/Shanghai', gender: '女' });
  assert.equal(r.chart.pillars.hour, null); assert.ok(taiXi(r.chart.pillars.day));
  assert.ok(buildColumn(r.chart.pillars, r.chart.pillars.hour, { key: 'hour' }).empty);
});
