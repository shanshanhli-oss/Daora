import { displayName } from '../p13/person.js';
/** Pass 15: 紫微 on #/chart, /ask/ziwei and /ask/qimen, shared inspector (sheet ≤1023px, sticky side ≥1024px). */
import { tr } from '../platform/format.js';
import { computeMingpan } from '../divination/bazi.js';
import { birthInput, profileBirth } from '../platform/birth-input.js';
import { profiles, questionCards, saveQuestionCard } from '../p13/store.js';
import { askHulu } from '../ai/hulu-adapter.js';
import { castQimen, focusPalace } from '../qimen/engine.js';
import { STAR_GLOSS, DOOR_GLOSS, DOOR_NOTE, GOD_GLOSS, MARK_GLOSS, LUOSHU_ROWS, QIMEN_TOPIC_LABEL, ziweiTopic, html } from './copy.js';
import './chart-grid.css';
import { densityToggle, chartView } from '../p16/p16.js';

const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const store = () => localStorage;
const q = () => new URLSearchParams(location.hash.split('?')[1] || '');
const CARD_KEY = 'daora-question-cards';
function patchCard(id, patch) { const cards = questionCards(store()); const i = cards.findIndex((c) => c.id === id); if (i < 0) return null; cards[i] = { ...cards[i], ...patch }; store().setItem(CARD_KEY, JSON.stringify(cards)); return cards[i]; }

/** Who to chart: the current 命盘 (self/sample) or a saved 档案库 profile. */
function subject(state, id) {
  const list = profiles(store());
  const p = id && list.find((x) => x.id === id);
  if (p) {
    const unknown = Boolean(p.unknownTime) || !p.time;
    let clock = ''; let baziYear = '';
    let pillars = ''; let qiyun = '';
    try { const r = computeMingpan(birthInput(profileBirth({ ...p, time: unknown ? '12:00' : p.time, unknownTime: false }))); clock = r.clock; baziYear = r.chart.pillars.year; pillars = Object.values(r.chart.pillars).filter(Boolean).join(' '); qiyun = r.chart.luck?.cycles?.[0]?.startAge ?? ''; } catch { /* missing data */ }
    return { id: p.id, name: p.name, gender: p.gender, clock, baziYear, unknown, pillars, qiyun };
  }
  if (!state.result) return null;
  return { id: 'self', name: displayName(state.input, true, tr, tr('我的命盘', 'My chart')), gender: state.input.gender, clock: state.result.clock, baziYear: state.result.chart.pillars.year, unknown: Boolean(state.input.unknownTime), pillars: Object.values(state.result.chart.pillars).filter(Boolean).join(' '), qiyun: state.result.chart.luck?.cycles?.[0]?.startAge ?? '' };
}
const shiClock = (clock, k) => `${clock.slice(0, 10)} ${String(k === 0 ? 0 : k * 2).padStart(2, '0')}:30`;

export function systemBar(state, sys) {
  const list = profiles(store()).filter((p) => p.date && !(state.result && p.id === state.input?.selfProfileId));
  const pid = q().get('p') || 'self';
  const chip = (id, label) => `<a class="cg-chip" href="#/chart?sys=${sys}${id === 'self' ? '' : `&p=${html(id)}`}" aria-current="${pid === id}">${html(label)}</a>`;
  const people = `<nav class="cg-people" aria-label="${tr('看谁的盘', 'Whose chart')}">${state.result ? chip('self', displayName(state.input, true, tr, tr('我的命盘', 'My chart'))) : ''}${list.map((p) => chip(p.id, p.name)).join('')}</nav>`;
  const seg = `<div class="cg-seg" role="tablist" aria-label="${tr('命盘体系', 'Chart system')}"><a role="tab" href="#/chart${pid !== 'self' ? `?p=${html(pid)}` : ''}" aria-selected="${sys !== 'ziwei'}">${tr('八字', 'Ba Zi')}</a><a role="tab" href="#/chart?sys=ziwei${pid !== 'self' ? `&p=${html(pid)}` : ''}" aria-selected="${sys === 'ziwei'}">${tr('紫微', 'Zi Wei')}</a></div>`;
  // Pass 16: 基础 | 专业 sits on the right of the same row as 八字 | 紫微 (no extra bar).
  return `<div class="cg-bar">${people}<div class="p16-row">${seg}${densityToggle(sys)}</div></div>`;
}

function ziweiHost(s, { focus = '命宫', withs = [], card = '' } = {}) {
  if (!s) return `<section class="paper"><a class="button" href="#/welcome">${tr('填写生辰资料', 'Enter birth details')}</a></section>`;
  const shi = q().get('shi'); const g = q().get('g') || s.gender;
  if (!s.clock) return `<section class="paper"><p class="muted">${tr('这份档案缺少出生日期。', 'This profile is missing a birth date.')}</p></section>`;
  if (s.unknown && shi == null) {
    return `<section class="paper cg-shichen"><span class="cg-ribbon">${tr('估算', 'Estimate')}</span><h2>${tr('紫微需要出生时辰', 'Zi Wei needs a birth hour')}</h2>
      <p class="muted">${tr('时辰不详时先不排盘。可以选一个最接近的时辰估算，之后随时可改。', 'Without an hour we hold the chart. Pick the nearest hour to estimate; change it any time.')}</p>
      <div class="cg-shi-grid">${SHICHEN.map((b, k) => `<a class="cg-chip" href="#/chart?sys=ziwei${s.id !== 'self' ? `&p=${html(s.id)}` : ''}&shi=${k}">${b}${tr('时', '')} <small>${String((k * 2 + 23) % 24).padStart(2, '0')}–${String(k * 2 + 1).padStart(2, '0')}</small></a>`).join('')}</div></section>`;
  }
  if (g !== '男' && g !== '女') return `<section class="paper"><p>${tr('紫微排盘需要性别（大限顺逆）。', 'Zi Wei needs a gender to order the decades.')}</p>${['女', '男'].map((x) => `<a class="cg-chip" href="#/chart?sys=ziwei${s.id !== 'self' ? `&p=${html(s.id)}` : ''}&g=${x}">${x}</a>`).join(' ')}</section>`;
  const clock = s.unknown ? shiClock(s.clock, Number(shi)) : s.clock;
  const p = q(); const view = card ? 'basic' : chartView();
  const ly = Number(p.get('ly')) || null; const lm = Number(p.get('lm')) || null; const ld = p.get('ld') || '';
  const cursor = /^\d{4}-\d{2}-\d{2}$/.test(ld) ? ld : ly ? (lm ? `${lm === 12 ? ly + 1 : ly}-${String(lm === 12 ? 1 : lm + 1).padStart(2, '0')}-15` : `${ly}-07-01`) : '';
  const mode = ['sanhe', 'sihua', 'feixing'].includes(p.get('zm')) ? p.get('zm') : (localStorage.getItem('daora-ziwei-mode') || 'sanhe');
  try { if (p.get('zm')) localStorage.setItem('daora-ziwei-mode', mode); } catch { /* ignore */ }
  const godset = ['changsheng', 'boshi', 'suiqian', 'jiangqian'].includes(p.get('zg')) ? p.get('zg') : 'changsheng';
  return `<div id="ziwei-host" class="cg-host" data-clock="${clock}" data-gender="${g}" data-name="${html(s.name)}" data-baziyear="${s.baziYear}" data-focus="${html(focus)}" data-withs="${html(withs.join(','))}" data-estimate="${s.unknown ? '1' : ''}" data-card="${html(card)}" data-profile="${html(s.id)}" data-view="${view}" data-mode="${mode}" data-godset="${godset}" data-cursor="${cursor}" data-bazi="${html(s.pillars || '')}" data-qiyun="${s.qiyun ?? ''}">
    <div class="cg-skeleton" aria-busy="true"><p class="muted">${tr('正在排紫微盘……', 'Charting…')}</p><div class="cg-board is-skeleton"></div></div></div>`;
}

export function ziweiChartPage(state) {
  const s = subject(state, q().get('p'));
  return `<main id="main" class="chart-page cg-page">${systemBar(state, 'ziwei')}<header class="cg-head"><p class="eyebrow">${tr('紫微斗数 · 十二宫', 'Zi Wei Dou Shu · twelve palaces')}</p><h1>${html(s?.name || tr('紫微', 'Zi Wei'))}</h1></header>
    ${ziweiHost(s, { focus: q().get('focus') || '命宫' })}
    <p class="muted cg-foot">${tr('合盘仍以八字来看。', 'Comparing two charts still uses Ba Zi.')} <a href="#/hepan">${tr('因缘盘', 'Compare')}</a></p></main>`;
}

function actions(tool, card) {
  return `<div class="cg-actions"><button type="button" class="button" data-p15="hulu" data-card="${html(card.id)}">${tr('问问葫芦', 'Ask Hulu')}</button>
    <a class="button" href="#/masters?shushu=${encodeURIComponent(tool)}">${tr('约师傅一起看', 'Look with a practitioner')}</a><a class="quiet" href="#/cards">${tr('问事卡', 'Question cards')} →</a></div>
    <div class="paper cg-hulu" data-hulu-reading hidden></div><p class="muted cg-privacy">${tr('葫芦只看到这张卡的白话摘要，看不到你写的问题。', 'Hulu sees only the plain summary, never your question.')}</p>`;
}

export function ziweiAskPage(state) {
  const card = questionCards(store()).find((c) => c.id === q().get('card'));
  if (!card) return `<main id="main" class="p14-page"><p>${tr('找不到这张问事卡。', 'Card not found.')}</p><a class="button" href="#/ask">${tr('一事一问', 'One Question')}</a></main>`;
  const t = ziweiTopic({ topic: card.category, question: card.question });
  const s = subject(state, card.ref?.profileId && card.ref.profileId !== 'self' ? card.ref.profileId : '');
  if (!card.ref) patchCard(card.id, { kind: 'ziwei', tool: 'ziwei', topic: t.topic, ref: { profileId: s?.id || 'self', engine: 'iztro@2.5.7', focusPalace: t.palace } });
  return `<main id="main" class="p14-page cg-page"><p class="eyebrow">${tr('一事一问 · 紫微斗数', 'One Question · Zi Wei')}</p><h1 class="p15-q">${html(card.question)}</h1>
    <p class="muted">${tr(`这件事看${t.palace}，并参看${t.with.join('、')}与三方四正。`, `Read through ${t.palace}, with ${t.with.join(', ')}.`)}</p>
    ${ziweiHost(s, { focus: t.palace, withs: t.with, card: card.id })}${actions('紫微斗数', card)}</main>`;
}

// 奇门 -------------------------------------------------------------
const cellPlain = (c) => c.index === 5 ? '' : `${DOOR_GLOSS[c.door] || ''}`;
export function qimenSummary(plate, focus) {
  const c = focus.palace;
  const shi = plate.pillars.hour[1]; const k = SHICHEN.indexOf(shi);
  const range = `${String((k * 2 + 23) % 24).padStart(2, '0')}:00–${String(k * 2 + 1).padStart(2, '0')}:00`;
  return [
    tr(`方位 · ${c.dir}（${c.gua}${'〇一二三四五六七八九'[c.index]}宫）`, `Direction · ${c.dir}`),
    tr(`门 ${DOOR_GLOSS[c.door] || '—'} · 星 ${c.stars.map((s) => STAR_GLOSS[s]).join('、')} · 神 ${GOD_GLOSS[c.god] || '—'}`, 'Door · star · deity'),
    tr(`参考时段 · ${shi}时（${range}）前后${plate.fuYin || plate.fanYin ? '；节奏偏慢、仍在酝酿，不必急' : ''}`, `Reference window · around ${range}`),
  ];
}
export function qimenInspector(plate, c) {
  if (c.index === 5) return `<h3 class="cg-ins-title">${tr('中五宫', 'Centre')}</h3><p class="cg-plain">${tr('中宫不起门，是整盘的枢纽；天禽寄于坤二宫。', 'The centre holds no door; its star rests in Kun 2.')}</p><details class="cg-pro" data-classical><summary>${tr('专业层', 'Classical layer')}</summary><p>${tr('地盘', 'Earth')} ${c.earth} · ${plate.yinYang}${plate.ju}局 · ${plate.term}${plate.yuan}</p></details>`;
  const marks = c.marks.map((m) => MARK_GLOSS[m]).filter(Boolean);
  return `<h3 class="cg-ins-title">${c.dir} · ${c.gua}${tr('宫', '')}</h3>
    <p class="cg-plain"><b>${DOOR_GLOSS[c.door]}</b>：${DOOR_NOTE[c.door]}。</p>
    <p>${tr('星', 'Star')} · ${c.stars.map((s) => STAR_GLOSS[s] + (s === '天芮' ? tr('（留意作息与节奏）', ' (mind rest and rhythm)') : '')).join('、')}　${tr('神', 'Deity')} · ${GOD_GLOSS[c.god]}</p>
    ${marks.length ? `<p class="cg-tags">${[...new Set(marks)].map((m) => `<span class="cg-tag${m === '留白' || m === '受阻' ? ' is-pause' : ''}">${m}</span>`).join('')}</p>` : ''}
    <details class="cg-pro" data-classical><summary>${tr('专业层', 'Classical layer')}</summary>
      <p>${c.name} · ${tr('天盘', 'Heaven')} ${c.heaven.join('')} / ${tr('地盘', 'Earth')} ${c.earth}</p><p>${c.stars.join('、')}${c.qin ? '（天禽寄坤二）' : ''} · ${c.door} · ${c.god}</p>
      ${c.marks.length ? `<p>${c.marks.join('、')}</p>` : ''}
      <p>${plate.term}${plate.yuan} · ${plate.yinYang}${plate.ju}局 · 值符${plate.zhiFu.star} · 值使${plate.zhiShi.door}</p>
      <p class="muted">${tr('转盘时家奇门 · 拆补法 · 天禽寄坤二 · 晚子时入次日', 'Rotating hour plate · chaibu · Qin in Kun 2 · late Zi next day')}${plate.input?.lateZi ? tr('（本局适用）', ' (applies)') : ''}</p></details>`;
}
export function qimenBoard(plate, focus) {
  const cell = (i) => {
    const c = plate.palaces.find((x) => x.index === i);
    if (i === 5) return `<button type="button" class="cg-cell cg-q-centre" data-p15="qm-palace" data-index="5" aria-label="${tr('中五宫，整盘枢纽', 'Centre palace')}"><span class="cg-pname">${tr('中五', 'Centre')}</span><span class="cg-pstars"><b>${plate.yinYang.slice(0, 1)}${tr('遁', '')}</b></span><span class="cg-pfoot"><small data-classical>${plate.term}</small></span></button>`;
    const sel = c.index === focus.palace.index;
    return `<button type="button" class="cg-cell${sel ? ' is-selected' : ''}" data-p15="qm-palace" data-index="${i}" aria-pressed="${sel}" aria-label="${c.dir}，${DOOR_GLOSS[c.door]}，${GOD_GLOSS[c.god]}">
      <span class="cg-pname">${c.dir} <small data-classical>${c.gua}${'〇一二三四五六七八九'[i]}</small></span><span class="cg-pstars"><b>${cellPlain(c)}</b></span>
      <span class="cg-pfoot"><small>${c.stars.map((s) => STAR_GLOSS[s]).join('·')}${c.qin ? tr('（寄）', '') : ''} · ${GOD_GLOSS[c.god]}</small>${c.marks.includes('空亡') ? '<i class="cg-flag is-pause">留白</i>' : ''}</span></button>`;
  };
  return `<div class="cg-layout"><div><p class="eyebrow cg-luoshu">${tr('后天 · 洛书九宫（上南下北）', 'Later Heaven · Luoshu (south on top)')}</p><div class="cg-board cg-q-board" role="group" aria-label="${tr('九宫', 'Nine palaces')}">${LUOSHU_ROWS.flat().map(cell).join('')}</div></div>
    <aside class="cg-inspector" data-inspector tabindex="-1"><button type="button" class="cg-close" data-p15="close" aria-label="${tr('关闭', 'Close')}">×</button><div data-inspector-body>${qimenInspector(plate, focus.palace)}</div></aside></div>`;
}
export function qimenAskPage() {
  const card = questionCards(store()).find((c) => c.id === q().get('card'));
  if (!card) return `<main id="main" class="p14-page"><p>${tr('找不到这张问事卡。', 'Card not found.')}</p><a class="button" href="#/ask">${tr('一事一问', 'One Question')}</a></main>`;
  const head = `<p class="eyebrow">${tr('一事一问 · 奇门遁甲', 'One Question · Qi Men')}</p><h1 class="p15-q">${html(card.question)}</h1>`;
  if (!card.plate) {
    return `<main id="main" class="p14-page cg-page">${head}<section class="paper cg-cast"><p>${tr('以此刻起一局时家奇门。一事一局，起了就留在这张卡上。', 'Cast an hour plate for this moment. One plate per card.')}</p>
      <button type="button" class="primary" data-p15="qm-cast" data-card="${html(card.id)}">${tr('就此刻起局', 'Cast for this moment')}</button>
      <details class="cg-when"><summary>${tr('指定时间', 'Choose a time')}</summary><label>${tr('日期与时间（本地）', 'Date and time (local)')} <input type="datetime-local" data-p15="qm-when"></label>
      <button type="button" data-p15="qm-cast" data-card="${html(card.id)}" data-use-when="1">${tr('按这个时间起局', 'Cast for this time')}</button></details></section></main>`;
  }
  const plate = card.plate;
  const focus = focusPalace(plate, { topic: card.category, question: card.question });
  const lines = qimenSummary(plate, focus);
  return `<main id="main" class="p14-page cg-page cg-qimen" data-chart="qimen">${head}
    <div class="cg-summary paper"><p class="eyebrow">${tr('用神', 'Focus')} · ${QIMEN_TOPIC_LABEL[focus.key] || QIMEN_TOPIC_LABEL.时干}</p>${lines.map((l) => `<p class="cg-line">${l}</p>`).join('')}</div>
    ${qimenBoard(plate, focus)}<p class="muted cg-foot">${tr('起局于', 'Cast at')} ${html(plate.input.clock)}${plate.input.timeZone || plate.timeZone ? ` · ${html(plate.input.timeZone || plate.timeZone)}` : ''}</p>${actions('奇门遁甲', card)}</main>`;
}

export function castCard(cardId, instant = Date.now()) {
  const card = questionCards(store()).find((c) => c.id === cardId);
  if (!card || card.plate) return card;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai';
  const plate = castQimen({ instant, timeZone });
  const focus = focusPalace(plate, { topic: card.category, question: card.question });
  const c = focus.palace;
  return patchCard(cardId, { kind: 'qimen', tool: 'qimen', plate, title: `${tr('奇门遁甲', 'Qi Men')} · ${c.dir} · ${DOOR_GLOSS[c.door]}`, summary: `${c.dir}方向，${DOOR_NOTE[c.door]}。` });
}

export const P15_ROUTES = ['/ask/qimen', '/ask/ziwei'];
export function p15Page(path, state) {
  if (path === '/ask/qimen') return qimenAskPage();
  if (path === '/ask/ziwei') return ziweiAskPage(state);
  return null;
}

let mod = null;
const wide = () => matchMedia('(min-width: 1024px)').matches;
export function afterP15Render() {
  const host = document.getElementById('ziwei-host');
  if (!host || host.dataset.ready) return;
  import('./ziwei-view.js').then((m) => {
    mod = m; const z = m.mount(host);
    const id = host.dataset.card;
    if (z && id) { const card = questionCards(store()).find((c) => c.id === id); if (card && !card.summary) patchCard(id, { title: `${tr('紫微斗数', 'Zi Wei')} · ${host.dataset.focus}`, summary: m.topicSummary(z, host.dataset.focus) }); }
  });
}
function openSheet(root) { const ins = root.querySelector('[data-inspector]'); if (!ins || wide()) return; ins.classList.add('is-open'); document.body.classList.add('cg-sheet-open'); ins.querySelector('.cg-close')?.focus(); }
function closeSheet() { document.querySelectorAll('[data-inspector].is-open').forEach((x) => x.classList.remove('is-open')); document.body.classList.remove('cg-sheet-open'); }

export function installP15(rerender) {
  document.addEventListener('click', async (event) => {
    const el = event.target.closest('[data-p15]');
    if (!el) { if (event.target.classList?.contains('cg-scrim')) closeSheet(); return; }
    const act = el.dataset.p15;
    if (act === 'zw-palace') { const host = document.getElementById('ziwei-host'); mod?.select(host, el.dataset.index); openSheet(host); }
    else if (act === 'qm-palace') {
      const card = questionCards(store()).find((c) => c.id === q().get('card'));
      const c = card.plate.palaces.find((x) => x.index === Number(el.dataset.index));
      document.querySelectorAll('.cg-q-board .cg-cell').forEach((b) => { b.classList.toggle('is-selected', b === el); b.setAttribute('aria-pressed', String(b === el)); });
      document.querySelector('[data-inspector-body]').innerHTML = qimenInspector(card.plate, c);
      openSheet(document.querySelector('.cg-page'));
    }
    else if (act === 'close') closeSheet();
    else if (act === 'qm-cast') {
      let instant = Date.now();
      if (el.dataset.useWhen) { const v = document.querySelector('[data-p15="qm-when"]')?.value; if (!v) return; instant = new Date(v).getTime(); }
      castCard(el.dataset.card, instant); rerender();
    } else if (act === 'hulu') {
      const card = questionCards(store()).find((c) => c.id === el.dataset.card);
      const box = document.querySelector('[data-hulu-reading]'); box.hidden = false; box.innerHTML = `<p class="muted">${tr('葫芦在想……', 'Hulu is thinking…')}</p>`;
      const reply = await askHulu(tr('这一张卡怎么看？', 'How do I read this card?'), { reading: card?.summary || '' }, document.documentElement.lang?.startsWith('en') ? 'en' : 'zh-Hans');
      box.innerHTML = `<p class="eyebrow">${tr('葫芦说', 'Hulu says')}</p><p>${html(reply?.text || tr('先照顾好手边的事，心定了，答案也会清楚一些。', 'Look after what is close first.'))}</p>`;
    }
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && document.querySelector('[data-inspector].is-open')) closeSheet(); });
  window.addEventListener('hashchange', closeSheet);
}
