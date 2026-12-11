import './opening.css';
import ring from './opening-ring.html?raw';
import dawn from './assets/s1-luofu-dawn.jpg';
import { XIANTIAN_RING, TRIGRAMS } from '../divination/core.js';
import { tr } from './format.js';

const tools = [
  ['ask', '一事一问', 'One Question', '一个问题，一层看见', 'Bring one question', '先了解', 'Learn more'],
  ['chart', '命盘', 'My Chart', '八字 · 紫微 · 先看基础盘', 'Four Pillars · Zi Wei', '基础免费', 'Free basic chart'],
  ['divination', '风水布局，趋吉避凶', 'Feng Shui Layout · Seek the Auspicious', '坐向 · 八宅 · 飞星', 'Sitting direction · Eight Mansions · Flying stars', '今日免费', 'Free today'],
  ['tongling', '通灵', 'Inner Listening', '真人连线 · 先了解再预约', 'Explore before booking', '先了解', 'Learn more'],
  ['ritual', '今日仪式', 'Daily Ritual', '冥想三分钟 · 一段书 · 今日之气', 'Three minutes of stillness · a passage', '免费', 'Free'],
];

const ticks = Array.from({ length: 72 }, (_, index) =>
  `<path transform="rotate(${index * 5} 100 100)" d="M100 14v${index % 9 === 0 ? 4 : 2}"/>`,
).join('');
const sectors = XIANTIAN_RING.map((name, index) => {
  const lines = TRIGRAMS[name].lines.map((yang, line) => {
    const y = -51 - line * 4;
    return yang
      ? `<path data-line="${line + 1}" d="M-7.5 ${y}h15"/>`
      : `<path data-line="${line + 1}" d="M-7.5 ${y}h6m3 0h6"/>`;
  }).join('');
  return `<g data-trigram="${name}" transform="translate(100 100) rotate(${index * 45})"><text y="-70" text-anchor="middle" fill="#e8c889" font-size="10">${name}</text><g stroke="#d4af6e" stroke-width="1.7">${lines}</g></g>`;
}).join('');

export const baguaArtwork = ring.replace('<g id="ticks"></g>', ticks).replace('></g>', `>${sectors}</g>`);

export function opening(selected) {
  return `<main id="main" class="journey-opening"><div id="opening">
    <div class="landscape-far landscape-bg" style="background-image:url('${dawn}')" aria-hidden="true"></div>
    <div class="landscape-mid" aria-hidden="true"></div><div class="landscape-scrim" aria-hidden="true"></div>
    <div class="light-breath" aria-hidden="true"></div><canvas id="stars" aria-hidden="true"></canvas>
    <div class="glow" aria-hidden="true"></div>
    <div class="page"><div class="main"><header class="hero">
    <p class="eyebrow">${tr('东方玄学 · ORIENTAL METAPHYSICS', 'ORIENTAL METAPHYSICS')}</p>
    <h1>${tr('今天想看见什么？', 'What would you like to see today?')}</h1>
    <p class="lead">${tr('环绕八卦，五门并陈。点一处，或先进入我的空间。', 'Choose a path around the bagua, or enter My Space.')}</p></header>
    <div class="ring-stage"><div class="ring-orbit" aria-hidden="true"></div>
      <div class="bagua-wrap" tabindex="0" role="img" aria-label="${tr('先天八卦：乾巽坎艮坤震离兑', 'Earlier Heaven bagua')}">
        <div class="bagua-rot">${baguaArtwork}</div>
      </div>
      ${tools.map(([id, zh, en, desc, descEn, chip, chipEn], index) =>
        `<div class="node n${index + 1} ${selected === id ? 'selected' : ''}"><button type="button" class="hit" data-tool="${id}" aria-pressed="${selected === id}">
        <span class="dot"></span><span class="panel"><span class="title">${tr(zh, en)}</span><span class="desc">${tr(desc, descEn)}</span>
        <span class="chip ${index === 0 || index === 3 ? 'neutral' : 'free'}">${tr(chip, chipEn)}</span></span></button></div>`,
      ).join('')}
    </div>
    <div class="footer"><a class="cta" href="#/transition">${tr('进入我的空间', 'Enter DAORA')}</a>
    <p class="hint">${tr('生日与称呼，进入后轻轻填写', 'Birthday and nickname come after you enter')}</p></div>
    </div></div></div></main>`;
}

export function animateOpening(scene, reduced) {
  const canvas = scene.querySelector('canvas');
  const context = canvas.getContext('2d');
  const ring = scene.querySelector('.bagua-rot');
  const target = ring?.parentElement;
  const particles = Array.from({ length: 108 }, (_, index) => ({
    x: Math.random(), y: Math.random(), size: 0.4 + Math.random() * 1.5, petal: index > 89,
  }));
  let last;
  let angle = 0;
  let speed = 0.003;
  function paint(time) {
    if (!scene.isConnected) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const elapsed = reduced ? 0 : time;
    const delta = Math.min(40, time - (last ?? time));
    last = time;
    speed += ((target?.matches(':hover, :focus') ? 0.038 : 0.003) - speed) * delta * 0.004;
    angle += speed * delta;
    if (!reduced && ring) ring.style.transform = `rotate(${angle}deg)`;
    context.clearRect(0, 0, width, height);
    particles.forEach(({ x, y, size, petal }, index) => {
      context.fillStyle = petal ? '#e3a2a4' : '#f2dbab';
      context.globalAlpha = 0.38 + Math.sin(index + elapsed / 800) * 0.22;
      context.beginPath();
      context.ellipse(
        ((x + elapsed / (petal ? 46000 : 240000)) % 1) * width,
        ((y + elapsed / (petal ? 17000 : 360000)) % 1) * height,
        size * (petal ? 2.4 : 1), size, index + elapsed / 2600, 0, Math.PI * 2,
      );
      context.fill();
    });
    if (!reduced) requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
}
