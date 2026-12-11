import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
base.searchParams.set('lang', 'zh-Hans');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
await context.addInitScript(() => {
  Object.defineProperty(navigator, 'mediaDevices', { value: undefined });
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.setDefaultTimeout(10000);
const action = (name) => page.locator(`[data-action="${name}"]`);
const checkRoute = (path) => page.waitForURL((url) => url.hash.split('?')[0] === '#' + path);

try {
  await page.goto(base.href);
  const ringOrder = await page.locator('[data-trigram]').evaluateAll((nodes) => nodes.map((node) => {
    const [initial, outer] = [1, 3].map((number) =>
      Number(node.querySelector(`[data-line="${number}"]`).getAttribute('d').split(' ')[1].split('h')[0]),
    );
    return [node.dataset.trigram, initial > outer];
  }));
  assert.equal(ringOrder.map(([name]) => name).join(''), '乾巽坎艮坤震离兑');
  assert.ok(ringOrder.every(([, towardCentre]) => towardCentre));
  await page.locator('[data-tool="divination"]').click();
  assert.equal(await page.locator('[data-tool="divination"]').getAttribute('aria-pressed'), 'true');
  await Promise.all([checkRoute('/transition'), page.locator('#opening a.cta').click()]);
  await page.locator('.treehole[data-stage="ask"] #treehole-input').waitFor();
  await page.locator('[data-topic="today"]').click();
  await page.locator('#treehole-input').fill('今天我有点累，想慢一点。');
  await page.locator('#treehole-form button[type="submit"]').click();
  await page.locator('.th-received a[href="#/welcome"]').click();
  await checkRoute('/welcome');
  await page.locator('[data-preset="lin"]').click();
  await page.locator('#birth-form button[type="submit"]').click();
  await checkRoute('/birth');
  await page.locator('.birth-page[data-typed="done"]').waitFor();
  await page.locator('a.birth-chart').click();
  await checkRoute('/space');
  for (let step = 0; step < 6; step += 1) await action('tour-next').click();
  await page.getByRole('button', { name: '开始吧' }).click();
  await page.locator('[data-feature="ask"]').click();
  await page.locator('#feature-intro a').click();
  await checkRoute('/ask');
  await page.locator('#ask14-form').waitFor(); // pass 14: one-screen 一事一问
  await page.evaluate(() => { location.hash = '/ask?view=entry'; });
  await action('open-tool').click();
  await page.waitForURL('**#/ask?view=tool');
  await page.locator('[name="question"]').waitFor();
  await page.locator('[name="question"]').fill('今天可以留意什么？');
  await page.locator('#question-form').evaluate((form) => form.requestSubmit());
  await checkRoute('/ask/cast');
  for (const value of [7, 7, 9, 8, 8, 8]) await page.locator(`[data-line="${value}"]`).click();
  await action('finish-cast').click();
  await checkRoute('/ask/hexagram');
  await page.locator('main a[href="#/ask/reading"]').click();
  await checkRoute('/ask/reading');
  await page.locator('main a[href="#/ask/masters"]').click();
  await checkRoute('/ask/masters');
  await page.locator('main a[href="#/masters"]').click();
  await checkRoute('/masters');
  await action('booking').first().click();
  await page.locator('dialog a[href*="shifu.html"]').click();
  await page.waitForURL('**/shifu.html?role=client&lang=zh-Hans&room=demo#hub');
  await page.locator('#shifu main').waitFor();
  const hub = page.url();
  const shifuSide = await context.newPage();
  const shifuUrl = new URL(hub);
  shifuUrl.searchParams.set('role', 'shifu');
  await shifuSide.goto(shifuUrl.href);
  await shifuSide.locator('#shifu main').waitFor();
  await action('precall').first().click();
  await page.waitForURL('**#precall');
  shifuUrl.hash = 'precall';
  await shifuSide.goto(shifuUrl.href);
  await page.locator('.demo summary').click();
  await action('skip').click();
  await action('ready').click();
  await shifuSide.locator('[data-action="ready"]').click();
  await action('room').click();
  await shifuSide.locator('[data-action="room"]').click();
  await page.waitForURL('**#room');
  await page.locator('[data-sync="synced"]:visible').waitFor();
  await shifuSide.locator('[data-sync="synced"]:visible').waitFor();
  await page.locator('.journey-wayfinding a').first().click();
  await checkRoute('/space');

  const keys = new Set();
  const pending = [base.href, hub, shifuUrl.href];
  const probe = await context.newPage();
  probe.on('pageerror', (error) => errors.push(error.message));
  while (pending.length) {
    const href = pending.shift();
    const url = new URL(href);
    const key = url.pathname + '|' + (url.searchParams.get('role') || '') + '|' + url.hash.split('?')[0];
    if (keys.has(key)) continue;
    keys.add(key);
    const response = await probe.goto(href);
    if (response) assert.ok(response.ok(), href);
    await probe.locator('main').first().waitFor({ state: 'attached' });
    assert.ok(await probe.locator('main h1, .top-title').count(), href);
    if (url.pathname.endsWith('platform.html')) {
      const expected = (url.hash.slice(1).split('?')[0] || '/').replace(/\/$/, '') || '/';
      assert.equal(await probe.locator('#platform').getAttribute('data-route'), expected);
      if (!expected.startsWith('/glossary')) assert.equal(await probe.locator('#glossary-search').count(), 0, href);
    }
    const links = await probe.locator('a[href]').evaluateAll((items) => items.map((item) => item.href));
    for (const link of links) {
      const target = new URL(link);
      if (target.origin !== base.origin || !/\/(platform|shifu)\.html$/.test(target.pathname)) continue;
      if (target.hash === '#main' || !target.hash) continue;
      pending.push(target.href);
    }
  }
  assert.deepEqual(errors, []);
  console.log(`Journey crawl passed opening → booking → hub → synced room → My Space and followed ${keys.size} internal route/role combinations.`);
} finally {
  await browser.close();
}
