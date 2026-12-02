import { calendarFacts } from '../divination/calendar.js';
import { relation, STEM_ELEMENT } from '../divination/core.js';
import { phaseWeights } from '../divination/dayun.js';

export function spaceRhythm(chart, at) {
  const element = STEM_ELEMENT[chart?.pillars.day?.[0]];
  if (!element) return { day: 'normal', element: null };
  const weights = phaseWeights(chart);
  const today = STEM_ELEMENT[calendarFacts({ ...at, hour: 12, minute: 0 }).dayStem];
  const affinity = relation(element, today);
  const day = weights[today] === 2 || affinity === 'generatesSelf' ? 'good'
    : affinity === 'controlsSelf' ? 'low' : 'normal';
  return { day, element };
}

export function willowBloom() {
  const strands = Array.from({ length: 22 }, (_, index) => {
    const angle = index * Math.PI * 2 / 27;
    const length = 54 + (index * 17 % 41);
    const x = Math.cos(angle) * length;
    const y = Math.sin(angle) * length;
    return `<path pathLength="1" d="M0 0 Q${x * .52} ${y * .52 - 4} ${x} ${y}
      Q${x * 1.1} ${y + 7} ${x * 1.12} ${y + length * .36}" />`;
  }).join('');
  return `<svg class="willow-bloom" viewBox="-128 -128 256 280" aria-hidden="true">
    <defs><radialGradient id="willow-glow"><stop stop-color="#f6dda0" stop-opacity=".66"/>
      <stop offset="1" stop-color="#d4af6e" stop-opacity="0"/></radialGradient></defs>
    <circle class="willow-ink" r="106" fill="#292520"/>
    <circle class="willow-glow" r="75" fill="url(#willow-glow)"/>
    <g fill="none" stroke="#e6c68a" stroke-linecap="round">${strands}</g>
    <circle class="willow-core" r="2.5" fill="#fff0cc"/>
  </svg>`;
}
