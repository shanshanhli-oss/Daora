import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { billing, initialBilling } from '../src/shifu/billing.js';
import { refund } from '../src/shifu/refund.js';
import { report, evidence, reportPayment } from '../src/shifu/report.js';
import { consent, initialConsent, consentStore } from '../src/shifu/consent.js';
import { realtime } from '../src/shifu/realtime/index.js';
import { mockTranslation, samples } from '../src/shifu/translation/index.js';
import { rules } from '../src/shifu/rules.js';

const testing = () => billing(initialBilling(), { type: 'test', now: 1000 });
const ready = (state, role, now = 31000) => billing(state, { type: 'ready', role, now });
const active = () => ready(ready(testing(), 'shifu'), 'client');

test('billing starts only when each side has completed the free check and is ready', () => {
  assert.equal(ready(testing(), 'client', 30999).ready.client, false);
  assert.equal(ready(testing(), 'client').stage, 'testing');
  assert.equal(active().startedAt, 31000);
});
test('failed and timed-out checks never charge', () => {
  const failed = billing(testing(), { type: 'fail', now: 2000 });
  assert.equal(failed.stage, 'failed');
  assert.equal(failed.paid, 0);
  assert.equal(failed.refund, 0);
  assert.equal(billing(failed, { type: 'tick', now: 601999 }).stage, 'failed');
  assert.equal(billing(failed, { type: 'tick', now: 602000 }).reason, 'timeout');
  assert.equal(ready(failed, 'shifu').stage, 'failed');
});
test('early practitioner end refunds unused time and a platform drop refunds the entire fee', () => {
  const ended = (reason) => billing(active(), { type: 'end', now: 631000, reason });
  assert.equal(ended('shifu').refund, 3000);
  assert.equal(ended('client').refund, 0);
  assert.equal(ended('line-drop').refund, 4500);
  assert.equal(ended('line-drop').automatic, true);
});
test('feedback progresses through review and supports both outcomes', () => {
  const submitted = refund(null, 'submit');
  assert.equal(submitted, 'submitted');
  assert.equal(refund(submitted, 'refunded'), 'submitted');
  assert.equal(refund(refund(submitted, 'review'), 'refunded'), 'refunded');
  assert.equal(refund(refund(submitted, 'review'), 'not-refunded'), 'not-refunded');
  assert.equal(refund(null, 'line-drop'), 'refunded');
});
test('report ladder, masking, evidence window and elapsed payment', () => {
  let current = report(null, 'submit');
  assert.equal(current, 'received');
  for (const expected of ['reminder', 'restricted', 'closed', 'closed']) {
    current = report(current, 'advance');
    assert.equal(current, expected);
  }
  assert.equal(reportPayment(31000, 631000), 1500);
  assert.deepEqual(evidence([{ at: 0 }, { at: 130000, flagged: true }, { at: 160000, zh: '你好', en: 'Hi' }], 130000), [
    { at: 130000, zh: '［已遮挡］', en: '[Masked]' },
    { at: 160000, zh: '你好', en: 'Hi' },
  ]);
});
test('consent defaults off and withdrawal clears unused choice in one action', () => {
  const storage = new Map();
  const store = consentStore({ getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) });
  assert.equal(store.read().enabled, false);
  assert.equal(store.dispatch('enable').enabled, true);
  assert.deepEqual(store.dispatch('withdraw'), initialConsent());
  assert.deepEqual(consent({ enabled: true, used: true }, 'withdraw'), { enabled: false, used: false, pending: true });
  assert.equal(rules.consentVisibleToShifu, false);
});
test('realtime mock demultiplexes events and strips private fields from wire and recipients', () => {
  const peers = [];
  const packets = [];
  class MockChannel {
    constructor() {
      peers.push(this);
    }
    postMessage(data) {
      packets.push(data);
      for (const peer of peers) if (peer !== this) peer.onmessage({ data });
    }
  }
  const client = realtime({ BroadcastChannel: MockChannel });
  const shifu = realtime({ BroadcastChannel: MockChannel });
  client.connect('sample', 'client');
  shifu.connect('sample', 'shifu');
  let fromClient;
  shifu.on('ready', (payload, role) => {
    fromClient = { payload, role };
  });
  client.send('ready', { now: 5000, consent: true, privacy: { enabled: true } });
  client.send('consent', { enabled: true });
  assert.deepEqual(fromClient, { payload: { now: 5000 }, role: 'client' });
  assert.equal(shifu.status, 'synced');
  assert.equal(packets.length, 1);
  assert.doesNotMatch(JSON.stringify(packets), /consent|privacy|enabled/i);
});
test('translation preserves chart terms in both directions', () => {
  const { zh, en } = samples[0];
  assert.deepEqual(mockTranslation.translate(zh, 'zh'), { zh, en });
  assert.deepEqual(mockTranslation.translate(en, 'en'), { zh, en });
  assert.match(en, /午火/);
  assert.match(mockTranslation.translate('New line', 'en').zh, /暂无/);
});
test('locked sample rules', () => {
  assert.deepEqual(rules.pricing, { minutes: 30, prepaidPence: 4500, shifuEarlyEnd: 'pro-rata' });
  assert.deepEqual(rules.retention, { chatDays: 90, audioStored: false });
  assert.deepEqual(rules.reviewEvidence, ['connection-log', 'chat-text']);
  assert.deepEqual(rules.refunds, { lineDrop: 'automatic', replyWorkingDays: 3 });
  assert.deepEqual(rules.reportLadder, ['reminder', 'restricted', 'closed']);
  assert.deepEqual(rules.consentWithdraw, { unused: 'delete', used: 'pending-legal-review' });
  assert.equal(rules.restrictionDays, 7);
  assert.equal(rules.reportPaysElapsedTime, true);
  assert.equal(rules.mainNavItem, false);
  assert.equal(rules.failedTestWaitMinutes, 10);
});
test('new user-facing source copy follows the approved vocabulary', () => {
  const words =
    /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|accurate|guarantee|保证|一定会|厄运|灾|违规|处罚|torii|鸟居|sakura|樱|kimono|和服|shinto|神社|katana|zen garden|枯山水|[\u3040-\u30ff]/iu;
  const source = new URL('../src/shifu/', import.meta.url);
  for (const file of readdirSync(source, { recursive: true }).filter((name) => name.endsWith('.js'))) {
    const text = readFileSync(new URL(file, source), 'utf8');
    const literals = text.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*?)\1/gs);
    for (const [, , value] of literals) {
      assert.doesNotMatch(value.replace(/<style>[\s\S]*?<\/style>/g, ''), words, file);
    }
  }
});

test('storage-event fallback shares only room events and strips nonprimitive fields', () => {
  const handlers = [];
  const storage = {
    setItem(key, newValue) {
      handlers.forEach((handler) => handler({ key, newValue }));
    },
    removeItem() {},
  };
  const env = {
    addEventListener(type, handler) {
      if (type === 'storage') handlers.push(handler);
    },
    localStorage: storage,
  };
  const client = realtime(env);
  const shifu = realtime(env);
  client.connect('sample', 'client');
  shifu.connect('sample', 'shifu');
  let observed;
  shifu.on('annotation', (payload) => {
    observed = payload;
  });
  client.send('annotation', {
    id: 'a',
    points: [
      [1, 2],
      [{ consent: true }, 4],
    ],
    label: { consent: true },
  });
  assert.deepEqual(observed.points, [[1, 2]]);
  assert.equal(observed.label, undefined);
});
