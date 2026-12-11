/**
 * Daora in-house 奇门遁甲 engine — 转盘时家奇门 (Pass 15, ruling by 问道罗浮 2026-12-11).
 * Rules (versioned as `rules`): 拆补法 — the 节气 in force at the exact instant (节气 times in UTC+8) chooses the row of the
 * 局 table, and the 符头 (most recent 甲/己 day) chooses the 元 (子午卯酉 上元 · 寅申巳亥 中元 · 辰戌丑未 下元). No 置闰.
 * 天禽寄坤二宫. 晚子时 23:00–23:59 enters the next day's 子时 (日干支 changes). 日柱/时柱 follow the zone's standard time,
 * exactly as the 八字 engine (`computeMingpan`) does. Eight deities: 值符、腾蛇、太阴、六合、白虎、玄武、九地、九天.
 * Pure tables + rotations; no verdict layer.
 */
import { Solar } from 'lunar-javascript';
import { meridianSeconds } from '../divination/meridian.js';

export const QIMEN_ENGINE = { id: 'daora-qimen', version: '1.0.0', rules: 'zhuan-shijia-chaibu-futou-qin2-zi-next-2026-12-11' };
export const STEMS = '甲乙丙丁戊己庚辛壬癸';
export const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
const YANG_TERMS = ['冬至', '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种'];
export const JU_TABLE = {
  冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6], 立春: [8, 5, 2], 雨水: [9, 6, 3], 惊蛰: [1, 7, 4],
  春分: [3, 9, 6], 清明: [4, 1, 7], 谷雨: [5, 2, 8], 立夏: [4, 1, 7], 小满: [5, 2, 8], 芒种: [6, 3, 9],
  夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4], 立秋: [2, 5, 8], 处暑: [1, 4, 7], 白露: [9, 3, 6],
  秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2], 立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1],
};
/** The eight outer palaces clockwise from 坎 (N → NE → E → SE → S → SW → W → NW). */
export const RING = [1, 8, 3, 4, 9, 2, 7, 6];
export const PALACE = {
  1: { name: '坎一宫', gua: '坎', dir: '北', element: '水' }, 2: { name: '坤二宫', gua: '坤', dir: '西南', element: '土' },
  3: { name: '震三宫', gua: '震', dir: '东', element: '木' }, 4: { name: '巽四宫', gua: '巽', dir: '东南', element: '木' },
  5: { name: '中五宫', gua: '中', dir: '中', element: '土' }, 6: { name: '乾六宫', gua: '乾', dir: '西北', element: '金' },
  7: { name: '兑七宫', gua: '兑', dir: '西', element: '金' }, 8: { name: '艮八宫', gua: '艮', dir: '东北', element: '土' },
  9: { name: '离九宫', gua: '离', dir: '南', element: '火' },
};
export const STAR_HOME = { 1: '天蓬', 8: '天任', 3: '天冲', 4: '天辅', 9: '天英', 2: '天芮', 7: '天柱', 6: '天心', 5: '天禽' };
export const DOOR_HOME = { 1: '休门', 8: '生门', 3: '伤门', 4: '杜门', 9: '景门', 2: '死门', 7: '惊门', 6: '开门' };
const DOOR_ELEMENT = { 休门: '水', 生门: '土', 伤门: '木', 杜门: '木', 景门: '火', 死门: '土', 惊门: '金', 开门: '金' };
export const GODS = ['值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'];
const QI_YI = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];
const XUN_YI = { 0: '戊', 10: '己', 20: '庚', 30: '辛', 40: '壬', 50: '癸' };
const BRANCH_PALACE = { 子: 1, 丑: 8, 寅: 8, 卯: 3, 辰: 4, 巳: 4, 午: 9, 未: 2, 申: 2, 酉: 7, 戌: 6, 亥: 6 };
const HORSE = { 申: '寅', 子: '寅', 辰: '寅', 寅: '申', 午: '申', 戌: '申', 巳: '亥', 酉: '亥', 丑: '亥', 亥: '巳', 卯: '巳', 未: '巳' };
/** 六仪击刑: the 仪 on the 天盘 sitting in the palace of the branch it 刑s. */
const JI_XING = { 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 };
const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

const mod = (n, m) => ((n % m) + m) % m;
const step9 = (from, k) => mod(from - 1 + k, 9) + 1;
const cycleIndex = (gz) => { for (let i = 0; i < 60; i += 1) if (STEMS[i % 10] === gz[0] && BRANCHES[i % 12] === gz[1]) return i; return -1; };
const pad = (n) => String(n).padStart(2, '0');
const stamp = (ms) => { const d = new Date(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
const solarAt = (ms) => { const d = new Date(ms); return Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()); };

/** 元 from the 符头 (the most recent 甲 or 己 day, counting today). */
export function yuanOf(dayGz) {
  const stem = STEMS.indexOf(dayGz[0]); const branch = BRANCHES.indexOf(dayGz[1]);
  const head = BRANCHES[mod(branch - (stem % 5), 12)];
  const yuan = '子午卯酉'.includes(head) ? 0 : '寅申巳亥'.includes(head) ? 1 : 2;
  return { yuan, fuTou: STEMS[stem - (stem % 5)] + head };
}

/** Plate from the four pillars and the 节气 (pure; used by the golden vectors). */
export function plateFromPillars({ dayGz, hourGz, term }) {
  const yang = YANG_TERMS.includes(term);
  const { yuan, fuTou } = yuanOf(dayGz);
  const ju = JU_TABLE[term][yuan];
  const earth = {};
  QI_YI.forEach((stem, k) => { earth[step9(ju, yang ? k : -k)] = stem; });
  const where = (stem) => Number(Object.keys(earth).find((p) => earth[p] === stem));
  const hourIdx = cycleIndex(hourGz);
  const xunStart = hourIdx - (hourIdx % 10);
  const xunYi = XUN_YI[xunStart];
  const xunHead = `甲${BRANCHES[xunStart % 12]}`;
  const fuPalace = where(xunYi);
  const zhiFu = STAR_HOME[fuPalace];
  const zhiShi = DOOR_HOME[fuPalace === 5 ? 2 : fuPalace];
  const hourStem = hourGz[0] === '甲' ? xunYi : hourGz[0];
  let target = where(hourStem); if (target === 5) target = 2;
  const ringFrom = fuPalace === 5 ? 2 : fuPalace;
  const starShift = mod(RING.indexOf(target) - RING.indexOf(ringFrom), 8);
  const palaces = {};
  for (let p = 1; p <= 9; p += 1) palaces[p] = { index: p, ...PALACE[p], earth: earth[p], heaven: [], stars: [], door: '', god: '', marks: [] };
  for (const home of RING) {
    const to = RING[mod(RING.indexOf(home) + starShift, 8)];
    palaces[to].stars.push(STAR_HOME[home]); palaces[to].heaven.push(earth[home]);
    if (home === 2) { palaces[to].stars.push('天禽'); palaces[to].heaven.push(earth[5]); palaces[to].qin = true; }
  }
  const steps = hourIdx - xunStart;
  let doorPalace = step9(fuPalace, yang ? steps : -steps); if (doorPalace === 5) doorPalace = 2;
  const doorShift = mod(RING.indexOf(doorPalace) - RING.indexOf(ringFrom), 8);
  for (const home of RING) palaces[RING[mod(RING.indexOf(home) + doorShift, 8)]].door = DOOR_HOME[home];
  GODS.forEach((god, i) => { palaces[RING[mod(RING.indexOf(target) + (yang ? i : -i), 8)]].god = god; });
  const xunBranch = xunStart % 12;
  const voids = [BRANCHES[mod(xunBranch + 10, 12)], BRANCHES[mod(xunBranch + 11, 12)]];
  for (const b of voids) { const m = palaces[BRANCH_PALACE[b]].marks; if (!m.includes('空亡')) m.push('空亡'); }
  const horse = HORSE[hourGz[1]];
  palaces[BRANCH_PALACE[horse]].marks.push('马星');
  for (const p of RING) {
    const cell = palaces[p];
    if (KE[DOOR_ELEMENT[cell.door]] === cell.element) cell.marks.push('门迫');
    if (cell.heaven.some((s) => JI_XING[s] === p)) cell.marks.push('击刑');
  }
  return {
    yinYang: yang ? '阳遁' : '阴遁', ju, term, yuan: ['上元', '中元', '下元'][yuan], fuTou,
    xunHead, xunYi, zhiFu: { star: zhiFu, palace: target }, zhiShi: { door: zhiShi, palace: doorPalace },
    hourStemPalace: target, xunKong: voids, horse: { branch: horse, palace: BRANCH_PALACE[horse] },
    fuYin: starShift === 0, fanYin: starShift === 4,
    palaces: Object.values(palaces),
  };
}

/** Cast a 时家 plate for an instant in a zone (zone standard time for 日/时柱, UTC+8 节气 times). */
export function castQimen({ instant = Date.now(), timeZone = 'Asia/Shanghai' } = {}) {
  const meridian = meridianSeconds(timeZone, instant);
  const standard = instant + meridian * 1000;
  const eight = solarAt(standard).getLunar().getEightChar();
  eight.setSect(1); // 晚子时入次日
  const seasonal = solarAt(instant + 8 * 3600 * 1000).getLunar();
  const pillars = { year: seasonal.getYearInGanZhiExact(), month: seasonal.getMonthInGanZhiExact(), day: eight.getDay(), hour: eight.getTime() };
  const term = seasonal.getPrevJieQi(false).getName();
  const plate = plateFromPillars({ dayGz: pillars.day, hourGz: pillars.hour, term });
  const hour = new Date(standard).getUTCHours();
  return {
    schema: 'qimen-plate/1', engine: QIMEN_ENGINE,
    input: { instant: new Date(instant).toISOString(), zone: timeZone, standardOffsetSeconds: meridian, clock: stamp(standard), ziRule: 'next_day', lateZi: hour === 23 },
    pillars, ...plate,
  };
}

/** 用神 by topic (问道罗浮 table): 六合 感情 · 开门 事业 · 生门 财/住处 · 天芮 身体 · 景门 学业文书 · 马星 出行变动. */
export function focusPalace(plate, { topic = '', question = '' } = {}) {
  const q = `${topic} ${question}`;
  const byGod = (g) => plate.palaces.find((p) => p.god === g);
  const byDoor = (d) => plate.palaces.find((p) => p.door === d);
  const byStar = (s) => plate.palaces.find((p) => p.stars.includes(s));
  let key = 'hour'; let cell;
  if (/学|考|文书|证|论文|面试稿|study|exam/i.test(q)) { key = '景门'; cell = byDoor('景门'); }
  else if (/出行|旅|搬|迁|出国|变动|travel|move/i.test(q)) { key = '马星'; cell = plate.palaces.find((p) => p.index === plate.horse.palace); }
  else if (/感情|恋|婚|伴侣|家人|关系|love|partner/i.test(q)) { key = '六合'; cell = byGod('六合'); }
  else if (/工作|事业|职|面试|项目|job|career|work/i.test(q)) { key = '开门'; cell = byDoor('开门'); }
  else if (/财|钱|收入|生意|住处|房|money|home/i.test(q)) { key = '生门'; cell = byDoor('生门'); }
  else if (/身体|健康|作息|睡|health|rest/i.test(q)) { key = '天芮'; cell = byStar('天芮'); }
  if (!cell) { key = 'hour'; cell = plate.palaces.find((p) => p.index === plate.hourStemPalace); }
  return { key, palace: cell };
}
