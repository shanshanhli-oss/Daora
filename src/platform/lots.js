import { journeyGuide } from '../journey/guide.js';
import { english, html, tr } from './format.js';

export const dailyLimit = () => tr(
  '今日已有一签，可以慢慢看；明日再摇。',
  'You already have today’s lot. Sit with it; shake again tomorrow.',
);

export const groveLink = () =>
  `<a class="button" href="#/divination">${tr('回到竹林', 'Back to the bamboo grove')}</a>`;

const tube = `<svg viewBox="0 0 220 250" aria-hidden="true">
  <defs>
    <linearGradient id="bamboo-shell"><stop stop-color="#553a20"/><stop offset=".32" stop-color="#c19a59"/>
      <stop offset=".61" stop-color="#a57842"/><stop offset="1" stop-color="#50341c"/></linearGradient>
    <linearGradient id="bamboo-slip"><stop stop-color="#ad7436"/><stop offset="1" stop-color="#f0d290"/></linearGradient>
  </defs>
  <ellipse cx="110" cy="232" rx="72" ry="9" fill="#0008"/>
  <ellipse cx="110" cy="108" rx="53" ry="15" fill="#352416" stroke="#d4ad6c" stroke-width="3"/>
  <g fill="url(#bamboo-slip)" stroke="#74512e" stroke-width="1.2">
    <rect x="77" y="32" width="13" height="97" rx="2" transform="rotate(-14 83 107)"/>
    <rect x="90" y="15" width="14" height="115" rx="2" transform="rotate(-6 97 105)"/>
    <rect x="121" y="24" width="14" height="108" rx="2" transform="rotate(10 128 107)"/>
    <rect x="135" y="48" width="13" height="80" rx="2" transform="rotate(18 141 107)"/>
    <g class="lot-rising-slip"><rect x="105" y="40" width="15" height="95" rx="2"/>
      <path d="M109 51h7m-7 5h7m-7 5h7" stroke="#804831"/></g>
  </g>
  <path d="M57 108Q110 135 163 108L158 217Q110 240 62 217Z" fill="url(#bamboo-shell)" stroke="#d4ad6c" stroke-width="2"/>
  <path d="M59 123Q110 145 161 123M61 201Q110 223 159 201M62 207Q110 230 158 207" fill="none" stroke="#604020" stroke-width="3"/>
  <path d="M74 141l3 54m9-49 2 44m52-45-2 50m12-53-3 52" stroke="#f3d391" opacity=".32"/>
  <rect x="94" y="153" width="32" height="35" rx="3" fill="#6e392a"/>
  <text x="110" y="178" text-anchor="middle" fill="#ffe6a9" font-size="23">签</text>
</svg>`;

export function lotRitual(existing) {
  return `<section class="paper lot-ritual" aria-labelledby="lot-prompt">
    <h2 id="lot-prompt">${tr('默念所问之事', 'Hold the matter in mind')}</h2>
    ${existing ? '' : `<label>${tr('所问之事（选填）', 'Your question (optional)')}
      <textarea name="lot-question" maxlength="120" rows="2"></textarea></label>`}
    <button type="button" class="lot-tube" data-action="lot-shake" aria-label="${tr('摇动签筒', 'Shake the bamboo tube')}">${tube}</button>
    <p class="muted" id="lot-hint">${tr('按住摇动，或轻轻摇一摇手机', 'Tap or hold to shake, or gently shake your phone.')}</p>
    <div class="actions lot-actions">
      ${existing ? `<button class="primary" data-action="lot-open">${tr('看看这一签', 'Read today’s lot')}</button>` :
        `<button class="primary" data-action="lot-start">${tr('静心片刻，开始摇签', 'Take a quiet moment, then shake')}</button>`}
      ${groveLink()}
    </div>
    <div class="lot-guide">${journeyGuide(tr('葫芦导引', 'Hulu guide'),
      tr('想好一件事，也可以留白。签筒轻轻一动就好。', 'Hold one matter in mind, or leave it open. A gentle shake is enough.'))}</div>
    <p class="lot-status" role="status">${existing ? dailyLimit() : ''}</p>
  </section>`;
}

export function lotReading(record, masterHref) {
  const { lot, question } = record;
  const local = (field) => field[english ? 'en' : 'zh-Hans'];
  const list = (lines) => lines.map((line) => `<li>${html(line)}</li>`).join('');
  const labels = [
    ['general', '日常', 'Everyday life'], ['work', '事业', 'Work'], ['relationships', '感情', 'Relationships'],
    ['health', '健康', 'Wellbeing'], ['travel', '出行', 'Travel'],
  ];
  return `<div class="lot-reading">
    <p class="reading-template">${tr('示例 · 模板解读', 'Example · template reading')}</p>
    <p class="eyebrow lot-number">${tr(`第${lot.no}签`, `Lot ${lot.no}`)}</p>
    <h1 tabindex="-1">${html(local(lot.title))}</h1>
    <div class="lot-guide">${journeyGuide(
      tr('葫芦导引', 'Hulu guide'),
      tr('竹签落定了。慢慢读四句，看看哪一句贴近心里那件事。',
        'One slip has settled. Take your time with the four lines and see which one speaks to your situation.'),
      'idle', true,
    )}</div>
    <p class="lot-grade">${html(local(lot.grade))}</p>
    <section class="reading-section"><h2>${tr('签诗', 'Lot verse')}</h2>
      <blockquote lang="zh-Hans"><ul class="lot-poem">${list(lot.poem['zh-Hans'])}</ul></blockquote>
      ${english ? `<ul class="lot-poem" lang="en">${list(lot.poem.en)}</ul>` : ''}
      <p><strong>${tr('典故与意象', 'Image note')}</strong> ${html(local(lot.image))}</p>
    </section>
    <section class="reading-section"><h2>${tr('逐句白话', 'Line by line')}</h2><ol>${list(local(lot.plain))}</ol></section>
    <section class="reading-section"><h2>${tr('整体解', 'Overall reading')}</h2><p>${html(local(lot.overall))}</p>
      ${question ? `<p class="lot-question">${tr('想到你的问题', 'For your question')} <q>${html(question)}</q>${tr('，', ', ')}
        ${tr('可以把签诗里最贴近的一句，放到这个问题旁边看一看。', 'set the line of the verse that feels closest beside this question and look at them together.')}</p>` : ''}
    </section>
    <section class="reading-section"><h2>${tr('可以怎样做', 'Ways to reflect')}</h2><dl>
      ${labels.map(([key, zh, en]) => `<div><dt>${tr(zh, en)}</dt><dd>${html(local(lot.guidance[key]))}</dd></div>`).join('')}
    </dl></section>
    <div class="result-followup"><a class="button primary" href="#${html(masterHref)}">${tr('找师傅聊聊', 'Talk with a practitioner')}</a>
      ${groveLink()}</div>
  </div>`;
}
