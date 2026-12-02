import { LunarUtil, Solar } from 'lunar-javascript';
import { BRANCHES, STEMS } from './core.js';

const mod = (value, length) => ((value % length) + length) % length;
const cycle = Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]);
const pairings = [
  ['合', ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'], 0],
  ['冲', ['甲庚', '乙辛', '丙壬', '丁癸'], 0],
  ['合', ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'], 1],
  ['冲', ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'], 1],
  ['礼数需留意', ['子卯'], 1],
  ['势强相争', ['寅巳', '巳申', '申寅'], 1],
  ['恩义需经营', ['丑戌', '戌未', '未丑'], 1],
  ['彼此相妨', ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'], 1],
];
const stageNames = { 病: '气弱', 死: '静歇', 墓: '入库', 绝: '受气' };

export function chartLinks(pillars) {
  const entries = Object.entries(pillars).filter(([, pillar]) => pillar);
  return entries.flatMap(([first, a], index) =>
    entries.slice(index + 1).flatMap(([second, b]) => {
      const links = pairings.flatMap(([term, pairs, part]) => {
        const x = a[part];
        const y = b[part];
        return pairs.includes(x + y) || pairs.includes(y + x) ? [{ first, second, term, pair: x + y }] : [];
      });
      if (a[1] === b[1] && '辰午酉亥'.includes(a[1]))
        links.push({ first, second, term: '自我较劲', pair: a[1] + b[1] });
      return links;
    }),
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
