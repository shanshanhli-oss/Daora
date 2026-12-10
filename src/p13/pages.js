import './p13.css';
import { tr, html } from '../platform/format.js';
import { DIRECTIONS, DIRECTION_ZH, DIRECTION_EN, FAVOURED_NOTE, STAR_NAME, STAR_NOTE, bazhai, flyingStars } from '../divination/fengshui.js';
import { flowLayers } from '../divination/flow-layers.js';
import { FIVE_TONES } from './wuxing-audio.js';
import { FREE_PROFILE_SLOTS } from './store.js';

const dir = (d) => tr(DIRECTION_ZH[d], DIRECTION_EN[d]);
const PHASE_EN = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };

export function fengshuiPage(sitting) {
  const stars = flyingStars(2027);
  const grid = [['SE', 'S', 'SW'], ['E', 'C', 'W'], ['NE', 'N', 'NW']];
  const picker = `<fieldset class="fs-picker"><legend>${tr('选择房子的坐向（坐 · 背靠的方向）', 'Choose the sitting direction (the side the home backs onto)')}</legend>
    ${DIRECTIONS.map((d) => `<button type="button" data-action="fs-sit" data-dir="${d}" aria-pressed="${d === sitting}">${tr('坐', 'Sits ')}${dir(d)}</button>`).join('')}</fieldset>`;
  let advice = `<p class="muted">${tr('先选一个坐向，再看布局建议。', 'Choose a direction to see layout suggestions.')}</p>`;
  if (sitting) {
    const house = bazhai(sitting);
    advice = `<section class="paper fs-advice" data-house="${house.gua}"><p class="eyebrow">${tr('八宅', 'Eight Mansions')}</p>
      <h2>${tr(`坐${DIRECTION_ZH[sitting]}朝${DIRECTION_ZH[house.facing]} · ${house.gua}宅 · ${house.group === 'east' ? '东四宅' : '西四宅'}`,
        `Sits ${DIRECTION_EN[sitting]}, faces ${DIRECTION_EN[house.facing]} · ${house.gua} house · ${house.group === 'east' ? 'East group' : 'West group'}`)}</h2>
      <ul class="fs-list">${Object.entries(house.favoured).map(([name, d]) => `<li><b>${dir(d)}</b> ${tr(...FAVOURED_NOTE[name])}</li>`).join('')}</ul>
      <p>${tr(`${house.quiet.map((d) => DIRECTION_ZH[d]).join('、')} 四方宜安静整洁，适合储物、卫浴或少用的房间。`, `${house.quiet.map((d) => DIRECTION_EN[d]).join(', ')}: keep these calm and tidy — storage, bathrooms or quieter rooms suit them.`)}</p></section>`;
  }
  return `<div class="fengshui-page">${picker}${advice}
    <section class="paper fs-stars"><p class="eyebrow">${tr('2027 丁未年 · 流年九宫飞星', '2027 Ding Wei year · Annual flying stars')}</p>
    <p class="muted">${tr('流年自 2027 年立春（2 月 4 日）起，九紫入中宫。上南下北。', 'The year begins at Lichun (4 February 2027); Nine Purple sits in the centre. South is at the top.')}</p>
    <div class="fs-grid" role="table" aria-label="${tr('九宫飞星', 'Flying stars')}">${grid.map((row) => `<div role="row">${row.map((p) => `<div role="cell" class="fs-cell" data-palace="${p}" data-star="${stars[p]}">
      <small>${p === 'C' ? tr('中宫', 'Centre') : dir(p)}</small><b>${STAR_NAME[stars[p]]}</b></div>`).join('')}</div>`).join('')}</div>
    <ul class="fs-list">${['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'C'].map((p) => `<li><b>${p === 'C' ? tr('中宫', 'Centre') : dir(p)}</b> ${tr(...STAR_NOTE[stars[p]])}</li>`).join('')}</ul></section>
    <p class="muted">${tr('布局建议仅作生活参考，按自己的居住习惯慢慢调整就好。', 'These are gentle suggestions for daily living; adjust at your own pace.')}</p>
    <p><a class="quiet" href="#/divination">${tr('签 · 卦 · 梅花 →', 'Lots · coins · plum blossom →')}</a></p></div>`;
}

export function ritualTools(useful) {
  const smoke = `<svg class="smoke" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 118 C22 96 40 84 30 64 C20 44 40 34 30 10"/><path d="M33 118 C40 98 24 86 34 66 C44 46 26 32 36 8"/></svg>`;
  return `<section class="paper ritual-block" id="wenxiang"><p class="eyebrow">${tr('三分钟 · 闻香静心', 'Three minutes · Incense and stillness')}</p>
    <div class="breath-stage"><div class="censer">${smoke}<span class="stick-mini"></span></div>
    <p class="breath-cue" role="status" aria-live="polite">${tr('点「开始」，跟着提示呼吸。', 'Tap Begin and follow the prompts.')}</p></div>
    <button data-action="breath-start" class="primary">${tr('开始 · 三分钟', 'Begin · 3 minutes')}</button></section>
  <section class="paper ritual-block" id="yizhuxiang"><p class="eyebrow">${tr('一炷香', 'One stick of incense')}</p>
    <div class="incense-stage"><div class="incense-stick" style="--burn:0"><i class="ember"></i></div><p class="incense-time" role="timer">30:00</p></div>
    <div class="ritual-choice" role="group" aria-label="${tr('时长', 'Length')}">${[15, 30, 45].map((m) => `<button data-action="incense-length" data-minutes="${m}" aria-pressed="${m === 30}">${tr(`${m} 分钟`, `${m} min`)}</button>`).join('')}</div>
    <div class="ritual-choice" role="group" aria-label="${tr('五音', 'Five tones')}">${Object.entries(FIVE_TONES).map(([el, item]) => `<button data-action="tone" data-element="${el}" aria-pressed="${el === useful}">${tr(`${item.tone} · ${el}`, `${item.en} · ${PHASE_EN[el]}`)}</button>`).join('')}</div>
    <p class="muted">${tr(`默认是你喜用神「${useful}」的音。音乐在浏览器里即时合成，点开始才会响起。`, `Defaults to the tone of your balancing phase (${PHASE_EN[useful]}). The music is synthesised in your browser and starts only when you tap.`)}</p>
    <div class="actions"><button class="primary" data-action="incense-start">${tr('点香 · 开始', 'Light · Begin')}</button>
    <button data-action="incense-mute" aria-pressed="false">${tr('静音', 'Mute')}</button></div></section>
  <section class="paper ritual-block" id="sanqing"><p class="eyebrow">${tr('敬三清', 'Honouring the Three Pure Ones')}</p>
    <h2>${tr('三清道祖', 'The Three Pure Ones')}</h2>
    <div class="sanqing" aria-hidden="true">${[['元始天尊', 'Yuanshi Tianzun'], ['灵宝天尊', 'Lingbao Tianzun'], ['道德天尊', 'Daode Tianzun']].map(([zh]) => `<figure><svg viewBox="0 0 80 110"><path d="M40 8 L52 22 L28 22 Z"/><circle cx="40" cy="38" r="14"/><path d="M14 104 C14 70 26 56 40 56 C54 56 66 70 66 104 Z"/><circle cx="40" cy="38" r="22" class="halo"/></svg><figcaption>${zh}</figcaption></figure>`).join('')}</div>
    <p class="sanqing-names">${tr('元始天尊 · 灵宝天尊 · 道德天尊', 'Yuanshi Tianzun · Lingbao Tianzun · Daode Tianzun')}</p>
    <div class="censer-row"><span class="offered" aria-live="polite" data-count="0"></span></div>
    <button class="primary" data-action="offer-incense">${tr('上香', 'Offer incense')}</button></section>`;
}

const PROFILE_EMPTY = { id: '', name: '', gender: '', date: '', time: '', place: '' };
export function profilesPage(list, editingId, full) {
  if (full) return `<section class="paper upgrade" data-upgrade>
    <p class="eyebrow">${tr('档案库', 'Profile library')}</p><h2>${tr('扩充名额', 'More profile slots')}</h2>
    <p>${tr(`免费可保存 ${FREE_PROFILE_SLOTS} 份档案，已经用满。`, `You can keep ${FREE_PROFILE_SLOTS} profiles for free, and they are all in use.`)}</p>
    <p class="price">${tr('价格待定', 'Price to be confirmed')}</p>
    <p class="muted">${tr('此为界面示意，暂不支持付款。', 'This is a preview screen; no payment is taken.')}</p>
    <div class="actions"><a class="button" href="#/profiles">${tr('返回档案库', 'Back to profiles')}</a></div></section>`;
  const editing = list.find((item) => item.id === editingId) || (editingId === 'new' ? PROFILE_EMPTY : null);
  const form = editing ? `<form id="profile-form" class="paper form-grid" data-id="${html(editing.id)}">
    <label>${tr('称呼', 'Name')}<input name="name" required maxlength="40" value="${html(editing.name)}"></label>
    <fieldset><legend>${tr('性别', 'Sex')}</legend>${[['女', 'Female'], ['男', 'Male']].map(([zh, en]) => `<label class="check"><input type="radio" name="gender" value="${zh}" ${editing.gender === zh ? 'checked' : ''}>${tr(zh, en)}</label>`).join('')}</fieldset>
    <label>${tr('出生日期', 'Birth date')}<input type="date" name="date" value="${html(editing.date)}" required></label>
    <label>${tr('出生时间', 'Birth time')}<input type="time" name="time" value="${html(editing.time)}"></label>
    <label class="wide">${tr('出生地', 'Birthplace')}<input name="place" maxlength="60" value="${html(editing.place)}"></label>
    <div class="actions wide"><button class="primary">${tr('保存档案', 'Save profile')}</button><a class="quiet" href="#/profiles">${tr('取消', 'Cancel')}</a></div></form>` : '';
  return `<div class="profiles-page"><p class="muted">${tr(`档案只保存在这台浏览器 · 已用 ${list.length} / ${FREE_PROFILE_SLOTS}`, `Stored only in this browser · ${list.length} of ${FREE_PROFILE_SLOTS} used`)}</p>
    ${form}<ul class="profile-list">${list.map((item) => `<li class="paper profile-card" data-profile="${html(item.id)}"><div><strong>${html(item.name)}</strong>
      <p>${html(tr(item.gender, item.gender === '女' ? 'Female' : item.gender === '男' ? 'Male' : ''))} · ${html(item.date)} ${html(item.time)} · ${html(item.place)}</p></div>
      <div class="actions"><a class="quiet" href="#/profiles?edit=${encodeURIComponent(item.id)}">${tr('编辑', 'Edit')}</a>
      <button data-action="profile-delete" data-id="${html(item.id)}">${tr('删除', 'Delete')}</button></div></li>`).join('')}</ul>
    ${editing ? '' : `<div class="actions"><button class="primary" data-action="profile-new">${tr('新建档案', 'New profile')}</button>
    <a class="quiet" href="shifu.html?role=client&room=demo&lang=${tr('zh-Hans', 'en')}#attach">${tr('带档案去咨询 →', 'Bring a profile to a consultation →')}</a></div>`}</div>`;
}

export function questionCardsPage(cards, hexName) {
  if (!cards.length) return `<section class="paper"><p>${tr('还没有问事卡。去「一事一问」写下一件事吧。', 'No question cards yet. Start with One Question.')}</p><a class="button" href="#/ask">${tr('一事一问', 'One Question')}</a></section>`;
  return `<ul class="question-cards">${cards.map((card) => `<li class="paper question-card" data-card="${html(card.id)}">
    <small>${html(card.at.slice(0, 10))}${card.category ? ' · ' + html(card.category) : ''}</small><p class="qc-question">${html(card.question)}</p>
    ${card.no ? `<p class="qc-hex">${html(hexName(card.no))}</p>` : `<p class="muted">${tr('尚未起卦', 'Not cast yet')}</p>`}
    ${card.values?.length === 6 ? `<button data-action="reopen-card" data-id="${html(card.id)}">${tr('回看', 'Review')}</button>` : ''}</li>`).join('')}</ul>`;
}

const LAYER_EN = { 大运: 'Ten-year cycle', 流年: 'Year', 流月: 'Month', 流日: 'Day' };
export function layersPage(chart, date) {
  const data = flowLayers(chart, date);
  const card = (item) => item ? `<article class="paper layer-card" data-layer="${item.kind}"><p class="eyebrow">${tr(item.kind, LAYER_EN[item.kind])}</p>
    <h2>${item.ganZhi}</h2><p>${tr(...item.note)}</p>
    <p class="basis"><small>${tr('依据', 'Basis')}</small> ${tr(`干支 ${item.ganZhi}（${item.stemElement}/${item.branchElement}）· 十神 ${item.tenGod}`, `${item.ganZhi} (${PHASE_EN[item.stemElement]}/${PHASE_EN[item.branchElement]}) · ten god ${item.tenGod}`)}
    ${item.interactions.length ? ' · ' + item.interactions.map((x) => tr(`${x.type}${x.with}`, x.en)).join('、') : ''}
    ${item.startAge != null ? tr(` · ${item.startYear}–${item.endYear}，${item.startAge} 岁起`, ` · ${item.startYear}–${item.endYear}, from age ${item.startAge}`) : ''}</p></article>` : '';
  const start = data.dayunStart;
  return `<form id="layers-form" class="layers-form"><label>${tr('选择日期', 'Choose a date')}<input type="date" name="date" value="${data.date}"></label><button>${tr('查看', 'Show')}</button></form>
    ${start ? `<p class="muted">${tr(`大运${start.forward ? '顺' : '逆'}排，按${start.term}计，约 ${start.years} 岁 ${start.months} 个月起运（${start.start}）。`, `Cycles run ${start.forward ? 'forward' : 'backward'} from ${start.term}; they begin about ${start.years} years ${start.months} months after birth (${start.start}).`)}</p>` : ''}
    <div class="layer-grid">${[data.dayun, data.liunian, data.liuyue, data.liuri].map(card).join('')}</div>
    <p class="muted">${tr('流年以立春为界，流月以节气交节为界。只是一面镜子，慢慢看就好。', 'The year turns at Lichun and each month at its solar term. Treat it as a mirror, not a verdict.')}</p>`;
}
