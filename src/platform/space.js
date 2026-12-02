import './space.css';
import peaks from './assets/bg-inkpeaks.jpg';
import { t, tr, html } from './format.js';

const drawIcon = `<svg aria-hidden="true" width="58" height="22" viewBox="0 0 58 22" fill="none" stroke="#D4AF6E" stroke-width="1.3"><rect x="3" y="2" width="4" height="18" rx="1.5"/><line x1="5" y1="5" x2="5" y2="9"/><circle cx="24" cy="11" r="8"/><rect x="21.5" y="8.5" width="5" height="5"/><g transform="translate(47 11)"><circle cx="0.00" cy="-4.30" r="3"/><circle cx="4.09" cy="-1.33" r="3"/><circle cx="2.52" cy="3.48" r="3"/><circle cx="-2.53" cy="3.48" r="3"/><circle cx="-4.09" cy="-1.33" r="3"/><circle r="1.3" fill="#D4AF6E"/></g></svg>`;

const rhythmIcon = `<svg aria-hidden="true" width="64" height="20" viewBox="0 0 64 20"><path d="M0.0,12 L10.7,10 L21.3,13 L32.0,8 L42.7,9 L53.3,6 L64.0,11" fill="none" stroke="#D4AF6E" stroke-width="1.4"/><circle cx="64" cy="11" r="2.4" fill="#D4AF6E"/></svg>`;

const features = [
  ['chart', 'nav.chart', '看你的五行', 'Explore your five phases', '盘', '星野', 'the stars'],
  ['ask', 'nav.oneQuestion', '问一件心事', 'Bring one question', '问', '静湖', 'the quiet lake'],
  ['divination', 'nav.divination', '签 · 卦 · 梅花', 'Lots · Hexagrams · Plum Blossom', '卜', '竹林', 'the bamboo grove'],
  ['tongling', 'nav.tongling', '静心感应', 'Listen inward', '灵', '云峰', 'the cloud peak'],
  ['ritual', 'nav.ritual', '一炷香的清晨', 'Practice in the morning', '仪', '晨香', 'the morning practice'],
];

export function featureIntro(path) {
  const feature = features.find(([id]) => id === path);
  if (!feature) return '';
  const [id, key, zh, en, , place, placeEn] = feature;
  return `<p class="eyebrow">${tr('葫芦带你看看', 'Explore with Hulu')}</p><h2>${t(key)}</h2>
    <p class="space-place">${tr('通往', 'A path to')} · ${tr(place, placeEn)}</p>
    <p>${id === 'divination' ? tr('在竹林里，用抽签、六爻或梅花易数问一问眼前的事。', 'In the bamboo grove, reflect with a lot, Six Lines or Plum Blossom.') : tr(zh, en)}</p>
    ${id === 'divination' ? `<p class="space-benefits">${tr('你会得到', 'What you’ll find')}</p><ul><li>${tr('签文或卦象原文', 'The original lot or hexagram')}</li><li>${tr('白话解读，读得懂', 'A plain-language reading')}</li><li>${tr('一条今天就能做的小建议', 'A small suggestion for today')}</li></ul><p class="space-meta">${tr('约 2 分钟 · 免费', 'About 2 minutes · Free')}</p>` : ''}
    <a class="button primary" href="#/${id}">${tr('进入' + place, 'Enter ' + placeEn)} →</a>`;
}

export function space({ query, phases, suggested, day, panel, draw, tour }) {
  const wuxing = phases ?? query.get('wuxing');
  const intro = query.get('intro') ?? (panel || tour ? '' : suggested);
  return `<main id="main" class="space-stage" data-day="${day}" data-wuxing="${html(wuxing)}" data-tour="${tour || ''}" style="--mountains:url('${peaks}')">
    <h1 class="space-title">${tr('留白 · 我的空间', 'Stillness · My Space')}</h1>
    <div class="space-features">${features.map(([id, key, zh, en, seal], index) =>
      `<button class="tiba${intro === id ? ' on' : ''}" data-feature="${id}" aria-controls="feature-intro"
       aria-expanded="${intro === id}" style="--feature:${index}"><span class="line" aria-hidden="true"></span>
      <span class="tiba-label"><span class="v">${t(key)}</span><span class="sub">${tr(zh, en)}</span></span><span class="yin" aria-hidden="true">${seal}</span></button>`,
    ).join('')}</div>
    <aside id="feature-intro" class="space-intro" ${featureIntro(intro) ? '' : 'hidden'}>${featureIntro(intro)}</aside>
    <div class="space-chips${panel && day === 'low' ? ' low-chips' : ''}">
      <button class="space-draw" data-action="draw">${drawIcon}<span>${tr('今日一抽', 'Daily card')}</span><small>${tr('签 / 钱 / 梅，一日一次', 'Lots / coins / plum blossom')}</small></button>
      <button class="space-rhythm" data-action="rhythm">
        <span>${tr('今日运势', 'Today’s rhythm')} <b>${day === 'low' ? tr('宜静', 'Quiet') : tr('平顺', 'Steady')}</b></span>
        ${day === 'low' ? '<span class="day-reminder" aria-hidden="true">！</span>' : ''}${rhythmIcon}<small>${tr('点开', 'Open')}</small></button>
      <button class="space-element" data-action="element-room"><span class="wood-seal" aria-hidden="true">木</span>
        <span>${tr('你的五行', 'Your five phases')} <b>${tr('木', 'Wood')}</b></span><small>${tr('示例数据', 'Example data')}</small></button>
    </div>
    ${wuxing === 'b' ? `<div class="phase-ring" aria-hidden="true">${['木', '火', '土', '金', '水'].map((phase, index) => `<span style="--phase:${index}">${phase}</span>`).join('')}</div>` : ''}
    ${wuxing === 'b' || wuxing === 'a' ? `<aside class="space-note phase-note"><h2>${tr(wuxing === 'a' ? '山色染木' : '你的五行 · 木', wuxing === 'a' ? 'Wood in the landscape' : 'Your five phases · Wood')}</h2>
      <p>${tr('示例数据', 'Example data')}</p>
      <p>${tr('木主生发、条达。你的空间会带一点竹青与晨光。', 'Wood is associated with growth. Your space takes on a hint of bamboo green and morning light.')}</p>
      <div class="actions"><a href="#/chart">${tr('看我的命盘', 'View my chart')} →</a>
      ${wuxing === 'b' ? `<button data-action="wuxing-tint">${tr('山色染木', 'Tint the mountains')}</button>` : ''}
      <button data-action="wuxing-close">${tr('收起', 'Close')}</button></div></aside>` : ''}
    ${panel ? `<aside class="space-note day-note" data-day="${day}">
      <p class="eyebrow">${day === 'low' ? tr('葫芦 · 今日提醒', 'Hulu · Today’s reminder') : tr('葫芦 · 今日建议', 'Hulu · Today’s suggestion')}</p>
      <h2>${day === 'low' ? tr('今日宜静不宜远行，出入多留心。', 'A quieter pace today. Leave room to slow down.') : tr('今日气顺，宜开新篇。', 'Today is a good day to begin something small.')}</h2>
      <p>${day === 'low' ? tr('留一点空白给自己。我们一起看看怎么调整。', 'Leave a little room for yourself. Here are a few ways to slow down.') : tr('心里搁着的那件小事，今天可以先迈出一小步。', 'Take a small step on something you’ve been setting aside.')}</p>
      ${day === 'low'
        ? `<div class="rhythm-options">
           <a href="#/ritual"><span>${tr('今日化解小练习', 'Today’s small practice')} <small>${tr('建议先从这里开始', 'Suggested first step')}</small><br><em>${tr('三分钟静心呼吸，配一句今日心诀 · 免费', 'Three minutes of quiet breathing · Free')}</em></span><span aria-hidden="true">→</span></a>
           <a href="#/world"><span>${tr('看详细解读', 'Read more')}<br><em>${tr('今天为什么偏静，哪些事可以做、哪些可以缓一缓 · 免费', 'What you can do today and what can wait · Free')}</em></span><span aria-hidden="true">→</span></a>
           <a href="#/masters?shushu=%E5%91%A8%E6%98%93&topic=&from=space&ref=rhythm"><span>${tr('找师傅聊聊', 'Talk with a practitioner')}<br><em>${tr('与一位师傅一对一聊聊今天的安排 · 30 分钟 · £25–60（示例）', 'Talk through today’s plans · 30 minutes · £25–60 (example)')}</em></span><span aria-hidden="true">→</span></a>
           </div><footer class="day-footer"><a class="button primary" href="#/ritual">${tr('下一步：开始三分钟小练习', 'Next: start the three-minute practice')} →</a><button class="quiet" data-action="close-rhythm">${tr('稍后再说', 'Not now')}</button></footer>`
        : `<div class="actions"><a class="button primary" href="#/ask">${tr('去问一件事', 'Ask one question')} →</a>
           <a href="#/world">${tr('看今日详细解读', 'See today’s story')}</a></div><button data-action="close-rhythm">${tr('知道了', 'Done')}</button>`}</aside>` : ''}
    ${draw ? `<article class="space-note"><h2>${tr('今日一抽', 'Daily card')}</h2><p>${html(draw)}</p>
      <a href="#/masters?shushu=%E5%91%A8%E6%98%93&from=space&ref=draw">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></article>` : ''}
  </main>`;
}
