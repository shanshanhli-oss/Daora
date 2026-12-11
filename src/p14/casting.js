/**
 * Casting logic for the 台面 tools. Every function takes an injectable rng (0 ≤ r < 1) so tests are exact.
 * Line values follow the shared convention: 6 老阴 (moving), 7 少阳, 8 少阴, 9 老阳 (moving).
 */
import { castCoins } from '../divination/liuyao.js';

/** 六爻 by three coins: six tosses, built from 初爻 upwards. */
export function coinCast(rng = Math.random) {
  const tosses = Array.from({ length: 6 }, () => castCoins(rng));
  return { values: tosses.map((t) => t.value), tosses: tosses.map((t) => t.faces) };
}

/**
 * One 变 of the 大衍筮法: divide the stalks into two piles (天 / 地), hang one from the right pile (人),
 * count each pile off by fours; the remainders (1–4 each) plus the hung stalk are set aside.
 */
export function yarrowChange(stalks, rng = Math.random) {
  if (stalks < 8) throw new Error('Too few stalks');
  // Each pile keeps at least one stalk after the hung stalk is taken (traditional practice keeps both hands holding stalks).
  const left = 1 + Math.floor(rng() * (stalks - 2)); // 1 … stalks-2
  const right = stalks - left - 1; // after hanging one: 1 … stalks-2
  const rest = (n) => (n % 4 === 0 ? 4 : n % 4);
  const removed = 1 + rest(left) + rest(right);
  return { left, right: right + 1, removed, remaining: stalks - removed };
}

/** One line: 49 stalks (大衍之数五十，其用四十有九), three changes, remaining ÷ 4 = 6 / 7 / 8 / 9. */
export function yarrowLine(rng = Math.random) {
  let stalks = 49;
  const changes = [];
  for (let i = 0; i < 3; i += 1) {
    const change = yarrowChange(stalks, rng);
    changes.push(change);
    stalks = change.remaining;
  }
  return { value: stalks / 4, changes };
}

/** 蓍草 · 大衍筮法: eighteen changes, six lines. */
export function yarrowCast(rng = Math.random) {
  const lines = Array.from({ length: 6 }, () => yarrowLine(rng));
  return { values: lines.map((l) => l.value), lines: lines.map((l) => l.changes.map((c) => c.removed)) };
}

/**
 * 筊杯: two crescent blocks, each lands flat side (平面, 阳) or round side (凸面, 阴) up.
 * One of each = 圣杯; both flat = 笑杯; both round = 阴杯.
 */
export const JIAOBEI = {
  sheng: { name: '圣杯', en: 'Holy cast', line: '可以，往前走一步看看。', lineEn: 'Yes. Take one step and see.', note: '心里已有的方向，可以试着落地。', noteEn: 'The direction you already sense can be tried, gently.' },
  xiao: { name: '笑杯', en: 'Laughing cast', line: '再想想，问题也许还没问清。', lineEn: 'Think again. The question may not be clear yet.', note: '换个说法，或把问题缩小一点，明天再问也好。', noteEn: 'Try different words, or a smaller question. Tomorrow is fine too.' },
  yin: { name: '阴杯', en: 'Quiet cast', line: '先缓一缓，今天不急着定。', lineEn: 'Let it rest. No need to decide today.', note: '先照顾好手边的事，等心定一些再看。', noteEn: 'Look after what is close at hand, and look again when you feel settled.' },
};
export function jiaobeiCast(rng = Math.random) {
  const blocks = [rng() < 0.5 ? 'flat' : 'round', rng() < 0.5 ? 'flat' : 'round'];
  const flats = blocks.filter((b) => b === 'flat').length;
  const kind = flats === 1 ? 'sheng' : flats === 2 ? 'xiao' : 'yin';
  return { blocks, kind };
}

/** A 签 drawn from a set of n (1-based). */
export function drawStick(count, rng = Math.random) {
  if (!(count > 0)) throw new Error('Empty set');
  return 1 + Math.floor(rng() * count);
}
