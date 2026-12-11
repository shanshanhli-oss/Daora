import './p13.css';
import { tr, html } from '../platform/format.js';
import { DIRECTIONS, DIRECTION_ZH, DIRECTION_EN, FAVOURED_NOTE, STAR_NAME, STAR_NOTE, bazhai, flyingStars } from '../divination/fengshui.js';
import { flowLayers } from '../divination/flow-layers.js';
import { FIVE_TONES } from './wuxing-audio.js';
import { EXTRA_PROFILE_PRICE, FREE_PROFILE_SLOTS, RELATIONS } from './store.js';
import { hepan, notesFor, profileChart } from './hepan.js';
import { coloured, elements, heroPillars, phase } from '../platform/chart.js';
import { BRANCH_ELEMENT, STEM_ELEMENT } from '../divination/core.js';
import { birthFields } from '../platform/birth-entry.js';
import { birthInput, profileBirth } from '../platform/birth-input.js';
import { placeTime } from '../platform/place-time.js';
import { computeMingpan } from '../divination/bazi.js';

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
/** Prefill for the shared birth fields. Old profiles (no stored zone) ask for the place again rather than guessing. */
const formBirth = (p) => (p.timeZone ? profileBirth(p) : { date: p.date, time: p.time, gender: p.gender, unknownTime: Boolean(p.id) && !p.time, place: '', placeZh: '', timeZone: '', birthPlace: null });
const relationTag = (value) => { const pair = RELATIONS.find(([zh]) => zh === value) || RELATIONS[0]; return `<span class="relation-tag" data-relation="${pair[0]}">${tr(pair[0], pair[1])}</span>`; };
export function profileChartView(profile) {
  const chart = profileChart(profile);
  if (!chart) return `<section class="paper"><p>${tr('这份档案缺少出生日期。', 'This profile is missing its birth date.')}</p></section>`;
  const birth = profileBirth(profile);
  let clockLine = '';
  try {
    const reading = computeMingpan(birthInput(birth));
    const line = placeTime({ ...birth, place: [birth.placeZh || birth.place, birth.place || birth.placeZh] }, reading);
    clockLine = birth.legacy
      ? tr('这份旧档案还没有选出生地，暂按北京时间排盘。编辑时选好出生地即可。', 'This older profile has no birthplace yet, so it is read in Beijing time. Choose the place when you edit it.')
      : line ? tr(line.zh, line.en) : birth.unknownTime ? tr('不知道出生时辰 · 不排时柱', 'Birth time unknown · no hour pillar') : '';
  } catch { /* the chart below shows what it can */ }
  return `<div class="profile-chart-view">${clockLine ? `<p class="profile-clock muted" data-profile-clock>${html(clockLine)}</p>` : ''}${personChart(chart, profile.name, { relation: relationTag(profile.relation) })}
    <div class="actions"><a class="button quiet" href="#/profiles">${tr('返回档案库', 'Back to profiles')}</a><a class="button" href="#/hepan?a=${encodeURIComponent(profile.id)}">${tr('与他人合盘', 'Compare with someone')}</a></div></div>`;
}
export function profilesPage(list, editingId, full, buyNote = false) {
  if (full) return `<section class="paper upgrade" data-upgrade>
    <p class="eyebrow">${tr('档案库', 'Profile library')}</p><h2>${tr('扩充名额', 'More profile slots')}</h2>
    <p>${tr(`免费可保存 ${FREE_PROFILE_SLOTS} 份档案，已经用满。`, `You can keep ${FREE_PROFILE_SLOTS} profiles for free, and they are all in use.`)}</p>
    <p class="price"><strong>${EXTRA_PROFILE_PRICE}</strong> <span>${tr('每多一个档案 US$2.99', 'US$2.99 for each extra profile')}</span></p>
    <p class="muted">${tr('不设上限，按需添加。', 'No cap: add as many as you need.')}</p>
    <div class="actions"><button class="primary" data-action="buy-slot">${tr('添加一个名额 · US$2.99', 'Add one slot · US$2.99')}</button><a class="button quiet" href="#/profiles">${tr('返回档案库', 'Back to profiles')}</a></div>
    <p class="buy-note" role="status" ${buyNote ? '' : 'hidden'}>${tr('即将推出：付款功能还在准备中，暂不收费。', 'Coming soon: payment is not available yet, and nothing is charged.')}</p></section>`;
  const editing = list.find((item) => item.id === editingId) || (editingId === 'new' ? PROFILE_EMPTY : null);
  const relation = editing?.relation || (editingId === 'new' && list.some((p) => (p.relation || '本人') === '本人') ? '家人' : '本人');
  const form = editing ? `<form id="profile-form" class="paper form-grid birth-entry" data-id="${html(editing.id)}" novalidate>
    <label class="wide">${tr('称呼', 'Name')}<input name="name" required maxlength="40" value="${html(editing.name)}"></label>
    <label class="wide">${tr('关系', 'Relation')}<select name="relation">${RELATIONS.map(([zh, en]) => `<option value="${zh}" ${zh === relation ? 'selected' : ''}>${tr(zh, en)}</option>`).join('')}</select></label>
    ${birthFields(formBirth(editing))}
    <label class="check wide consent-line" data-consent ${editing.consentAt ? "data-agreed" : ""} ${relation === '本人' || editing.consentAt ? 'hidden' : ''}><input type="checkbox" name="consent" ${relation === '本人' || editing.consentAt ? '' : 'required'}>${tr('请确认对方同意你保存其出生信息', 'Please confirm this person agreed to you saving their birth details')}</label>
    <div class="actions wide"><button class="primary">${tr('保存档案', 'Save profile')}</button><a class="quiet" href="#/profiles">${tr('取消', 'Cancel')}</a></div></form>` : '';
  return `<div class="profiles-page"><p class="muted">${tr(`档案只保存在这台浏览器 · 免费 ${Math.min(list.length, FREE_PROFILE_SLOTS)} / ${FREE_PROFILE_SLOTS}`, `Stored only in this browser · ${Math.min(list.length, FREE_PROFILE_SLOTS)} of ${FREE_PROFILE_SLOTS} free slots used`)}</p>
    ${form}<ul class="profile-list">${list.map((item) => `<li class="paper profile-card" data-profile="${html(item.id)}"><div><strong>${html(item.name)}</strong> ${relationTag(item.relation)}
      <p>${html(tr(item.gender, item.gender === '女' ? 'Female' : item.gender === '男' ? 'Male' : ''))} · ${html(item.date)} ${html(item.time || tr('时辰未知', 'time unknown'))} · ${html(tr(item.placeZh || item.place, item.place || item.placeZh))}</p></div>
      <div class="actions"><a class="quiet" href="#/profiles?chart=${encodeURIComponent(item.id)}">${tr('看命盘', 'View chart')}</a><a class="quiet" href="#/profiles?edit=${encodeURIComponent(item.id)}">${tr('编辑', 'Edit')}</a>
      <button data-action="profile-delete" data-id="${html(item.id)}">${tr('删除', 'Delete')}</button></div>
      ${item.consentAt && (item.relation || '本人') !== '本人' ? `<p class="consent-note muted" data-consent-row><small>${tr(`对方同意保存 · ${html(String(item.consentAt).slice(0, 10))}`, `Consent recorded · ${html(String(item.consentAt).slice(0, 10))}`)}</small>
      <button class="quiet" data-action="profile-delete" data-revoke data-id="${html(item.id)}">${tr('撤回同意并删除', 'Withdraw consent and delete')}</button></p>` : ''}</li>`).join('')}</ul>
    ${editing ? '' : `<div class="actions"><button class="primary" data-action="profile-new">${tr('新建档案', 'New profile')}</button>
    ${list.length >= 2 ? `<a class="button" href="#/hepan">${tr('因缘盘 · 合盘', 'Compare two charts')}</a>` : ''}
    <a class="quiet" href="shifu.html?role=client&room=demo&lang=${tr('zh-Hans', 'en')}#attach">${tr('带档案去咨询 →', 'Bring profiles to a consultation →')}</a></div>`}</div>`;
}

const REL_EN = { 合: 'combine', 比和: 'same element', 生: 'nourish', 克: 'check', 六合: 'six harmony', 三合: 'three harmony', 半合: 'half harmony', 六冲: 'clash', 相刑: 'punishment', 相害: 'harm' };
const GOD_EN = { 比肩: 'Companion', 劫财: 'Rival', 食神: 'Eating God', 伤官: 'Hurting Officer', 偏财: 'Indirect Wealth', 正财: 'Direct Wealth', 七杀: 'Seven Killings', 正官: 'Direct Officer', 偏印: 'Indirect Resource', 正印: 'Direct Resource' };
const stemC = (c) => coloured(c, STEM_ELEMENT[c]);
const branchC = (c) => coloured(c, BRANCH_ELEMENT[c]);
/** Anyone's chart, drawn with the main 命盘 components (五行-coloured 四柱 cards + 五行 panel). */
const sealChar = (name) => [...String(name).replace(/^示例[·・]/, '').replace(/\s+·.*$/, '')][0] || '·';
export function personChart(chart, name, { relation = '', withElements = true, second = false } = {}) {
  // One visual system for every chart: the same 五行 colours, pillar cards and 五行 panel as the main 命盘.
  // A second person is told apart by a name seal and a ring around the 日主, never by different colours.
  return `<figure class="person-chart chart-page"${second ? ' data-second' : ''}><figcaption class="person-chart-name"><span class="name-seal" aria-hidden="true">${html(sealChar(name))}</span><strong>${html(name)}</strong>${relation}
    <span class="muted">${tr('日主', 'Day master')} ${stemC(chart.pillars.day[0])} · ${phase(STEM_ELEMENT[chart.pillars.day[0]])}</span></figcaption>
    ${heroPillars(chart)}${withElements ? elements(chart, !chart.pillars.hour, { link: false }) : ''}</figure>`;
}
const pairChars = (pair) => [...pair].map((c) => (STEM_ELEMENT[c] ? stemC(c) : BRANCH_ELEMENT[c] ? branchC(c) : c)).join('');
export function hepanBody(a, b, chartA, chartB, result, notes) {
  const sup = (list) => list.length ? list.map((p) => phase(p)).join(tr('、', ', ')) : tr('彼此相近', 'similar balance');
  const dayDetail = `${stemC(chartA.pillars.day[0])} · ${stemC(chartB.pillars.day[0])}`;
  return `<div class="hp-pair">${personChart(chartA, a.name)}${personChart(chartB, b.name, { second: true })}</div>
  <section class="paper hp-section" data-hp="day"><h2>${tr('日干', 'Day stems')}</h2><p class="hp-rel"><b>${tr(result.day.type, REL_EN[result.day.type])}</b> ${dayDetail}
    <span class="muted">${tr(result.day.detail, REL_EN[result.day.type])}</span>${result.day.transforms ? ` · ${tr('合化', 'combines toward')} ${phase(result.day.transforms)}` : ''}</p></section>
  <section class="paper hp-section" data-hp="branches"><h2>${tr('地支互动', 'Branch links')}</h2>${result.branches.length || result.sanhe.length ? `<ul class="hp-list">${result.sanhe.map((s) => `<li><b>${tr('三合', 'Three harmony')}</b> ${pairChars(s.trio)} · ${phase(s.element)}</li>`).join('')}${result.branches.map((x) => `<li><b>${tr(x.type, REL_EN[x.type])}</b> ${pairChars(x.pair)} <span class="muted">${tr(x.label, `${x.a} · ${x.b}`)}</span>${x.element ? ` · ${phase(x.element)}` : ''}</li>`).join('')}</ul>` : `<p class="muted">${tr('地支之间没有明显的合冲刑害，彼此各自安好。', 'No marked branch links: each keeps their own pace.')}</p>`}</section>
  <section class="paper hp-section" data-hp="elements"><h2>${tr('五行互补', 'Five-phase balance')}</h2>
  <p>${tr(`${html(b.name)} 能为 ${html(a.name)} 补上：`, `${html(b.name)} brings ${html(a.name)}: `)}${sup(result.supplies.toA)}</p>
  <p>${tr(`${html(a.name)} 能为 ${html(b.name)} 补上：`, `${html(a.name)} brings ${html(b.name)}: `)}${sup(result.supplies.toB)}</p></section>
  <section class="paper hp-section" data-hp="tengods"><h2>${tr('十神', 'Ten gods')}</h2>
  <p>${tr(`在 ${html(a.name)} 的盘里（日主 `, `From ${html(a.name)}'s day master (`)}${stemC(chartA.pillars.day[0])}${tr(`），${html(b.name)}（`, `), ${html(b.name)} (`)}${stemC(chartB.pillars.day[0])}${tr(`）是「${result.tenGods.aSeesB}」`, `) is ${GOD_EN[result.tenGods.aSeesB]}`)}</p>
  <p>${tr(`在 ${html(b.name)} 的盘里（日主 `, `From ${html(b.name)}'s day master (`)}${stemC(chartB.pillars.day[0])}${tr(`），${html(a.name)}（`, `), ${html(a.name)} (`)}${stemC(chartA.pillars.day[0])}${tr(`）是「${result.tenGods.bSeesA}」`, `) is ${GOD_EN[result.tenGods.bSeesA]}`)}</p></section>
  <section class="paper hp-section hp-notes" data-hp="notes"><h2>${tr('相处小记', 'Getting along')}</h2><ul>${notes.map((n) => `<li>${tr(...n.text)}</li>`).join('')}<li>${tr('合盘只是一面镜子，看见彼此的不同，更能互相体谅、互相成全。', 'A chart comparison is only a mirror. Seeing your differences makes it easier to support each other.')}</li></ul></section>`;
}
export function hepanPage(list, aId, bId) {
  const options = (selected) => list.map((p) => `<option value="${html(p.id)}" ${p.id === selected ? 'selected' : ''}>${html(p.name)} · ${tr(p.relation || '本人', (RELATIONS.find(([zh]) => zh === (p.relation || '本人')) || RELATIONS[0])[1])}</option>`).join('');
  if (list.length < 2) return `<section class="paper"><p>${tr('合盘需要至少两份档案。', 'You need at least two profiles to compare.')}</p><a class="button" href="#/profiles">${tr('去档案库', 'Go to profiles')}</a></section>`;
  const a = list.find((p) => p.id === aId) || list[0];
  const b = list.find((p) => p.id === bId && p.id !== a.id) || list.find((p) => p.id !== a.id);
  const ca = profileChart(a);
  const cb = profileChart(b);
  const picker = `<form id="hepan-form" class="paper hp-picker"><label>${tr('甲方', 'First')}<select name="a">${options(a.id)}</select></label><label>${tr('乙方', 'Second')}<select name="b">${options(b.id)}</select></label><button class="primary">${tr('看合盘', 'Compare')}</button></form>`;
  if (!ca || !cb) return `${picker}<p class="muted">${tr('有档案缺少出生日期。', 'A profile is missing its birth date.')}</p>`;
  const result = hepan(ca.pillars, cb.pillars);
  return `<div class="hepan-page">${picker}${hepanBody(a, b, ca, cb, result, notesFor(result))}</div>`;
}

const KIND_LABEL = { daily: ['今日一抽', 'Daily draw'], meihua: ['梅花易数', 'Plum blossom'], ziwei: ['紫微斗数', 'Zi Wei Dou Shu'], qimen: ['奇门遁甲', 'Qi Men Dun Jia'] };
function cardBody(card, hexName, profileList) {
  const missing = card.kind === 'ziwei' && card.ref?.profileId && card.ref.profileId !== 'sample' && !profileList.some((p) => p.id === card.ref.profileId);
  if (card.title || card.summary) {
    const kind = KIND_LABEL[card.kind];
    return `${kind ? `<p class="qc-kind eyebrow">${tr(...kind)}</p>` : ''}${card.title ? `<p class="qc-title">${html(card.title)}</p>` : ''}${card.summary ? `<p class="qc-summary">${html(card.summary)}</p>` : ''}
      ${missing ? `<p class="muted qc-gone">${tr('档案已删除', 'Profile deleted')}</p>` : ''}
      ${card.kind === 'ziwei' && !missing ? `<a class="quiet" href="#/chart?sys=ziwei${card.ref?.profileId && card.ref.profileId !== 'sample' ? `&p=${html(card.ref.profileId)}` : ''}&focus=${html(card.ref?.focusPalace || '')}">${tr('回到紫微盘', 'Back to the chart')} →</a>` : ''}
      ${card.kind === 'qimen' ? `<a class="quiet" href="#/ask/qimen?card=${html(card.id)}">${tr('回看这一局', 'Review this plate')} →</a>` : ''}`;
  }
  return card.no ? `<p class="qc-hex">${html(hexName(card.no))}</p>` : `<p class="muted">${tr('尚未起卦', 'Not cast yet')}</p>`;
}
export function questionCardsPage(cards, hexName, profileList = []) {
  if (!cards.length) return `<section class="paper"><p>${tr('还没有问事卡。去「一事一问」写下一件事吧。', 'No question cards yet. Start with One Question.')}</p><a class="button" href="#/ask">${tr('一事一问', 'One Question')}</a></section>`;
  return `<ul class="question-cards">${cards.map((card) => `<li class="paper question-card" data-card="${html(card.id)}">
    <small>${html(card.at.slice(0, 10))}${card.category ? ' · ' + html(card.category) : ''}</small><p class="qc-question">${html(card.question)}</p>
    ${cardBody(card, hexName, profileList)}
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

/** 我的空间 · 「亲友的盘」: compact cards under the user's own chart area. Same seal + 五行 colours as every chart. */
export function kinRow(list) {
  const kin = list.filter((p) => (p.relation || '本人') !== '本人');
  const cards = kin.map((p) => {
    const stem = profileChart(p)?.pillars.day[0];
    return `<li><a class="kin-card" href="#/profiles?chart=${encodeURIComponent(p.id)}"><span class="name-seal" aria-hidden="true">${html(sealChar(p.name))}</span>
      <span class="kin-text"><span class="kin-name"><strong>${html(p.name)}</strong>${relationTag(p.relation)}</span>
      <small>${tr('日主', 'Day master')} ${stem ? `${stemC(stem)} · ${phase(STEM_ELEMENT[stem])}` : '—'}</small></span></a></li>`;
  }).join('');
  const empty = `<p class="kin-empty">${tr('这里还空着。征得对方同意后，可以把家人、朋友的生辰存进来，随时看看彼此的盘。', 'Nothing here yet. With their agreement, you can keep a family member’s or friend’s birth details here and look at their chart any time.')}</p>`;
  return `<section class="space-kin" aria-labelledby="kin-title"><div class="space-kin-inner">
    <div class="kin-head"><h2 id="kin-title">${tr('亲友的盘', 'Charts of family and friends')}</h2><small class="muted">${tr('只保存在这台浏览器', 'Kept only on this browser')}</small></div>
    ${kin.length ? `<ul class="kin-row">${cards}</ul>` : empty}
    <div class="kin-actions">${list.length >= 2 ? `<a class="button quiet" href="#/hepan">${tr('因缘盘 · 合盘', 'Compare two charts')}</a>` : ''}<a class="button quiet" href="#/profiles?edit=new">＋ ${tr('添加', 'Add')}</a>${kin.length ? `<a class="quiet" href="#/profiles">${tr('档案库', 'Profile library')} →</a>` : ''}</div>
  </div></section>`;
}
