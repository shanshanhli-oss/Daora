/**
 * One shared 干支关系 module (Pass 16). `chartLinks` (chart-details), `interactions` (flow-layers) and the 专业版
 * matrix all read these tables. Each result: { type, part: 'stem'|'branch', members: [colKey…], chars, classical, plain, tone }.
 * tone 'join' = 合/会 (gold solid); 'pause' = 冲/刑/害/破 (ash-violet dashed). No 吉/凶 wording anywhere.
 */
const pairs = (list) => new Set(list.flatMap((p) => [p, p[1] + p[0]]));
export const STEM_COMBINE = pairs(['甲己', '乙庚', '丙辛', '丁壬', '戊癸']);
export const STEM_CLASH = pairs(['甲庚', '乙辛', '丙壬', '丁癸']);
export const SIX_COMBINE = pairs(['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未']);
export const SIX_CLASH = pairs(['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥']);
export const PUNISH_ZIMAO = pairs(['子卯']);
export const PUNISH_YSS = pairs(['寅巳', '巳申', '申寅']);
export const PUNISH_CXW = pairs(['丑戌', '戌未', '未丑']);
export const SELF_PUNISH = '辰午酉亥';
export const HARM = pairs(['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌']);
export const BREAK = pairs(['子酉', '卯午', '辰丑', '未戌', '寅亥', '巳申']);
export const TRINES = { 申子辰: '水', 亥卯未: '木', 寅午戌: '火', 巳酉丑: '金' };
export const SEASONS = { 寅卯辰: '木', 巳午未: '火', 申酉戌: '金', 亥子丑: '水' };

export const RELATION_COPY = {
  天干五合: { plain: '相合相成', legacy: '合', tone: 'join' },
  天干相冲: { plain: '彼此相对，带动变化', legacy: '冲', tone: 'pause' },
  六合: { plain: '相合相成', legacy: '合', tone: 'join' },
  六冲: { plain: '彼此相对，带动变化', legacy: '冲', tone: 'pause' },
  子卯刑: { plain: '礼数需留意', legacy: '礼数需留意', tone: 'pause' },
  寅巳申刑: { plain: '势强相争', legacy: '势强相争', tone: 'pause' },
  丑戌未刑: { plain: '恩义需经营', legacy: '恩义需经营', tone: 'pause' },
  自刑: { plain: '自我较劲', legacy: '自我较劲', tone: 'pause' },
  六害: { plain: '彼此相妨', legacy: '彼此相妨', tone: 'pause' },
  相破: { plain: '小处需磨合', legacy: null, tone: 'pause' },
  三合: { plain: '三方相聚', legacy: null, tone: 'join' },
  半合: { plain: '两方相应', legacy: null, tone: 'join' },
  三会: { plain: '同季相会', legacy: null, tone: 'join' },
};

const PAIR_RULES = [
  ['天干五合', 0, (x, y) => STEM_COMBINE.has(x + y)],
  ['天干相冲', 0, (x, y) => STEM_CLASH.has(x + y)],
  ['六合', 1, (x, y) => SIX_COMBINE.has(x + y)],
  ['六冲', 1, (x, y) => SIX_CLASH.has(x + y)],
  ['子卯刑', 1, (x, y) => PUNISH_ZIMAO.has(x + y)],
  ['寅巳申刑', 1, (x, y) => PUNISH_YSS.has(x + y)],
  ['丑戌未刑', 1, (x, y) => PUNISH_CXW.has(x + y)],
  ['六害', 1, (x, y) => HARM.has(x + y)],
  ['自刑', 1, (x, y) => x === y && SELF_PUNISH.includes(x)],
  ['相破', 1, (x, y) => BREAK.has(x + y)],
];
const entry = (type, part, members, chars, extra = {}) => ({ type, part: part ? 'branch' : 'stem', members, chars, classical: type, plain: RELATION_COPY[type].plain, tone: RELATION_COPY[type].tone, ...extra });

/** Pairwise relations between two columns [{key, gz}]. */
export function pairRelations(a, b) {
  const out = [];
  for (const [type, part, test] of PAIR_RULES) if (test(a.gz[part], b.gz[part])) out.push(entry(type, part, [a.key, b.key], a.gz[part] + b.gz[part]));
  return out;
}

/** Group relations (三合 full/半, 三会 full) among columns; members must be real columns, missing member reported faded. */
export function groupRelations(cols) {
  const out = [];
  for (const [group, element] of Object.entries(TRINES)) {
    const hit = cols.filter((c) => group.includes(c.gz[1]));
    const chars = [...new Set(hit.map((c) => c.gz[1]))];
    if (chars.length === 3) out.push(entry('三合', 1, hit.map((c) => c.key), group, { element }));
    else if (chars.length === 2 && chars.includes(group[1])) out.push(entry('半合', 1, hit.map((c) => c.key), chars.join(''), { element, missing: [...group].find((g) => !chars.includes(g)) }));
  }
  for (const [group, element] of Object.entries(SEASONS)) {
    const hit = cols.filter((c) => group.includes(c.gz[1]));
    if (new Set(hit.map((c) => c.gz[1])).size === 3) out.push(entry('三会', 1, hit.map((c) => c.key), group, { element }));
  }
  return out;
}

/**
 * Relations for a matrix: natal pillars among themselves, plus each dynamic column against the natal pillars
 * (never dynamic against dynamic, per the Pass 16 readability rule). cols: [{key, gz, dynamic?}].
 */
export function matrixRelations(cols) {
  const natal = cols.filter((c) => c.gz && !c.dynamic);
  const dynamic = cols.filter((c) => c.gz && c.dynamic);
  const out = [];
  natal.forEach((a, i) => natal.slice(i + 1).forEach((b) => out.push(...pairRelations(a, b))));
  for (const d of dynamic) natal.forEach((n) => out.push(...pairRelations(d, n).map((r) => ({ ...r, dynamic: d.key }))));
  out.push(...groupRelations(natal));
  for (const d of dynamic) out.push(...groupRelations([...natal, d]).filter((r) => r.members.includes(d.key)).map((r) => ({ ...r, dynamic: d.key })));
  return out;
}
