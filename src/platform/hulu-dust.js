/**
 * Gold stardust for the 葫芦: many tiny particles leave the gourd's mouth, scatter, twinkle and fade.
 * One shared canvas follows whichever 葫芦 is active (resting, dragged, or guiding inside the tour dialog).
 * Reduced motion draws a few still glints instead of animating.
 */
const MOUTH = { idle: [0.8, 0.03], burst: [0.55, 0.02], point: [0.95, 0.08], speak: [0.95, 0.09] };
const COLOURS = ['255,240,196', '247,214,128', '255,226,150', '236,190,96', '255,250,232'];
let canvas;
let context;
let particles = [];
let frame = 0;
let idleTimer = 0;
let last = 0;
let carry = 0;
let lastPose = '';
let reducedNow = () => false;

function activeHulu() {
  const nodes = [...document.querySelectorAll('dialog[open] .space-guide, [data-hulu-float]')];
  return nodes.find((node) => node.getClientRects().length && node.querySelector('summary')?.getClientRects().length);
}

function visibleImage(node) {
  return [...node.querySelectorAll('summary img')].find((img) => {
    const style = getComputedStyle(img);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

function mouthOf(node) {
  const img = visibleImage(node);
  if (!img) return null;
  const box = img.getBoundingClientRect();
  const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : box.width / box.height;
  let width = box.width;
  let height = box.width / ratio;
  if (height > box.height) {
    height = box.height;
    width = height * ratio;
  }
  const left = box.left + (box.width - width) / 2;
  const top = box.top + (box.height - height) / 2;
  const speaking = img.classList.contains('guide-speak');
  const pose = speaking ? 'speak' : node.dataset.pose || node.querySelector('[data-pose]')?.dataset.pose || 'idle';
  const [fx, fy] = MOUTH[pose] ?? MOUTH.idle;
  return { x: left + fx * width, y: top + fy * height, pose, scale: Math.max(0.6, width / 70) };
}

function ensureCanvas(host) {
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'hulu-dust';
    canvas.setAttribute('aria-hidden', 'true');
    context = canvas.getContext('2d');
  }
  if (canvas.parentElement !== host) host.append(canvas);
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(innerWidth * ratio);
  const height = Math.round(innerHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function spawn(mouth, count) {
  const upward = mouth.pose === 'idle' || mouth.pose === 'burst';
  const base = upward ? -Math.PI / 2 : -Math.PI / 4;
  const spread = mouth.pose === 'burst' ? Math.PI * 0.95 : upward ? 0.9 : 1.0;
  for (let index = 0; index < count; index += 1) {
    const angle = base + (Math.random() - 0.5) * spread;
    const speed = (mouth.pose === 'burst' ? 40 + Math.random() * 110 : 12 + Math.random() * 46) * mouth.scale;
    particles.push({
      x: mouth.x + (Math.random() - 0.5) * 4,
      y: mouth.y + (Math.random() - 0.5) * 4,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: 1.4 + Math.random() * 2,
      size: 0.5 + Math.random() ** 2 * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 7 + Math.random() * 9,
      colour: COLOURS[(Math.random() * COLOURS.length) | 0],
      star: Math.random() < 0.12,
    });
  }
  if (particles.length > 420) particles.splice(0, particles.length - 420);
}

function draw(particle, alpha) {
  const { x, y, size, colour } = particle;
  context.fillStyle = `rgba(${colour},${alpha})`;
  context.beginPath();
  context.arc(x, y, size, 0, Math.PI * 2);
  context.fill();
  if (particle.star || size > 1.6) {
    context.fillStyle = `rgba(${colour},${alpha * 0.22})`;
    context.beginPath();
    context.arc(x, y, size * 3, 0, Math.PI * 2);
    context.fill();
  }
  if (particle.star) {
    const reach = size * 4.5;
    context.strokeStyle = `rgba(255,248,226,${alpha * 0.85})`;
    context.lineWidth = 0.6;
    context.beginPath();
    context.moveTo(x - reach, y);
    context.lineTo(x + reach, y);
    context.moveTo(x, y - reach);
    context.lineTo(x, y + reach);
    context.stroke();
  }
}

function still(mouth) {
  context.clearRect(0, 0, innerWidth, innerHeight);
  context.globalCompositeOperation = 'lighter';
  const glints = [[6, -10, 1.6, 1], [-5, -18, 1, 0], [12, -24, 1.3, 1], [-10, -6, 0.8, 0], [2, -32, 0.9, 0], [16, -14, 0.7, 0], [-14, -26, 1.1, 1]];
  for (const [dx, dy, size, star] of glints)
    draw({ x: mouth.x + dx * mouth.scale, y: mouth.y + dy * mouth.scale, size, colour: COLOURS[0], star: Boolean(star) }, 0.85);
  context.globalCompositeOperation = 'source-over';
}

function tick(now) {
  frame = 0;
  const hulu = document.hidden ? null : activeHulu();
  if (!hulu) {
    particles = [];
    canvas?.remove();
    idleTimer = setTimeout(() => schedule(), 600);
    return;
  }
  ensureCanvas(hulu.closest('dialog') ?? document.body);
  const mouth = mouthOf(hulu);
  if (!mouth) {
    idleTimer = setTimeout(() => schedule(), 400);
    return;
  }
  if (reducedNow()) {
    canvas.dataset.dust = 'still';
    canvas.dataset.particles = '7';
    still(mouth);
    idleTimer = setTimeout(() => schedule(), 500);
    return;
  }
  canvas.dataset.dust = 'live';
  const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now;
  const guiding = Boolean(hulu.closest('dialog')) || mouth.pose === 'point' || document.documentElement.hasAttribute('data-hulu-chat');
  if (mouth.pose === 'burst' && lastPose !== 'burst') spawn(mouth, 70);
  lastPose = mouth.pose;
  carry += delta * (guiding ? 28 : 16);
  const count = Math.floor(carry);
  carry -= count;
  if (count) spawn(mouth, count);
  context.clearRect(0, 0, innerWidth, innerHeight);
  context.globalCompositeOperation = 'lighter';
  particles = particles.filter((particle) => {
    particle.age += delta;
    if (particle.age >= particle.life) return false;
    particle.vx *= 0.985;
    particle.vy = particle.vy * 0.985 - 9 * delta;
    particle.x += particle.vx * delta + Math.sin(particle.phase + particle.age * 2) * 0.12;
    particle.y += particle.vy * delta;
    const fade = (1 - particle.age / particle.life) ** 1.3;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(particle.phase + particle.age * particle.speed));
    draw(particle, Math.min(1, fade * twinkle));
    return true;
  });
  context.globalCompositeOperation = 'source-over';
  canvas.dataset.particles = String(particles.length);
  schedule();
}

function schedule() {
  clearTimeout(idleTimer);
  if (!frame) frame = requestAnimationFrame(tick);
}

/** Start (once) the stardust loop. `reduced` returns whether motion should be reduced right now. */
export function startHuluDust(reduced) {
  reducedNow = reduced;
  if (startHuluDust.started) return schedule();
  startHuluDust.started = true;
  document.addEventListener('visibilitychange', () => {
    last = 0;
    schedule();
  });
  schedule();
}
