/**
 * Pure state for the 今日仪式 page: the lighting sequence, the guided counters, the
 * 敬三清 flow and the locally kept wish. No network access lives in this module.
 */
export const LIGHT_STEPS = ['idle', 'match', 'ignite', 'wave', 'ember', 'burning'];
export const LIGHT_TIMING = { match: 1100, ignite: 700, wave: 1100, ember: 500 };
export function nextLight(step) {
  const index = LIGHT_STEPS.indexOf(step);
  return index < 0 || index >= LIGHT_STEPS.length - 1 ? 'burning' : LIGHT_STEPS[index + 1];
}

export const INCENSE_MINUTES = [3, 15, 30];
export const MEDITATION_MINUTES = [3, 10, 15, 30];

export function incenseSession(minutes = 30) {
  const total = (INCENSE_MINUTES.includes(minutes) ? minutes : 30) * 60;
  return { total, left: total, step: 'idle' };
}
export function tickIncense(session, seconds = 1) {
  if (session.step !== 'burning') return session;
  const left = Math.max(0, session.left - seconds);
  return { ...session, left, step: left ? 'burning' : 'done' };
}
export const burnFraction = (session) => (session.total ? (session.total - session.left) / session.total : 0);
export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export const COUNTERS = { kouchi: 36, tiangu: 24 };
export function counter(kind) { return { kind, count: 0, target: COUNTERS[kind], done: false }; }
export function tap(state) {
  if (state.done) return state;
  const count = state.count + 1;
  return { ...state, count, done: count >= state.target };
}

/** 净心神咒, the eight traditional lines (public domain). */
export const JINGXIN_LINES = ['太上台星', '应变无停', '驱邪缚魅', '保命护身', '智慧明净', '心神安宁', '三魂永久', '魄无丧倾'];
/** One breath: 4 s in, 2 s rest, 6 s out. */
export const BREATH = [['in', 4], ['hold', 2], ['out', 6]];
export function breathAt(seconds) {
  const cycle = BREATH.reduce((sum, [, s]) => sum + s, 0);
  let t = seconds % cycle;
  const index = Math.floor(seconds / cycle);
  for (const [phase, length] of BREATH) {
    if (t < length) return { phase, left: length - t, cycle: index, line: JINGXIN_LINES[index % JINGXIN_LINES.length] };
    t -= length;
  }
  return { phase: 'in', left: 4, cycle: index, line: JINGXIN_LINES[0] };
}

/** 敬三清: insert order is 中, 左, 右. */
export const SANQING_STEPS = ['jingshou', 'shangxiang', 'zuoyi', 'wish', 'stardust', 'blessing'];
export const STICK_ORDER = ['centre', 'left', 'right'];
export const FIGURES = { centre: '元始天尊', left: '灵宝天尊', right: '道德天尊' };
export function sanqingStart() { return { step: 'jingshou', washed: false, sticks: [], bows: 0, wished: false }; }
export function sanqingAdvance(state, event) {
  const s = { ...state, sticks: [...state.sticks] };
  if (s.step === 'jingshou' && event === 'wash') { s.washed = true; s.step = 'shangxiang'; }
  else if (s.step === 'shangxiang' && event === 'stick') {
    if (s.sticks.length < 3) s.sticks.push(STICK_ORDER[s.sticks.length]);
    if (s.sticks.length === 3) s.step = 'zuoyi';
  } else if (s.step === 'zuoyi' && event === 'bow') { s.bows = Math.min(3, s.bows + 1); if (s.bows === 3) s.step = 'wish'; }
  else if (s.step === 'wish' && event === 'wish') { s.wished = true; s.step = 'stardust'; }
  else if (s.step === 'stardust' && event === 'settled') s.step = 'blessing';
  return s;
}
export const progressIndex = (step) => Math.min(4, SANQING_STEPS.indexOf(step));

export const WISH_KEY = 'daora-sanqing-wish';
export function keepWish(storage, text) {
  const clean = String(text ?? '').trim().slice(0, 120);
  if (!clean) return null;
  const record = { text: clean, at: new Date().toISOString() };
  try { storage.setItem(WISH_KEY, JSON.stringify(record)); } catch { /* memory only */ }
  return record;
}
export function readWish(storage) {
  try { return JSON.parse(storage.getItem(WISH_KEY) || 'null'); } catch { return null; }
}
