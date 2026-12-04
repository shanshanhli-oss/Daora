import { tr } from './format.js';
import { placeHulu } from './hulu.js';
import idle from '../journey/hulu-idle.png';
import point from '../journey/hulu-point.png';
import burst from '../journey/hulu-burst.png';

const poses = { idle, point, burst };
const margin = 12;

export function spaceGuide() {
  return `<div class="space-guide" data-pose="idle"><details class="journey-guide">
    <summary aria-label="${tr('葫芦导引', 'Hulu guide')}"><img src="${idle}" alt=""></summary>
    <div class="space-guide-help"><button data-action="tour">${tr('空间导览', 'Space tour')}</button></div></details>
    <p class="space-guide-caption" aria-hidden="true" hidden></p>
  </div>`;
}

export function moveGuide(guide, target, message = '', pose = 'point') {
  const caption = guide.querySelector('.space-guide-caption');
  caption.hidden = !message;
  caption.textContent = message;
  guide.dataset.pose = target ? pose : 'idle';
  guide.querySelector('img').src = poses[guide.dataset.pose];
  // At rest the 葫芦 stays in its corner; it only travels while guiding the tour.
  if (!guide.closest('dialog')) {
    if (!('huluFloat' in guide.dataset)) placeHulu(guide);
    return;
  }
  placeHulu(guide);
  if (!target) {
    guide.style.removeProperty('--guide-x');
    guide.style.removeProperty('--guide-y');
    guide.style.removeProperty('--caption-x');
    guide.style.removeProperty('--caption-y');
    return;
  }
  const rect = target.getBoundingClientRect();
  const size = guide.querySelector('summary').getBoundingClientRect();
  const obstacles = [...document.querySelectorAll('.tiba, .space-chips button, .space-title, .space-quiet-line, .bottom-nav, .mobile-more[open] > div, .space-wayfinding, #space-sheet, .top, dialog[data-tour] article')]
    .filter((node) => node !== target && (!node.contains(target) || node.id === 'space-sheet') && node.getClientRects().length)
    .map((node) => node.getBoundingClientRect());
  const clamp = (value, max) => Math.max(margin, Math.min(value, max - margin));
  const place = (width, height, anchor, blocked) => {
    const cx = anchor.left + (anchor.width - width) / 2;
    const cy = anchor.top + (anchor.height - height) / 2;
    const x = clamp(cx, innerWidth - width);
    const y = clamp(cy, innerHeight - height);
    const choices = [[x, anchor.bottom + 8], [anchor.right + 8, y], [anchor.left - width - 8, y], [x, anchor.top - height - 8]];
    const fallback = [];
    for (let top = 62; top + height < innerHeight - margin; top += 16) {
      for (let left = margin; left + width < innerWidth; left += 16) fallback.push([left, top]);
    }
    fallback.sort(([ax, ay], [bx, by]) => Math.hypot(ax - cx, ay - cy) - Math.hypot(bx - cx, by - cy));
    return [...choices, ...fallback].find(([left, top]) =>
      left >= margin && top >= margin && left + width <= innerWidth - margin && top + height <= innerHeight - margin &&
      blocked.every((box) => left + width <= box.left || left >= box.right || top + height <= box.top || top >= box.bottom));
  };
  const [x, y] = place(size.width, size.height, rect, [rect, ...obstacles]) ?? [margin, margin];
  guide.style.setProperty('--guide-x', x + 'px');
  guide.style.setProperty('--guide-y', y + 'px');
  if (!caption.hidden) {
    const box = { left: x, top: y, width: size.width, height: size.height, right: x + size.width, bottom: y + size.height };
    const position = place(caption.offsetWidth, caption.offsetHeight, box, [rect, box, ...obstacles]);
    caption.hidden = !position;
    if (position) {
      guide.style.setProperty('--caption-x', (position[0] - x) + 'px');
      guide.style.setProperty('--caption-y', (position[1] - y) + 'px');
    }
  }
}

export function tourSpotlight(targets) {
  const holes = targets.map((target) => {
    const { x, y, width, height } = target.getBoundingClientRect();
    return `<rect x="${x - 4}" y="${y - 4}" width="${width + 8}" height="${height + 8}" rx="12"/>`;
  }).join('');
  return `<svg class="tour-spotlight" aria-hidden="true">
    <mask id="tour-mask"><rect width="100%" height="100%" fill="white"/><g fill="black">${holes}</g></mask>
    <rect width="100%" height="100%" fill="#0a0a0ccc" mask="url(#tour-mask)"/>
    <g fill="none" stroke="#d4af6e" stroke-opacity=".8">${holes}</g>
  </svg>`;
}
