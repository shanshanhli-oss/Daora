/**
 * 六爻纳甲 reference engine for DAORA (京房八宫 / 火珠林 tradition).
 * Original implementation from the traditional rules.
 * Input lines are bottom-up (index 0 = 初爻) with values 6 老阴, 7 少阳, 8 少阴, 9 老阳.
 */
import {
  TRIGRAMS,
  BRANCHES,
  BRANCH_ELEMENT,
  hexagramFromLines,
  trigramFromLines,
  nuclearLines,
  relation,
} from './core.js';
import { calendarFacts } from './calendar.js';

export const LINE_VALUES = {
  6: { yang: 0, moving: true, zh: '老阴', en: 'Old yin', mark: '×', huozhulin: '交' },
  7: { yang: 1, moving: false, zh: '少阳', en: 'Young yang', mark: '', huozhulin: '单' },
  8: { yang: 0, moving: false, zh: '少阴', en: 'Young yin', mark: '', huozhulin: '拆' },
  9: { yang: 1, moving: true, zh: '老阳', en: 'Old yang', mark: '○', huozhulin: '重' },
};

export const SPIRITS = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'];
const SPIRIT_START = { 甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5 };

export const RELATIVES = {
  same: '兄弟',
  selfGenerates: '子孙',
  generatesSelf: '父母',
  selfControls: '妻财',
  controlsSelf: '官鬼',
};
const RELATIVE_ORDER = ['父母', '兄弟', '子孙', '妻财', '官鬼'];
const STAGE_NAMES = ['八纯', '一世', '二世', '三世', '四世', '五世', '游魂', '归魂'];

/**
 * Three coins → line value.
 * convention 'zi-yang' (DAORA live): 字 face = 3, 背 = 2.
 * convention 'bei-yang' (火珠林 单拆重交 by counting 背): 背 = 3, 字 = 2.
 * Both give the same probabilities (6:1/8, 7:3/8, 8:3/8, 9:1/8); only the face labels differ.
 */
export function lineFromCoins(faces, convention = 'zi-yang') {
  if (!Array.isArray(faces) || faces.length !== 3) throw new Error('Three coins');
  const yangFace = convention === 'bei-yang' ? 'bei' : 'zi';
  return faces.reduce((sum, f) => {
    if (f !== 'zi' && f !== 'bei') throw new Error(`Coin face must be zi or bei, got ${f}`);
    return sum + (f === yangFace ? 3 : 2);
  }, 0);
}

export function castCoins(rng = Math.random, convention = 'zi-yang') {
  const faces = [0, 1, 2].map(() => (rng() < 0.5 ? 'zi' : 'bei'));
  return { faces, value: lineFromCoins(faces, convention) };
}

/* ---------- 八宫: generate the 64 by the palace transformation sequence ---------- */
const PALACE = new Map();
(function buildPalaces() {
  for (const p of Object.values(TRIGRAMS)) {
    const base = [...p.lines, ...p.lines];
    const flip = (arr, i) => {
      arr[i] = 1 - arr[i];
    };
    const stages = [];
    let cur = base.slice();
    stages.push({ lines: cur.slice(), shi: 6 });
    for (let k = 0; k < 5; k += 1) {
      flip(cur, k);
      stages.push({ lines: cur.slice(), shi: k + 1 });
    }
    const you = cur.slice();
    you[3] = base[3]; // 游魂: 五世 with 四爻 restored
    stages.push({ lines: you, shi: 4 });
    const gui = [base[0], base[1], base[2], you[3], you[4], you[5]]; // 归魂: inner trigram returns
    stages.push({ lines: gui, shi: 3 });
    stages.forEach((s, stage) => {
      const key = s.lines.join('');
      if (PALACE.has(key)) throw new Error(`Palace collision ${key}`);
      PALACE.set(key, {
        palace: p.name,
        element: p.element,
        stage,
        stageName: STAGE_NAMES[stage],
        shi: s.shi,
        ying: s.shi > 3 ? s.shi - 3 : s.shi + 3,
      });
    });
  }
  if (PALACE.size !== 64) throw new Error('Palace table incomplete');
})();

export function palaceOf(lines) {
  return PALACE.get(lines.join(''));
}

/** 纳甲 for six lines: stem + branch per line. */
export function najia(lines) {
  const lower = TRIGRAMS[trigramFromLines(lines.slice(0, 3))];
  const upper = TRIGRAMS[trigramFromLines(lines.slice(3, 6))];
  return lines.map((_, i) => {
    const side = i < 3 ? lower.inner : upper.outer;
    const branch = side.branches[i % 3];
    return { stem: side.stem, branch, element: BRANCH_ELEMENT[branch] };
  });
}

export function relativeOf(palaceElement, branch) {
  return RELATIVES[relation(palaceElement, BRANCH_ELEMENT[branch])];
}

function clash(a, b) {
  return Math.abs(BRANCHES.indexOf(a) - BRANCHES.indexOf(b)) === 6;
}
function combine(a, b) {
  return (BRANCHES.indexOf(a) + BRANCHES.indexOf(b)) % 12 === 1;
}

/** 六冲卦 / 六合卦: every pair 初四, 二五, 三上 clashes / combines. */
export function pairTag(nj) {
  const pairs = [
    [0, 3],
    [1, 4],
    [2, 5],
  ];
  if (pairs.every(([a, b]) => clash(nj[a].branch, nj[b].branch))) return '六冲';
  if (pairs.every(([a, b]) => combine(nj[a].branch, nj[b].branch))) return '六合';
  return null;
}

const ADVANCE = { 寅: '卯', 巳: '午', 申: '酉', 亥: '子', 丑: '辰', 辰: '未', 未: '戌', 戌: '丑' };
/** How a moving line's branch turns into its changed branch. */
export function transformation(fromBranch, toBranch) {
  if (ADVANCE[fromBranch] === toBranch) return '化进神';
  if (ADVANCE[toBranch] === fromBranch) return '化退神';
  if (clash(fromBranch, toBranch)) return '回头冲';
  const r = relation(BRANCH_ELEMENT[fromBranch], BRANCH_ELEMENT[toBranch]);
  // 回头生 / 回头克: the changed line acts back on the moving line. The other two are weaker, named plainly.
  return {
    generatesSelf: '回头生',
    controlsSelf: '回头克',
    same: '化比和',
    selfGenerates: '生变爻(泄)',
    selfControls: '克变爻',
  }[r];
}

/**
 * Full 六爻 reading.
 * @param {number[]} values six values 6/7/8/9, bottom → top (初 → 上)
 * @param {object} at wall time {year,month,day,hour,minute}
 * @param {object} [options] { ziRollover: 'midnight' | '23:00' }
 */
export function liuyao(values, at, options = {}) {
  if (!Array.isArray(values) || values.length !== 6) throw new Error('Six line values, 初 → 上');
  values.forEach((v) => {
    if (!LINE_VALUES[v]) throw new Error(`Line value must be 6, 7, 8 or 9, got ${v}`);
  });
  const cal = calendarFacts(at, options);

  const baseLines = values.map((v) => LINE_VALUES[v].yang);
  const movingIdx = values.flatMap((v, i) => (LINE_VALUES[v].moving ? [i] : []));
  const changedLines = baseLines.map((b, i) => (movingIdx.includes(i) ? 1 - b : b));

  const base = hexagramFromLines(baseLines);
  const pal = palaceOf(baseLines);
  const nj = najia(baseLines);
  const start = SPIRIT_START[cal.dayStem];

  const lines = baseLines.map((yang, i) => ({
    position: i + 1,
    value: values[i],
    yang,
    moving: movingIdx.includes(i),
    kind: LINE_VALUES[values[i]].zh,
    stem: nj[i].stem,
    branch: nj[i].branch,
    element: nj[i].element,
    relative: relativeOf(pal.element, nj[i].branch),
    spirit: SPIRITS[(start + i) % 6],
    shi: pal.shi === i + 1,
    ying: pal.ying === i + 1,
    void: cal.dayVoid.includes(nj[i].branch),
    monthClash: clash(nj[i].branch, cal.monthBranch), // 月破
    dayClash: clash(nj[i].branch, cal.dayBranch), // 日冲 (暗动 if still, 冲散 if moving — reading layer)
    hidden: null,
  }));

  // 伏神: any of the five relatives missing from the six lines is taken from the palace's 八纯卦 at the same position.
  const present = new Set(lines.map((l) => l.relative));
  const missing = RELATIVE_ORDER.filter((r) => !present.has(r));
  if (missing.length) {
    const pure = TRIGRAMS[pal.palace];
    const pureLines = [...pure.lines, ...pure.lines];
    const pureNj = najia(pureLines);
    pureNj.forEach((p, i) => {
      const rel = relativeOf(pal.element, p.branch);
      if (missing.includes(rel)) {
        lines[i].hidden = {
          relative: rel,
          stem: p.stem,
          branch: p.branch,
          element: p.element,
          // 飞神 = the visible line above it
          flyRelation: relation(p.element, lines[i].element),
        };
      }
    });
  }

  // 卦身 (月卦身): 阳世从子起, 阴世从午起, count from 初爻 up to the 世爻.
  const shiLine = lines[pal.shi - 1];
  const bodyBranch = BRANCHES[((shiLine.yang ? 0 : 6) + pal.shi - 1) % 12];
  const guaShen = { branch: bodyBranch, onLines: lines.filter((l) => l.branch === bodyBranch).map((l) => l.position) };

  let changed = null;
  if (movingIdx.length) {
    const ch = hexagramFromLines(changedLines);
    const cnj = najia(changedLines);
    const cpal = palaceOf(changedLines);
    changed = {
      no: ch.no,
      name: ch.name,
      lower: ch.lower,
      upper: ch.upper,
      lines: changedLines,
      ownPalace: cpal.palace,
      ownStage: cpal.stageName, // informative only
      najia: cnj.map((c, i) => ({
        position: i + 1,
        stem: c.stem,
        branch: c.branch,
        element: c.element,
        relative: relativeOf(pal.element, c.branch), // 变卦六亲 follow the 本卦宫
        fromMoving: movingIdx.includes(i),
        transformation: movingIdx.includes(i) ? transformation(nj[i].branch, c.branch) : null,
      })),
      pairTag: pairTag(cnj),
    };
  }

  const nuc = hexagramFromLines(nuclearLines(baseLines));
  const allMoving = movingIdx.length === 6;
  return {
    method: 'liuyao',
    calendar: {
      pillars: cal.pillars,
      monthBranch: cal.monthBranch,
      dayBranch: cal.dayBranch,
      dayVoid: cal.dayVoid,
      voids: cal.voids,
      jieqi: cal.jieqi,
      lunar: cal.lunar,
      ziRollover: options.ziRollover || 'midnight',
    },
    base: { no: base.no, name: base.name, lower: base.lower, upper: base.upper, lines: baseLines },
    palace: { name: pal.palace, element: pal.element, stage: pal.stageName, shi: pal.shi, ying: pal.ying },
    soulTag: pal.stage === 6 ? '游魂' : pal.stage === 7 ? '归魂' : null,
    pairTag: pairTag(nj),
    lines,
    moving: movingIdx.map((i) => i + 1),
    changed,
    nuclear: { no: nuc.no, name: nuc.name },
    guaShen,
    missingRelatives: missing,
    // Zhou Yi reading note: all six moving in 乾/坤 → read 用九 / 用六.
    useNineSix: allMoving && base.no === 1 ? '用九' : allMoving && base.no === 2 ? '用六' : null,
  };
}
