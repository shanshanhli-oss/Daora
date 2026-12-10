import assert from 'node:assert/strict';
import test from 'node:test';
import { LIUCHONG, LIUHAI, LIUHE, SANHE, STEM_COMBINE, branchRelations, elementCounts, hepan, notesFor, sanheAcross, stemRelation, supplies } from '../src/p13/hepan.js';
import { EXTRA_PROFILE_PRICE, FREE_PROFILE_SLOTS, RELATIONS, saveProfile, profiles } from '../src/p13/store.js';
import { attachedProfiles, shareProfiles, ATTACH_KEY } from '../src/shifu/attach-store.js';

const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const types = (a, b) => branchRelations(a, b).map((r) => r.type);

test('天干五合: 甲己 乙庚 丙辛 丁壬 戊癸, both orders', () => {
  assert.deepEqual(STEM_COMBINE, { 甲己: '土', 乙庚: '金', 丙辛: '水', 丁壬: '木', 戊癸: '火' });
  for (const [pair, element] of Object.entries(STEM_COMBINE)) {
    const [a, b] = [...pair];
    assert.equal(stemRelation(a, b).type, '合');
    assert.equal(stemRelation(b, a).type, '合');
    assert.equal(stemRelation(a, b).transforms, element);
  }
  assert.equal(stemRelation('甲', '乙').type, '比和');
  assert.deepEqual([stemRelation('甲', '丙').type, stemRelation('甲', '丙').from], ['生', 'a']);
  assert.deepEqual([stemRelation('丙', '甲').type, stemRelation('丙', '甲').from], ['生', 'b']);
  assert.deepEqual([stemRelation('甲', '戊').type, stemRelation('甲', '戊').from], ['克', 'a']);
  assert.deepEqual([stemRelation('庚', '甲').type, stemRelation('庚', '甲').from], ['克', 'a']);
  assert.equal(stemRelation('甲', '庚').from, 'b');
});

test('地支六合: 子丑 寅亥 卯戌 辰酉 巳申 午未', () => {
  assert.deepEqual(Object.keys(LIUHE), ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未']);
  for (const pair of Object.keys(LIUHE)) { const [a, b] = [...pair]; assert.ok(types(a, b).includes('六合')); assert.ok(types(b, a).includes('六合')); }
  assert.ok(!types('子', '寅').includes('六合'));
});

test('地支六冲 and 六害', () => {
  assert.deepEqual(LIUCHONG, ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥']);
  for (const pair of LIUCHONG) { const [a, b] = [...pair]; assert.ok(types(b, a).includes('六冲')); }
  assert.deepEqual(LIUHAI, ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌']);
  for (const pair of LIUHAI) { const [a, b] = [...pair]; assert.ok(types(a, b).includes('相害')); }
  assert.ok(!types('子', '丑').includes('六冲'));
});

test('相刑: 寅巳申, 丑戌未, 子卯, and 自刑 辰午酉亥', () => {
  for (const [a, b] of [['寅', '巳'], ['巳', '申'], ['申', '寅'], ['丑', '戌'], ['戌', '未'], ['未', '丑'], ['子', '卯'], ['卯', '子'], ['辰', '辰'], ['午', '午'], ['酉', '酉'], ['亥', '亥']]) assert.ok(types(a, b).includes('相刑'), a + b);
  assert.ok(!types('子', '子').includes('相刑'));
  assert.ok(!types('寅', '丑').includes('相刑'));
  assert.deepEqual(types('寅', '巳').sort(), ['相刑', '相害'].sort());
});

test('三合 申子辰 亥卯未 寅午戌 巳酉丑, completed across two charts only', () => {
  assert.deepEqual(SANHE, { 申子辰: '水', 亥卯未: '木', 寅午戌: '火', 巳酉丑: '金' });
  assert.deepEqual(sanheAcross(['申', '子', '午', '午'], ['辰', '丑', '丑', '丑']), [{ type: '三合', trio: '申子辰', element: '水' }]);
  assert.deepEqual(sanheAcross(['申', '子', '辰', '午'], ['丑', '丑', '丑', '丑']), [], 'one chart alone does not count');
  assert.ok(types('申', '子').includes('半合'));
  assert.ok(!types('申', '午').includes('半合'));
});

test('五行 counts, complement and 十神 both ways', () => {
  const a = { year: '壬申', month: '乙巳', day: '甲午', hour: '己巳' };
  const b = { year: '庚子', month: '戊子', day: '己丑', hour: '癸亥' };
  const counts = elementCounts(a);
  assert.equal(Object.values(counts).reduce((x, y) => x + y, 0), 8);
  assert.deepEqual(counts, { 木: 2, 火: 3, 土: 1, 金: 1, 水: 1 });
  const r = hepan(a, b);
  assert.equal(r.day.type, '合', '甲己合');
  assert.equal(r.tenGods.aSeesB, '正财');
  assert.equal(r.tenGods.bSeesA, '正官');
  assert.deepEqual(r.supplies.toA, ['土', '水'], '己丑 chart brings earth and water');
  assert.deepEqual(supplies(counts, elementCounts(b)), ['木', '火']);
  assert.ok(r.supplies.toA.includes('水'));
  const text = JSON.stringify(notesFor(r));
  assert.doesNotMatch(text, /不合|注定|凶|%|分/u, 'no verdicts or scores');
  assert.ok(r.branches.some((x) => x.type === '六冲'), '午子冲');
});

test('档案: 15 free slots, relation tags, consent required for others', () => {
  assert.equal(FREE_PROFILE_SLOTS, 15);
  assert.equal(EXTRA_PROFILE_PRICE, 'US$2.99');
  assert.deepEqual(RELATIONS.map(([zh]) => zh), ['本人', '伴侣', '家人', '朋友', '同事', '其他']);
  const store = memory();
  assert.equal(saveProfile(store, { name: '示例·林小姐', relation: '本人', date: '1990-06-15' }).ok, true);
  assert.deepEqual(saveProfile(store, { name: '示例·陈先生', relation: '朋友', date: '1988-02-01' }), { ok: false, reason: 'consent' });
  const friend = saveProfile(store, { name: '示例·陈先生', relation: '朋友', date: '1988-02-01', consent: true });
  assert.ok(friend.ok && friend.profile.consentAt);
  assert.equal(saveProfile(store, { ...friend.profile, name: '示例·陈先生 改' }).ok, true, 'edits keep the earlier consent');
  for (let i = 0; i < 13; i += 1) saveProfile(store, { name: `示例${i}`, relation: '本人', date: '2000-01-01' });
  assert.equal(profiles(store).length, 15);
  assert.deepEqual(saveProfile(store, { name: '示例 16', relation: '本人' }), { ok: false, reason: 'full' });
});

test('consultation can share several profiles; old single records still read', () => {
  const store = memory();
  shareProfiles(store, [{ id: 'a', name: '示例·小A' }, { id: 'b', name: '示例·小B' }]);
  assert.deepEqual(attachedProfiles(store).map((p) => p.name), ['示例·小A', '示例·小B']);
  store.setItem(ATTACH_KEY, JSON.stringify({ id: 'x', name: '示例·旧' }));
  assert.deepEqual(attachedProfiles(store).map((p) => p.id), ['x']);
});

test('an unknown birth hour is skipped, not guessed', () => {
  const a = { year: '壬申', month: '乙巳', day: '甲午', hour: null };
  const b = { year: '庚子', month: '戊子', day: '己丑', hour: '癸亥' };
  const r = hepan(a, b);
  assert.equal(Object.values(r.counts.a).reduce((x, y) => x + y, 0), 6);
  assert.ok(r.branches.every((x) => x.a !== 'hour'));
});
