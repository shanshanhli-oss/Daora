import { Solar, LunarUtil } from 'lunar-javascript';
import { resolveZonedTime, scoreElements } from '../bazi.js';
import { BRANCHES, STEMS, STEM_ELEMENT, BRANCH_ELEMENT } from './core.js';
import { meridianSeconds } from './meridian.js';

const hour = 3_600_000;
const minute = 60_000;
const day = 24 * hour;
const pillarNames = ['year', 'month', 'day', 'hour'];
const animals = '鼠牛虎兔龙蛇马羊猴鸡狗猪';
const cycle = Array.from({ length: 60 }, (_, i) => STEMS[i % 10] + BRANCHES[i % 12]);
const mod = (n, d) => ((n % d) + d) % d;
const stamp = (ms) => new Date(ms).toISOString().slice(0, 16).replace('T', ' ');

function solarAt(ms) {
  const date = new Date(ms);
  return Solar.fromYmdHms(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
}

function jieInstant(jie) {
  const s = jie.getSolar();
  return {
    name: jie.getName(),
    ms: Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour() - 8, s.getMinute(), s.getSecond()),
  };
}

function moveMonths(ms, months) {
  const date = new Date(ms);
  const originalDay = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(originalDay, last));
  return date.getTime();
}

function luckAt(instant, standard, gender, pillars, terms) {
  if (gender !== '男' && gender !== '女') return null;
  const forward = (STEMS.indexOf(pillars.year[0]) % 2 === 0) === (gender === '男');
  const term = terms[Number(forward)];
  // Three days correspond to one 360-day traditional year.
  const totalMinutes = Math.round((Math.abs(term.ms - instant) * 120) / minute);
  const totalDays = Math.floor(totalMinutes / 1440);
  const years = Math.floor(totalDays / 360);
  const months = Math.floor((totalDays % 360) / 30);
  const days = totalDays % 30;
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  const start = moveMonths(standard, years * 12 + months) + days * day + (hours * 60 + minutes) * minute;
  const byMonth = cycle.indexOf(pillars.month);
  const startYear = new Date(start).getUTCFullYear();
  const cycles = Array.from({ length: 10 }, (_, index) => ({
    ganZhi: cycle[mod(byMonth + (index + 1) * (forward ? 1 : -1), 60)],
    startAge: years + 10 * index,
    startYear: startYear + 10 * index,
    endYear: startYear + 10 * index + 9,
    starts: stamp(moveMonths(start, 120 * index)),
  }));
  return {
    forward,
    term: term.name,
    termUtc: new Date(term.ms).toISOString(),
    years,
    months,
    days,
    hours,
    minutes,
    totalMinutes,
    start: stamp(start),
    cycles,
  };
}

export function palaces(pillars) {
  const { year, month, hour: time } = pillars;
  const taiyuan = STEMS[(STEMS.indexOf(month[0]) + 1) % 10] + BRANCHES[(BRANCHES.indexOf(month[1]) + 3) % 12];
  const palaceBranch = mod(3 - BRANCHES.indexOf(time?.[1]) - mod(BRANCHES.indexOf(month[1]) - 2, 12), 12);
  const tiger = ((STEMS.indexOf(year[0]) % 5) * 2 + 2) % 10;
  const minggong = time ? STEMS[(tiger + mod(palaceBranch - 2, 12)) % 10] + BRANCHES[palaceBranch] : null;
  return {
    zodiac: animals[BRANCHES.indexOf(year[1])],
    taiyuan,
    minggong,
    taiyuanNaYin: LunarUtil.NAYIN[taiyuan],
    minggongNaYin: minggong ? LunarUtil.NAYIN[minggong] : null,
  };
}

function cast(instant, standard, pillarClock, input) {
  const seasonal = solarAt(instant + 8 * hour).getLunar();
  const local = solarAt(pillarClock).getLunar().getEightChar();
  local.setSect(input.ziRule === 'next_day' ? 1 : 2);
  const pillars = {
    year: seasonal.getYearInGanZhiExact(),
    month: seasonal.getMonthInGanZhiExact(),
    day: local.getDay(),
    hour: input.unknownTime ? null : local.getTime(),
  };
  const terms = [seasonal.getPrevJie(), seasonal.getNextJie()].map(jieInstant);
  const god = (stem) => LunarUtil.SHI_SHEN[pillars.day[0] + stem];
  const map = (fn) => Object.fromEntries(pillarNames.map((key) => [key, pillars[key] ? fn(pillars[key], key) : null]));
  return {
    pillars,
    terms,
    ...palaces(pillars),
    naYin: map((pillar) => LunarUtil.NAYIN[pillar]),
    tenGods: map((pillar, key) => (key === 'day' ? '日主' : god(pillar[0]))),
    hidden: map((pillar) => LunarUtil.ZHI_HIDE_GAN[pillar[1]].map((stem) => ({ stem, god: god(stem) }))),
    wuxing: map(([stem, branch]) => STEM_ELEMENT[stem] + BRANCH_ELEMENT[branch]),
    voids: map((pillar) => LunarUtil.getXunKong(pillar)),
    strength: scoreElements(pillars),
    luck: luckAt(instant, standard, input.gender, pillars, terms),
  };
}

/** Two independent clocks share the same UTC birth instant. */
export function computeMingpan(input) {
  const xinjiang = input.xinjiang || input.timeZone === 'Asia/Urumqi';
  const timeZone = xinjiang ? (input.xinjiangClock === 'local' ? 'Asia/Urumqi' : 'Asia/Shanghai') : input.timeZone;
  const resolved = resolveZonedTime(input.unknownTime ? { ...input, hour: 12, minute: 0 } : input, timeZone);
  const interpretations = resolved.interpretations ?? resolved.occurrences.map((utc) => ({ utc }));
  const readings = interpretations.map(({ utc, offset }) => {
    const instant = utc.getTime();
    const meridian = meridianSeconds(timeZone, instant);
    const standard = instant + meridian * 1000;
    const solar = Number.isFinite(input.longitude) ? instant + (input.longitude / 15) * hour : null;
    const pillarClock = !input.unknownTime && input.useTrueSolar && solar !== null ? solar : standard;
    const chart = cast(instant, standard, pillarClock, input);
    return {
      instant,
      officialOffset:
        (offset ??
          Date.UTC(
            input.year,
            input.month - 1,
            input.day,
            input.unknownTime ? 12 : input.hour,
            input.unknownTime ? 0 : input.minute,
            input.second ?? 0,
          ) - instant) / 1000,
      meridian,
      standard: stamp(standard),
      solar: solar === null ? null : stamp(solar),
      clock: stamp(pillarClock),
      chart,
      standardMs: standard,
      pillarMs: pillarClock,
    };
  });
  const picked = readings[resolved.status === 'ambiguous' && input.dstChoice === 'later' ? 1 : 0];
  const { instant, chart, standardMs, pillarMs } = picked;
  const nearest = chart.terms.reduce((a, b) => (Math.abs(a.ms - instant) <= Math.abs(b.ms - instant) ? a : b));
  const distance = (instant - nearest.ms) / minute;
  // A birth exactly at the boundary has no distinct reflected instant.
  const alternate =
    !input.unknownTime && distance !== 0 && Math.abs(distance) <= 10
      ? cast(2 * nearest.ms - instant, standardMs, pillarMs, input)
      : null;
  const changes = alternate ? pillarNames.filter((key) => alternate.pillars[key] !== chart.pillars[key]) : [];
  const clockDifferences =
    readings.length === 2
      ? pillarNames.filter((key) => readings[0].chart.pillars[key] !== readings[1].chart.pillars[key])
      : [];
  return {
    ...picked,
    timeZone,
    status: resolved.status,
    readings,
    clockDifferences,
    alternate,
    near: alternate ? { name: nearest.name, instant: nearest.ms, minutes: distance, changes } : null,
  };
}
