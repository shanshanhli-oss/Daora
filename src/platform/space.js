import './space.css';
import { fortuneSheet } from './fortune-sheet.js';
import peaks from './assets/bg-inkpeaks.jpg';
import { t, tr, html } from './format.js';

const drawIcon = `<svg aria-hidden="true" width="58" height="22" viewBox="0 0 58 22" fill="none" stroke="#D4AF6E" stroke-width="1.3"><rect x="3" y="2" width="4" height="18" rx="1.5"/><line x1="5" y1="5" x2="5" y2="9"/><circle cx="24" cy="11" r="8"/><rect x="21.5" y="8.5" width="5" height="5"/><g transform="translate(47 11)"><circle cx="0.00" cy="-4.30" r="3"/><circle cx="4.09" cy="-1.33" r="3"/><circle cx="2.52" cy="3.48" r="3"/><circle cx="-2.53" cy="3.48" r="3"/><circle cx="-4.09" cy="-1.33" r="3"/><circle r="1.3" fill="#D4AF6E"/></g></svg>`;

const rhythmIcon = `<svg aria-hidden="true" width="64" height="20" viewBox="0 0 64 20"><path d="M0.0,12 L10.7,10 L21.3,13 L32.0,8 L42.7,9 L53.3,6 L64.0,11" fill="none" stroke="#D4AF6E" stroke-width="1.4"/><circle cx="64" cy="11" r="2.4" fill="#D4AF6E"/></svg>`;

export const features = [
  ['chart', 'nav.chart', '看你的五行', 'Explore your five phases', '盘', '星野', 'stars'],
  ['ask', 'nav.oneQuestion', '问一件心事', 'Bring a question', '问', '静湖', 'lake'],
  ['fengshui', 'nav.divination', '八宅 · 飞星', 'Eight Mansions · Stars', '宅', '竹林', 'bamboo'],
  ['tongling', 'nav.tongling', '静心感应', 'Listen inward', '灵', '云峰', 'peak'],
  ['ritual', 'nav.ritual', '一炷香的清晨', 'A quiet morning', '仪', '晨香', 'incense'],
];

const benefits = {
  chart: ['把日主、五行和四柱放在一起看。', 'See your day master, five phases and Four Pillars together.'],
  ask: ['用一卦梳理问题，带走一个可以尝试的小步骤。', 'Reflect with a hexagram and take away one small step to try.'],
  tongling: ['找个安静的片刻，听听自己的感受。', 'Take a quiet moment to notice what you feel.'],
  ritual: ['用三分钟呼吸和一句心诀，给今天留一点空白。', 'Make a little room for today with three minutes of breathing and a short reflection.'],
};

export function featureIntro(path) {
  const feature = features.find(([id]) => id === path);
  if (!feature) return '';
  const [id, key, zh, en, , place, placeKey] = feature;
  const placeName = t(`entry.${placeKey}.name`);
  return `<p class="eyebrow">${tr('葫芦带你看看', 'Explore with Hulu')}</p><h2>${t(key)}</h2>
    <p class="space-place">${tr('通往', 'A path to')} · ${placeName}</p>
    <p>${id === 'fengshui' ? tr('选出房子的坐向，看看八宅与 2027 流年飞星的布局建议。', 'Choose your home’s sitting direction for Eight Mansions and 2027 flying-star suggestions.') : tr(zh, en)}</p>
    ${id === 'fengshui' ? `<p class="space-benefits">${tr('你会得到', 'What you’ll find')}</p><ul><li>${tr('东四宅或西四宅', 'East or West group house')}</li><li>${tr('四个宜用的方位', 'Four favoured directions')}</li><li>${tr('2027 九宫飞星与摆设小建议', '2027 flying stars with small layout ideas')}</li></ul><p class="space-meta">${tr('约 2 分钟 · 免费', 'About 2 minutes · Free')}</p>` : `<p>${tr(...benefits[id])}</p>`}
    <a class="button primary" href="#/${id}">${tr('进入' + place, 'Enter ' + placeName)} →</a>`;
}

const englishPhases = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };

export function space({ rhythm, isExample, day, draw, today = null }) {
  const { element } = rhythm;
  const phase = element ? tr(element, englishPhases[element]) : '—';
  const phaseLabel = tr('你的五行', 'Your five phases') + ' · ' + phase;
  const example = isExample ? tr('示例数据', 'Example data') : '';
  const steady = tr('今日平顺，留意手边的小事。', 'A steady day. Notice the small things close at hand.');
  const dayLabel = { low: tr('宜静', 'Quiet'), good: tr('气顺', 'Open'), normal: tr('平顺', 'Steady') }[day];
  return `<main id="main" class="space-stage" data-day="${day}" data-element="${element ?? ''}" style="--mountains:url('${peaks}')">
    <h1 class="space-title">${tr('留白 · 我的空间', 'Stillness · My Space')}</h1>
    <div class="fortune-motion" aria-hidden="true"></div>
    <div class="space-features">${features.map(([id, key, zh, en, seal], index) =>
      `<button class="tiba" data-feature="${id}" aria-controls="space-sheet" aria-expanded="false"
       style="--feature:${index}"><span class="line" aria-hidden="true"></span>
      <span class="tiba-label"><span class="v">${t(key).replace(/(，| · )/, '<br>')}</span><span class="sub">${tr(zh, en)}</span></span><span class="yin" aria-hidden="true">${seal}</span></button>`,
    ).join('')}</div>
    <div class="space-chips">
      ${day === 'normal' ? `<p class="space-quiet-line">${steady}</p>` : ''}
      <button class="space-draw" data-action="draw" aria-controls="space-sheet" aria-expanded="false">${drawIcon}<span>${tr('今日一抽', 'Daily card')}</span><small>${tr('签 / 钱 / 梅，一日一次', 'Lots / coins / plum blossom')}</small></button>
      <button class="space-rhythm" data-action="rhythm" aria-controls="space-sheet" aria-expanded="false">
        <span>${tr('今日运势', 'Today’s rhythm')} <b>${dayLabel}</b></span>
        ${day === 'low' ? '<span class="day-reminder" aria-hidden="true">！</span>' : ''}${day === 'good' ? '<span class="willow-mini" aria-hidden="true">✧</span>' : rhythmIcon}<small>${tr('点开', 'Open')}</small></button>
      <button class="space-element" data-action="element-room" aria-controls="space-sheet" aria-expanded="false"><span class="wood-seal" aria-hidden="true">${element ?? '○'}</span>
        <span>${tr('你的五行', 'Your five phases')} <b>${phase}</b></span><small>${example}</small></button>
    </div>
    <div id="space-sheet" tabindex="-1" hidden>
      <button class="space-sheet-close" data-action="space-close" aria-label="${tr('关闭', 'Close')}">×</button>
      <section id="feature-intro" class="space-intro" data-sheet="intro" hidden></section>
    <div class="phase-ring" aria-hidden="true">${['木', '火', '土', '金', '水'].map((phase, index) => `<span${phase === element ? ' class="phase-current"' : ''} style="--phase:${index}">${phase}</span>`).join('')}</div>
    <section class="space-note phase-note" data-sheet="phase" hidden><h2>${phaseLabel}</h2>
      <p>${example}</p>
      <p>${tr('看看日主的五行，也可以把相应的颜色带进山景。', 'Explore the phase of your day master and bring its colour into the landscape.')}</p>
      <div class="actions"><a href="#/chart">${tr('看我的命盘', 'View my chart')} →</a>
      <button data-action="wuxing-tint">${tr('给山色着色', 'Tint the mountains')}</button>
      <button data-action="wuxing-close">${tr('收起', 'Close')}</button></div></section>
    ${fortuneSheet(day, rhythm, isExample, today)}
    <article class="space-note" data-sheet="draw" hidden><h2>${tr('今日一抽', 'Daily card')}</h2><p>${html(draw)}</p>
      <a href="#/masters?shushu=%E5%91%A8%E6%98%93&from=space&ref=draw">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></article>
    <div class="sheet-fade" aria-hidden="true"></div>
  </div>
  </main>`;
}
