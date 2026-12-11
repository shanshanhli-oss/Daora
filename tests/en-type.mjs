import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
const shifu = new URL(process.env.SHIFU_URL || 'shifu.html', base);
const output = process.env.EN_TYPE_OUTPUT || 'docs/preview-screenshots/journey-v1/en-type';
const headings = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
const typography = [
  headings, '.eyebrow', '.kicker', '.entry-script > p', '.entry-colophon', '.entry-colophon span',
  '.flow-colophon', '.flow-colophon span', '.flow-colophon small', '.hexagram-inscription span',
  '.result-colophon span', '.result-colophon small', '.chart-colophon',
  '.tiba .v', '.tiba .sub', '.title-rail', '.vertical-caption',
].join(', ');
const entryParts = '.entry-script h1 > span, .entry-script > p, .entry-cta';
const chrome = '#platform > .top, .wayfinding > a, .realm-trigger, .bottom-nav, #platform > .journey-guide > summary';
const forbidden = /\b(?:energ(?:y|ies)|accurac(?:y|ies)|accurate(?:ly)?|guarantee[ds]?|doom(?:ed)?|disaster|bad luck|misfortune)\b|[%％]/iu;
// Pass 13.2: Apple-style system stack first (SF Pro / PingFang are never bundled), Inter as the hosted fallback.
const firstFace = /^-apple-system, (?:BlinkMacSystemFont|"system-ui"), "SF Pro Text", "SF Pro Display", "PingFang SC", "Daora Inter"/;
const entries = ['/ask?view=entry', '/divination', '/chart', '/tongling', '/ritual'];
const routes = ['/', '/transition?frame=line', '/welcome?instant=1', '/birth?instant=1', '/world', '/space', ...entries, '/masters'];
const views = [[390, 844], [1024, 768], [1440, 900]];

function intersects(a, b) {
  return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
}

async function boxes(page, selector) {
  return page.locator(selector).evaluateAll((nodes) => nodes.flatMap((node) => {
    const { x, y, width, height, right, bottom } = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    if (width <= 1 || height <= 1 || style.visibility !== 'visible' || style.clipPath === 'inset(50%)') return [];
    return [{
      label: node.innerText?.trim().split('\n')[0] || node.className,
      left: x, top: y, right, bottom, writingMode: style.writingMode, family: style.fontFamily,
    }];
  }));
}

function checkLayout(parts, width, label, height = Infinity) {
  for (const [index, part] of parts.entries()) {
    assert.ok(part.left >= -1 && part.right <= width + 1, `${label}: ${part.label} clips horizontally`);
    assert.ok(part.top >= -1 && part.bottom <= height + 1, `${label}: ${part.label} clips vertically`);
    for (const other of parts.slice(0, index)) {
      assert.ok(!intersects(part, other), `${label}: ${part.label} intersects ${other.label}`);
    }
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
await mkdir(output, { recursive: true });

async function open(page, baseUrl, route, lang = 'en', role) {
  const url = new URL(baseUrl);
  url.searchParams.set('lang', lang);
  if (role) url.searchParams.set('role', role);
  url.hash = route;
  await page.goto(url.href);
  await page.locator('main:visible').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function checkType(page, label) {
  const samples = await boxes(page, typography);
  const ui = await boxes(page, '#platform > .top button, #shifu nav a, #shifu main button');
  for (const part of [...samples, ...ui]) {
    assert.equal(part.writingMode, 'horizontal-tb', `${label}: ${part.label}`);
    assert.match(part.family, firstFace, `${label}: ${part.label} uses ${part.family}`);
  }
  const copy = await page.locator('body').innerText();
  assert.doesNotMatch(copy, forbidden, `${label}: banned copy`);
}

try {
  for (const [width, height] of views) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    await context.addInitScript(() => localStorage.setItem('daora-tour-seen', 'yes'));
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
    for (const route of routes) {
      await open(page, base, route);
      const label = `${route} at ${width}`;
      await checkType(page, label);
      if (entries.includes(route)) {
        if (width > 800) {
          const navLinks = await boxes(page, '.top > nav > a');
          assert.equal(navLinks.length, 5, label); // locked: 空间·问·命盘·师傅·我的
          assert.ok(navLinks.every(({ top }) => Math.abs(top - navLinks[0].top) < 1), `${label}: navigation wraps`);
        }
        const parts = await boxes(page, entryParts);
        assert.equal(parts.length, 5, label);
        checkLayout([...parts, ...await boxes(page, chrome)], width, label, height);
        const declared = await page.evaluate(() => [...document.fonts].map((font) => font.family));
        assert.ok(declared.includes('Daora Inter') && !declared.some((f) => /Cormorant|WenKai|Noto Serif/.test(f)), label);
      }
      if (route === '/space') {
        // Wide screens open the centred 今日运势 stage over the sky; the scrolls wait behind it, so close it to measure them.
        if (await page.locator('#space-sheet').isVisible()) { await page.locator('.space-sheet-close').click(); await page.waitForTimeout(500); }
        const features = await boxes(page, '.tiba');
        assert.equal(features.length, 5, label);
        checkLayout(features, width, label, height);
        const controls = await boxes(page, '.top, .space-chips button, .space-wayfinding > *, .bottom-nav');
        for (const feature of features) {
          assert.ok(controls.every((control) => !intersects(feature, control)), `${label}: ${feature.label} overlaps controls`);
        }
        await page.locator('.tiba').first().click();
        const [sheet] = await boxes(page, '#space-sheet');
        const reachable = await page.locator('.tiba').evaluateAll((els) => { /* wide screens: the 今日运势 stage is a modal over a dim; what it overlaps must be covered, not reachable */ const behindStage = (el) => {   if (!matchMedia('(min-width: 701px)').matches) return false;   const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);   return !!top && !el.contains(top) && (top.matches('.space-stage') || !!top.closest('#space-sheet')); }; return els.filter((el) => !behindStage(el)).map((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, x: r.x, y: r.y, width: r.width, height: r.height, label: el.textContent.trim() }; }); });
        assert.ok(sheet && features.filter((f) => reachable.some((r) => r.label === f.label)).every((feature) => !intersects(feature, sheet)), `${label}: sheet overlaps feature labels`);
        await page.locator('.space-sheet-close').click();
        await page.evaluate(() => { location.hash = '/space?tour=1'; });
        await page.locator('dialog[data-tour][open] article').waitFor();
        const [tour] = await boxes(page, 'dialog[data-tour][open] article');
        assert.ok(tour && features.every((feature) => !intersects(feature, tour)), `${label}: tour overlaps feature labels`);
        await open(page, base, route);
      }
      if (route === '/divination' || width === 1024 && (entries.includes(route) || route === '/space') ||
          width === 390 && ['/space', '/ask?view=entry'].includes(route)) {
        await page.screenshot({ path: join(output, `${route.slice(1)}-${width}-after.png`) });
      }
    }
    for (const route of ['/ask?view=tool', '/divination?result=1', '/tongling?after=1', '/ritual?done=1']) {
      await open(page, base, route);
      await checkType(page, `${route} at ${width}`);
    }
    await open(page, base, '/ask?view=tool');
    await page.locator('#question-form [name="question"]').fill('How might I prepare for a change at work?');
    await page.locator('#question-form button[type="submit"]').click();
    await page.waitForURL('**#/ask/cast');
    await checkType(page, `Cast step at ${width}`);
    for (const value of [7, 7, 9, 8, 8, 8]) await page.locator(`[data-line="${value}"]`).click();
    await page.locator('[data-action="finish-cast"]').click();
    await page.waitForURL('**#/ask/hexagram');
    await checkType(page, `Hexagram at ${width}`);
    await open(page, base, '/ask/reading');
    await checkType(page, `Reading at ${width}`);
    await open(page, base, '/welcome?instant=1');
    await page.locator('[data-preset="lin"]').click();
    await page.locator('#birth-form button[type="submit"]').click();
    await page.waitForURL('**#/birth');
    await open(page, base, '/chart');
    await page.locator('.chart-colophon').first().waitFor();
    await checkType(page, `Sample chart at ${width}`);
    for (const role of ['client', 'shifu']) {
      await open(page, shifu, 'hub', 'en', role);
      await checkType(page, `Shifu hub (${role}) at ${width}`);
      const rail = await boxes(page, '.title-rail');
      assert.equal(rail.length, 1);
      checkLayout([...rail, ...await boxes(page, 'main h1')], width, `Shifu hub (${role})`);
    }
    if (width === 1440) {
      for (const [route, selector] of [['/divination', '.entry-script h1'], ['/space', '.tiba .v']]) {
        await open(page, base, route, 'zh-Hans');
        const parts = await boxes(page, selector);
        assert.ok(parts.length && parts.every((part) => part.writingMode === 'vertical-rl'), route);
      }
      await open(page, base, '/divination', 'ar-XA');
      assert.ok((await boxes(page, entryParts)).every((part) => part.writingMode === 'horizontal-tb'));
    }
    await context.close();
  }
  console.log('English typography, copy and layout passed at all three widths; Chinese and pseudo-locale controls passed.');
} finally {
  await browser.close();
}
