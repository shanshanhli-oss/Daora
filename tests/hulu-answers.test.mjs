import assert from 'node:assert/strict';
import test from 'node:test';
import { askHulu, huluMode, setHuluRemote } from '../src/ai/hulu-adapter.js';
import { huluAnswer, huluIntent } from '../src/ai/hulu-answers.js';
import { computeMingpan } from '../src/divination/bazi.js';

const BANNED = /能量|energy|%|准确|精准|灵验|accura|guarantee|凶|祸|灾|破财|厄运/i;
const { chart } = computeMingpan({ year: 1990, month: 6, day: 15, hour: 10, minute: 30, timeZone: 'Asia/Shanghai', gender: '女' });
const context = {
  route: '/space', title: '我的空间', person: '示例·林小姐', isExample: true, chart,
  today: { day: 'good', element: '木', affinity: 'generatesSelf', title: '今日气顺', intro: '给想开始的事留一点时间。', step: '写一个开头。' },
  lot: { no: 1, title: '晴空开卷', grade: '上上 · 气顺可往' },
  cast: null,
};

test('intents are recognised in Chinese and English', () => {
  assert.equal(huluIntent('我的五行是什么'), 'wuxing');
  assert.equal(huluIntent('今天运气怎么样'), 'today');
  assert.equal(huluIntent('这里是什么意思'), 'here');
  assert.equal(huluIntent('What are my five phases?'), 'wuxing');
  assert.equal(huluIntent('How is today for me?'), 'today');
  assert.equal(huluIntent('What is this page?'), 'here');
  assert.equal(huluIntent('你是谁'), 'identity');
  assert.equal(huluIntent('随便聊聊'), 'other');
});

test('answers use the local chart, today and page', () => {
  const wuxing = huluAnswer('我的五行是什么', context);
  assert.match(wuxing.text, /示例·林小姐/);
  assert.ok(wuxing.text.includes(chart.pillars.day[0]));
  assert.match(wuxing.text, /示例命盘/);
  assert.match(huluAnswer('今天运气', context).text, /今日日干属木.*今日气顺/);
  assert.match(huluAnswer('这里是什么意思', context).text, /我的空间/);
  assert.match(huluAnswer('这里是什么意思', { ...context, route: '/ask/reading' }).text, /解卦/);
  assert.match(huluAnswer('签', context).text, /第1签/);
  assert.match(huluAnswer('What are my five phases?', context, 'en').text, /Wood|Fire|Earth|Metal|Water/);
});

test('every canned answer stays gentle and filled', () => {
  const questions = ['我的五行是什么', '今天运气', '我的八字', '签', '卦', '这里是什么意思', '你是谁', '谢谢', '随便', '',
    'five phases', 'today', 'my chart', 'lot', 'hexagram', 'what is this page', 'who are you', 'hmm'];
  const routes = ['/', '/transition', '/welcome', '/birth', '/world', '/space', '/chart', '/ask', '/ask/reading', '/divination', '/masters', '/x'];
  for (const lang of ['zh-Hans', 'en'])
    for (const route of routes)
      for (const question of questions)
        for (const ctx of [{ ...context, route }, { route }]) {
          const { text, suggestions } = huluAnswer(question, ctx, lang);
          assert.ok(text.length > 6, `${lang} ${route} ${question}`);
          assert.doesNotMatch(text, BANNED, `${lang} ${route} ${question}: ${text}`);
          assert.doesNotMatch(text, /undefined|NaN/, text);
          assert.equal(suggestions.length, 3);
        }
});

test('adapter answers locally and can be swapped for a future live service', async () => {
  assert.equal(huluMode(), 'local');
  const local = await askHulu('我的五行是什么', context);
  assert.equal(local.source, 'local');
  setHuluRemote(async () => ({ text: '远端回答' }));
  assert.equal((await askHulu('x', context)).text, '远端回答');
  setHuluRemote(async () => { throw new Error('offline'); });
  assert.equal((await askHulu('今天运气', context)).source, 'local');
  setHuluRemote(null);
  assert.equal(huluMode(), 'local');
});

import { buildHuluPayload, HULU_PRIVACY_NOTE, HULU_PRIVACY_NOTE_DIRECT, privacyNoteForConfig } from '../src/ai/hulu-payload.js';
import { setHuluWorkerUrl, huluWorkerUrl, callHuluWorker, loadHuluWorkerConfig, huluWorkerConfig } from '../src/ai/hulu-adapter.js';

test('without a Worker URL the chat stays on the local canned answers', async () => {
  setHuluWorkerUrl('');
  assert.equal(huluMode(), 'local');
  assert.equal(huluWorkerUrl(), '');
  const reply = await askHulu('我的五行是什么', context);
  assert.equal(reply.source, 'local');
  assert.match(reply.text, /示例·林小姐/);
  setHuluWorkerUrl(undefined);
  assert.equal(huluMode(), 'local');
});

test('the browser payload has no name, email, or birth place and time', () => {
  const payload = buildHuluPayload('今天运气怎么样？', {
    ...context,
    person: 'Holly Li',
    email: 'holly@example.com',
    place: 'Beijing',
    date: '1990-06-15',
    time: '10:30',
    timeZone: 'Asia/Shanghai',
  });
  const blob = JSON.stringify(payload);
  assert.doesNotMatch(blob, /Holly|holly@|1990-06-15|10:30|Beijing|Asia\/Shanghai/);
  assert.equal(payload.context.person, undefined);
  assert.ok(payload.context.pillars.day);
  assert.ok(payload.context.elements['金'] >= 0);
  assert.equal(payload.context.today.title, '今日气顺');
});

test('a configured Worker is used, and a cap or failure falls back locally', async () => {
  setHuluWorkerUrl('https://hulu.example/ask');
  assert.equal(huluMode(), 'remote');
  const remote = await askHulu('今天运气怎么样', context, 'zh-Hans', {
    fetch: async () => new Response(JSON.stringify({ ok: true, text: '今日气顺，慢慢做一件小事就好。' }), { status: 200 }),
    deviceId: 'device-test-frontend',
  });
  assert.equal(remote.source, 'remote');
  assert.match(remote.text, /今日气顺/);

  const capped = await askHulu('今天运气怎么样', context, 'zh-Hans', {
    fetch: async () => new Response(JSON.stringify({ fallback: true, reason: 'spend_cap' }), { status: 503 }),
  });
  assert.equal(capped.source, 'local');
  assert.match(capped.text, /今日日干属木/);

  const down = await askHulu('今天运气怎么样', context, 'zh-Hans', {
    fetch: async () => { throw new Error('offline'); },
  });
  assert.equal(down.source, 'local');
  setHuluWorkerUrl(undefined);
});

test('callHuluWorker posts the stripped payload and the device id', async () => {
  let sent;
  setHuluWorkerUrl('https://hulu.example/ask');
  await callHuluWorker('我的五行是什么', { ...context, person: 'Holly Li' }, 'zh-Hans', {
    deviceId: 'device-front-xyz',
    fetch: async (url, init) => {
      sent = { url, headers: init.headers, body: JSON.parse(init.body) };
      return new Response(JSON.stringify({ ok: true, text: 'ok' }), { status: 200 });
    },
  });
  assert.equal(sent.url, 'https://hulu.example/ask');
  assert.equal(sent.headers['X-Daora-Device'], 'device-front-xyz');
  assert.equal(sent.body.context.person, undefined);
  assert.doesNotMatch(JSON.stringify(sent.body), /Holly Li/);
  setHuluWorkerUrl(undefined);
});


test('the live chat privacy note is a one-line zh and en notice without names', () => {
  assert.match(HULU_PRIVACY_NOTE['zh-Hans'], /中国境外/);
  assert.match(HULU_PRIVACY_NOTE['zh-Hans'], /第三方 AI 服务（OpenRouter \/ DeepSeek）/);
  assert.match(HULU_PRIVACY_NOTE['zh-Hans'], /以生成回答/);
  assert.match(HULU_PRIVACY_NOTE['zh-Hans'], /命盘摘要/);
  assert.match(HULU_PRIVACY_NOTE['zh-Hans'], /Daora 不会存储你的问题/);
  assert.doesNotMatch(HULU_PRIVACY_NOTE['zh-Hans'], /Holly|林小姐|example\.com/);
  assert.match(HULU_PRIVACY_NOTE.en, /third-party AI provider \(OpenRouter \/ DeepSeek\)/);
  assert.match(HULU_PRIVACY_NOTE.en, /outside China/);
  assert.match(HULU_PRIVACY_NOTE.en, /generate the reply/);
  assert.match(HULU_PRIVACY_NOTE.en, /chart summary/);
  assert.match(HULU_PRIVACY_NOTE.en, /no names/);
  assert.match(HULU_PRIVACY_NOTE.en, /not stored by Daora/);
  assert.doesNotMatch(HULU_PRIVACY_NOTE.en + HULU_PRIVACY_NOTE['zh-Hans'], /能量|energy|[%％]|准确|灵验/);
  assert.ok(!HULU_PRIVACY_NOTE['zh-Hans'].includes('\n') && !HULU_PRIVACY_NOTE.en.includes('\n'));
});

test('the DeepSeek-direct privacy note drops outside China and is selected by config', () => {
  assert.doesNotMatch(HULU_PRIVACY_NOTE_DIRECT['zh-Hans'], /中国境外/);
  assert.doesNotMatch(HULU_PRIVACY_NOTE_DIRECT.en, /outside China/);
  assert.match(HULU_PRIVACY_NOTE_DIRECT['zh-Hans'], /第三方 AI 服务（DeepSeek）/);
  assert.match(HULU_PRIVACY_NOTE_DIRECT['zh-Hans'], /Daora 不会存储你的问题/);
  assert.match(HULU_PRIVACY_NOTE_DIRECT.en, /third-party AI provider \(DeepSeek\)/);
  assert.match(HULU_PRIVACY_NOTE_DIRECT.en, /not stored by Daora/);
  assert.ok(!HULU_PRIVACY_NOTE_DIRECT['zh-Hans'].includes('\n') && !HULU_PRIVACY_NOTE_DIRECT.en.includes('\n'));
  assert.equal(privacyNoteForConfig(null), HULU_PRIVACY_NOTE);
  assert.equal(privacyNoteForConfig({ provider: 'openrouter', outsideChina: true }), HULU_PRIVACY_NOTE);
  assert.equal(privacyNoteForConfig({ provider: 'deepseek', outsideChina: false }), HULU_PRIVACY_NOTE_DIRECT);
  assert.equal(privacyNoteForConfig({ provider: 'custom', outsideChina: false }), HULU_PRIVACY_NOTE_DIRECT);
});

test('loadHuluWorkerConfig switches the privacy note from the Worker config GET', async () => {
  setHuluWorkerUrl('https://hulu.example/ask');
  const openrouter = await loadHuluWorkerConfig({
    force: true,
    fetch: async () => new Response(JSON.stringify({ ok: true, provider: 'openrouter', outsideChina: true }), { status: 200 }),
  });
  assert.equal(openrouter.outsideChina, true);
  assert.equal(privacyNoteForConfig(huluWorkerConfig()), HULU_PRIVACY_NOTE);
  const direct = await loadHuluWorkerConfig({
    force: true,
    fetch: async () => new Response(JSON.stringify({ ok: true, provider: 'deepseek', outsideChina: false }), { status: 200 }),
  });
  assert.equal(direct.provider, 'deepseek');
  assert.equal(direct.outsideChina, false);
  assert.equal(privacyNoteForConfig(huluWorkerConfig()), HULU_PRIVACY_NOTE_DIRECT);
  setHuluWorkerUrl(undefined);
  assert.equal(huluWorkerConfig(), null);
});
