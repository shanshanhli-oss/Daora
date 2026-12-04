import { caps } from './cost.js';
import { inspectLimits, recordUse } from './limits.js';
import { chartSummary, payloadHasPii, redactQuestion, userMessage } from './payload.js';
import { SYSTEM_PROMPT } from './prompt.js';

/** Default provider: OpenRouter, model deepseek/deepseek-chat, account under Dao Wellness. */
export const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1';
export const DEFAULT_MODEL = 'deepseek/deepseek-chat';
export const DEFAULT_TIMEOUT_MS = 8000;
export const DEFAULT_MAX_TOKENS = 256;
export const DEFAULT_CORS = [
  'https://shanshanhli-oss.github.io',
  'https://rawcdn.githack.com',
  'http://127.0.0.1:5195',
  'http://localhost:5195',
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
];

const ALLOWED_DEVICE = /^[A-Za-z0-9_-]{8,80}$/;

export function allowedOrigins(env = {}) {
  if (!env.CORS_ORIGINS) return DEFAULT_CORS;
  return String(env.CORS_ORIGINS).split(/[,\s]+/).map((item) => item.trim()).filter(Boolean);
}

export function corsHeaders(origin, env) {
  const list = allowedOrigins(env);
  const allow = list.includes(origin) ? origin : list[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Daora-Device',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function isAllowedOrigin(origin, env) {
  if (!origin) return true;
  return allowedOrigins(env).includes(origin);
}

export function chatCompletionsUrl(base = DEFAULT_BASE_URL) {
  const trimmed = String(base || DEFAULT_BASE_URL).replace(/\/+$/, '');
  if (trimmed.endsWith('/chat/completions')) return trimmed;
  return `${trimmed}/chat/completions`;
}

function clientIp(request) {
  return request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
    || '';
}

function json(body, status, origin, env) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(origin, env) },
  });
}

function fallback(reason, origin, env, status = 200) {
  return json({ ok: false, fallback: true, reason }, status, origin, env);
}

async function readBody(request) {
  const type = request.headers.get('Content-Type') || '';
  if (type.includes('application/json')) return request.json();
  const text = await request.text();
  return text ? JSON.parse(text) : {};
}

function deviceFrom(request, body) {
  const raw = request.headers.get('X-Daora-Device') || body.deviceId || '';
  return ALLOWED_DEVICE.test(raw) ? raw : 'anonymous';
}

/**
 * OpenAI-compatible chat call (OpenRouter by default, DeepSeek direct if env points there).
 * Web search is off unless ENABLE_WEB_SEARCH is true and the client asked for it.
 */
export function buildUpstreamRequest(env, { question, lang, summary, search }) {
  const model = env.CHAT_MODEL || DEFAULT_MODEL;
  const searched = env.ENABLE_WEB_SEARCH === 'true' && Boolean(search);
  const body = {
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage({ question, lang, summary }) },
    ],
    max_tokens: Number(env.MAX_TOKENS) > 0 ? Number(env.MAX_TOKENS) : DEFAULT_MAX_TOKENS,
    temperature: 0.6,
  };
  if (searched) body.plugins = [{ id: 'web', max_results: 3 }];
  const headers = {
    Authorization: `Bearer ${env.CHAT_API_KEY}`,
    'Content-Type': 'application/json',
  };
  if ((env.CHAT_BASE_URL || DEFAULT_BASE_URL).includes('openrouter.ai')) {
    if (env.OPENROUTER_APP_URL) headers['HTTP-Referer'] = env.OPENROUTER_APP_URL;
    headers['X-Title'] = env.OPENROUTER_APP_TITLE || 'DAORA Hulu';
  }
  return { url: chatCompletionsUrl(env.CHAT_BASE_URL || DEFAULT_BASE_URL), headers, body, searched };
}

export async function handleRequest(request, env = {}, hooks = {}) {
  const fetchFn = hooks.fetch || globalThis.fetch;
  const now = hooks.now ? hooks.now() : new Date();
  const origin = request.headers.get('Origin') || '';

  if (request.method === 'OPTIONS') {
    if (!isAllowedOrigin(origin, env)) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
  }

  if (request.method === 'GET') {
    const { daily, monthly } = caps(env);
    return json({
      ok: true,
      provider: (env.CHAT_BASE_URL || DEFAULT_BASE_URL).includes('openrouter.ai') ? 'openrouter' : 'custom',
      model: env.CHAT_MODEL || DEFAULT_MODEL,
      search: env.ENABLE_WEB_SEARCH === 'true',
      caps: { dailyGbp: daily, monthlyGbp: monthly, questionsPerDay: Number(env.DAILY_QUESTION_LIMIT) || 20 },
    }, 200, origin, env);
  }

  if (request.method !== 'POST') return json({ ok: false, reason: 'method' }, 405, origin, env);
  if (origin && !isAllowedOrigin(origin, env)) return json({ ok: false, reason: 'origin' }, 403, origin, env);

  let body;
  try {
    body = await readBody(request);
  } catch {
    return fallback('bad_request', origin, env, 400);
  }

  const ctx = body.context || {};
  const extras = [ctx.person, ctx.name, ctx.email, ctx.place, ctx.placeZh, ctx.date, ctx.time, ctx.timeZone, body.name, body.email];
  const question = redactQuestion(body.question ?? body.text ?? '', extras);
  if (!question) return fallback('empty', origin, env, 400);
  const lang = body.lang === 'en' ? 'en' : 'zh-Hans';
  const summary = chartSummary(body.context || body.summary || {});
  if (payloadHasPii(summary) || payloadHasPii({ question })) {
    return fallback('pii', origin, env, 400);
  }

  if (!env.CHAT_API_KEY) return fallback('not_configured', origin, env, 503);

  const inspection = await inspectLimits(env, {
    deviceId: deviceFrom(request, body),
    ip: clientIp(request),
    now,
  });
  if (!inspection.ok) return fallback(inspection.reason, origin, env, inspection.reason === 'rate_limit' ? 429 : 503);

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
    return fallback(error?.name === 'AbortError' ? 'timeout' : 'upstream', origin, env, 503);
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
  return json({ ok: true, text: String(text).trim(), source: 'remote', usage: {
    prompt_tokens: usage.prompt_tokens || 0,
    completion_tokens: usage.completion_tokens || 0,
  } }, 200, origin, env);
}
