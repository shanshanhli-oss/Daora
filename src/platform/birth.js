/**
 * /birth — 「你的生命为什么这样形成」: the typed statement beside an interactive 八字星盘.
 * Desktop: text left, chart right. Phone: text above the chart. Tapping the chart enters 我的空间.
 */
import './birth.css';
import { BRANCHES, BRANCH_ELEMENT, STEM_ELEMENT } from '../divination/core.js';
import { html, t, tr } from './format.js';

const ELEMENT_COLOUR = { 木: '#8fc79a', 火: '#f0a27a', 土: '#e2c48a', 金: '#f4ecd8', 水: '#9cc3e6' };
const PILLARS = [['year', '年', 'Year'], ['month', '月', 'Month'], ['day', '日', 'Day'], ['hour', '时', 'Hour']];

function starChart(chart, label) {
  const radius = 168;
  const at = (index, r) => {
    const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  };
  const marks = PILLARS.filter(([key]) => chart.pillars[key]).map(([key, zh, en]) => {
    const branch = chart.pillars[key][1];
    return { key, zh, en, branch, index: BRANCHES.indexOf(branch) };
  });
  const ring = BRANCHES.map((branch, index) => {
    const [x, y] = at(index, radius - 22);
    const [x1, y1] = at(index, radius - 4);
    const [x2, y2] = at(index, radius + 6);
    const lit = marks.some((mark) => mark.branch === branch);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="bc-tick"/>
      <text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" class="bc-branch${lit ? ' lit' : ''}" fill="${lit ? ELEMENT_COLOUR[BRANCH_ELEMENT[branch]] : ''}">${branch}</text>`;
  }).join('');
  const points = marks.map((mark) => at(mark.index, radius - 46));
  const path = points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
  const nodes = marks.map((mark, index) => {
    const [x, y] = points[index];
    return `<g class="bc-node" style="--i:${index}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" class="bc-halo"/></g>`;
  }).join('');
  const rays = points.map(([x, y], index) => `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="bc-ray" style="--i:${index}" pathLength="1"/>`).join('');
  const dust = Array.from({ length: 46 }, (_, index) => {
    const angle = index * 2.399963;
    const r = 30 + ((index * 37) % 120);
    return `<circle cx="${(Math.cos(angle) * r).toFixed(1)}" cy="${(Math.sin(angle) * r).toFixed(1)}" r="${index % 7 === 0 ? 1.6 : 0.8}" class="bc-star" style="--d:${(index % 9) * 0.4}s"/>`;
  }).join('');
  const columns = marks.map((mark, index) => {
    const [stem, branch] = chart.pillars[mark.key];
    const x = (index - (marks.length - 1) / 2) * 38;
    return `<g class="bc-pillar"><text x="${x}" y="-34" class="bc-label">${tr(mark.zh, mark.en)}</text>
      <text x="${x}" y="-4" class="bc-glyph" fill="${ELEMENT_COLOUR[STEM_ELEMENT[stem]]}">${stem}</text>
      <text x="${x}" y="28" class="bc-glyph" fill="${ELEMENT_COLOUR[BRANCH_ELEMENT[branch]]}">${branch}</text></g>`;
  }).join('');
  return `<svg class="birth-star" viewBox="-200 -200 400 400" role="img" aria-label="${html(tr(`八字星盘 · ${label}`, `Four Pillars star chart · ${label}`))}">
    <defs><radialGradient id="bc-sky"><stop offset="0" stop-color="#2a2433"/><stop offset=".7" stop-color="#14121c"/><stop offset="1" stop-color="#0b0a10" stop-opacity="0"/></radialGradient>
    <filter id="bc-glow"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <circle r="196" fill="url(#bc-sky)"/>
    <g class="bc-dust">${dust}</g>
    <g class="bc-ring"><circle r="${radius}" class="bc-orbit"/><circle r="${radius - 40}" class="bc-orbit thin"/>${ring}</g>
    <g filter="url(#bc-glow)">${rays}<path d="${path}" class="bc-figure" pathLength="1"/>${nodes}</g>
    <circle r="62" class="bc-core"/>
    ${columns}
    <text y="60" class="bc-sample">${html(label)}</text>
  </svg>`;
}

export function birthPage({ chart, label }) {
  return `<main id="main" class="birth-page">
    <div class="birth-sky" aria-hidden="true"></div>
    <section class="birth-copy">
      <p class="eyebrow">${t('welcome.eyebrow')}</p>
      <h1 class="birth-title">${tr('你的生命为什么这样形成', 'Why your life takes this shape')}</h1>
      <p class="birth-statement" aria-hidden="true"></p>
      <p class="birth-statement-full">${t('welcome.statement')}</p>
      <button type="button" class="birth-skip quiet" data-action="birth-skip">${t('common.skip')}</button>
    </section>
    <a class="birth-chart" href="#/space" data-birth-chart>
      ${starChart(chart, label)}
      <span class="birth-cta">${tr('轻触命盘 · 进入我的空间', 'Tap the chart · Enter My Space')}</span>
    </a>
  </main>`;
}

/** Typewriter for the statement; `reduced` shows it at once. */
export function playBirth(scene, reduced) {
  const node = scene?.querySelector('.birth-statement');
  if (!node) return;
  const copy = Array.from(t('welcome.statement'));
  const finish = () => {
    node.textContent = copy.join('');
    scene.dataset.typed = 'done';
  };
  scene.querySelector('[data-action="birth-skip"]')?.addEventListener('click', finish, { once: true });
  if (reduced) return finish();
  let start;
  const paint = (time) => {
    if (!node.isConnected || scene.dataset.typed === 'done') return;
    start ??= time;
    const count = Math.floor((time - start) / 38);
    node.textContent = copy.slice(0, count).join('');
    if (count < copy.length) requestAnimationFrame(paint);
    else finish();
  };
  requestAnimationFrame(paint);
}
