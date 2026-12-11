/**
 * The 台面 scene: art and tap areas in one place, so the next art version is a swap of this file only.
 * v4 (Design, 11 Dec 2026): 390×844 display images, 720×1280 sources for high-DPI screens.
 * Hit boxes are % of the image (taimian-v4-dawn-hitboxes.json; night uses the same numbers).
 */
import { HOTSPOTS, SIZE, hitAreas, sceneTime } from './hitboxes.js';
import dawn from './assets/taimian-v4-dawn.jpg';
import night from './assets/taimian-v4-night.jpg';
import dawn2x from './assets/taimian-v4-dawn-720.jpg';
import night2x from './assets/taimian-v4-night-720.jpg';

export const TAIMIAN = {
  version: 'v4',
  size: SIZE,
  images: { dawn, night },
  images2x: { dawn: dawn2x, night: night2x },
  // Left to right. tool = which casting tool it opens (龟甲 and 铜钱 both open 六爻).
  hotspots: HOTSPOTS,
};

export { hitAreas, sceneTime };
