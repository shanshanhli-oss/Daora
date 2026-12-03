import { calendarFacts } from '../divination/calendar.js';
import { relation, STEM_ELEMENT } from '../divination/core.js';
import { phaseWeights } from '../divination/dayun.js';

export function spaceRhythm(chart, at) {
  const element = STEM_ELEMENT[chart?.pillars?.day?.[0]];
  if (!element) return { day: 'normal', element: null };
  const weights = phaseWeights(chart);
  const today = STEM_ELEMENT[calendarFacts({ ...at, hour: 12, minute: 0 }).dayStem];
  const affinity = relation(element, today);
  const day = weights[today] === 2 || affinity === 'generatesSelf' ? 'good'
    : affinity === 'controlsSelf' ? 'low' : 'normal';
  return { day, element, affinity, today };
}

export function fortuneMotion(day) {
  if (day === 'normal') {
    const sparks = [[-78, 10], [-49, -12], [-21, 14], [14, -20], [42, 6], [75, -8], [93, 15]];
    return `<svg class="fortune-sparks fortune-effect" viewBox="-112 -52 224 104" aria-hidden="true">
      <circle class="fortune-still" r="3" fill="#ffe4a1"/>
      ${sparks.map(([x, y], i) => `<g transform="translate(${x} ${y})">
        <path class="fortune-spark" style="--delay:${i * 65}ms" d="M0 -4Q1 -1 3 0Q1 1 0 4Q-1 1 -3 0Q-1 -1 0 -4" fill="#ffe4a1"/>
      </g>`).join('')}
    </svg>`;
  }
  if (day !== 'good') return '';

  const strands = Array.from({ length: 22 }, (_, index) => {
    const angle = index * Math.PI * 2 / 27;
    const length = 54 + (index * 17 % 41);
    const x = Math.cos(angle) * length;
    const y = Math.sin(angle) * length;
    return `<path pathLength="1" d="M0 0 Q${x * .52} ${y * .52 - 4} ${x} ${y}
      Q${x * 1.1} ${y + 7} ${x * 1.12} ${y + length * .36}" />`;
  }).join('');
  const embers = Array.from({ length: 36 }, (_, index) => {
    const angle = index * Math.PI * 2 / 36;
    const radius = 57 + (index * 23 % 53);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    return `<circle class="fortune-ember" cx="${x}" cy="${y}" r="${index % 4 === 0 ? 2.7 : 1.6}"
      fill="${index % 3 === 0 ? '#fff1c3' : '#f7c568'}" style="--delay:${index % 5 * 45}ms"/>`;
  }).join('');
  return `<svg class="willow-bloom fortune-effect" viewBox="-128 -128 256 280" aria-hidden="true">
    <defs><radialGradient id="willow-glow"><stop stop-color="#f6dda0" stop-opacity=".66"/>
      <stop offset="1" stop-color="#d4af6e" stop-opacity="0"/></radialGradient></defs>
    <circle class="willow-ink" r="106" fill="#292520"/>
    <circle class="willow-glow" r="75" fill="url(#willow-glow)"/>
    <g fill="none" stroke="#e6c68a" stroke-linecap="round">${strands}</g>
    <g class="fortune-embers">${embers}</g>
    <circle class="willow-core" r="2.5" fill="#fff0cc"/>
  </svg>`;
}
