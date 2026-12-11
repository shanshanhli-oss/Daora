import { LunarUtil, Solar } from 'lunar-javascript';
import { BRANCHES, STEMS } from './core.js';
import { pairRelations, RELATION_COPY } from './relations.js';

const mod = (value, length) => ((value % length) + length) % length;
const cycle = Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]);
const stageNames = { 病: '气弱', 死: '静歇', 墓: '入库', 绝: '受气' };

/** Plain natal links, now read from the shared relations module (same output as before Pass 16). */
export function chartLinks(pillars) {
  const entries = Object.entries(pillars).filter(([, pillar]) => pillar);
  return entries.flatMap(([first, a], index) =>
    entries.slice(index + 1).flatMap(([second, b]) =>
      pairRelations({ key: first, gz: a }, { key: second, gz: b })
        .map((r) => ({ first, second, term: RELATION_COPY[r.type].legacy, pair: r.part === 'stem' ? a[0] + b[0] : a[1] + b[1] }))
        .filter((r) => r.term)),
  );
}

export function lifeStage(stem, branch) {
  const index = BRANCHES.indexOf(branch) * (STEMS.indexOf(stem) % 2 === 0 ? 1 : -1);
  const stage = LunarUtil.CHANG_SHENG[mod(index + LunarUtil.CHANG_SHENG_OFFSET[stem], 12)];
  return stageNames[stage] ?? stage;
}

const termNames = [
  ['立春', 'Beginning of Spring'],
  ['惊蛰', 'Awakening of Insects'],
  ['清明', 'Clear and Bright'],
  ['立夏', 'Beginning of Summer'],
  ['芒种', 'Grain in Ear'],
  ['小暑', 'Minor Heat'],
  ['立秋', 'Beginning of Autumn'],
  ['白露', 'White Dew'],
  ['寒露', 'Cold Dew'],
  ['立冬', 'Beginning of Winter'],
  ['大雪', 'Major Snow'],
  ['XIAO_HAN', 'Minor Cold'],
];

export function solarMonths(year) {
  const terms = Solar.fromYmd(year, 7, 1).getLunar().getJieQiTable();
  return termNames.map(([key, en]) => {
    const start = terms[key];
    const after = Solar.fromYmdHms(
      start.getYear(),
      start.getMonth(),
      start.getDay(),
      start.getHour(),
      start.getMinute(),
      start.getSecond(),
    );
    return {
      name: key === 'XIAO_HAN' ? '小寒' : key,
      en,
      day: start.toYmd(),
      pillar: after.getLunar().getMonthInGanZhiExact(),
    };
  });
}

export function minorCycles(chart, birthYear) {
  if (!chart.luck || !chart.pillars.hour) return [];
  const birth = cycle.indexOf(chart.pillars.hour);
  const start = Number(chart.luck.start.slice(0, 4));
  return Array.from({ length: Math.max(0, start - birthYear) }, (_, i) => ({
    year: birthYear + i,
    pillar: cycle[mod(birth + (i + 1) * (chart.luck.forward ? 1 : -1), 60)],
  }));
}

const travel = { 申子辰: '寅', 寅午戌: '申', 亥卯未: '巳', 巳酉丑: '亥' };
const peach = { 申子辰: '酉', 寅午戌: '卯', 亥卯未: '子', 巳酉丑: '午' };
const canopy = { 申子辰: '辰', 寅午戌: '戌', 亥卯未: '未', 巳酉丑: '丑' };
const patron = ['丑未', '子申', '亥酉', '亥酉', '丑未', '子申', '丑未', '寅午', '卯巳', '卯巳'];
const literary = '巳午申酉申酉亥子寅卯';

export function symbolicNotes(pillars) {
  const foundation = [pillars.year[1], pillars.day[1]];
  const matches = (table, branch) =>
    Object.entries(table).some(
      ([group, marker]) => marker === branch && foundation.some((base) => group.includes(base)),
    );
  const stem = STEMS.indexOf(pillars.day[0]);
  return Object.fromEntries(
    Object.entries(pillars).map(([key, pillar]) => {
      if (!pillar) return [key, []];
      const branch = pillar[1];
      return [
        key,
        [
          patron[stem].includes(branch) && '天乙贵人',
          literary[stem] === branch && '文昌',
          matches(travel, branch) && '驿马',
          matches(peach, branch) && '桃花',
          matches(canopy, branch) && '华盖',
        ].filter(Boolean),
      ];
    }),
  );
}
