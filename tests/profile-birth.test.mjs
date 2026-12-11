// Pass 13.4: a 亲友 profile is entered and calculated exactly like the user's own 命盘.
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMingpan } from '../src/divination/bazi.js';
import { birthInput, profileBirth } from '../src/platform/birth-input.js';
import { placeTime } from '../src/platform/place-time.js';
import { profileChart } from '../src/p13/hepan.js';
import { saveProfile } from '../src/p13/store.js';

const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const london = { mode: 'city', cityId: '2643743', name: 'London', zh: '伦敦', tz: 'Europe/London', lat: 51.5085, lon: -0.1257, countryCode: 'GB', countryName: 'United Kingdom', countryZh: '英国' };
// What the welcome form (captureBirth) hands to the main chart for 本人.
const self = { date: '1990-06-15', time: '10:30', place: 'London', placeZh: '伦敦', birthPlace: london, timeZone: 'Europe/London', longitude: -0.1257, gender: '女', unknownTime: false, useTrueSolar: false, ziRule: 'same_day', dstChoice: null, xinjiangClock: undefined };
const mainChart = (data) => computeMingpan(birthInput(data));

test('same date, time and place as 本人 gives an identical chart', () => {
  const store = memory();
  const saved = saveProfile(store, { ...self, name: '示例·林小姐', relation: '朋友', consent: true });
  assert.equal(saved.ok, true);
  const stored = JSON.parse(store.getItem('daora-profiles'))[0];
  assert.equal(stored.timeZone, 'Europe/London');
  assert.equal(stored.longitude, -0.1257);
  assert.deepEqual(stored.birthPlace, london);
  assert.deepEqual(profileChart(stored), mainChart(self).chart);
  // With 真太阳时 switched on, both still go through the one pipeline.
  const solar = { ...self, useTrueSolar: true };
  const solarSaved = saveProfile(memory(), { ...solar, name: '示例·林小姐', relation: '本人' }).profile;
  assert.deepEqual(profileChart(solarSaved), mainChart(solar).chart);
});

test('a non-China birthplace converts to 北京时间 like the main chart', () => {
  // London, BST (UTC+1): 10:30 local = 09:30 UTC = 17:30 Beijing.
  const reading = mainChart(self);
  const line = placeTime({ ...self, place: ['伦敦', 'London'] }, reading);
  assert.equal(line.hhmm, '17:30');
  assert.match(line.zh, /出生地时间 10:30 · 伦敦 \(BST, UTC\+1\) → 北京时间 17:30 \(UTC\+8\)/);
  // New York, EST (UTC−5): 22:00 on 10 Jan = 03:00 UTC = 11:00 Beijing on the next day.
  const ny = { ...self, date: '1995-01-10', time: '22:00', place: 'New York', placeZh: '纽约', timeZone: 'America/New_York', longitude: -74.006, birthPlace: null };
  const nyLine = placeTime({ ...ny, place: ['纽约', 'New York'] }, mainChart(ny));
  assert.equal(nyLine.hhmm, '11:00');
  assert.equal(nyLine.dayShift, 1);
  const nyProfile = saveProfile(memory(), { ...ny, name: '示例·陈先生', relation: '朋友', consent: true }).profile;
  assert.deepEqual(profileChart(nyProfile), mainChart(ny).chart);
  // The 年/月 pillars follow the solar terms in Beijing time, so they match a Beijing birth at the same instant.
  const beijing = { ...ny, date: '1995-01-11', time: '11:00', timeZone: 'Asia/Shanghai', longitude: 116.4 };
  assert.equal(profileChart(nyProfile).pillars.year, mainChart(beijing).chart.pillars.year);
  assert.equal(profileChart(nyProfile).pillars.month, mainChart(beijing).chart.pillars.month);
});

test('不知道出生时辰 leaves out the hour pillar', () => {
  const saved = saveProfile(memory(), { ...self, time: '', unknownTime: true, name: '示例·小C', relation: '家人', consent: true }).profile;
  assert.equal(saved.unknownTime, true);
  assert.equal(saved.time, '');
  const chart = profileChart(saved);
  assert.equal(chart.pillars.hour, null);
  assert.ok(chart.pillars.year && chart.pillars.month && chart.pillars.day);
  assert.deepEqual(chart.pillars, mainChart({ ...self, time: '', unknownTime: true }).chart.pillars);
  // A ticked box wins even if a time was typed first.
  assert.equal(profileChart(saveProfile(memory(), { ...self, unknownTime: true, name: 'x', relation: '本人' }).profile).pillars.hour, null);
});

test('old profiles without a stored zone keep their Beijing-time chart', () => {
  const legacy = { id: 'old', name: '示例·旧档案', relation: '本人', gender: '男', date: '1988-02-01', time: '08:15', place: '上海' };
  assert.equal(profileBirth(legacy).legacy, true);
  assert.deepEqual(profileChart(legacy).pillars, mainChart({ date: legacy.date, time: legacy.time, timeZone: 'Asia/Shanghai', gender: '男' }).chart.pillars);
  assert.equal(profileChart({ ...legacy, time: '' }).pillars.hour, null);
});
