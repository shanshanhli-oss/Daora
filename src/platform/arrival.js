import opening from './assets/transition/still-open.jpg';
import dissolve from './assets/transition/still-dissolve.jpg';
import light from './assets/transition/still-light.jpg';
import settle from './assets/transition/still-settle.jpg';
import line from './assets/transition/still-line.jpg';
import idle from './assets/transition/still-idle.jpg';
import { t, tr } from './format.js';

const phases = { open: opening, dissolve, light, settle, line, idle };

export function transition(frame) {
  const still = Object.hasOwn(phases, frame) ? phases[frame] : null;
  return `<main id="main" class="journey-transition ${still ? 'transition-still' : ''}">
    ${(still ? [still] : [opening, dissolve, light, settle]).map((src, index) => `<img alt="" src="${src}" style="--step:${index}">`).join('')}
    <div class="transition-copy"><h1>${t('transition.line')}</h1><a class="button" href="#/welcome">${t('common.skip')}</a></div>
  </main>`;
}

const zh = '你出生的那一刻，星辰的位置、大地的湿度、风的走向、你的第一声啼哭，都在天地之间留下了一张唯一的签名。这张签名，叫八字。它不是锁，不是镣铐，不是判决书，它是你的出场设置，是你在这个世界上只能是你而不能是别人的那个东西，接受这件事情，比改变任何事情都更需要勇气。';
const en = 'The moment you were born, the place of the stars, the dampness of the earth, the way of the wind, and your first cry left a single signature between heaven and earth. That signature is called Ba Zi — the Four Pillars. It is not a lock, not a chain, not a verdict. It is your opening setting: the thing that means, in this world, you can only be yourself and not someone else. Accepting that takes more courage than changing anything else.';

export function statement(full) {
  return `<div class="statement-layer"><div class="statement-stage">
    <p class="eyebrow">${tr('开场 · 签名', 'Opening · Signature')}</p>
    <h1 class="statement">${full ? tr(zh, en) : ''}</h1>
    <button data-action="statement-skip">${t('common.skip')}</button>
  </div></div>`;
}

export function typeStatement(node, complete) {
  const copy = Array.from(tr(zh, en));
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
