import standardEras from './data/meridians.json' with { type: 'json' };

// UTC cutovers and seconds east of Greenwich. The base table records standard
// types from the public-domain IANA 2026f TZif snapshot shipped with macOS.
const from = (iso, hours) => [Date.parse(iso) / 1000, hours * 3600];
const through1981 = [[null, 27000], from('1981-12-31T16:00:00Z', 8)];
const ruledEras = {
  'Asia/Kuala_Lumpur': through1981,
  'Asia/Singapore': through1981,
  'Asia/Urumqi': [[null, 21600]],
  'Europe/London': [[null, 0]],
  'Europe/Paris': [[null, 0], from('1940-06-14T22:00:00Z', 1)],
  'Europe/Madrid': [[null, 0], from('1940-03-16T23:00:00Z', 1)],
  'Europe/Amsterdam': [[null, 1172], from('1937-06-30T22:40:28Z', 1 / 3), from('1940-05-15T23:40:00Z', 1)],
  'Europe/Moscow': [
    [null, 9017],
    from('1921-09-30T21:00:00Z', 3),
    from('1922-09-30T21:00:00Z', 2),
    from('1930-06-20T22:00:00Z', 3),
    from('1991-03-30T23:00:00Z', 2),
    from('1992-01-19T00:00:00Z', 3),
    from('2011-03-26T23:00:00Z', 4),
    from('2014-10-25T22:00:00Z', 3),
  ],
};

export const MERIDIAN_HISTORY = { ...standardEras, ...ruledEras };

export function meridianSeconds(timeZone, instant) {
  const canonical = new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions().timeZone;
  const eras = ruledEras[timeZone] ?? ruledEras[canonical] ?? standardEras[timeZone] ?? standardEras[canonical];
  if (!eras) throw new RangeError(`Standard meridian unavailable for ${timeZone}`);
  return eras.findLast(([start]) => start === null || instant / 1000 >= start)[1];
}
