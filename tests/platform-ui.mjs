import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:4173/Daora/platform.html';
const routes = [
  '/',
  '/transition',
  '/welcome',
  '/birth',
  '/world',
  '/space',
  '/ask?view=entry',
  '/ask/cast',
  '/ask/hexagram',
  '/ask/reading',
  '/ask/masters',
  '/chart',
  '/divination',
  '/tongling',
  '/ritual',
  '/me',
  '/glossary',
  '/glossary/hexagram.1',
  '/masters',
];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
let checks = 0;
let axeChecks = 0;
const screenshots = process.env.PLATFORM_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });

async function open(page, path) {
  await page.evaluate((hash) => {
    location.hash = hash;
  }, path);
  await page.waitForFunction((expected) => location.hash === '#' + expected, path);
  await page.waitForFunction((expected) => document.querySelector('#platform')?.dataset.route === expected.split('?')[0], path);
}

try {
  for (const language of ['zh-Hans', 'en']) {
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ]) {
      for (const motion of ['reduce', 'no-preference']) {
        const context = await browser.newContext({
          viewport: { width, height },
          reducedMotion: motion,
          timezoneId: 'Europe/London',
        });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (['error', 'warning'].includes(message.type())) errors.push(message.text());
        });
        page.on('requestfailed', (request) => errors.push(request.url() + ' ' + request.failure()?.errorText));
        page.on('response', (response) => {
          if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
        });
        await page.goto(base + '?lang=' + language + '&instant=1#/welcome');
        await page.locator('[data-preset="lin"]').click();
        await page.locator('#birth-form button[type=submit]').click();
        await page.waitForURL('**#/birth');
        await open(page, '/ask?view=entry');
        await page.locator('[data-action="open-tool"]').click();
        await page
          .locator('[name="question"]')
          .fill(language === 'en' ? 'What can I reflect on today?' : '今天可以留意什么？');
        await page.locator('#question-form button').click();
        for (const value of [7, 7, 9, 8, 8, 8]) await page.locator(`[data-line="${value}"]`).click();
        await page.locator('[data-action="finish-cast"]').click();
        await page.waitForURL('**#/ask/hexagram');
        await page.locator('main').waitFor();
        for (const path of routes) {
          await open(page, path);
          assert.equal(await page.evaluate(() => document.documentElement.lang), language);
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            `${language} ${width}px ${path} overflow`,
          );
          assert.doesNotMatch(await page.locator('main').innerText(), /\bnav\.[a-z]/i);
          if (
            width === 390 &&
            language === 'en' &&
            (path === '/transition' ? motion === 'no-preference' : motion === 'reduce')
          ) {
            const scan = await new AxeBuilder({ page })
              .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
              .analyze();
            assert.deepEqual(
              scan.violations
                .filter(({ impact }) => ['critical', 'serious'].includes(impact))
                .map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
              [],
              path,
            );
            axeChecks += 1;
          }
          if (screenshots && motion === 'reduce') {
            const name = path.replace(/^\//, '').replaceAll('/', '-') || 'opening';
            await page.screenshot({
              path: `${screenshots}/${name}-${language}-${width}.jpg`,
              animations: 'disabled',
              quality: 78,
            });
          }
          checks += 1;
        }
        assert.deepEqual(errors, []);
        await context.close();
      }
    }
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const runtimeErrors = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  await page.goto(base + '?lang=en#/welcome');
  await page.locator('[data-preset="lin"]').click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await page.locator('#birth-form button[type=submit]').click();
  await page.waitForURL('**#/birth');
  await open(page, '/chart');
  await page.getByRole('heading', { name: 'Birth chart', exact: true }).waitFor();
  assert.doesNotMatch(await page.locator('main').innerText(), /\p{Script=Han}/u);
  await page.locator('[data-tab="cycles"]').click();
  assert.equal(await page.locator('.cycle-card').count(), 10);
  assert.equal(await page.locator('.cycle-node').count(), 10);
  assert.deepEqual(
    await page.locator('.cycle-scroll').evaluate((scroll) => {
      const nodes = [...scroll.querySelectorAll('.cycle-node')];
      const cards = [...scroll.querySelectorAll('.cycle-card')];
      const centre = (el) => {
        const { x, width } = el.getBoundingClientRect();
        return x + width / 2;
      };
      return nodes.map((node, index) => Math.abs(centre(node) - centre(cards[index])) < 0.02);
    }),
    Array(10).fill(true),
  );
  await page.locator('.cycle-node').first().hover();
  assert.equal(
    await page
      .locator('.cycle-card')
      .first()
      .evaluate((node) => node.classList.contains('paired')),
    true,
  );
  await page.locator('.cycle-node').first().click();
  assert.equal(await page.locator('.cycle-card').first().getAttribute('aria-pressed'), 'true');
  await page.locator('.cycle-card').nth(2).click();
  assert.equal(await page.locator('.cycle-node').nth(2).getAttribute('aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  if (screenshots)
    await page.screenshot({ path: `${screenshots}/chart-cycles-en-390.jpg`, fullPage: true, quality: 78 });
  checks += 1;

  await open(page, '/welcome');
  await page.locator('[data-preset="chen"]').click();
  await page.locator('#birth-form button[type=submit]').click();
  await page.locator('[data-action="alternate"]').click();
  assert.match(await page.locator('main').innerText(), /Wù Chén/);
  await page.locator('[data-tab="cycles"]').click();
  assert.match(await page.locator('main').innerText(), /within one day/);
  checks += 1;

  await open(page, '/welcome');
  await page.locator('[name="unknownTime"]').check();
  await page.locator('#birth-form button[type=submit]').click();
  await page.locator('[data-tab="cycles"]').click();
  assert.match(await page.locator('main').innerText(), /Estimated cycle starting age/);
  assert.doesNotMatch(await page.locator('main').innerText(), /1995-02-05/);
  checks += 1;

  await open(page, '/welcome');
  await page.locator('[data-preset="lin"]').click();
  await page.locator('[name="time"]').fill('09:30');
  await page.locator('#region-search').fill('Xinjiang');
  await page.locator('#region-search-list').getByRole('option', { name: /Xinjiang/ }).first().click();
  await page.locator('#city-search').fill('Urumqi');
  await page.getByRole('option', { name: /Asia\/Urumqi$/ }).first().click();
  assert.equal(await page.locator('[name="xinjiangClock"]').inputValue(), 'beijing');
  const beijing = await page.locator('#birth-preview').innerText();
  await page.locator('[name="xinjiangClock"]').selectOption('local');
  assert.notEqual(await page.locator('#birth-preview').innerText(), beijing);
  await page.locator(".welcome-settings summary").click();

  await page.locator('[name="useTrueSolar"]').check();
  assert.equal(await page.locator('#xinjiang small').innerText(), '');
  checks += 1;

  for (const [lines, expected] of [
    [[7, 7, 7, 8, 8, 8], /泰：/],
    [[7, 7, 9, 8, 8, 8], /九三：/],
    [[9, 9, 9, 9, 9, 9], /用九：/],
  ]) {
    await open(page, '/ask?view=entry');
    await page.locator('[data-action="open-tool"]').click();
    await page.locator('[name="question"]').fill('What could I reflect on today?');
    await page.locator('#question-form button').click();
    for (const value of lines) await page.locator(`[data-line="${value}"]`).click();
    await page.locator('[data-action="finish-cast"]').click();
    await page.getByRole('heading', { name: 'Hexagram and meaning' }).waitFor();
    assert.match(await page.locator('main').innerText(), expected);
    await page.getByRole('link', { name: 'Continue to the reading' }).click();
    await page.getByRole('link', { name: 'Hear from a practitioner' }).click();
    await page.locator('.cards article').first().waitFor();
    assert.equal(await page.locator('.cards article').count(), 3);
    checks += 1;
  }

  await page.locator('[data-action="language"]').click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'zh-Hans');
  assert.equal(await page.evaluate(() => location.hash), '#/ask/masters');
  await page.locator('[data-action="language"]').click();
  await open(page, '/me');
  await page.locator('[data-action="tour"]').click();
  await page.locator('dialog[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'hidden' });
  await open(page, '/me');
  await page.locator('[data-action="delete"]').click();
  await page.locator('[data-action="confirm-delete"]').click();
  await page.waitForURL('**#/');
  assert.equal(await page.evaluate(() => localStorage.getItem('daora-platform-v1')), null);
  assert.deepEqual(runtimeErrors, []);
  checks += 1;

  const arrival = await browser.newPage({ reducedMotion: 'no-preference' });
  await arrival.goto(base + '?lang=en#/');
  await arrival.getByRole('link', { name: 'Enter DAORA' }).click();
  await arrival.waitForURL('**#/transition');
  await arrival.getByRole('link', { name: 'Skip', exact: true }).click();
  await arrival.waitForURL('**#/welcome');
  await arrival.goto(base + '?lang=en&playTransition=1#/transition');
  // The 树洞 no longer auto-advances: it reveals itself and settles on the ask screen.
  await arrival.locator('.treehole[data-stage="ask"] #treehole-input').waitFor({ timeout: 9000 });
  assert.match(arrival.url(), /#\/transition$/);
  checks += 2;
  const rtl = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await rtl.goto(base + '?lang=ar-XA&instant=1#/welcome');
  await rtl.locator('#birth-form').waitFor();
  assert.equal(await rtl.evaluate(() => document.documentElement.dir), 'rtl');
  assert.equal(await rtl.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.match(await rtl.locator('h1').innerText(), /⟦Reflection/);
  await rtl.close();
  checks += 1;

  await open(page, '/masters');
  await page.locator('#masters-filters [name="language"]').selectOption('yue');
  await page.locator('#masters-filters button[type="submit"]').click();
  assert.equal(await page.locator('.cards article').count(), 1);
  assert.match(await page.locator('.cards article').innerText(), /Shou Zhuo/i);
  checks += 1;
  console.log(
    `Platform UI passed ${checks} route and interaction checks, plus ${axeChecks} route accessibility scans.`,
  );
} finally {
  await browser.close();
}
