// Pass 13.3: everyone's chart uses the main 命盘 visual system; nav label size; phone 葫芦; new 焚香 still.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const shifuBase = new URL('shifu.html', base).href;
const output = process.env.PASS13D_OUTPUT || 'test-results/p13d/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞|不合|注定/u;
const PHASE_COLOURS = ['rgb(109, 190, 143)', 'rgb(232, 128, 106)', 'rgb(190, 138, 92)', 'rgb(245, 166, 35)', 'rgb(127, 168, 220)'];
const sample = [
  { id: 's0', name: '示例·林小姐', gender: '女', date: '1990-06-15', time: '10:30', place: '示例城市', relation: '本人' },
  { id: 's1', name: '示例·陈先生', gender: '男', date: '1988-02-11', time: '09:30', place: '示例城市', relation: '朋友', consentAt: '2026-12-01T00:00:00Z' },
  { id: 's2', name: '示例·小C', gender: '女', date: '1993-09-03', time: '', place: '示例城市', relation: '家人', consentAt: '2026-12-01T00:00:00Z' },
];
// Character colours drawn with the main chart's 五行 palette.
const colours = (page, scope) => page.locator(`${scope} .pillar-character`).evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).color));

for (const [width, height, tag] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name, full = false) => page.screenshot({ path: `${output}/${name}-${tag}.png`, fullPage: full });
  const go = async (hash, lang = 'zh-Hans') => { await page.goto(`${base}?lang=${lang}#${hash}`); await page.waitForSelector('#main'); };
  await go('/space');
  await page.evaluate((list) => { localStorage.setItem('daora-profiles', JSON.stringify(list)); localStorage.removeItem('daora-session-profile'); }, sample);

  // Main chart, for comparison.
  await go('/welcome?state=filled');
  await page.fill('input[name=name]', '示例·林小姐');
  const female = page.locator('input[name=gender][value="女"]');
  if (!(await female.isChecked())) await female.check({ force: true });
  await page.locator('#birth-form [type=submit]').click();
  await page.waitForFunction(() => location.hash.startsWith('#/birth') || location.hash.startsWith('#/chart'));
  await page.evaluate(() => { location.hash = '/chart'; });
  await page.waitForSelector('.chart-page .hero-pillars');
  await shot('05-main-chart');

  // 合盘: two charts, same heroPillars cards and 五行 panel, 五行 colours.
  await go('/hepan?a=s0&b=s1');
  assert.equal(await page.locator('.hp-pair .person-chart').count(), 2);
  assert.equal(await page.locator('.hp-pair .hero-pillars').count(), 2, 'shared 四柱 cards');
  assert.equal(await page.locator('.hp-pair svg.wuxing').count(), 2, 'shared 五行 panel');
  assert.equal(await page.locator('.hp-bar, .hp-pillars').count(), 0, 'no plain forked styles');
  const hp = await colours(page, '.hp-pair .hero-pillars');
  assert.equal(hp.length, 16);
  assert.ok(hp.every((c) => PHASE_COLOURS.includes(c)), `五行 colours: ${hp}`);
  assert.ok((await colours(page, '[data-hp=branches], [data-hp=tengods], [data-hp=day]')).length > 0, '五行 accents');
  if (tag === 'desktop') {
    const [a, b] = await page.locator('.hp-pair .person-chart').evaluateAll((n) => n.map((x) => x.getBoundingClientRect().top));
    assert.equal(Math.round(a), Math.round(b), 'side by side');
  }
  assert.doesNotMatch(await page.locator('#main').innerText(), BANNED);
  await shot('01-hepan', true);
  await go('/hepan?a=s0&b=s1', 'en');
  await shot('01-hepan-en', true);

  // A friend's profile chart.
  await go('/profiles');
  await page.locator('.profile-card[data-profile="s1"] a[href*="chart="]').click();
  await page.waitForSelector('.profile-chart-view .hero-pillars');
  assert.ok((await colours(page, '.profile-chart-view')).every((c) => PHASE_COLOURS.includes(c)));
  assert.match(await page.locator('.profile-chart-view').innerText(), /朋友/);
  await shot('02-friend-chart', true);

  // 师傅 switcher and 师傅 合盘.
  await page.goto(`${shifuBase}?role=client&room=demo&lang=zh-Hans#attach`);
  for (const id of ['s0', 's1', 's2']) await page.locator(`[data-action="attach-toggle"][data-id="${id}"]`).check();
  await page.locator('[data-action="attach-many"]').click();
  await page.locator('[data-action="attach-confirm"]').click();
  await page.goto(`${shifuBase}?role=shifu&room=demo&lang=zh-Hans#attach`);
  await page.locator('.chart-switcher [data-id="s1"]').click();
  await page.waitForSelector('.attach-view .hero-pillars');
  const sw = await colours(page, '.attach-view .person-chart .hero-pillars');
  assert.equal(sw.length, 8);
  assert.ok(sw.every((c) => PHASE_COLOURS.includes(c)));
  assert.equal(await page.locator('.attach-view svg.wuxing').count(), 1);
  await shot('03-shifu-switcher', true);
  await page.locator('[data-action="shifu-hepan"]').click();
  await page.waitForSelector('.shifu-hepan .hp-pair .hero-pillars');
  assert.equal(await page.locator('.shifu-hepan .hp-pair .person-chart').count(), 2);
  await page.locator('.shifu-hepan').evaluate((n) => n.scrollIntoView());
  await shot('04-shifu-hepan');

  // Bottom nav: 风水布局 same size as the other labels; phone 葫芦 smaller and hidden while scrolling.
  if (tag === 'phone') {
    await go('/space');
    const sizes = await page.locator('.bottom-nav > a').evaluateAll((links) => links.map((a) => getComputedStyle(a.querySelector('.nav-main') || a).fontSize));
    assert.equal(new Set(sizes).size, 1, `nav label sizes ${sizes}`);
    await go('/hepan?a=s0&b=s1');
    const hulu = page.locator('[data-hulu-float] summary').first();
    if (await hulu.count()) {
      const box = await hulu.boundingBox();
      assert.ok(box.width <= 40, `hulu width ${box.width}`);
      await page.mouse.move(150, 300);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(150);
      assert.equal(await page.locator('#platform').getAttribute('data-scrolling'), '1');
      assert.equal(await hulu.evaluate((n) => getComputedStyle(n).pointerEvents), 'none');
      await page.waitForTimeout(1200);
      assert.equal(await page.locator('#platform').getAttribute('data-scrolling'), null);
    }
    await shot('06-bottom-nav');
  }

  // New 焚香 still, live stick aligned to the ding mouth.
  for (const lang of ['zh-Hans', 'en']) {
    await go('/ritual?view=tool', lang);
    await page.locator('.fx-scene img').evaluate((n) => n.decode());
    const frame = () => page.locator('.fx-scene').evaluate((n) => window.scrollTo(0, n.getBoundingClientRect().top + scrollY - 64));
    await frame();
    const sfx = lang === 'en' ? '-en' : '';
    await shot(`07-incense-after-idle${sfx}`);
    await page.locator('[data-ritual="minutes"][data-minutes="3"]').click();
    await page.locator('[data-ritual="light"]').click();
    await page.waitForSelector('.rt-stage[data-light="ignite"]');
    await frame();
    await page.waitForTimeout(120);
    await shot(`08-incense-after-ignite${sfx}`);
    await page.waitForSelector('.rt-stage[data-light="burning"]', { timeout: 6000 });
    await page.waitForTimeout(4000);
    await frame();
    await shot(`09-incense-after-smoke${sfx}`);
  }
  await go('/ritual?done=1');
  await shot('10-ritual-done-after');
  await go('/ritual');
  await shot('11-ritual-entry-after');
  assert.deepEqual(errors, []);
  console.log(`Pass 13.3 checks passed at ${width}px`);
  await context.close();
}
await browser.close();
