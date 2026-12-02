const hours = 3_600_000;

export function utcOffset(seconds) {
  const absolute = Math.abs(seconds);
  const minutes = Math.floor((absolute % 3600) / 60);
  const remainder = absolute % 60;
  return `UTC${seconds < 0 ? '−' : '+'}${Math.floor(absolute / 3600)}${minutes || remainder ? ':' + String(minutes).padStart(2, '0') : ''}${remainder ? ':' + String(remainder).padStart(2, '0') : ''}`;
}

function zoneLabel({ timeZone, instant, officialOffset }) {
  const offset = utcOffset(officialOffset);
  // ICU can label the UK’s 1968–71 experiment GMT+1, and 1947 as GMT+2.
  const british = timeZone === 'Europe/London' && { 3600: 'BST', 7200: 'BDST' }[officialOffset];
  const short = british || new Intl.DateTimeFormat('en-GB', {
    timeZone, timeZoneName: 'short',
  }).formatToParts(instant).find(({ type }) => type === 'timeZoneName')?.value;
  return short && !/^GMT[+-]/.test(short) && short !== offset ? `${short}, ${offset}` : offset;
}

/** Format the chart engine’s selected reading. The Beijing display always uses fixed UTC+8. */
export function placeTime({ date, time, place, unknownTime }, reading) {
  if (unknownTime || !time || reading.status === 'nonexistent') return null;
  const stamp = new Date(reading.instant + 8 * hours).toISOString();
  const dayShift = Math.sign(stamp.slice(0, 10).localeCompare(date));
  const hhmm = stamp.slice(11, 16);
  const zhDay = dayShift === 1 ? '（次日）' : dayShift === -1 ? '（前一日）' : '';
  const enDay = dayShift === 1 ? ' (next day)' : dayShift === -1 ? ' (previous day)' : '';
  const zone = zoneLabel(reading);
  const city = Array.isArray(place) ? place : [place, place];
  const chinaDst = reading.timeZone === 'Asia/Shanghai' && reading.officialOffset === 9 * 3600;
  return {
    hhmm, dayShift, chinaDst,
    zh: `出生地时间 ${time} · ${city[0]} (${zone}) → 北京时间 ${hhmm} (UTC+8)${zhDay}`,
    en: `Birth-place time ${time} · ${city[1]} (${zone}) → Beijing time ${hhmm} (UTC+8)${enDay}`,
  };
}
