import { detailView } from './detail-view.js';
import { hexagramDetail } from '../ai/detail.js';
import { HEXAGRAMS, relation } from '../divination/core.js';
import { read } from '../ai/reader.js';
import { readingContent } from './ask-reading.js';
import { english, html, tr } from './format.js';
import { groveLink } from './lots.js';

export function methodChooser() {
  const question = (label) => `<label>${label}<input name="question" maxlength="120"></label>`;
  const optional = tr('所问之事（选填）', 'Your question (optional)');
  return `<div class="method-grid">
    <article class="paper method-card"><h2>${tr('摇签', 'Shake a lot')}</h2>
      <p>${tr('静心一念，摇动签筒，看一支签怎么说。', 'Hold one thing in mind and shake the bamboo tube to read a lot.')}</p>
      <a class="button primary" href="#/divination?view=lots">${tr('去摇签', 'Begin the lot ritual')}</a></article>
    <article class="paper method-card"><h2>${tr('六爻', 'Six Lines')}</h2>
      <p>${tr('三枚铜钱，由下往上，起一卦。', 'Cast three coins and build a hexagram from the bottom up.')}</p>
      <form id="grove-coins">${question(optional)}
        <button class="primary">${tr('开始摇卦', 'Begin the coin cast')}</button></form></article>
    <article class="paper method-card"><h2>${tr('梅花易数', 'Plum Blossom')}</h2>
      <p>${tr('用此刻的时辰，或两个数字，排出一卦。', 'Cast a hexagram using the current hour or two numbers.')}</p>
      <form id="plum-question">${question(optional)}
        <div class="actions">
          <button name="method" value="time">${tr('以时起卦', 'Cast by time')}</button>
          <button type="button" data-action="meihua-numbers" aria-expanded="false" aria-controls="number-form">${tr('以数起卦', 'Cast by numbers')}</button>
        </div></form>
      <form id="number-form" hidden>
        <div class="method-numbers">
          <label>${tr('第一个数', 'First number')}<input type="number" name="first" min="1" max="999999999" required></label>
          <label>${tr('第二个数', 'Second number')}<input type="number" name="second" min="1" max="999999999" required></label>
        </div><button class="primary">${tr('看数字卦', 'Read the number cast')}</button></form>
    </article>
  </div><div class="grove-return">${groveLink()}</div>`;
}

const relationship = {
  same: ['体用比和', 'Body and use share a phase', '顺着双方共有的条件，试一个小步骤。', 'Look for what the two sides share and take one small step from there.'],
  generatesSelf: ['用生体', 'Use nourishes body', '看看外在条件中，哪一项可以借力。', 'Notice which part of the situation offers support you can draw on.'],
  selfControls: ['体克用', 'Body shapes use', '在自己能影响的范围内，一次做一点。', 'Work a little at a time within the part you can influence.'],
  selfGenerates: ['体生用', 'Body nourishes use', '留意正在付出的时间和心力，给自己留些余地。', 'Notice what you are giving in time and attention and keep some in reserve.'],
  controlsSelf: ['用克体', 'Use shapes body', '这个卦象提醒人留心分寸，按能承受的节奏来。', 'The image asks for care and a pace you can sustain.'],
};

export function plumReading(result, question, { figures, verse, hexName, masterHref }) {
  const matter = question || tr('今日一事', 'One matter today');
  const response = read({
    question: matter,
    cast: { ...result, moving: [result.moving] },
    rules: { primary: [{ no: result.base.no, index: result.moving - 1 }] },
    lang: english ? 'en' : 'zh-Hans',
    nameFor: (hex) => hexName(hex.no),
  });
  const [zh, en, hintZh, hintEn] = relationship[relation(result.ti.element, result.yong.element)];
  const trigram = { 乾: 'Heaven', 兑: 'Lake', 离: 'Fire', 震: 'Thunder', 巽: 'Wind', 坎: 'Water', 艮: 'Mountain', 坤: 'Earth' };
  const name = ({ trigram: key }) => tr(key, trigram[key]);
  const nuclear = HEXAGRAMS[result.nuclear.no - 1];
  return `<p class="eyebrow">${tr('梅花易数', 'Plum Blossom')} · ${result.method === 'meihua-time' ? tr('以时起卦', 'Time cast') : tr('以数起卦', 'Number cast')}</p>
    <h1 tabindex="-1">${html(hexName(result.base.no))}</h1>
    ${readingContent(response, matter, figures, verse, {
      gentle: true,
      methodDetails: `<section class="reading-section" data-reading-section="body-use">
        <h2>${tr('体用', 'Body and use')}</h2>
        <p>${tr('体', 'Body')} · ${name(result.ti)} ／ ${tr('用', 'Use')} · ${name(result.yong)}</p>
        <p>${tr(zh, en)} · ${tr(hintZh, hintEn)}</p>
      </section><section class="reading-section" data-reading-section="nuclear">
        <h2>${tr('互卦', 'Nuclear hexagram')} · ${html(hexName(result.nuclear.no))}</h2>
        <div class="plum-nuclear">
          ${figures(nuclear.lines)}
          <p>${tr('互卦取中间四爻，给眼下的处境添一个观察角度。', 'The nuclear figure takes the four inner lines as another way to look at the situation.')}
          ${tr('上卦', 'Upper trigram')} · ${name({ trigram: nuclear.upper })} ／ ${tr('下卦', 'Lower trigram')} · ${name({ trigram: nuclear.lower })}</p>
        </div>
      </section>`,
    })}
    ${detailView(hexagramDetail({ base: result.base, changed: result.changed, moving: [result.moving], ti: result.ti, yong: result.yong },
      { lang: english ? 'en' : 'zh-Hans', nameFor: (hex) => hexName(hex.no), method: 'meihua' }))}
    <div class="result-followup"><a class="button primary" href="#${html(masterHref)}">${tr('找师傅聊聊', 'Talk with a practitioner')}</a>
      ${groveLink()}</div>`;
}
