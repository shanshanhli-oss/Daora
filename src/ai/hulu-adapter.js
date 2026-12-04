/**
 * Isolated adapter for a live 葫芦 service.
 *
 * With no Worker URL (the default), every answer comes from the local canned `huluAnswer`.
 * When `VITE_HULU_WORKER_URL` is set, the adapter posts a stripped chart summary to that
 * Worker. The Worker holds the key. Never put API keys or secrets in client code.
 * If the Worker is unset, fails, rate-limits, or hits a spend cap, the local answer is used.
 */
import { huluAnswer } from './hulu-answers.js';
import { buildHuluPayload, huluDeviceId } from './hulu-payload.js';

let remote = null;
let workerUrlOverride;
let cachedWorkerConfig = null;

function envWorkerUrl() {
  try {
    const value = import.meta.env && import.meta.env.VITE_HULU_WORKER_URL;
    return typeof value === 'string' ? value.trim() : '';
  } catch {
    return '';
  }
}

/** Register (or clear with null) a live answer source. Used in tests and as an escape hatch. */
export function setHuluRemote(fn) {
  remote = typeof fn === 'function' ? fn : null;
}

/** Override the Worker URL in tests. Pass null to force local mode, undefined to restore env. */
export function setHuluWorkerUrl(url) {
  workerUrlOverride = url;
  cachedWorkerConfig = null;
}

export function huluWorkerConfig() {
  return cachedWorkerConfig;
}

/**
 * Load the Worker config GET so the chat can switch the privacy note.
 * `outsideChina` is true only when the Worker is on OpenRouter (DeepSeek's own servers pinned out).
 */
export async function loadHuluWorkerConfig({ url, fetch: fetchFn, force = false } = {}) {
  const endpoint = url || huluWorkerUrl();
  if (!endpoint) return null;
  if (cachedWorkerConfig && !force) return cachedWorkerConfig;
  try {
    const response = await (fetchFn || fetch)(endpoint, { method: 'GET' });
    const data = await response.json().catch(() => null);
    if (!data || data.ok !== true) return null;
    cachedWorkerConfig = {
      provider: data.provider || 'custom',
      outsideChina: data.outsideChina === true,
    };
    return cachedWorkerConfig;
  } catch {
    return null;
  }
}

export function huluWorkerUrl() {
  if (workerUrlOverride !== undefined) return workerUrlOverride || '';
  return envWorkerUrl();
}

export function huluMode() {
  return remote || huluWorkerUrl() ? 'remote' : 'local';
}

export async function callHuluWorker(question, context, lang, { url, fetch: fetchFn, deviceId, storage } = {}) {
  const endpoint = url || huluWorkerUrl();
  if (!endpoint) return null;
  const payload = buildHuluPayload(question, context, lang);
  const response = await (fetchFn || fetch)(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Daora-Device': deviceId || huluDeviceId(storage),
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  if (!data || data.fallback || !data.text || !String(data.text).trim()) return { fallback: true, reason: data?.reason, status: response.status };
  return { text: String(data.text).trim(), source: 'remote', usage: data.usage };
}

/** Ask 葫芦. Falls back to the local answer when no Worker is set or the live call fails. */
export async function askHulu(question, context = {}, lang = 'zh-Hans', options = {}) {
  const local = huluAnswer(question, context, lang);
  if (remote) {
    try {
      const reply = await remote(question, context, lang);
      if (reply && typeof reply.text === 'string' && reply.text.trim()) return { ...local, ...reply, source: 'remote' };
    } catch {
      // fall through to the Worker, then to the local answer
    }
  }
  if (huluWorkerUrl()) {
    try {
      const reply = await callHuluWorker(question, context, lang, options);
      if (reply && reply.text && !reply.fallback) return { ...local, text: reply.text, source: 'remote', usage: reply.usage };
    } catch {
      // fall through to the local answer
    }
  }
  return { ...local, source: 'local' };
}
