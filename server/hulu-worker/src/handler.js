import { caps } from './cost.js';
import { inspectIpBurst, inspectLimits, limitSalt, recordUse } from './limits.js';
import {
  MAX_BODY_BYTES,
  MAX_QUESTION,
  chartSummary,
  contextTooLarge,
  payloadHasPii,
  rawQuestionLength,
  redactQuestion,
  userMessage,
} from './payload.js';
import { SYSTEM_PROMPT } from './prompt.js';

/** Default provider: OpenRouter, model deepseek/deepseek-chat, account under Dao Wellness. */
export const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1';
export const DEFAULT_MODEL = 'deepseek/deepseek-chat';
export const DEFAULT_TIMEOUT_MS = 8000;
export const DEFAULT_MAX_TOKENS = 256;
/** Production allowlist: this origin only, with no path. Localhost lives in wrangler.dev.toml. */
export const PRODUCTION_ORIGIN = 'https://shanshanhli-oss.github.io';
export const DEFAULT_CORS = [PRODUCTION_ORIGIN];

/** Pin OpenRouter routing so DeepSeek's own servers are never used. Client cannot override this. */
export const OPENROUTER_PROVIDER_PIN = Object.freeze({
  ignore: Object.freeze(['DeepSeek']),
  allow_fallbacks: true,
  data_collection: 'deny',
});

export function isOpenRouterBase(env = {}) {
  return String(env.CHAT_BASE_URL || DEFAULT_BASE_URL).includes('openrouter.ai');
}

export function configuredProvider(env = {}) {
  if (isOpenRouterBase(env)) return 'openrouter';
  const base = String(env.CHAT_BASE_URL || '');
  return base.includes('deepseek.com') ? 'deepseek' : 'custom';
}

const ALLOWED_DEVICE = /^[A-Za-z0-9_-]{8,80}$/;
const SAFE_REASONS = new Set([
  'origin', 'method', 'bad_request', 'empty', 'too_long', 'pii',
  'not_configured', 'rate_limit', 'spend_cap', 'timeout', 'upstream',
]);

export function normalizeOrigin(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.origin;
  } catch {
    return '';
  }
}

export function allowedOrigins(env = {}) {
  const raw = env.CORS_ORIGINS == null || env.CORS_ORIGINS === ''
    ? DEFAULT_CORS
    : String(env.CORS_ORIGINS).split(/[,\s]+/);
  return [...new Set(raw.map(normalizeOrigin).filter(Boolean))];
}

export function isAllowedOrigin(origin, env) {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;
  return allowedOrigins(env).includes(normalized);
}

export function corsHeaders(origin, env) {
  const normalized = normalizeOrigin(origin);
  if (!isAllowedOrigin(normalized, env)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': normalized,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Daora-Device',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function chatCompletionsUrl(base = DEFAULT_BASE_URL) {
  const trimmed = String(base || DEFAULT_BASE_URL).replace(/\/+$/, '');
  if (trimmed.endsWith('/chat/completions')) return trimmed;
  return `${trimmed}/chat/completions`;
}

function clientIp(request) {
  return (request.headers.get('CF-Connecting-IP') || '').trim();
}

function json(body, status, origin, env) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (isAllowedOrigin(origin, env)) Object.assign(headers, corsHeaders(origin, env));
  return new Response(JSON.stringify(safeBody(body)), { status, headers });
}

function safeBody(body) {
  const out = { ok: Boolean(body?.ok) };
  if (body?.fallback) out.fallback = true;
  if (body?.reason) out.reason = SAFE_REASONS.has(body.reason) ? body.reason : 'upstream';
  if (body?.ok && typeof body.text === 'string') out.text = body.text;
  if (body?.ok && body.source) out.source = 'remote';
  if (body?.ok && body.usage) {
    out.usage = {
      prompt_tokens: Number(body.usage.prompt_tokens) || 0,
      completion_tokens: Number(body.usage.completion_tokens) || 0,
    };
  }
  if (body?.ok && body.caps) out.caps = body.caps;
  if (body?.ok && body.provider) out.provider = body.provider;
  if (body?.ok && body.model) out.model = body.model;
  if (body?.ok && 'search' in (body || {})) out.search = Boolean(body.search);
  if (body?.ok && 'outsideChina' in (body || {})) out.outsideChina = Boolean(body.outsideChina);
  return out;
}

function fallback(reason, origin, env, status = 200) {
  return json({ ok: false, fallback: true, reason: SAFE_REASONS.has(reason) ? reason : 'upstream' }, status, origin, env);
}

function forbid(origin, env) {
  return new Response(JSON.stringify({ ok: false, reason: 'origin' }), {
    status: 403,
    headers: { 'Content-Type': 'application/json; charset=utf-8', Vary: 'Origin' },
  });
}

async function readBody(request) {
  const declared = request.headers.get('Content-Length');
  if (declared != null && declared !== '') {
    const length = Number(declared);
    if (!Number.isFinite(length) || length < 0 || length > MAX_BODY_BYTES) {
      const error = new Error('too_long');
      error.code = 'too_long';
      throw error;
    }
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    const error = new Error('too_long');
    error.code = 'too_long';
    throw error;
  }
  if (!raw) return {};
  return JSON.parse(raw);
}

function deviceFrom(request, body) {
  const raw = request.headers.get('X-Daora-Device') || body.deviceId || '';
  return ALLOWED_DEVICE.test(raw) ? raw : 'anonymous';
}

/** Never write the question, the key, or an upstream message. Off unless LOG_QUESTIONS is true. */
export function safeLog(env, hooks, event) {
  if (env.LOG_QUESTIONS !== 'true') return;
  const log = hooks?.log || (() => {});
  log({
    route: event?.route || '',
    lang: event?.lang || '',
    length: Number(event?.length) || 0,
  });
}

/**
 * OpenAI-compatible chat call. Model id and max_tokens are fixed on the server
 * (env or these defaults). Client-sent model / token / temperature / provider fields are ignored.
 */
export function buildUpstreamRequest(env, { question, lang, summary, search }) {
  const model = env.CHAT_MODEL || DEFAULT_MODEL;
  const tokens = Number(env.MAX_TOKENS) > 0 ? Number(env.MAX_TOKENS) : DEFAULT_MAX_TOKENS;
  const searched = env.ENABLE_WEB_SEARCH === 'true' && Boolean(search);
  const openrouter = isOpenRouterBase(env);
  const body = {
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage({ question, lang, summary }) },
    ],
    max_tokens: tokens,
    temperature: 0.6,
  };
  if (searched) body.plugins = [{ id: 'web', max_results: 3 }];
  // Only pin providers on OpenRouter. DeepSeek's own API has no such field.
  if (openrouter) {
    body.provider = {
      ignore: [...OPENROUTER_PROVIDER_PIN.ignore],
      allow_fallbacks: OPENROUTER_PROVIDER_PIN.allow_fallbacks,
      data_collection: OPENROUTER_PROVIDER_PIN.data_collection,
    };
  }
  const headers = {
    Authorization: `Bearer ${env.CHAT_API_KEY}`,
    'Content-Type': 'application/json',
  };
  if (openrouter) {
    if (env.OPENROUTER_APP_URL) headers['HTTP-Referer'] = env.OPENROUTER_APP_URL;
    headers['X-Title'] = env.OPENROUTER_APP_TITLE || 'DAORA Hulu';
  }
  return { url: chatCompletionsUrl(env.CHAT_BASE_URL || DEFAULT_BASE_URL), headers, body, searched };
}

export async function handleRequest(request, env = {}, hooks = {}) {
  const fetchFn = hooks.fetch || globalThis.fetch;
  const now = hooks.now ? hooks.now() : new Date();
  const origin = request.headers.get('Origin') || '';

  if (!isAllowedOrigin(origin, env)) return forbid(origin, env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
  }

  if (request.method === 'GET') {
    const { daily, monthly } = caps(env);
    return json({
      ok: true,
      provider: configuredProvider(env),
      outsideChina: isOpenRouterBase(env),
      model: env.CHAT_MODEL || DEFAULT_MODEL,
      search: env.ENABLE_WEB_SEARCH === 'true',
      caps: { dailyGbp: daily, monthlyGbp: monthly, questionsPerDay: Number(env.DAILY_QUESTION_LIMIT) || 20 },
    }, 200, origin, env);
  }

  if (request.method !== 'POST') return json({ ok: false, reason: 'method' }, 405, origin, env);

  let body;
  try {
    body = await readBody(request);
  } catch (error) {
    return fallback(error?.code === 'too_long' ? 'too_long' : 'bad_request', origin, env, 400);
  }

  const rawQuestion = body.question ?? body.text ?? '';
  if (rawQuestionLength(rawQuestion) > MAX_QUESTION) return fallback('too_long', origin, env, 400);

  const ctx = body.context || {};
  const extras = [ctx.person, ctx.name, ctx.email, ctx.place, ctx.placeZh, ctx.date, ctx.time, ctx.timeZone, body.name, body.email];
  const question = redactQuestion(rawQuestion, extras);
  if (!question) return fallback('empty', origin, env, 400);
  if (contextTooLarge(body.context || body.summary || {})) return fallback('too_long', origin, env, 400);
  const lang = body.lang === 'en' ? 'en' : 'zh-Hans';
  const summary = chartSummary(body.context || body.summary || {});
  if (contextTooLarge(summary)) return fallback('too_long', origin, env, 400);
  if (payloadHasPii(summary) || payloadHasPii({ question })) {
    return fallback('pii', origin, env, 400);
  }

  safeLog(env, hooks, { route: summary.page?.route, lang, length: rawQuestionLength(rawQuestion) });

  if (!env.CHAT_API_KEY || !limitSalt(env)) return fallback('not_configured', origin, env, 503);

  const burst = await inspectIpBurst(env, { ip: clientIp(request), now });
  if (!burst.ok) {
    const reason = burst.reason === 'not_configured' ? 'not_configured' : 'rate_limit';
    return fallback(reason, origin, env, reason === 'rate_limit' ? 429 : 503);
  }

  const inspection = await inspectLimits(env, {
    deviceId: deviceFrom(request, body),
    ip: clientIp(request),
    now,
  });
  if (!inspection.ok) return fallback(inspection.reason, origin, env, inspection.reason === 'rate_limit' ? 429 : 503);

  // Client-sent model, max_tokens, temperature and similar fields are ignored.
  const upstream = buildUpstreamRequest(env, { question, lang, summary, search: body.search });
  const timeout = Number(env.TIMEOUT_MS) > 0 ? Number(env.TIMEOUT_MS) : DEFAULT_TIMEOUT_MS;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), timeout);
  let response;
  try {
    response = await fetchFn(upstream.url, {
      method: 'POST',
      headers: upstream.headers,
      body: JSON.stringify(upstream.body),
      signal: abort.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    const reason = error?.name === 'AbortError' ? 'timeout' : 'upstream';
    return fallback(reason, origin, env, 503);
  }
  clearTimeout(timer);

  let payload;
  try {
    payload = await response.json();
  } catch {
    return fallback('upstream', origin, env, 503);
  }
  const text = payload?.choices?.[0]?.message?.content;
  if (!response.ok || !text || !String(text).trim()) {
    return fallback('upstream', origin, env, 503);
  }

  const usage = payload.usage || {};
  await recordUse(env, inspection, usage, { searched: upstream.searched });
  return json({
    ok: true,
    text: String(text).trim(),
    source: 'remote',
    usage: {
      prompt_tokens: usage.prompt_tokens || 0,
      completion_tokens: usage.completion_tokens || 0,
    },
  }, 200, origin, env);
}
