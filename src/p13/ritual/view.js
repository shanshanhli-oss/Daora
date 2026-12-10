import { tr } from '../../platform/format.js';
import { FIVE_TONES } from '../wuxing-audio.js';
import { FIGURES, INCENSE_MINUTES, JINGXIN_LINES, MEDITATION_MINUTES, progressIndex } from './state.js';
import hallWebp from '../assets/sanqing-hall.webp';
import hallJpg from '../assets/sanqing-hall.jpg';
import './ritual.css';

export const SECTIONS = ['incense', 'meditate', 'sanqing'];
const pressed = (on) => `aria-pressed="${on}"`;
const hand = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 54c-6-6-10-14-10-20 0-3 3-4 5-2l5 6V14c0-3 4-3 4 0v16-20c0-3 4-3 4 0v20-18c0-3 4-3 4 0v18-14c0-3 4-3 4 0v24c2-4 4-7 6-8 3-1 4 1 3 3-2 5-5 12-9 17-3 4-8 6-13 6s-9-1-13-4z"/></svg>`;
const flameRig = `<i class="rt-match" aria-hidden="true"><b class="rt-flame"></b></i><i class="rt-hand" aria-hidden="true">${hand}</i>`;
const stick = `<div class="rt-stick"><i class="rt-tip"><b class="rt-fire"></b></i></div>`;
const censer = `<svg class="rt-censer" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 14h104c-2 22-18 36-52 36S10 36 8 14z"/><path d="M30 50l-8 16M90 50l8 16M60 50v16"/><ellipse cx="60" cy="14" rx="52" ry="6"/></svg>`;

const toneButtons = (selected, action, includeNone = false) =>
  `${includeNone ? `<button data-ritual="${action}" data-element="" ${pressed(!selected)}>${tr('不配乐', 'No music')}</button>` : ''}${Object.entries(FIVE_TONES)
    .map(([key, value]) => `<button data-ritual="${action}" data-element="${key}" ${pressed(selected === key)}>${tr(`${value.tone}·${key}`, `${value.en} · ${({ 土: 'Earth', 金: 'Metal', 木: 'Wood', 火: 'Fire', 水: 'Water' })[key]}`)}</button>`)
    .join('')}`;

export function sectionNav(active, muted) {
  const names = { incense: tr('焚香', 'Incense'), meditate: tr('静心冥想', 'Meditation'), sanqing: tr('敬三清', 'Honour the Three Pure Ones') };
  return `<nav class="rt-nav" aria-label="${tr('仪式分段', 'Ritual sections')}">${SECTIONS.map((id) => `<a href="#/ritual?view=tool&amp;sec=${id}" ${id === active ? 'aria-current="page"' : ''}>${names[id]}</a>`).join('')}
  <button class="rt-mute" data-ritual="mute" ${pressed(muted)}>${muted ? tr('已静音', 'Muted') : tr('声音', 'Sound')}</button></nav>`;
}

export function incenseSection({ minutes, element, left }) {
  return `<section class="rt-sec rt-incense" id="fenxiang" aria-labelledby="fx-title">
  <p class="eyebrow">${tr('焚香', 'Light incense')}</p><h2 id="fx-title">${tr('一炷清香', 'One stick of incense')}</h2>
  <div class="rt-stage" data-light="idle"><canvas class="rt-smoke" aria-hidden="true"></canvas>${stick}${censer}${flameRig}</div>
  <p class="rt-caption">${tr('上香不以口吹，以手扇灭', 'Incense is never blown out. Wave the flame out with your hand.')}</p>
  <p id="timer" class="rt-time" role="timer" aria-live="off">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</p>
  <div class="ritual-choice" role="group" aria-label="${tr('时长', 'Length')}">${INCENSE_MINUTES.map((m) => `<button data-ritual="minutes" data-minutes="${m}" ${pressed(m === minutes)}>${m === 30 ? tr('一炷香 · 30分钟', 'One stick · 30 min') : tr(`${m}分钟`, `${m} min`)}</button>`).join('')}</div>
  <p class="rt-label">${tr('五音 · 随香而起', 'Five tones · begin with the incense')}</p>
  <div class="ritual-choice" role="group" aria-label="${tr('五音', 'Five tones')}">${toneButtons(element, 'tone')}</div>
  <div class="actions rt-actions"><button class="primary" data-ritual="light">${tr('上香', 'Light the incense')}</button>
  <button data-ritual="music-mute" ${pressed(false)}>${tr('音乐静音', 'Mute music')}</button></div></section>`;
}

export function meditateSection({ minutes, music, chant }) {
  return `<section class="rt-sec rt-meditate" id="jingxin" aria-labelledby="jx-title">
  <p class="eyebrow">${tr('静心冥想', 'Meditation')}</p><h2 id="jx-title">${tr('致虚极，守静笃', 'Make room for quiet and stay with it')}</h2>
  <div class="rt-setup"><p class="rt-label">${tr('先选时长', 'Choose a length')}</p>
  <div class="ritual-choice" role="group">${MEDITATION_MINUTES.map((m) => `<button data-ritual="med-minutes" data-minutes="${m}" ${pressed(m === minutes)}>${tr(`${m}分钟`, `${m} min`)}</button>`).join('')}</div>
  <p class="rt-label">${tr('再选配乐', 'Then choose music')}</p><div class="ritual-choice" role="group">${toneButtons(music, 'med-music', true)}</div>
  <button class="rt-toggle" data-ritual="chant" ${pressed(chant)}>${tr('随呼吸默念《净心神咒》', 'Read the Heart-Clearing Chant with the breath')}</button></div>
  <div class="rt-medi"><div class="rt-stage rt-stage-small" data-light="burning"><canvas class="rt-smoke" aria-hidden="true"></canvas>${stick}${censer}</div>
  <div class="rt-breath"><i class="rt-orb" data-phase="idle" aria-hidden="true"></i><p class="rt-cue" aria-live="polite">${tr('准备好后，轻点开始。引磬一声，静心开始。', 'When you are ready, tap Begin. One bell opens the practice.')}</p>
  <p class="rt-chant" lang="zh-Hans" ${chant ? '' : 'hidden'}>${JINGXIN_LINES[0]}</p><p class="rt-medi-time" role="timer">${minutes}:00</p></div></div>
  <div class="actions rt-actions"><button class="primary" data-ritual="med-start">${tr('开始静心', 'Begin')}</button><button data-ritual="med-stop">${tr('结束', 'End')}</button></div>
  <div class="rt-tools">
    <article class="rt-tool"><h3>${tr('木鱼', 'Wooden fish')}</h3><button class="rt-pad" data-ritual="muyu" aria-label="${tr('敲木鱼', 'Tap the wooden fish')}"><span>${tr('笃', 'Tok')}</span></button><p class="muted">${tr('随心轻敲，一声一念。', 'Tap gently, one sound for one breath.')}</p></article>
    <article class="rt-tool"><h3>${tr('叩齿三十六通', 'Thirty-six teeth taps')}</h3><p class="muted">${tr('闭口，上下齿轻轻相叩，心随声静。', 'Close the mouth and tap the teeth together lightly.')}</p><button class="rt-count" data-ritual="kouchi" data-count="0" data-target="36"><b>0</b> / 36</button></article>
    <article class="rt-tool"><h3>${tr('鸣天鼓', 'Beating the heavenly drum')}</h3><p class="muted">${tr('两掌掩耳，食指压中指，轻弹脑后二十四下。', 'Cover the ears with the palms; flick the back of the head gently, twenty-four times.')}</p><button class="rt-count" data-ritual="tiangu" data-count="0" data-target="24"><b>0</b> / 24</button></article>
  </div></section>`;
}

const stepLabels = () => [tr('净手', 'Wash'), tr('上香', 'Incense'), tr('作揖', 'Bow'), tr('心愿', 'Wish'), tr('祈福', 'Blessing')];
export function progress(step) {
  const at = progressIndex(step);
  return `<ol class="rt-progress">${stepLabels().map((label, index) => `<li ${index === at ? 'aria-current="step"' : ''} class="${index < at ? 'done' : ''}">${label}</li>`).join('')}</ol>`;
}

export function sanqingPanel(state, greeting = false) {
  const n = state.sticks.length;
  const order = [tr('中', 'centre'), tr('左', 'left'), tr('右', 'right')];
  switch (state.step) {
    case 'jingshou':
      return `<p class="rt-step">${tr('第一步 · 净手', 'Step 1 · Wash your hands')}</p><p>${tr('轻点殿前水盆，洗去尘劳，心也清一清。', 'Tap the water basin to rinse your hands and settle your mind.')}</p><button class="primary" data-ritual="wash">${tr('净手', 'Wash hands')}</button>`;
    case 'shangxiang':
      return `<p class="rt-step">${tr('第二步 · 上香三支', 'Step 2 · Offer three sticks')}</p><p>${tr('先中、后左、再右。点燃后以手扇灭明火。', 'Centre first, then left, then right. Wave each flame out by hand.')}</p><p class="rt-caption">${tr('上香不以口吹，以手扇灭', 'Incense is never blown out. Wave the flame out with your hand.')}</p><button class="primary" data-ritual="stick">${tr(`点燃第${'一二三'[n]}支 · 插于${order[n]}`, `Light stick ${n + 1} · ${order[n]}`)}</button>`;
    case 'zuoyi':
      return `<p class="rt-step">${tr('第三步 · 作揖三拜', 'Step 3 · Three bows')}</p><p>${tr('抱拳礼：左手抱右手，举至眉间，躬身一拜。', 'Hold the right fist in the left hand, raise to the brow and bow.')}</p><p class="rt-bows" aria-live="polite">${'○'.repeat(3 - state.bows)}${'●'.repeat(state.bows)}</p><button class="primary" data-ritual="bow">${tr(['一拜', '再拜', '三拜'][state.bows] || '三拜', ['First bow', 'Second bow', 'Third bow'][state.bows] || 'Third bow')}</button>`;
    case 'wish':
      return `<p class="rt-step">${tr('第四步 · 写下心愿', 'Step 4 · Write a wish')}</p><label class="rt-wish">${tr('心愿只保存在这台设备上，不会上传。', 'Your wish stays on this device only and is never sent.')}<textarea id="sq-wish" maxlength="120" rows="3" placeholder="${tr('示例 · 愿家人安康', 'Example · May my family be well')}"></textarea></label><button class="primary" data-ritual="wish">${tr('焚化心愿', 'Offer the wish')}</button>`;
    case 'stardust':
      return `<p class="rt-step">${tr('心愿化作金尘，缓缓升起……', 'The wish becomes gold dust and rises…')}</p>`;
    default:
      return `<p class="rt-blessing">${greeting ? tr('心想事成', 'May your heart’s wishes come to pass') : tr('愿你所愿，皆得安然', 'May all you hope for find its peace')}</p>
      <div class="actions"><button data-ritual="greet" ${pressed(greeting)}>${greeting ? tr('换回「愿你所愿」', 'Show the first blessing') : tr('显示传统贺语「心想事成」', 'Show the traditional greeting')}</button>
      <a class="button quiet" href="#/ritual?done=1">${tr('完成今日仪式', 'Finish today’s ritual')}</a><button class="quiet" data-ritual="sq-restart">${tr('重新开始', 'Begin again')}</button></div>`;
  }
}

const CANDLES = [[8.9, 62.1], [18, 62.7], [81.1, 63.7], [89.1, 62.1]];
export const HALOS = { left: [26.7, 36], centre: [50.5, 32], right: [74.9, 36] };
export const STICK_X = { centre: 50.5, left: 47.6, right: 53.4 };
export function sanqingSection(state, greeting = false) {
  const alt = tr('三清殿：元始天尊居中，灵宝天尊居左，道德天尊居右，烛光与香炉在前', 'The hall of the Three Pure Ones: the Primordial Heavenly Worthy at centre, the Numinous Treasure Heavenly Worthy at left and the Way and Virtue Heavenly Worthy at right');
  return `<section class="rt-sec rt-sanqing" id="sanqing" aria-labelledby="sq-title">
  <p class="eyebrow">${tr('敬三清', 'Honour the Three Pure Ones')}</p><h2 id="sq-title">${tr('敬三清 · 三清道祖', 'The Three Pure Ones')}</h2>${progress(state.step)}
  <div class="sq-wrap"><div class="sq-scene" data-step="${state.step}" data-light="idle">
    <picture><source type="image/webp" srcset="${hallWebp}"><img src="${hallJpg}" width="768" height="1024" alt="${alt}" decoding="async"></picture>
    <i class="sq-dim" aria-hidden="true"></i><i class="sq-mist" aria-hidden="true"></i><i class="sq-mist sq-mist-b" aria-hidden="true"></i>
    ${Object.entries(HALOS).map(([pos, [x, y]]) => `<i class="sq-halo" data-pos="${pos}" style="left:${x}%;top:${y}%" aria-hidden="true"></i>`).join('')}
    ${CANDLES.map(([x, y], i) => `<i class="sq-candle" style="left:${x}%;top:${y}%;--d:${i * 0.37}s" aria-hidden="true"></i>`).join('')}
    <button class="sq-basin" data-ritual="wash" aria-label="${tr('净手 · 水盆', 'Water basin · wash hands')}"><i></i></button>
    ${Object.entries(STICK_X).map(([pos, x]) => `<i class="sq-stick${state.sticks.includes(pos) ? ' lit' : ''}" data-pos="${pos}" style="left:${x}%" aria-hidden="true"><b></b></i>`).join('')}
    <canvas class="sq-smoke" aria-hidden="true"></canvas><div class="sq-rig" aria-hidden="true">${flameRig}</div><div class="sq-dust" aria-hidden="true"></div>
  </div>
  <p class="sq-names"><span>${tr(FIGURES.left, 'Numinous Treasure')}</span><span>${tr(FIGURES.centre, 'Primordial')}</span><span>${tr(FIGURES.right, 'Way and Virtue')}</span></p>
  <div class="sq-panel" aria-live="polite">${sanqingPanel(state, greeting)}</div></div></section>`;
}
