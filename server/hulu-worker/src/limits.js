import { caps, microToGbp, tokensToMicroGbp } from './cost.js';

export const DEFAULT_QUESTION_LIMIT = 20;
export const DEFAULT_IP_BURST_PER_MINUTE = 30;

const text = new TextEncoder();

export async function hashValue(value, salt = '') {
  const bytes = await crypto.subtle.digest('SHA-256', text.encode(`${salt}:${value}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

/** Worker secret only — no public default. A missing or short value fails closed. */
export const MIN_LIMIT_SALT = 16;

export function limitSalt(env) {
  const salt = typeof env?.LIMIT_SALT === 'string' ? env.LIMIT_SALT.trim() : '';
  return salt.length >= MIN_LIMIT_SALT ? salt : '';
}

export function utcParts(now = new Date()) {
  const iso = now.toISOString();
  return { day: iso.slice(0, 10), month: iso.slice(0, 7) };
}

function numberOrZero(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * KV-backed daily question limits (device id and IP) plus global spend caps.
 * A miss or a full store fails closed toward the local fallback.
 */
export async function inspectLimits(env, { deviceId, ip, now = new Date() }) {
  const salt = limitSalt(env);
  if (!salt) return { ok: false, reason: 'not_configured' };
  const kv = env.HULU_LIMITS;
  if (!kv?.get) return { ok: false, reason: 'not_configured' };
  const { day, month } = utcParts(now);
  const deviceKey = `u:d:${await hashValue(deviceId || 'none', salt)}:${day}`;
  const ipKey = `u:i:${await hashValue(ip || 'none', salt)}:${day}`;
  const dayKey = `s:d:${day}`;
  const monthKey = `s:m:${month}`;
  const limit = Number(env.DAILY_QUESTION_LIMIT);
  const questionLimit = Number.isFinite(limit) && limit > 0 ? limit : DEFAULT_QUESTION_LIMIT;
  const { daily, monthly } = caps(env);

  const [deviceCount, ipCount, daySpend, monthSpend] = await Promise.all([
    kv.get(deviceKey), kv.get(ipKey), kv.get(dayKey), kv.get(monthKey),
  ]);
  const used = {
    device: numberOrZero(deviceCount),
    ip: numberOrZero(ipCount),
    day: numberOrZero(daySpend),
    month: numberOrZero(monthSpend),
  };
  if (used.device >= questionLimit || used.ip >= questionLimit) {
    return { ok: false, reason: 'rate_limit', used, questionLimit, daily, monthly, keys: { deviceKey, ipKey, dayKey, monthKey } };
  }
  if (microToGbp(used.day) >= daily || microToGbp(used.month) >= monthly) {
    return { ok: false, reason: 'spend_cap', used, questionLimit, daily, monthly, keys: { deviceKey, ipKey, dayKey, monthKey } };
  }
  return { ok: true, used, questionLimit, daily, monthly, keys: { deviceKey, ipKey, dayKey, monthKey } };
}

export async function recordUse(env, inspection, usage = {}, { searched = false } = {}) {
  const kv = env.HULU_LIMITS;
  if (!kv?.put || !inspection?.keys) return;
  const cost = tokensToMicroGbp(usage.prompt_tokens, usage.completion_tokens, env, { searched });
  const { deviceKey, ipKey, dayKey, monthKey } = inspection.keys;
  const used = inspection.used || { device: 0, ip: 0, day: 0, month: 0 };
  const dayTtl = 60 * 60 * 48;
  const monthTtl = 60 * 60 * 24 * 40;
  await Promise.all([
    kv.put(deviceKey, String(used.device + 1), { expirationTtl: dayTtl }),
    kv.put(ipKey, String(used.ip + 1), { expirationTtl: dayTtl }),
    kv.put(dayKey, String(used.day + cost), { expirationTtl: dayTtl }),
    kv.put(monthKey, String(used.month + cost), { expirationTtl: monthTtl }),
  ]);
  return cost;
}


/**
 * Per-IP burst limit, checked alongside the daily device + IP counters.
 * Uses a Cloudflare rate-limiting binding when `HULU_RATE_LIMIT` is bound,
 * and always counts against KV as well so the limit holds in tests and without the binding.
 */
export async function inspectIpBurst(env, { ip, now = new Date() }) {
  const salt = limitSalt(env);
  if (!salt) return { ok: false, reason: 'not_configured' };
  if (typeof env.HULU_RATE_LIMIT?.limit === 'function') {
    const result = await env.HULU_RATE_LIMIT.limit({ key: ip || 'none' });
    if (!result || result.success === false) return { ok: false, reason: 'rate_limit' };
  }
  const kv = env.HULU_LIMITS;
  const configured = Number(env.IP_BURST_PER_MINUTE);
  const limit = Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_IP_BURST_PER_MINUTE;
  if (!kv?.get || !kv?.put) return { ok: false, reason: 'not_configured' };
  const minute = Math.floor((now instanceof Date ? now.getTime() : Number(now)) / 60000);
  const key = `u:b:${await hashValue(ip || 'none', salt)}:${minute}`;
  const used = numberOrZero(await kv.get(key));
  if (used >= limit) return { ok: false, reason: 'rate_limit' };
  await kv.put(key, String(used + 1), { expirationTtl: 120 });
  return { ok: true };
}
