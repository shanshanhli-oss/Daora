import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DEFAULT_BASE_URL, DEFAULT_MODEL, DEFAULT_CORS, PRODUCTION_ORIGIN, OPENROUTER_PROVIDER_PIN, buildUpstreamRequest, configuredProvider, handleRequest, isAllowedOrigin, isOpenRouterBase, safeLog } from '../server/hulu-worker/src/handler.js';
import { tokensToMicroGbp } from '../server/hulu-worker/src/cost.js';
import { MAX_QUESTION, chartSummary, payloadHasPii, redactQuestion } from '../server/hulu-worker/src/payload.js';
import { BANNED_PROMPT, SYSTEM_PROMPT, promptPasses } from '../server/hulu-worker/src/prompt.js';

const NOW = new Date('2026-12-04T12:00:00Z');
const ORIGIN = 'https://shanshanhli-oss.github.io';

function memoryKv(map = new Map()) {
  return {
    map,
    async get(key) {
      return map.has(key) ? map.get(key) : null;
    },
    async put(key, value) {
      map.set(key, String(value));
    },
  };
}

function baseEnv(extra = {}) {
  return {
    CHAT_BASE_URL: DEFAULT_BASE_URL,
    CHAT_MODEL: DEFAULT_MODEL,
    CHAT_API_KEY: 'test-not-a-real-key',
    ENABLE_WEB_SEARCH: 'false',
    DAILY_QUESTION_LIMIT: '20',
    DAILY_SPEND_CAP_GBP: '1',
    MONTHLY_SPEND_CAP_GBP: '20',
    TIMEOUT_MS: '8000',
    LIMIT_SALT: 'unit-test-limit-salt',
    HULU_LIMITS: memoryKv(),
    ...extra,
  };
}

function mockChat({ text = '慢慢来，先把一件小事收尾。', status = 200, usage = { prompt_tokens: 80, completion_tokens: 40 }, capture, hang = false } = {}) {
  return async (url, init) => {
    capture?.push({ url, init, body: JSON.parse(init.body) });
    if (hang) {
      await new Promise((resolve, reject) => {
        init.signal?.addEventListener('abort', () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        });
      });
    }
    return new Response(JSON.stringify({ choices: [{ message: { content: text } }], usage }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
}

function post(body, { env, fetch, origin = ORIGIN, device = 'device-test-aaa', ip = '203.0.113.10' } = {}) {
  const request = new Request('https://hulu.example/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
      'X-Daora-Device': device,
      'CF-Connecting-IP': ip,
    },
    body: JSON.stringify(body),
  });
  return handleRequest(request, env, { fetch, now: () => NOW });
}

const dirtyContext = {
  person: 'Holly Li',
  name: 'Holly Li',
  email: 'holly@example.com',
  place: 'Beijing',
  placeZh: '北京',
  timeZone: 'Asia/Shanghai',
  longitude: 116.4,
  date: '1990-06-15',
  time: '10:30',
  birthPlace: { city: 'Beijing' },
  route: '/space',
  title: '我的空间',
  isExample: true,
  chart: { pillars: { year: '庚午', month: '壬午', day: '辛亥', hour: '癸巳' } },
  today: { day: 'good', element: '木', affinity: 'generatesSelf', title: '今日气顺' },
};

const cleanQuestion = { question: '今天运气怎么样？', lang: 'zh-Hans', context: { route: '/space', title: '我的空间', pillars: dirtyContext.chart.pillars, today: dirtyContext.today } };

test('system prompt stays gentle 正见 and names no banned words', () => {
  assert.equal(promptPasses(), true);
  assert.doesNotMatch(SYSTEM_PROMPT, BANNED_PROMPT);
  assert.match(SYSTEM_PROMPT, /doctor|医生/);
  assert.match(SYSTEM_PROMPT, /气/);
});

test('default provider is OpenRouter with deepseek/deepseek-chat', () => {
  assert.equal(DEFAULT_BASE_URL, 'https://openrouter.ai/api/v1');
  assert.equal(DEFAULT_MODEL, 'deepseek/deepseek-chat');
  const request = buildUpstreamRequest(baseEnv(), { question: 'hello', lang: 'en', summary: chartSummary({ route: '/' }), search: false });
  assert.equal(request.url, 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(request.body.model, 'deepseek/deepseek-chat');
  assert.equal(request.body.max_tokens, 256);
  assert.equal(request.headers['X-Title'], 'DAORA Hulu');
  assert.deepEqual(request.body.provider, { ignore: ['DeepSeek'], allow_fallbacks: true, data_collection: 'deny' });
  assert.deepEqual(OPENROUTER_PROVIDER_PIN, { ignore: ['DeepSeek'], allow_fallbacks: true, data_collection: 'deny' });
  assert.equal(isOpenRouterBase(baseEnv()), true);
  assert.equal(configuredProvider(baseEnv()), 'openrouter');
});

test('PII is stripped from the chart summary and the question', () => {
  const summary = chartSummary(dirtyContext);
  assert.equal(summary.pillars.day, '辛亥');
  assert.equal(summary.page.route, '/space');
  assert.equal(summary.person, undefined);
  assert.equal(summary.name, undefined);
  assert.equal(summary.email, undefined);
  assert.equal(summary.place, undefined);
  assert.equal(summary.date, undefined);
  assert.equal(summary.time, undefined);
  assert.equal(summary.longitude, undefined);
  assert.equal(payloadHasPii(summary), false);
  const question = redactQuestion('我是 Holly Li，邮箱 holly@example.com，1990-06-15 10:30 生于北京', ['Holly Li', '北京']);
  assert.doesNotMatch(question, /Holly|holly@|1990|10:30|北京/);
  assert.doesNotMatch(question, /@/);
});

test('a live request never forwards names, emails, or birth place and time', async () => {
  const capture = [];
  const env = baseEnv();
  const response = await post({
    question: '我是 Holly Li，邮箱 holly@example.com，1990-06-15 10:30 在北京出生，今天运气怎么样？',
    lang: 'zh-Hans',
    context: dirtyContext,
  }, { env, fetch: mockChat({ capture }) });
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(capture.length, 1);
  const sent = JSON.stringify(capture[0].body);
  assert.doesNotMatch(sent, /Holly Li|holly@example.com|1990-06-15|10:30|Asia\/Shanghai|116\.4|holly@/);
  assert.doesNotMatch(sent, /"person"|"email"|"birthPlace"|"timeZone"|"longitude"/);
  assert.match(sent, /辛亥/);
  assert.match(sent, /今日气顺/);
  assert.equal(capture[0].url, 'https://openrouter.ai/api/v1/chat/completions');
});

test('the 21st question in a day is rate-limited and does not call the model', async () => {
  const capture = [];
  const env = baseEnv({ DAILY_QUESTION_LIMIT: '20' });
  const fetch = mockChat({ capture });
  for (let index = 0; index < 20; index += 1) {
    const response = await post(cleanQuestion, { env, fetch, device: 'device-limit-one' });
    assert.equal((await response.json()).ok, true, `question ${index + 1}`);
  }
  const blocked = await post(cleanQuestion, { env, fetch, device: 'device-limit-one' });
  assert.equal(blocked.status, 429);
  const body = await blocked.json();
  assert.equal(body.fallback, true);
  assert.equal(body.reason, 'rate_limit');
  assert.equal(capture.length, 20);
});

test('a second device on the same IP also hits the daily question limit', async () => {
  const capture = [];
  const env = baseEnv({ DAILY_QUESTION_LIMIT: '2' });
  const fetch = mockChat({ capture });
  assert.equal((await (await post(cleanQuestion, { env, fetch, device: 'device-ip-aaa', ip: '198.51.100.9' })).json()).ok, true);
  assert.equal((await (await post(cleanQuestion, { env, fetch, device: 'device-ip-bbb', ip: '198.51.100.9' })).json()).ok, true);
  const blocked = await post(cleanQuestion, { env, fetch, device: 'device-ip-ccc', ip: '198.51.100.9' });
  assert.equal((await blocked.json()).reason, 'rate_limit');
  assert.equal(capture.length, 2);
});

test('a full daily spend cap falls back without calling the model', async () => {
  const capture = [];
  const kv = memoryKv();
  kv.map.set('s:d:2026-12-04', String(1_000_000));
  const env = baseEnv({ HULU_LIMITS: kv, DAILY_SPEND_CAP_GBP: '1' });
  const blocked = await post(cleanQuestion, { env, fetch: mockChat({ capture }) });
  const body = await blocked.json();
  assert.equal(body.fallback, true);
  assert.equal(body.reason, 'spend_cap');
  assert.equal(blocked.status, 503);
  assert.equal(capture.length, 0);
});

test('a full monthly spend cap falls back without calling the model', async () => {
  const capture = [];
  const kv = memoryKv();
  kv.map.set('s:m:2026-12', String(20_000_000));
  const env = baseEnv({ HULU_LIMITS: kv, MONTHLY_SPEND_CAP_GBP: '20' });
  const body = await (await post(cleanQuestion, { env, fetch: mockChat({ capture }) })).json();
  assert.equal(body.reason, 'spend_cap');
  assert.equal(capture.length, 0);
});

test('token usage is converted into GBP for the caps', () => {
  const micro = tokensToMicroGbp(1_000_000, 1_000_000, baseEnv());
  assert.ok(micro > 0);
  assert.equal(micro, Math.round((0.28 + 0.42) * 0.79 * 1e6));
});

test('upstream errors, timeouts and a missing key fall back', async () => {
  const failed = await (await post(cleanQuestion, { env: baseEnv(), fetch: mockChat({ status: 500, text: '' }) })).json();
  assert.equal(failed.fallback, true);
  assert.equal(failed.reason, 'upstream');

  const timed = await post(cleanQuestion, { env: baseEnv({ TIMEOUT_MS: '20' }), fetch: mockChat({ hang: true }) });
  const timedBody = await timed.json();
  assert.equal(timedBody.fallback, true);
  assert.equal(timedBody.reason, 'timeout');

  const bare = await (await post(cleanQuestion, { env: baseEnv({ CHAT_API_KEY: '' }), fetch: mockChat() })).json();
  assert.equal(bare.reason, 'not_configured');
});

test('web search is ignored unless the flag is on and the client asked', () => {
  const off = buildUpstreamRequest(baseEnv({ ENABLE_WEB_SEARCH: 'false' }), { question: 'search this', lang: 'en', summary: chartSummary({}), search: true });
  assert.equal(off.searched, false);
  assert.equal(off.body.plugins, undefined);
  const on = buildUpstreamRequest(baseEnv({ ENABLE_WEB_SEARCH: 'true' }), { question: 'search this', lang: 'en', summary: chartSummary({}), search: true });
  assert.equal(on.searched, true);
  assert.equal(on.body.plugins[0].id, 'web');
});

test('CORS allowlist rejects an unknown origin', async () => {
  const blocked = await post(cleanQuestion, { env: baseEnv(), origin: 'https://evil.example', fetch: mockChat() });
  assert.equal(blocked.status, 403);
  const body = await blocked.json();
  assert.equal(body.reason, 'origin');
  assert.equal(blocked.headers.get('Access-Control-Allow-Origin'), null);
  const allowed = await handleRequest(new Request('https://hulu.example/ask', {
    method: 'OPTIONS',
    headers: { Origin: ORIGIN, 'Access-Control-Request-Method': 'POST' },
  }), baseEnv());
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), ORIGIN);
});

test('DeepSeek direct is only a base-URL switch', () => {
  const request = buildUpstreamRequest(baseEnv({
    CHAT_BASE_URL: 'https://api.deepseek.com',
    CHAT_MODEL: 'deepseek-chat',
  }), { question: 'hello', lang: 'en', summary: chartSummary({}), search: false });
  assert.equal(request.url, 'https://api.deepseek.com/chat/completions');
  assert.equal(request.body.model, 'deepseek-chat');
  assert.equal(request.headers['X-Title'], undefined);
  assert.equal(request.body.provider, undefined);
  assert.equal(isOpenRouterBase(baseEnv({ CHAT_BASE_URL: 'https://api.deepseek.com' })), false);
  assert.equal(configuredProvider(baseEnv({ CHAT_BASE_URL: 'https://api.deepseek.com' })), 'deepseek');
});

test('production CORS allowlist is exactly the GitHub Pages origin, with no path', () => {
  assert.deepEqual(DEFAULT_CORS, [PRODUCTION_ORIGIN]);
  assert.equal(PRODUCTION_ORIGIN, 'https://shanshanhli-oss.github.io');
  assert.equal(isAllowedOrigin('https://shanshanhli-oss.github.io', {}), true);
  assert.equal(isAllowedOrigin('https://shanshanhli-oss.github.io/Daora/', {}), true);
  assert.equal(isAllowedOrigin('http://localhost:5173', {}), false);
  assert.equal(isAllowedOrigin('https://rawcdn.githack.com', {}), false);
  const toml = readFileSync(new URL('../server/hulu-worker/wrangler.toml', import.meta.url), 'utf8');
  assert.match(toml, /CORS_ORIGINS = "https:\/\/shanshanhli-oss\.github\.io"/);
  assert.doesNotMatch(toml, /localhost|127\.0\.0\.1|rawcdn|githack/);
  const dev = readFileSync(new URL('../server/hulu-worker/wrangler.dev.toml', import.meta.url), 'utf8');
  assert.match(dev, /CORS_ORIGINS = "http:\/\/localhost:5173"/);
  assert.match(dev, /Never use this file for a production deploy/);
});

test('localhost is allowed only when the dev CORS env is set', async () => {
  const capture = [];
  const local = 'http://localhost:5173';
  const denied = await post(cleanQuestion, { env: baseEnv(), origin: local, fetch: mockChat({ capture }) });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal(capture.length, 0);
  const env = baseEnv({ CORS_ORIGINS: 'http://localhost:5173' });
  const allowed = await post(cleanQuestion, { env, origin: local, fetch: mockChat({ capture }) });
  assert.equal((await allowed.json()).ok, true);
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), local);
});

test('a request with no Origin is rejected with 403 on POST, OPTIONS, and GET', async () => {
  const env = baseEnv();
  const postNoOrigin = await handleRequest(new Request('https://hulu.example/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Daora-Device': 'device-test-aaa' },
    body: JSON.stringify(cleanQuestion),
  }), env, { fetch: mockChat(), now: () => NOW });
  assert.equal(postNoOrigin.status, 403);
  const options = await handleRequest(new Request('https://hulu.example/ask', { method: 'OPTIONS' }), env);
  assert.equal(options.status, 403);
  const get = await handleRequest(new Request('https://hulu.example/ask', { method: 'GET' }), env);
  assert.equal(get.status, 403);
});

test('a Cloudflare rate-limiting binding rejects a burst per IP alongside the device cap', async () => {
  const capture = [];
  const env = baseEnv({
    HULU_RATE_LIMIT: { async limit() { return { success: false }; } },
  });
  const blocked = await post(cleanQuestion, { env, fetch: mockChat({ capture }), device: 'device-fresh-zzz' });
  assert.equal(blocked.status, 429);
  assert.equal((await blocked.json()).reason, 'rate_limit');
  assert.equal(capture.length, 0);
});

test('the per-IP KV burst limit triggers independently of the daily device cap', async () => {
  const capture = [];
  const env = baseEnv({ IP_BURST_PER_MINUTE: '2', DAILY_QUESTION_LIMIT: '20' });
  const fetch = mockChat({ capture });
  assert.equal((await (await post(cleanQuestion, { env, fetch, device: 'device-burst-a', ip: '192.0.2.9' })).json()).ok, true);
  assert.equal((await (await post(cleanQuestion, { env, fetch, device: 'device-burst-b', ip: '192.0.2.9' })).json()).ok, true);
  const blocked = await post(cleanQuestion, { env, fetch, device: 'device-burst-c', ip: '192.0.2.9' });
  assert.equal(blocked.status, 429);
  assert.equal((await blocked.json()).reason, 'rate_limit');
  assert.equal(capture.length, 2);
});

test('questions longer than 500 characters or a too-large context are rejected', async () => {
  const capture = [];
  const env = baseEnv();
  const long = await post({ ...cleanQuestion, question: '今'.repeat(MAX_QUESTION + 1) }, { env, fetch: mockChat({ capture }) });
  assert.equal(long.status, 400);
  assert.equal((await long.json()).reason, 'too_long');
  const huge = await post({ ...cleanQuestion, context: { route: '/space', notes: 'x'.repeat(3000) } }, { env, fetch: mockChat({ capture }) });
  assert.equal(huge.status, 400);
  assert.equal((await huge.json()).reason, 'too_long');
  assert.equal(capture.length, 0);
});

test('client-sent model and max_tokens are ignored; the server fixes both', async () => {
  const capture = [];
  const env = baseEnv();
  const response = await post({
    ...cleanQuestion,
    model: 'gpt-4o',
    max_tokens: 4000,
    maxTokens: 4000,
    temperature: 1.9,
  }, { env, fetch: mockChat({ capture }) });
  assert.equal((await response.json()).ok, true);
  assert.equal(capture[0].body.model, 'deepseek/deepseek-chat');
  assert.equal(capture[0].body.max_tokens, 256);
  assert.equal(capture[0].body.temperature, 0.6);
});

test('questions are not logged by default, and never with the key or the text', async () => {
  const lines = [];
  const hook = (event) => lines.push(event);
  const original = console.log;
  const consoleLines = [];
  const question = '这是一条不应出现在日志里的问题';
  console.log = (...args) => consoleLines.push(args.join(' '));
  try {
    const env = baseEnv();
    await post({ ...cleanQuestion, question }, { env, fetch: mockChat() });
    await post({ ...cleanQuestion, question }, { env, fetch: mockChat() });
    const enabled = baseEnv({ LOG_QUESTIONS: 'true' });
    await handleRequest(new Request('https://hulu.example/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: ORIGIN,
        'X-Daora-Device': 'device-test-aaa',
        'CF-Connecting-IP': '203.0.113.10',
      },
      body: JSON.stringify({ ...cleanQuestion, question }),
    }), enabled, { fetch: mockChat(), now: () => NOW, log: hook });
  } finally {
    console.log = original;
  }
  const blob = JSON.stringify(lines) + consoleLines.join('\n');
  assert.doesNotMatch(blob, /不应出现在日志里|test-not-a-real-key|CHAT_API_KEY/);
  assert.equal(lines.length, 1);
  assert.equal(lines[0].length, [...question].length);
  assert.equal(lines[0].route, '/space');
  safeLog(baseEnv(), { log: hook }, { route: '/x', lang: 'en', length: 3, question: 'secret' });
  assert.equal(lines.length, 1);
});

test('error responses are generic and never leak an upstream message or the key', async () => {
  const env = baseEnv();
  const fetch = async () => new Response(JSON.stringify({
    error: { message: 'Invalid API key test-not-a-real-key', type: 'auth' },
    choices: [],
  }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  const response = await post(cleanQuestion, { env, fetch });
  const text = await response.text();
  const body = JSON.parse(text);
  assert.equal(body.fallback, true);
  assert.equal(body.reason, 'upstream');
  assert.equal(Object.keys(body).sort().join(), 'fallback,ok,reason');
  assert.doesNotMatch(text, /Invalid API key|test-not-a-real-key|sk-|Authorization|choices|error/);
});

test('LIMIT_SALT is a required secret with no public default and fails closed when missing', async () => {
  const capture = [];
  const fetch = mockChat({ capture });
  const missing = await post(cleanQuestion, { env: baseEnv({ LIMIT_SALT: '' }), fetch });
  assert.equal(missing.status, 503);
  assert.equal((await missing.json()).reason, 'not_configured');
  const short = await post(cleanQuestion, { env: baseEnv({ LIMIT_SALT: 'short' }), fetch });
  assert.equal(short.status, 503);
  assert.equal((await short.json()).reason, 'not_configured');
  const unset = await post(cleanQuestion, { env: baseEnv({ LIMIT_SALT: undefined }), fetch });
  assert.equal(unset.status, 503);
  assert.equal(capture.length, 0);
  const toml = readFileSync(new URL('../server/hulu-worker/wrangler.toml', import.meta.url), 'utf8');
  const dev = readFileSync(new URL('../server/hulu-worker/wrangler.dev.toml', import.meta.url), 'utf8');
  assert.doesNotMatch(toml, /^\s*LIMIT_SALT\s*=/m);
  assert.doesNotMatch(dev, /^\s*LIMIT_SALT\s*=/m);
  const limits = readFileSync(new URL('../server/hulu-worker/src/limits.js', import.meta.url), 'utf8');
  assert.doesNotMatch(limits, /daora-hulu/);
  assert.match(limits, /no public default/);
});

test('missing HULU_LIMITS KV fails closed', async () => {
  const capture = [];
  const blocked = await post(cleanQuestion, { env: baseEnv({ HULU_LIMITS: undefined }), fetch: mockChat({ capture }) });
  assert.equal(blocked.status, 503);
  assert.equal((await blocked.json()).reason, 'not_configured');
  assert.equal(capture.length, 0);
});

test('production wrangler.toml enables the ratelimits binding by default', () => {
  const toml = readFileSync(new URL('../server/hulu-worker/wrangler.toml', import.meta.url), 'utf8');
  assert.match(toml, /\[\[ratelimits\]\]\s*\nname = "HULU_RATE_LIMIT"/);
  assert.match(toml, /simple = \{ limit = 30, period = 60 \}/);
  assert.doesNotMatch(toml, /# \[\[ratelimits\]\]/);
});

test('the README requires LIMIT_SALT, mandatory KV, a key credit limit, and OpenRouter privacy settings', () => {
  const README = readFileSync(new URL('../server/hulu-worker/README.md', import.meta.url), 'utf8');
  assert.match(README, /wrangler secret put LIMIT_SALT/);
  assert.match(README, /openssl rand -hex 32/);
  assert.match(README, /no public default/);
  assert.match(README, /kv namespace create HULU_LIMITS/);
  assert.match(README, /HULU_LIMITS` is mandatory|is mandatory/);
  assert.match(README, /£5\/month/);
  assert.match(README, /disable prompt training/);
  assert.match(README, /zero-data-retention/);
  assert.match(README, /\[\[ratelimits\]\]`? binding is already enabled/);
  assert.match(README, /ignore: \['DeepSeek'\]/);
  assert.match(README, /allow_fallbacks: true/);
  assert.match(README, /data_collection: 'deny'/);
  assert.match(README, /outside China/);
  assert.match(README, /中国境外/);
  assert.match(README, /drops/i);
});

test('the config GET is restricted to the allowed origin', async () => {
  const env = baseEnv();
  const allowed = await handleRequest(new Request('https://hulu.example/ask', {
    method: 'GET',
    headers: { Origin: ORIGIN },
  }), env);
  assert.equal(allowed.status, 200);
  const body = await allowed.json();
  assert.equal(body.ok, true);
  assert.equal(body.provider, 'openrouter');
  assert.equal(body.outsideChina, true);
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  const blocked = await handleRequest(new Request('https://hulu.example/ask', {
    method: 'GET',
    headers: { Origin: 'https://evil.example' },
  }), env);
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get('Access-Control-Allow-Origin'), null);
});

test('Content-Length over 8 KB is rejected before the body is read', async () => {
  let read = false;
  const env = baseEnv();
  const request = {
    method: 'POST',
    headers: {
      get(name) {
        const key = String(name).toLowerCase();
        if (key === 'origin') return ORIGIN;
        if (key === 'content-type') return 'application/json';
        if (key === 'content-length') return '9000';
        if (key === 'cf-connecting-ip') return '203.0.113.10';
        if (key === 'x-daora-device') return 'device-test-aaa';
        return null;
      },
    },
    async text() {
      read = true;
      return JSON.stringify(cleanQuestion);
    },
  };
  const response = await handleRequest(request, env, { fetch: mockChat(), now: () => NOW });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).reason, 'too_long');
  assert.equal(read, false);
});

test('client IP uses CF-Connecting-IP only and ignores X-Forwarded-For', async () => {
  const capture = [];
  const env = baseEnv({ IP_BURST_PER_MINUTE: '2', DAILY_QUESTION_LIMIT: '20' });
  const fetch = mockChat({ capture });
  const burst = (device, headers) => handleRequest(new Request('https://hulu.example/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: ORIGIN,
      'X-Daora-Device': device,
      ...headers,
    },
    body: JSON.stringify(cleanQuestion),
  }), env, { fetch, now: () => NOW });

  assert.equal((await (await burst('device-xff-a', { 'CF-Connecting-IP': '192.0.2.50' })).json()).ok, true);
  assert.equal((await (await burst('device-xff-b', { 'CF-Connecting-IP': '192.0.2.50' })).json()).ok, true);
  const blocked = await burst('device-xff-c', { 'CF-Connecting-IP': '192.0.2.50' });
  assert.equal(blocked.status, 429);

  const spoofed = await burst('device-xff-d', {
    'CF-Connecting-IP': '198.51.100.20',
    'X-Forwarded-For': '192.0.2.50',
  });
  assert.equal((await spoofed.json()).ok, true);

  const onlyXff = await burst('device-xff-e', { 'X-Forwarded-For': '192.0.2.50' });
  assert.equal((await onlyXff.json()).ok, true);
});

test('OpenRouter provider pin is fixed server-side and ignores a client-sent provider', async () => {
  const capture = [];
  const env = baseEnv();
  const response = await post({
    ...cleanQuestion,
    provider: { ignore: [], only: ['DeepSeek'], allow_fallbacks: false, data_collection: 'allow' },
  }, { env, fetch: mockChat({ capture }) });
  assert.equal((await response.json()).ok, true);
  assert.deepEqual(capture[0].body.provider, { ignore: ['DeepSeek'], allow_fallbacks: true, data_collection: 'deny' });
  const direct = buildUpstreamRequest(baseEnv({
    CHAT_BASE_URL: 'https://api.deepseek.com',
    CHAT_MODEL: 'deepseek-chat',
  }), { question: 'hello', lang: 'en', summary: chartSummary({}), search: false, provider: { only: ['DeepSeek'] } });
  assert.equal(direct.body.provider, undefined);
});

test('config GET reports outsideChina false when DeepSeek direct is configured', async () => {
  const env = baseEnv({ CHAT_BASE_URL: 'https://api.deepseek.com', CHAT_MODEL: 'deepseek-chat' });
  const response = await handleRequest(new Request('https://hulu.example/ask', {
    method: 'GET',
    headers: { Origin: ORIGIN },
  }), env);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.provider, 'deepseek');
  assert.equal(body.outsideChina, false);
});
