/**
 * 大运 / 流年 / 流月 / 流日 layers for a chosen date.
 * 流年 changes at 立春 and 流月 at each 节 (lunar-javascript `getYearInGanZhiByLiChun`,
 * `getMonthInGanZhiExact`); 大运 comes from the chart engine's `luck.cycles`.
 */
import { Solar } from 'lunar-javascript';
import { STEMS, BRANCHES, STEM_ELEMENT, BRANCH_ELEMENT, GENERATES, CONTROLS } from './core.js';

const CLASH = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'];
const COMBINE = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'];
const STEM_COMBINE = ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'];
const pairIn = (list, a, b) => list.includes(a + b) || list.includes(b + a);

export function tenGod(dayStem, stem) {
  const self = STEM_ELEMENT[dayStem];
  const other = STEM_ELEMENT[stem];
  const same = STEMS.indexOf(dayStem) % 2 === STEMS.indexOf(stem) % 2;
  if (self === other) return same ? '比肩' : '劫财';
  if (GENERATES[self] === other) return same ? '食神' : '伤官';
  if (CONTROLS[self] === other) return same ? '偏财' : '正财';
  if (CONTROLS[other] === self) return same ? '七杀' : '正官';
  return same ? '偏印' : '正印';
}

const GOD_NOTE = {
  比肩: ['同气相伴，适合与朋友并肩做事。', 'Shared qi: a good time to work alongside friends.'],
  劫财: ['人来人往，花销上留一点心。', 'A sociable stretch; keep an eye on spending.'],
  食神: ['气舒心宽，适合创作与享受小事。', 'An easy, creative flow; enjoy small pleasures.'],
  伤官: ['想法多，说话前先停一息。', 'Many ideas; pause a breath before speaking.'],
  偏财: ['机会来得活，量力而行。', 'Lively openings; take what fits your means.'],
  正财: ['踏实耕耘，适合整理账目。', 'Steady effort; a good time to tidy accounts.'],
  七杀: ['压力里有推动力，照顾好休息。', 'Pressure brings drive; protect your rest.'],
  正官: ['规矩与责任清晰，宜按部就班。', 'Clear duties; step by step suits you.'],
  偏印: ['宜独处思考、学一门新东西。', 'Good for solitary study and new learning.'],
  正印: ['有人扶持，适合读书与休养。', 'Support is near; read, rest and restore.'],
};

export function interactions(ganZhi, pillars) {
  const [stem, branch] = [...ganZhi];
  const found = [];
  for (const [key, label, enLabel] of [['year', '年', 'year'], ['month', '月', 'month'], ['day', '日', 'day'], ['hour', '时', 'hour']]) {
    const natal = pillars[key];
    if (!natal) continue;
    const [s, b] = [...natal];
    if (pairIn(STEM_COMBINE, stem, s)) found.push({ type: '天干合', with: `${label}干${s}`, en: `stem combination with the ${enLabel} stem ${s}` });
    if (pairIn(COMBINE, branch, b)) found.push({ type: '六合', with: `${label}支${b}`, en: `six-harmony with the ${enLabel} branch ${b}` });
    if (pairIn(CLASH, branch, b)) found.push({ type: '六冲', with: `${label}支${b}`, en: `meets (冲) the ${enLabel} branch ${b}` });
  }
  return found;
}

function layer(kind, ganZhi, chart) {
  const dayStem = chart.pillars.day[0];
  const god = tenGod(dayStem, ganZhi[0]);
  return {
    kind,
    ganZhi,
    stemElement: STEM_ELEMENT[ganZhi[0]],
    branchElement: BRANCH_ELEMENT[ganZhi[1]],
    tenGod: god,
    note: GOD_NOTE[god],
    interactions: interactions(ganZhi, chart.pillars),
  };
}

/** `date` is { year, month, day }, read at local noon so the day pillar is unambiguous. */
export function flowLayers(chart, date) {
  const solar = Solar.fromYmdHms(date.year, date.month, date.day, 12, 0, 0);
  const lunar = solar.getLunar();
  const year = lunar.getYearInGanZhiByLiChun();
  const month = lunar.getMonthInGanZhiExact();
  const day = lunar.getDayInGanZhi();
  const iso = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
  const cycles = chart.luck?.cycles ?? [];
  const cycle = cycles.filter((item) => (item.starts || `${item.startYear}`) <= `${iso} 12:00`).at(-1);
  return {
    date: iso,
    dayun: cycle ? { ...layer('大运', cycle.ganZhi, chart), startAge: cycle.startAge, startYear: cycle.startYear, endYear: cycle.endYear } : null,
    dayunStart: chart.luck ? { years: chart.luck.years, months: chart.luck.months, days: chart.luck.days, start: chart.luck.start, term: chart.luck.term, forward: chart.luck.forward } : null,
    liunian: layer('流年', year, chart),
    liuyue: layer('流月', month, chart),
    liuri: layer('流日', day, chart),
  };
}
export { STEMS, BRANCHES };
