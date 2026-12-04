/**
 * The resting 葫芦: sits bottom-right with a gentle float, can be dragged (position kept in
 * localStorage), only travels while guiding the tour, and opens a small chat when tapped.
 */
import './hulu.css';
import idle from '../journey/hulu-idle.png';
import { askHulu, huluMode, huluWorkerConfig, loadHuluWorkerConfig } from '../ai/hulu-adapter.js';
import { privacyNoteForConfig } from '../ai/hulu-payload.js';
import { HULU_SUGGESTIONS } from '../ai/hulu-answers.js';
import { english, html, tr } from './format.js';
import { startHuluDust } from './hulu-dust.js';
import { appendHuluMessage } from './hulu-render.js';

export const huluPositionKey = 'daora-hulu-pos';
const FLOATING = '#platform > .space-guide, #platform > .journey-guide, #platform #world .journey-guide';
const RESTING_OBSTACLES = '.bottom-nav, .space-chips > *, .space-quiet-line, .space-title';
let options = { context: () => ({}), tour: null, reduced: () => false };
let drag = null;
let swallowClick = false;
let opener = null;

function savedPosition() {
  try {
    const value = JSON.parse(localStorage.getItem(huluPositionKey));
    return Number.isFinite(value?.right) && Number.isFinite(value?.bottom) ? value : null;
  } catch {
    return null;
  }
}

function size(node) {
  const box = node.querySelector('summary')?.getBoundingClientRect();
  return { width: box?.width || 60, height: box?.height || 86 };
}

function clampPosition(node, right, bottom) {
  const { width, height } = size(node);
  return {
    right: Math.round(Math.max(6, Math.min(right, innerWidth - width - 6))),
    bottom: Math.round(Math.max(6, Math.min(bottom, innerHeight - height - 6))),
  };
}

function restingPosition(node) {
  const phone = innerWidth <= 700;
  const right = phone ? 14 : 28;
  const { width } = size(node);
  let bottom = phone ? 18 : 28;
  const span = [innerWidth - right - width - 8, innerWidth - right + 8];
  for (const item of document.querySelectorAll(RESTING_OBSTACLES)) {
    if (node.contains(item) || !item.getClientRects().length) continue;
    const box = item.getBoundingClientRect();
    if (box.top < innerHeight * 0.55 || box.right < span[0] || box.left > span[1]) continue;
    bottom = Math.max(bottom, innerHeight - box.top + 12);
  }
  return { right, bottom };
}

/** Put a floating 葫芦 in its resting place (or the saved, dragged place). */
export function placeHulu(node) {
  if (!node) return;
  if (node.closest('dialog')) {
    delete node.dataset.huluFloat;
    node.style.removeProperty('--hulu-right');
    node.style.removeProperty('--hulu-bottom');
    return;
  }
  node.dataset.huluFloat = '';
  const saved = savedPosition();
  const position = saved ? clampPosition(node, saved.right, saved.bottom) : restingPosition(node);
  node.dataset.huluPlaced = saved ? 'saved' : 'rest';
  node.style.setProperty('--hulu-right', position.right + 'px');
  node.style.setProperty('--hulu-bottom', position.bottom + 'px');
}

export function floatingHulu(root = document) {
  return root.querySelector(FLOATING);
}

function chatPanel() {
  let panel = document.querySelector('.hulu-chat');
  if (panel) return panel;
  document.body.insertAdjacentHTML('beforeend', `<section class="hulu-chat" role="dialog" aria-modal="false" aria-labelledby="hulu-chat-title" hidden>
    <header><img src="${idle}" alt=""><div><h2 id="hulu-chat-title"></h2><p class="hulu-chat-note"></p></div>
    <button type="button" class="hulu-chat-close" data-hulu="close"></button></header>
    <div class="hulu-log" role="log" aria-live="polite"></div>
    <div class="hulu-chips"></div>
    <form class="hulu-form"><label class="hulu-sr" for="hulu-input"></label>
      <input id="hulu-input" name="question" autocomplete="off" maxlength="120">
      <button type="submit"></button></form>
  </section>`);
  panel = document.querySelector('.hulu-chat');
  panel.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = panel.querySelector('#hulu-input');
    ask(input.value);
    input.value = '';
  });
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.hulu === 'close') closeHuluChat();
    else if (button.dataset.hulu === 'tour') {
      closeHuluChat(false);
      options.tour?.();
    } else if (button.dataset.question) ask(button.dataset.question);
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeHuluChat();
    }
  });
  return panel;
}

function paintPrivacyNote(panel) {
  const note = panel.querySelector('.hulu-chat-note');
  if (!note) return;
  if (huluMode() === 'local') {
    note.textContent = tr('本地示例回答，不会上传你的问题', 'Local example answers · Your question stays on this device');
    note.removeAttribute('data-hulu-privacy');
    return;
  }
  const copy = privacyNoteForConfig(huluWorkerConfig());
  note.textContent = tr(copy['zh-Hans'], copy.en);
  note.setAttribute('data-hulu-privacy', /outside China|中国境外/.test(copy.en + copy['zh-Hans']) ? 'openrouter' : 'direct');
}

function bubble(panel, from, text) {
  return appendHuluMessage(panel.querySelector('.hulu-log'), from, text);
}

async function ask(question) {
  const text = String(question ?? '').trim();
  if (!text) return;
  const panel = chatPanel();
  bubble(panel, 'me', text);
  const reply = await askHulu(text, options.context(), english ? 'en' : 'zh-Hans');
  const item = bubble(panel, 'hulu', reply.text);
  item.dataset.intent = reply.intent;
}

/** Open the chat beside the resting 葫芦. */
export function openHuluChat(trigger) {
  const panel = chatPanel();
  opener = trigger ?? null;
  panel.querySelector('#hulu-chat-title').textContent = tr('葫芦 · 随身问', 'Hulu · Ask me');
  paintPrivacyNote(panel);
  if (huluMode() !== 'local') {
    loadHuluWorkerConfig().then(() => {
      if (panel.isConnected && !panel.hidden) paintPrivacyNote(panel);
    });
  }
  const close = panel.querySelector('.hulu-chat-close');
  close.textContent = '×';
  close.setAttribute('aria-label', tr('关闭', 'Close'));
  panel.querySelector('.hulu-sr').textContent = tr('问葫芦', 'Ask Hulu');
  panel.querySelector('#hulu-input').placeholder = tr('问问葫芦…', 'Ask Hulu…');
  panel.querySelector('.hulu-form button').textContent = tr('问', 'Ask');
  const route = options.context().route;
  panel.querySelector('.hulu-chips').innerHTML = HULU_SUGGESTIONS.map(([zh, en]) => {
    const text = english ? en : zh;
    return `<button type="button" data-question="${html(text)}">${html(text)}</button>`;
  }).join('') + (route === '/space' && options.tour ? `<button type="button" data-hulu="tour">${tr('空间导览', 'Space tour')}</button>` : '');
  if (panel.lang !== (english ? 'en' : 'zh-Hans')) {
    panel.querySelector('.hulu-log').replaceChildren();
    panel.lang = english ? 'en' : 'zh-Hans';
  }
  if (!panel.querySelector('.hulu-msg'))
    bubble(panel, 'hulu', tr('我在。可以问我五行、今天的气，或者这一页是什么意思。', 'I am here. Ask me about your five phases, today’s qi, or what this page is for.'));
  panel.hidden = false;
  document.documentElement.setAttribute('data-hulu-chat', '');
  placeChat(panel);
  panel.querySelector('#hulu-input').focus({ preventScroll: true });
}

function placeChat(panel) {
  const hulu = floatingHulu();
  const box = hulu?.querySelector('summary')?.getBoundingClientRect();
  if (!box || innerWidth <= 700) {
    panel.style.removeProperty('--chat-right');
    panel.style.removeProperty('--chat-bottom');
    return;
  }
  const right = Math.max(12, Math.min(innerWidth - box.left + 12, innerWidth - 372));
  const bottom = Math.max(12, Math.min(innerHeight - box.bottom, innerHeight - 460));
  panel.style.setProperty('--chat-right', right + 'px');
  panel.style.setProperty('--chat-bottom', bottom + 'px');
}

export function closeHuluChat(restoreFocus = true) {
  const panel = document.querySelector('.hulu-chat');
  if (!panel || panel.hidden) return;
  panel.hidden = true;
  document.documentElement.removeAttribute('data-hulu-chat');
  if (restoreFocus && opener?.isConnected) opener.focus({ preventScroll: true });
  opener = null;
}

function onPointerDown(event) {
  const summary = event.target.closest?.('[data-hulu-float] summary');
  if (!summary || event.button > 0) return;
  const node = summary.closest('[data-hulu-float]');
  const style = getComputedStyle(node);
  drag = {
    node, summary, id: event.pointerId, x: event.clientX, y: event.clientY,
    right: parseFloat(node.style.getPropertyValue('--hulu-right')) || parseFloat(style.right) || 0,
    bottom: parseFloat(node.style.getPropertyValue('--hulu-bottom')) || parseFloat(style.bottom) || 0,
    moved: false,
  };
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  if (!drag.moved) {
    drag.moved = true;
    drag.node.dataset.dragging = '';
    drag.summary.setPointerCapture?.(event.pointerId);
  }
  event.preventDefault();
  const position = clampPosition(drag.node, drag.right - dx, drag.bottom - dy);
  drag.node.style.setProperty('--hulu-right', position.right + 'px');
  drag.node.style.setProperty('--hulu-bottom', position.bottom + 'px');
}

function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.id) return;
  if (drag.moved) {
    delete drag.node.dataset.dragging;
    const right = parseFloat(drag.node.style.getPropertyValue('--hulu-right'));
    const bottom = parseFloat(drag.node.style.getPropertyValue('--hulu-bottom'));
    try {
      localStorage.setItem(huluPositionKey, JSON.stringify({ right, bottom }));
    } catch {
      // private mode: the position lasts for this page only
    }
    drag.node.dataset.huluPlaced = 'saved';
    swallowClick = true;
    setTimeout(() => {
      swallowClick = false;
    }, 350);
  }
  drag = null;
}

function onClick(event) {
  const summary = event.target.closest?.('.journey-guide > summary');
  const button = event.target.closest?.('[data-action="hulu-chat"]');
  if (button) {
    event.preventDefault();
    openHuluChat(button);
    return;
  }
  if (!summary || summary.closest('dialog')) return;
  event.preventDefault();
  if (swallowClick) return;
  const panel = document.querySelector('.hulu-chat');
  if (panel && !panel.hidden && opener === summary) closeHuluChat();
  else openHuluChat(summary);
}

/** Wire the 葫芦 once. `context()` returns the local page/chart/today facts for answers. */
export function setupHulu(config) {
  options = { ...options, ...config };
  if (setupHulu.done) return;
  setupHulu.done = true;
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('pointermove', onPointerMove, { passive: false });
  document.addEventListener('pointerup', onPointerUp);
  document.addEventListener('pointercancel', onPointerUp);
  document.addEventListener('click', onClick, true);
  addEventListener('resize', () => {
    placeHulu(floatingHulu());
    const panel = document.querySelector('.hulu-chat');
    if (panel && !panel.hidden) placeChat(panel);
  });
  addEventListener('hashchange', () => closeHuluChat(false));
  startHuluDust(() => options.reduced());
}

/** Call after every render. */
export function afterRenderHulu() {
  placeHulu(floatingHulu());
  startHuluDust(() => options.reduced());
}
