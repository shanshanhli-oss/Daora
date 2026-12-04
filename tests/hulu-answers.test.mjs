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
