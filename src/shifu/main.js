import { shareProfiles, unshareProfile } from './attach.js';
import { profiles } from '../p13/store.js';
import './style.css';
import '../fonts/english.css';
import './english.css';
import { tr, html, english, setLanguage } from '../platform/format.js';
import { billing, initialBilling } from './billing.js';
import { consentKey, consentStore } from './consent.js';
import { refund } from './refund.js';
import { report, evidence } from './report.js';
import { rules } from './rules.js';
import { realtime } from './realtime/index.js';
import { mockTranslation, samples } from './translation/index.js';
import { render, chartForDownload, marks, bubbles, roomMessage, syncCopy, clock, stamp, fee, names, mediaNames } from './views.js';

const root = document.querySelector('#shifu');
const params = new URLSearchParams(location.search);
const role = params.get('role') === 'shifu' ? 'shifu' : 'client';
const shifu = role === 'shifu';
const store = shifu ? null : consentStore(localStorage);
const sampleTime = new Date('2026-11-28T19:30:24Z').getTime();
const chatSamples = () =>
  samples
    .toSorted((a, b) => a.minute - b.minute)
    .map((line) => ({ ...line, id: 'sample-' + line.minute, at: sampleTime + ((line.minute - 30) * 60 - 24) * 1000 }));
const now = () => Date.now();
const state = {
  role,
  shifu,
  room: params.get('room') || 'sample',
  peer: shifu ? 'client' : 'shifu',
  billing: initialBilling(),
  sync: 'waiting',
  annotations: new Map(),
  messages: chatSamples(),
  both: params.has('both') ? params.get('both') === '1' : shifu,
  tool: 0,
  ink: 0,
  inkLabel: '',
  mode: 0,
  peerMode: shifu && params.has('demo') ? 1 : 0,
  available: true,
  ...(store ? { privacy: store.read() } : {}),
};
const adapter = realtime();
let stream;
let toastTimer;
let pointer;

function route() {
  const target = location.hash.slice(1) || 'hub';
  if (['report', 'report-status'].includes(target) && !shifu) return 'hub';
  if (['consent', 'feedback', 'feedback-status', 'notice'].includes(target) && shifu) return 'hub';
  return target;
}

function seedBilling(stage) {
  const tick = now();
  state.demoTesting = stage === 'testing';
  state.sampleBillingAt = stage === 'billing';
  const room = ['room', 'media', 'translation', 'translation-preview', 'annotation', 'report'].includes(route());
  const elapsed = room ? 728000 : 6000;
  state.billing = billing(initialBilling(), {
    type: 'test',
    now: tick - (stage === 'billing' ? elapsed + 30000 : stage === 'testing' ? 12000 : 36000),
  });
  if (stage === 'failed') state.billing = billing(state.billing, { type: 'fail', now: tick });
  if (stage === 'billing') for (const side of ['client', 'shifu']) applyBill('ready', { now: tick - elapsed }, side);
}

function enter() {
  state.route = route();
  state.reply = false;
  if (state.route === 'precall' && state.billing.stage === 'idle') start();
  if (state.route === 'report') {
    const firstLine = Date.parse('2026-11-28T21:07:00Z');
    const sample = Array.from({ length: 3 }, (_, i) => ({ at: firstLine + i * 60000, flagged: true }));
    state.evidence = evidence(sample, sample[1].at);
  }
  draw();
}
function go(target) {
  if (target === state.route) draw();
  else location.hash = target;
}
function time() {
  state.left = Math.max(0, Math.ceil((state.billing.testAt + rules.freeTestSeconds * 1000 - now()) / 1000)) || 0;
  state.elapsed =
    Math.min(rules.pricing.minutes * 60, Math.max(0, Math.floor((now() - state.billing.startedAt) / 1000))) || 0;
}
function draw() {
  const openDemo = root.querySelector('.demo')?.open;
  state.downloadOpen = root.querySelector('.download')?.open;
  time();
  state.sync = adapter.status;
  root.dataset.route = state.route;
  root.innerHTML = render(state);
  if (openDemo && root.querySelector('.demo')) root.querySelector('.demo').open = true;
  updateVideo();
}
function toast(text) {
  state.toast = text;
  const node = root.querySelector('.toast');
  if (node) {
    node.hidden = false;
    node.textContent = text;
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = '';
    const current = root.querySelector('.toast');
    if (current) current.hidden = true;
  }, 3000);
}
function applyBill(type, payload, side = role) {
  state.billing = billing(state.billing, { ...payload, type, role: side });
}
function billEvent(type, payload = { now: now() }) {
  applyBill(type, payload);
  adapter.send(type, payload);
  draw();
}
function start(voice = false) {
  state.sampleBillingAt = false;
  state.demoTesting = false;
  if (voice) changeMode(1);
  billEvent('test', { now: now(), voice });
  go('precall');
}
function finish(reason, remote = false) {
  stopMedia();
  if (reason === 'line-drop') state.refund = refund(state.refund, 'line-drop');
  const amount = state.billing.refund ?? 0;
  const paid = state.billing.paid ?? 0;
  toast(
    shifu
      ? tr(`示例 · 已结算 ${fee(paid)}`, `Example · Paid ${fee(paid)}`)
      : tr(`示例 · 退款 ${fee(amount)}`, `Example · Refund ${fee(amount)}`),
  );
  if (!shifu) go(reason === 'line-drop' ? 'feedback-status' : 'feedback');
  else if (remote || reason !== 'report') go('hub');
}

for (const type of ['test', 'ready', 'fail', 'end'])
  adapter.on(type, (payload, side) => {
    const previous = state.billing;
    if (type === 'test' && state.billing.stage === 'ended') state.billing = initialBilling();
    applyBill(type, payload, side);
    if (type === 'end' && previous !== state.billing) finish(payload.reason, true);
    draw();
  });
adapter.on('hello', () => {
  adapter.send('pulse');
  if (state.billing.stage === 'testing') adapter.send('test', { now: state.billing.testAt });
});
adapter.on('tool', ({ tool }, side) => {
  if (side !== 'shifu' || !Number.isInteger(tool) || tool < 0 || tool > 3) return;
  state.tool = tool;
  draw();
});
adapter.on('media', ({ mode }, side) => {
  if (!mediaNames[mode]) return;
  state.peerMode = mode;
  draw();
  toast(
    tr(`${names(side)}已切换到${tr(...mediaNames[mode])}`, `${names(side)} switched to ${tr(...mediaNames[mode])}`),
  );
});
adapter.on('annotation', (mark, side) => annotation(mark, side));
adapter.on('chat', (line, side) => appendChat({ ...line, role: side }));
adapter.connect(state.room, role);
adapter.send('hello');
setInterval(() => adapter.send('pulse'), 5000);

function updateVideo() {
  const video = root.querySelector('video');
  if (video && stream && state.mode === 0 && stream.getVideoTracks().some((track) => track.readyState === 'live')) {
    video.srcObject = stream;
    video.hidden = false;
  }
}
function stopMedia() {
  stream?.getTracks().forEach((track) => track.stop());
  stream = undefined;
}
function changeMode(mode) {
  state.mode = mode;
  if (mode !== 0) {
    stream?.getVideoTracks().forEach((track) => track.stop());
    if (mode === 2) stopMedia();
  }
  adapter.send('media', { mode });
  draw();
}
async function enable() {
  const mode = state.mode === 1 ? 1 : 0;
  try {
    stopMedia();
    stream = await navigator.mediaDevices.getUserMedia({ video: mode === 0, audio: true });
    if (!['room', 'translation', 'precall', 'media'].includes(state.route)) {
      stopMedia();
      return;
    }
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !state.muted;
    });
    changeMode(mode);
  } catch {
    changeMode(2);
    toast(tr('设备暂不可用，已切换到头像。', 'The device is unavailable. Showing your photo instead.'));
  }
}
function annotation(mark, side) {
  if (mark.remove) state.annotations.delete(mark.id);
  else if (
    Array.isArray(mark.points) &&
    mark.points.length &&
    mark.points.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))
  ) {
    state.annotations.set(mark.id, { ...mark, role: side });
    if (mark.kind === 0)
      setTimeout(
        () => {
          state.annotations.delete(mark.id);
          updateMarks();
        },
        matchMedia('(prefers-reduced-motion: reduce)').matches ? 2000 : 600,
      );
  }
  updateMarks();
}
function updateMarks() {
  const layer = root.querySelector('.ink');
  if (layer) layer.innerHTML = marks(state);
  root.querySelectorAll('[data-sample-mark]').forEach((node) => {
    if (!state.annotations.has(node.dataset.sampleMark)) node.remove();
  });
}
function sendMark(mark) {
  annotation(mark, role);
  adapter.send('annotation', mark);
}
function appendChat(line) {
  if (state.messages.some(({ id }) => id === line.id)) return;
  state.messages.push(line);
  const peek = root.querySelector('.room-last-message');
  if (peek) peek.innerHTML = roomMessage(state);
  const list = root.querySelector('.bubbles');
  if (list) {
    list.innerHTML = bubbles(state);
    list.scrollTop = list.scrollHeight;
  }
}
function sendChat(text, source = english || !shifu ? 'en' : 'zh') {
  const line = { ...mockTranslation.translate(text, source), source, id: crypto.randomUUID(), at: now() };
  appendChat({ ...line, role });
  adapter.send('chat', line);
}

function download(asPdf) {
  const title = tr('这是你自己的记录', 'This is your own record');
  const content = state.messages
    .map((line) => `${tr('示例', 'Example')} · ${stamp(line.at)} · ${names(line.role)}\n${line.zh}\n${line.en}`)
    .join('\n\n');
  if (asPdf) {
    const popup = window.open('', '_blank');
    if (!popup) return;
    popup.opener = null;
    const chart = chartForDownload(state);
    popup.document.write(
      `<!doctype html><html lang="${english ? 'en' : 'zh-Hans'}"><meta charset="utf-8"><title>DAORA</title><style>body{font:14px serif;padding:2rem}pre{white-space:pre-wrap}.board{position:relative}svg{position:absolute;inset:0;width:100%;height:100%;stroke:#72531f;fill:none}text{fill:#222;stroke:none}td,th{padding:.3rem}</style><h1>${title}</h1>${chart}<pre>${html(content)}</pre></html>`,
    );
    popup.document.close();
    popup.focus();
    popup.print();
    return;
  }
  const url = URL.createObjectURL(new Blob([title + '\n\n' + content], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'daora-sample-chat.txt';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

root.addEventListener('click', ({ target }) => {
  const trigger = target.closest('[data-action]');
  const action = trigger?.dataset.action;
  if (!action) return;
  if (action.startsWith('media-')) return changeMode(Number(action.at(-1)));
  if (action.startsWith('tool-') && shifu) {
    state.tool = Number(action.at(-1));
    adapter.send('tool', { tool: state.tool });
    return draw();
  }
  if (action.startsWith('ink-')) {
    const kind = Number(action.at(-1));
    if (kind === 5) {
      const mark = [...state.annotations.values()].findLast((item) => item.role === role);
      if (mark) sendMark({ id: mark.id, remove: true });
    } else state.ink = kind;
    return draw();
  }
  if (action.startsWith('lang-')) {
    state.both = action.endsWith('1');
    return draw();
  }
  if (action.startsWith('refund:')) {
    state.refund = refund(state.refund, action.endsWith(':drop') ? 'line-drop' : action.split(':')[1]);
    return draw();
  }
  if (action === 'attach-pick') { state.attachChosen = [trigger.dataset.id]; state.attachPending = true; return draw(); }
  if (action === 'attach-toggle') {
    const id = trigger.dataset.id;
    const set = new Set(state.attachChosen || []);
    if (trigger.checked) set.add(id); else set.delete(id);
    state.attachChosen = [...set];
    return draw();
  }
  if (action === 'attach-many') { if ((state.attachChosen || []).length) state.attachPending = true; return draw(); }
  if (action === 'attach-cancel') { state.attachPending = null; return draw(); }
  if (action === 'attach-confirm') {
    const chosen = profiles().filter((item) => (state.attachChosen || []).includes(item.id));
    if (chosen.length) shareProfiles(localStorage, chosen);
    state.attachPending = null;
    state.attachChosen = [];
    toast(tr('档案已分享给这位师傅。', 'Profiles shared with this practitioner.'));
    return draw();
  }
  if (action === 'attach-view') { state.attachView = trigger.dataset.id; state.hepanPair = null; return draw(); }
  if (action === 'shifu-hepan') {
    const form = trigger.closest('form');
    const a = form.querySelector('[name=a]').value;
    const b = form.querySelector('[name=b]').value;
    if (a !== b) { state.hepanPair = [a, b]; draw(); document.querySelector('.shifu-hepan')?.scrollIntoView(); }
    return undefined;
  }
  if (action === 'attach-withdraw') { unshareProfile(localStorage); return draw(); }
  if (action === 'report:advance') {
    state.report = report(state.report ?? (state.route === 'notice' ? 'reminder' : 'received'), 'advance');
    return draw();
  }
  switch (action) {
    case 'language': {
      const next = english ? 'zh-Hans' : 'en';
      setLanguage(next);
      localStorage.setItem('daora-lang', next);
      params.set('lang', next);
      history.replaceState(null, '', '?' + params + location.hash);
      draw();
      break;
    }
    case 'start':
      start();
      break;
    case 'voice-test':
      start(true);
      break;
    case 'ready':
      billEvent('ready');
      break;
    case 'fail':
      billEvent('fail');
      break;
    case 'skip': {
      state.billing = initialBilling();
      billEvent('test', { now: now() - rules.freeTestSeconds * 1000 });
      break;
    }
    case 'both':
      seedBilling('billing');
      draw();
      break;
    case 'precall':
      go('precall');
      break;
    case 'room':
      go('room');
      break;
    case 'reschedule':
      go('hub');
      toast(tr('示例 · 可以稍后再约。', 'Example · You can book another time.'));
      break;
    case 'enable':
      void enable();
      break;
    case 'mute':
      state.muted = !state.muted;
      stream?.getAudioTracks().forEach((track) => {
        track.enabled = !state.muted;
      });
      draw();
      break;
    case 'private':
      state.private = !state.private;
      draw();
      break;
    case 'report':
      if (shifu) go('report');
      break;
    case 'end':
    case 'drop': {
      const reason = action === 'drop' ? 'line-drop' : role;
      billEvent('end', { now: now(), reason });
      finish(reason);
      break;
    }
    case 'sample-chat': {
      const line = samples.find((sample) => sample.role === role);
      const source = shifu ? 'zh' : 'en';
      sendChat(line[source], source);
      break;
    }
    case 'txt':
      download(false);
      break;
    case 'pdf':
      download(true);
      break;
    case 'reply':
      state.reply = true;
      draw();
      break;
    case 'view-master-section':
      root.querySelector('#' + trigger.dataset.target)?.scrollIntoView({ block: 'start' });
      trigger.closest('details')?.removeAttribute('open');
      break;
    case 'view-master-schedule':
      toast(tr('示例 · 陈先生尚未共享资料。', 'Example · Mr Chen hasn’t shared his chart.'));
      break;
    case 'withdraw-consent':
      state.privacy = store.dispatch('withdraw');
      draw();
      root.querySelector('[data-field=consent]')?.focus({ preventScroll: true });
      break;
    case 'focus-consent':
      root.querySelector('[data-field=consent]')?.focus();
      break;
    case 'delete-data':
      state.messages = [];
      state.annotations.clear();
      state.privacy = store.dispatch('withdraw');
      draw();
      toast(tr('此标签页的记录已删除。', 'Records in this tab were deleted.'));
      break;
  }
});

root.addEventListener('input', ({ target }) => {
  if (target.name === 'ink-label') state.inkLabel = target.value;
  if (target.name === 'private') state.notes = target.value;
});
root.addEventListener('change', ({ target }) => {
  if (target.dataset.field === 'consent' && store) {
    state.privacy = store.dispatch(target.checked ? 'enable' : 'withdraw');
    draw();
    root.querySelector('[data-field=consent]')?.focus({ preventScroll: true });
  }
  if (target.dataset.field === 'available') state.available = target.checked;
});
root.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(event.target);
  if (event.target.id === 'chat-form') {
    const text = fields.get('message').trim();
    if (text) sendChat(text);
    event.target.reset();
  } else if (event.target.id === 'feedback-form') {
    state.refund = refund(state.refund, 'submit');
    go('feedback-status');
  } else if (event.target.id === 'report-form' && shifu) {
    if (!fields.has('reason')) {
      const reason = event.target.elements.reason[0];
      reason.setCustomValidity(tr('请选择一个原因。', 'Choose a reason.'));
      reason.reportValidity();
      reason.setCustomValidity('');
      return;
    }
    state.report = report(state.report, 'submit');
    if (fields.has('end')) {
      billEvent('end', { now: now(), reason: 'report' });
      finish('report');
    }
    go('report-status');
  } else if (event.target.id === 'reply-form') {
    state.reply = false;
    draw();
    toast(tr('示例 · 已收到。', 'Example · Received.'));
  }
});

function point(event, layer) {
  const box = layer.getBoundingClientRect();
  return [
    Math.round(((event.clientX - box.left) * 500) / box.width),
    Math.round(((event.clientY - box.top) * 400) / box.height),
  ];
}
root.addEventListener('pointerdown', (event) => {
  const layer = event.target.closest('.ink');
  if (!layer || event.button !== 0) return;
  if (state.ink === 4) {
    const [x, y] = point(event, layer);
    const found = [...state.annotations.values()].findLast((mark) =>
      mark.points.some(([a, b]) => Math.hypot(x - a, y - b) < 35),
    );
    if (found) sendMark({ id: found.id, remove: true });
    return;
  }
  layer.setPointerCapture(event.pointerId);
  pointer = { layer, id: event.pointerId, points: [point(event, layer)] };
});
root.addEventListener('pointermove', (event) => {
  if (pointer?.id === event.pointerId && pointer.points.length < 300) pointer.points.push(point(event, pointer.layer));
});
root.addEventListener('pointerup', (event) => {
  if (pointer?.id !== event.pointerId) return;
  const points = state.ink === 0 ? pointer.points.slice(0, 1) : [...pointer.points, point(event, pointer.layer)];
  pointer = undefined;
  if (state.ink !== 3 || state.inkLabel.trim())
    sendMark({ id: crypto.randomUUID(), kind: state.ink, points, label: state.inkLabel });
});
root.addEventListener('pointercancel', () => {
  pointer = undefined;
});

addEventListener('hashchange', () => {
  if (!['precall', 'room', 'translation', 'report', 'media'].includes(route())) stopMedia();
  enter();
});
addEventListener('pagehide', stopMedia);
addEventListener('storage', ({ key }) => {
  if (key === consentKey && store) {
    state.privacy = store.read();
    draw();
  }
});
setInterval(() => {
  const previousLeft = state.left;
  const previousStage = state.billing.stage;
  applyBill('tick', { now: now() });
  time();
  if (previousStage === 'billing' && state.billing.stage === 'ended') finish('finished');
  if ((previousLeft && !state.left && state.route === 'precall') || previousStage !== state.billing.stage) draw();
  root.querySelectorAll('[data-clock]').forEach((node) => {
    if (node.textContent !== '—')
      node.textContent = clock(state.billing.stage === 'billing' ? state.elapsed : state.left);
  });
  root.querySelectorAll('[data-sync]').forEach((node) => {
    if (node.dataset.sync === adapter.status) return;
    node.dataset.sync = adapter.status;
    node.innerHTML = syncCopy(adapter.status);
  });
}, 250);

setLanguage(
  params.get('lang') === 'en' || (!params.has('lang') && localStorage.getItem('daora-lang') === 'en')
    ? 'en'
    : 'zh-Hans',
);
if (['testing', 'failed', 'billing'].includes(params.get('demo'))) seedBilling(params.get('demo'));
if (['received', 'reminder', 'restricted', 'closed'].includes(params.get('status')))
  state.report = params.get('status');
if (['submitted', 'under-review', 'refunded', 'not-refunded'].includes(params.get('status')))
  state.refund = params.get('status');
if (params.get('marks') === '1') {
  for (const [anchor, side, kind, points] of [
    ['month-branch', 'shifu', 1, [[190, 85], [262, 155]]],
    ['day-stem', 'client', 0, [[330, 92]]],
    ['current-cycle', 'client', 2, [[210, 345], [250, 343]]],
  ]) {
    const id = 'sample-' + anchor;
    state.annotations.set(id, { id, anchor, role: side, kind, points });
  }
}
enter();
import '../fonts/apple.css';
