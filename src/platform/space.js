import './space.css';
import peaks from './assets/bg-inkpeaks.jpg';
import { t, tr, html } from './format.js';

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
    ${id === 'divination' ? `<ul><li>${tr('签文或卦象原文', 'The original lot or hexagram')}</li><li>${tr('白话解读，读得懂', 'A plain-language reading')}</li><li>${tr('一条今天就能做的小建议', 'A small suggestion for today')}</li></ul>` : ''}
    <a class="button primary" href="#/${id}">${tr('进入' + place, 'Enter ' + placeEn)} →</a>`;
}

export function space({ query, phases, suggested, day, panel, draw, tour }) {
  const wuxing = phases ?? query.get('wuxing');
  const intro = query.get('intro') ?? (panel || tour ? '' : suggested);
  return `<main id="main" class="space-stage" data-day="${day}" data-wuxing="${html(wuxing)}" data-tour="${tour || ''}" style="--mountains:url('${peaks}')">
    <h1 class="space-title">${t('nav.mySpace')}</h1>
    <div class="space-features">${features.map(([id, key, zh, en, seal], index) =>
      `<button class="tiba${intro === id ? ' on' : ''}" data-feature="${id}" aria-controls="feature-intro"
       aria-expanded="${intro === id}" style="--feature:${index}"><span class="line" aria-hidden="true"></span>
      <span class="v">${t(key)}</span><span class="sub">${tr(zh, en)}</span><span class="yin" aria-hidden="true">${seal}</span></button>`,
    ).join('')}</div>
    <aside id="feature-intro" class="space-intro" ${featureIntro(intro) ? '' : 'hidden'}>${featureIntro(intro)}</aside>
    <div class="space-chips">
      <button data-action="draw">${tr('今日一抽', 'Daily card')} <small>${tr('签 / 钱 / 梅，一日一次', 'Lots / coins / plum blossom')}</small></button>
      ${day === 'low' && !panel ? `<button class="day-reminder" data-action="rhythm" aria-label="${tr('今日提醒', 'Today’s reminder')}">！</button>` : ''}
      <button data-action="rhythm">${tr('今日运势', 'Today’s rhythm')} · ${day === 'low' ? tr('宜静', 'Quiet') : tr('平顺', 'Steady')}</button>
      <button data-action="element-room"><span class="wood-seal" aria-hidden="true">木</span> ${tr('你的五行', 'Your five phases')} · ${tr('木', 'Wood')} <small>${tr('示例数据', 'Example data')}</small></button>
      <button data-action="realm">${t('nav.realmMap')}</button>
      <button data-action="tour">${tr('空间导览', 'Space tour')}</button>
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
      <h2>${day === 'low' ? tr('今天的节奏偏静', 'A quieter pace today') : tr('今日气顺，宜开新篇。', 'Today is a good day to begin something small.')}</h2>
      <p>${day === 'low' ? tr('留一点空白给自己。我们一起看看怎么调整。', 'Leave a little room for yourself. Here are a few ways to slow down.') : tr('心里搁着的那件小事，今天可以先迈出一小步。', 'Take a small step on something you’ve been setting aside.')}</p>
      <div class="actions">${day === 'low'
        ? `<a class="button primary" href="#/ritual">${tr('三分钟静心呼吸', 'Three minutes of breathing')} →</a>
           <a href="#/world">${tr('看详细解读', 'Read more')}</a>
           <a href="#/masters?shushu=%E5%91%A8%E6%98%93&topic=&from=space&ref=rhythm">${tr('找师傅聊聊', 'Talk with a practitioner')}</a>`
        : `<a class="button primary" href="#/ask">${tr('去问一件事', 'Ask one question')} →</a>
           <a href="#/world">${tr('看今日详细解读', 'See today’s story')}</a>`}</div>
      <button data-action="close-rhythm">${day === 'low' ? tr('稍后再说', 'Not now') : tr('知道了', 'Done')}</button></aside>` : ''}
    ${draw ? `<article class="space-note"><h2>${tr('今日一抽', 'Daily card')}</h2><p>${html(draw)}</p>
      <a href="#/masters?shushu=%E5%91%A8%E6%98%93&from=space&ref=draw">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></article>` : ''}
  </main>`;
}
