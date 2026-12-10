import './style.css';
import './journey.css';
import './world.css';
import './tools.css';
import '../fonts/english.css';
import './english.css';
import './lots.css';
import './chinese.css';
import './detail.css';
import { featureIntro, features, space } from './space.js';
import { spaceRhythm, fortuneMotion } from './space-day.js';
import { moveGuide, spaceGuide, tourSpotlight } from './space-guide.js';
import { afterRenderHulu, setupHulu } from './hulu.js';
import { birthPage, playBirth } from './birth.js';
import { fortuneSummary } from './fortune-sheet.js';
import { journeyGuide } from '../journey/guide.js';
import { journeyNav, journeyNavLinks } from '../journey/nav.js';
import { opening, animateOpening } from './opening.js';
import { statement, topicCategory, transition, playTransition, typeStatement } from './arrival.js';
import { read } from '../ai/reader.js';
import { readingContent } from './ask-reading.js';
import { detailView } from './detail-view.js';
import { hexagramDetail } from '../ai/detail.js';
import { dailyLimit, lotReading, lotRitual } from './lots.js';
import { lotStorageKey, shakeLot, todayLot } from '../divination/lots.js';
import { methodChooser, plumReading } from './divination.js';
import { realmDiagram } from '../journey/realm.js';
import { computeMingpan } from '../divination/bazi.js';
import { clockReassurance, gapCopy } from '../divination/clock-copy.js';
import { castCoins, liuyao } from '../divination/liuyao.js';
import { meihuaByNumbers, meihuaByTime } from '../divination/meihua.js';
import { readingRules } from '../divination/reading-rules.js';
import { TRIGRAMS } from '../divination/core.js';
import { chartPage } from './chart.js';
import { chartTerms, english, ganzhi, html, setLanguage, sharedTerms, t, tr } from './format.js';
import { bindPlacePicker, pickedPlace, placePicker, promptForPlace, updatePlaceSummary } from './place-picker.js';
import { placeTime } from './place-time.js';
import { linSample } from './data/lin-sample.js';
import { displayName } from '../p13/person.js';
import { fengshuiPage, layersPage, profilesPage, questionCardsPage, ritualTools } from '../p13/pages.js';
import { canAddProfile, deleteProfile, profiles, questionCards, saveProfile, saveQuestionCard } from '../p13/store.js';
import { createWuxingAudio } from '../p13/wuxing-audio.js';
import { phaseWeights } from '../divination/dayun.js';
import { masters } from './data/masters-placeholder.json';
import morning from './assets/s3-shanju-morning.png';
import hangu from './assets/scene-hangu.jpg';
import butterfly from './assets/scene-butterfly.jpg';
import luofu from './assets/scene-luofu.jpg';
import lake from './assets/bg-ink-lake.jpg';
import stars from './assets/bg-ink-stars.jpg';
import bamboo from './assets/bg-ink-bamboo.jpg';
import peak from './assets/bg-ink-peak.jpg';
import incense from './assets/bg-ink-incense.jpg';

const portraits = Object.values(import.meta.glob('./assets/masters/avatar-*.jpg', {
  eager: true, import: 'default', query: '?url',
}));
const portrait = (entry) => portraits[masters.indexOf(entry)];

const root = document.querySelector('#platform');
const params = new URLSearchParams(location.search);
let language =
  params.get('lang') || localStorage.getItem('daora-lang') || (navigator.language.startsWith('en') ? 'en' : 'zh-Hans');
if (!['en', 'zh-Hans', 'ar-XA'].includes(language)) language = 'zh-Hans';
const connectLink = () =>
  `<a class="quiet" href="shifu.html?role=client&lang=${language}&room=demo#hub">${tr('师傅连线中枢', 'Master Connect')}</a>`;
const key = 'daora-platform-v1';
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem(key) || '{}') || {};
} catch {
  // Ignore an incomplete local record from an earlier preview.
}
const state = {
  input: saved.input ?? null,
  result: saved.result ?? null,
  history: saved.history ?? [],
  tab: 'chart',
  alternate: false,
  reading: 2,
  nominal: language === 'zh-Hans',
  monochrome: false,
  masterFilters: { language: '', price: '', sort: 'recommended', today: false },
  question: '',
  category: '事业',
  values: [],
  statement: false,
  tool: '',
  reduced: localStorage.getItem('daora-motion') === 'reduce',
  tour: 0,
  ritualDone: false,
  listeningDone: false,
};
const persist = () =>
  localStorage.setItem(key, JSON.stringify({ input: state.input, result: state.result, history: state.history }));
const route = () => (location.hash.slice(1) || '/').split('?')[0].replace(/\/$/, '') || '/';
const query = () => new URLSearchParams([...params, ...new URLSearchParams(location.hash.split('?')[1] || '')].reverse());
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => state.reduced || motion.matches || query().get('motion') === 'reduce';
const selected = (value, current) => (value === current ? 'selected' : '');
const checked = (value) => (value ? 'checked' : '');
const link = (path, label, style = 'button') => `<a href="#${path}" class="${style}">${label}</a>`;
const head = (title, content) => {
  const path = route();
  const plate = entryPlates[path];
  const view = query().get('view');
  const resultView = (path === '/divination' && (['lot-reading', 'plum-reading'].includes(view) || query().get('result') === '1')) ||
    (path === '/tongling' && (state.listeningDone || query().get('after') === '1')) ||
    (path === '/ritual' && (state.ritualDone || query().get('done') === '1'));
  if (plate && resultView) {
    const [image, place, seal] = plate;
    return `<main id="main" class="tool-result" data-tool="${path.slice(1)}" style="--scene:url('${image}')">
    <div class="result-colophon"><span>${title}</span><small>${t(`entry.${place}.name`)}</small><i aria-hidden="true">${seal}</i></div>
    <section class="paper result-card">${content}</section></main>`;
  }
  if (plate && !resultView && !['tool', 'lots', 'lot-reading', 'plum-reading'].includes(view)) {
    const [image, place, seal] = plate;
    const cta = path === '/ritual' && !english ? '开始今日仪式 →' : t(`entry.${place}.cta`);
    const entryTitle = path === '/ask' && !english ? t('nav.oneQuestion') : title;
    const stamp = `<span class="seal" aria-hidden="true">${seal}</span>`;
    return `<main id="main" class="tool-page">${path === '/ask' ? flowSteps(0) : ''}<header class="tool-entry" style="--scene:url('${image}')">
      <div class="entry-copy"><span class="entry-line" aria-hidden="true"></span><div class="entry-script">
      <h1>${english ? `<span>${title}</span>${stamp}` : entryTitle}</h1><p class="eyebrow">${t(`entry.${place}.name`)}</p><p>${t(`entry.${place}.line`)}</p></div>${english ? '' : stamp}</div>
      <button class="entry-cta" data-action="open-tool">${cta}</button></header>
      </main>`;
  }
  if (path === '/divination') return `<main id="main" class="divination-tool" tabindex="-1"><h1>${title}</h1><div id="tool-content">${content}</div></main>`;
  const index = ['/ask', '/ask/cast', '/ask/hexagram', '/ask/reading', '/ask/masters'].indexOf(path);
  if (index >= 0) return `<main id="main" class="flow-step" data-step="${index + 1}" style="--flow-landscape:url('${lake}')">
    ${flowSteps(index)}<div class="flow-colophon" aria-hidden="true"><div><span>${t('nav.oneQuestion')}</span><small>${t('entry.lake.name')}</small></div><i>问</i></div>
    <div class="flow-content">${index === 0 ? `<p class="eyebrow">${t('nav.oneQuestion')} · ${t('entry.lake.name')}</p>` : ''}
    <h1>${title}</h1>${content}</div></main>`;
  return `<main id="main"${path === '/masters' ? ` style="--directory-lake:url('${lake}')"` : ''}><h1>${title}</h1>${content}</main>`;
};
const flowSteps = (current) => `<ol class="flow-steps" aria-label="${tr('一事一问步骤', 'One Question steps')}">
  ${[['写下问题', 'Ask'], ['摇卦', 'Cast'], ['卦象与卦意', 'Hexagram'], ['AI 解卦', 'AI reading'], ['找真人解卦', 'Practitioners']]
    .map(([zh, en], index) => `<li ${current === index ? 'aria-current="step"' : ''}>${['①','②','③','④','⑤'][index]} ${tr(zh,en)}</li>`).join('')}</ol>`;
const categories = [['事业', 'Work'], ['感情', 'Relationships'], ['出行', 'Travel'], ['家宅', 'Home'], ['学业', 'Study'], ['其他', 'Other']];
const book = (no) => sharedTerms.hexagrams[no - 1];
const hexName = (no) => tr(book(no).full_name, book(no).name_en);
const verse = (value) => html(value?.replaceAll('灾', '…'));
const gentleVerse = (value) => html(value?.replace(/大凶|[凶灾祸]|破财/g, '…'));
const entryPlates = {
  '/ask': [lake, 'lake', '问'],
  '/chart': [stars, 'stars', '盘'],
  '/divination': [bamboo, 'bamboo', '卜'],
  '/tongling': [peak, 'peak', '灵'],
  '/ritual': [incense, 'incense', '仪'],
};
const help = (method, topic = '') =>
  link(
    mastersLink(method, topic, route().slice(1), route() === '/ask/reading' ? String(cast?.base.no ?? '') : ''),
    tr('找师傅聊聊', 'Talk with a practitioner'),
    'quiet',
  );
const presets = {
  lin: linSample,
  chen: {
    preset: 'chen',
    date: '1995-02-04',
    time: '15:19',
    place: 'Shanghai',
    placeZh: '上海',
    timeZone: 'Asia/Shanghai',
    longitude: 121.4737,
    gender: '男',
  },
};
let draft = state.input;
let timer;
let cast;
let castMeta;
const activeReadingKey = 'daora-active-reading';
function restoreReading(entry) {
  const restored = liuyao(entry.values, entry.wall);
  state.question = entry.question;
  state.category = entry.category ?? '';
  state.values = [...entry.values];
  cast = restored;
  castMeta = { wall: entry.wall, timeZone: entry.timeZone, ziRollover: entry.ziRollover, engine: entry.engine };
}
try {
  const activeReading = JSON.parse(sessionStorage.getItem(activeReadingKey));
  if (activeReading && typeof activeReading.question === 'string') restoreReading(activeReading);
} catch {
  // An unavailable or outdated session can start a new cast.
}
function rememberReading(record) {
  try {
    if (record) sessionStorage.setItem(activeReadingKey, JSON.stringify(record));
    else sessionStorage.removeItem(activeReadingKey);
  } catch {
    // The reading still works in memory when browser storage is unavailable.
  }
}
function readingRecord() {
  return { question: state.question, category: state.category, no: cast.base.no, values: [...state.values], ...castMeta };
}
let meihua;
let meihuaQuestion = '';
let armedTube;
let previousMotion;
let pendingTube;
let lotHold;

function figures(lines, moving = []) {
  return `<div class="figure" aria-hidden="true">${lines
    .map(
      (bit, i) =>
        `<span class="yao ${bit ? 'yang' : 'yin'}">${moving.includes(i + 1) ? `<i>${bit ? '○' : '×'}</i>` : ''}</span>`,
    )
    .join('')}</div>`;
}

function chrome(path) {
  const localize = (key, zh, en) => key ? t(key) : tr(zh, en);
  const bottom = journeyNavLinks(journeyNav.slice(0, 4), path, localize, '', true);
  const extra = journeyNavLinks(journeyNav.slice(4), path, localize);
  const links = journeyNavLinks(journeyNav, path, localize);
  const arrival = ['/', '/transition', '/welcome', '/birth'].includes(path);
  const current = journeyNav.find(([href]) => path === href || path.startsWith(href + '/'));
  return `<a class="skip-link" href="#main" data-action="main">${tr('跳到内容', 'Skip to content')}</a>
    <header class="top"><a class="brand" href="#/"><i aria-hidden="true">道</i> DAORA</a>
    <nav aria-label="${tr('主导航', 'Main navigation')}">${links}</nav>
    ${current ? `<span class="mobile-current">${localize(...current.slice(1, 4))}</span>` : ''}
    ${arrival ? '' : `<details class="mobile-menu"><summary aria-label="${tr('菜单', 'Menu')}">☰</summary><nav aria-label="${tr('移动导航', 'Mobile navigation')}">${links}</nav></details>`}
    <button class="journey-language" data-action="language">${arrival ? tr('中 / EN', 'EN / 中') : tr('EN', '中文')}</button></header>
    ${arrival || path === '/world' ? '' : `<nav class="bottom-nav" aria-label="${tr('快捷导航', 'Quick navigation')}">${bottom}
      <details class="mobile-more"><summary><span aria-hidden="true">⋯</span>${tr('更多', 'More')}</summary><div>${extra}</div></details></nav>`}`;
}

function wayfinding(path) {
  if (['/', '/welcome', '/transition', '/birth'].includes(path)) return '';
  return `<div class="wayfinding${path === '/space' ? ' space-wayfinding' : ''}">${link('/space', `← ${t('nav.back')}`, 'quiet')}
    <button class="realm-trigger" data-action="realm">${t('nav.realmMap')}${realmDiagram}</button></div>`;

}

function inputFor(data) {
  const [year, month, day] = data.date.split('-').map(Number);
  const [hour, minute] = (data.time || '').split(':').map(Number);
  return { ...data, year, month, day, hour, minute, xinjiang: data.timeZone === 'Asia/Urumqi' };
}

function capture(form) {
  const fields = new FormData(form);
  const selection = pickedPlace(form);
  return {
    name: fields.get('name'),
    preset: form.dataset.birthPreset || undefined,
    date: fields.get('date'),
    time: form.elements.time.value,
    place: fields.get('place'),
    placeZh: fields.get('placeZh'),
    birthPlace: selection,
    timeZone: fields.get('timeZone').trim() || selection?.tz || '',
    longitude: fields.get('longitude') === '' ? null : Number(fields.get('longitude')),
    dstChoice: fields.get('dstChoice'),
    gender: fields.get('gender'),
    xinjiangClock: fields.get('xinjiangClock') || draft?.xinjiangClock,
    unknownTime: fields.has('unknownTime'),
    useTrueSolar: fields.has('useTrueSolar'),
    ziRule: fields.get('ziRule'),
  };
}

function samplePlace(data) {
  const beijing = data.preset === 'lin';
  return {
    mode: 'city', cityId: beijing ? '1816670' : '1796236',
    name: data.place, zh: data.placeZh, tz: data.timeZone, lon: data.longitude,
    lat: beijing ? 39.9042 : 31.2304, countryCode: 'CN', countryName: 'China', countryZh: '中国',
    regionCode: beijing ? '22' : '23', regionName: data.place, regionZh: data.placeZh,
  };
}

function welcomeFormData() {
  const review = query().get('state');
  const sample = { ...linSample, birthPlace: samplePlace(linSample), name: tr('示例·林小姐', 'Example · Ms Lin') };
  if (review === 'empty') return {};
  if (['filled', 'error', 'unknown'].includes(review) && !state.statement) {
    return { ...sample, ...(review === 'error' ? { birthPlace: null, place: '', placeZh: '', timeZone: '' } : {}), unknownTime: review === 'unknown' };
  }
  return draft ?? sample;
}

function welcome() {
  const review = query().get('state');
  // The statement now lives on /birth beside the chart; ?state=statement keeps the old review still.
  const showStatement = review === 'statement';
  if (showStatement) return `<main id="main" class="scene welcome" style="--scene:url('${morning}')">${statement(review === 'statement')}</main>`;
  const formData = welcomeFormData();
  const { date, time, place, placeZh, timeZone, longitude, gender, unknownTime, useTrueSolar, ziRule } = formData;
  return `<main id="main" class="scene welcome" style="--scene:url('${morning}')">
    <section class="paper welcome-card"><p class="eyebrow">WELCOME</p><h1>${tr('树洞 · 清静空间 · 真人咨询', 'Reflection · Quiet space · Consultation')}</h1>
    <div class="welcome-hairline" aria-hidden="true"></div><p class="welcome-helper">${t('welcome.lead')}</p>
    <form id="birth-form" class="form-grid" data-birth-preset="${html(formData.preset)}" novalidate>
      <label class="wide">${t('welcome.nickname')}<input name="name" maxlength="60" value="${html(formData.name)}"></label>
      <fieldset class="birth-date-time wide"><legend>${tr('出生日期 · 时辰', 'Birth date · Time')}</legend>
      <span class="birth-display"><input name="date" type="date" aria-label="${tr('出生日期', 'Birth date')}" min="1800-01-01" max="2099-12-31" required value="${html(date)}"><span aria-hidden="true"></span></span>
      <span class="birth-display"><input name="time" type="time" aria-label="${tr('出生时间', 'Birth time')}" value="${html(time)}" ${unknownTime ? 'disabled' : 'required'}><span aria-hidden="true"></span></span></fieldset>
      <fieldset class="birth-gender wide" aria-describedby="birth-gender-note birth-gender-error">
        <legend>${tr('性别', 'Sex (for the chart)')}</legend>
        <div class="birth-gender-options">${[['男', 'Male'], ['女', 'Female']].map(([value, label]) =>
          `<label><input type="radio" name="gender" value="${value}" required ${checked(gender === value)}><span>${tr(value, label)}</span></label>`
        ).join('')}</div>
        <p class="muted" id="birth-gender-note">${tr('用于大运顺逆和紫微排布，资料只保存在此浏览器。', 'This sets the direction of the traditional luck cycles and the Zi Wei layout. Your details stay in this browser.')}</p>
        <p id="birth-gender-error" aria-live="polite"></p>
      </fieldset>
      <div id="xinjiang" class="wide"></div>
      <label class="wide check"><input name="unknownTime" type="checkbox" ${checked(unknownTime)}> ${t('welcome.unknownTime')}</label>
      ${placePicker(formData.birthPlace, tr(placeZh || place, place))}
      <input type="hidden" name="place" value="${html(place)}"><input type="hidden" name="placeZh" value="${html(placeZh)}">
      <div class="wide" id="birth-clock" hidden aria-live="polite"></div>
      <details class="wide welcome-settings"><!-- Engine controls are available for unusual birth times. --><summary>${tr('排盘设置', 'Chart settings')}</summary><div class="form-grid"><label class="wide">${tr('时区（IANA）', 'Time zone (IANA)')}<input name="timeZone" value="${html(timeZone)}" placeholder="Europe/London"></label>
      <label>${tr('经度', 'Longitude')}<input name="longitude" type="number" min="-180" max="180" step="any" value="${html(longitude)}"></label>
      <label class="wide check"><input name="useTrueSolar" type="checkbox" ${checked(useTrueSolar)}> ${tr('真太阳时', 'Local solar time')}</label>
      <label class="wide">${tr('子时规则', 'Late-night hour rule')}<select name="ziRule"><option value="same_day">${tr('晚子时不换日', 'Day changes at midnight')}</option>
      <option value="next_day" ${selected('next_day', ziRule)}>${tr('子时换日', 'Day changes at 23:00')}</option></select></label>
      </div></details>
      <div class="wide" id="clock-settings"></div>
      <div class="wide" id="birth-preview" aria-live="polite"></div>
      <button class="primary wide" type="submit">${state.result ? tr('保存生辰', 'Save birth details') : tr('进入我的空间', 'Enter My Space')}</button>
      <small class="muted wide privacy">${t('welcome.privacy')} · ${tr('保存在此浏览器。', 'Stored on this browser.')}</small>
    </form><div class="actions sample-controls">
    <button data-preset="lin">${tr('示例 · 林小姐', 'Example · Ms Lin')}</button>
    <button data-preset="chen">${tr('示例 · 陈先生', 'Example · Mr Chen')}</button></div></section></main>`;
}

function updateBirth() {
  const form = document.querySelector('#birth-form');
  if (!form) return null;
  const time = form.elements.time;
  time.disabled = form.elements.unknownTime.checked;
  time.required = !time.disabled;
  const date = form.elements.date;
  const [year, month, day] = date.value.split('-').map(Number);
  const dateDisplay = date.value && tr(`${year}年${month}月${day}日`, date.value);
  date.nextElementSibling.textContent = dateDisplay;
  time.nextElementSibling.textContent = time.disabled ? '' : time.value;
  const data = capture(form);
  const xinjiang = document.querySelector('#xinjiang');
  if (data.timeZone === 'Asia/Urumqi') {
    if (!xinjiang.firstElementChild)
      xinjiang.innerHTML = `<label>${tr('新疆常用北京时间登记。此记录用：', 'Birth records in Xinjiang are usually kept in Beijing time. This record uses:')}
      <select name="xinjiangClock"><option value="beijing">${tr('北京时间（UTC+8）', 'Beijing time (UTC+8)')}</option>
      <option value="local" ${selected('local', data.xinjiangClock)}>${tr('新疆时间（UTC+6）', 'Xinjiang time (UTC+6)')}</option></select></label><small class="muted"></small>`;
    xinjiang.querySelector('small').textContent = data.useTrueSolar
      ? ''
      : tr(
          '与东经 120° 相差约两小时，可以试试真太阳时。',
          'The longitude differs from 120°E by roughly two hours. You can try local solar time.',
        );
  } else xinjiang.innerHTML = '';
  const preview = document.querySelector('#birth-preview');
  const clock = document.querySelector('#clock-settings');
  const clockLine = document.querySelector('#birth-clock');
  clockLine.hidden = true;
  updatePlaceSummary(form);
  if (!data.date || !data.place || !data.timeZone || (!data.unknownTime && !data.time)) {
    preview.textContent = '';
    clock.innerHTML = '';
    return null;
  }
  if (data.useTrueSolar && data.longitude === null) {
    preview.textContent = tr('请填写出生地经度。', 'Please enter the birthplace longitude.');
    return null;
  }
  try {
    const live = capture(form);
    const result = computeMingpan(inputFor({ ...live, dstChoice: live.dstChoice || draft?.dstChoice }));
    if (result.status === 'ambiguous') {
      if (!clock.querySelector('select'))
        clock.innerHTML = `<label>${tr('这段时钟读数出现过两次。', 'The clock showed this time twice.')}
        <select name="dstChoice"><option value="unknown">${tr('不确定 · 按第一次读法排 · 可改', 'Unsure · Use the first reading for now')}</option>
        <option value="earlier">${tr('第一次', 'First reading')}</option><option value="later">${tr('第二次', 'Second reading')}</option></select></label><p></p>`;
      if (!data.dstChoice && draft?.dstChoice) clock.querySelector('select').value = draft?.dstChoice;
      clock.querySelector('p').textContent = clockReassurance(result, english);
    } else if (result.status === 'nonexistent') {
      clock.innerHTML = `<p>${tr(gapCopy.zh, gapCopy.en)} ${clockReassurance(result, english)}</p>`;
    } else clock.innerHTML = '';
    updatePlaceSummary(form, data.unknownTime || result.status === 'nonexistent' ? null : result);
    const conversion = placeTime({ ...live, place: [live.placeZh || live.place, live.place] }, result);
    clockLine.innerHTML = `
      ${conversion ? `<div>${html(tr(conversion.zh, conversion.en))}</div>` : ''}
      ${conversion && data.useTrueSolar && result.solar ? `<div>${tr('真太阳时', 'Local solar time')} ${result.solar.slice(11)}</div>` : ''}
      ${conversion?.chinaDst ? `<div>${tr('当时中国实行夏令时，已按标准时 UTC+8 换算。', 'China observed daylight saving time then. Beijing time is shown at UTC+8.')}</div>` : ''}`;
    clockLine.hidden = !conversion;
    preview.innerHTML = `<small>${t('welcome.pillarsPreview')}</small><div class="welcome-pillars">${Object.values(result.chart.pillars).map((value, index) => `<div><small>${tr(['年','月','日','时'][index], ['Year','Month','Day','Hour'][index])}</small><strong>${ganzhi(value)}</strong></div>`).join('')}</div>`;
    return result;
  } catch {
    preview.textContent = tr('请检查出生日期、时间和时区。', 'Check the birth date, time and time zone.');
    return null;
  }
}

const stories = [
  [
    hangu,
    '函谷关 · 紫气东来',
    'Hangu Pass · Purple qi in the east',
    '老子西游，关令尹喜望见有紫气浮关，而老子果乘青牛而过也。',
    '汉·刘向《列仙传》（《史记·老子韩非列传》司马贞《索隐》引）',
    'Liu Xiang, Biographies of the Immortals, cited in the Records of the Grand Historian commentary',
    'At the pass, purple qi rose in the east; Laozi rode a green ox through, and left five thousand words on the Way.',
  ],
  [
    butterfly,
    '庄周梦蝶',
    'Zhuang Zhou and the butterfly',
    '昔者庄周梦为胡蝶，栩栩然胡蝶也，自喻适志与！不知周也。俄然觉，则蘧蘧然周也。不知周之梦为胡蝶与，胡蝶之梦为周与？周与胡蝶，则必有分矣。此之谓物化。',
    '《庄子·齐物论》',
    'Zhuangzi, Equalising Things',
    'Once Zhuang Zhou dreamed he was a butterfly… On waking he could not tell which had dreamed the other.',
  ],
  [
    luofu,
    '葛洪 · 罗浮山',
    'Ge Hong · Mount Luofu',
    '非欲为荣，以有丹耳。…至广州，刺史邓岳留不听去，洪乃止罗浮山炼丹。',
    '《晋书》卷七十二《葛洪传》',
    'Book of Jin, volume 72, Biography of Ge Hong',
    'Not for honour, but for the elixir — Ge Hong stayed at Mount Luofu to refine the work.',
  ],
];
function dailyIndex() {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}
function world() {
  const scenes = ['hangu', 'butterfly', 'luofu'];
  const requested = scenes.indexOf(query().get('scene'));
  const index = requested < 0 ? dailyIndex() % scenes.length : requested;
  const [image, zh, en, quote, source, sourceEn, line] = stories[index];
  const practice = [
    ['关前一息', '松开肩膀，缓缓呼吸一分钟，给心里的问题留一点空白。', 'Let your shoulders soften. Breathe slowly for one minute.'],
    ['梦蝶一息', '静坐一分钟，让念头来去，如蝶飞过，不急着分辨。', 'Sit quietly for one minute. Let each thought pass like a butterfly.'],
    ['抱朴一息', '静坐一分钟，如守一炉不急之火：脊背松、呼吸匀，无求得荣。', 'Sit quietly for one minute. Soften your back and breathe evenly.'],
  ][index];
  const places = [
    ['jing', '静', '静下来', 'Quiet practice', '/ritual'],
    ['kan', '看', '看见自己', 'See yourself', '/chart'],
    ['yang', '养', '滋养自己', 'Look inward', '/tongling'],
  ];
  return `<main id="main" class="world-main"><div id="world" data-scene="${scenes[index]}">
    <img class="bg" src="${image}" alt=""><div class="vignette"></div>
    <p class="today">${tr('今日之境', 'Today’s realm')} · <strong>${tr(zh, en)}</strong></p>
    ${places.map(([position, glyph, label, translation, href]) => `<a class="place p-${position}${position === ['jing', 'kan', 'yang'][index] ? ' active' : ''}" href="#${href}">
      <span class="glyph" aria-hidden="true">${glyph}</span><span class="label">${tr(label, translation)}</span></a>`).join('')}
    <article class="story"><p class="kicker">${tr('今日故事', 'Today’s story')}</p><h1>${tr(zh, en)}</h1>
    <p class="zh" lang="zh-Hans">${quote}</p><p class="quote">${tr(source, sourceEn)}</p><p class="en" lang="en">${line}</p>
    <div class="practice"><button class="tag" data-timer="60">${tr(practice[0], 'One minute')}</button>
    <div class="txt">${tr(practice[1], practice[2])}<span id="timer" role="status"></span></div></div>
    ${link('/masters?from=world', tr('需要人时 · 找师傅', 'Talk with a practitioner'), 'story-shifu')}
    </article>
    ${journeyGuide(tr('葫芦导引', 'Hulu guide'), tr('慢慢走，先看看今日之境。', 'Take your time exploring today’s realm.'))}
    <div class="myspace">${link('/space', tr('进入我的空间', 'Enter My Space'), 'door')}<span class="hint">${tr('三处是世间的地方', 'Three places to pause')}</span></div>

  </div></main>`;
}
function mastersLink(method = '', topic = '', from = '', ref = '') {
  return '/masters?' + new URLSearchParams({ shushu: method, topic, from, ref });
}
const demoSpaceChart = computeMingpan(inputFor(linSample)).chart;
const seenFortunes = new Set();
let sheetTrigger;
let guideTimer;
let tourTimer;
const guide = () => root.querySelector('.space-guide');
const sheet = () => root.querySelector('#space-sheet');

function syncSheetFade(container) {
  if (!container) return;
  if (!container.dataset.fadeBound) {
    container.dataset.fadeBound = '1';
    const sync = () => syncSheetFade(container);
    container.addEventListener('scroll', sync, { passive: true });
    if (typeof ResizeObserver === 'function') new ResizeObserver(sync).observe(container);
  }
  const leftover = container.scrollHeight - container.clientHeight - container.scrollTop;
  container.classList.toggle('sheet-overflow', container.scrollHeight > container.clientHeight + 8);
  container.classList.toggle('sheet-end', leftover <= 12);
}

function showSpaceSheet(name, trigger) {
  const container = sheet();
  if (!container || root.querySelector('dialog[open]')) return;
  clearTimeout(guideTimer);
  const previous = sheetTrigger;
  sheetTrigger = name ? trigger : null;
  container.hidden = !name;
  container.dataset.active = name || '';
  const stage = container.closest('.space-stage');
  if (stage) {
    if (name) stage.setAttribute('data-sheet-open', '');
    else stage.removeAttribute('data-sheet-open');
  }
  for (const section of container.querySelectorAll('[data-sheet]')) {
    section.hidden = section.dataset.sheet !== name;
  }
  container.scrollTop = 0;
  syncSheetFade(container);
  for (const control of root.querySelectorAll('[aria-controls="space-sheet"]')) {
    control.setAttribute('aria-expanded', String(control === sheetTrigger));
    control.classList.toggle('on', control === sheetTrigger && Boolean(control.dataset.feature));
  }
  if (!name && container.contains(document.activeElement)) previous?.focus();
  const low = name === 'rhythm' && container.closest('main').dataset.day === 'low';
  moveGuide(guide(), low ? trigger : name ? trigger : null, '', low ? 'burst' : 'point');
}

function openFeature(button) {
  if (root.querySelector('dialog[open]')) return;
  root.querySelector('#feature-intro').innerHTML = featureIntro(button.dataset.feature);
  showSpaceSheet('intro', button);
}

function playFortuneMotion() {
  const stage = sheet().closest('main');
  stage.querySelector('.fortune-motion').innerHTML = fortuneMotion(stage.dataset.day);
}

function initialSpace(day, firstFortune) {
  const review = query();
  const intro = root.querySelector(`[data-feature="${CSS.escape(review.get('intro') || '')}"]`);
  const phase = review.get('wuxing');
  const stage = sheet().closest('main');
  const show = (name, action) => showSpaceSheet(name, root.querySelector(`[data-action="${action}"]`));
  if (intro) openFeature(intro);
  else if (review.get('draw') === '1') show('draw', 'draw');
  else if (phase === 'a' || phase === 'b') {
    stage.dataset.wuxing = phase;
    show('phase', 'element-room');
  } else if (firstFortune) {
    if (day !== 'normal') show('rhythm', 'rhythm');
    playFortuneMotion();
  }
  const chapter = Number(review.get('tour'));
  if ([1, 2, 3].includes(chapter)) {
    state.tour = [0, 5, 6][chapter - 1];
    showTour();
  } else if (!localStorage.getItem('daora-tour-seen') && !['day', 'intro', 'draw', 'wuxing'].some((key) => review.has(key))) {
    state.tour = 0;
    tourTimer = setTimeout(showTour, day === 'normal' ? 400 : 2550);
  }
}

const readingGuideText = () => tr('读到贴近你的地方，可以停一停。', 'Pause wherever something speaks to your question.');
function ask(path) {
  if (path === '/ask')
    return head(
      tr('心里想着一件事，写下来', 'Write down one thing on your mind'),
      `<form id="question-form">
    <p>${tr('一次只问一件事，尽量说具体。', 'Ask one question at a time and make it specific.')}</p>
    <label><span class="sr-only">${tr('写下一件想问的事', 'Write one question')}</span>
    <textarea required name="question" maxlength="60">${html(state.question)}</textarea></label>
    <div class="question-meta"><small>${tr('例：这段关系要不要继续？ · 这周出行顺利吗？', 'Examples: Should I continue this relationship? How should I plan this week’s trip?')}</small><small id="question-count">${state.question.length} / 60</small></div>
    <fieldset class="question-categories"><legend class="sr-only">${tr('类别', 'Category')}</legend>
    ${categories
      .map(([zh, en]) => `<label><input type="radio" name="category" value="${zh}" ${checked(state.category === zh)}><span>${tr(zh, en)}</span></label>`).join('')}</fieldset>
    <div class="question-footer"><button type="submit" class="primary">${tr('静心三息，开始摇卦 →', 'Take three breaths, then cast →')}</button>
    <small class="muted">${tr('免费 · 问题只留在这台浏览器。', 'Free · Your question stays in this browser.')}</small></div></form>`,
    );
  if (path === '/ask/cast') {
    const lineNames = tr(['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'], ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Top']);
    const lineType = tr(['老阴', '少阳', '少阴', '老阳'], ['Changing yin', 'Yang', 'Yin', 'Changing yang']);
    const coins = Array.from({ length: 3 }, (_, index) => `<span><svg viewBox="0 0 96 96" aria-hidden="true">
      <defs><radialGradient id="coin-${index}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#E8C27E"/><stop offset=".5" stop-color="#B0823F"/><stop offset="1" stop-color="#5d3f1c"/></radialGradient></defs>
      <path fill-rule="evenodd" fill="url(#coin-${index})" d="M48,1a47,47 0 1,0 .01,0Z M37.44,37.44h21.12v21.12H37.44Z"/>
      <circle cx="48" cy="48" r="43" fill="none" stroke="#3a2610" stroke-width="1.4"/>
      <rect x="34.44" y="34.44" width="27.12" height="27.12" fill="none" stroke="#3a2610"/>
      <text x="48" y="27">天</text><text x="48" y="82">下</text><text x="75" y="54">太</text><text x="21" y="54">平</text>
      </svg></span>`).join('');
    return head(
      tr('摇卦', 'Cast the hexagram'),
      `<div class="cast-layout"><section class="cast-desk">
      <p class="cast-count">${state.values.length === 6 ? tr('六爻已成', 'Six lines cast') : tr(`第 ${state.values.length + 1} 掷 / 共 6 掷`, `Cast ${state.values.length + 1} of 6`)}</p>
      <p>${tr('按下方按钮，也可以手动录入。', 'Press the button below or enter a line manually.')}</p>
      <div class="coins" aria-hidden="true">${coins}</div>
      ${state.values.length < 6
        ? `<button class="primary" data-action="coin">${tr('掷三枚铜钱', 'Toss three coins')}</button>
        <div class="actions cast-manual" aria-label="${tr('手动录入', 'Manual line values')}">${[6, 7, 8, 9].map((i) => `<button data-line="${i}">${i}</button>`).join('')}</div>`
        : `<button class="primary" data-action="finish-cast">${tr('看卦象', 'See the hexagram')}</button>`}
      <p class="muted">${tr('三枚方孔钱 · 字为三，背为二 · 爻由下往上', 'Three square-hole coins · Inscription side counts as three, reverse as two · Bottom first')}</p></section>
      <section class="paper cast-panel"><p class="eyebrow">${tr('卦象 · 由下往上', 'Hexagram · bottom first')}</p>
      <ol class="cast-lines">${lineNames.map((name, index) => {
        const value = state.values[index];
        return `<li><span>${name}</span><i class="yao ${value === undefined ? 'empty' : value % 2 ? 'yang' : 'yin'}" aria-hidden="true"></i><span>${value === undefined ? '' : lineType[value - 6]}</span></li>`;
      }).join('')}</ol><p class="muted">${tr('每一掷落定，就从底下添一爻。', 'Each toss adds a line from the bottom.')}</p></section></div>`,
    );
  }
  if (!cast) return head(t('nav.oneQuestion'), link('/ask', tr('开始一事一问', 'Start One Question')));
  if (path === '/ask/masters') return directory(true);
  const base = book(cast.base.no);
  const rules = readingRules(cast);
  const quoteFor = ({ no, index }) => verse(index === undefined ? book(no).guaci : book(no).yaoci[index]);
  const languageKey = english ? 'en' : 'zh-Hans';
  if (path === '/ask/reading') {
    const category = categories.find(([zh]) => zh === state.category);
    const response = read({
      question: state.question,
      category: category ? category[english ? 1 : 0] : '',
      cast,
      rules,
      lang: languageKey,
      nameFor: (hex) => hexName(hex.no),
    });
    const fromGrove = query().get('from') === 'grove';
    return head(
      tr('AI 解卦', 'AI reading'),
      `<article class="paper ai-card">${readingContent(response, state.question, figures, fromGrove ? gentleVerse : verse, { gentle: fromGrove })}
      ${detailView(hexagramDetail(cast, { lang: languageKey, nameFor: (hex) => hexName(hex.no) }))}
      <p class="muted">${t('ask.ai.disclaimer')}</p>
      <div class="actions">${fromGrove ? link(mastersLink('六爻', state.category, 'divination', cast.base.no), tr('找师傅聊聊', 'Talk with a practitioner')) : link('/ask/masters', tr('找真人师傅，再听听', 'Hear from a practitioner'))}
      <button data-action="save-reading">${tr('保存这次解卦', 'Save this reading')}</button>
      ${link('/ask', tr('再问一件事', 'Ask another question'), 'quiet')}
      ${fromGrove ? link('/divination', tr('回到竹林', 'Back to the bamboo grove'), 'quiet') : link('/space', t('nav.back'), 'quiet')}</div>
      <div class="reading-guide">${journeyGuide(tr('葫芦导引', 'Hulu guide'), readingGuideText(), 'idle', true)}</div></article>`,
    );
  }
  const trigram = (name, label, labelEn) => {
    const item = TRIGRAMS[name];
    return `<span>${tr(label, labelEn)} ${item.symbol} ${tr(item.name, item.en)}</span>`;
  };
  return head(
    tr('卦象与卦意', 'Hexagram and meaning'),
    `<div class="hexagram-layout"><section class="hexagram-diagram">
    <div class="figure-pair">${[[cast.base, tr('本卦', 'Original hexagram'), cast.moving], [cast.changed, tr('之卦', 'Changed hexagram'), []]]
      .filter(([hex]) => hex)
      .map(([hex, label, marks]) => `<div><p class="eyebrow">${label}</p><h2>${hexName(hex.no)}</h2>${figures(hex.lines, marks)}</div>`).join('')}</div>
    <div class="trigram-captions">${trigram(cast.base.upper, '上卦', 'Upper')}${trigram(cast.base.lower, '下卦', 'Lower')}</div>
    <p>${english ? 'Hexagram ' + base.no : '第' + base.no + '卦'} · ${cast.moving.length ? tr('变爻', 'Changing lines') + ' ' + cast.moving.join(' · ') : tr('六爻皆少，无变爻', 'No changing lines')}</p></section>
    <div class="hexagram-inscription" aria-hidden="true"><span>${verse(base.guaci)}</span><i>${verse(base.guaci.split('：')[0])}</i></div>
    <article class="paper hexagram-reading">
    <p class="eyebrow">${tr('你得到的卦', 'Your hexagram')}</p><h2>${hexName(base.no)}</h2>
    <blockquote lang="zh-Hans"><small>${tr('卦辞 · 《周易》', 'Judgement · Book of Changes')}</small>${verse(base.guaci)}<small>${tr('象曰', 'Image')}</small>${verse(base.daxiang)}</blockquote>
    <p class="eyebrow">${tr('卦意 · 白话', 'Plain-language meaning')}</p><p>${html(base.plain[languageKey])}</p>
    ${link('/ask/reading', tr('看看对你这件事怎么说 →', 'Continue to the reading'), 'button primary')}
    <details ${cast.moving.length ? 'open' : ''}><summary>${tr('朱熹读法', 'Zhu Xi’s reading method')}</summary>
    ${rules.primary.map((ref) => `<blockquote lang="zh-Hans">${quoteFor(ref)}</blockquote>`).join('')}
    ${rules.reference ? `<p>${t('bianyao.legend1')}</p><blockquote lang="zh-Hans">${quoteFor(rules.reference)}</blockquote>` : ''}
    <a href="${html(base.source_url)}">${tr('《周易》', 'Book of Changes')}</a>
    </details></article></div>`,
  );
}

const termLabelForMaster = (method) => tr(method,
  ({ 六爻: 'Six Lines', 梅花易数: 'Plum Blossom', 八字命盘: 'Four Pillars', 周易: 'Book of Changes' })[method] ?? 'Traditional practice');
function directory(recommended = false) {
  const method = query().get('shushu') || (recommended ? '六爻' : '');
  const today = (entry) => entry.availability === '今日可约';
  const video = (entry) => entry.online_video;
  const priceBands = { '25-35': [25, 35], '35-45': [35, 45], '45-60': [45, 60] };
  const topicsByMethod = {
    六爻: ['抉择', '事业', '感情'],
    梅花易数: ['抉择', '日常'],
    八字命盘: ['事业', '感情'],
    周易: ['抉择', '日常'],
  };
  const topics = ['抉择', '事业', '感情', '日常'];
  const topicEn = ['Decisions', 'Work', 'Relationships', 'Daily life'];
  const topic = state.masterFilters.topic ?? query().get('topic') ?? '';
  const offset = dailyIndex() % masters.length;
  const ordered = [...masters.slice(offset), ...masters.slice(0, offset)].sort(
    (a, b) => Number(b.methods.includes(method)) - Number(a.methods.includes(method)),
  );
  const matching = ordered.filter((entry) => entry.methods.includes(method));
  const filters = state.masterFilters;
  const band = priceBands[filters.price];
  const rows = recommended
    ? ordered.slice(0, 3)
    : (matching.length ? matching : ordered).filter(
        (entry) =>
          (!filters.language || entry.languages.includes(filters.language)) &&
          (!band || (entry.session.price_gbp >= band[0] && entry.session.price_gbp <= band[1])) &&
          (!topics.includes(topic) || entry.methods.some((method) => topicsByMethod[method]?.includes(topic))) &&
          (!filters.today || today(entry)) &&
          (!filters.video || video(entry)) &&
          (!filters.format || video(entry) === (filters.format === 'video')),
      );
  if (!recommended && filters.sort === 'price') rows.sort((a, b) => a.session.price_gbp - b.session.price_gbp);
  if (!recommended && filters.sort === 'availability') rows.sort((a, b) => Number(today(b)) - Number(today(a)));
  if (!recommended && filters.sort === 'rating') rows.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  const languageLabels = { zh: tr('普通话', 'Mandarin'), yue: tr('粤语', 'Cantonese'), en: 'English' };
  const facet = (name, title, options, current) => `<fieldset class="master-facet"><legend>${title}</legend>
    ${options.map(([value, label]) => `<button type="button" data-action="master-filter" data-filter="${name}" data-value="${value}" aria-pressed="${current === value}">${label}</button>`).join('')}
    </fieldset>`;
  const facets = recommended ? '' : `<form id="masters-filters" class="master-filter-rail">
    <details ${matchMedia('(min-width: 801px)').matches || state.masterFilterOpen ? 'open' : ''}>
      <summary>${tr('筛选', 'Filters')}</summary>
      <fieldset class="master-facet"><legend>${tr('术数', 'Methods')}</legend>
      ${['八字命盘', '六爻', '梅花易数', '周易'].map((value) => link(mastersLink(value === method ? '' : value, topic, query().get('from') || '', query().get('ref') || ''), termLabelForMaster(value), value === method ? 'button active' : 'button')).join('')}</fieldset>
      ${facet('topic', tr('问题类型', 'Topic'), topics.map((value, index) => [value, tr(value, topicEn[index])]), topic)}
      ${facet('language', tr('语言', 'Language'), Object.entries(languageLabels), filters.language)}
      ${facet('price', tr('价格 · 30 分钟', 'Price · 30 minutes'), Object.entries(priceBands).map(([value, [min, max]]) => [value, `£${min}–${max}`]), filters.price)}
      ${facet('format', tr('形式', 'Format'), [['video', tr('视频', 'Video')], ['voice', tr('语音', 'Voice')]], filters.format)}
      <label class="master-switch"><input role="switch" name="today" type="checkbox" ${checked(filters.today)}> ${tr('今日可约', 'Available today')}</label>
      <label class="master-switch"><input role="switch" name="video" type="checkbox" ${checked(filters.video)}> ${tr('有在线视频', 'Offers video calls')}</label>
      <button type="button" class="master-clear" data-action="clear-masters">${tr('清除筛选', 'Clear filters')}</button>
    </details>
      <select class="master-language-field" name="language" tabindex="-1" aria-label="${tr('语言', 'Language')}" aria-hidden="true"><option value=""></option>
        ${Object.entries(languageLabels).map(([value, label]) => `<option value="${value}" ${selected(value, filters.language)}>${label}</option>`).join('')}</select>
      <button type="submit" class="master-apply">${tr('应用筛选', 'Apply filters')}</button>
    </form>`;
  return head(
    recommended
      ? tr('想听听真人怎么说？', 'Would you like to hear from a practitioner?')
      : tr('找师傅', 'Practitioners'),
    `
    ${!recommended && query().get('from') === 'ask' ? flowSteps(4) : ''}
    ${recommended ? `<p class="master-flow-context">${tr('为你推荐 3 位示例师傅 · 以六爻为先', 'Three example practitioners · Six Lines first')}</p>` : ''}
    <div class="directory-layout ${recommended ? 'recommended' : ''}">${facets}<div>
    ${recommended ? '' : `<div class="directory-results"><h2>${method ? termLabelForMaster(method) : tr('全部师傅', 'All practitioners')} <small>${rows.length}${tr(' 位', ' practitioners')}</small></h2>
    <div class="directory-sort"><div class="actions">${[['recommended', '推荐', 'Recommended'], ['price', '价格低到高', 'Price: low to high'], ['rating', '评分', 'Rating'], ['availability', '可约时间', 'Availability']].map(([value, zh, en]) => `<button type="button" data-action="sort-masters" data-value="${value}" aria-pressed="${filters.sort === value}">${tr(zh, en)}</button>`).join('')}</div>
    <small>${tr('示例师傅 · 30 分钟咨询', 'Example practitioners · 30-minute sessions')}${topics.includes(topic) ? ` · ${tr(topic, topicEn[topics.indexOf(topic)])}` : ''}</small></div></div>`}
    ${rows.length ? '' : `<p>${tr('这组条件暂时没有示例。', 'There are no examples for these filters.')}</p>`}
    <div class="cards master-cards">${rows
      .map(
        (m) => `<article class="paper master-card">
      <header class="master-identity"><img class="master-seal" src="${portrait(m)}" alt=""><div>
      <h2>${tr(m.name_zh, m.name_pinyin)} ${english ? '' : `<small lang="en">${m.name_pinyin}</small>`}</h2>
      <span class="master-example">${tr('示例', 'Example')}</span>
      <span class="master-verified">${m.verified ? tr('认证', 'Verified') : tr('待认证', 'Verification pending')}</span></div></header>
      <p class="master-quote">“${html(m.one_line[english ? 'en' : 'zh-Hans'])}”</p>
      <p class="master-tags">${m.methods.map((method) => `<span>${termLabelForMaster(method)}</span>`).join('')}</p>
      <p class="master-meta">${tr('自述从业', 'Self-reported practice')} ${m.years_self_stated} ${tr('年', 'years')} · ${m.languages.map((id) => languageLabels[id]).join(' / ')}</p>
      <div class="master-meta"><span class="master-price">${tr('30 分钟', '30 minutes')} · £${m.session.price_gbp}${tr('（示例）', ' (example)')}</span>
      <span>${tr(m.availability, today(m) ? 'Available today' : m.availability === '本周' ? 'This week' : 'By appointment')}</span></div>
      <div class="master-card-actions"><button class="primary" data-action="booking" data-master="${m.id}">${tr('预约这位师傅', 'Book a session')}</button>
      <button data-action="master-detail" data-master="${m.id}">${tr('看看介绍', 'View profile')}</button></div></article>`,
      )
      .join('')}</div><div class="actions directory-footer">${recommended ? link('/masters', tr('查看全部师傅（6 位 · 示例）', 'View all practitioners (6 examples)') + ' →') + link('/ask/reading', tr('先不用，回到我的解卦', 'Return to my reading'), 'quiet') : ''}${connectLink()}</div></div></div>`,
  );
}

let fsSitting = '';
let incenseTimer = { minutes: 30, left: 0, timer: null };
let breathTimer = null;
let audio = null;
const usefulPhase = () => {
  const weights = phaseWeights(state.result?.chart ?? demoSpaceChart);
  return Object.keys(weights).find((key) => weights[key] === 2) || '土';
};
function other(path) {
  if (path === '/fengshui') return head(t('nav.divination'), fengshuiPage(fsSitting || query().get('sit') || ''));
  if (path === '/cards') return head(tr('问事卡', 'Question cards'), questionCardsPage(questionCards(localStorage), hexName));
  if (path === '/profiles') {
    const full = query().get('upgrade') === '1';
    return head(tr('档案库', 'Profile library'), profilesPage(profiles(localStorage), query().get('edit') || '', full));
  }
  if (path === '/chart/layers') {
    const value = query().get('date') || new Date().toISOString().slice(0, 10);
    const [year, month, day] = value.split('-').map(Number);
    return head(tr(`${birthLabel()} · 大运流年`, `${birthLabel()} · Cycles and flows`), layersPage(state.result?.chart ?? demoSpaceChart, { year, month, day }));
  }
  if (path === '/chart')
    return state.result && query().get('entry') !== '1'
      ? chartPage(state)
      : head(
          t('nav.chart'),
          `<section class="paper">${link('/welcome', tr('填写生辰资料', 'Enter birth details'))}</section>`,
        );
  if (path === '/divination') {
    const view = query().get('view');
    if (view === 'lot-reading') {
      const record = todayLot(localStorage);
      if (record) return head(tr('签 · 卦 · 梅花', 'Lots · coins · plum blossom'), lotReading(record, mastersLink('周易', '', 'divination', record.no)));
    }
    if ((view === 'plum-reading' && meihua) || query().get('result') === '1') {
      const result = query().get('result') === '1'
        ? meihuaByTime({ year: 2026, month: 11, day: 19, hour: 10, minute: 0 })
        : meihua;
      return head(tr('签 · 卦 · 梅花', 'Lots · coins · plum blossom'), plumReading(result, view === 'plum-reading' ? meihuaQuestion : '', {
        figures, verse: gentleVerse, hexName, masterHref: mastersLink('梅花易数', '', 'divination', result.base.no),
      }));
    }
    if (view === 'lots' || view === 'lot-reading') {
      return head(tr('摇签', 'Shake a lot'), lotRitual(todayLot(localStorage)));
    }
    return head(tr('签 · 卦 · 梅花', 'Lots · coins · plum blossom'), view === 'tool' || view === 'plum-reading' ? methodChooser() : '');
  }
  if (path === '/tongling' && (state.listeningDone || query().get('after') === '1'))
    return head(t('nav.tongling'), `<p class="eyebrow">${tr('静心感应 · 已完成', 'Quiet practice · Complete')}</p>
    <h1>${tr('致虚极，守静笃。', 'Make room for quiet and stay with it.')}</h1><p class="muted">${tr('——《道德经》第十六章', 'Tao Te Ching · Chapter 16')}</p>
    <p class="eyebrow">${tr('你刚才留意到的感受', 'What you noticed')}</p>
    <p>${query().get('after') === '1' ? tr('示例 · 心里那件事好像没那么急了，肩膀松了一点。', 'Example · It feels a little less urgent. My shoulders have softened.') : tr('给自己一点时间，留意此刻的感受。', 'Take a moment to notice how you feel.')}</p>
    <div class="result-followup"><p>${tr('如果想有人陪你，把这份感受慢慢说开，可以找一位师傅聊聊。', 'You can talk it through with a practitioner if you’d like company.')}</p>
    ${link(mastersLink('', '', 'tongling', 'quiet'), tr('看看静心师傅 →', 'Browse practitioners →'), 'quiet')}
    <button data-action="reset-result">${tr('回到云峰', 'Back to the cloud peak')}</button></div>`);
  if (path === '/ritual' && (state.ritualDone || query().get('done') === '1'))
    return head(t('nav.ritual'), `<h1><span class="ritual-seal" aria-hidden="true">成</span> ${tr('今日仪式 · 已完成', 'Today’s ritual is complete')}</h1>
    <ul class="ritual-checklist"><li>${tr('一炷香', 'A moment for incense')}</li><li>${tr('三次深呼吸', 'Three deep breaths')}</li><li>${tr('一句今日心诀', 'A line for today')}</li></ul>
    <blockquote><small>${tr('今日心诀', 'Today’s line')}</small>${tr('上善若水。', 'The highest good is like water.')}<small>${tr('——《道德经》第八章', 'Tao Te Ching · Chapter 8')}</small></blockquote>
    <p>${tr('像水一样：今天遇到卡住的地方，先绕一绕。', 'Like water, gently flow around what stands in your way.')}</p>
    <div class="result-followup">${link('/space', tr('回到我的空间', 'Back to My Space'), 'quiet')}
    ${link(mastersLink('', '', 'ritual', 'today'), tr('看看师傅 →', 'Browse practitioners →'), 'quiet')}</div>`);
  if (path === '/tongling')
    return head(
      t('nav.tongling'),
      `<section class="paper"><p>${tr('留一段安静时间，静心感受当下。', 'Take a little quiet time to listen inward. This is a reflective practice without mediumship or prediction.')}</p>
    <form id="interest-form"><label>${tr('邮箱', 'Email')}<input name="email" type="email" required></label><label class="check"><input type="checkbox" required>
    ${tr('我同意在此浏览器上保存兴趣登记。', 'I agree to save my interest on this browser.')}</label><button>${tr('登记兴趣', 'Register interest')}</button></form><button data-action="finish-listening">${tr('结束静心', 'Finish quiet practice')}</button>${help('周易')}</section>`,
    );
  if (path === '/ritual')
    return head(
      t('nav.ritual'),
      `<section class="paper"><p>${tr('坐稳，慢慢呼吸。', 'Sit comfortably and let your breath settle.')}</p>
    <button data-timer="180">${tr('三分钟静息', 'Three minutes of breathing')}</button><p id="timer" role="status"></p>
    <blockquote>${tr('致虚极，守静笃。', 'Make room for quiet and stay with it.')}</blockquote>
    <p>${tr('此刻有什么可以放一放？', 'What could you set aside for now?')}</p>${help('周易')}</section>
    <div class="ritual-tools">${ritualTools(usefulPhase())}</div>`,
    );
  if (path === '/me')
    return head(
      t('nav.me'),
      `<button data-action="tour">${tr('空间导览', 'Space tour')}</button><section class="paper"><h2>${tr('已保存的解读', 'Saved readings')}</h2>
    <div class="history-rows">${state.history.map((entry, index) => `<article class="history-row"><span class="history-tag">${tr('一事一问', 'One Question')}</span>
    <div><strong>${hexName(entry.no)}</strong><p>${html(entry.question)}</p></div>
    ${entry.values?.length === 6 ? `<button data-action="reopen-reading" data-index="${index}">${tr('重看', 'Reopen')}</button>` : ''}
    ${link(mastersLink('六爻', '', 'me', entry.no), tr('找师傅细看', 'Talk it through'), 'quiet')}</article>`).join('')}</div>
    <div class="actions">${link('/profiles', tr('档案库', 'Profile library'))} ${link('/cards', tr('问事卡', 'Question cards'))} ${link('/chart/layers', tr('大运流年', 'Cycles and flows'))} ${link('/glossary', tr('术语', 'Glossary'))} ${link('/masters', tr('找师傅', 'Practitioners'))} ${connectLink()}
    <button data-action="motion" aria-pressed="${state.reduced}">${tr('减少动态效果', 'Reduce motion')}</button>
    <button data-action="delete">${tr('删除我的资料', 'Delete my data')}</button></div></section>`,
    );
  return glossary(path);
}

function glossary(path) {
  const id = query().get('term') || path.slice('/glossary/'.length);
  const chartEntries = chartTerms.map((entry) => ({
    id: 'chart.' + entry.term,
    zh: entry.term,
    pinyin: entry.pinyin,
    name_en: entry.en,
    plain: { 'zh-Hans': entry.zh_plain, en: entry.en_plain },
  }));
  const items = [
    ...sharedTerms.terms,
    ...sharedTerms.trigrams,
    ...sharedTerms.stems,
    ...sharedTerms.branches,
    ...sharedTerms.phases,
    ...sharedTerms.hexagrams,
    ...chartEntries,
  ];
  const label = (item) => tr(item.zh, item.name_en || item.literal_en || item.image?.en || item.en || item.pinyin);
  if (path.startsWith('/glossary/')) {
    const item = items.find((term) => encodeURIComponent(term.id) === id || term.id === id);
    if (item)
      return head(
        html(label(item)),
        `<section class="paper">
      <p>${html(item.pinyin)}</p><p>${html(item.plain?.[english ? 'en' : 'zh-Hans'])}</p>
      ${item.source_url ? `<blockquote lang="zh-Hans">${verse(item.guaci)}</blockquote><a href="${html(item.source_url)}">${tr('《周易》', 'Book of Changes')}</a>` : ''}
      ${link('/glossary', tr('返回术语', 'Back to glossary'))}</section>`,
      );
  }
  return head(
    tr('术语', 'Glossary'),
    `<label>${tr('搜索术语', 'Search terms')}<input id="glossary-search" type="search"></label>
    <div class="glossary-grid">${items.map((item) => `<a href="#/glossary/${encodeURIComponent(item.id)}" data-search="${html(JSON.stringify([item.zh, item.pinyin, label(item)]).toLowerCase())}">${html(label(item))}</a>`).join('')}</div>`,
  );
}

function exampleChart() {
  const preset = presets[state.input?.preset];
  return !state.result || Boolean(preset && ['date', 'time', 'timeZone', 'gender']
    .every((field) => state.input[field] === preset[field]) &&
    (state.input.birthPlace?.cityId ?? '') === samplePlace(preset).cityId && !state.input.unknownTime && !state.input.useTrueSolar);
}
function birthLabel() {
  return displayName(state.input, Boolean(state.result), tr, tr('我的命盘', 'My chart'));
}
function huluContext() {
  const path = route();
  const chart = state.result?.chart ?? demoSpaceChart;
  const isExample = exampleChart();
  const rhythm = spaceRhythm(chart, nowParts());
  const override = query().get('day');
  const day = path === '/space' && ['good', 'low', 'normal'].includes(override) ? override : rhythm.day;
  const record = todayLot(localStorage);
  const local = (field) => field[english ? 'en' : 'zh-Hans'];
  const person = displayName(state.input, Boolean(state.result), tr, tr('你', 'you'));
  return {
    route: path,
    title: root.querySelector('h1')?.textContent.trim(),
    person,
    isExample,
    chart,
    today: { day, element: rhythm.today, affinity: rhythm.affinity, ...fortuneSummary(day) },
    lot: record ? { no: record.lot.no, title: local(record.lot.title), grade: local(record.lot.grade) } : null,
    cast: cast ? { name: hexName(cast.base.no) } : null,
  };
}
setupHulu({
  context: huluContext,
  reduced: () => reduced(),
  tour: () => {
    if (route() !== '/space') { location.hash = '/space?tour=1'; return; }
    state.tour = 0;
    showTour();
  },
});
let paintedHash;
function render() {
  setLanguage(language);
  document.documentElement.dataset.journeyMotion = reduced() ? 'reduce' : 'full';
  const path = route();
  if (path === '/divination') {
    const view = query().get('view');
    if (view === 'lot-reading' && !todayLot(localStorage)) history.replaceState(null, '', '#/divination?view=lots');
    if (view === 'plum-reading' && !meihua) history.replaceState(null, '', '#/divination?view=tool');
  }
  clearTimeout(tourTimer);
  clearTimeout(guideTimer);
  sheetTrigger = null;
  const chart = path === '/space' ? state.result?.chart ?? demoSpaceChart : null;
  const rhythm = path === '/space' ? spaceRhythm(chart, nowParts()) : null;
  const override = query().get('day');
  const day = ['good', 'low', 'normal'].includes(override) ? override : rhythm?.day;
  const today = `${dailyIndex()}:${override || 'chart'}`;
  const firstFortune = path === '/space' && !seenFortunes.has(today) && !['tour', 'intro', 'draw', 'wuxing'].some((key) => query().has(key));
  if (firstFortune) seenFortunes.add(today);
  const isExample = exampleChart();
  const content =
    path === '/'
      ? opening(state.tool)
      : path === '/transition'
        ? transition(query().get('frame'))
        : path === '/welcome'
          ? welcome()
          : path === '/birth'
            ? birthPage({ chart: state.result?.chart ?? demoSpaceChart, label: birthLabel() })
          : path === '/world'
            ? world()
            : path === '/space'
              ? space({ rhythm, isExample, day, draw: dailyCard() })
              : path.startsWith('/ask')
                ? ask(path)
                : path === '/masters'
                  ? directory()
                  : other(path);
  root.dataset.route = path;
  const guideInGrove = path === '/divination' && (query().has('view') || query().get('result') === '1');
  const guideText = path === '/ask/reading'
    ? readingGuideText()
    : path === '/ask/hexagram'
    ? tr('慢慢看，天地相交的一卦。', 'Take a moment to look at the meeting of heaven and earth.')
    : path === '/space'
      ? tr('点一行竖字，看看它通往哪里。', 'Choose a vertical sign to see where it leads.')
      : tr('慢慢来。随时可以回到我的空间。', 'Take your time. You can return to My Space anytime.');
  const guideMarkup = path === '/space' ? spaceGuide() : path === '/world' || path === '/transition' || guideInGrove ? '' : journeyGuide(tr('葫芦导引', 'Hulu guide'), guideText);
  const cardsLink = path === '/space' ? `<a class="space-cards-link quiet" href="#/cards">${tr('问事卡', 'Question cards')} · ${questionCards(localStorage).length}</a>` : '';
  root.innerHTML = `${chrome(path)}${path === '/space' ? content.replace(/<main[^>]*>/, (openingTag) => openingTag + wayfinding(path) + cardsLink) : wayfinding(path) + content}${guideMarkup}<dialog id="panel"><article><button class="dismiss" data-action="close" aria-label="${tr('关闭', 'Close')}">×</button><div id="dialog-content"></div></article></dialog>`;
  paintedHash = location.hash;
  if (path === '/transition') {
    playTransition(root.querySelector('.tx-root'), query().get('frame'), reduced(), ({ words, topic }) => {
      state.question = words;
      state.category = topicCategory[topic] ?? '';
      try {
        localStorage.setItem('daora-treehole', JSON.stringify({ words, topic, at: Date.now() }));
      } catch {
        // kept for this visit only
      }
    });
  }
  if (path === '/') animateOpening(root.querySelector('#opening'), reduced());
  if (path === '/birth') playBirth(root.querySelector('.birth-page'), reduced() || query().get('instant') === '1');
  if (path === '/welcome') {
    const form = root.querySelector('#birth-form');
    if (form) {
      bindPlacePicker(form, welcomeFormData().birthPlace, updateBirth);
      if (query().get('state') === 'error') promptForPlace(form);
      updateBirth();
    }
    const node = root.querySelector('.statement');
    if (node && query().get('state') !== 'statement') typeStatement(node, finishStatement);
  }
  document.querySelector('#panel').setAttribute('aria-label', tr('资料卡', 'Information panel'));
  if (path === '/space') initialSpace(day, firstFortune);
  document.title = path === '/' ? 'DAORA' : `${root.querySelector('h1').textContent} · DAORA`;
  afterRenderHulu();
}
function finishStatement() {
  state.statement = true;
  if (query().get('state') === 'statement') location.hash = '/welcome?instant=1';
  else render();
}
function dialog(content) {
  const panel = document.querySelector('#panel');
  document.querySelector('#dialog-content').innerHTML = content;
  panel.showModal();
  panel.addEventListener('close', () => { delete panel.dataset.tour; delete panel.dataset.panel; panel.querySelectorAll('.tour-spotlight').forEach((node) => node.remove()); }, { once: true });
}
function showTour() {
  if (route() !== '/space' || !sheet()) return;
  clearTimeout(tourTimer);
  const panel = root.querySelector('#panel');
  const hulu = guide();
  const step = state.tour;
  const chapter = step < features.length ? 1 : step === features.length ? 2 : 3;
  const feature = features[step];
  const previous = step > 0 ? `<button data-action="tour-prev">${tr('上一步', 'Back')}</button>` : '';
  const finish = chapter === 3;
  const next = finish ? tr('开始吧', 'Begin') : tr('下一步', 'Next');
  const detail = chapter === 2
    ? tr('金边会标出你所在的地方。手机上可以用底部标签或菜单。', 'Your current place is highlighted in gold. On a phone, use the bottom bar or the menu.')
    : tr('用「回到我的空间」一步回家，或打开「境界图」看看现在在哪一境。', 'Return with Back to My Space, or open the realm map to see where you are.');
  const title = chapter === 2 ? tr('随时换地方', 'Find the menu') : t('nav.realmMap');
  const intro = document.createElement('div');
  if (feature) {
    intro.innerHTML = featureIntro(feature[0]);
    intro.querySelector('.eyebrow').remove();
    intro.querySelector('a').remove();
  }
  const content = `<p class="eyebrow tour-heading">${tr('空间导览', 'Space tour')} · ${chapter} / 3</p>
    ${feature ? intro.innerHTML : `<h2>${title}</h2><p>${detail}</p>`}
    <div class="actions">${previous}<button data-action="${finish ? 'close' : 'tour-next'}" class="primary">${next}</button>
    ${finish ? `<button data-action="tour">${tr('再看一遍', 'Replay')}</button>` : `<button class="quiet" data-action="close">${tr('跳过导览', 'Skip the tour')}</button>`}</div>`;
  const updating = panel.open;
  if (!updating) {
    showSpaceSheet(null);
    hulu.querySelector('details').open = false;
    panel.addEventListener('close', () => {
      if (panel.parentElement !== root) return;
      root.insertBefore(hulu, panel);
      moveGuide(hulu, null);
      localStorage.setItem('daora-tour-seen', 'yes');
    }, { once: true });
  }
  panel.dataset.tour = String(chapter);
  if (updating) panel.querySelector('#dialog-content').innerHTML = content;
  else dialog(content);
  const targets = feature ? [root.querySelector(`[data-feature="${feature[0]}"]`)] : chapter === 2
    ? [root.querySelector(root.querySelector('.bottom-nav').getClientRects().length ? '.bottom-nav' : '.top > nav')]
    : [...root.querySelectorAll('.space-wayfinding > *')];
  panel.querySelector('.tour-spotlight')?.remove();
  panel.insertAdjacentHTML('afterbegin', tourSpotlight(targets));
  if (!updating) panel.append(hulu);
  moveGuide(hulu, targets[0]);
  panel.querySelector('.primary')?.focus({ preventScroll: true });
}
function nowParts() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
  };
}
function dailyCard() {
  const cards = [
    ['今日气顺，宜开新篇。', 'An easy rhythm for beginning something small.'],
    ['今日平顺，留意手边的小事。', 'A steady day. Notice the small things close at hand.'],
    ['今日宜静，可以把脚步放慢。', 'A quieter day. Give yourself room to slow down.'],
  ];
  const [zh, en] = cards[dailyIndex() % cards.length];
  return tr(zh, en);
}

function openLot() {
  location.hash = '/divination?view=lot-reading';
}

async function revealLot(tube) {
  if (pendingTube === tube) return;
  const status = root.querySelector('.lot-status');
  const question = root.querySelector('[name="lot-question"]')?.value;
  pendingTube = tube;
  try {
    const result = await shakeLot(localStorage, { question });
    if (!tube.isConnected) return;
    if (!result.created) {
      if (!root.querySelector('[data-action="lot-open"]')) render();
      root.querySelector('.lot-status').textContent = dailyLimit();
      root.querySelector('[data-action="lot-open"]').focus();
      return;
    }
    if (!reduced()) {
      tube.classList.add('is-shaking');
      await new Promise((resolve) => setTimeout(resolve, 460));
      if (!tube.isConnected) return;
      tube.classList.replace('is-shaking', 'is-revealing');
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    if (tube.isConnected) openLot();
  } catch {
    if (status.isConnected) status.textContent = tr('请轻轻再试一次。', 'Please try once more.');
  } finally {
    if (pendingTube === tube) pendingTube = null;
  }
}

root.addEventListener('pointerdown', (event) => {
  const tube = event.target.closest('.lot-tube');
  if (tube && event.button === 0) lotHold = setTimeout(() => { void revealLot(tube); }, 220);
});
for (const type of ['pointerup', 'pointercancel']) {
  window.addEventListener(type, () => clearTimeout(lotHold));
}
root.addEventListener('pointerout', (event) => {
  const tube = event.target.closest('.lot-tube');
  if (tube && !tube.contains(event.relatedTarget)) clearTimeout(lotHold);
});

window.addEventListener('devicemotion', ({ acceleration, accelerationIncludingGravity }) => {
  if (!armedTube?.isConnected) return;
  const axes = (vector) => vector && [vector.x, vector.y, vector.z];
  const linear = axes(acceleration);
  if (linear?.some(Number.isFinite)) {
    if (Math.hypot(...linear) > 13) void revealLot(armedTube);
    return;
  }
  const sample = axes(accelerationIncludingGravity);
  if (!sample?.some(Number.isFinite)) return;
  if (previousMotion && Math.hypot(...sample.map((value, i) => value - previousMotion[i])) > 13) {
    void revealLot(armedTube);
  }
  previousMotion = sample;
});

root.addEventListener('click', (event) => {
  const filterSummary = event.target.closest('.master-filter-rail summary');
  if (filterSummary) state.masterFilterOpen = !filterSummary.parentElement.open;
  const button = event.target.closest('button, [data-action]');
  if (!button) return;
  const { action, preset, tab, reading, term, cycle, line } = button.dataset;
  if (button.dataset.feature) openFeature(button);
  if (button.dataset.tool) {
    state.tool = button.dataset.tool;
    root.querySelectorAll('[data-tool]').forEach((item) => {
      const active = item === button;
      item.setAttribute('aria-pressed', String(active));
      item.parentElement.classList.toggle('selected', active);
    });
  }
  if (preset) {
    draft = { ...presets[preset], birthPlace: samplePlace(presets[preset]), ...(preset === 'lin' ? { name: tr('示例·林小姐', 'Example · Ms Lin') } : {}) };
    render();
  }
  if (tab) {
    state.tab = tab;
    render();
  }
  if (reading) {
    state.reading = Number(reading);
    render();
  }
  if (term !== undefined) {
    const entry = chartTerms[Number(term)];
    dialog(
      `<h2>${html(tr(entry.term, entry.en))}</h2><p>${html(entry.pinyin)}</p><p>${html(tr(entry.pop_zh || entry.zh_plain, entry.pop_en || entry.en_plain))}</p>${link('/glossary/' + encodeURIComponent('chart.' + entry.term), tr('查看术语', 'View glossary entry'), 'quiet')}`,
    );
  }
  if (cycle !== undefined) {
    root
      .querySelectorAll('[data-cycle]')
      .forEach((node) => node.setAttribute('aria-pressed', String(node.dataset.cycle === cycle)));
  }
  if (line) {
    state.values.push(Number(line));
    render();
  }
  if (button.dataset.timer) {
    clearInterval(timer);
    const until = Date.now() + Number(button.dataset.timer) * 1000;
    const status = document.querySelector('#timer');
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      status.textContent = seconds
        ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
        : tr('静息结束', 'Practice complete');
      if (!seconds || !status.isConnected) clearInterval(timer);
      if (!seconds && status.isConnected && route() === '/ritual') {
        state.ritualDone = true;
        render();
        root.querySelector('.tool-result')?.scrollIntoView();
      }
    };
    tick();
    timer = setInterval(tick, 250);
  }
  switch (action) {
    case 'main':
      event.preventDefault();
      document.querySelector('#main').setAttribute('tabindex', '-1');
      document.querySelector('#main').focus();
      break;
    case 'statement-skip':
      finishStatement();
      break;
    case 'motion':
      state.reduced = !state.reduced;
      localStorage.setItem('daora-motion', state.reduced ? 'reduce' : 'system');
      render();
      break;
    case 'language':
      if (root.querySelector('#birth-form')) draft = capture(root.querySelector('#birth-form'));
      language = english ? 'zh-Hans' : 'en';
      state.nominal = language !== 'en';
      localStorage.setItem('daora-lang', language);
      render();
      break;
    case 'alternate':
      state.alternate = !state.alternate;
      render();
      document.querySelector('[data-action="alternate"]').focus();
      break;
    case 'print':
      print();
      break;
    case 'close':
      document.querySelector('#panel').close();
      break;
    case 'reset-result':
      if (route() === '/divination') meihua = null;
      if (route() === '/tongling') state.listeningDone = false;
      if (location.hash.includes('?')) location.hash = route();
      else render();
      break;
    case 'finish-listening':
      state.listeningDone = true;
      render();
      break;
    case 'open-tool': {
      const path = route();
      location.hash = `${path}?view=tool`;
      break;
    }
    case 'coin': {
      const reveal = () => {
        if (!button.isConnected) return;
        state.values.push(castCoins().value);
        render();
        root.querySelector('[data-action="coin"], [data-action="finish-cast"]')?.focus();
      };
      if (reduced()) reveal();
      else {
        button.disabled = true;
        root.querySelectorAll('[data-line]').forEach((node) => { node.disabled = true; });
        root.querySelector('.coins').classList.add('is-casting');
        setTimeout(reveal, 780);
      }
      break;
    }
    case 'finish-cast': {
      const wall = nowParts();
      castMeta = {
        wall,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        ziRollover: 'midnight',
        engine: 'platform-v1',
      };
      cast = liuyao(state.values, wall);
      rememberReading(readingRecord());
      if (state.cardId) saveQuestionCard(localStorage, { id: state.cardId, question: state.question, category: state.category, no: cast.base.no, values: [...state.values] });
      location.hash = query().get('from') === 'grove' ? '/ask/reading?from=grove' : '/ask/hexagram';
      break;
    }
    case 'fs-sit':
      fsSitting = button.dataset.dir;
      render();
      root.querySelector(`[data-dir="${fsSitting}"]`)?.focus();
      break;
    case 'reopen-card': {
      const card = questionCards(localStorage).find((item) => item.id === button.dataset.id);
      if (card) {
        restoreReading({ question: card.question, category: card.category, values: card.values, wall: nowParts() });
        castMeta = { wall: nowParts(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, ziRollover: 'midnight', engine: 'platform-v1' };
        rememberReading(readingRecord());
        location.hash = '/ask/hexagram';
      }
      break;
    }
    case 'profile-new':
      location.hash = canAddProfile(localStorage) ? '/profiles?edit=new' : '/profiles?upgrade=1';
      break;
    case 'profile-delete':
      deleteProfile(localStorage, button.dataset.id);
      render();
      break;
    case 'breath-start': {
      clearInterval(breathTimer);
      const cue = root.querySelector('.breath-cue');
      const started = Date.now();
      const tick = () => {
        const seconds = Math.floor((Date.now() - started) / 1000);
        if (seconds >= 180 || !cue.isConnected) { clearInterval(breathTimer); if (cue.isConnected) cue.textContent = tr('三分钟到了。慢慢睁开眼。', 'Three minutes. Gently open your eyes.'); return; }
        const phase = seconds % 10 < 4 ? tr('吸气 · 闻一缕香', 'Breathe in · notice the scent') : seconds % 10 < 5 ? tr('停一停', 'Pause') : tr('呼气 · 慢慢放下', 'Breathe out · let it settle');
        cue.textContent = `${phase} · ${Math.floor((180 - seconds) / 60)}:${String((180 - seconds) % 60).padStart(2, '0')}`;
      };
      tick();
      breathTimer = setInterval(tick, 1000);
      break;
    }
    case 'incense-length':
      incenseTimer.minutes = Number(button.dataset.minutes);
      root.querySelectorAll('[data-action="incense-length"]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      root.querySelector('.incense-time').textContent = `${incenseTimer.minutes}:00`;
      break;
    case 'tone':
      root.querySelectorAll('[data-action="tone"]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      audio?.setElement(button.dataset.element);
      break;
    case 'incense-start': {
      clearInterval(incenseTimer.timer);
      const total = incenseTimer.minutes * 60;
      const end = Date.now() + total * 1000;
      const stick = root.querySelector('.incense-stick');
      const label = root.querySelector('.incense-time');
      audio = audio || createWuxingAudio();
      const tone = root.querySelector('[data-action="tone"][aria-pressed="true"]')?.dataset.element || usefulPhase();
      audio.start(tone);
      incenseTimer.timer = setInterval(() => {
        const left = Math.max(0, Math.round((end - Date.now()) / 1000));
        if (!stick.isConnected) { clearInterval(incenseTimer.timer); audio?.stop(); return; }
        stick.style.setProperty('--burn', String(Math.min(0.92, (total - left) / total)));
        label.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (!left) { clearInterval(incenseTimer.timer); audio?.stop(); label.textContent = tr('一炷香已尽', 'The incense has burned down'); }
      }, 1000);
      break;
    }
    case 'incense-mute': {
      audio = audio || createWuxingAudio();
      const muted = audio.mute();
      button.setAttribute('aria-pressed', String(muted));
      button.textContent = muted ? tr('取消静音', 'Unmute') : tr('静音', 'Mute');
      break;
    }
    case 'offer-incense': {
      const node = root.querySelector('.offered');
      const count = Math.min(3, Number(node.dataset.count) + 1);
      node.dataset.count = String(count);
      node.textContent = `${'丨'.repeat(count)} ${count < 3 ? tr(`已上 ${count} 炷香`, `${count} offered`) : tr('三炷清香已上，心安即是。', 'Three sticks offered. Rest in a quiet heart.')}`;
      break;
    }
    case 'reopen-reading': {
      const entry = state.history[Number(button.dataset.index)];
      restoreReading(entry);
      rememberReading(readingRecord());
      location.hash = '/ask/hexagram';
      break;
    }
    case 'save-reading':
      state.history.push(readingRecord());
      persist();
      location.hash = '/me';
      break;
    case 'master-detail':
    case 'booking': {
      const entry = masters.find((master) => master.id === button.dataset.master);
      const name = tr(entry.name_zh, entry.name_pinyin);
      const profile = button.dataset.action === 'master-detail';
      const panel = root.querySelector('#panel');
      panel.dataset.panel = 'master';
      dialog(`<div class="master-profile"><header class="master-identity"><img class="master-seal" src="${portrait(entry)}" alt=""><div>
        <h2>${name} ${english ? '' : `<small lang="en">${html(entry.name_pinyin)}</small>`}</h2>
        <span class="master-example">${tr('示例', 'Example')}</span></div></header>
        <p>“${html(entry.one_line[english ? 'en' : 'zh-Hans'])}”</p>
        ${profile ? `<p class="master-tags">${entry.methods.map((method) => `<span>${termLabelForMaster(method)}</span>`).join('')}</p>
        <p>${tr('自述从业', 'Self-reported practice')} ${entry.years_self_stated} ${tr('年', 'years')}</p>` : ''}
        <p class="master-price">${tr('30 分钟', '30 minutes')} · £${entry.session.price_gbp}${tr('（示例）', ' (example)')}</p>
        <p>${tr('本次为预约演示，无需付款。', 'This sample booking is free.')}</p>
        <div class="actions"><a class="button primary" href="shifu.html?role=client&amp;lang=${language === 'en' ? 'en' : 'zh-Hans'}&amp;room=demo#hub">${tr('确认示例预约', 'Confirm sample booking')}</a>
        <button data-action="close">${tr('返回', 'Back')}</button></div></div>`);
      break;
    }
    case 'realm':
      dialog(`<h2>${t('nav.realmMap')}</h2><nav class="realm-links" aria-label="${t('nav.realmMap')}">
        ${journeyNavLinks(journeyNav, route(), (key, zh, en) => key ? t(key) : tr(zh, en))}
        ${link('/world', tr('今日之地', 'Today’s place'), 'quiet')}</nav>`);
      break;
    case 'delete':
      dialog(`<h2>${tr('删除保存在此浏览器的资料？', 'Delete your data from this browser?')}</h2>
      <button data-action="confirm-delete">${tr('确认删除', 'Confirm deletion')}</button>`);
      break;
    case 'confirm-delete':
      [key, lotStorageKey, 'daora-platform-interest', 'daora-enter-seen-v3', 'daora-lang'].forEach((item) =>
        localStorage.removeItem(item),
      );
      Object.assign(state, { result: null, input: null, history: [], question: '', values: [] });
      draft = null;
      cast = null;
      castMeta = null;
      rememberReading();
      location.hash = '/';
      break;
    case 'draw':
      showSpaceSheet('draw', button);
      break;
    case 'rhythm':
    case 'element-room': {
      const name = action === 'element-room' ? 'phase' : action;
      if (name === 'phase') sheet().closest('main').dataset.wuxing = 'b';
      showSpaceSheet(name, button);
      if (name === 'rhythm') {
        playFortuneMotion();
        sheet().focus({ preventScroll: true });
      }
      break;
    }
    case 'space-close':
    case 'close-rhythm':
    case 'wuxing-close':
      showSpaceSheet(null);
      break;
    case 'wuxing-tint': {
      const stage = sheet().closest('main');
      stage.dataset.wuxing = stage.dataset.wuxing === 'a' ? 'b' : 'a';
      break;
    }
    case 'master-filter': {
      const { filter, value } = button.dataset;
      state.masterFilterOpen = true;
      state.masterFilters[filter] = button.getAttribute('aria-pressed') === 'true' ? '' : value;
      render();
      [...root.querySelectorAll('[data-action="master-filter"]')].find(
        (chip) => chip.dataset.filter === filter && chip.dataset.value === value,
      )?.focus();
      break;
    }
    case 'sort-masters':
      state.masterFilters.sort = button.dataset.value;
      render();
      root.querySelector(`[data-action="sort-masters"][data-value="${state.masterFilters.sort}"]`).focus();
      break;
    case 'clear-masters':
      state.masterFilterOpen = true;
      state.masterFilters = { language: '', price: '', sort: 'recommended', today: false };
      if (location.hash.includes('?')) location.hash = '/masters';
      else render();
      break;
    case 'tour':
      if (route() !== '/space') { location.hash = '/space?tour=1'; break; }
      state.tour = 0;
      showTour();
      break;
    case 'tour-prev':
    case 'tour-next':
      state.tour += action === 'tour-next' ? 1 : -1;
      showTour();
      break;
    case 'meihua-numbers': {
      const form = root.querySelector('#number-form');
      form.hidden = !form.hidden;
      button.setAttribute('aria-expanded', String(!form.hidden));
      if (!form.hidden) form.elements.first.focus();
      break;
    }
    case 'lot-start': {
      armedTube = root.querySelector('.lot-tube');
      previousMotion = null;
      armedTube.focus();
      button.hidden = true;
      if (typeof window.DeviceMotionEvent?.requestPermission === 'function') {
        window.DeviceMotionEvent.requestPermission().catch(() => {});
      }
      break;
    }
    case 'lot-shake':
      void revealLot(button);
      break;
    case 'lot-open':
      openLot();
      break;
  }
});

const guideTargets = '.tiba, .space-chips button, .top nav a, .bottom-nav a, .bottom-nav summary, .realm-trigger, #space-sheet a, #space-sheet button';
function explain(target) {
  if (!target || !guide() || root.querySelector('dialog[open]')) return;
  clearTimeout(guideTimer);
  const copy = target.querySelector('.sub')?.textContent || target.textContent.trim();
  if (sheet().dataset.active === 'rhythm' && sheet().closest('main').dataset.day === 'low') return;
  moveGuide(guide(), target, copy);
}
root.addEventListener('click', (event) => {
  if (!sheet()) return;
  const panel = root.querySelector('#panel');
  if (event.target === panel && panel.dataset.tour) panel.close();
  if (panel.open) return;
  const target = event.target.closest(guideTargets);
  if (event.pointerType === 'touch' && target && !target.closest('#space-sheet')) explain(target);
  if (!event.target.closest('#space-sheet, [aria-controls="space-sheet"], .space-guide')) showSpaceSheet(null);
});
root.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse') return;
  const target = event.target.closest(guideTargets);
  if (!target || target.contains(event.relatedTarget)) return;
  // If a sheet has just closed under the cursor, this pointerover is not a real hover.
  if (target.matches('.tiba')) {
    if (event.relatedTarget?.closest('#space-sheet')) return;
    openFeature(target);
  }
  explain(target);
});
root.addEventListener('pointerout', (event) => {
  if (event.pointerType !== 'mouse') return;
  const target = event.target.closest(guideTargets);
  if (target && !target.contains(event.relatedTarget)) {
    guideTimer = setTimeout(() => {
      if (!guide() || root.querySelector('dialog[open]')) return;
      const low = sheet()?.dataset.active === 'rhythm' && sheet().closest('main').dataset.day === 'low';
      moveGuide(guide(), low ? sheetTrigger : null, '', 'burst');
    }, 550);
  }
});
root.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sheet() && !sheet().hidden && !root.querySelector('dialog[open]')) {
    showSpaceSheet(null);
  }
});
window.addEventListener('resize', () => {
  if (root.querySelector('dialog[data-tour][open]')) showTour();
});
root.addEventListener('pointerover', (event) => {
  const cycle = event.target.closest('[data-cycle]')?.dataset.cycle;
  if (cycle !== undefined)
    root
      .querySelectorAll('[data-cycle]')
      .forEach((node) => node.classList.toggle('paired', node.dataset.cycle === cycle));
});
root.addEventListener('pointerout', (event) => {
  if (event.target.closest('[data-cycle]'))
    root.querySelectorAll('.paired').forEach((node) => node.classList.remove('paired'));
});
root.addEventListener('input', (event) => {
  const field = event.target;
  if (field.form?.id === 'birth-form' && field.name) {
    if (field.name === 'gender') {
      field.closest('fieldset').removeAttribute('aria-invalid');
      field.form.querySelector('#birth-gender-error').textContent = '';
    }
    updateBirth();
  }
  if (field.form?.id === 'question-form' && field.name === 'question') document.querySelector('#question-count').textContent = `${field.value.length} / 60`;
  if (field.id === 'glossary-search')
    root.querySelectorAll('[data-search]').forEach((item) => {
      item.hidden = !item.dataset.search.includes(field.value.toLowerCase());
    });
});
root.addEventListener('change', (event) => {
  const field = event.target;
  if (field.form?.id === 'masters-filters' && field.type === 'checkbox') {
    state.masterFilterOpen = true;
    state.masterFilters[field.name] = field.checked;
    render();
    root.querySelector(`#masters-filters [name="${field.name}"]`).focus();
  }
  if (field.dataset.action === 'monochrome') {
    state.monochrome = field.checked;
    document.querySelector('.chart-page').classList.toggle('mono', field.checked);
  }
  if (field.dataset.action === 'nominal') state.nominal = field.checked;
});
root.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const fields = new FormData(form);
  if (form.id === 'birth-form') {
    const missingGender = !['男', '女'].includes(fields.get('gender'));
    const group = form.querySelector('.birth-gender');
    if (missingGender) {
      group.setAttribute('aria-invalid', 'true');
      group.querySelector('#birth-gender-error').textContent = tr(
        '请先选择男或女，再继续。', 'Please choose Male or Female to continue.',
      );
    }
    if (!form.elements.place.value) {
      form.querySelector(promptForPlace(form)).focus();
      return;
    }
    if (missingGender) {
      form.elements.gender[0].focus();
      return;
    }
    if (!form.elements.longitude.validity.valid) form.querySelector('.welcome-settings').open = true;
    if (![form.elements.date, form.elements.time, form.elements.longitude].every((field) => field.reportValidity())) return;
    const result = updateBirth();
    if (!result) return;
    const returning = Boolean(state.result);
    state.input = draft = capture(form);
    state.result = result;
    state.alternate = false;
    state.tab = 'chart';
    persist();
    location.hash = returning ? '/chart' : '/birth';
  } else if (form.id === 'question-form') {
    state.question = fields.get('question');
    state.category = fields.get('category') || '';
    state.cardId = saveQuestionCard(localStorage, { question: state.question, category: state.category }).id;
    state.values = [];
    cast = null;
    rememberReading();
    location.hash = '/ask/cast';
  } else if (form.id === 'profile-form') {
    const saved = saveProfile(localStorage, { id: form.dataset.id, name: fields.get('name'), gender: fields.get('gender'), date: fields.get('date'), time: fields.get('time'), place: fields.get('place') });
    location.hash = saved.ok ? '/profiles' : '/profiles?upgrade=1';
  } else if (form.id === 'layers-form') {
    location.hash = `/chart/layers?date=${fields.get('date')}`;
  } else if (form.id === 'interest-form') {
    localStorage.setItem('daora-platform-interest', fields.get('email'));
    dialog(`<p>${tr('已保存在此浏览器。', 'Saved on this browser.')}</p>`);
  } else if (form.id === 'masters-filters') {
    state.masterFilterOpen = true;
    state.masterFilters.language = fields.get('language');
    render();
    root.querySelector('[data-action="clear-masters"]').focus();
  } else if (form.id === 'grove-coins') {
    state.question = fields.get('question').trim() || tr('今日一事', 'One matter today');
    state.category = '';
    state.values = [];
    cast = null;
    rememberReading();
    location.hash = '/ask/cast?from=grove';
  } else if (form.id === 'number-form' || form.id === 'plum-question') {
    meihuaQuestion = root.querySelector('#plum-question').elements.question.value.trim();
    meihua = form.id === 'number-form'
      ? meihuaByNumbers(Number(fields.get('first')), Number(fields.get('second')))
      : meihuaByTime(nowParts());
    location.hash = '/divination?view=plum-reading';
  }
});
motion.addEventListener('change', render);
window.addEventListener('hashchange', () => {
  if (paintedHash !== location.hash) render();
  window.scrollTo(0, 0);
  root.querySelector('.tool-result[data-tool=divination] h1, .divination-tool')?.focus({ preventScroll: true });
});
render();
