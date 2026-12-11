// Pass 14: daily lock + local-midnight reset, 六爻 / 蓍草 / 筊杯 casting, reminder prefs, delete-all keys.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_KEY, localDay, lockDraw, msUntilReset, todayDraw, updateDraw } from '../src/p14/daily.js';
import { coinCast, jiaobeiCast, yarrowCast, yarrowChange, yarrowLine, drawStick, JIAOBEI } from '../src/p14/casting.js';
import { DEFAULT_REMINDER, nextReminderAt, reminderDue, reminderPrefs, saveReminderPrefs, REMINDER_KEY } from '../src/p14/reminder.js';
import { DAORA_KEYS, deleteAllDaora } from '../src/p14/keys.js';
import { LUZU_SAMPLE, LUZU_SOURCE, GRADES } from '../src/p14/luzu-sample.js';

const memory = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, dump: () => Object.fromEntries(m) };
};
const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };

test('one draw a day: fixed result, no redraw, any tool counts', () => {
  const store = memory();
  const morning = new Date(2026, 11, 11, 8, 0);
  let calls = 0;
  const first = lockDraw(store, 'qian', () => { calls += 1; return { no: 3 }; }, morning);
  assert.equal(first.created, true);
  assert.deepEqual(first.record.result, { no: 3 });
  const again = lockDraw(store, 'jiaobei', () => { calls += 1; return { kind: 'sheng' }; }, new Date(2026, 11, 11, 23, 59));
  assert.equal(again.created, false);
  assert.equal(again.record.tool, 'qian');
  assert.equal(calls, 1, 'the result is chosen once');
  assert.equal(updateDraw(store, { cardId: 'q1', result: { no: 9 } }, morning).result.no, 3, 'result cannot be patched');
  assert.equal(todayDraw(store, morning).cardId, 'q1');
  // 「起一卦看看今天」 counts too.
  const other = memory();
  lockDraw(other, 'meihua', () => ({ base: 11 }), morning);
  assert.equal(lockDraw(other, 'liuyao', () => ({}), morning).created, false);
});

test('the day resets at local midnight', () => {
  const store = memory();
  lockDraw(store, 'qian', () => ({ no: 1 }), new Date(2026, 11, 11, 23, 59, 59));
  assert.ok(todayDraw(store, new Date(2026, 11, 11, 23, 59, 59)));
  assert.equal(todayDraw(store, new Date(2026, 11, 12, 0, 0, 0)), null, 'new local day, new draw');
  assert.equal(lockDraw(store, 'shicao', () => ({ v: 1 }), new Date(2026, 11, 12, 0, 0, 1)).created, true);
  assert.equal(localDay(new Date(2026, 0, 5, 0, 0)), '2026-01-05');
  assert.equal(msUntilReset(new Date(2026, 11, 11, 23, 0, 0)), 3600000);
  assert.equal(JSON.parse(store.getItem(DAILY_KEY)).day, '2026-12-12');
  assert.equal(todayDraw(memory({ [DAILY_KEY]: '{bad' }), new Date()), null);
});

test('六爻: six three-coin tosses, 初爻 upwards, values 6–9', () => {
  // zi = 3, bei = 2 (rng < .5 → zi)
  const all = coinCast(seq(0.1));
  assert.deepEqual(all.values, [9, 9, 9, 9, 9, 9]);
  const none = coinCast(seq(0.9));
  assert.deepEqual(none.values, [6, 6, 6, 6, 6, 6]);
  const mixed = coinCast(seq(0.1, 0.9, 0.9));
  assert.deepEqual(mixed.values, [7, 7, 7, 7, 7, 7]);
  assert.equal(mixed.tosses.length, 6);
  for (let i = 0; i < 200; i += 1) assert.ok(coinCast().values.every((v) => v >= 6 && v <= 9));
});

test('蓍草 大衍筮法: 49 stalks, removals 5|9 then 4|8, line = remaining ÷ 4', () => {
  for (let i = 0; i < 500; i += 1) {
    const line = yarrowLine();
    const [a, b, c] = line.changes.map((x) => x.removed);
    assert.ok([5, 9].includes(a) && [4, 8].includes(b) && [4, 8].includes(c), `${a} ${b} ${c}`);
    assert.equal(49 - a - b - c, line.value * 4);
    assert.ok([6, 7, 8, 9].includes(line.value));
  }
  // left pile 4 → rest 4; right after hanging 44 → rest 4: removed 9.
  assert.equal(yarrowChange(49, () => 3.5 / 47).removed, 9);
  assert.equal(yarrowCast().values.length, 6);
  // Classical odds: 老阴 1/16, 少阳 5/16, 少阴 7/16, 老阳 3/16.
  const counts = { 6: 0, 7: 0, 8: 0, 9: 0 };
  let n = 0; let x = 12345;
  const rng = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (; n < 40000; n += 1) counts[yarrowLine(rng).value] += 1;
  assert.ok(counts[6] < counts[9] && counts[9] < counts[7] && counts[7] < counts[8], JSON.stringify(counts));
});

test('筊杯: 圣杯 one of each, 笑杯 both flat, 阴杯 both round; gentle words', () => {
  assert.equal(jiaobeiCast(seq(0.1, 0.9)).kind, 'sheng');
  assert.equal(jiaobeiCast(seq(0.9, 0.1)).kind, 'sheng');
  assert.equal(jiaobeiCast(seq(0.1, 0.1)).kind, 'xiao');
  assert.equal(jiaobeiCast(seq(0.9, 0.9)).kind, 'yin');
  for (const k of Object.values(JIAOBEI)) assert.doesNotMatch(k.line + k.note, /凶|不吉|坏|%|能量/);
  assert.equal(drawStick(5, () => 0), 1);
  assert.equal(drawStick(5, () => 0.999), 5);
});

test('吕祖灵签 sample is marked as a sample with its source; no 凶 in a headline', () => {
  assert.equal(LUZU_SOURCE.sample, true);
  assert.match(LUZU_SOURCE.zh, /示例/);
  assert.equal(LUZU_SAMPLE.length, 5);
  for (const lot of LUZU_SAMPLE) {
    assert.ok(GRADES[lot.grade]);
    assert.doesNotMatch(GRADES[lot.grade][0] + lot.title + lot.plain, /凶/);
  }
  assert.equal(LUZU_SAMPLE[0].verse[0], '蓬莱东阁玉桃香');
});

test('reminder prefs: default 08:00 off, editable, never due before its time or after a draw', () => {
  const store = memory();
  assert.deepEqual(reminderPrefs(store), DEFAULT_REMINDER);
  assert.deepEqual(saveReminderPrefs(store, { enabled: true, time: '07:30' }), { enabled: true, time: '07:30' });
  assert.deepEqual(JSON.parse(store.getItem(REMINDER_KEY)), { enabled: true, time: '07:30' });
  assert.equal(saveReminderPrefs(store, { enabled: true, time: '25:00' }).time, '08:00');
  const prefs = { enabled: true, time: '08:00' };
  assert.equal(nextReminderAt(prefs, new Date(2026, 11, 11, 7, 0)).getHours(), 8);
  assert.equal(nextReminderAt(prefs, new Date(2026, 11, 11, 9, 0)).getDate(), 12);
  const day = '2026-12-11';
  assert.equal(reminderDue(prefs, { now: new Date(2026, 11, 11, 7, 59), day }), false);
  assert.equal(reminderDue(prefs, { now: new Date(2026, 11, 11, 8, 0), day }), true);
  assert.equal(reminderDue(prefs, { now: new Date(2026, 11, 11, 9, 0), day, shownDay: day }), false);
  assert.equal(reminderDue(prefs, { now: new Date(2026, 11, 11, 9, 0), day, drawn: true }), false);
  assert.equal(reminderDue({ ...prefs, enabled: false }, { now: new Date(2026, 11, 11, 9, 0), day }), false);
});

test('删除 clears every DAORA key, including others’ profiles and question cards', () => {
  const local = memory({ 'daora-profiles': '[]', 'daora-question-cards': '[]', 'daora-platform-v1': '{}', 'daora-daily-draw': '{}', 'daora-reminder': '{}', 'daora-future-thing': '1', 'other-site': 'keep' });
  const session = memory({ 'daora-session-profile': '{}', 'daora-active-reading': '{}' });
  const removed = deleteAllDaora(local, session);
  for (const key of ['daora-profiles', 'daora-question-cards', 'daora-session-profile', 'daora-daily-draw', 'daora-reminder', 'daora-future-thing']) assert.ok(removed.includes(key), key);
  assert.deepEqual(local.dump(), { 'other-site': 'keep' });
  assert.deepEqual(session.dump(), {});
  for (const key of ['daora-profiles', 'daora-question-cards', 'daora-session-profile']) assert.ok(DAORA_KEYS.includes(key));
});

test('台面 v5 phone-still tap areas are at least 44px and never overlap', async () => {
  const { hitAreas, sceneTime } = await import('../src/p14/hitboxes.js');
  const areas = hitAreas();
  assert.equal(areas.length, 5);
  areas.forEach((a) => { assert.ok(a.width / 100 * 390 >= 43.9); assert.ok(a.height / 100 * 844 >= 43.9); });
  for (let i = 0; i < 4; i += 1) assert.ok(areas[i].left + areas[i].width <= areas[i + 1].left + 1e-9);
  assert.equal(sceneTime(new Date(2026, 0, 1, 5, 59)), 'night');
  assert.equal(sceneTime(new Date(2026, 0, 1, 6, 0)), 'dawn');
  assert.equal(sceneTime(new Date(2026, 0, 1, 18, 0)), 'night');
  assert.equal(sceneTime(new Date(2026, 0, 1, 12, 0), 'night'), 'night');
});

test('v5 band: tap areas ≥44px at the narrowest phone band, inside the band, no overlap, padded around each item', async () => {
  const { readFileSync } = await import('node:fs');
  const { bandAreas, withTools } = await import('../src/p14/hitboxes.js');
  for (const time of ['dawn', 'night']) {
    const raw = JSON.parse(readFileSync(new URL(`../src/p14/assets/taimian-v5-${time}-band-hitboxes.json`, import.meta.url)));
    const boxes = withTools(raw);
    assert.deepEqual(boxes.map((b) => b.tool), ['qian', 'liuyao', 'liuyao', 'shicao', 'jiaobei']);
    const { trimSides } = await import('../src/p14/hitboxes.js');
    const side = 8; const shownW = 1170 * (1 - 2 * side / 100);
    const width = 340; const height = width * 700 / shownW;
    const trimmed = trimSides(boxes, side);
    trimmed.forEach((b) => assert.ok(b.x >= 5 && b.x + b.w <= 95, `${b.id} keeps a clear margin after the side trim`));
    const areas = bandAreas(trimmed, [shownW, 700], width);
    assert.equal(areas.length, 5);
    areas.forEach((a, k) => {
      assert.ok(a.width / 100 * width >= 43.9 && a.height / 100 * height >= 43.9, `${a.id} ≥44px`);
      assert.ok(a.left >= 0 && a.top >= 0 && a.left + a.width <= 100 + 1e-9 && a.top + a.height <= 100 + 1e-9, `${a.id} inside`);
      const b = trimmed[k]; // the area still covers the drawn item
      assert.ok(a.left <= b.x + 1e-9 && a.left + a.width >= b.x + b.w - 1e-9 && a.top <= b.y + 1e-9 && a.top + a.height >= b.y + b.h - 1e-9, `${a.id} covers its item`);
    });
    for (let i = 0; i < 4; i += 1) assert.ok(areas[i].left + areas[i].width <= areas[i + 1].left + 1e-9);
  }
});

test('一事一问 order: built methods first, 师傅 last; unbuilt never recommended', async () => {
  const { methodOrder, BUILT, SOON } = await import('../src/p14/recommend.js');
  for (const draft of [{}, { question: '明年春天要不要换到上海的工作？', topic: '工作' }, { question: '什么时候搬家好？', topic: '住处' }, { question: '和她的关系', people: ['self', 'p1'] }]) {
    const { order, recs } = methodOrder(draft);
    assert.deepEqual(order.slice(0, BUILT.length).sort(), [...BUILT].sort());
    assert.equal(SOON.length, 0, 'Pass 15: 紫微 and 奇门 are built');
    assert.equal(order.at(-1), 'shifu');
    assert.ok(recs.length >= 1 && recs.every((m) => BUILT.includes(m)));
    assert.equal(order[0], recs[0]);
  }
});

test('Pass 15: 今年/明年 questions go to 紫微/八字, not 奇门; 什么时候/往哪 go to 奇门', async () => {
  const { methodOrder } = await import('../src/p14/recommend.js');
  for (const question of ['明年要不要换工作？', '今年适合做什么？']) {
    const { recs } = methodOrder({ question });
    assert.ok(['ziwei', 'bazi'].includes(recs[0]), question); assert.ok(!recs.includes('qimen'), question);
  }
  assert.equal(methodOrder({ question: '什么时候出门谈比较好？' }).recs[0], 'qimen');
  assert.equal(methodOrder({ question: '这次往哪个方向找房？' }).recs[0], 'qimen');
});
