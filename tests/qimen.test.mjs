import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { castQimen, plateFromPillars, focusPalace, yuanOf, JU_TABLE, GODS, QIMEN_ENGINE } from '../src/qimen/engine.js';
import { computeMingpan } from '../src/divination/bazi.js';

const vectors = JSON.parse(readFileSync(new URL('./golden/qimen-vectors.json', import.meta.url)));
const row = (p) => [p.index, p.earth, p.heaven.join(''), p.stars.join(''), p.door, p.god].join(' ');

test('golden vectors: every stored plate is reproduced exactly (regression lock, engine ' + QIMEN_ENGINE.version + ')', () => {
  assert.ok(vectors.length >= 50);
  assert.equal(new Set(vectors.map((v) => v.term)).size, 24, 'all 24 节气 rows of the 局 table');
  for (const v of vectors) {
    const p = castQimen({ instant: Date.parse(v.instant), timeZone: v.zone });
    assert.equal(p.input.clock, v.clock, v.instant);
    assert.deepEqual(p.pillars, v.pillars, v.instant);
    assert.deepEqual([p.term, p.yinYang, p.ju, p.yuan, p.xunHead], [v.term, v.yinYang, v.ju, v.yuan, v.xunHead], v.instant);
    assert.deepEqual(p.palaces.map(row), v.palaces, v.instant);
  }
});

test('hand-checked plate: 2026-12-11 12:30 Beijing — 大雪 下元 阴遁一局, 庚午时, 甲子旬 戊', () => {
  const p = castQimen({ instant: Date.UTC(2026, 11, 11, 4, 30), timeZone: 'Asia/Shanghai' });
  assert.deepEqual(p.pillars, { year: '丙午', month: '庚子', day: '己未', hour: '庚午' });
  assert.equal(p.term, '大雪'); assert.equal(p.yinYang, '阴遁'); assert.equal(p.yuan, '下元'); assert.equal(p.ju, 1);
  const earth = Object.fromEntries(p.palaces.map((c) => [c.index, c.earth]));
  assert.deepEqual(earth, { 1: '戊', 9: '己', 8: '庚', 7: '辛', 6: '壬', 5: '癸', 4: '丁', 3: '丙', 2: '乙' }, '阴遁 地盘 runs 1→9→8…');
  assert.deepEqual(p.zhiFu, { star: '天蓬', palace: 8 }, '值符天蓬 follows 时干庚 to 艮八');
  assert.deepEqual(p.zhiShi, { door: '休门', palace: 4 }, '值使休门 walks six hours 1→9→8→7→6→5→4');
  const at = (i) => p.palaces.find((c) => c.index === i);
  assert.equal(at(8).god, '值符'); assert.equal(at(1).god, '腾蛇', '阴遁 八神 run counter-clockwise');
  assert.deepEqual(at(7).stars, ['天芮', '天禽'], '天禽寄坤二, travelling with 天芮');
  assert.deepEqual(p.xunKong, ['戌', '亥']); assert.ok(at(6).marks.includes('空亡'));
  assert.equal(p.horse.branch, '申'); assert.ok(at(2).marks.includes('马星'));
});

test('拆补: 元 comes from the 符头 (甲/己 day branch)', () => {
  assert.deepEqual(yuanOf('甲子'), { yuan: 0, fuTou: '甲子' });
  assert.deepEqual(yuanOf('丁卯'), { yuan: 0, fuTou: '甲子' });
  assert.deepEqual(yuanOf('己巳'), { yuan: 1, fuTou: '己巳' });
  assert.deepEqual(yuanOf('癸酉'), { yuan: 1, fuTou: '己巳' });
  assert.deepEqual(yuanOf('甲戌'), { yuan: 2, fuTou: '甲戌' });
  assert.equal(Object.keys(JU_TABLE).length, 24);
});

test('structure: every plate holds each star, door, deity and stem exactly once; 局 1–9; rings rotate in order', () => {
  for (const v of vectors) {
    const p = castQimen({ instant: Date.parse(v.instant), timeZone: v.zone });
    const stars = p.palaces.flatMap((c) => c.stars); const doors = p.palaces.map((c) => c.door).filter(Boolean);
    const gods = p.palaces.map((c) => c.god).filter(Boolean); const earth = p.palaces.map((c) => c.earth);
    assert.equal(new Set(stars).size, 9); assert.equal(stars.length, 9);
    assert.equal(new Set(doors).size, 8); assert.equal(new Set(gods).size, 8);
    assert.deepEqual([...gods].sort(), [...GODS].sort());
    assert.equal(new Set(earth).size, 9);
    assert.ok(p.ju >= 1 && p.ju <= 9);
    const centre = p.palaces.find((c) => c.index === 5);
    assert.equal(centre.door, ''); assert.equal(centre.stars.length, 0, '中五 has no star of its own on the 天盘');
  }
});

test('晚子时 23:00–23:59 enters the next day (日干支 changes); 00:30 shares that day', () => {
  const late = castQimen({ instant: Date.UTC(2026, 11, 11, 15, 30), timeZone: 'Asia/Shanghai' });
  const early = castQimen({ instant: Date.UTC(2026, 11, 11, 16, 30), timeZone: 'Asia/Shanghai' });
  const noon = castQimen({ instant: Date.UTC(2026, 11, 11, 4, 30), timeZone: 'Asia/Shanghai' });
  assert.equal(late.input.lateZi, true);
  assert.notEqual(late.pillars.day, noon.pillars.day); assert.equal(late.pillars.day, early.pillars.day);
  assert.equal(late.pillars.hour[1], '子');
});

test('clock parity: 日柱 and 时柱 equal the 八字 engine (zone standard time, next-day 子 rule)', () => {
  for (const [y, mo, d, h, mi, zone] of [[2026, 6, 21, 10, 30, 'Europe/London'], [1990, 6, 15, 10, 30, 'Asia/Shanghai'], [2026, 12, 11, 23, 30, 'Asia/Shanghai'], [2024, 3, 10, 7, 5, 'America/New_York']]) {
    const bazi = computeMingpan({ year: y, month: mo, day: d, hour: h, minute: mi, timeZone: zone, ziRule: 'next_day', gender: '女' });
    const p = castQimen({ instant: bazi.instant, timeZone: zone });
    assert.equal(p.pillars.day, bazi.chart.pillars.day, `${y}-${mo}-${d} ${zone}`);
    assert.equal(p.pillars.hour, bazi.chart.pillars.hour, `${y}-${mo}-${d} ${zone}`);
  }
});

test('用神: 景门 for study, 六合 for relationships, 开门 for work, 生门 for money, 天芮 for rest, 马星 for travel', () => {
  const p = castQimen({ instant: Date.UTC(2026, 11, 11, 4, 30), timeZone: 'Asia/Shanghai' });
  assert.equal(focusPalace(p, { question: '下个月的考试' }).palace.door, '景门');
  assert.equal(focusPalace(p, { topic: '感情' }).palace.god, '六合');
  assert.equal(focusPalace(p, { topic: '工作' }).palace.door, '开门');
  assert.equal(focusPalace(p, { question: '这笔生意' }).palace.door, '生门');
  assert.ok(focusPalace(p, { topic: '身体' }).palace.stars.includes('天芮'));
  assert.equal(focusPalace(p, { question: '下周出行' }).palace.index, p.horse.palace);
  assert.equal(focusPalace(p, { question: '随便问问' }).palace.index, p.hourStemPalace);
});

test('pure plate builder: 阳遁 runs the 地盘 forward', () => {
  const p = plateFromPillars({ dayGz: '甲子', hourGz: '甲子', term: '冬至' });
  assert.equal(p.yinYang, '阳遁'); assert.equal(p.ju, 1);
  const earth = Object.fromEntries(p.palaces.map((c) => [c.index, c.earth]));
  assert.deepEqual([earth[1], earth[2], earth[3]], ['戊', '己', '庚']);
  assert.ok(p.fuYin, '甲子时 on its own 旬首: stars stay home (伏吟)');
});
