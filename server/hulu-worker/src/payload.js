/**
 * Strip the live 葫芦 request down to a chart summary and page context.
 * Never forward names, emails, or a raw birth place or time — even if the client sent them.
 */
const PILLAR_KEYS = ['year', 'month', 'day', 'hour'];
const ELEMENT_KEYS = ['木', '火', '土', '金', '水'];
const TODAY_KEYS = ['day', 'element', 'affinity', 'title', 'intro', 'step'];
const DROP_KEYS = /^(name|person|email|mail|phone|tel|place|placezh|address|city|cityid|timezone|longitude|latitude|date|time|birthday|birthplace|birthtime|input|preset)$/i;

const EMAIL = /\b[A-Z0-9._+%-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const ISO_DATE = /\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/g;
const CLOCK = /\b\d{1,2}:\d{2}(?::\d{2})?\b/g;
const TEL = /\+?\d[\d\s().-]{7,}\d/g;

export const MAX_QUESTION = 500;
export const MAX_CONTEXT_CHARS = 2048;
export const MAX_BODY_BYTES = 8192;

export function redactQuestion(text, extra = []) {
  let value = String(text ?? '');
  for (const item of extra) {
    if (item && String(item).trim().length >= 2) {
      const pattern = new RegExp(String(item).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      value = value.replace(pattern, '[redacted]');
    }
  }
  return value
    .replace(EMAIL, '[redacted-email]')
    .replace(ISO_DATE, '[redacted-date]')
    .replace(CLOCK, '[redacted-time]')
    .replace(TEL, '[redacted-number]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_QUESTION);
}

function pillarText(value) {
  if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 8);
  if (Array.isArray(value) && value.length >= 2) return `${value[0]}${value[1]}`.slice(0, 8);
  return '';
}

function elementCounts(raw = {}) {
  const counts = {};
  for (const key of ELEMENT_KEYS) {
    const n = Number(raw[key]);
    if (Number.isFinite(n) && n >= 0 && n <= 16) counts[key] = Math.round(n);
  }
  return Object.keys(counts).length ? counts : undefined;
}

function todaySummary(raw = {}) {
  const out = {};
  for (const key of TODAY_KEYS) {
    if (raw[key] == null || raw[key] === '') continue;
    const value = redactQuestion(String(raw[key]));
    if (value) out[key] = value.slice(0, 80);
  }
  return Object.keys(out).length ? out : undefined;
}

function walkDrop(value, depth = 0) {
  if (value == null || depth > 6) return undefined;
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => walkDrop(item, depth + 1));
  const out = {};
  for (const [key, item] of Object.entries(value)) {
    if (DROP_KEYS.test(key)) continue;
    out[key] = walkDrop(item, depth + 1);
  }
  return out;
}

/**
 * Build the only context object that may leave the Worker toward the model.
 * @param {object} context
 */
export function chartSummary(context = {}) {
  const chart = context.chart && typeof context.chart === 'object' ? context.chart : context;
  const pillarsIn = chart.pillars || context.pillars || {};
  const pillars = {};
  for (const key of PILLAR_KEYS) {
    const text = pillarText(pillarsIn[key]);
    if (text) pillars[key] = text;
  }
  const elements = elementCounts(context.elements || chart.elements || chart.counts);
  const dayStem = pillars.day ? pillars.day[0] : undefined;
  const page = {
    route: String(context.route || context.page?.route || '/').slice(0, 64),
  };
  const title = redactQuestion(context.page?.title || context.title || '');
  if (title && !DROP_KEYS.test('title')) page.title = title.slice(0, 40);
  const lot = context.lot && typeof context.lot === 'object'
    ? {
        ...(Number.isInteger(context.lot.no) ? { no: context.lot.no } : {}),
        ...(context.lot.title ? { title: redactQuestion(context.lot.title).slice(0, 40) } : {}),
        ...(context.lot.grade ? { grade: redactQuestion(context.lot.grade).slice(0, 40) } : {}),
      }
    : undefined;
  const hexagram = context.cast?.name || context.hexagram?.name
    ? { name: redactQuestion(context.cast?.name || context.hexagram.name).slice(0, 40) }
    : undefined;
  const summary = {
    pillars: Object.keys(pillars).length ? pillars : undefined,
    elements,
    dayStem,
    today: todaySummary(context.today),
    page,
    lot: lot && Object.keys(lot).length ? lot : undefined,
    hexagram,
    isExample: Boolean(context.isExample),
  };
  return walkDrop(summary);
}

export function payloadHasPii(value) {
  const blob = JSON.stringify(value ?? '');
  if (/[A-Z0-9._+%-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(blob) || /@/.test(blob)) return true;
  if (/\b\d{4}[-/.]\d{1,2}[-/.]\d{1,2}\b/.test(blob)) return true;
  return /"(name|person|email|mail|place|placeZh|timeZone|longitude|birthPlace|date|time)"/i.test(blob);
}

export function userMessage({ question, lang, summary }) {
  const language = lang === 'en' ? 'English' : 'Simplified Chinese';
  return [
    `Language: ${language}.`,
    `Page: ${summary.page?.route || '/'}${summary.page?.title ? ` (${summary.page.title})` : ''}.`,
    summary.pillars ? `Pillars: year ${summary.pillars.year || '—'}, month ${summary.pillars.month || '—'}, day ${summary.pillars.day || '—'}, hour ${summary.pillars.hour || '—'}.` : 'No chart summary is available.',
    summary.elements ? `Five-phase counts: ${ELEMENT_KEYS.map((key) => `${key} ${summary.elements[key] ?? 0}`).join(', ')}.` : '',
    summary.dayStem ? `Day stem: ${summary.dayStem}.` : '',
    summary.today ? `Today's rhythm: ${[summary.today.day, summary.today.element, summary.today.affinity, summary.today.title].filter(Boolean).join(' · ')}.` : '',
    summary.lot ? `Today's lot: no. ${summary.lot.no ?? ''} ${summary.lot.title || ''} ${summary.lot.grade || ''}.` : '',
    summary.hexagram ? `Current hexagram: ${summary.hexagram.name}.` : '',
    summary.isExample ? 'This is an example chart, not a private one.' : '',
    `Question: ${question}`,
  ].filter(Boolean).join('\n');
}


export function contextTooLarge(summary) {
  return JSON.stringify(summary ?? {}).length > MAX_CONTEXT_CHARS;
}

export function rawQuestionLength(value) {
  return String(value ?? '').length;
}
