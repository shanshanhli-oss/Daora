// Pass 13.1: 今日仪式 redesign: 焚香, 静心冥想, 敬三清 (photo hall with layered motion).
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const output = process.env.PASS13B_OUTPUT || 'test-results/p13b/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞/u;
// Pass 15: 煞 may appear only inside the expandable 专业层 ([data-classical]); plain copy stays strict.
const BANNED_CLASSICAL = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶/u;
const plainText = (page) => page.locator('#main').evaluate((m) => { const c = m.cloneNode(true); c.querySelectorAll('[data-classical]').forEach((x) => x.remove()); document.body.append(c); const t = c.innerText; c.remove(); return t; });
const classicalText = (page) => page.locator('#main [data-classical]').allTextContents().then((a) => a.join(' '));
const WISH = '示例·愿家人平安喜乐';

for (const [width, height, tag] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript(() => {
    // Count audio contexts and nodes so tests can confirm sounds fire only after taps.
    window.__audio = { contexts: 0, oscillators: 0 };
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor(...args) { super(...args); window.__audio.contexts += 1; }
      createOscillator() { window.__audio.oscillators += 1; return super.createOscillator(); }
    };
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const sent = [];
  page.on('request', (request) => sent.push(`${request.url()} ${request.postData() || ''}`));
  const shot = (name, full = false) => page.screenshot({ path: `${output}/${name}-${tag}.png`, fullPage: full });
  const go = async (hash, lang = 'zh-Hans') => {
    await page.goto(`${base}?lang=${lang}#${hash}`);
    await page.waitForSelector('.rt');
  };
  const clear = async (selector) => {
    // The bottom nav must never cover a control once it is scrolled into view.
    const target = page.locator(selector).first();
    await target.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    const overlap = await target.evaluate((node) => {
      const nav = document.querySelector('.bottom-nav');
      if (!nav || !nav.getClientRects().length) return false;
      const a = node.getBoundingClientRect();
      const b = nav.getBoundingClientRect();
      return a.bottom > b.top && a.top < b.bottom;
    });
    assert.equal(overlap, false, `${selector} clear of the bottom nav`);
    return target;
  };

  // 1. 焚香
  await go('/ritual?view=tool');
  assert.equal(await page.evaluate(() => window.__audio.contexts), 0, 'no audio before a gesture');
  await shot('01-incense');
  assert.match(await page.locator('.rt-caption').first().innerText(), /上香不以口吹，以手扇灭/);
  for (const [minutes, label] of [[3, '3:00'], [15, '15:00'], [30, '30:00']]) {
    await (await clear(`[data-ritual="minutes"][data-minutes="${minutes}"]`)).click();
    assert.equal(await page.locator('#timer').innerText(), label);
  }
  await (await clear('[data-ritual="minutes"][data-minutes="3"]')).click();
  await page.locator('[data-ritual="tone"][data-element="水"]').click();
  await (await clear('[data-ritual="light"]')).click();
  await page.waitForSelector('.rt-stage[data-light="match"]');
  await page.waitForTimeout(950);
  await page.locator('.rt-stage').evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await shot('02-incense-flame');
  await page.waitForSelector('.rt-stage[data-light="wave"]');
  await page.waitForTimeout(450);
  await shot('03-incense-handwave');
  await page.waitForSelector('.rt-stage[data-light="burning"]', { timeout: 6000 });
  assert.ok(await page.evaluate(() => window.__audio.oscillators) > 0, '五音 starts with the incense');
  await page.waitForTimeout(2600);
  await shot('04-incense-smoke');
  assert.match(await page.locator('#timer').innerText(), /^2:5\d$/);
  await page.locator('[data-ritual="music-mute"]').click();
  assert.equal(await page.locator('[data-ritual="music-mute"]').getAttribute('aria-pressed'), 'true');
  await page.locator('[data-ritual="mute"]').click();
  assert.equal(await page.locator('[data-ritual="mute"]').getAttribute('aria-pressed'), 'true');
  await page.locator('[data-ritual="mute"]').click();
  assert.doesNotMatch(await plainText(page), BANNED); assert.doesNotMatch(await classicalText(page), BANNED_CLASSICAL);

  // 2. 静心冥想
  await go('/ritual?view=tool&sec=meditate');
  await page.locator('[data-ritual="med-minutes"][data-minutes="3"]').click();
  await page.locator('[data-ritual="med-music"][data-element=""]').click();
  const before = await page.evaluate(() => window.__audio.oscillators);
  await (await clear('[data-ritual="med-start"]')).click();
  assert.equal(await page.evaluate(() => window.__audio.oscillators) - before, 4, '引磬 rings once: four partials');
  await page.waitForTimeout(1200);
  assert.match(await page.locator('.rt-cue').innerText(), /吸气|停|呼气/);
  assert.match(await page.locator('.rt-chant').innerText(), /太上台星/);
  await shot('05-meditate');
  const kouchi = await clear('[data-ritual="kouchi"]');
  for (let i = 0; i < 40; i += 1) await kouchi.click();
  assert.equal(await kouchi.getAttribute('data-count'), '36', '叩齿 stops at 36');
  const tiangu = await clear('[data-ritual="tiangu"]');
  for (let i = 0; i < 30; i += 1) await tiangu.click();
  assert.equal(await tiangu.getAttribute('data-count'), '24', '鸣天鼓 stops at 24');
  await (await clear('[data-ritual="muyu"]')).click();
  await shot('06-meditate-counters', true);
  const beforeEnd = await page.evaluate(() => window.__audio.oscillators);
  await page.locator('[data-ritual="med-stop"]').click();
  assert.ok(await page.evaluate(() => window.__audio.oscillators) - beforeEnd >= 4, '引磬 rings at the end');
  assert.doesNotMatch(await plainText(page), BANNED); assert.doesNotMatch(await classicalText(page), BANNED_CLASSICAL);

  // 3. 敬三清
  await go('/ritual?view=tool&sec=sanqing');
  assert.match(await page.locator('h2#sq-title').innerText(), /敬三清 · 三清道祖/);
  const names = await page.locator('.sq-names').innerText();
  assert.match(names, /灵宝天尊[\s\S]*元始天尊[\s\S]*道德天尊/, 'left, centre, right');
  const img = page.locator('.sq-scene img');
  await img.evaluate((node) => node.decode?.());
  assert.ok(await img.evaluate((node) => node.naturalWidth) > 0, 'hall image loads');
  await page.waitForTimeout(300);
  await shot('07-sanqing-hall');
  await (await clear('.sq-panel [data-ritual="wash"]')).click();
  assert.equal(await page.locator('.sq-basin.ripple').count(), 1);
  for (let i = 0; i < 3; i += 1) {
    const button = await clear('.sq-panel [data-ritual="stick"]');
    await button.click();
    if (i === 0) {
      await page.waitForSelector('.sq-scene[data-light="ignite"]');
      await page.locator('.sq-scene').evaluate((n) => n.scrollIntoView({ block: 'center' }));
      await shot('08-sanqing-flame');
      await page.waitForSelector('.sq-scene[data-light="wave"]');
      await page.waitForTimeout(400);
      await shot('09-sanqing-handwave');
    }
    await page.waitForFunction((n) => document.querySelectorAll('.sq-stick.lit').length === n, i + 1, { timeout: 6000 });
  }
  assert.deepEqual(await page.evaluate(() => window.daoraRitual().sq.sticks), ['centre', 'left', 'right']);
  await page.waitForTimeout(2000);
  await shot('10-sanqing-smoke');
  for (let i = 0; i < 3; i += 1) {
    await (await clear('.sq-panel [data-ritual="bow"]')).click();
    if (i === 1) { await page.waitForTimeout(600); await page.locator('.sq-scene').evaluate((n) => n.scrollIntoView({ block: 'center' })); await shot('11-sanqing-bow'); }
    await page.waitForFunction(() => !document.querySelector('.sq-scene').dataset.busy);
  }
  assert.match(await page.locator('.sq-panel').innerText(), /只保存在这台设备上/);
  await page.fill('#sq-wish', WISH);
  await (await clear('.sq-panel [data-ritual="wish"]')).click();
  await page.waitForTimeout(1700);
  await page.locator('.sq-scene').evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await shot('12-sanqing-stardust');
  await page.waitForSelector('.rt-blessing', { timeout: 6000 });
  assert.equal(await page.locator('.rt-blessing').innerText(), '愿你所愿，皆得安然');
  await page.locator('[data-ritual="greet"]').click();
  assert.equal(await page.locator('.rt-blessing').innerText(), '心想事成');
  await shot('13-sanqing-blessing');
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('daora-sanqing-wish'))).text, WISH);
  assert.ok(!sent.some((line) => line.includes(WISH) || line.includes(encodeURIComponent(WISH))), 'wish never leaves the device');
  assert.doesNotMatch(await plainText(page), BANNED); assert.doesNotMatch(await classicalText(page), BANNED_CLASSICAL);

  // English
  for (const sec of ['incense', 'meditate', 'sanqing']) {
    await go(`/ritual?view=tool&sec=${sec}`, 'en');
    // The chant itself stays in Chinese (marked lang="zh-Hans"); everything else is English.
    const text = await page.locator('#main').evaluate((node) => { const copy = node.cloneNode(true); copy.querySelectorAll('[lang="zh-Hans"]').forEach((el) => el.remove()); return copy.innerText || copy.textContent; });
    assert.doesNotMatch(text, /[\u4e00-\u9fff]{3,}/u, `${sec} English has no long Chinese runs`);
    assert.doesNotMatch(text, BANNED);
    await shot(`en-${sec}`);
  }

  // Reduced motion: no animation loop, still renders a still plume.
  const calm = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const still = await calm.newPage();
  await still.goto(`${base}?lang=zh-Hans#/ritual?view=tool&sec=meditate`);
  await still.waitForSelector('.rt');
  assert.equal(await still.locator('.sq-mist').count(), 0);
  assert.equal(await still.evaluate(() => getComputedStyle(document.querySelector('.rt-chant')).animationName === 'none' || parseFloat(getComputedStyle(document.querySelector('.rt-chant')).animationDuration) < 0.01), true);
  await calm.close();

  assert.deepEqual(errors, []);
  console.log(`Pass 13.1 ritual checks passed at ${width}px`);
  await context.close();
}
await browser.close();
