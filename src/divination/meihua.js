/**
 * 梅花易数 reference engine for DAORA (邵雍 tradition, 《梅花易数》卷一 起卦法).
 * Original implementation from the traditional rules.
 * 先天数: 乾1 兑2 离3 震4 巽5 坎6 艮7 坤8. Remainder 0 counts as 8 (trigram) or 6 (moving line).
 */
import {
  TRIGRAMS,
  XIANTIAN_NUMBER_ORDER,
  BRANCHES,
  hexagramFromTrigrams,
  hexagramFromLines,
  nuclearLines,
  relation,
} from './core.js';
import { calendarFacts } from './calendar.js';

export function trigramByNumber(n) {
  if (!Number.isInteger(n) || n < 1) throw new Error(`Positive whole number needed, got ${n}`);
  return XIANTIAN_NUMBER_ORDER[(n % 8 || 8) - 1];
}
export function movingByNumber(n) {
  if (!Number.isInteger(n) || n < 1) throw new Error(`Positive whole number needed, got ${n}`);
  return n % 6 || 6;
}
/** 地支数: 子1 丑2 … 亥12. */
export function branchNumber(branch) {
  const i = BRANCHES.indexOf(branch);
  if (i < 0) throw new Error(`Not a branch ${branch}`);
  return i + 1;
}

const TIYONG = {
  same: { zh: '体用比和', en: 'Body and use share an element', tone: 'favourable' },
  generatesSelf: { zh: '用生体', en: 'Use feeds the body', tone: 'favourable' },
  selfControls: { zh: '体克用', en: 'Body masters use', tone: 'favourable-with-effort' },
  selfGenerates: { zh: '体生用', en: 'Body feeds use (drain)', tone: 'draining' },
  controlsSelf: { zh: '用克体', en: 'Use masters the body', tone: 'unfavourable' },
};

/**
 * Build a 梅花 figure from upper / lower trigram numbers and a moving line.
 * @param {object} o { upper, lower, moving } with upper/lower as trigram names, moving 1–6.
 * @param {object} [opts] { qianKunNuclear: 'self' | 'fromChanged' }
 */
export function buildFigure({ upper, lower, moving }, { qianKunNuclear = 'self' } = {}) {
  const base = hexagramFromTrigrams(lower, upper);
  const changedLines = base.lines.slice();
  changedLines[moving - 1] = 1 - changedLines[moving - 1];
  const changed = hexagramFromLines(changedLines);
  let nuclear = hexagramFromLines(nuclearLines(base.lines));
  let nuclearNote = null;
  if (qianKunNuclear === 'fromChanged' && (base.no === 1 || base.no === 2)) {
    nuclear = hexagramFromLines(nuclearLines(changedLines));
    nuclearNote = '乾坤互卦取变卦之互';
  }
  // 体用: the trigram holding the moving line is 用, the other is 体.
  const useIsLower = moving <= 3;
  const ti = useIsLower ? upper : lower;
  const yong = useIsLower ? lower : upper;
  const tiEl = TRIGRAMS[ti].element;
  const rel = (a, b) => TIYONG[relation(a, b)];
  const huUpper = nuclear.upper;
  const huLower = nuclear.lower;
  const chUse = useIsLower ? changed.lower : changed.upper; // 变卦 trigram on the 用 side
  return {
    base: { no: base.no, name: base.name, upper, lower, lines: base.lines },
    moving,
    nuclear: { no: nuclear.no, name: nuclear.name, upper: huUpper, lower: huLower, note: nuclearNote },
    changed: { no: changed.no, name: changed.name, upper: changed.upper, lower: changed.lower, lines: changedLines },
    inverse: hexagramFromLines(base.lines.map((b) => 1 - b)).name, // 错卦
    reversed: hexagramFromLines(base.lines.slice().reverse()).name, // 综卦
    ti: { trigram: ti, element: tiEl, position: useIsLower ? 'upper' : 'lower' },
    yong: { trigram: yong, element: TRIGRAMS[yong].element, position: useIsLower ? 'lower' : 'upper' },
    relations: {
      tiYong: rel(tiEl, TRIGRAMS[yong].element),
      nuclearUpper: rel(tiEl, TRIGRAMS[huUpper].element),
      nuclearLower: rel(tiEl, TRIGRAMS[huLower].element),
      changedUse: rel(tiEl, TRIGRAMS[chUse].element),
    },
  };
}

/**
 * 时间起卦 (年月日时起卦).
 * 上卦 = (年支数 + 农历月 + 农历日) mod 8; 下卦 = (… + 时支数) mod 8; 动爻 = (… + 时支数) mod 6.
 * @param {object} at wall time
 * @param {object} [opts] { yearBoundary: 'lichun' | 'lunar', ziRollover, qianKunNuclear }
 *   yearBoundary 'lichun' (default, Holly 19 Nov 2026): 年支 changes at the exact 立春 moment.
 *   'lunar': 年支 from the lunar year (正月初一).
 */
export function meihuaByTime(at, opts = {}) {
  const { yearBoundary = 'lichun' } = opts;
  const cal = calendarFacts(at, opts);
  const y = branchNumber(yearBoundary === 'lichun' ? cal.lunar.yearBranchByLiChun : cal.lunar.yearBranch);
  const m = cal.lunar.month; // leap month counts as its own number (闰月按本月)
  const d = cal.lunar.day;
  const h = branchNumber(cal.lunar.hourBranch);
  const upperSum = y + m + d;
  const lowerSum = y + m + d + h;
  const fig = buildFigure(
    { upper: trigramByNumber(upperSum), lower: trigramByNumber(lowerSum), moving: movingByNumber(lowerSum) },
    opts,
  );
  return {
    method: 'meihua-time',
    inputs: { yearNumber: y, month: m, day: d, hourNumber: h, upperSum, lowerSum, yearBoundary },
    calendar: { pillars: cal.pillars, lunar: cal.lunar },
    ...fig,
  };
}

/**
 * 数字起卦 with two numbers (报数): first → 上卦, second → 下卦,
 * 动爻 = (first + second [+ 时支数]) mod 6, using the full numbers, not the remainders.
 * @param {number} a @param {number} b
 * @param {object} [opts] { hourBranch, movingFrom: 'sums' | 'remainders', qianKunNuclear }
 */
export function meihuaByNumbers(a, b, opts = {}) {
  const { hourBranch = null, movingFrom = 'sums' } = opts;
  const h = hourBranch ? branchNumber(hourBranch) : 0;
  const upper = trigramByNumber(a);
  const lower = trigramByNumber(b);
  const base = movingFrom === 'remainders' ? TRIGRAMS[upper].xiantian + TRIGRAMS[lower].xiantian : a + b;
  const fig = buildFigure({ upper, lower, moving: movingByNumber(base + h) }, opts);
  return { method: 'meihua-numbers', inputs: { a, b, hourNumber: h || null, movingFrom }, ...fig };
}

/**
 * 数字起卦 from a string of digits (e.g. a phone number style input): split into two halves,
 * the first half one shorter when the count is odd (上少下多). Sum each half.
 * One digit only: both trigrams from that digit (modern convention).
 */
export function meihuaByDigits(digits, opts = {}) {
  const ds = String(digits).replace(/\D/g, '').split('').map(Number);
  if (!ds.length) throw new Error('Digits needed');
  if (ds.length === 1) {
    if (ds[0] === 0) throw new Error('A single 0 cannot cast');
    return { ...meihuaByNumbers(ds[0], ds[0], opts), method: 'meihua-digits' };
  }
  const half = Math.floor(ds.length / 2);
  const a = ds.slice(0, half).reduce((s, x) => s + x, 0);
  const b = ds.slice(half).reduce((s, x) => s + x, 0);
  if (a === 0 || b === 0) throw new Error('Each half must sum above zero');
  return {
    ...meihuaByNumbers(a, b, opts),
    method: 'meihua-digits',
    split: [ds.slice(0, half).join(''), ds.slice(half).join('')],
  };
}
