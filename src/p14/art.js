/**
 * The 今日运势 band art: Design's v5 band crops (1170×700 masters, web copies at 780×467 so first load stays small),
 * with hitboxes in % of the band image. To swap art, point BAND_ART at another set.
 */
import dawnBand from './assets/taimian-v5-dawn-band.jpg';
import nightBand from './assets/taimian-v5-night-band.jpg';
import dawnBandLg from './assets/taimian-v5-dawn-band-1170.jpg';
import nightBandLg from './assets/taimian-v5-night-band-1170.jpg';
import dawnBoxes from './assets/taimian-v5-dawn-band-hitboxes.json';
import nightBoxes from './assets/taimian-v5-night-band-hitboxes.json';
import { withTools } from './hitboxes.js';

export const V5 = {
  version: 'v5',
  images: { dawn: dawnBand, night: nightBand },
  imagesLg: { dawn: dawnBandLg, night: nightBandLg }, // 1170w copy: only fetched by wide or high-density screens (srcset)
  size: [1170, 700],
  side: 8, // % trimmed from each side (empty sky/table only) so the band stands taller; items keep a clear margin
  hotspots: { dawn: withTools(dawnBoxes), night: withTools(nightBoxes) },
};

export const BAND_ART = V5;
