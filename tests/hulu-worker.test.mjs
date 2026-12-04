import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_BASE_URL, DEFAULT_MODEL, buildUpstreamRequest, handleRequest } from '../server/hulu-worker/src/handler.js';
import { tokensToMicroGbp } from '../server/hulu-worker/src/cost.js';
import { chartSummary, payloadHasPii, redactQuestion } from '../server/hulu-worker/src/payload.js';
import { BANNED_PROMPT, SYSTEM_PROMPT, promptPasses } from '../server/hulu-worker/src/prompt.js';

const NOW = new Date('2026-12-04T12:00:00Z');
const ORIGIN = 'http://127.0.0.1:5195';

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
});
