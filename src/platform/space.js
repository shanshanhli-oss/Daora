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

export function space({ query, suggested, day, panel, draw, tour }) {
  const wuxing = query.get('wuxing');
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
      <button data-action="rhythm">${day === 'low' ? '！ ' : ''}${tr('今日运势', 'Today’s rhythm')} · ${day === 'low' ? tr('宜静', 'Quiet') : tr('平顺', 'Steady')}</button>
      <button data-action="element-room"><span class="wood-seal" aria-hidden="true">木</span> ${tr('你的五行', 'Your five phases')} · ${tr('木', 'Wood')} <small>${tr('示例数据', 'Example data')}</small></button>
      <button data-action="tour">${tr('空间导览', 'Space tour')}</button>
    </div>
    ${wuxing === 'b' ? `<div class="phase-ring" aria-hidden="true">${['木', '火', '土', '金', '水'].map((phase, index) => `<span style="--phase:${index}">${phase}</span>`).join('')}</div>` : ''}
    ${wuxing === 'b' || wuxing === 'a' ? `<aside class="space-note"><h2>${tr(wuxing === 'a' ? '山色染木' : '五行印', wuxing === 'a' ? 'Wood in the landscape' : 'Five-phase seals')}</h2><p>${tr('木 · 示例数据', 'Wood · Example data')}</p><a href="#/chart">${t('nav.chart')} →</a></aside>` : ''}
    ${panel ? `<aside class="space-note day-note" data-day="${day}">
      <h2>${day === 'low' ? tr('今天，慢一点也好', 'A slower day is fine') : tr('今天，顺着这点好势', 'Follow what feels steady today')}</h2>
      <p>${day === 'low' ? tr('留一点空白给自己。', 'Leave a little room for yourself.') : tr('挑一件小事，安静地做完。', 'Choose one small thing and give it your attention.')}</p>
      <div class="actions"><a href="#/ritual">${tr('三分钟小练习', 'A three-minute practice')}</a>
      <a href="#/world">${tr('看今日故事', 'See today’s story')}</a>
      <a href="#/masters?shushu=%E5%91%A8%E6%98%93&from=space&ref=rhythm">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></div>
      <button data-action="close-rhythm">${tr('稍后再说', 'Not now')}</button></aside>` : ''}
    ${draw ? `<article class="space-note"><h2>${tr('今日一抽', 'Daily card')}</h2><p>${html(draw)}</p>
      <a href="#/masters?shushu=%E5%91%A8%E6%98%93&from=space&ref=draw">${tr('找师傅聊聊', 'Talk with a practitioner')}</a></article>` : ''}
  </main>`;
}
