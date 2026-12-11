/**
 * A light canvas incense-smoke system. Sources are fractional (x, y) points in the canvas.
 * Pauses when the page is hidden or the canvas leaves the DOM; under prefers-reduced-motion it
 * draws one still, soft plume instead of animating.
 */
export function createSmoke(canvas, { sources = [], density = 1, lifeScale = 1, additive = false, scale = 1, ink = false } = {}) {
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return { setSources() {}, setDensity() {}, stop() {}, get running() { return false; } };
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1) * scale;
  let parts = [];
  let raf = 0;
  let last = 0;
  let stopped = false;
  let state = { sources, density };
  const size = () => {
    const box = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width * dpr));
    const h = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w, h };
  };
  const spawn = (w, h, src) => ({
    x: src[0] * w, y: src[1] * h, vx: (Math.random() - 0.5) * 3 * dpr, vy: -(20 + Math.random() * 10) * dpr,
    r: (1.2 + Math.random()) * dpr, life: 0, max: (5 + Math.random() * 2.5) * lifeScale, phase: Math.random() * Math.PI * 2, seed: Math.random() * 6,
  });
  const draw = (w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over';
    for (const p of parts) {
      const k = p.life / p.max;
      const alpha = Math.min(1, k * 8) * Math.pow(1 - Math.min(1, k), 1.3) * (additive ? 0.15 : 0.13) * Math.min(1.25, 0.6 + state.density * 0.3);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      // ink: a soft grey thread that reads on a light ivory wall
      const [c0, c1] = ink ? ['92,86,80', '120,112,104'] : ['226,222,214', '210,206,200'];
      const a = ink ? Math.min(0.6, alpha * 3.6) : alpha;
      g.addColorStop(0, `rgba(${c0},${a})`);
      g.addColorStop(0.6, `rgba(${c1},${a * 0.35})`);
      g.addColorStop(1, `rgba(${c1},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const still = () => {
    const { w, h } = size();
    parts = [];
    for (const src of state.sources) for (let i = 0; i < 16; i++) {
      const p = spawn(w, h, src);
      p.life = 0.3 + i * 0.25; p.y -= i * 7 * dpr; p.x += Math.sin(i * 0.6) * (2 + i) * dpr; p.r += i * 0.8 * dpr;
      parts.push(p);
    }
    draw(w, h);
  };
  const frame = (now) => {
    if (stopped) return;
    if (!canvas.isConnected) { stopped = true; return; }
    raf = requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const { w, h } = size();
    const rate = 22 * state.density;
    for (const src of state.sources) { let n = rate * dt; while (n > 0) { if (Math.random() < n) parts.push(spawn(w, h, src)); n -= 1; } }
    if (parts.length > 420) parts.splice(0, parts.length - 420);
    parts = parts.filter((p) => {
      p.life += dt;
      p.phase += dt * 1.4;
      p.x += (p.vx + Math.sin(p.phase + p.seed + p.life * 0.9) * (3 + p.life * 5) * dpr) * dt;
      p.y += p.vy * dt;
      p.r += 3.2 * dpr * dt;
      return p.life < p.max;
    });
    draw(w, h);
  };
  const start = () => { if (reduced) still(); else if (!raf) raf = requestAnimationFrame(frame); };
  start();
  return {
    get running() { return !stopped && !reduced; },
    get reduced() { return Boolean(reduced); },
    setSources(next) { state = { ...state, sources: next }; if (reduced) still(); },
    setDensity(next) { state = { ...state, density: next }; if (reduced) still(); },
    stop() { stopped = true; cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };
}
