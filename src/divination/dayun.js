import { HIDDEN_STEMS } from '../bazi.js';
import { BRANCHES, STEM_ELEMENT, GENERATES, CONTROLS } from './core.js';

const combinations = ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'];
const joins = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'];
const groups = {
  寅卯辰: '木',
  巳午未: '火',
  申酉戌: '金',
  亥子丑: '水',
  申子辰: '水',
  亥卯未: '木',
  寅午戌: '火',
  巳酉丑: '金',
};
const positions = [0.5, 1, 0.8, 0.5];
const hasPair = (pairs, a, b) => a !== b && pairs.some((pair) => pair.includes(a) && pair.includes(b));
const clash = (a, b) => Math.abs(BRANCHES.indexOf(a) - BRANCHES.indexOf(b)) === 6;
const clip = (value, max) => Math.max(-max, Math.min(max, value));

export function phaseWeights(chart) {
  const master = STEM_ELEMENT[chart.pillars.day[0]];
  const source = Object.keys(GENERATES).find((phase) => GENERATES[phase] === master);
  const { scores } = chart.strength;
  const support = (scores[master] + scores[source]) / Object.values(scores).reduce((sum, value) => sum + value, 0);
  // A balancing interpretation based on seasonal weighted peer and resource qi.
  if (support <= 0.5) {
    return {
      [source]: 2,
      [master]: 1,
      [GENERATES[master]]: 0,
      [CONTROLS[master]]: -1.5,
      [Object.keys(CONTROLS).find((phase) => CONTROLS[phase] === master)]: -1,
    };
  }
  const output = GENERATES[master];
  return {
    [output]: 2,
    [CONTROLS[master]]: 1,
    [master]: -1,
    [source]: -1.5,
    [Object.keys(CONTROLS).find((phase) => CONTROLS[phase] === master)]: 0,
  };
}

export function dayunCurve(chart) {
  const natal = Object.values(chart.pillars).filter(Boolean);
  const branches = natal.map((pillar) => pillar[1]);
  const weights = phaseWeights(chart);
  const weight = (stem) => weights[STEM_ELEMENT[stem]];
  return chart.luck.cycles.map(({ ganZhi: [stem, branch] }) => {
    let first = weight(stem);
    let second = HIDDEN_STEMS[branch].reduce((sum, [hidden, portion]) => sum + (weight(hidden) * portion) / 10, 0);
    if (natal.some(([other]) => hasPair(combinations, stem, other))) first *= 0.5;
    if (branches.some((other) => hasPair(joins, branch, other))) second *= 0.7;
    const clashes = branches.filter((other) => clash(branch, other));
    if (clashes.length) {
      second *= 0.7;
      second += clip(
        branches.reduce(
          (sum, other, index) =>
            clash(branch, other) ? sum - 0.5 * weight(HIDDEN_STEMS[other][0][0]) * positions[index] : sum,
          0,
        ),
        1,
      );
    }
    for (const [group, phase] of Object.entries(groups)) {
      if (group.includes(branch) && [...group].every((item) => item === branch || branches.includes(item)))
        second += weights[phase];
    }
    return [clip(0.7 * first + 0.3 * second, 1.25), clip(0.3 * first + 0.7 * second, 1.25)];
  });
}
