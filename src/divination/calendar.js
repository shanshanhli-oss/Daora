/**
 * Calendar facts via lunar-javascript (MIT, https://github.com/6tail/lunar-javascript).
 * Input is a wall-clock time the caller has already normalised (DAORA default: the user's own
 * civil time; the app must store the IANA zone next to it). No timezone guessing here.
 */
import lunarPkg from 'lunar-javascript';
import { STEMS, BRANCHES } from './core.js';

const { Solar } = lunarPkg;

/**
 * @param {{year:number,month:number,day:number,hour:number,minute?:number}} at wall time
 * @param {{ziRollover?: 'midnight'|'23:00'}} options
 *   'midnight' (default, same as lunar-javascript sect 2): the day pillar changes at 00:00.
 *   '23:00' (sect 1): 子时 from 23:00 already belongs to the next day.
 */
export function calendarFacts(at, { ziRollover = 'midnight' } = {}) {
  const { year, month, day, hour, minute = 0 } = at;
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  ec.setSect(ziRollover === '23:00' ? 1 : 2);
  const pillars = {
    year: ec.getYear(),
    month: ec.getMonth(),
    day: ec.getDay(),
    hour: ec.getTime(),
  };
  const prev = lunar.getPrevJieQi(false);
  const next = lunar.getNextJieQi(false);
  return {
    wall: { year, month, day, hour, minute },
    pillars,
    monthBranch: pillars.month[1], // 月建
    dayStem: pillars.day[0],
    dayBranch: pillars.day[1], // 日辰
    dayVoid: xunKong(pillars.day), // 旬空 (日空)
    voids: {
      year: xunKong(pillars.year),
      month: xunKong(pillars.month),
      day: xunKong(pillars.day),
      hour: xunKong(pillars.hour),
    },
    jieqi: {
      from: prev.getName(),
      fromAt: prev.getSolar().toYmdHms(),
      to: next.getName(),
      toAt: next.getSolar().toYmdHms(),
    },
    lunar: {
      year: lunar.getYear(),
      yearBranch: lunar.getYearZhi(), // 农历年 (正月初一 boundary)
      yearBranchByLiChun: pillars.year[1], // exact 立春 moment (same as the 八字 year pillar)
      month: Math.abs(lunar.getMonth()),
      leapMonth: lunar.getMonth() < 0,
      day: lunar.getDay(),
      hourBranch: pillars.hour[1],
      text: `${lunar.getYearInGanZhi()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    },
    _lunar: lunar,
  };
}

/** 旬空: the two branches left over in the 旬 (ten-day week) that the pillar belongs to. */
export function xunKong(ganzhi) {
  const g = STEMS.indexOf(ganzhi[0]);
  const z = BRANCHES.indexOf(ganzhi[1]);
  if (g < 0 || z < 0 || g % 2 !== z % 2) throw new Error(`Bad 干支 ${ganzhi}`);
  const a = (z - g + 10 + 12) % 12;
  return BRANCHES[a] + BRANCHES[(a + 1) % 12];
}
