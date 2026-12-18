// Regression: the user's own name (e.g. Summer) must show once entered; 示例·林小姐 only when the sample was chosen.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const shifu = process.env.SHIFU_URL || base.replace('platform.html', 'shifu.html');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let checks = 0;
const ok = (v, m) => { assert.ok(v, m); checks += 1; };

async function choose(page, id, query, name) {
  const input = page.locator('#' + id); await input.fill(query);
  const option = page.locator('#' + id + '-list').getByRole('option', { name }).first(); await option.waitFor(); await option.click();
}
async function fillPlace(page) {
  await choose(page, 'country-search', '中国', /\bCN$/);
  await choose(page, 'region-search', '北京', /Beijing/);
  await choose(page, 'city-search', '北京', /Beijing.*Asia\/Shanghai/);
}
async function fresh() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}?lang=zh-Hans#/welcome`); await page.waitForSelector('#birth-form');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('daora-tour-seen', 'yes'); });
  await page.reload(); await page.waitForSelector('#birth-form');
  return { context, page, errors };
}
const go = async (page, h) => { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(700); };
async function ownEntry(page, name) {
  await page.fill('#birth-form [name=name]', name);
  await page.fill('#birth-form [name=date]', '1990-06-15'); await page.fill('#birth-form [name=time]', '10:30');
  await page.locator('#birth-form [name=gender][value="女"]').check({ force: true });
  await fillPlace(page);
  await page.locator('#birth-form button[type=submit]').click(); await page.waitForTimeout(800);
}
async function sample(page) {
  await page.locator('[data-preset="lin"]').click();
  await page.locator('#birth-form button[type=submit]').click(); await page.waitForTimeout(800);
}
async function profile(page, name, relation = '本人', edit = 'new') {
  await go(page, `/profiles?edit=${edit}`); await page.waitForSelector('#profile-form');
  await page.fill('#profile-form [name=name]', name);
  await page.selectOption('#profile-form [name=relation]', relation);
  if (edit === 'new') {
    await page.fill('#profile-form [name=date]', '1992-03-04'); await page.fill('#profile-form [name=time]', '08:20');
    await page.locator('#profile-form [name=gender][value="女"]').check({ force: true }); await fillPlace(page);
    if (relation !== '本人') await page.locator('#profile-form [name=consent]').evaluate((c) => { c.checked = true; });
  }
  await page.locator('#profile-form button.primary').click(); await page.waitForTimeout(800);
}
const CHARTS = ['/chart', '/chart?view=pro', '/chart?sys=ziwei', '/chart?sys=ziwei&view=pro'];
async function expectName(page, label, name, sampleShown) {
  for (const h of CHARTS) {
    await go(page, h);
    if (h.includes('ziwei')) await page.waitForSelector('#ziwei-host[data-ready]', { timeout: 15000 }).catch(() => {});
    const t = await page.locator('body').innerText();
    ok(t.includes(name), `${label}: ${h} shows ${name}`);
    if (!sampleShown) ok(!t.includes('林小姐'), `${label}: ${h} no 示例·林小姐`);
    else ok(t.includes('示例·林小姐'), `${label}: ${h} keeps the chosen sample`);
  }
}

// 1. Own entry on welcome with Summer / spaced English / Chinese name.
for (const name of ['Summer', 'Mary Jane', '夏雨']) {
  const { context, page, errors } = await fresh();
  await ownEntry(page, name);
  await expectName(page, `own ${name}`, name, false);
  await page.reload(); await page.waitForTimeout(600);
  await expectName(page, `own ${name} reload`, name, false);
  await go(page, '/chart/layers'); ok((await page.locator('h1').innerText()).includes(name), `layers title shows ${name}`);
  ok(errors.length === 0, `no page errors ${errors.join(' | ')}`);
  await context.close();
}
// 2. Sample first, then type the own name over it.
{
  const { context, page } = await fresh();
  await page.locator('[data-preset="lin"]').click(); await page.fill('#birth-form [name=name]', 'Summer');
  await page.locator('#birth-form button[type=submit]').click(); await page.waitForTimeout(800);
  await expectName(page, 'sample then Summer', 'Summer', false);
  await context.close();
}
// 3. Sample first, then a 本人 profile named Summer (the reported path).
{
  const { context, page, errors } = await fresh();
  await sample(page);
  await expectName(page, 'sample only', '示例·林小姐', true);
  await profile(page, 'Summer', '本人');
  await go(page, '/profiles'); ok((await page.locator('#main').innerText()).includes('Summer'), '档案库 lists Summer');
  await expectName(page, 'sample → 本人 Summer', 'Summer', false);
  await go(page, '/chart');
  const chips = await page.locator('.cg-people .cg-chip').allInnerTexts();
  ok(chips.filter((c) => c.includes('Summer')).length === 1, `one Summer chip (${chips.join(',')})`);
  await page.reload(); await page.waitForTimeout(600);
  await expectName(page, 'sample → 本人 Summer reload', 'Summer', false);
  await page.goto(`${shifu}?role=client&room=demo&lang=zh-Hans#attach`); await page.waitForTimeout(1200);
  const attach = await page.locator('body').innerText();
  ok(attach.includes('Summer') && !attach.includes('林小姐'), 'consult attach shows Summer');
  // Renaming the 本人 profile follows through to the chart.
  await page.goto(`${base}?lang=zh-Hans#/chart`); await page.waitForTimeout(600);
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-profiles'))[0].id);
  await profile(page, 'Summer Lee', '本人', id);
  await expectName(page, 'renamed 本人 profile', 'Summer Lee', false);
  // Choosing the sample again on purpose keeps the sample, also after reload.
  await page.goto(`${base}?lang=zh-Hans#/welcome`); await page.waitForSelector('#birth-form');
  await sample(page);
  await expectName(page, 'sample chosen again', '示例·林小姐', true);
  await page.reload(); await page.waitForTimeout(600);
  await expectName(page, 'sample chosen again reload', '示例·林小姐', true);
  ok(errors.length === 0, `no page errors ${errors.join(' | ')}`);
  await context.close();
}
// 4. No chart yet; create a 本人 profile named Summer.
{
  const { context, page } = await fresh();
  await profile(page, 'Summer', '本人');
  await expectName(page, 'profile only', 'Summer', false);
  await context.close();
}
// 5. Sample + a 家人 profile named Summer: the sample stays the main chart.
{
  const { context, page } = await fresh();
  await sample(page); await profile(page, 'Summer', '家人');
  await go(page, '/chart');
  ok((await page.locator('.chart-name').innerText()).includes('示例·林小姐'), '家人 profile does not rename the sample chart');
  await context.close();
}
// 6. An own chart with a name is not overwritten by a later 本人 profile.
{
  const { context, page } = await fresh();
  await ownEntry(page, 'Mary Jane'); await profile(page, 'Summer', '本人');
  await go(page, '/chart');
  ok((await page.locator('.chart-name').innerText()).includes('Mary Jane'), 'hand-entered chart keeps its own name');
  await context.close();
}
// 7. Returning user with older saved data: sample chart + 本人 profile saved earlier.
{
  const { context, page } = await fresh();
  await sample(page);
  const saved = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daora-platform-v1')); delete s.input.keepSample; return JSON.stringify(s); });
  await page.evaluate((s) => { localStorage.setItem('daora-platform-v1', s); localStorage.setItem('daora-profiles', JSON.stringify([{ id: 'old1', name: 'Summer', gender: '女', date: '1992-03-04', time: '08:20', place: 'Beijing', placeZh: '北京', timeZone: 'Asia/Shanghai', longitude: 116.4, relation: '本人' }])); }, saved);
  await page.reload(); await page.waitForTimeout(600);
  await expectName(page, 'returning older data', 'Summer', false);
  await context.close();
}
await browser.close();
console.log(`name-summer: ${checks} checks passed`);
