// Pass 14f: every main route at phones, iPad (portrait + landscape), iPad Pro and desktop sizes.
// No horizontal overflow, nothing hidden behind the nav, 今日运势 band whole with its five hit areas inside the image and the viewport, axe scan.
import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const SIZES = [[360, 780], [390, 844], [430, 932], [744, 1133], [820, 1180], [1180, 820], [1024, 1366], [1366, 1024], [1280, 800], [1440, 900], [1920, 1080]];
const ROUTES = ['/space', '/ask', '/ask/meihua', '/chart', '/masters', '/me', '/cards', '/profiles', '/birth'];
const only = process.env.RESPONSIVE_ROUTES?.split(',');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks += 1; };

for (const [w, h] of SIZES) {
  const touch = w <= 430 || [744, 820, 1024].includes(w) || (w === 1180 && h === 820) || (w === 1366 && h === 1024);
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: w <= 430 });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}?lang=zh-Hans#/space`);
  await page.evaluate(() => { localStorage.setItem('daora-tour-seen', 'yes'); localStorage.removeItem('daora-daily-draw'); });
  for (const route of ROUTES.filter((r) => !only || only.includes(r))) {
    const tag = `${w}×${h} ${route}`;
    await page.goto(`${base}?lang=zh-Hans&r=${w}#${route}${route === '/space' ? '?today=1&scene=dawn' : ''}`); await page.reload();
    await page.waitForSelector('#main, .space-stage'); await page.waitForTimeout(700);
    if (route === '/space') await page.waitForFunction(() => document.querySelector('.tm-band img')?.complete);
    const g = await page.evaluate(() => {
      const bar = document.querySelector('.bottom-nav'); const barShown = bar && getComputedStyle(bar).display !== 'none';
      const barTop = barShown ? bar.getBoundingClientRect().top : innerHeight;
      const wide = [...document.querySelectorAll('body *')].filter((e) => { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || e.closest('[hidden],canvas,svg')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !e.closest('#space-sheet, .tiba, .space-stage'); }).map((e) => e.tagName + '.' + e.className).slice(0, 3);
      return { ovf: document.documentElement.scrollWidth - innerWidth, barShown, barTop, wide };
    });
    ok(g.ovf <= 0, `${tag}: no horizontal overflow (${g.ovf}px; ${g.wide})`);
    if (w >= 701) ok(await page.locator('.top > nav > a').evaluateAll((els) => els.map((e) => e.getAttribute('href')).join(' ')) === '#/space #/ask #/chart #/masters #/me', `${tag}: top nav is exactly 空间·问·命盘·师傅·我的`);
    if (route !== '/space') {
      // Scrolled to the end, the last piece of content must sit above the bar.
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(150);
      const last = await page.evaluate(() => { const bar = document.querySelector('.bottom-nav'); const barTop = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight; const els = [...document.querySelectorAll('main *, #platform > section *')].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.bottom-nav,nav,header'); }); const bottom = Math.max(0, ...els.map((e) => e.getBoundingClientRect().bottom)); return { bottom, barTop }; });
      ok(last.bottom <= last.barTop + 1, `${tag}: bar covers no content (${Math.round(last.bottom)} vs ${Math.round(last.barTop)})`);
      await page.evaluate(() => scrollTo(0, 0));
    }
    if (route === '/space') {
      const geo = await page.evaluate(() => {
        const band = document.querySelector('.tm-band'); const r = band.getBoundingClientRect(); const img = band.querySelector('img'); const ir = img.getBoundingClientRect();
        const bar = document.querySelector('.bottom-nav'); const barTop = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
        const sc = Math.max(ir.width / img.naturalWidth, ir.height / img.naturalHeight); const dw = img.naturalWidth * sc; const dh = img.naturalHeight * sc;
        const ox = ir.left + (ir.width - dw) / 2; const oy = ir.top + (ir.height - dh) / 2;
        return { band: [r.left, r.right, r.top, r.bottom], barTop, vw: innerWidth, vh: innerHeight, nat: [img.naturalWidth, img.naturalHeight], dw, dh, ox, oy, time: band.dataset.time,
          spots: [...document.querySelectorAll('.tm-spot')].map((e) => { const q = e.getBoundingClientRect(); return { id: e.dataset.spot, r: [q.left, q.right, q.top, q.bottom] }; }),
          text: band.innerText.trim(), under: !!band.nextElementSibling?.innerText?.trim() && band.nextElementSibling.matches('.tm-hint,.tm-chips') };
      });
      const boxes = await (await fetch(`${new URL(base).origin}/src/p14/assets/taimian-v5-${geo.time}-band-hitboxes.json`)).json();
      ok(geo.band[2] >= 0 && geo.band[3] <= Math.min(geo.vh, geo.barTop) + 0.5 && geo.band[0] >= 0 && geo.band[1] <= geo.vw, `${tag}: band fully visible in the first screen (${geo.band.map(Math.round)})`);
      ok(geo.text === '' && !geo.under, `${tag}: no text on or under the image`);
      if (w >= 744) ok((geo.band[3] - geo.band[2]) / geo.vh >= (w <= 820 && h > w ? 0.4 : 0.48), `${tag}: band is big (${Math.round((geo.band[3] - geo.band[2]) / geo.vh * 100)}% of the height)`);
      ok(geo.spots.length === 5, `${tag}: five hit areas`);
      if (w >= 744) {
        const stage = await page.evaluate(() => {
          const hidden = [...document.querySelectorAll('.space-draw, .space-rhythm, .space-element, .space-title')].every((e) => getComputedStyle(e).visibility === 'hidden' || getComputedStyle(e).display === 'none');
          const covered = [...document.querySelectorAll('.tiba')].every((el) => { const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 1, r.top + r.height / 2)); return !t || !el.contains(t); });
          return { hidden, covered, dim: getComputedStyle(document.querySelector('.space-stage'), '::after').content !== 'none' };
        });
        ok(stage.dim && stage.covered, `${tag}: stage is modal over a dim (scrolls behind it can't be reached)`);
        ok(stage.hidden, `${tag}: bottom-left widgets and 留白 label step away while the stage is open`);
      }
      for (const s of geo.spots) {
        ok(s.r[0] >= geo.band[0] - 0.5 && s.r[1] <= geo.band[1] + 0.5 && s.r[2] >= geo.band[2] - 0.5 && s.r[3] <= geo.band[3] + 0.5, `${tag}: ${s.id} area inside the image`);
        ok(s.r[0] >= 0 && s.r[1] <= geo.vw && s.r[2] >= 0 && s.r[3] <= geo.vh, `${tag}: ${s.id} area inside the viewport`);
        ok(s.r[1] - s.r[0] >= 43.5 && s.r[3] - s.r[2] >= 43.5, `${tag}: ${s.id} area ≥44px (${Math.round(s.r[1] - s.r[0])}×${Math.round(s.r[3] - s.r[2])})`);
        // Lines up with the drawn item: the item's centre sits inside the area and the item is whole inside the band.
        const b = boxes.find((x) => x.id === s.id);
        const ix0 = geo.ox + b.x / 100 * geo.dw; const ix1 = geo.ox + (b.x + b.w) / 100 * geo.dw; const iy0 = geo.oy + b.y / 100 * geo.dh; const iy1 = geo.oy + (b.y + b.h) / 100 * geo.dh;
        ok(ix0 >= s.r[0] - 0.75 && ix1 <= s.r[1] + 0.75 && iy0 >= s.r[2] - 0.75 && iy1 <= s.r[3] + 0.75, `${tag}: ${s.id} area covers its item`);
        ok(ix0 >= geo.band[0] + 8 && ix1 <= geo.band[1] - 8 && iy0 >= geo.band[2] && iy1 <= geo.band[3], `${tag}: ${s.id} item whole with side margin`);
      }
    }
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(scan.violations.filter(({ impact }) => ['critical', 'serious'].includes(impact)).map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target).slice(0, 3) })), [], tag);
    checks += 1;
  }
  if (w >= 744 && (!only || only.includes('/space'))) {
    await page.goto(`${base}?lang=zh-Hans&d=${w}#/space?today=1&scene=dawn`); await page.reload(); await page.waitForSelector('.tm-band img'); await page.waitForTimeout(600);
    await page.mouse.click(8, h - 8);
    await page.waitForTimeout(400);
    ok(await page.locator('#space-sheet').isHidden(), `${w}×${h}: a click on the dim closes the stage`);
  }
  // Orientation change / live resize: the band stays whole with no jump.
  if (!only || only.includes('/space')) {
    await page.goto(`${base}?lang=zh-Hans&o=${w}#/space?today=1&scene=night`); await page.reload(); await page.waitForSelector('.tm-band img'); await page.waitForTimeout(600);
    await page.setViewportSize({ width: h, height: w }); await page.waitForTimeout(500);
    const rot = await page.evaluate(() => { const r = document.querySelector('.tm-band').getBoundingClientRect(); const bar = document.querySelector('.bottom-nav'); const barTop = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight; return { r: [r.left, r.right, r.top, r.bottom], vw: innerWidth, vh: innerHeight, barTop, ovf: document.documentElement.scrollWidth - innerWidth }; });
    ok(rot.ovf <= 0 && rot.r[0] >= 0 && rot.r[1] <= rot.vw, `${w}×${h} rotated: no overflow, band inside the width`);
    ok(rot.r[2] >= 0 && rot.r[3] <= Math.min(rot.vh, rot.barTop) + 0.5 || rot.vh < 500, `${w}×${h} rotated: band on the first screen`);
  }
  ok(errors.length === 0, `${w}×${h}: no page errors (${errors[0] || ''})`);
  await context.close();
}
await browser.close();
console.log(`Responsive checks passed: ${checks} across ${SIZES.length} sizes and ${(only || ROUTES).length} routes, including axe.`);
