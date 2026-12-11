/** Small synthesized sounds (no files): bamboo knock, coins on lacquer, a 磬 tone. Only ever started from a tap. */
let ctx;
let muted = false;
export const setMuted = (value) => { muted = Boolean(value); };
function audio() {
  if (muted) return null;
  try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); } catch { return null; }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, start, dur, gain, type = 'sine') {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + start + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination); o.start(a.currentTime + start); o.stop(a.currentTime + start + dur + 0.05);
}
export function bamboo(count = 6) { for (let i = 0; i < count; i += 1) tone(700 + Math.random() * 500, i * 0.09 + Math.random() * 0.04, 0.08, 0.12, 'triangle'); }
export function coins() { for (let i = 0; i < 3; i += 1) { tone(2600 + i * 310, 0.12 * i, 0.35, 0.06); tone(4100 + i * 190, 0.12 * i, 0.2, 0.03); } }
export function blocks() { tone(420, 0, 0.12, 0.15, 'triangle'); tone(380, 0.22, 0.12, 0.13, 'triangle'); }
export function qing() { tone(880, 0, 2.6, 0.08); tone(1320, 0, 1.8, 0.03); tone(2210, 0, 1.2, 0.015); }
export function stalks() { for (let i = 0; i < 4; i += 1) tone(1200 + Math.random() * 300, i * 0.06, 0.05, 0.05, 'triangle'); }
