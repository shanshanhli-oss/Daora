/**
 * 因缘盘 / 合盘: relations between two 八字 charts. Descriptive only: no verdicts, no scores.
 */
import { BRANCH_ELEMENT, CONTROLS, GENERATES, STEM_ELEMENT } from '../divination/core.js';
import { computeMingpan } from '../divination/bazi.js';
import { tenGod } from '../divination/flow-layers.js';
import { birthInput, profileBirth } from '../platform/birth-input.js';

export const STEM_COMBINE = { 甲己: '土', 乙庚: '金', 丙辛: '水', 丁壬: '木', 戊癸: '火' };
export const LIUHE = { 子丑: '土', 寅亥: '木', 卯戌: '火', 辰酉: '金', 巳申: '水', 午未: '土' };
export const SANHE = { 申子辰: '水', 亥卯未: '木', 寅午戌: '火', 巳酉丑: '金' };
export const LIUCHONG = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'];
export const LIUHAI = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'];
export const XING_GROUPS = ['寅巳申', '丑戌未', '子卯'];
export const SELF_XING = ['辰', '午', '酉', '亥'];
export const PHASES = ['木', '火', '土', '金', '水'];
const PILLARS = ['year', 'month', 'day', 'hour'];
const PILLAR_ZH = { year: '年', month: '月', day: '日', hour: '时' };

const pairIn = (table, a, b) => (Array.isArray(table) ? table : Object.keys(table)).find((key) => key === a + b || key === b + a);

export function stemRelation(a, b) {
  const combine = pairIn(STEM_COMBINE, a, b);
  if (combine) return { type: '合', detail: `${a}${b}合`, transforms: STEM_COMBINE[combine] };
  const ea = STEM_ELEMENT[a];
  const eb = STEM_ELEMENT[b];
  if (ea === eb) return { type: '比和', detail: `${ea}${ea}同气` };
  if (GENERATES[ea] === eb) return { type: '生', from: 'a', detail: `${a}${ea}生${b}${eb}` };
  if (GENERATES[eb] === ea) return { type: '生', from: 'b', detail: `${b}${eb}生${a}${ea}` };
  if (CONTROLS[ea] === eb) return { type: '克', from: 'a', detail: `${a}${ea}克${b}${eb}` };
  return { type: '克', from: 'b', detail: `${b}${eb}克${a}${ea}` };
}

/** Pairwise branch relations between one branch of each chart. */
export function branchRelations(a, b) {
  const out = [];
  const he = pairIn(LIUHE, a, b);
  if (he) out.push({ type: '六合', pair: he, element: LIUHE[he] });
  if (pairIn(LIUCHONG, a, b)) out.push({ type: '六冲', pair: a + b });
  if (pairIn(LIUHAI, a, b)) out.push({ type: '相害', pair: a + b });
  if ((a === b && SELF_XING.includes(a)) || XING_GROUPS.some((g) => a !== b && g.includes(a) && g.includes(b))) out.push({ type: '相刑', pair: a + b });
  const half = Object.entries(SANHE).find(([trio]) => a !== b && trio.includes(a) && trio.includes(b));
  if (half) out.push({ type: '半合', pair: a + b, trio: half[0], element: half[1] });
  return out;
}

/** 三合 completed only by combining both charts (each side contributes at least one branch). */
export function sanheAcross(branchesA, branchesB) {
  return Object.entries(SANHE)
    .filter(([trio]) => [...trio].every((x) => branchesA.includes(x) || branchesB.includes(x))
      && [...trio].some((x) => branchesA.includes(x) && !branchesB.includes(x))
      && [...trio].some((x) => branchesB.includes(x) && !branchesA.includes(x)))
    .map(([trio, element]) => ({ type: '三合', trio, element }));
}

export function elementCounts(pillars) {
  const counts = Object.fromEntries(PHASES.map((p) => [p, 0]));
  for (const key of PILLARS) {
    if (!pillars[key]) continue; // unknown birth hour
    const [stem, branch] = [...pillars[key]];
    counts[STEM_ELEMENT[stem]] += 1;
    counts[BRANCH_ELEMENT[branch]] += 1;
  }
  return counts;
}
/** Elements one chart has plenty of (≥2) where the other has little (≤1). */
export function supplies(from, to) {
  return PHASES.filter((p) => from[p] >= 2 && to[p] <= 1);
}

export function hepan(pillarsA, pillarsB) {
  const dayA = [...pillarsA.day][0];
  const dayB = [...pillarsB.day][0];
  const branchesA = PILLARS.map((k) => (pillarsA[k] ? [...pillarsA[k]][1] : ''));
  const branchesB = PILLARS.map((k) => (pillarsB[k] ? [...pillarsB[k]][1] : ''));
  const branches = [];
  PILLARS.forEach((ka, i) => PILLARS.forEach((kb, j) => {
    if (!branchesA[i] || !branchesB[j]) return;
    for (const rel of branchRelations(branchesA[i], branchesB[j])) branches.push({ ...rel, a: ka, b: kb, label: `${PILLAR_ZH[ka]}支${branchesA[i]} · ${PILLAR_ZH[kb]}支${branchesB[j]}` });
  }));
  const countsA = elementCounts(pillarsA);
  const countsB = elementCounts(pillarsB);
  return {
    day: stemRelation(dayA, dayB),
    branches,
    sanhe: sanheAcross(branchesA, branchesB),
    counts: { a: countsA, b: countsB },
    supplies: { toA: supplies(countsB, countsA), toB: supplies(countsA, countsB) },
    tenGods: { aSeesB: tenGod(dayA, dayB), bSeesA: tenGod(dayB, dayA) },
  };
}

const NOTE = {
  合: ['日干相合，容易彼此吸引、愿意靠近。也记得给对方留一点自己的空间。', 'The day stems combine: an easy pull toward each other. Leave each other some room, too.'],
  比和: ['日干同气，想法相近，像并肩的朋友。遇到分歧时，轮流做决定会更顺。', 'Same element day stems: similar instincts, like friends side by side. Take turns deciding when you differ.'],
  生: ['日干相生，一方自然会照顾、成全另一方。被照顾的一方，也可以多说一声谢谢。', 'One day stem nourishes the other. Whoever is supported can say thank you often.'],
  克: ['日干相克，节奏和做事方式不同，正好互相提醒。说话时先肯定，再提建议。', 'The day stems check each other: different pace and style can keep you both sharp. Affirm first, then suggest.'],
  六合: ['有六合，相处中容易找到默契。', 'A six-harmony link: easy to find an unspoken rhythm.'],
  三合: ['两人合起来成三合局，一起做事时容易形成合力。', 'Together you complete a three-harmony frame: good for shared projects.'],
  半合: ['有半合，在某些事上很容易想到一处。', 'A half-harmony: on some things you think alike.'],
  六冲: ['有六冲，节奏、作息或关注点可能不同。提前说好安排，彼此留出空间。', 'A clash: your pace or routines may differ. Agree on plans early and give each other space.'],
  相刑: ['有相刑，细节上可能较真。把期待说清楚，少一些猜测。', 'A punishment link: details may feel sharp. Say your expectations plainly.'],
  相害: ['有相害，小误会可能积累。有话及时说，常常确认彼此的感受。', 'A harm link: small misunderstandings can pile up. Check in with each other often.'],
};
export function notesFor(result) {
  const types = new Set([result.day.type, ...result.branches.map((b) => b.type), ...result.sanhe.map((s) => s.type)]);
  return [...types].filter((t) => NOTE[t]).map((t) => ({ type: t, text: NOTE[t] }));
}

/**
 * The full chart for a saved profile, through the SAME pipeline as the main 命盘 (birthInput → computeMingpan):
 * birthplace wall time + IANA zone → instant; 年/月 by solar terms in 北京时间; 日/时 by the zone's standard time
 * (or 真太阳时 when switched on). Old profiles without a stored zone fall back to Beijing time, as they were entered.
 */
export function profileChart(profile) {
  if (!profile?.date) return null;
  try {
    return computeMingpan(birthInput(profileBirth(profile))).chart;
  } catch { return null; }
}
export const profilePillars = (profile) => profileChart(profile)?.pillars ?? null;
