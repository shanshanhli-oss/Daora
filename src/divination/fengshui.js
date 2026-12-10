/**
 * 八宅 (Eight Mansions) from the home's 坐 (sitting) direction, plus the 2027 丁未 annual
 * 九宫飞星 chart. Reference: 《八宅明镜》 游年 table; annual star = Luoshu flight with the
 * year star in the centre (2026 丙午 一白 centre, so 2027 丁未 九紫 centre), year from 立春.
 */
export const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const DIRECTION_ZH = { N: '北', NE: '东北', E: '东', SE: '东南', S: '南', SW: '西南', W: '西', NW: '西北' };
export const DIRECTION_EN = { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SW: 'Southwest', W: 'West', NW: 'Northwest' };
const GUA = { N: '坎', NE: '艮', E: '震', SE: '巽', S: '离', SW: '坤', W: '兑', NW: '乾' };
const OPPOSITE = { N: 'S', NE: 'SW', E: 'W', SE: 'NW', S: 'N', SW: 'NE', W: 'E', NW: 'SE' };

// 游年: 伏位, 生气, 天医, 延年 are the four favoured directions for each 宅.
const FAVOURED = {
  N: { 伏位: 'N', 生气: 'SE', 天医: 'E', 延年: 'S' },
  S: { 伏位: 'S', 生气: 'E', 天医: 'SE', 延年: 'N' },
  E: { 伏位: 'E', 生气: 'S', 天医: 'N', 延年: 'SE' },
  SE: { 伏位: 'SE', 生气: 'N', 天医: 'S', 延年: 'E' },
  NW: { 伏位: 'NW', 生气: 'W', 天医: 'NE', 延年: 'SW' },
  SW: { 伏位: 'SW', 生气: 'NE', 天医: 'W', 延年: 'NW' },
  NE: { 伏位: 'NE', 生气: 'SW', 天医: 'NW', 延年: 'W' },
  W: { 伏位: 'W', 生气: 'NW', 天医: 'SW', 延年: 'NE' },
};
const EAST_GROUP = new Set(['N', 'S', 'E', 'SE']);

export function bazhai(sitting) {
  if (!DIRECTIONS.includes(sitting)) throw new Error('unknown direction');
  const favoured = FAVOURED[sitting];
  const good = Object.values(favoured);
  return {
    sitting,
    facing: OPPOSITE[sitting],
    gua: GUA[sitting],
    group: EAST_GROUP.has(sitting) ? 'east' : 'west',
    favoured,
    quiet: DIRECTIONS.filter((d) => !good.includes(d)),
  };
}

/** Annual centre star: 2027 → 9. Year counted from 立春 (about 4 February). */
export function annualCentre(year) {
  return (((2 - year) % 9) + 9) % 9 || 9;
}
const FLIGHT = ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE'];
export function flyingStars(year = 2027) {
  const centre = annualCentre(year);
  const chart = {};
  FLIGHT.forEach((palace, index) => { chart[palace] = ((centre - 1 + index) % 9) + 1; });
  return chart;
}
export const STAR_NAME = { 1: '一白', 2: '二黑', 3: '三碧', 4: '四绿', 5: '五黄', 6: '六白', 7: '七赤', 8: '八白', 9: '九紫' };
export const STAR_NOTE = {
  1: ['一白 · 宜读书写字，放一盆清水绿植。', 'One White · Good for study and writing; a small green plant suits it.'],
  2: ['二黑 · 宜安静整洁、多通风，少堆杂物。', 'Two Black · Keep it calm, tidy and well aired.'],
  3: ['三碧 · 宜轻声，少放尖锐之物，可点一盏暖灯。', 'Three Jade · Keep voices soft; a warm lamp suits it.'],
  4: ['四绿 · 宜书桌、书架，摆一枝文竹。', 'Four Green · A desk or bookshelf suits it, with a sprig of bamboo.'],
  5: ['五黄 · 今年宜静：少动土、少大装修，可放一件铜器或金属摆件。', 'Five Yellow · Keep this area quiet this year; avoid heavy renovation. A brass piece suits it.'],
  6: ['六白 · 宜整齐有序，适合放工作台。', 'Six White · Orderly and steady; a good place for a work table.'],
  7: ['七赤 · 宜收敛，保持干爽，少放红色饰物。', 'Seven Red · Keep it dry and restrained.'],
  8: ['八白 · 宜常用、常亮，适合客厅或常坐之处。', 'Eight White · Use it often and keep it bright.'],
  9: ['九紫 · 宜明亮温暖，适合摆花、挂字画。', 'Nine Purple · Bright and warm; flowers or calligraphy suit it.'],
};
export const FAVOURED_NOTE = {
  生气: ['生气 · 宜大门、客厅或书桌，常开窗让气流通。', 'Sheng Qi · Good for the entrance, living room or desk.'],
  天医: ['天医 · 宜卧室或休息之处，安静温和。', 'Tian Yi · Good for a bedroom or resting corner.'],
  延年: ['延年 · 宜家人相聚、餐桌或主卧。', 'Yan Nian · Good for the dining table or shared rooms.'],
  伏位: ['伏位 · 宜静坐、读书、供一盏小灯。', 'Fu Wei · Good for quiet sitting or reading.'],
};
