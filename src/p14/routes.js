/** Pass 14 routes and actions: 今日运势, the 台面, results, 问葫芦, reminder, and the one-screen 一事一问. */
import { tr, english } from '../platform/format.js';
import { meihuaByTime, buildFigure, trigramByNumber, movingByNumber } from '../divination/meihua.js';
import { calendarFacts } from '../divination/calendar.js';
import { askHulu } from '../ai/hulu-adapter.js';
import { profiles, questionCards, saveQuestionCard } from '../p13/store.js';
import { lockDraw, todayDraw, updateDraw, localDay } from './daily.js';
import { coinCast, yarrowCast, jiaobeiCast, drawStick } from './casting.js';
import { LUZU_SAMPLE } from './luzu-sample.js';
import { reminderPrefs, saveReminderPrefs, reminderDue, nextReminderAt, notificationSupport, REMINDER_COPY, REMINDER_SHOWN_KEY } from './reminder.js';
import * as sound from './sound.js';
import { resultBody, reminderSection, askPage, soonPage, meihuaAskPage, recommend, toolName, meihuaPlain, todayParts } from './views.js';
import { sceneTime } from './hitboxes.js';

const HULU_KEY = 'daora-hulu-daily';
const store = () => localStorage;
let revealed = 0;
let askDraft = { people: ['self'] };
let meihuaCast = null;
let selectedTool = '';
let lastToday = null;
let todayHost = null;
/** main.js registers how to re-render the unified 今日运势 sheet section in place. */
export const setTodayHost = (fn) => { todayHost = fn; };

const wall = (d = new Date()) => ({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() });
const query = () => new URLSearchParams(location.hash.split('?')[1] || '');
const todayStem = () => { const p = calendarFacts(wall()).pillars?.day; return { stem: String(p || '').slice(0, 1), gz: String(p || '') }; };

export const plainFor = ({ result }) => {
  const body = resultBody({ tool: 'liuyao', result }, { plainFor: () => '' });
  const moving = result.values.filter((v) => v === 6 || v === 9).length;
  return moving
    ? tr(`本卦「${body.title}」，有 ${moving} 个动爻：事情正在变，之卦是它可能去的方向。慢慢看，不急着下结论。`, `Primary “${body.title}” with ${moving} moving line(s): things are shifting. No need to conclude quickly.`)
    : tr(`本卦「${body.title}」，六爻安静：按现在的样子慢慢走就好。`, `Primary “${body.title}”, no moving lines: keep your present pace.`);
};

const make = {
  qian: () => ({ no: drawStick(LUZU_SAMPLE.length) }),
  liuyao: () => coinCast(),
  shicao: () => yarrowCast(),
  jiaobei: () => jiaobeiCast(),
  meihua: () => { const f = meihuaByTime(wall()); return { base: f.base, changed: f.changed, moving: f.moving, ti: f.ti, yong: f.yong, relations: { tiYong: f.relations.tiYong }, inputs: f.inputs }; },
};

function saveCard(record) {
  if (record.cardId) return record;
  const body = resultBody(record, { plainFor });
  const card = saveQuestionCard(store(), { question: record.intent || tr('今日运势', 'Today'), category: tr('今日一抽', 'Daily draw'), values: record.result.values ?? null });
  const cards = questionCards(store());
  const i = cards.findIndex((c) => c.id === card.id);
  cards[i] = { ...cards[i], kind: 'daily', tool: record.tool, title: `${toolName(record.tool)} · ${body.title}`, summary: body.summary };
  store().setItem('daora-question-cards', JSON.stringify(cards));
  return updateDraw(store(), { cardId: card.id }) || record;
}

function finish(tool, intent = '') {
  const { record } = lockDraw(store(), tool, make[tool]);
  if (intent && !record.intent) updateDraw(store(), { intent });
  saveCard(todayDraw(store()));
  revealed = 0;
  selectedTool = '';
  sound.qing();
  refreshToday(true);
}

/** Re-render only the inline 今日运势 section, in place. */
function refreshToday(toResult = false) {
  if (todayHost) todayHost();
  if (toResult) document.querySelector('#p14-today [data-result]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  guideAvoid();
}

export function p14Today(chart, isExample) {
  lastToday = [chart, isExample];
  const { stem, gz } = todayStem();
  const q = query();
  const draw = todayDraw(store());
  const hulu = JSON.parse(store().getItem(HULU_KEY) || 'null');
  if (!selectedTool && q.get('tool') && !draw) selectedTool = ['qian', 'liuyao', 'shicao', 'jiaobei'].includes(q.get('tool')) ? q.get('tool') : '';
  return todayParts({ todayStem: stem, todayGz: gz, selfStem: chart?.pillars?.day?.[0], draw, tool: selectedTool, time: sceneTime(new Date(), q.get('scene') || ''),
    revealed, isExample, plainFor, huluLeft: hulu?.day !== localDay() });
}

/** Old deep links (#/today, #/today/table, #/today/result) open the inline section in 我的空间. */
export function todayDeepLink() {
  const path = (location.hash.slice(1) || '/').split('?')[0];
  if (!['/today', '/today/table', '/today/result'].includes(path)) return false;
  const q = query();
  const next = new URLSearchParams({ today: '1' });
  for (const k of ['tool', 'scene']) if (q.get(k)) next.set(k, q.get(k));
  history.replaceState(null, '', `#/space?${next}`);
  return true;
}
export function afterTodayRender() {
  guideAvoid();
}

/** Hide the floating 葫芦 while it would sit over the 台面 band, the inline panel or the 一事一问 method rows. */
export function guideAvoid() {
  const guides = [...document.querySelectorAll('#platform > .journey-guide, .space-guide[data-hulu-float]')];
  if (!guides.length) { document.documentElement.classList.remove('p14-hulu-away'); return; }
  let away = false;
  for (const guide of guides) away = avoidOne(guide) || away;
  document.documentElement.classList.toggle('p14-hulu-away', away);
}
function avoidOne(guide) {
  if (guide.open) { guide.classList.remove('p14-guide-away'); return false; }
  guide.classList.remove('p14-guide-away');
  const g = guide.getBoundingClientRect();
  const hit = [...document.querySelectorAll('.tm-band, .tm-chips, .tm-panel, .p14-inline-result, .p14-method')].some((el) => {
    const r = el.getBoundingClientRect();
    return r.width && g.left < r.right && g.right > r.left && g.top < r.bottom && g.bottom > r.top;
  });
  guide.classList.toggle('p14-guide-away', hit);
  return hit;
}

export function p14Page(path, { chart, isExample, head }) {
  const q = query();
  if (path === '/ask' && !q.has('view')) return askPage({ people: profiles(store()).filter((p) => p.relation !== '本人'), draft: askDraft });
  if (path === '/ask/meihua') { const card = questionCards(store()).find((c) => c.id === q.get('card')); return meihuaAskPage(card, meihuaCast && meihuaCast.card === card?.id ? meihuaCast.fig : null); }
  if (path === '/ask/soon') return soonPage(q.get('m') === 'qimen' ? 'qimen' : 'ziwei', `<a class="button" href="#/chart">${tr('先看我的命盘', 'See my chart')}</a>`);
  return null;
}

export function p14Me() { return reminderSection(reminderPrefs(store()), notificationSupport()); }

function holdStart(button) {
  const tool = button.dataset.tool;
  button.classList.add('is-holding');
  if (tool === 'qian') sound.bamboo(); else if (tool === 'liuyao') sound.coins(); else sound.blocks();
  const timer = setTimeout(() => { button.classList.remove('is-holding'); cast(tool); }, 1200);
  const cancel = () => { clearTimeout(timer); button.classList.remove('is-holding'); };
  button.addEventListener('pointerup', cancel, { once: true });
  button.addEventListener('pointerleave', cancel, { once: true });
}

function intent() { return document.querySelector('.p14-intent input')?.value.trim() || ''; }
function cast(tool) {
  if (tool === 'liuyao') {
    lockDraw(store(), 'liuyao', make.liuyao);
    if (intent()) updateDraw(store(), { intent: intent() });
    revealed += 1;
    const li = document.querySelector(`.tm-lines [data-line="${revealed - 1}"]`);
    if (li) li.classList.add('on');
    if (revealed >= 6) finish('liuyao');
    return;
  }
  if (tool === 'shicao') {
    sound.stalks();
    document.querySelector('.tm-stalks')?.classList.add('is-counting');
    const text = intent();
    setTimeout(() => finish('shicao', text), 2400);
    return;
  }
  finish(tool, intent());
}

async function motion(tool) {
  const note = document.querySelector('.tm-note');
  const DM = window.DeviceMotionEvent;
  try {
    if (DM && typeof DM.requestPermission === 'function') {
      const state = await DM.requestPermission();
      if (state !== 'granted') throw new Error('denied');
    } else if (!DM) throw new Error('none');
  } catch {
    if (note) note.textContent = tr('没有拿到摇动权限，可以改用长按。', 'No motion permission; press and hold instead.');
    return;
  }
  if (note) note.textContent = tr('让手机感觉到你在摇 · 只用于这一次', 'Shake gently · used for this cast only');
  let last = 0;
  const onMove = (e) => {
    const a = e.accelerationIncludingGravity || {};
    const force = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
    if (force > 30 && Date.now() - last > 900) { last = Date.now(); window.removeEventListener('devicemotion', onMove); cast(tool); if (tool === 'liuyao' && revealed < 6) setTimeout(() => window.addEventListener('devicemotion', onMove), 600); }
  };
  window.addEventListener('devicemotion', onMove);
}

async function hulu(question, context, target) {
  const box = document.querySelector('[data-hulu-reading]');
  if (box) box.innerHTML = `<p class="muted">${tr('葫芦在想……', 'Hulu is thinking…')}</p>`;
  const reply = await askHulu(question, context, english ? 'en' : 'zh-Hans');
  const text = reply?.text || tr('先照顾好手边的事，心定了，答案也会清楚一些。', 'Look after what is close; answers clear as the mind settles.');
  if (target === 'daily') { updateDraw(store(), { hulu: text }); store().setItem(HULU_KEY, JSON.stringify({ day: localDay() })); }
  if (box) box.innerHTML = `<p class="eyebrow">${tr('葫芦说', 'Hulu says')}${reply?.source === 'local' ? tr(' · 本地', ' · offline') : ''}</p><p data-hulu-text>${text.replace(/</g, '&lt;')}</p>`;
}

function routeAsk(form) {
  const question = form.question.value.trim();
  if (!question) { form.question.focus(); form.question.setAttribute('aria-invalid', 'true'); return; }
  const method = form.querySelector('input[name=method]:checked')?.value || recommend({ ...askDraft, question })[0];
  const card = saveQuestionCard(store(), { question, category: askDraft.topic || '' });
  askDraft = { people: ['self'] };
  const target = { meihua: `/ask/meihua?card=${card.id}`, qimen: `/ask/qimen?card=${card.id}`, ziwei: `/ask/ziwei?card=${card.id}`, bazi: '/chart', hepan: '/hepan', shifu: `/masters?topic=${encodeURIComponent(question)}` }[method];
  location.hash = target;
}

export function installP14(rerender) {
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-p14]');
    if (!el) return;
    const act = el.dataset.p14;
    if (act === 'tool') { if (todayDraw(store())) return; revealed = 0; selectedTool = el.dataset.tool; refreshToday(); document.querySelector('#p14-today .tm-panel')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (act === 'tool-close') { selectedTool = ''; refreshToday(); }
    else if (act === 'cast') cast(el.dataset.tool);
    else if (act === 'motion') motion(el.dataset.tool);
    else if (act === 'fill') { lockDraw(store(), 'liuyao', make.liuyao); revealed = 6; finish('liuyao', intent()); }
    else if (act === 'meihua-today') finish('meihua');
    else if (act === 'hulu') { const d = todayDraw(store()); if (d) hulu(tr('今天这一抽怎么看？', 'How should I read today’s draw?'), { draw: resultBody(d, { plainFor }).summary, tool: d.tool }, 'daily'); }
    else if (act === 'hulu-card') hulu(tr('这一卦怎么看？', 'How do I read this?'), { reading: meihuaCast ? meihuaPlain(meihuaCast.fig).text : '' }, 'card');
    else if (act === 'topic') { askDraft.topic = askDraft.topic === el.dataset.value ? '' : el.dataset.value; keepAsk(); }
    else if (act === 'person') { const v = el.dataset.value; const set = new Set(askDraft.people || []); set.has(v) ? set.delete(v) : set.add(v); askDraft.people = [...set]; keepAsk(); }
    else if (act === 'ask-save') { const f = document.getElementById('ask14-form'); if (f.question.value.trim()) { saveQuestionCard(store(), { question: f.question.value.trim(), category: askDraft.topic || '' }); location.hash = '/cards'; } }
    else if (act === 'meihua-time') { const f = meihuaByTime(wall()); meihuaCast = { card: el.dataset.card, fig: f }; saveMeihua(el.dataset.card, f); rerender(); }
    else if (act === 'reminder-toggle') toggleReminder(el);
  });
  document.addEventListener('pointerdown', (event) => { const b = event.target.closest('[data-p14="hold"]'); if (b) { event.preventDefault(); holdStart(b); } });
  // The band objects: a soft glow while pressed; a tiny name tip on long-press (hover shows it on desktop via CSS).
  document.addEventListener('pointerdown', (event) => {
    const spot = event.target.closest('.tm-band .tm-spot');
    if (!spot) return;
    spot.classList.add('is-pressed');
    const tip = setTimeout(() => spot.classList.add('show-tip'), 450);
    const end = () => { clearTimeout(tip); spot.classList.remove('is-pressed'); setTimeout(() => spot.classList.remove('show-tip'), 900); };
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) spot.addEventListener(type, end, { once: true });
  });
  document.addEventListener('contextmenu', (event) => { if (event.target.closest('.tm-band')) event.preventDefault(); });
  // Wide screens: the stage hides the bottom-left widgets, so a trigger that just opened it can't keep focus — move focus into the stage
  // (its close button), and let Escape close it from anywhere on the page.
  const openStage = () => matchMedia('(min-width: 701px)').matches && document.querySelector('#space-sheet[data-active="rhythm"]:not([hidden])');
  document.addEventListener('click', (event) => {
    if (!event.target.closest?.('[aria-controls="space-sheet"]')) return;
    setTimeout(() => {
      const stage = openStage(); const active = document.activeElement;
      if (stage && (!active || active === document.body || getComputedStyle(active).visibility === 'hidden')) stage.querySelector('.space-sheet-close')?.focus({ preventScroll: true });
    }, 60);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    const stage = openStage();
    if (stage && !document.querySelector('#platform')?.contains(event.target)) stage.querySelector('.space-sheet-close')?.click();
  });
  // Wide screens: the 今日运势 stage is modal; a click on the dimmed backdrop (the stage itself, outside the sheet) closes it.
  document.addEventListener('click', (event) => {
    if (!event.target.matches?.('.space-stage') || !matchMedia('(min-width: 701px)').matches) return;
    document.querySelector('#space-sheet[data-active="rhythm"]:not([hidden]) .space-sheet-close')?.click();
  });
  document.addEventListener('keydown', (event) => { const b = event.target.closest?.('[data-p14="hold"]'); if (b && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); cast(b.dataset.tool); } });
  document.addEventListener('input', (event) => { if (event.target.id === 'ask14-q') { askDraft.question = event.target.value; } });
  document.addEventListener('change', (event) => {
    if (event.target.matches('[data-p14="reminder-time"]')) { const p = reminderPrefs(store()); saveReminderPrefs(store(), { ...p, time: event.target.value }); scheduleReminder(); }
    if (event.target.name === 'method' && event.target.closest('#ask14-form')) askDraft.method = event.target.value;
  });
  document.addEventListener('submit', (event) => {
    if (event.target.id === 'ask14-form') { event.preventDefault(); routeAsk(event.target); }
    if (event.target.id === 'meihua3-form') {
      event.preventDefault();
      const [a, b, c] = ['n1', 'n2', 'n3'].map((n) => Math.max(1, Math.min(999, Number(event.target[n].value) || 1)));
      // 三数: first → 上卦, second → 下卦, 动爻 from the sum of all three.
      const f = meihuaByNumbersThree(a, b, c);
      meihuaCast = { card: event.target.dataset.card, fig: f };
      saveMeihua(event.target.dataset.card, f);
      rerender();
    }
  });
  function keepAsk() { const f = document.getElementById('ask14-form'); if (f) askDraft.question = f.question.value; const m = f?.querySelector('input[name=method]:checked'); if (m && askDraft.method) askDraft.method = m.value; rerender(); }
  window.addEventListener('scroll', () => requestAnimationFrame(guideAvoid), { passive: true });
  window.addEventListener('resize', guideAvoid);
  setInterval(guideAvoid, 350);
  for (const type of ['click', 'keyup', 'transitionend']) document.addEventListener(type, () => setTimeout(guideAvoid, 0), true); // the guide glides to sheet triggers; keep it off the band while it moves
  document.addEventListener('toggle', guideAvoid, true);
  scheduleReminder();
}

/** 三数起卦: 上卦 = a, 下卦 = b, 动爻 = (a + b + c) mod 6. */
function meihuaByNumbersThree(a, b, c) {
  return { method: 'meihua-three', inputs: { a, b, c }, ...buildFigure({ upper: trigramByNumber(a), lower: trigramByNumber(b), moving: movingByNumber(a + b + c) }) };
}

function saveMeihua(cardId, f) {
  const cards = questionCards(store());
  const i = cards.findIndex((c) => c.id === cardId);
  if (i < 0) return;
  cards[i] = { ...cards[i], kind: 'meihua', tool: 'meihua', no: f.base.no, title: `${tr('梅花易数', 'Plum blossom')} · ${f.base.name}`, summary: meihuaPlain(f).text };
  store().setItem('daora-question-cards', JSON.stringify(cards));
}

async function toggleReminder(input) {
  const on = input.checked;
  const note = document.querySelector('[data-reminder-note]');
  saveReminderPrefs(store(), { ...reminderPrefs(store()), enabled: on });
  // Permission is only ever asked here, after the user switches the reminder on.
  if (on && notificationSupport() === 'default') {
    try { await Notification.requestPermission(); } catch { /* unsupported */ }
  }
  if (note && on) note.textContent = notificationSupport() === 'granted'
    ? tr(`好的，每天 ${reminderPrefs(store()).time} 提醒你（页面开着或在后台时）。`, `Done: a reminder at ${reminderPrefs(store()).time} each day (while DAORA is open).`)
    : tr('浏览器没有开通知，打开 DAORA 时会在页面上轻轻提醒。', 'No browser notifications; DAORA will remind you on the page.');
  scheduleReminder();
}

let reminderTimer;
function scheduleReminder() {
  clearTimeout(reminderTimer);
  const prefs = reminderPrefs(store());
  if (!prefs.enabled) return;
  const check = () => {
    const due = reminderDue(prefs, { shownDay: store().getItem(REMINDER_SHOWN_KEY) || '', drawn: Boolean(todayDraw(store())), day: localDay() });
    if (!due) return;
    store().setItem(REMINDER_SHOWN_KEY, localDay());
    if (notificationSupport() === 'granted') { try { new Notification(tr(REMINDER_COPY.title, REMINDER_COPY.titleEn), { body: tr(REMINDER_COPY.body, REMINDER_COPY.bodyEn), tag: 'daora-daily' }); } catch { /* ignore */ } }
    else showBanner();
  };
  check();
  const next = nextReminderAt(prefs);
  if (next) reminderTimer = setTimeout(() => { check(); scheduleReminder(); }, Math.min(2 ** 31 - 1, Math.max(1000, next - Date.now())));
}
function showBanner() {
  if (document.querySelector('.p14-banner')) return;
  const el = document.createElement('a');
  el.className = 'p14-banner'; el.href = '#/today'; el.setAttribute('role', 'status');
  el.innerHTML = `<strong>${tr(REMINDER_COPY.title, REMINDER_COPY.titleEn)}</strong> ${tr(REMINDER_COPY.body, REMINDER_COPY.bodyEn)}`;
  el.addEventListener('click', () => el.remove());
  document.body.append(el);
}
