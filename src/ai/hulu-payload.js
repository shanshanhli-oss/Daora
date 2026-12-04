/** Privacy line shown in the 葫芦 chat when a live Worker URL is set (OpenRouter default). */
export const HULU_PRIVACY_NOTE = {
  'zh-Hans': '提问会发往中国境外的第三方 AI 服务（OpenRouter / DeepSeek）以生成回答，只附带命盘摘要，不含姓名。Daora 不会存储你的问题。',
  en: 'Questions are sent to a third-party AI provider (OpenRouter / DeepSeek) outside China to generate the reply, with only the chart summary and no names, and are not stored by Daora.',
};

/** In-chat note when the Worker is pointed at DeepSeek's own API. No "outside China" claim. */
export const HULU_PRIVACY_NOTE_DIRECT = {
  'zh-Hans': '提问会发送给第三方 AI 服务（DeepSeek）以生成回答，只附带命盘摘要，不含姓名。Daora 不会存储你的问题。',
  en: 'Questions are sent to a third-party AI provider (DeepSeek) to generate the reply, with only the chart summary and no names, and are not stored by Daora.',
};

/** Pick the in-chat note from Worker config. Defaults to the OpenRouter (outside China) wording. */
export function privacyNoteForConfig(config) {
  if (config && (config.outsideChina === false || (config.provider && config.provider !== 'openrouter'))) {
    return HULU_PRIVACY_NOTE_DIRECT;
  }
  return HULU_PRIVACY_NOTE;
}

/**
 * What the browser may send to the 葫芦 Worker: a chart summary and the current page.
 * Names, emails, and raw birth place or time stay on the device.
 */
import { elementCounts } from './detail.js';

const DEVICE_KEY = 'daora-hulu-device';

export function huluDeviceId(storage) {
  const store = storage ?? (typeof localStorage === 'undefined' ? null : localStorage);
  if (!store) return 'anonymous-device';
  try {
    let id = store.getItem(DEVICE_KEY);
    if (!id) {
      id = (globalThis.crypto?.randomUUID?.() || `d${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
      store.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return 'anonymous-device';
  }
}

export function wantsWebSearch(question) {
  return /(?:\bsearch\b|网上|联网|查一下|搜一下)/i.test(String(question ?? ''));
}

export function buildHuluPayload(question, context = {}, lang = 'zh-Hans') {
  const chart = context.chart;
  const pillars = chart?.pillars
    ? {
        year: String(chart.pillars.year || ''),
        month: String(chart.pillars.month || ''),
        day: String(chart.pillars.day || ''),
        hour: String(chart.pillars.hour || ''),
      }
    : undefined;
  const elements = chart?.pillars ? elementCounts(chart.pillars).counts : context.elements;
  return {
    question: String(question ?? '').slice(0, 500),
    lang: lang === 'en' ? 'en' : 'zh-Hans',
    search: wantsWebSearch(question),
    context: {
      route: context.route || '/',
      title: context.title || '',
      isExample: Boolean(context.isExample),
      pillars,
      elements,
      today: context.today
        ? {
            day: context.today.day,
            element: context.today.element,
            affinity: context.today.affinity,
            title: context.today.title,
            intro: context.today.intro,
            step: context.today.step,
          }
        : undefined,
      lot: context.lot ? { no: context.lot.no, title: context.lot.title, grade: context.lot.grade } : undefined,
      hexagram: context.cast?.name ? { name: context.cast.name } : undefined,
    },
  };
}
