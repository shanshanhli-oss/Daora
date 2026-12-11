/**
 * 今日运势 · one draw a day across every tool on the 台面 (签筒, 龟甲/铜钱, 蓍草, 筊杯, and 「起一卦看看今天」).
 * The day is the user's LOCAL calendar day, so it resets at local midnight. A drawn result is fixed: no redraw.
 */
export const DAILY_KEY = 'daora-daily-draw';
export const TOOLS = ['qian', 'liuyao', 'shicao', 'jiaobei', 'meihua'];

export function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}
/** Milliseconds until the next local midnight (when the 台面 is set again). */
export function msUntilReset(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return next.getTime() - now.getTime();
}
const readRecord = (storage) => {
  try { return JSON.parse(storage.getItem(DAILY_KEY) || 'null'); } catch { return null; }
};
/** Today's locked draw, or null when the 台面 is still waiting. Yesterday's record never counts. */
export function todayDraw(storage, now = new Date()) {
  const record = readRecord(storage);
  return record && record.day === localDay(now) && TOOLS.includes(record.tool) ? record : null;
}
/**
 * Lock today's draw. `make()` is only called when nothing is drawn yet, so the result is chosen once,
 * at the start of the gesture. Returns { record, created }.
 */
export function lockDraw(storage, tool, make, now = new Date()) {
  const existing = todayDraw(storage, now);
  if (existing) return { record: existing, created: false };
  if (!TOOLS.includes(tool)) throw new Error(`Unknown tool ${tool}`);
  const record = { day: localDay(now), tool, at: now.toISOString(), result: make() };
  try { storage.setItem(DAILY_KEY, JSON.stringify(record)); } catch { /* memory only for this visit */ }
  return { record, created: true };
}
/** Attach the 问事卡 id (or the 葫芦 reading) to today's record without changing the result. */
export function updateDraw(storage, patch, now = new Date()) {
  const existing = todayDraw(storage, now);
  if (!existing) return null;
  const record = { ...existing, ...patch, result: existing.result, tool: existing.tool, day: existing.day };
  try { storage.setItem(DAILY_KEY, JSON.stringify(record)); } catch { /* ignore */ }
  return record;
}
