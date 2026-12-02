import './transition.css';
import { baguaArtwork, animateOpening } from './opening.js';
import { t, tr } from './format.js';

const phases = ['idle', 'open', 'dissolve', 'light', 'settle', 'line'];
const inkWash = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
  <filter id="inkWash" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="7" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G"/>
    <feGaussianBlur stdDeviation="1.8"/>
  </filter></defs></svg>`;

export function transition(frame, reduced) {
  const still = phases.includes(frame) ? frame : reduced ? 'line' : '';
  return `<main id="main" class="journey-transition tx-root phase-${still || 'open'}" ${still ? 'data-still' : ''}>
    ${inkWash}
    <a class="tx-skip" href="#/welcome">${t('common.skip')}</a>
    <div class="tx-stage">
      <div class="tx-layers" aria-hidden="true">
        ${['s1', 'ink', 'gold', 'stars', 'settle'].map((layer) => `<div class="tx-layer l-${layer}"></div>`).join('')}
      </div>
      <div class="tx-scrim"></div><div class="tx-bloom"></div>
      <canvas class="tx-motes" aria-hidden="true"></canvas>
      <div class="tx-bagua" aria-hidden="true">${baguaArtwork}</div>
      <h1 class="tx-line">${t('transition.line')}</h1>
    </div></main>`;
}

export function playTransition(scene, frame, reduced, complete) {
  animateOpening(scene, Boolean(frame) || reduced);
  if (phases.includes(frame)) return;
  if (reduced) {
    setTimeout(() => { if (scene.isConnected) complete(); }, 400);
    return;
  }
  const timings = [['dissolve', 800], ['light', 1950], ['settle', 3150], ['line', 4400]];
  for (const [phase, time] of timings) {
    setTimeout(() => {
      if (scene.isConnected) scene.className = 'journey-transition tx-root phase-' + phase;
    }, time);
  }
  setTimeout(() => { if (scene.isConnected) complete(); }, 5600);
}

export function statement(full) {
  return `<div class="statement-layer"><div class="statement-stage">
    <p class="eyebrow">${tr('开场 · 签名', 'Opening · Signature')}</p>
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
