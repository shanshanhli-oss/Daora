/**
 * DAORA divination engine · shared tables.
 * Original code written for DAORA from the traditional rules (京房纳甲 / 火珠林 / 梅花易数).
 * Line order everywhere: index 0 = 初爻 (bottom), 5 = 上爻 (top).
 * 1 = yang (solid), 0 = yin (broken).
 */

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

export const BRANCH_ELEMENT = {
  子: '水',
  丑: '土',
  寅: '木',
  卯: '木',
  辰: '土',
  巳: '火',
  午: '火',
  未: '土',
  申: '金',
  酉: '金',
  戌: '土',
  亥: '水',
};
export const STEM_ELEMENT = {
  甲: '木',
  乙: '木',
  丙: '火',
  丁: '火',
  戊: '土',
  己: '土',
  庚: '金',
  辛: '金',
  壬: '水',
  癸: '水',
};

/** 相生: key generates value. 相克: key controls value. */
export const GENERATES = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
export const CONTROLS = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

/**
 * The eight trigrams. lines are bottom → top.
 * xiantian: 先天数 used by 梅花易数 (乾1 兑2 离3 震4 巽5 坎6 艮7 坤8).
 * najia: 京房纳甲. inner = when the trigram is the lower (内卦), outer = upper (外卦).
 *   Stems: 乾内甲外壬, 坤内乙外癸, 艮丙, 兑丁, 坎戊, 离己, 震庚, 巽辛.
 *   Branches: yang trigrams run forward (顺) by two, yin trigrams run backward (逆) by two.
 */
export const TRIGRAMS = {
  乾: {
    name: '乾',
    en: 'Heaven',
    symbol: '☰',
    lines: [1, 1, 1],
    element: '金',
    xiantian: 1,
    inner: { stem: '甲', branches: ['子', '寅', '辰'] },
    outer: { stem: '壬', branches: ['午', '申', '戌'] },
  },
  兑: {
    name: '兑',
    en: 'Lake',
    symbol: '☱',
    lines: [1, 1, 0],
    element: '金',
    xiantian: 2,
    inner: { stem: '丁', branches: ['巳', '卯', '丑'] },
    outer: { stem: '丁', branches: ['亥', '酉', '未'] },
  },
  离: {
    name: '离',
    en: 'Fire',
    symbol: '☲',
    lines: [1, 0, 1],
    element: '火',
    xiantian: 3,
    inner: { stem: '己', branches: ['卯', '丑', '亥'] },
    outer: { stem: '己', branches: ['酉', '未', '巳'] },
  },
  震: {
    name: '震',
    en: 'Thunder',
    symbol: '☳',
    lines: [1, 0, 0],
    element: '木',
    xiantian: 4,
    inner: { stem: '庚', branches: ['子', '寅', '辰'] },
    outer: { stem: '庚', branches: ['午', '申', '戌'] },
  },
  巽: {
    name: '巽',
    en: 'Wind',
    symbol: '☴',
    lines: [0, 1, 1],
    element: '木',
    xiantian: 5,
    inner: { stem: '辛', branches: ['丑', '亥', '酉'] },
    outer: { stem: '辛', branches: ['未', '巳', '卯'] },
  },
  坎: {
    name: '坎',
    en: 'Water',
    symbol: '☵',
    lines: [0, 1, 0],
    element: '水',
    xiantian: 6,
    inner: { stem: '戊', branches: ['寅', '辰', '午'] },
    outer: { stem: '戊', branches: ['申', '戌', '子'] },
  },
  艮: {
    name: '艮',
    en: 'Mountain',
    symbol: '☶',
    lines: [0, 0, 1],
    element: '土',
    xiantian: 7,
    inner: { stem: '丙', branches: ['辰', '午', '申'] },
    outer: { stem: '丙', branches: ['戌', '子', '寅'] },
  },
  坤: {
    name: '坤',
    en: 'Earth',
    symbol: '☷',
    lines: [0, 0, 0],
    element: '土',
    xiantian: 8,
    inner: { stem: '乙', branches: ['未', '巳', '卯'] },
    outer: { stem: '癸', branches: ['丑', '亥', '酉'] },
  },
};

/** 先天八卦 ring, clockwise from the top (south at top, east on the left). */
export const XIANTIAN_RING = ['乾', '巽', '坎', '艮', '坤', '震', '离', '兑'];
/** 先天数 order 1–8. */
export const XIANTIAN_NUMBER_ORDER = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

export function trigramFromLines(lines) {
  const key = lines.join('');
  const found = Object.values(TRIGRAMS).find((t) => t.lines.join('') === key);
  if (!found) throw new Error(`Not a trigram: ${key}`);
  return found.name;
}

/** King Wen sequence: [number, name, lower, upper]. Standard received order. */
const KING_WEN = [
  [1, '乾为天', '乾', '乾'],
  [2, '坤为地', '坤', '坤'],
  [3, '水雷屯', '震', '坎'],
  [4, '山水蒙', '坎', '艮'],
  [5, '水天需', '乾', '坎'],
  [6, '天水讼', '坎', '乾'],
  [7, '地水师', '坎', '坤'],
  [8, '水地比', '坤', '坎'],
  [9, '风天小畜', '乾', '巽'],
  [10, '天泽履', '兑', '乾'],
  [11, '地天泰', '乾', '坤'],
  [12, '天地否', '坤', '乾'],
  [13, '天火同人', '离', '乾'],
  [14, '火天大有', '乾', '离'],
  [15, '地山谦', '艮', '坤'],
  [16, '雷地豫', '坤', '震'],
  [17, '泽雷随', '震', '兑'],
  [18, '山风蛊', '巽', '艮'],
  [19, '地泽临', '兑', '坤'],
  [20, '风地观', '坤', '巽'],
  [21, '火雷噬嗑', '震', '离'],
  [22, '山火贲', '离', '艮'],
  [23, '山地剥', '坤', '艮'],
  [24, '地雷复', '震', '坤'],
  [25, '天雷无妄', '震', '乾'],
  [26, '山天大畜', '乾', '艮'],
  [27, '山雷颐', '震', '艮'],
  [28, '泽风大过', '巽', '兑'],
  [29, '坎为水', '坎', '坎'],
  [30, '离为火', '离', '离'],
  [31, '泽山咸', '艮', '兑'],
  [32, '雷风恒', '巽', '震'],
  [33, '天山遁', '艮', '乾'],
  [34, '雷天大壮', '乾', '震'],
  [35, '火地晋', '坤', '离'],
  [36, '地火明夷', '离', '坤'],
  [37, '风火家人', '离', '巽'],
  [38, '火泽睽', '兑', '离'],
  [39, '水山蹇', '艮', '坎'],
  [40, '雷水解', '坎', '震'],
  [41, '山泽损', '兑', '艮'],
  [42, '风雷益', '震', '巽'],
  [43, '泽天夬', '乾', '兑'],
  [44, '天风姤', '巽', '乾'],
  [45, '泽地萃', '坤', '兑'],
  [46, '地风升', '巽', '坤'],
  [47, '泽水困', '坎', '兑'],
  [48, '水风井', '巽', '坎'],
  [49, '泽火革', '离', '兑'],
  [50, '火风鼎', '巽', '离'],
  [51, '震为雷', '震', '震'],
  [52, '艮为山', '艮', '艮'],
  [53, '风山渐', '艮', '巽'],
  [54, '雷泽归妹', '兑', '震'],
  [55, '雷火丰', '离', '震'],
  [56, '火山旅', '艮', '离'],
  [57, '巽为风', '巽', '巽'],
  [58, '兑为泽', '兑', '兑'],
  [59, '风水涣', '坎', '巽'],
  [60, '水泽节', '兑', '坎'],
  [61, '风泽中孚', '兑', '巽'],
  [62, '雷山小过', '艮', '震'],
  [63, '水火既济', '离', '坎'],
  [64, '火水未济', '坎', '离'],
];

const BY_KEY = new Map();
export const HEXAGRAMS = KING_WEN.map(([no, name, lower, upper]) => {
  const lines = [...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines];
  const h = { no, name, lower, upper, lines, key: lines.join(''), symbol: String.fromCodePoint(0x4dbf + no) };
  BY_KEY.set(h.key, h);
  return h;
});

export function hexagramFromLines(lines) {
  if (!Array.isArray(lines) || lines.length !== 6) throw new Error('Six lines needed');
  const h = BY_KEY.get(lines.join(''));
  if (!h) throw new Error(`Unknown hexagram ${lines.join('')}`);
  return h;
}

export function hexagramFromTrigrams(lower, upper) {
  return hexagramFromLines([...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines]);
}

/** 互卦: lower from lines 2–4, upper from lines 3–5 (indices 1–3 and 2–4). */
export function nuclearLines(lines) {
  return [lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]];
}

/** Five-element relation of `other` seen from `self`. */
export function relation(self, other) {
  if (self === other) return 'same';
  if (GENERATES[self] === other) return 'selfGenerates';
  if (GENERATES[other] === self) return 'generatesSelf';
  if (CONTROLS[self] === other) return 'selfControls';
  if (CONTROLS[other] === self) return 'controlsSelf';
  throw new Error('impossible');
}
