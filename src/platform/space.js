import './space.css';
import peaks from './assets/bg-inkpeaks.jpg';
import { t, tr, html } from './format.js';

const drawIcon = `<svg aria-hidden="true" width="58" height="22" viewBox="0 0 58 22" fill="none" stroke="#D4AF6E" stroke-width="1.3"><rect x="3" y="2" width="4" height="18" rx="1.5"/><line x1="5" y1="5" x2="5" y2="9"/><circle cx="24" cy="11" r="8"/><rect x="21.5" y="8.5" width="5" height="5"/><g transform="translate(47 11)"><circle cx="0.00" cy="-4.30" r="3"/><circle cx="4.09" cy="-1.33" r="3"/><circle cx="2.52" cy="3.48" r="3"/><circle cx="-2.53" cy="3.48" r="3"/><circle cx="-4.09" cy="-1.33" r="3"/><circle r="1.3" fill="#D4AF6E"/></g></svg>`;

const rhythmIcon = `<svg aria-hidden="true" width="64" height="20" viewBox="0 0 64 20"><path d="M0.0,12 L10.7,10 L21.3,13 L32.0,8 L42.7,9 L53.3,6 L64.0,11" fill="none" stroke="#D4AF6E" stroke-width="1.4"/><circle cx="64" cy="11" r="2.4" fill="#D4AF6E"/></svg>`;

export const features = [
  ['chart', 'nav.chart', '看你的五行', 'Explore your five phases', '盘', '星野', 'the stars'],
  ['ask', 'nav.oneQuestion', '问一件心事', 'Bring one question', '问', '静湖', 'the quiet lake'],
  ['divination', 'nav.divination', '签 · 卦 · 梅花', 'Lots · Hexagrams · Plum Blossom', '卜', '竹林', 'the bamboo grove'],
  ['tongling', 'nav.tongling', '静心感应', 'Listen inward', '灵', '云峰', 'the cloud peak'],
  ['ritual', 'nav.ritual', '一炷香的清晨', 'Practice in the morning', '仪', '晨香', 'the morning practice'],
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
  const [id, key, zh, en, , place, placeEn] = feature;
  return `<p class="eyebrow">${tr('葫芦带你看看', 'Explore with Hulu')}</p><h2>${t(key)}</h2>
    <p class="space-place">${tr('通往', 'A path to')} · ${tr(place, placeEn)}</p>
    <p>${id === 'divination' ? tr('在竹林里，用抽签、六爻或梅花易数问一问眼前的事。', 'In the bamboo grove, reflect with a lot, Six Lines or Plum Blossom.') : tr(zh, en)}</p>
    ${id === 'divination' ? `<p class="space-benefits">${tr('你会得到', 'What you’ll find')}</p><ul><li>${tr('签文或卦象原文', 'The original lot or hexagram')}</li><li>${tr('白话解读，读得懂', 'A plain-language reading')}</li><li>${tr('一条今天就能做的小建议', 'A small suggestion for today')}</li></ul><p class="space-meta">${tr('约 2 分钟 · 免费', 'About 2 minutes · Free')}</p>` : `<p>${tr(...benefits[id])}</p>`}
    <a class="button primary" href="#/${id}">${tr('进入' + place, 'Enter ' + placeEn)} →</a>`;
}

const englishPhases = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };

export function space({ element, isExample, day, draw, bloom }) {
  const phase = element ? tr(element, englishPhases[element]) : '—';
  const phaseLabel = tr('你的五行', 'Your five phases') + ' · ' + phase;
  const example = isExample ? tr('示例数据', 'Example data') : '';
  const steady = tr('今日平顺，留意手边的小事。', 'A steady day. Notice the small things close at hand.');
  const more = `<button data-action="rhythm-detail" aria-controls="daily-detail" aria-expanded="false">${tr('看今日详细解读', 'Read today’s interpretation')}</button>`;
  const dayLabel = { low: tr('宜静', 'Quiet'), good: tr('气顺', 'Open'), normal: tr('平顺', 'Steady') }[day];
  return `<main id="main" class="space-stage" data-day="${day}" data-element="${element ?? ''}" style="--mountains:url('${peaks}')">
    <h1 class="space-title">${tr('留白 · 我的空间', 'Stillness · My Space')}</h1>
    ${bloom}
    <div class="space-features">${features.map(([id, key, zh, en, seal], index) =>
      `<button class="tiba" data-feature="${id}" aria-controls="space-sheet" aria-expanded="false"
       style="--feature:${index}"><span class="line" aria-hidden="true"></span>
      <span class="tiba-label"><span class="v">${t(key)}</span><span class="sub">${tr(zh, en)}</span></span><span class="yin" aria-hidden="true">${seal}</span></button>`,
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
    <div id="space-sheet" hidden>
      <button class="space-sheet-close" data-action="space-close" aria-label="${tr('关闭', 'Close')}">×</button>
      <section id="feature-intro" class="space-intro" data-sheet="intro" hidden></section>
    <div class="phase-ring" aria-hidden="true">${['木', '火', '土', '金', '水'].map((phase, index) => `<span${phase === element ? ' class="phase-current"' : ''} style="--phase:${index}">${phase}</span>`).join('')}</div>
    <section class="space-note phase-note" data-sheet="phase" hidden><h2>${phaseLabel}</h2>
      <p>${example}</p>
      <p>${tr('看看日主的五行，也可以把相应的颜色带进山景。', 'Explore the phase of your day master and bring its colour into the landscape.')}</p>
      <div class="actions"><a href="#/chart">${tr('看我的命盘', 'View my chart')} →</a>
      <button data-action="wuxing-tint">${tr('给山色着色', 'Tint the mountains')}</button>
      <button data-action="wuxing-close">${tr('收起', 'Close')}</button></div></section>
    <section class="space-note day-note" data-sheet="rhythm" data-day="${day}" hidden>
      <p class="eyebrow">${day === 'low' ? tr('葫芦 · 今日提醒', 'Hulu · Today’s reminder') : tr('葫芦 · 今日建议', 'Hulu · Today’s suggestion')}</p>
      <h2>${day === 'low' ? tr('今日宜静，给自己留一点空白。', 'A quieter pace today. Leave room to slow down.') : day === 'good' ? tr('今日气顺，宜开新篇。', 'Today is a good day to begin something small.') : steady}</h2>
      <p>${day === 'low' ? tr('留一点空白给自己。我们一起看看怎么调整。', 'Leave a little room for yourself. Here are a few ways to slow down.') : day === 'good' ? tr('心里搁着的那件小事，今天可以先迈出一小步。', 'Take a small step on something you’ve been setting aside.') : ''}</p>
      ${day === 'low'
        ? `<div class="rhythm-options">
           <a href="#/ritual"><span>${tr('今日化解小练习', 'Today’s small practice')} <small>${tr('建议先从这里开始', 'Suggested first step')}</small><br><em>${tr('三分钟静心呼吸，配一句今日心诀 · 免费', 'Three minutes of quiet breathing · Free')}</em></span><span aria-hidden="true">→</span></a>
           ${more}
           <a href="#/masters?shushu=%E5%91%A8%E6%98%93&topic=&from=space&ref=rhythm"><span>${tr('找师傅聊聊', 'Talk with a practitioner')}<br><em>${tr('与一位师傅一对一聊聊今天的安排 · 30 分钟 · £25–60（示例）', 'Talk through today’s plans · 30 minutes · £25–60 (example)')}</em></span><span aria-hidden="true">→</span></a>
           </div><footer class="day-footer"><a class="button primary" href="#/ritual">${tr('下一步：开始三分钟小练习', 'Next: start the three-minute practice')} →</a><button class="quiet" data-action="close-rhythm">${tr('稍后再说', 'Not now')}</button></footer>`
        : `${day === 'good' ? `<div class="actions"><a class="button primary" href="#/ask">${tr('去问一件事', 'Ask one question')} →</a>
           ${more}</div>` : ''}<button data-action="close-rhythm">${tr('知道了', 'Done')}</button>`}
      <p id="daily-detail" hidden>${day === 'low'
        ? tr('在五行解读里，今天的日干与日主相克。可以把日程留松一些，先完成手边的一件小事。', 'In this five-phase reading, today’s stem checks your day master. Leave some room in your schedule and start with one small task.')
        : tr('在五行解读里，今天的日干与命盘形成相生或扶助的关系。选一件想开始的小事，先做最容易的一步。', 'In this five-phase reading, today’s stem supports your chart. Pick something you would like to start and try the smallest step.')}</p></section>
    <article class="space-note" data-sheet="draw" hidden><h2>${tr('今日一抽', 'Daily card')}</h2><p>${html(draw)}</p>
      <a href="#/masters?shushu=%E5%91%A8%E6%98%93&from=space&ref=draw">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></article>
  </div>
  </main>`;
}
