import './transition.css';
import { t, tr } from './format.js';
import huluIdle from '../journey/hulu-idle.png';

/*
 * 树洞 · 「这里，什么都可以说」 — 隐世显化: an immortal guiding a mortal.
 * Screen 1 (misty 云气 mountains): emptiness → a spark of 灵光 gathers → a 符 is drawn in light →
 * the words gather out of stardust. Screen 2 (starry night): rotating prompts, topic cards, and an
 * input with the 葫芦 beside it. Nothing typed here leaves the device.
 */
export const stages = ['void', 'spark', 'seal', 'words', 'ask'];
const legacy = { idle: 'void', open: 'void', dissolve: 'spark', light: 'seal', settle: 'words', line: 'ask' };
const timings = [['spark', 900], ['seal', 2300], ['words', 4100], ['ask', 6600]];

const prompts = [
  ['最近在烦什么？', 'What has been on your mind lately?'],
  ['想问哪件事？', 'Which matter would you like to ask about?'],
  ['有什么放不下的？', 'What is hard to set down?'],
  ['今天想对谁说？', 'Who would you like to speak to today?'],
];
const topics = [
  ['love', '感情', 'Love', '最近和 TA 之间，', 'Lately, between us, '],
  ['work', '工作', 'Work', '工作上让我在意的是，', 'At work, what weighs on me is '],
  ['family', '家人', 'Family', '关于家里人，我想说，', 'About my family, I want to say '],
  ['today', '今天', 'Today', '今天我，', 'Today I '],
];
export const topicCategory = { love: '感情', work: '事业', family: '家宅', today: '' };

// A Daoist 符: 符头 (three hooks), 罡 strokes, a cloud-scroll spine, 符脚 and a square seal.
const talisman = `<svg class="th-fu" viewBox="0 0 120 300" aria-hidden="true">
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path pathLength="1" d="M42 22q-6 9 1 18"/><path pathLength="1" d="M60 12q-6 12 1 24"/><path pathLength="1" d="M78 22q-6 9 1 18"/>
    <path pathLength="1" d="M28 50q32-8 64 0"/>
    <path pathLength="1" d="M60 52c-10 22 12 34 0 56s10 30 0 52-6 50 0 86"/>
    <path pathLength="1" d="M58 86c-18-10-34 4-24 16s24 2 14-8"/><path pathLength="1" d="M62 86c18-10 34 4 24 16s-24 2-14-8"/>
    <path pathLength="1" d="M34 132h52"/><path pathLength="1" d="M30 176q30-12 60 2"/>
    <path pathLength="1" d="M40 204c8 8 32 8 40 0"/>
    <path pathLength="1" d="M60 246l-16 18M60 246l16 18"/>
    <path pathLength="1" d="M44 266h32v28h-32z"/><path pathLength="1" d="M50 274h20M60 270v20M50 286h20"/>
  </g></svg>`;

export function transition(frame) {
  const still = stages.includes(frame) ? frame : legacy[frame] ?? '';
  const say = ([zh, en]) => tr(zh, en);
  return `<main id="main" class="journey-transition tx-root treehole" data-stage="${still || 'void'}" ${still ? 'data-still' : ''}>
    <a class="tx-skip" href="#/welcome">${t('common.skip')}</a>
    <div class="th-sky th-mist" aria-hidden="true"><i class="th-cloud c1"></i><i class="th-cloud c2"></i><i class="th-cloud c3"></i></div>
    <div class="th-sky th-night" aria-hidden="true"><i class="th-twinkle"></i></div>
    <canvas class="th-dust" aria-hidden="true"></canvas>
    <div class="th-orb" aria-hidden="true"></div>
    ${talisman}
    <button type="button" class="th-stage-tap" data-action="treehole-skip" aria-label="${tr('直接开始说', 'Go straight to speaking')}"></button>
    <h1 class="tx-line">${t('transition.line')}</h1>
    <section class="th-ask" aria-label="${tr('树洞', 'The hollow')}">
      <p class="th-prompt" aria-live="polite">${say(prompts[0])}</p>
      <div class="th-topics" role="group" aria-label="${tr('想聊的方面', 'Choose a topic')}">
        ${topics.map(([key, zh, en]) => `<button type="button" data-topic="${key}" aria-pressed="false">${tr(zh, en)}</button>`).join('')}
      </div>
      <form id="treehole-form" class="th-form">
        <label class="hulu-sr" for="treehole-input">${tr('写下你想说的话', 'Write what you want to say')}</label>
        <textarea id="treehole-input" name="words" rows="2" maxlength="300" placeholder="${tr('慢慢写，写多少都可以', 'Write as much or as little as you like')}"></textarea>
        <div class="th-form-row">
          <button type="button" class="th-hulu" data-action="hulu-chat" aria-label="${tr('问葫芦', 'Ask Hulu')}"><img src="${huluIdle}" alt=""></button>
          <button type="submit" class="primary">${tr('放进树洞', 'Leave it here')}</button>
        </div>
        <p class="th-note">${tr('只留在这台设备上，不会上传。', 'It stays on this device and is never uploaded.')}</p>
      </form>
      <div class="th-received" hidden>
        <p>${tr('葫芦收下了。说出来，心就轻了一点。', 'Hulu has kept it. Saying it out loud makes the heart a little lighter.')}</p>
        <div class="actions"><a class="button primary" href="#/welcome">${tr('留下生日，看看命盘', 'Leave your birthday and see your chart')}</a>
        <a class="button quiet" href="#/ask">${tr('一事一问，起一卦', 'Ask one question with a cast')}</a></div>
      </div>
    </section></main>`;
}

function wordTargets(scene, text) {
  const line = scene.querySelector('.tx-line');
  const box = line.getBoundingClientRect();
  const frame = scene.getBoundingClientRect();
  const style = getComputedStyle(line);
  const scale = 0.5;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(frame.width * scale);
  canvas.height = Math.ceil(frame.height * scale);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const size = parseFloat(style.fontSize) * scale;
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
  if ('letterSpacing' in context) context.letterSpacing = `${parseFloat(style.letterSpacing) * scale || 0}px`;
  const cx = (box.left - frame.left + box.width / 2) * scale;
  const cy = (box.top - frame.top + box.height / 2) * scale;
  const rows = Math.max(1, Math.round(box.height / (parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3)));
  const words = rows > 1 ? text.split(/(?<=[,，])\s*/) : [text];
  const lead = (box.height / Math.max(1, words.length)) * scale;
  words.forEach((part, index) => context.fillText(part, cx, cy + (index - (words.length - 1) / 2) * lead));
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const points = [];
  const step = Math.max(2, Math.round(size / 16));
  for (let y = 0; y < canvas.height; y += step)
    for (let x = 0; x < canvas.width; x += step) if (data[(y * canvas.width + x) * 4 + 3] > 128) points.push([x / scale, y / scale]);
  return points;
}

function runDust(scene) {
  const canvas = scene.querySelector('.th-dust');
  const context = canvas.getContext('2d');
  const ratio = Math.min(devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  const resize = () => {
    width = scene.clientWidth;
    height = scene.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  const centre = () => [width / 2, height * 0.46];
  const motes = Array.from({ length: 240 }, () => ({
    x: Math.random() * width, y: Math.random() * height, tx: null, ty: null,
    size: 0.5 + Math.random() ** 2 * 1.8, phase: Math.random() * 6.28, rate: 3 + Math.random() * 6,
  }));
  let targets = [];
  let last = 0;
  const frame = (time) => {
    if (!scene.isConnected) return;
    const stage = scene.dataset.stage;
    const delta = Math.min(0.05, last ? (time - last) / 1000 : 0.016);
    last = time;
    if (stage === 'words' && !targets.length) {
      targets = wordTargets(scene, t('transition.line'));
      while (motes.length < targets.length) motes.push({ ...motes[motes.length % 240], x: centre()[0], y: centre()[1], phase: Math.random() * 6.28 });
      motes.forEach((mote, index) => {
        const target = targets[index % targets.length];
        mote.tx = target[0];
        mote.ty = target[1];
      });
    }
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';
    const [cx, cy] = centre();
    const seconds = time / 1000;
    for (const mote of motes) {
      let gx = mote.x;
      let gy = mote.y;
      let pull = 0;
      if (stage === 'spark' || stage === 'seal') {
        const angle = mote.phase + seconds * 0.8;
        const orbit = stage === 'spark' ? 18 + (mote.phase * 9) % 60 : 70 + (mote.phase * 17) % 110;
        gx = cx + Math.cos(angle) * orbit;
        gy = cy + Math.sin(angle) * orbit * 0.7;
        pull = stage === 'spark' ? 1.6 : 1.1;
      } else if (stage === 'words' && mote.tx !== null) {
        gx = mote.tx;
        gy = mote.ty;
        pull = 3.2;
      } else if (stage === 'ask') {
        gy = mote.y - 6 * delta;
        if (gy < -4) gy = height + 4;
        mote.y = gy;
      } else {
        gy = mote.y - 3 * delta;
        mote.y = gy < -4 ? height + 4 : gy;
      }
      if (pull) {
        mote.x += (gx - mote.x) * Math.min(1, pull * delta);
        mote.y += (gy - mote.y) * Math.min(1, pull * delta);
      }
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(mote.phase + seconds * mote.rate * 0.4));
      const fade = stage === 'void' ? 0.35 : stage === 'ask' ? 0.5 : 1;
      context.fillStyle = `rgba(255,${226 + ((mote.phase * 10) % 24)},${160 + ((mote.phase * 30) % 70)},${twinkle * fade})`;
      context.beginPath();
      context.arc(mote.x, mote.y, mote.size, 0, 6.283);
      context.fill();
    }
    context.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  };
  addEventListener('resize', () => {
    if (!scene.isConnected) return;
    resize();
    targets = [];
  });
  requestAnimationFrame(frame);
}

function bindAsk(scene, onSubmit) {
  const prompt = scene.querySelector('.th-prompt');
  const input = scene.querySelector('#treehole-input');
  let index = 0;
  const rotate = setInterval(() => {
    if (!scene.isConnected) return clearInterval(rotate);
    if (scene.dataset.stage !== 'ask' || document.activeElement === input && input.value) return;
    index = (index + 1) % prompts.length;
    prompt.classList.remove('th-in');
    void prompt.offsetWidth;
    prompt.textContent = tr(...prompts[index]);
    prompt.classList.add('th-in');
  }, 3200);
  scene.querySelector('.th-topics').addEventListener('click', (event) => {
    const button = event.target.closest('[data-topic]');
    if (!button) return;
    const topic = topics.find(([key]) => key === button.dataset.topic);
    for (const other of scene.querySelectorAll('[data-topic]')) other.setAttribute('aria-pressed', String(other === button));
    scene.dataset.chosen = topic[0];
    const starters = topics.map(([, , , zh, en]) => tr(zh, en));
    if (!input.value.trim() || starters.includes(input.value)) input.value = tr(topic[3], topic[4]);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  scene.querySelector('#treehole-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const words = input.value.trim();
    if (!words) {
      input.focus();
      return;
    }
    onSubmit({ words, topic: scene.dataset.chosen || '' });
    scene.querySelector('#treehole-form').hidden = true;
    scene.querySelector('.th-topics').hidden = true;
    const received = scene.querySelector('.th-received');
    received.hidden = false;
    received.querySelector('a').focus({ preventScroll: true });
  });
}

/** Play the reveal. Stills (`?frame=`) and reduced motion show one stage without animation. */
export function playTransition(scene, frame, reduced, onSubmit = () => {}) {
  if (!scene) return;
  const still = stages.includes(frame) ? frame : legacy[frame];
  const go = (stage) => {
    if (!scene.isConnected) return;
    scene.dataset.stage = stage;
    if (stage === 'ask') scene.querySelector('.th-stage-tap')?.setAttribute('hidden', '');
  };
  const timers = [];
  bindAsk(scene, onSubmit);
  scene.querySelector('.th-stage-tap').addEventListener('click', () => {
    timers.forEach(clearTimeout);
    go('ask');
    scene.querySelector('#treehole-input')?.focus({ preventScroll: true });
  });
  if (reduced && !still) {
    go('ask');
    return;
  }
  if (!reduced) runDust(scene);
  if (still) return go(still);
  for (const [stage, time] of timings) timers.push(setTimeout(() => go(stage), time));
}

export function statement(full) {
  return `<div class="statement-layer"><div class="statement-stage">
    <p class="eyebrow">${t('welcome.eyebrow')}</p>
    <h1 class="statement">${full ? t('welcome.statement') : ''}</h1>
    <button data-action="statement-skip">${t('common.skip')}</button>
  </div></div>`;
}

export function typeStatement(node, complete) {
  const copy = Array.from(t('welcome.statement'));
  let start;
  function paint(time) {
    if (!node.isConnected) return;
    start ??= time;
    const count = Math.floor((time - start) / 23);
    node.textContent = copy.slice(0, count).join('');
    if (count < copy.length + 34) requestAnimationFrame(paint);
    else complete();
  }
  requestAnimationFrame(paint);
}
