import assert from 'node:assert/strict';
import test from 'node:test';
import { baziDetail, DETAIL_KEYS, detailText, hexagramDetail, lotDetail } from '../src/ai/detail.js';
import { computeMingpan } from '../src/divination/bazi.js';
import { hexagramFromLines } from '../src/divination/core.js';
import { lots } from '../src/divination/data/lots.js';
import { liuyao } from '../src/divination/liuyao.js';
import { meihuaByNumbers } from '../src/divination/meihua.js';

const BANNED = /能量|energy|%|准确|精准|灵验|accura|guarantee|凶|祸|灾|破财|厄运|命中注定|doom/i;
const LANGS = ['zh-Hans', 'en'];

function sentences(text) {
  return String(text)
    .split(/(?<=[。！？!?]|\.(?=\s|$))/)
    .map((part) => part.trim())
    .filter((part) => part.replace(/[\s「」“”‘’"'.,!?:;，、·—-]/g, '').length >= 6);
}

function check(label, detail) {
  assert.ok(detail.overview?.trim(), `${label}: overview`);
  assert.deepEqual(detail.sections.map((item) => item.key), DETAIL_KEYS, `${label}: section order`);
  for (const item of detail.sections) {
    assert.ok(item.title?.trim(), `${label}/${item.key}: empty title`);
    for (const field of ['basis', 'reading', 'advice'])
      assert.ok(item[field] && item[field].trim().length > 6, `${label}/${item.key}: empty ${field}`);
    assert.match(item.advice, /^(建议：|Advice: )/, `${label}/${item.key}: advice ends the section`);
    assert.match(item.basis, /^(依据：|Basis: )/, `${label}/${item.key}: basis named`);
  }
  const text = detailText(detail).join(' ');
  assert.doesNotMatch(text + (detail.note ?? ''), BANNED, `${label}: gentle wording`);
  assert.doesNotMatch(text, /undefined|NaN|null/, `${label}: no missing values`);
  const seen = new Set();
  for (const sentence of sentences(text)) {
    const key = sentence.replace(/\s+/g, '');
    assert.ok(!seen.has(key), `${label} repeats «${sentence}»`);
    seen.add(key);
  }
}

const charts = [];
for (let i = 0; i < 60; i += 1) {
  const year = 1950 + ((i * 7) % 70);
  const month = 1 + ((i * 5) % 12);
  const day = 1 + ((i * 11) % 28);
  const hour = (i * 3) % 24;
  charts.push([`chart ${year}-${month}-${day} ${hour}h`, { year, month, day, hour, minute: 15, timeZone: 'Asia/Shanghai', gender: i % 2 ? '男' : '女' }]);
}
charts.unshift(['示例·林小姐', { year: 1990, month: 6, day: 15, hour: 10, minute: 30, timeZone: 'Asia/Shanghai', gender: '女' }]);
charts.unshift(['示例·陈先生', { year: 1995, month: 2, day: 4, hour: 15, minute: 19, timeZone: 'Asia/Shanghai', gender: '男' }]);

test('八字 detail: every section filled, based, gentle and without repeats', () => {
  for (const [label, input] of charts) {
    const { chart } = computeMingpan(input);
    for (const lang of LANGS) check(`${label} ${lang}`, baziDetail(chart, { lang, gender: input.gender }));
  }
});

test('八字 detail names the chart it reads', () => {
  const { chart } = computeMingpan(charts[1][1]);
  const detail = baziDetail(chart, { gender: '女' });
  assert.ok(detail.overview.includes(chart.pillars.day[0]));
  assert.ok(detail.sections[1].basis.includes(chart.pillars.day[1]));
  assert.match(detail.note, /医生/);
});

const values = (seed) => Array.from({ length: 6 }, (_, i) => [6, 7, 8, 9][(seed * 7 + i * 3 + (seed >> i)) % 4]);

test('六爻 detail: all 64 hexagrams with varied moving lines', () => {
  const seen = new Set();
  for (let seed = 0; seed < 400; seed += 1) {
    const cast = liuyao(values(seed), { year: 2026, month: 12, day: 4, hour: 9, minute: 0 });
    seen.add(cast.base.no);
    for (const lang of LANGS) check(`liuyao ${seed} ${lang}`, hexagramDetail(cast, { lang }));
  }
  for (let no = 0; no < 64; no += 1) {
    const lines = Array.from({ length: 6 }, (_, i) => ((no >> i) & 1 ? 7 : 8));
    const cast = liuyao(lines, { year: 2026, month: 12, day: 4, hour: 9, minute: 0 });
    seen.add(cast.base.no);
    check(`still ${no}`, hexagramDetail(cast, {}));
  }
  assert.equal(seen.size, 64);
});

test('梅花 detail reads 体用 for people', () => {
  for (let a = 1; a <= 16; a += 1)
    for (let b = 1; b <= 16; b += 3) {
      const figure = meihuaByNumbers(a, b);
      const cast = { base: figure.base, changed: figure.changed, moving: [figure.moving], ti: figure.ti, yong: figure.yong };
      for (const lang of LANGS) {
        const detail = hexagramDetail(cast, { lang, method: 'meihua' });
        check(`meihua ${a}/${b} ${lang}`, detail);
        assert.match(detail.sections[4].basis, lang === 'en' ? /body trigram/ : /体卦/);
      }
    }
});

test('签 detail: all 64 lots', () => {
  for (const lot of lots)
    for (const lang of LANGS) {
      const detail = lotDetail(lot, { lang });
      check(`lot ${lot.no} ${lang}`, detail);
      assert.ok(detail.sections[0].basis.includes(lang === 'en' ? lot.poem.en[1] : lot.poem['zh-Hans'][1]));
    }
});

test('hexagramFromLines stays consistent with the detail basis', () => {
  const hex = hexagramFromLines([1, 0, 1, 0, 1, 0]);
  const detail = hexagramDetail({ base: hex, changed: null, moving: [] });
  assert.ok(detail.sections[0].basis.includes(hex.upper));
});
