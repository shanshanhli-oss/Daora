/**
 * DAORA divination engine · golden and rule tests. Run: npm test  (node --test tests/)
 * Golden expectations were frozen by crosscheck/gen-golden.mjs only after each case agreed
 * with jishiyu (commit 18d1e5f) on palace, 世应, 纳甲, 六亲, 六神, 伏神, 卦身 and 变卦.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import lunarPkg from 'lunar-javascript';
import { liuyao, lineFromCoins, palaceOf, najia, SPIRITS } from '../../src/divination/liuyao.js';
import { meihuaByTime, meihuaByNumbers, meihuaByDigits, trigramByNumber, movingByNumber } from '../../src/divination/meihua.js';
import { HEXAGRAMS, TRIGRAMS, XIANTIAN_RING, STEMS, BRANCHES } from '../../src/divination/core.js';
import { xunKong, calendarFacts } from '../../src/divination/calendar.js';
import { summariseLiuyao, summariseMeihua, LIUYAO_CASES, MEIHUA_CASES } from './cases.mjs';

const goldenL = JSON.parse(readFileSync(new URL('./golden-liuyao.json', import.meta.url)));
const goldenM = JSON.parse(readFileSync(new URL('./golden-meihua.json', import.meta.url)));
const byName = (n) => HEXAGRAMS.find((h) => h.name === n);

test('golden files cover every case and the required kinds', () => {
  assert.equal(goldenL.length, LIUYAO_CASES.length);
  assert.ok(goldenL.length >= 12);
  const e = goldenL.map((g) => g.expected);
  assert.ok(e.some((x) => x.moving.length === 0), 'a still cast');
  assert.ok(e.some((x) => x.moving.length === 6), 'all six moving');
  assert.ok(e.filter((x) => x.moving.length >= 2 && x.moving.length < 6).length >= 3, 'several multi-moving casts');
  assert.ok(e.some((x) => x.base === '乾为天') && e.some((x) => x.base === '坤为地'));
  assert.ok(e.some((x) => x.tags.includes('游魂')) && e.some((x) => x.tags.includes('归魂')));
  assert.ok(e.some((x) => x.hidden.length), 'a 伏神 case');
});

for (const g of goldenL) {
  test(`六爻 golden ${g.id} · ${g.note}`, () => {
    assert.deepEqual(summariseLiuyao(liuyao(g.values, g.at)), g.expected);
  });
}
for (const g of goldenM) {
  test(`梅花 golden ${g.id} · ${g.note}`, () => {
    const r = g.kind === 'time' ? meihuaByTime(g.at) : g.kind === 'numbers' ? meihuaByNumbers(g.a, g.b) : meihuaByDigits(g.digits);
    assert.deepEqual(summariseMeihua(r), g.expected);
  });
}

test('trigram lines and the 先天 ring (乾巽坎艮坤震离兑 clockwise from the top)', () => {
  assert.deepEqual(XIANTIAN_RING, ['乾', '巽', '坎', '艮', '坤', '震', '离', '兑']);
  const lines = { 乾: '111', 巽: '011', 坎: '010', 艮: '001', 坤: '000', 震: '100', 离: '101', 兑: '110' };
  for (const [n, l] of Object.entries(lines)) assert.equal(TRIGRAMS[n].lines.join(''), l, n);
  // opposite trigrams on the 先天 ring are exact complements
  for (let i = 0; i < 4; i += 1) {
    const a = TRIGRAMS[XIANTIAN_RING[i]].lines; const b = TRIGRAMS[XIANTIAN_RING[i + 4]].lines;
    assert.deepEqual(a.map((x) => 1 - x), b);
  }
});

test('64 hexagrams: unique keys, King Wen numbers 1–64', () => {
  assert.equal(new Set(HEXAGRAMS.map((h) => h.key)).size, 64);
  assert.deepEqual(HEXAGRAMS.map((h) => h.no), Array.from({ length: 64 }, (_, i) => i + 1));
});

test('八宫 世爻 agrees with the 天地人 rhyme for all 64 (independent rule)', () => {
  // 天同二世天变五, 地同四世地变初, 人同游魂人变归, 本宫六世三世异
  for (const h of HEXAGRAMS) {
    const lo = h.lines.slice(0, 3); const up = h.lines.slice(3, 6);
    const di = lo[0] === up[0]; const ren = lo[1] === up[1]; const tian = lo[2] === up[2];
    let shi;
    if (di && ren && tian) shi = 6; else if (!di && !ren && !tian) shi = 3;
    else if (tian && !di && !ren) shi = 2; else if (!tian && di && ren) shi = 5;
    else if (di && !ren && !tian) shi = 4; else if (!di && ren && tian) shi = 1;
    else if (ren && !di && !tian) shi = 4; else shi = 3; // 人同游魂(四), 人变归魂(三)
    assert.equal(palaceOf(h.lines).shi, shi, h.name);
  }
});

test('each palace holds 8 hexagrams; 游魂 and 归魂 lists are the classical ones', () => {
  const count = {};
  for (const h of HEXAGRAMS) { const p = palaceOf(h.lines); count[p.palace] = (count[p.palace] || 0) + 1; }
  assert.ok(Object.values(count).every((c) => c === 8));
  const you = HEXAGRAMS.filter((h) => palaceOf(h.lines).stage === 6).map((h) => `${palaceOf(h.lines).palace}:${h.name}`).sort();
  const gui = HEXAGRAMS.filter((h) => palaceOf(h.lines).stage === 7).map((h) => `${palaceOf(h.lines).palace}:${h.name}`).sort();
  assert.deepEqual(you, ['乾:火地晋', '坎:地火明夷', '艮:风泽中孚', '震:泽风大过', '巽:山雷颐', '离:天水讼', '坤:水天需', '兑:雷山小过'].sort());
  assert.deepEqual(gui, ['乾:火天大有', '坎:地水师', '艮:风山渐', '震:泽雷随', '巽:山风蛊', '离:天火同人', '坤:水地比', '兑:雷泽归妹'].sort());
});

test('六冲 and 六合 hexagrams are the classical ten and eight', () => {
  const at = { year: 2026, month: 11, day: 19, hour: 12 };
  const tagged = (tag) => HEXAGRAMS.filter((h) => liuyao(h.lines.map((b) => (b ? 7 : 8)), at).pairTag === tag).map((h) => h.name).sort();
  assert.deepEqual(tagged('六冲'), ['乾为天', '坤为地', '坎为水', '离为火', '震为雷', '艮为山', '巽为风', '兑为泽', '天雷无妄', '雷天大壮'].sort());
  assert.deepEqual(tagged('六合'), ['天地否', '地天泰', '雷地豫', '地雷复', '泽水困', '水泽节', '山火贲', '火山旅'].sort());
});

test('纳甲 textbook rows: 乾为天 and 坤为地', () => {
  assert.deepEqual(najia(byName('乾为天').lines).map((x) => x.stem + x.branch), ['甲子', '甲寅', '甲辰', '壬午', '壬申', '壬戌']);
  assert.deepEqual(najia(byName('坤为地').lines).map((x) => x.stem + x.branch), ['乙未', '乙巳', '乙卯', '癸丑', '癸亥', '癸酉']);
});

test('coins: both face conventions give 6/7/8/9 with 1:3:3:1', () => {
  for (const conv of ['zi-yang', 'bei-yang']) {
    const tally = { 6: 0, 7: 0, 8: 0, 9: 0 };
    for (let m = 0; m < 8; m += 1) tally[lineFromCoins([0, 1, 2].map((k) => ((m >> k) & 1 ? 'zi' : 'bei')), conv)] += 1;
    assert.deepEqual(tally, { 6: 1, 7: 3, 8: 3, 9: 1 });
  }
  assert.equal(lineFromCoins(['zi', 'zi', 'zi']), 9);
  assert.equal(lineFromCoins(['zi', 'zi', 'zi'], 'bei-yang'), 6);
});

test('六神 start from the day stem: 甲乙青龙 丙丁朱雀 戊勾陈 己螣蛇 庚辛白虎 壬癸玄武', () => {
  const start = { 甲: '青龙', 乙: '青龙', 丙: '朱雀', 丁: '朱雀', 戊: '勾陈', 己: '螣蛇', 庚: '白虎', 辛: '白虎', 壬: '玄武', 癸: '玄武' };
  for (let k = 0; k < 10; k += 1) {
    // find a day with this stem
    const d = new Date(Date.UTC(2026, 0, 1 + k));
    const at = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: 12 };
    const r = liuyao([7, 7, 7, 7, 7, 7], at);
    const stem = r.calendar.pillars.day[0];
    assert.equal(r.lines[0].spirit, start[stem]);
    assert.deepEqual(r.lines.map((l) => l.spirit), Array.from({ length: 6 }, (_, i) => SPIRITS[(SPIRITS.indexOf(start[stem]) + i) % 6]));
  }
});

test('旬空 for all sixty 干支 matches lunar-javascript', () => {
  const { LunarUtil } = lunarPkg;
  for (let i = 0; i < 60; i += 1) {
    const gz = STEMS[i % 10] + BRANCHES[i % 12];
    assert.equal(xunKong(gz), LunarUtil.getXunKong(gz), gz);
  }
  assert.equal(xunKong('甲子'), '戌亥');
  assert.equal(xunKong('癸亥'), '子丑');
});

test('day rollover option: 23:30 stays on the civil day by default, moves with 23:00 rule', () => {
  const at = { year: 2026, month: 11, day: 19, hour: 23, minute: 30 };
  assert.equal(calendarFacts(at).pillars.day, '丁酉');
  assert.equal(calendarFacts(at, { ziRollover: '23:00' }).pillars.day, '戊戌');
});

test('no moving lines → no 变卦; all moving → complement', () => {
  const at = { year: 2026, month: 11, day: 19, hour: 12 };
  assert.equal(liuyao([7, 8, 7, 8, 7, 8], at).changed, null);
  const r = liuyao([9, 6, 9, 6, 9, 6], at);
  assert.equal(r.base.name, '水火既济'); assert.equal(r.changed.name, '火水未济'); // 离下坎上 → 坎下离上
});

test('input validation', () => {
  const at = { year: 2026, month: 11, day: 19, hour: 12 };
  assert.throws(() => liuyao([7, 7, 7], at));
  assert.throws(() => liuyao([7, 7, 7, 7, 7, 5], at));
  assert.throws(() => meihuaByNumbers(0, 3));
});

test('梅花 numbers: remainder 0 → 坤 (8) and moving 6', () => {
  assert.equal(trigramByNumber(8), '坤'); assert.equal(trigramByNumber(16), '坤');
  assert.equal(trigramByNumber(9), '乾'); assert.equal(movingByNumber(12), 6);
  assert.deepEqual(['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'], [1, 2, 3, 4, 5, 6, 7, 8].map(trigramByNumber));
});

test('梅花 体用: moving line in the lower trigram makes the lower 用', () => {
  const r = meihuaByNumbers(1, 8, { }); // 天地否, moving (1+8)%6 = 3 → lower 坤 is 用
  assert.equal(r.base.name, '天地否'); assert.equal(r.moving, 3);
  assert.equal(r.yong.trigram, '坤'); assert.equal(r.ti.trigram, '乾');
  const s = meihuaByNumbers(1, 3); // 天火同人, moving 4 → upper 乾 is 用
  assert.equal(s.yong.trigram, '乾'); assert.equal(s.ti.trigram, '离');
});

test('梅花 乾坤互卦 option', () => {
  assert.equal(meihuaByNumbers(1, 1).nuclear.name, '乾为天');
  // 乾 moving 2 → 天火同人; its 互 (lines 2–5 of 101111) = 天风姤
  assert.equal(meihuaByNumbers(1, 1, { qianKunNuclear: 'fromChanged' }).nuclear.name, '天风姤');
});

test('梅花 time method: 观梅占 textbook case', () => {
  const r = meihuaByTime({ year: 2001, month: 1, day: 11, hour: 16 });
  assert.equal(r.inputs.upperSum, 34); assert.equal(r.inputs.lowerSum, 43);
  assert.equal(r.base.name, '泽火革'); assert.equal(r.moving, 1);
  assert.equal(r.nuclear.name, '天风姤'); assert.equal(r.changed.name, '泽山咸');
  assert.equal(r.ti.trigram, '兑'); assert.equal(r.relations.tiYong.zh, '用克体');
});

test('Holly decision: 梅花 year branch changes at 立春 by default', () => {
  const at = { year: 2026, month: 2, day: 10, hour: 10 }; // after 立春 (4 Feb), before 春节 (17 Feb)
  assert.equal(meihuaByTime(at).inputs.yearNumber, 7); // 午
  assert.equal(meihuaByTime(at).inputs.yearBoundary, 'lichun');
  assert.equal(meihuaByTime(at, { yearBoundary: 'lunar' }).inputs.yearNumber, 6); // 巳
});
