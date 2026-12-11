/**
 * Zi Wei Dou Shu via iztro (MIT, pinned to exactly 2.5.7). Platform callers use `ziweiFromClock` with the
 * `clock` of `computeMingpan` (birthplace standard time, or true solar time when chosen) — never the old
 * Beijing-clock `computeChart`. Pass 15 rules (问道罗浮 2026-12-11): 正月初一 year boundary, 闰月 中分 (divide),
 * 通行全书/中州 四化 (iztro default), 晚子时 23:00–23:59 → next day 子时, 虚岁 大限 with Gregorian years.
 * The legacy `computeZiwei` below keeps the old Beijing-clock inputs for the v1 sanctuary page. iztro's default 晚子时 rule (dayDivide "current") keeps
 * 23:00–23:59 on the same solar date. fixLeap follows iztro: in a leap
 * month, days after the 15th are read as the next month when fixLeap is true.
 * Gender is the traditional algorithm input for luck direction. It is not
 * inferred. Language is a label layer; pass zh-CN for stable Chinese names.
 */
import { astro } from 'iztro';

export const ZIWEI_ENGINE = {
  name: 'iztro',
  version: '2.5.7',
  algorithm: 'default',
  dayDivide: 'current',
  license: 'MIT',
};

/** 0 早子时 … 11 亥时, 12 晚子时. Clock hours are never passed through as the index. */
export function shichenIndex(hour, minute = 0) {
  const whole = Number(hour);
  const mins = Number(minute) || 0;
  if (!Number.isInteger(whole) || whole < 0 || whole > 23 || mins < 0 || mins > 59) {
    const error = new Error('Birth hour is required');
    error.code = 'unknown-hour';
    throw error;
  }
  if (whole === 23) return 12;
  if (whole === 0) return 0;
  return Math.floor((whole + 1) / 2);
}

const SHICHEN = ['早子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '晚子'];

function starBrief(star) {
  return {
    name: star.name,
    brightness: star.brightness || '',
    mutagen: star.mutagen || '',
  };
}

export function computeZiwei({ year, month, day, hour, minute = 0, gender, fixLeap = true, language = 'zh-CN' }) {
  const index = shichenIndex(hour, minute);
  if (gender !== '男' && gender !== '女') {
    return {
      available: false,
      reason: 'gender-required',
      shichenIndex: index,
      shichen: SHICHEN[index],
      engine: ZIWEI_ENGINE,
      fixLeap: Boolean(fixLeap),
    };
  }
  const chart = astro.bySolar(`${year}-${month}-${day}`, index, gender, Boolean(fixLeap), language);
  const palaces = chart.palaces.map((palace) => ({
    index: palace.index,
    name: palace.name,
    stem: palace.heavenlyStem,
    branch: palace.earthlyBranch,
    isBody: Boolean(palace.isBodyPalace),
    major: palace.majorStars.map(starBrief),
    minor: palace.minorStars.map(starBrief),
    adjective: palace.adjectiveStars.map(starBrief),
    decadal: {
      range: palace.decadal?.range ? [...palace.decadal.range] : [],
      stem: palace.decadal?.heavenlyStem || '',
      branch: palace.decadal?.earthlyBranch || '',
    },
  }));
  const transformations = [];
  for (const palace of palaces) {
    for (const star of [...palace.major, ...palace.minor]) {
      if (star.mutagen) transformations.push({ star: star.name, mutagen: star.mutagen, palace: palace.name });
    }
  }
  return {
    available: true,
    engine: ZIWEI_ENGINE,
    shichenIndex: index,
    shichen: chart.time,
    timeRange: chart.timeRange,
    solarDate: chart.solarDate,
    lunarDate: chart.lunarDate,
    fiveElementsClass: chart.fiveElementsClass,
    soul: chart.soul,
    body: chart.body,
    soulBranch: chart.earthlyBranchOfSoulPalace,
    bodyBranch: chart.earthlyBranchOfBodyPalace,
    palaces,
    transformations,
    gender,
    fixLeap: Boolean(fixLeap),
    language,
  };
}

/** Decadal and yearly palaces for a civil date. The birth instant is not modified. */
export function locateHoroscope({ year, month, day, hour, minute = 0, gender, fixLeap = true }, dateStr) {
  if (gender !== '男' && gender !== '女') return null;
  const chart = astro.bySolar(`${year}-${month}-${day}`, shichenIndex(hour, minute), gender, Boolean(fixLeap), 'zh-CN');
  const horoscope = chart.horoscope(dateStr);
  const decadal = chart.palaces[horoscope.decadal?.index];
  const yearly = chart.palaces[horoscope.yearly?.index];
  return {
    date: dateStr,
    decadal: decadal?.name || '',
    decadalRange: decadal?.decadal?.range ? [...decadal.decadal.range] : [],
    yearly: yearly?.name || '',
  };
}

const PALACE_NAME = { 仆役: '交友' };
export const palaceLabel = (name) => { const n = PALACE_NAME[name] || name; return n.endsWith('宫') ? n : `${n}宫`; };
const pad2 = (n) => String(n).padStart(2, '0');
const STEMS10 = '甲乙丙丁戊己庚辛壬癸'; const BRANCH12 = '子丑寅卯辰巳午未申酉戌亥';
const yearGz = (y) => STEMS10[(((y - 4) % 10) + 10) % 10] + BRANCH12[(((y - 4) % 12) + 12) % 12];

/**
 * 紫微 from the canonical pillar clock ('YYYY-MM-DD HH:MM'). Returns a stable, versioned object (no iztro types).
 * `baziYear` (the 八字 年柱) lets the view explain 立春 vs 正月初一 births.
 */
export function ziweiFromClock(clock, gender, { today = new Date(), baziYear = '', cursorDate = null } = {}) {
  const [date, time] = String(clock).split(' ');
  let [y, m, d] = date.split('-').map(Number);
  const [h, min] = (time || '').split(':').map(Number);
  if (!time || !Number.isInteger(h)) { const e = new Error('Birth hour is required'); e.code = 'unknown-hour'; throw e; }
  if (gender !== '男' && gender !== '女') return { available: false, reason: 'gender-required', engine: ZIWEI_ENGINE };
  const lateZi = h === 23;
  let index = lateZi ? 0 : shichenIndex(h, min);
  if (lateZi) { const next = new Date(Date.UTC(y, m - 1, d + 1)); y = next.getUTCFullYear(); m = next.getUTCMonth() + 1; d = next.getUTCDate(); index = 0; }
  const chart = astro.bySolar(`${y}-${m}-${d}`, index, gender, true, 'zh-CN');
  const lunar = chart.rawDates.lunarDate;
  const horo = chart.horoscope(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 12)));
  const palaces = chart.palaces.map((palace, i) => {
    const range = palace.decadal?.range ? [...palace.decadal.range] : [];
    return {
      index: i, name: palaceLabel(palace.name), branch: palace.earthlyBranch, stem: palace.heavenlyStem,
      isBody: Boolean(palace.isBodyPalace),
      major: palace.majorStars.map(starBrief), minor: palace.minorStars.map(starBrief), adjective: palace.adjectiveStars.map(starBrief),
      decadal: { range, years: range.length ? [lunar.lunarYear + range[0] - 1, lunar.lunarYear + range[1] - 1] : [] },
      // Pass 16 专业版 layers
      isOriginal: Boolean(palace.isOriginalPalace), ages: [...(palace.ages || [])],
      gods: { changsheng: palace.changsheng12, boshi: palace.boshi12, suiqian: palace.suiqian12, jiangqian: palace.jiangqian12 },
      selfMutagen: MUTAGENS.filter((m) => chart.palace(i).selfMutaged(m)),
      flies: chart.palace(i).mutagedPlaces().map((target, k) => ({ mutagen: MUTAGENS[k], to: target ? palaceLabel(target.name) : '' })).filter((f) => f.to),
    };
  });
  const cursor = cursorDate || today;
  const layer = (h, kind) => h ? { kind, index: h.index, stem: h.heavenlyStem, branch: h.earthlyBranch, mutagen: [...(h.mutagen || [])], ...(h.nominalAge ? { nominalAge: h.nominalAge } : {}) } : null;
  const flow = chart.horoscope(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate(), 12));
  const layers = { decadal: layer(flow.decadal, 'decadal'), age: layer(flow.age, 'age'), yearly: layer(flow.yearly, 'yearly'), monthly: layer(flow.monthly, 'monthly'), daily: layer(flow.daily, 'daily') };
  const hourIdx = index === 12 ? 0 : index;
  const lunarMonth = lunar.isLeap && lunar.lunarDay > 15 ? lunar.lunarMonth + 1 : lunar.lunarMonth;
  return {
    available: true, engine: ZIWEI_ENGINE,
    rules: { yearDivide: '正月初一', leap: '闰月十五日中分', mutagen: '通行全书/中州四化', lateZi: '晚子时入次日' },
    clock, lateZi, shichen: chart.time, timeRange: chart.timeRange, lunarDate: chart.lunarDate, isLeapMonth: Boolean(lunar.isLeap),
    lunarYearGz: yearGz(lunar.lunarYear), yearBoundaryNote: Boolean(baziYear) && baziYear !== yearGz(lunar.lunarYear),
    fiveElementsClass: chart.fiveElementsClass, soul: chart.soul, body: chart.body, gender,
    decadalIndex: horo.decadal?.index ?? -1, yearlyIndex: horo.yearly?.index ?? -1,
    palaces, layers, sign: chart.sign, zodiac: chart.zodiac,
    birthMutagen: palaces.flatMap((p) => [...p.major, ...p.minor].filter((x) => x.mutagen).map((x) => ({ star: x.name, mutagen: x.mutagen, palace: p.name }))),
    lunarMonth, hourIdx, ziDouJun: palaceAtBranch(palaces, douJun(0, lunarMonth, hourIdx)),
  };
}

const MUTAGENS = ['禄', '权', '科', '忌'];
const BRANCH_ORDER = '子丑寅卯辰巳午未申酉戌亥';
/**
 * 斗君 (Pass 16): start the year's branch as 正月, count backward to the birth lunar month, then forward to the birth hour.
 * 子年斗君 = douJun(0, …). Returns the branch.
 */
export function douJun(yearBranchIndex, lunarMonth, hourIndex) {
  return BRANCH_ORDER[(((yearBranchIndex - (lunarMonth - 1) + hourIndex) % 12) + 12) % 12];
}
function palaceAtBranch(palaces, branch) { const p = palaces.find((q) => q.branch === branch); return { branch, palace: p ? p.name : '' }; }
