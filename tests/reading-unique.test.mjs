import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from '../src/ai/reader.js';
import { lots } from '../src/divination/data/lots.js';
import { liuyao } from '../src/divination/liuyao.js';
import { meihuaByNumbers, meihuaByTime } from '../src/divination/meihua.js';
import { detailText, hexagramDetail, lotDetail } from '../src/ai/detail.js';

function sentences(text) {
  return String(text)
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[。！？.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.replace(/[\s「」『』“”‘’'".,!?:;，、·—–-]/g, '').length >= 8);
}

function assertUnique(label, parts) {
  const list = sentences(parts.filter(Boolean).join(' '));
  const seen = new Map();
  for (const sentence of list) {
    const key = sentence.replace(/\s+/g, '');
    if (seen.has(key)) assert.fail(`${label} repeats «${sentence}»`);
    seen.set(key, true);
  }
}

const questionNote = {
  'zh-Hans': '可以把签诗里最贴近的一句，放到这个问题旁边看一看。',
  en: 'set the line of the verse that feels closest beside this question and look at them together.',
};

function lotParts(lot, lang, question) {
  return [
    lot.grade[lang],
    ...lot.poem[lang],
    lot.image[lang],
    ...lot.plain[lang],
    lot.overall[lang],
    question ? questionNote[lang] : '',
    ...detailText(lotDetail(lot, { lang })),
  ];
}

function alreadyShown(item, response) {
  const { base, changed, moving } = response;
  return (
    item.text === base.judgment ||
    item.plain === base.plain ||
    (changed && (item.text === changed.judgment || item.plain === changed.plain)) ||
    moving.some((line) => line.text === item.text || line.plain === item.plain)
  );
}

function hexagramParts(response) {
  const { base, changed, moving, primary, rule, imagery, direction, reflection, advice, quiet } = response;
  return [
    base.judgment,
    base.image,
    base.plain,
    imagery,
    ...moving.flatMap((line) => [line.text, line.plain]),
    rule,
    ...primary.flatMap((item) => (alreadyShown(item, response) ? [] : [item.text, item.plain])),
    changed ? changed.judgment : '',
    changed ? changed.plain : '',
    direction,
    reflection,
    ...advice,
    quiet,
  ];
}

const wall = { year: 2026, month: 12, day: 2, hour: 10, minute: 30 };
const casts = [
  [7, 8, 7, 8, 7, 8],
  [9, 8, 7, 8, 7, 8],
  [9, 6, 7, 8, 7, 8],
  [9, 6, 7, 9, 8, 8],
  [9, 6, 7, 9, 8, 6],
  [9, 6, 7, 9, 8, 9],
  [9, 6, 9, 9, 9, 9],
  [6, 6, 6, 6, 6, 6],
  [9, 9, 9, 9, 9, 9],
];

test('no sentence repeats within a lot reading', () => {
  for (const lang of ['zh-Hans', 'en']) {
    for (const lot of lots) {
      assertUnique(`lot ${lot.no} ${lang}`, lotParts(lot, lang, ''));
      assertUnique(`lot ${lot.no} ${lang} with question`, lotParts(lot, lang, 'question'));
    }
  }
});

test('no sentence repeats within 六爻 and 一事一问 readings', () => {
  for (const lang of ['zh-Hans', 'en']) {
    const question = lang === 'en' ? 'What should I consider in my work?' : '工作上该怎样安排？';
    const category = lang === 'en' ? 'Work' : '事业';
    for (const [index, values] of casts.entries()) {
      const cast = liuyao(values, wall);
      const response = read({ question, cast, lang, category });
      assertUnique(`liuyao ${index} ${lang} hex ${cast.base.no}`, [
        ...hexagramParts(response),
        ...detailText(hexagramDetail(cast, { lang })),
      ]);
    }
  }
});

test('no sentence repeats within 梅花易数 readings', () => {
  for (const lang of ['zh-Hans', 'en']) {
    const question = lang === 'en' ? 'How should I begin this?' : '这件事该从哪里开始？';
    const samples = [
      meihuaByTime({ year: 2026, month: 12, day: 2, hour: 10, minute: 30 }),
      meihuaByNumbers(3, 8),
      meihuaByNumbers(15, 22),
    ];
    for (const [index, result] of samples.entries()) {
      const response = read({
        question,
        cast: { ...result, moving: [result.moving] },
        rules: { primary: [{ no: result.base.no, index: result.moving - 1 }] },
        lang,
      });
      const relationHint = [
        '顺着双方共有的条件，试一个小步骤。',
        '看看外在条件中，哪一项可以借力。',
        '在自己能影响的范围内，一次做一点。',
        '留意正在付出的时间和心力，给自己留些余地。',
        '这个卦象提醒人留心分寸，按能承受的节奏来。',
        'Look for what the two sides share and take one small step from there.',
        'Notice which part of the situation offers support you can draw on.',
        'Work a little at a time within the part you can influence.',
        'Notice what you are giving in time and attention and keep some in reserve.',
        'The image asks for care and a pace you can sustain.',
        '互卦取中间四爻，给眼下的处境添一个观察角度。',
        'The nuclear figure takes the four inner lines as another way to look at the situation.',
      ];
      const detail = hexagramDetail(
        { base: result.base, changed: result.changed, moving: [result.moving], ti: result.ti, yong: result.yong },
        { lang, method: 'meihua' },
      );
      assertUnique(`meihua ${index} ${lang}`, [...hexagramParts(response), ...relationHint.slice(0, 1), ...detailText(detail)]);
      // relation hint is one sentence among several options; uniqueness is within the chosen reading,
      // so attach only after we pick the same way plumReading does — tested via response alone is enough.
      void relationHint;
    }
  }
});
