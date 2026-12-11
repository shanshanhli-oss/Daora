/**
 * 八字 专业版 helpers (Pass 16). Pure functions over the pillars that `computeMingpan` already cast — no second clock.
 * 身宫 and 胎息 come from lunar-javascript at the same pillar clock and are cross-checked in tests.
 */
import { LunarUtil, Solar } from 'lunar-javascript';
import { STEMS, BRANCHES, STEM_ELEMENT, BRANCH_ELEMENT } from './core.js';
import { tenGod } from './flow-layers.js';
import { minorCycles, solarMonths } from './chart-details.js';
import { matrixRelations } from './relations.js';

const mod = (v, n) => ((v % n) + n) % n;
export const CYCLE = Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]);
export const yearGanZhi = (year) => CYCLE[mod(year - 4, 60)];

/** Unsoftened 十二长生 (Pro only; Basic keeps lifeStage's soft words). */
export function rawLifeStage(stem, branch) {
  const index = BRANCHES.indexOf(branch) * (STEMS.indexOf(stem) % 2 === 0 ? 1 : -1);
  return LunarUtil.CHANG_SHENG[mod(index + LunarUtil.CHANG_SHENG_OFFSET[stem], 12)];
}
export const STAGE_PLAIN = { 长生: '萌发', 沐浴: '洗练', 冠带: '成形', 临官: '自立', 帝旺: '鼎盛', 衰: '渐缓', 病: '气弱', 死: '静歇', 墓: '入库', 绝: '受气', 胎: '孕育', 养: '涵养' };

/** 胎息: 日干 五合 + 日支 六合 (equals lunar-javascript getTaiXi). Works without an hour. */
const STEM_PARTNER = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' };
const BRANCH_PARTNER = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
export const taiXi = (dayGz) => STEM_PARTNER[dayGz[0]] + BRANCH_PARTNER[dayGz[1]];

/** 身宫 from the pillar clock (needs the hour). Same clock and 子时 sect as the chart. */
export function shenGong(clock, ziRule = 'next_day') {
  const [d, t] = String(clock).split(' ');
  if (!t) return null;
  const [y, m, day] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
  const ec = Solar.fromYmdHms(y, m, day, h, mi, 0).getLunar().getEightChar();
  ec.setSect(ziRule === 'next_day' ? 1 : 2);
  return ec.getShenGong();
}

/** 人元司令分野 (渊海子平 table; schools differ — named in 排法说明). Days counted from the month's 节. */
export const SILING = {
  寅: [['戊', 7], ['丙', 7], ['甲', 16]], 卯: [['甲', 10], ['乙', 20]], 辰: [['乙', 9], ['癸', 3], ['戊', 18]],
  巳: [['戊', 5], ['庚', 9], ['丙', 16]], 午: [['丙', 10], ['己', 9], ['丁', 11]], 未: [['丁', 9], ['乙', 3], ['己', 18]],
  申: [['戊', 7], ['壬', 7], ['庚', 16]], 酉: [['庚', 10], ['辛', 20]], 戌: [['辛', 9], ['丁', 3], ['戊', 18]],
  亥: [['戊', 7], ['甲', 5], ['壬', 18]], 子: [['壬', 10], ['癸', 20]], 丑: [['癸', 9], ['辛', 3], ['己', 18]],
};
export function siling(monthBranch, daysAfterJie) {
  let left = Math.max(0, daysAfterJie);
  for (const [stem, days] of SILING[monthBranch]) { if (left < days) return { stem, table: SILING[monthBranch] }; left -= days; }
  const last = SILING[monthBranch].at(-1); return { stem: last[0], table: SILING[monthBranch] };
}

// 神煞 (one written rule each; base noted). Plain name first; the classical name lives in [data-classical].
const GROUP = (b) => ['申子辰', '寅午戌', '亥卯未', '巳酉丑'].find((g) => g.includes(b));
const BY_GROUP = (table) => (base, branch) => table[GROUP(base)] === branch;
const PATRON = ['丑未', '子申', '亥酉', '亥酉', '丑未', '子申', '丑未', '寅午', '卯巳', '卯巳'];
const TAIJI = ['子午', '子午', '卯酉', '卯酉', '辰戌丑未', '辰戌丑未', '寅亥', '寅亥', '巳申', '巳申'];
const LITERARY = '巳午申酉申酉亥子寅卯';
const LU = '寅卯巳午巳午申酉亥子';
const YANGREN = { 甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子' };
const travel = BY_GROUP({ 申子辰: '寅', 寅午戌: '申', 亥卯未: '巳', 巳酉丑: '亥' });
const peach = BY_GROUP({ 申子辰: '酉', 寅午戌: '卯', 亥卯未: '子', 巳酉丑: '午' });
const canopy = BY_GROUP({ 申子辰: '辰', 寅午戌: '戌', 亥卯未: '未', 巳酉丑: '丑' });
const general = BY_GROUP({ 申子辰: '子', 寅午戌: '午', 亥卯未: '卯', 巳酉丑: '酉' });
const jiesha = BY_GROUP({ 申子辰: '巳', 寅午戌: '亥', 亥卯未: '申', 巳酉丑: '寅' });
const wangshen = BY_GROUP({ 申子辰: '亥', 寅午戌: '巳', 亥卯未: '寅', 巳酉丑: '申' });
const GUCHEN = { 亥子丑: ['寅', '戌'], 寅卯辰: ['巳', '丑'], 巳午未: ['申', '辰'], 申酉戌: ['亥', '未'] };
export const SHENSHA_PLAIN = {
  天乙贵人: ['贵人相助', '传统上说遇事较易得到援手'], 太极贵人: ['求知之象', '喜欢追问根本，适合钻研'], 文昌: ['文思之象', '利读书、写作与表达'],
  禄神: ['自立之象', '靠自己的手艺立足'], 羊刃: ['刚劲之气', '干劲足、边界感强；留意节奏，张弛有度'], 将星: ['主心之象', '有担当，常被推到前面'],
  驿马: ['走动之象', '出行与变动较多'], 桃花: ['人缘之象', '亲和、容易被看见'], 华盖: ['独思之象', '偏艺术、思辨的气质'],
  劫煞: ['起伏之象', '取舍与变动较多，适合把事情分成小段来做'], 亡神: ['收敛之象', '宜把想法先沉淀一下再说出口'],
  孤辰: ['独处之象', '喜欢安静与自己的空间'], 寡宿: ['独处之象', '给自己留一点独处，也不妨主动联络身边人'], 魁罡: ['果断之象', '有主见、认定了就会坚持；留意倾听'],
};
/** 神煞 for one column's 干支 against the natal 日干 / 年支 / 日支. */
export function shensha(gz, pillars, { isDay = false } = {}) {
  const ds = STEMS.indexOf(pillars.day[0]); const b = gz[1];
  const bases = [pillars.year[1], pillars.day[1]];
  const any = (fn) => bases.some((base) => fn(base, b));
  const gu = Object.entries(GUCHEN).find(([g]) => g.includes(pillars.year[1]))[1];
  return [
    PATRON[ds].includes(b) && '天乙贵人', TAIJI[ds].includes(b) && '太极贵人', LITERARY[ds] === b && '文昌', LU[ds] === b && '禄神',
    YANGREN[pillars.day[0]] === b && '羊刃', any(general) && '将星', any(travel) && '驿马', any(peach) && '桃花', any(canopy) && '华盖',
    any(jiesha) && '劫煞', any(wangshen) && '亡神', gu[0] === b && '孤辰', gu[1] === b && '寡宿',
    isDay && ['庚辰', '庚戌', '壬辰', '戊戌'].includes(gz) && '魁罡',
  ].filter(Boolean);
}

const xunKong = (gz) => { const i = CYCLE.indexOf(gz); const start = i - (i % 10); return BRANCHES[mod(BRANCHES.indexOf(CYCLE[start][1]) - 2, 12)] + BRANCHES[mod(BRANCHES.indexOf(CYCLE[start][1]) - 1, 12)]; };
export { xunKong };

/** One matrix column (natal or dynamic). */
export function buildColumn(pillars, gz, { key, label, dynamic = false, isDay = false } = {}) {
  if (!gz) return { key, label, gz: null, dynamic, empty: true };
  const dayStem = pillars.day[0];
  const dayKong = xunKong(pillars.day); const yearKong = xunKong(pillars.year);
  return {
    key, label, gz, dynamic,
    god: isDay ? '日主' : tenGod(dayStem, gz[0]),
    stem: gz[0], branch: gz[1], stemElement: STEM_ELEMENT[gz[0]], branchElement: BRANCH_ELEMENT[gz[1]],
    hidden: (LunarUtil.ZHI_HIDE_GAN[gz[1]] || []).map((s) => ({ stem: s, god: tenGod(dayStem, s) })),
    stage: rawLifeStage(dayStem, gz[1]), selfStage: rawLifeStage(gz[0], gz[1]),
    kong: { own: xunKong(gz), inDay: dayKong.includes(gz[1]) && !isDay, inYear: yearKong.includes(gz[1]) && key !== 'year' },
    naYin: LunarUtil.NAYIN[gz], shensha: shensha(gz, pillars, { isDay }),
  };
}

/**
 * The shared 时运 cursor → columns. sel = { dy, ly, lm, ld } (indexes / year / 1–12 节-month / 'YYYY-MM-DD').
 * Before 起运 the 大运 column becomes 小运 for that year. Returns { columns, strips, cursor }.
 */
export function flowSelection(chart, birthYear, sel = {}, today = new Date()) {
  const cycles = chart.luck?.cycles || [];
  const minors = minorCycles(chart, birthYear);
  const thisYear = today.getFullYear();
  let dy = Number.isInteger(sel.dy) ? sel.dy : cycles.findIndex((c) => c.startYear <= thisYear && thisYear <= c.endYear);
  if (sel.dy === -1) dy = -1; // 小运
  const decade = dy >= 0 ? cycles[dy] : null;
  const years = decade ? Array.from({ length: 10 }, (_, i) => decade.startYear + i) : minors.map((m) => m.year);
  let ly = Number.isInteger(sel.ly) ? sel.ly : (years.includes(thisYear) ? thisYear : sel.dy != null ? years[0] : null);
  if (ly != null && !years.includes(ly)) ly = years[0];
  const months = ly ? solarMonths(ly) : [];
  const lm = ly && Number.isInteger(sel.lm) && sel.lm >= 1 && sel.lm <= 12 ? sel.lm : null;
  let ld = lm && /^\d{4}-\d{2}-\d{2}$/.test(sel.ld || '') ? sel.ld : null;
  const monthStart = lm ? months[lm - 1].day : null; const monthEnd = lm ? (lm < 12 ? months[lm].day : null) : null;
  const days = [];
  if (lm) {
    const [y, m, d] = monthStart.split('-').map(Number);
    for (let i = 0; i < 31; i++) { const dt = new Date(Date.UTC(y, m - 1, d + i)); const iso = dt.toISOString().slice(0, 10); if (monthEnd && iso >= monthEnd) break; if (!monthEnd && i >= 29) break; days.push({ day: iso, gz: Solar.fromYmd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()).getLunar().getDayInGanZhi() }); }
    if (ld && !days.some((x) => x.day === ld)) ld = null;
  }
  const columns = [];
  const minorFor = (y) => minors.find((m) => m.year === y)?.pillar;
  if (decade) columns.push({ key: 'dy', label: '大运', gz: decade.ganZhi });
  else if (ly && minorFor(ly)) columns.push({ key: 'xy', label: '小运', gz: minorFor(ly) });
  if (ly) columns.push({ key: 'ly', label: '流年', gz: yearGanZhi(ly) });
  if (lm) columns.push({ key: 'lm', label: '流月', gz: months[lm - 1].pillar });
  if (ld) columns.push({ key: 'ld', label: '流日', gz: days.find((x) => x.day === ld).gz });
  return { dy, ly, lm, ld, decade, cycles, minors, years, months, days, columns };
}

export function proMatrix(chart, flow) {
  const p = chart.pillars;
  const natal = [['year', '年柱'], ['month', '月柱'], ['day', '日柱'], ['hour', '时柱']].map(([key, label]) => buildColumn(p, p[key], { key, label, isDay: key === 'day' }));
  const dyn = flow.columns.map((c) => buildColumn(p, c.gz, { ...c, dynamic: true }));
  const cols = [...natal, ...dyn];
  return { cols, relations: matrixRelations(cols.filter((c) => c.gz).map((c) => ({ key: c.key, gz: c.gz, dynamic: c.dynamic }))) };
}

/** 五行 counted for dots (8 characters + nothing else; no %, no score). */
export function elementCounts(pillars) {
  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const gz of Object.values(pillars)) if (gz) { counts[STEM_ELEMENT[gz[0]]] += 1; counts[BRANCH_ELEMENT[gz[1]]] += 1; }
  return counts;
}
