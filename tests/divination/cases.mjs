/** Fixed casts shared by the golden tests and the jishiyu generator. No AGPL code here. */
import { liuyao } from '../../src/divination/liuyao.js';
import { meihuaByTime, meihuaByNumbers, meihuaByDigits } from '../../src/divination/meihua.js';

export const LIUYAO_CASES = [
  { id: 'L01', note: '乾为天, no moving line, 八纯 六冲', values: [7, 7, 7, 7, 7, 7], at: { year: 2026, month: 11, day: 19, hour: 20, minute: 0 } },
  { id: 'L02', note: '坤为地, no moving line, 八纯 六冲', values: [8, 8, 8, 8, 8, 8], at: { year: 2026, month: 2, day: 4, hour: 9, minute: 15 } },
  { id: 'L03', note: '乾 all six moving → 坤, 用九', values: [9, 9, 9, 9, 9, 9], at: { year: 2025, month: 6, day: 21, hour: 12, minute: 0 } },
  { id: 'L04', note: '坤 all six moving → 乾, 用六', values: [6, 6, 6, 6, 6, 6], at: { year: 2024, month: 12, day: 31, hour: 23, minute: 30 } },
  { id: 'L05', note: '天风姤 乾宫一世, 初爻 moving, 妻财 hidden under 二爻', values: [6, 7, 7, 7, 7, 7], at: { year: 2026, month: 3, day: 15, hour: 7, minute: 40 } },
  { id: 'L06', note: '火地晋 乾宫游魂 世四', values: [8, 8, 8, 9, 8, 7], at: { year: 2026, month: 8, day: 8, hour: 15, minute: 5 } },
  { id: 'L07', note: '火天大有 乾宫归魂 世三, two moving', values: [7, 9, 7, 7, 8, 9], at: { year: 2023, month: 1, day: 22, hour: 10, minute: 0 } },
  { id: 'L08', note: '地水师 坎宫归魂, still', values: [8, 7, 8, 8, 8, 8], at: { year: 2026, month: 11, day: 1, hour: 18, minute: 20 } },
  { id: 'L09', note: '泽雷随 震宫归魂, three moving', values: [9, 6, 8, 9, 7, 8], at: { year: 2022, month: 9, day: 10, hour: 4, minute: 50 } },
  { id: 'L10', note: '山雷颐 巽宫游魂, 二 and 五 moving', values: [7, 6, 8, 8, 6, 7], at: { year: 2026, month: 5, day: 5, hour: 13, minute: 0 } },
  { id: 'L11', note: '雷天大壮 坤宫四世 六冲, 四 and 上 moving', values: [7, 7, 7, 9, 8, 6], at: { year: 2021, month: 2, day: 3, hour: 22, minute: 10 } },
  { id: 'L12', note: '地天泰 坤宫三世 六合, still', values: [7, 7, 7, 8, 8, 8], at: { year: 2026, month: 7, day: 1, hour: 6, minute: 30 } },
  { id: 'L13', note: '地火明夷 坎宫游魂, five moving', values: [9, 6, 9, 6, 6, 8], at: { year: 2019, month: 4, day: 30, hour: 1, minute: 0 } },
  { id: 'L14', note: '水火既济 坎宫三世, 三爻 moving', values: [7, 8, 9, 8, 7, 8], at: { year: 2026, month: 11, day: 19, hour: 19, minute: 36 } },
];

export function summariseLiuyao(r) {
  return {
    base: r.base.name, palace: `${r.palace.name}宫${r.palace.stage}`, element: r.palace.element,
    shi: r.palace.shi, ying: r.palace.ying, tags: [r.pairTag, r.soulTag].filter(Boolean),
    dayPillar: r.calendar.pillars.day, monthBranch: r.calendar.monthBranch, dayVoid: r.calendar.dayVoid,
    lines: r.lines.map((l) => `${l.stem}${l.branch}${l.element} ${l.relative} ${l.spirit}${l.shi ? ' 世' : ''}${l.ying ? ' 应' : ''}${l.moving ? (l.yang ? ' ○' : ' ×') : ''}${l.void ? ' 空' : ''}`),
    hidden: r.lines.filter((l) => l.hidden).map((l) => `${l.position}:${l.hidden.relative}${l.hidden.stem}${l.hidden.branch}`),
    guaShen: r.guaShen.branch, moving: r.moving,
    changed: r.changed ? r.changed.name : null,
    changedLines: r.changed ? r.changed.najia.map((c) => `${c.stem}${c.branch} ${c.relative}${c.transformation ? ` ${c.transformation}` : ''}`) : null,
    nuclear: r.nuclear.name, useNineSix: r.useNineSix,
  };
}

export const MEIHUA_CASES = [
  { id: 'M01', note: '观梅占: 辰年十二月十七日申时 (2001-01-11 16:00)', kind: 'time', at: { year: 2001, month: 1, day: 11, hour: 16, minute: 0 } },
  { id: 'M02', note: 'time method, today 19 Nov 2026 19:36', kind: 'time', at: { year: 2026, month: 11, day: 19, hour: 19, minute: 36 } },
  { id: 'M03', note: 'time method, 子时 at 23:30 (day stays the civil day by default)', kind: 'time', at: { year: 2026, month: 1, day: 10, hour: 23, minute: 30 } },
  { id: 'M08', note: 'time method between 立春 and 春节 (10 Feb 2026): year branch 午 by 立春, not 巳', kind: 'time', at: { year: 2026, month: 2, day: 10, hour: 10, minute: 0 } },
  { id: 'M04', note: 'two numbers 8 and 16: both remainders 0 → 坤坤, moving 24 mod 6 = 0 → 6', kind: 'numbers', a: 8, b: 16 },
  { id: 'M05', note: 'two numbers 1 and 1: 乾为天, moving 2; 乾 互 is 乾', kind: 'numbers', a: 1, b: 1 },
  { id: 'M06', note: 'two numbers 5 and 3 → 风火家人, moving 2', kind: 'numbers', a: 5, b: 3 },
  { id: 'M07', note: 'digits 4 digits 3 8 9 1 → 11 | 10, sums method', kind: 'digits', digits: '3891' },
];

export function runMeihua(c, opts = {}) {
  if (c.kind === 'time') return meihuaByTime(c.at, opts);
  if (c.kind === 'numbers') return meihuaByNumbers(c.a, c.b, opts);
  return meihuaByDigits(c.digits, opts);
}
export function summariseMeihua(r) {
  return {
    inputs: r.inputs, base: r.base.name, upper: r.base.upper, lower: r.base.lower, moving: r.moving,
    nuclear: r.nuclear.name, changed: r.changed.name, ti: `${r.ti.trigram}${r.ti.element}`, yong: `${r.yong.trigram}${r.yong.element}`,
    tiYong: r.relations.tiYong.zh, changedUse: r.relations.changedUse.zh, inverse: r.inverse, reversed: r.reversed,
  };
}
