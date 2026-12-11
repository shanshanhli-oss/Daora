/** Pure 台面 geometry (no image imports), so Node unit tests can check it. */
export const HOTSPOTS = [
    { id: 'qiantong', tool: 'qian', label: ['签筒', 'Lot tube'], x: 1.74, y: 52.9, w: 15.97, h: 14.89 },
    { id: 'guijia', tool: 'liuyao', label: ['龟甲', 'Shell'], x: 20.75, y: 61.79, w: 16.94, h: 5.52 },
    { id: 'tongqian', tool: 'liuyao', label: ['铜钱', 'Coins'], x: 40.8, y: 62.75, w: 16.25, h: 4.56 },
    { id: 'shicao', tool: 'shicao', label: ['蓍草', 'Yarrow'], x: 60.16, y: 63.39, w: 16.94, h: 3.91 },
    { id: 'jiaobei', tool: 'jiaobei', label: ['筊杯', 'Moon blocks'], x: 80.21, y: 61.85, w: 17.93, h: 5.29 },
  ];
export const SIZE = [390, 844];

/**
 * Tap areas in % of the scene: each box grown to at least `min` px (at the given display size) around its centre,
 * then any horizontal overlap with the neighbour split at the midpoint of the gap, and clamped to the image.
 */
export function hitAreas(hotspots = HOTSPOTS, [w, h] = SIZE, min = 44) {
  const minW = (min / w) * 100; const minH = (min / h) * 100;
  const grown = hotspots.map((s) => {
    const cx = s.x + s.w / 2; const cy = s.y + s.h / 2;
    const gw = Math.max(s.w, minW); const gh = Math.max(s.h, minH);
    return { ...s, left: cx - gw / 2, right: cx + gw / 2, top: cy - gh / 2, bottom: cy + gh / 2 };
  }).sort((a, b) => a.x - b.x);
  for (let i = 0; i < grown.length - 1; i += 1) {
    const a = grown[i]; const b = grown[i + 1];
    if (a.right > b.left) { const mid = (a.x + a.w + b.x) / 2; a.right = mid; b.left = mid; }
  }
  return grown.map((g) => {
    const left = Math.max(0, g.left); const right = Math.min(100, g.right);
    const top = Math.max(0, g.top); const bottom = Math.min(100, g.bottom);
    return { id: g.id, tool: g.tool, label: g.label, left, top, width: right - left, height: bottom - top };
  });
}

/** Local daytime (06:00–17:59) shows dawn; otherwise night. `?scene=dawn|night` forces one for reviews. */
export function sceneTime(now = new Date(), force = '') {
  if (force === 'dawn' || force === 'night') return force;
  const h = now.getHours();
  return h >= 6 && h < 18 ? 'dawn' : 'night';
}

/**
 * The inline band in 我的空间: the art cropped to the tabletop and the five items, with a little cloud above.
 * top/bottom are % of the full image height (the five items span 52.9–67.8 %, labels sit just below them).
 */
export const BAND = { top: 42, bottom: 75 };

/** Where the full image sits inside the band (in % of the band), and the tap areas recomputed for the crop. */
export function bandLayout(crop = BAND, hotspots = HOTSPOTS, [w, h] = SIZE, min = 44) {
  const span = crop.bottom - crop.top;
  const bandH = (h * span) / 100;
  const image = { top: (-crop.top / span) * 100, height: (100 / span) * 100 };
  const inBand = hotspots.map((s) => ({ ...s, y: ((s.y - crop.top) / span) * 100, h: (s.h / span) * 100 }));
  return { aspect: `${w} / ${bandH.toFixed(1)}`, image, areas: hitAreas(inBand, [w, bandH], min) };
}
