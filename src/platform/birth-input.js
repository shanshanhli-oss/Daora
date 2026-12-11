/**
 * The one birth-input → chart-input mapping, shared by the main 命盘, saved profiles, 合盘 and the 师傅 view.
 * Pure (no DOM) so the unit tests can prove a profile is calculated exactly like the user's own chart.
 */
export function birthInput(data) {
  const [year, month, day] = data.date.split('-').map(Number);
  const [hour, minute] = (data.time || '').split(':').map(Number);
  return { ...data, year, month, day, hour, minute, xinjiang: data.timeZone === 'Asia/Urumqi' };
}

/** Old 档案库 entries (before pass 13.4) have no birthplace zone: they were entered and calculated as Beijing time. */
export const LEGACY_ZONE = 'Asia/Shanghai';
export function profileBirth(profile) {
  const unknownTime = profile.unknownTime ?? !profile.time;
  return {
    date: profile.date, time: unknownTime ? '' : profile.time, unknownTime, gender: profile.gender,
    place: profile.place, placeZh: profile.placeZh, birthPlace: profile.birthPlace ?? null,
    timeZone: profile.timeZone || LEGACY_ZONE,
    longitude: Number.isFinite(profile.longitude) ? profile.longitude : null,
    useTrueSolar: Boolean(profile.useTrueSolar), ziRule: profile.ziRule || 'same_day',
    dstChoice: profile.dstChoice || undefined, xinjiangClock: profile.xinjiangClock || undefined,
    legacy: !profile.timeZone,
  };
}
