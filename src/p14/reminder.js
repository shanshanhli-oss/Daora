/**
 * The daily 今日运势 reminder: a stored preference (default 08:00, off until the user turns it on).
 * Permission is only ever requested from the user's own tap on the switch, never on load.
 * Web notifications fire while DAORA is open (or when it is next opened after the time); there is no push server.
 */
export const REMINDER_KEY = 'daora-reminder';
export const REMINDER_SHOWN_KEY = 'daora-reminder-shown';
export const DEFAULT_REMINDER = { enabled: false, time: '08:00' };
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function reminderPrefs(storage) {
  try {
    const saved = JSON.parse(storage.getItem(REMINDER_KEY) || 'null');
    return { enabled: Boolean(saved?.enabled), time: TIME.test(saved?.time) ? saved.time : DEFAULT_REMINDER.time };
  } catch { return { ...DEFAULT_REMINDER }; }
}
export function saveReminderPrefs(storage, prefs) {
  const clean = { enabled: Boolean(prefs.enabled), time: TIME.test(prefs.time) ? prefs.time : DEFAULT_REMINDER.time };
  try { storage.setItem(REMINDER_KEY, JSON.stringify(clean)); } catch { /* memory only */ }
  return clean;
}
/** The next local time the reminder is due, from `now`. */
export function nextReminderAt(prefs, now = new Date()) {
  const [h, m] = prefs.time.split(':').map(Number);
  const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
  if (at <= now) at.setDate(at.getDate() + 1);
  return at;
}
/** Is a reminder due right now (time passed today, not yet shown today, not yet drawn today)? */
export function reminderDue(prefs, { now = new Date(), shownDay = '', drawn = false, day }) {
  if (!prefs.enabled || drawn || shownDay === day) return false;
  const [h, m] = prefs.time.split(':').map(Number);
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
}
/** What this browser can do: 'granted' | 'default' | 'denied' | 'unsupported'. */
export function notificationSupport(scope = globalThis) {
  return 'Notification' in scope ? scope.Notification.permission : 'unsupported';
}
export const REMINDER_COPY = { title: '今日运势已备好', body: '台面已摆好，得空时来摇一支今天的签。', titleEn: 'Today’s card is ready', bodyEn: 'The table is set. Come and draw when you have a moment.' };
