import assert from 'node:assert/strict';
import test from 'node:test';
import { Solar } from 'lunar-javascript';
import { bazhai, flyingStars, annualCentre, STAR_NOTE, FAVOURED_NOTE } from '../src/divination/fengshui.js';
import { flowLayers, tenGod, interactions } from '../src/divination/flow-layers.js';
import { computeMingpan } from '../src/divination/bazi.js';
import { displayName, userName } from '../src/p13/person.js';
import { FREE_PROFILE_SLOTS, canAddProfile, deleteProfile, profiles, questionCards, saveProfile, saveQuestionCard } from '../src/p13/store.js';
import { FIVE_TONES, createWuxingAudio } from '../src/p13/wuxing-audio.js';

const tr = (zh) => zh;
const memory = () => { const map = new Map(); return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)) }; };
const lin = { preset: 'lin', date: '1990-06-15', time: '10:30', timeZone: 'Asia/Shanghai', longitude: 116.4074, gender: '女', year: 1990, month: 6, day: 15, hour: 10, minute: 30 };
const chart = computeMingpan(lin).chart;
const BANNED = /能量|energy|[%％]|准确|精准|灵验|accuracy|guarantee|凶|祸|灾|破财|厄运/i;

test('a user-entered name replaces the sample name everywhere it is derived', () => {
  assert.equal(displayName({ ...lin, name: 'Summer' }, true, tr, '我的命盘'), 'Summer');
  assert.equal(displayName({ ...lin, name: '示例·林小姐' }, true, tr, '我的命盘'), '示例·林小姐');
  assert.equal(displayName({ ...lin, name: '' }, true, tr, '我的命盘'), '示例·林小姐');
  assert.equal(displayName({ name: '' }, true, tr, '我的命盘'), '我的命盘');
  assert.equal(displayName(null, false, tr, 'x'), '示例·林小姐');
  assert.equal(userName({ name: '  Summer ' }), 'Summer');
});

test('八宅: 东四宅 and 西四宅 follow the sitting direction with the 游年 table', () => {
  for (const d of ['N', 'S', 'E', 'SE']) assert.equal(bazhai(d).group, 'east');
  for (const d of ['NW', 'SW', 'NE', 'W']) assert.equal(bazhai(d).group, 'west');
  assert.deepEqual(bazhai('N').favoured, { 伏位: 'N', 生气: 'SE', 天医: 'E', 延年: 'S' });
  assert.deepEqual(bazhai('W').favoured, { 伏位: 'W', 生气: 'NW', 天医: 'SW', 延年: 'NE' });
  assert.equal(bazhai('N').facing, 'S');
  for (const d of ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']) {
    const house = bazhai(d);
    const set = new Set(Object.values(house.favoured));
    assert.equal(set.size, 4);
    for (const good of set) assert.equal(bazhai(good).group, house.group, `${d} favours its own group`);
  }
});

test('2027 丁未 annual flying stars: 九紫 centre, 五黄 north, 二黑 west', () => {
  assert.equal(annualCentre(2026), 1);
  assert.equal(annualCentre(2027), 9);
  assert.equal(annualCentre(2024), 3);
  assert.deepEqual(flyingStars(2027), { C: 9, NW: 1, W: 2, NE: 3, S: 4, N: 5, SW: 6, E: 7, SE: 8 });
  assert.equal(flyingStars(2026).S, 5);
  for (const note of [...Object.values(STAR_NOTE), ...Object.values(FAVOURED_NOTE)]) assert.doesNotMatch(note.join(' '), BANNED);
});

test('十神 and interactions', () => {
  assert.equal(tenGod('辛', '辛'), '比肩');
  assert.equal(tenGod('辛', '庚'), '劫财');
  assert.equal(tenGod('辛', '癸'), '食神');
  assert.equal(tenGod('辛', '壬'), '伤官');
  assert.equal(tenGod('辛', '乙'), '偏财');
  assert.equal(tenGod('辛', '甲'), '正财');
  assert.equal(tenGod('辛', '丁'), '七杀');
  assert.equal(tenGod('辛', '丙'), '正官');
  assert.equal(tenGod('辛', '己'), '偏印');
  assert.equal(tenGod('辛', '戊'), '正印');
  const found = interactions('丙子', chart.pillars);
  assert.ok(found.some((x) => x.type === '天干合' && x.with === '日干辛'));
  assert.ok(found.some((x) => x.type === '六冲' && x.with === '年支午'));
});

test('流年 turns at 立春 and 流月 at 惊蛰 (2027), matching lunar-javascript', () => {
  const before = flowLayers(chart, { year: 2027, month: 2, day: 3 });
  const after = flowLayers(chart, { year: 2027, month: 2, day: 5 });
  assert.equal(before.liunian.ganZhi, '丙午');
  assert.equal(after.liunian.ganZhi, '丁未');
  assert.equal(before.liuyue.ganZhi, '辛丑');
  assert.equal(after.liuyue.ganZhi, '壬寅');
  assert.equal(flowLayers(chart, { year: 2027, month: 3, day: 5 }).liuyue.ganZhi, '壬寅');
  assert.equal(flowLayers(chart, { year: 2027, month: 3, day: 7 }).liuyue.ganZhi, '癸卯');
  const lichun = Solar.fromYmd(2027, 1, 1).getLunar().getJieQiTable()['立春'].toYmd();
  assert.equal(lichun, '2027-02-04');
  assert.equal(after.liuri.ganZhi, Solar.fromYmdHms(2027, 2, 5, 12, 0, 0).getLunar().getDayInGanZhi());
});

test('大运 layer and start age come from the engine and agree with lunar-javascript', () => {
  const layers = flowLayers(chart, { year: 2026, month: 12, day: 10 });
  assert.equal(layers.dayun.ganZhi, '戊寅');
  assert.equal(layers.dayun.startYear, 2023);
  assert.equal(layers.dayunStart.years, 3);
  const yun = Solar.fromYmdHms(1990, 6, 15, 10, 30, 0).getLunar().getEightChar().getYun(0);
  assert.equal(yun.getStartYear(), 3);
  assert.equal(yun.isForward(), false);
  const lib = yun.getDaYun().slice(1).map((d) => d.getGanZhi());
  assert.deepEqual(chart.luck.cycles.slice(0, 4).map((c) => c.ganZhi), lib.slice(0, 4));
  for (const layer of [layers.dayun, layers.liunian, layers.liuyue, layers.liuri]) assert.doesNotMatch(layer.note.join(' '), BANNED);
});

test('question cards save locally and update with the cast', () => {
  const storage = memory();
  const card = saveQuestionCard(storage, { question: '这周出行顺利吗？', category: '出行' });
  saveQuestionCard(storage, { id: card.id, question: card.question, category: '出行', no: 11, values: [7, 7, 7, 8, 8, 8] });
  const cards = questionCards(storage);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].no, 11);
});

test('档案库 keeps 15 free profiles and refuses the 16th', () => {
  const storage = memory();
  for (let i = 0; i < FREE_PROFILE_SLOTS; i += 1) assert.equal(saveProfile(storage, { name: `示例 ${i}`, gender: '女', date: '1990-01-01' }).ok, true);
  assert.equal(canAddProfile(storage), false);
  assert.deepEqual(saveProfile(storage, { name: '第十一位' }), { ok: false, reason: 'full' });
  const first = profiles(storage)[0];
  assert.equal(saveProfile(storage, { ...first, name: '改名' }).ok, true);
  assert.equal(profiles(storage)[0].name, '改名');
  deleteProfile(storage, first.id);
  assert.equal(profiles(storage).length, FREE_PROFILE_SLOTS - 1);
  assert.equal(canAddProfile(storage), true);
});

test('五音 map to the five phases and audio waits for an explicit start', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(FIVE_TONES).map(([k, v]) => [k, v.tone])), { 土: '宫', 金: '商', 木: '角', 火: '徵', 水: '羽' });
  let created = 0;
  const node = () => ({ connect: (x) => x || node(), start() {}, stop() {}, frequency: { value: 0 }, gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, type: '' });
  class FakeCtx { constructor() { created += 1; this.currentTime = 0; this.destination = node(); } createOscillator() { return node(); } createGain() { return node(); } createBiquadFilter() { return node(); } resume() {} }
  const audio = createWuxingAudio(FakeCtx);
  assert.equal(created, 0);
  assert.equal(audio.start('水'), true);
  assert.equal(created, 1);
  assert.equal(audio.element, '水');
  assert.equal(audio.mute(), true);
  audio.stop();
  assert.equal(audio.playing, false);
});
