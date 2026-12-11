/** Pure 台面 geometry (no image imports), so Node unit tests can check it. */
/** v5 phone still (390×844) hitboxes, % of the image — Design's taimian-v5-{dawn,night}-hitboxes.json (same for both). */
export const HOTSPOTS = [
    { id: 'qiantong', tool: 'qian', label: ['签筒', 'Lot tube'], x: 8.97, y: 55.45, w: 12.56, h: 12.2 },
    { id: 'guijia', tool: 'liuyao', label: ['龟甲', 'Shell'], x: 25.13, y: 62.8, w: 13.85, h: 4.38 },
    { id: 'tongqian', tool: 'liuyao', label: ['铜钱', 'Coins'], x: 42.56, y: 63.63, w: 13.08, h: 3.55 },
    { id: 'shicao', tool: 'shicao', label: ['蓍草', 'Yarrow'], x: 59.23, y: 64.1, w: 13.85, h: 3.08 },
    { id: 'jiaobei', tool: 'jiaobei', label: ['筊杯', 'Moon blocks'], x: 76.67, y: 62.8, w: 14.62, h: 4.27 },
  ];
const BY_ID = Object.fromEntries(HOTSPOTS.map((s) => [s.id, s]));
/** Design's hitbox JSON ({id,label,x,y,w,h}) → hotspots with the tool and both-language labels. */
export function withTools(list) {
  return list.map(({ id, x, y, w, h }) => ({ id, tool: BY_ID[id].tool, label: BY_ID[id].label, x, y, w, h }));
}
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

/** Tap areas for a band image of `size` px shown at `displayWidth` px: each ≥ `min` px (padded around the item), overlaps split at midpoints.
 * 340 px is the narrowest band in the phone sheet, so every area is ≥ 44 px wherever it is shown. */
export function bandAreas(hotspots, [w, h], displayWidth = 340, min = 44) {
  const scale = displayWidth / w;
  return hitAreas(hotspots, [w * scale, h * scale], min);
}

/** Trim `side` % of plain sky/table off each side of a band image so the band can be taller; hitboxes re-expressed in % of what shows.
 * The v5 items span 13.9–86.2 % of the width, so an 8 % trim still leaves ≈ 6 % clear margin beside the 签筒 and the 筊杯. */
export function trimSides(hotspots, side = 0) {
  const keep = 100 - 2 * side;
  return hotspots.map((s) => ({ ...s, x: ((s.x - side) / keep) * 100, w: (s.w / keep) * 100 }));
}
