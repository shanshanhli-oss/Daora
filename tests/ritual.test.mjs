import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  BREATH, COUNTERS, JINGXIN_LINES, LIGHT_STEPS, WISH_KEY, breathAt, burnFraction, clock, counter, incenseSession,
  keepWish, nextLight, progressIndex, readWish, sanqingAdvance, sanqingStart, tap, tickIncense,
} from '../src/p13/ritual/state.js';
import { createRitualAudio } from '../src/p13/ritual/audio.js';

const memory = () => { const map = new Map(); return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), map }; };

test('lighting runs match → ignite → hand-wave → ember → burning, never blown out', () => {
  assert.deepEqual(LIGHT_STEPS, ['idle', 'match', 'ignite', 'wave', 'ember', 'burning']);
  let step = 'idle';
  const seen = [];
  while (step !== 'burning') { step = nextLight(step); seen.push(step); }
  assert.deepEqual(seen, ['match', 'ignite', 'wave', 'ember', 'burning']);
  assert.equal(nextLight('burning'), 'burning');
});

test('incense lengths are 3, 15 and 30 minutes and burn down with the timer', () => {
  assert.equal(incenseSession(3).total, 180);
  assert.equal(incenseSession(15).total, 900);
  assert.equal(incenseSession(30).total, 1800);
  assert.equal(incenseSession(45).total, 1800, 'unknown length falls back to one stick');
  let s = incenseSession(3);
  assert.equal(tickIncense(s).left, 180, 'no burn before lighting');
  s = { ...s, step: 'burning' };
  s = tickIncense(s, 90);
  assert.equal(burnFraction(s), 0.5);
  s = tickIncense(s, 200);
  assert.equal(s.step, 'done');
  assert.equal(s.left, 0);
  assert.equal(clock(179), '2:59');
});

test('叩齿 counts to 36 and 鸣天鼓 to 24, then stop', () => {
  assert.deepEqual(COUNTERS, { kouchi: 36, tiangu: 24 });
  for (const [kind, target] of [['kouchi', 36], ['tiangu', 24]]) {
    let c = counter(kind);
    for (let i = 0; i < target + 10; i += 1) c = tap(c);
    assert.equal(c.count, target);
    assert.equal(c.done, true);
  }
});

test('breath cycle and 净心神咒 lines advance together', () => {
  assert.equal(BREATH.reduce((sum, [, s]) => sum + s, 0), 12);
  assert.equal(breathAt(0).phase, 'in');
  assert.equal(breathAt(5).phase, 'hold');
  assert.equal(breathAt(7).phase, 'out');
  assert.equal(breathAt(0).line, '太上台星');
  assert.equal(breathAt(12).line, '应变无停');
  assert.equal(JINGXIN_LINES.join(''), '太上台星应变无停驱邪缚魅保命护身智慧明净心神安宁三魂永久魄无丧倾');
});

test('敬三清 flow: wash, three sticks 中左右, three bows, wish, stardust, blessing', () => {
  let s = sanqingStart();
  s = sanqingAdvance(s, 'bow');
  assert.equal(s.step, 'jingshou', 'steps cannot be skipped');
  s = sanqingAdvance(s, 'wash');
  for (let i = 0; i < 3; i += 1) s = sanqingAdvance(s, 'stick');
  assert.deepEqual(s.sticks, ['centre', 'left', 'right']);
  assert.equal(s.step, 'zuoyi');
  for (let i = 0; i < 3; i += 1) s = sanqingAdvance(s, 'bow');
  assert.equal(s.bows, 3);
  assert.equal(s.step, 'wish');
  s = sanqingAdvance(s, 'wish');
  assert.equal(s.step, 'stardust');
  s = sanqingAdvance(s, 'settled');
  assert.equal(s.step, 'blessing');
  assert.equal(progressIndex('blessing'), 4);
  assert.equal(progressIndex('stardust'), 4);
  assert.equal('points' in s || 'score' in s, false, 'no gamified points');
});

test('the wish is kept only in local storage and never sent', () => {
  const store = memory();
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (...args) => { calls.push(args); return Promise.resolve(new Response('{}')); };
  try {
    assert.equal(keepWish(store, '   '), null);
    const record = keepWish(store, '示例·愿家人安康');
    assert.equal(record.text, '示例·愿家人安康');
    assert.equal(readWish(store).text, '示例·愿家人安康');
    assert.deepEqual([...store.map.keys()], [WISH_KEY]);
    assert.equal(calls.length, 0);
  } finally { globalThis.fetch = realFetch; }
  for (const file of ['state.js', 'controller.js', 'view.js']) {
    const source = readFileSync(new URL(`../src/p13/ritual/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket/, `${file} has no network calls`);
  }
});

test('ritual sounds stay silent until unlocked by a gesture, with a global mute', () => {
  const made = [];
  class FakeCtx {
    constructor() { this.currentTime = 0; this.destination = {}; made.push(this); }
    resume() {}
    createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n) => n }; }
    createOscillator() { return { type: '', frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n) => n, start() {}, stop() {} }; }
  }
  const audio = createRitualAudio(FakeCtx);
  assert.equal(audio.bell(), false);
  assert.equal(made.length, 0);
  audio.unlock();
  assert.equal(audio.bell(), true);
  assert.equal(audio.muyu(), true);
  assert.equal(audio.drum(), true);
  assert.equal(audio.setMuted(true), true);
  assert.equal(audio.muted, true);
});

test('ritual copy stays gentle', () => {
  const copy = ['view.js', 'controller.js'].map((f) => readFileSync(new URL(`../src/p13/ritual/${f}`, import.meta.url), 'utf8')).join('\n');
  // % appears in inline CSS positions; the rendered-text check in tests/pass13b.mjs covers it.
  assert.doesNotMatch(copy, /能量|\benergy\b|％|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞/u);
});
