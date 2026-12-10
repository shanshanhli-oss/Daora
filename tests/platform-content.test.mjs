import assert from 'node:assert/strict';
import test from 'node:test';
import en from '../src/platform/data/locales/en.json' with { type: 'json' };
import zh from '../src/platform/data/locales/zh-Hans.json' with { type: 'json' };
import glossary from '../src/platform/data/glossary.json' with { type: 'json' };
import mingpan from '../src/platform/data/chart-glossary.json' with { type: 'json' };
import { HEXAGRAMS, TRIGRAMS } from '../src/divination/core.js';
import { liuyao } from '../src/divination/liuyao.js';
import { readingRules } from '../src/divination/reading-rules.js';
import { read } from '../src/ai/reader.js';

const at = { year: 2026, month: 11, day: 26, hour: 10 };
const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((entry) => entry[1]).sort();

test('locale dictionaries have matching keys and interpolation tokens', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort());
  for (const key of Object.keys(en)) assert.deepEqual(placeholders(en[key]), placeholders(zh[key]), key);
  assert.equal(en['nav.divination'], 'Feng Shui Layout · Seek the Auspicious');
  assert.equal(zh['nav.divination'], '风水布局，趋吉避凶');
});

test('glossary matches all engine figures and the 384 indexed lines', () => {
  assert.equal(glossary.hexagrams.length, 64);
  assert.equal(mingpan.entries.length, 148);
  for (const entry of glossary.hexagrams) {
    const engine = HEXAGRAMS[entry.no - 1];
    assert.deepEqual([entry.lower, entry.upper], [engine.lower, engine.upper]);
    engine.lines.forEach((yang, i) => {
      const marker = yang ? '九' : '六';
      const prefix = i === 0 ? '初' + marker : i === 5 ? '上' + marker : marker + '二三四五'[i - 1];
      assert.ok(entry.yaoci[i].startsWith(prefix), `${entry.full_name} ${prefix}`);
    });
  }
  for (const trigram of glossary.trigrams) assert.deepEqual(trigram.lines_bottom_to_top, TRIGRAMS[trigram.zh].lines);
});

for (const count of [0, 1, 2, 3, 4, 5, 6]) {
  test(`Zhu Xi selects the correct text for ${count} moving lines`, () => {
    const cast = liuyao(
      Array.from({ length: 6 }, (_, i) => (i < count ? 9 : 7)),
      at,
    );
    const rule = readingRules(cast);
    const primaryIndices = rule.primary.map((item) => item.index);
    assert.deepEqual(primaryIndices, [[undefined], [0], [1, 0], [undefined, undefined], [4, 5], [5], [6]][count]);
    assert.equal(rule.primary[0].no, count === 4 || count === 5 ? cast.changed.no : 1);
    assert.equal(Boolean(rule.reference), count === 1);
  });
}
test('泰九三 remains primary, 临 is reference; fully moving 坤 uses 用六', () => {
  const tai = readingRules(liuyao([7, 7, 9, 8, 8, 8], at));
  assert.deepEqual(tai, { primary: [{ no: 11, index: 2 }], reference: { no: 19 } });
  assert.deepEqual(readingRules(liuyao([6, 6, 6, 6, 6, 6], at)).primary, [{ no: 2, index: 6 }]);
});
test('template readings are neutral for all 64 figures in both languages', () => {
  const banned = /能量|说明|准确率|灾祸|化解|改运|guarantee|accurac|\benergy\b|\bdoom\b|\bdisaster\b/i;
  for (const hex of HEXAGRAMS) {
    const cast = liuyao(
      hex.lines.map((line) => (line ? 7 : 8)),
      at,
    );
    for (const lang of ['en', 'zh-Hans']) {
      const response = read({ question: '', cast, rules: readingRules(cast), lang, glossary: glossary.hexagrams });
      assert.equal(response.sections.length, 4);
      assert.doesNotMatch(response.sections.join(' '), banned);
    }
  }
});
