import { tr } from '../../platform/format.js';
import { createWuxingAudio } from '../wuxing-audio.js';
import { createRitualAudio } from './audio.js';
import { createSmoke } from './smoke.js';
import {
  COUNTERS, LIGHT_TIMING, breathAt, burnFraction, clock, counter, incenseSession, keepWish, nextLight,
  sanqingAdvance, sanqingStart, tap, tickIncense,
} from './state.js';
import { HALOS, SECTIONS, STICK_X, incenseSection, meditateSection, progress, sanqingPanel, sanqingSection, sectionNav } from './view.js';

const sounds = createRitualAudio();
let music = null;
let musicMuted = false;
const ui = {
  incense: { minutes: 30, element: '', session: incenseSession(30), timer: null },
  medi: { minutes: 10, music: '', chant: true, timer: null },
  sq: sanqingStart(),
  greeting: false,
  smokes: [],
};
let opts = { reduced: () => false, useful: () => '土' };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, opts.reduced() ? Math.min(ms, 120) : ms));
const getMusic = () => (music = music || createWuxingAudio());

export function ritualBody(sec, useful) {
  const active = SECTIONS.includes(sec) ? sec : 'incense';
  if (!ui.incense.element) ui.incense.element = useful;
  const body = active === 'meditate' ? meditateSection(ui.medi) : active === 'sanqing' ? sanqingSection(ui.sq, ui.greeting)
    : incenseSection({ ...ui.incense, left: ui.incense.session.left });
  return `<div class="rt" data-sec="${active}">${sectionNav(active, sounds.muted)}${body}</div>`;
}

/** Called after each render of /ritual: wires canvases and resumes running visuals. */
export function mountRitual(root) {
  ui.smokes.forEach((s) => s.stop());
  ui.smokes = [];
  const rt = root.querySelector('.rt');
  if (!rt) return;
  const stage = rt.querySelector('.rt-stage');
  if (stage) {
    const meditate = rt.dataset.sec === 'meditate';
    const burning = ui.incense.session.step === 'burning';
    const smoke = createSmoke(stage.querySelector('.rt-smoke'), { sources: meditate ? [[0.842, 0.636]] : burning ? [stickTip(stage)] : [], density: meditate ? 0.6 : 0.9, additive: meditate, ink: !meditate, scale: meditate ? 0.6 : 1 });
    stage._smoke = smoke;
    ui.smokes.push(smoke);
    if (rt.dataset.sec === 'incense') { stage.dataset.light = ui.incense.session.step === 'idle' ? 'idle' : ui.incense.session.step === 'done' ? 'done' : 'burning'; paintBurn(stage); }
  }
  const scene = rt.querySelector('.sq-scene');
  if (scene) {
    const smoke = createSmoke(scene.querySelector('.sq-smoke'), { sources: ui.sq.sticks.map((pos) => [STICK_X[pos] / 100, 0.555]), density: ui.sq.sticks.length === 3 ? 1.35 : 0.8, lifeScale: 0.55 });
    scene._smoke = smoke;
    ui.smokes.push(smoke);
  }
}

function stickTip(stage) {
  const tip = stage.querySelector('.rt-tip')?.getBoundingClientRect();
  const box = stage.getBoundingClientRect();
  if (!tip || !box.height) return [0.5, 0.3];
  return [(tip.left + tip.width / 2 - box.left) / box.width, (tip.top - box.top) / box.height];
}
function paintBurn(stage) {
  if (!stage || stage.closest('.rt-meditate')) return;
  const frac = burnFraction(ui.incense.session) * 0.9;
  stage.style.setProperty('--burn', frac.toFixed(3));
  stage._smoke?.setSources(stage.dataset.light === 'burning' ? [stickTip(stage)] : []);
}

async function lightSequence(target) {
  let step = 'idle';
  while (step !== 'burning') {
    step = nextLight(step);
    target.dataset.light = step;
    if (LIGHT_TIMING[step]) await wait(LIGHT_TIMING[step]);
  }
}

function setMute(root, value) {
  sounds.setMuted(value);
  music?.mute(value || musicMuted);
  root.querySelectorAll('[data-ritual="mute"]').forEach((b) => { b.setAttribute('aria-pressed', String(value)); b.textContent = value ? tr('已静音', 'Muted') : tr('声音', 'Sound'); });
}

function press(root, button) {
  root.querySelectorAll(`[data-ritual="${button.dataset.ritual}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
}

async function lightIncense(root) {
  const stage = root.querySelector('.rt-incense .rt-stage');
  if (!stage || ui.incense.session.step === 'burning' || stage.dataset.busy) return;
  stage.dataset.busy = '1';
  clearInterval(ui.incense.timer);
  ui.incense.session = incenseSession(ui.incense.minutes);
  const m = getMusic();
  m.start(ui.incense.element || opts.useful());
  m.mute(sounds.muted || musicMuted);
  await lightSequence(stage);
  delete stage.dataset.busy;
  ui.incense.session = { ...ui.incense.session, step: 'burning' };
  paintBurn(stage);
  ui.incense.timer = setInterval(() => {
    const label = root.querySelector('.rt-incense #timer');
    ui.incense.session = tickIncense(ui.incense.session);
    if (!label) return;
    const live = root.querySelector('.rt-incense .rt-stage');
    label.textContent = ui.incense.session.step === 'done' ? tr('一炷香已尽，心安即是', 'The incense has burned down. Rest in a quiet heart.') : clock(ui.incense.session.left);
    if (ui.incense.session.step === 'done') { clearInterval(ui.incense.timer); music?.stop(); live.dataset.light = 'done'; }
    paintBurn(live);
  }, 1000);
}

function startMeditation(root) {
  const medi = ui.medi;
  clearInterval(medi.timer);
  const cue = root.querySelector('.rt-cue');
  const orb = root.querySelector('.rt-orb');
  const chant = root.querySelector('.rt-chant');
  const time = root.querySelector('.rt-medi-time');
  sounds.bell();
  if (medi.music) { const m = getMusic(); m.start(medi.music); m.mute(sounds.muted || musicMuted); } else music?.stop();
  root.querySelector('.rt-meditate').dataset.running = '1';
  const total = medi.minutes * 60;
  const started = Date.now();
  const cues = { in: tr('吸气 · 慢慢', 'Breathe in · slowly'), hold: tr('停一停', 'Rest'), out: tr('呼气 · 放下', 'Breathe out · let go') };
  const tick = () => {
    if (!cue.isConnected) { clearInterval(medi.timer); return; }
    const seconds = Math.floor((Date.now() - started) / 1000);
    if (seconds >= total) { stopMeditation(root, true); return; }
    const b = breathAt(seconds);
    orb.dataset.phase = b.phase;
    cue.textContent = cues[b.phase];
    if (chant && medi.chant) chant.textContent = b.line;
    time.textContent = clock(total - seconds);
  };
  tick();
  medi.timer = setInterval(tick, 250);
}
function stopMeditation(root, finished = false) {
  clearInterval(ui.medi.timer);
  const section = root.querySelector('.rt-meditate');
  if (!section) return;
  if (section.dataset.running) sounds.bell();
  delete section.dataset.running;
  music?.stop();
  root.querySelector('.rt-orb').dataset.phase = 'idle';
  root.querySelector('.rt-cue').textContent = finished ? tr('引磬再响，静心圆满。慢慢睁开眼。', 'The bell sounds again. Gently open your eyes.') : tr('已结束。随时可以再开始。', 'Ended. Begin again any time.');
}

function countTap(root, button) {
  const kind = button.dataset.ritual;
  const before = { kind, count: Number(button.dataset.count), target: COUNTERS[kind], done: Number(button.dataset.count) >= COUNTERS[kind] };
  const after = tap(before);
  if (after.count === before.count) return;
  if (kind === 'kouchi') sounds.tooth(); else sounds.drum();
  button.dataset.count = String(after.count);
  button.querySelector('b').textContent = String(after.count);
  if (after.done) { button.classList.add('done'); button.setAttribute('aria-label', kind === 'kouchi' ? tr('叩齿三十六通 · 已圆满', '36 taps · complete') : tr('鸣天鼓二十四 · 已圆满', '24 taps · complete')); }
  button.animate?.([{ transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 160 });
}

function renderSanqing(root) {
  const section = root.querySelector('.rt-sanqing');
  if (!section) return;
  section.querySelector('.rt-progress').outerHTML = progress(ui.sq.step);
  section.querySelector('.sq-scene').dataset.step = ui.sq.step;
  section.querySelector('.sq-panel').innerHTML = sanqingPanel(ui.sq, ui.greeting);
}

async function sanqingStick(root) {
  const scene = root.querySelector('.sq-scene');
  if (!scene || scene.dataset.busy || ui.sq.step !== 'shangxiang') return;
  scene.dataset.busy = '1';
  const pos = ['centre', 'left', 'right'][ui.sq.sticks.length];
  const rig = scene.querySelector('.sq-rig');
  rig.style.left = `${STICK_X[pos]}%`;
  scene.querySelector(`.sq-stick[data-pos="${pos}"]`).classList.add('placed');
  await lightSequence(scene);
  scene.querySelector(`.sq-stick[data-pos="${pos}"]`).classList.add('lit');
  ui.sq = sanqingAdvance(ui.sq, 'stick');
  scene._smoke?.setSources(ui.sq.sticks.map((p) => [STICK_X[p] / 100, 0.555]));
  if (ui.sq.sticks.length === 3) scene._smoke?.setDensity(1.35);
  scene.dataset.light = 'idle';
  delete scene.dataset.busy;
  renderSanqing(root);
}

async function sanqingBow(root) {
  const scene = root.querySelector('.sq-scene');
  if (!scene || scene.dataset.busy || ui.sq.step !== 'zuoyi') return;
  scene.dataset.busy = '1';
  scene.classList.remove('bowing');
  void scene.offsetWidth;
  scene.classList.add('bowing');
  ui.sq = sanqingAdvance(ui.sq, 'bow');
  scene.dataset.bows = String(ui.sq.bows);
  if (ui.sq.step === 'wish') renderSanqing(root);
  else root.querySelector('.sq-panel').innerHTML = sanqingPanel(ui.sq, ui.greeting);
  await wait(1700);
  scene.classList.remove('bowing');
  delete scene.dataset.busy;
}

async function sanqingWish(root) {
  const field = root.querySelector('#sq-wish');
  const scene = root.querySelector('.sq-scene');
  if (!field || !scene) return;
  const record = keepWish(localStorage, field.value || tr('愿家人安康', 'May my family be well'));
  if (!record) return;
  ui.sq = sanqingAdvance(ui.sq, 'wish');
  renderSanqing(root);
  const dust = scene.querySelector('.sq-dust');
  const targets = Object.values(HALOS);
  const w = scene.clientWidth;
  const h = scene.clientHeight;
  dust.innerHTML = `<i class="sq-paper"></i>${Array.from({ length: opts.reduced() ? 9 : 42 }, (_, i) => {
    const [x, y] = targets[i % 3];
    return `<i class="sq-mote" style="--tx:${(((x - 50) / 100) * w).toFixed(0)}px;--ty:${(((y - 80) / 100) * h).toFixed(0)}px;--jx:${((i * 37) % 13) - 6}px;--delay:${((i * 53) % 900) / 1000}s"></i>`;
  }).join('')}`;
  scene.classList.add('wishing');
  await wait(3200);
  scene.classList.remove('wishing');
  scene.classList.add('blessed');
  dust.innerHTML = '';
  ui.sq = sanqingAdvance(ui.sq, 'settled');
  renderSanqing(root);
}

export function installRitual(root, options) {
  opts = { ...opts, ...options };
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-ritual]');
    if (!button || !root.querySelector('.rt')?.contains(button)) return;
    sounds.unlock();
    const kind = button.dataset.ritual;
    switch (kind) {
      case 'mute': setMute(root, !sounds.muted); break;
      case 'minutes':
        if (ui.incense.session.step === 'burning') break;
        press(root, button);
        ui.incense.minutes = Number(button.dataset.minutes);
        ui.incense.session = incenseSession(ui.incense.minutes);
        root.querySelector('.rt-incense #timer').textContent = clock(ui.incense.session.left);
        break;
      case 'tone': press(root, button); ui.incense.element = button.dataset.element; if (music?.playing) music.setElement(button.dataset.element); break;
      case 'light': lightIncense(root); break;
      case 'music-mute':
        musicMuted = !musicMuted;
        getMusic().mute(musicMuted || sounds.muted);
        button.setAttribute('aria-pressed', String(musicMuted));
        button.textContent = musicMuted ? tr('恢复音乐', 'Unmute music') : tr('音乐静音', 'Mute music');
        break;
      case 'med-minutes':
        press(root, button); ui.medi.minutes = Number(button.dataset.minutes);
        if (!root.querySelector('.rt-meditate').dataset.running) root.querySelector('.rt-medi-time').textContent = `${ui.medi.minutes}:00`;
        break;
      case 'med-music': press(root, button); ui.medi.music = button.dataset.element; break;
      case 'chant':
        ui.medi.chant = !ui.medi.chant;
        button.setAttribute('aria-pressed', String(ui.medi.chant));
        root.querySelector('.rt-chant').hidden = !ui.medi.chant;
        break;
      case 'med-start': startMeditation(root); break;
      case 'med-stop': stopMeditation(root); break;
      case 'muyu': case 'yinqing':
        if (kind === 'muyu') sounds.muyu(); else sounds.bell();
        root.querySelectorAll(`[data-ritual="${kind}"]`).forEach((b) => { b.classList.remove('struck'); void b.offsetWidth; b.classList.add('struck'); });
        break;
      case 'kouchi': case 'tiangu': countTap(root, button); break;
      case 'wash': {
        if (ui.sq.step !== 'jingshou') break;
        const basin = root.querySelector('.sq-basin');
        basin.classList.add('ripple');
        ui.sq = sanqingAdvance(ui.sq, 'wash');
        renderSanqing(root);
        break;
      }
      case 'stick': sanqingStick(root); break;
      case 'bow': sanqingBow(root); break;
      case 'wish': sanqingWish(root); break;
      case 'greet': ui.greeting = !ui.greeting; renderSanqing(root); break;
      case 'sq-restart':
        ui.sq = sanqingStart(); ui.greeting = false;
        root.querySelector('.rt-sanqing').outerHTML = sanqingSection(ui.sq);
        mountRitual(root);
        break;
      default: break;
    }
  });
}

/** Exposed for tests: the in-memory state snapshot. */
export const ritualSnapshot = () => ({ incense: ui.incense.session, sq: ui.sq, muted: sounds.muted, smoke: ui.smokes.length });
