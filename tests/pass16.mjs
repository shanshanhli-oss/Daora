// Pass 16: 基础 | 专业 on #/chart — 八字 问真-level matrix with linked 时运 columns, 紫微 专业版 (三合 · 四化 · 飞星), responsive.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const output = process.env.PASS16_OUTPUT || 'test-results/p16';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const PLAIN_BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞|注定|分数|得分|化忌|落陷|失势/u;
const CLASSICAL_BANNED = /能量|[%％]|准确|精准|灵验|凶|注定|分数/u;
let checks = 0;
const ok = (v, m) => { assert.ok(v, m); checks += 1; };
const plain = (page) => page.locator('#main').evaluate((m) => { const c = m.cloneNode(true); c.querySelectorAll('[data-classical]').forEach((x) => x.remove()); c.style.cssText = 'position:absolute;left:-9999px'; document.body.append(c); const t = c.innerText; c.remove(); return t; });
const classical = (page) => page.locator('#main [data-classical]').allTextContents().then((a) => a.join(' '));
const headlines = (page) => page.locator('h1, h2, h3').allInnerTexts().then((a) => a.join(' '));

async function open(width, height, touch) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(400); await page.waitForSelector('#main'); };
  await page.goto(`${base}?lang=zh-Hans#/welcome`); await page.waitForSelector('#main');
  await page.evaluate(() => { localStorage.setItem('daora-tour-seen', 'yes'); localStorage.removeItem('daora-chart-density'); localStorage.removeItem('daora-ziwei-mode'); });
  await page.reload(); await page.waitForSelector('[data-preset="lin"]');
  await page.locator('[data-preset="lin"]').first().click();
  await page.locator('#birth-form button[type="submit"]').click();
  await page.waitForTimeout(800);
  return { context, page, go, errors };
}
const ready = (page) => page.waitForSelector('#ziwei-host[data-ready] .cg-cell', { timeout: 15000 });
const noHScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

{ // phone 390
  const { context, page, go, errors } = await open(390, 844, true);
  await go('/chart');
  ok(await page.locator('.cg-bar .p16-row .cg-seg').count() === 1 && await page.locator('.cg-bar .p16-row .p16-density').count() === 1, '基础|专业 on the same row as 八字|紫微');
  const row = await page.locator('.cg-bar .p16-row').evaluate((r) => { const a = r.querySelector('.cg-seg').getBoundingClientRect(); const b = r.querySelector('.p16-density').getBoundingClientRect(); return Math.abs(a.top - b.top) < 12 && b.left > a.right; });
  ok(row, 'toggle right of the segment, same line');
  ok(await page.locator('.bottom-nav > a').count() === 5, 'nav still five tabs');
  ok((await page.locator('.p16-density [aria-selected=true]').innerText()).includes('基础'), 'Basic by default');
  ok(await page.locator('.p16-matrix').count() === 0, 'no Pro matrix in Basic');
  ok(!PLAIN_BANNED.test(await plain(page)), `Basic plain copy clean: ${(await plain(page)).match(PLAIN_BANNED)}`);
  await page.locator('.p16-density a', { hasText: '专业' }).click(); await page.waitForTimeout(500);
  ok(page.url().includes('view=pro'), 'view=pro in URL');
  ok(await page.evaluate(() => localStorage.getItem('daora-chart-density')) === 'pro', 'density persisted locally');
  ok(await page.locator('.p16-matrix').count() === 1, 'Pro matrix');
  const rows = await page.locator('.p16-matrix tbody tr').evaluateAll((r) => r.map((x) => x.dataset.row).join());
  ok(rows === 'god,stem,branch,hidden,stage,self,kong,nayin,shensha', `matrix rows (${rows})`);
  ok(await page.locator('.p16-colhead.is-dyn').count() === 2, 'current 大运 + 流年 columns by default');
  ok(await page.locator('.p16-colhead:visible').count() === 5, '390: 4 natal + 1 active 时运 visible');
  ok(await page.locator('.p16-scroll').evaluate((s) => s.scrollWidth <= s.clientWidth + 1), '390: no horizontal scroll by default');
  { const lw = await page.locator('.p16-label').first().evaluate((l) => [getComputedStyle(l).position, l.getBoundingClientRect().width]); ok(lw[0] === 'sticky' && Math.abs(lw[1] - 40) <= 1, `40px sticky label column (${lw})`); }
  ok(await noHScroll(page), 'page has no horizontal scroll');
  ok(await page.locator('.p16-palaces .p16-palace').count() === 4, '命宫 身宫 胎元 胎息 strip');
  ok(await page.locator('.p16-reldiagram path').count() >= 1 && await page.locator('.p16-rel-list li').count() >= 1, 'relations diagram + list');
  ok(!/凶/.test(await headlines(page)), '凶 never in a headline');
  ok(!PLAIN_BANNED.test(await plain(page)), `Pro plain copy clean: ${(await plain(page)).match(PLAIN_BANNED)}`);
  ok(!CLASSICAL_BANNED.test(await classical(page)), 'classical layer neutral');
  await page.locator('.p16-details summary').click(); await page.waitForTimeout(200);
  const info = await page.locator('.p16-details').innerText();
  ok(['时间与历法', '节气与起运', '命理要素', '五行', '胎息', '身宫', '下次交运'].every((w) => info.includes(w)), '详情 drawer groups');
  ok(!/[%％]/.test(info) && info.includes('●'), '五行 as counted dots');
  await page.locator('.p16-details summary').click();
  await page.screenshot({ path: `${output}/phone-390-bazi-pro.png`, fullPage: true });
  // dynamic columns: pick another 流年 then a 流月
  const before = await page.locator('.p16-colhead.is-dyn').count();
  await page.locator('.p16-strip[aria-label="流年"] .p16-pill').nth(1).click(); await page.waitForTimeout(500);
  ok(page.url().includes('ly='), 'ly in URL');
  await page.locator('.p16-strip[aria-label="流月"] .p16-pill').nth(3).click(); await page.waitForTimeout(500);
  ok(page.url().includes('lm=4'), 'lm in URL');
  ok(await page.locator('.p16-colhead.is-dyn').count() === before + 1, '流月 appends a column');
  ok(await page.locator('.p16-colhead:visible').count() === 5, 'still 5 visible on phone');
  ok(await page.locator('.p16-more').count() === 1, '并列 control with count');
  await page.locator('.p16-more').click(); await page.waitForTimeout(200);
  ok(await page.locator('.p16-colhead:visible').count() <= 7 && await page.locator('.p16-scroll').evaluate((s) => s.scrollWidth > s.clientWidth), 'show-all scrolls horizontally');
  ok(await page.locator('.p16-fade').evaluate((f) => getComputedStyle(f).display !== 'none'), 'fade cue');
  ok((await page.locator('.p16-relations').innerText()).includes('此运与本命'), 'relations refresh for 时运');
  // inspector sheet
  await page.locator('.p16-cell[data-row="shensha"][data-col="day"]').click(); await page.waitForTimeout(400);
  ok(await page.locator('.p16-page [data-inspector].is-open').count() === 1, 'cell opens bottom sheet');
  const solid = await page.locator('.p16-page [data-inspector].is-open').evaluate((el) => { let o = 1; for (let n = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); const bg = getComputedStyle(el).backgroundColor; return { o, bg }; });
  ok(solid.o === 1 && /rgb\(255, 252, 246\)/.test(solid.bg), `sheet 100% solid (${solid.o}, ${solid.bg})`);
  const navZ = await page.evaluate(() => { const ins = document.querySelector('.p16-page [data-inspector].is-open').getBoundingClientRect(); const x = ins.left + 30; const y = ins.bottom - 10; const el = document.elementFromPoint(x, y); return Boolean(el && el.closest('[data-inspector]')); });
  ok(navZ, 'sheet sits above the bottom nav');
  await page.screenshot({ path: `${output}/phone-390-bazi-pro-sheet.png` });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok(await page.locator('[data-inspector].is-open').count() === 0, 'Escape closes');
  // 紫微 专业版
  await go('/chart?sys=ziwei&view=pro'); await ready(page);
  ok(await page.locator('.cg-ziwei.is-pro').count() === 1, '紫微 Pro board');
  ok(await page.locator('.zp-modes a').count() === 3 && (await page.locator('.zp-modes [aria-current=true]').innerText()).includes('三合'), '三合 · 四化 · 飞星, default 三合');
  ok(await page.locator('.zp-gods a').count() === 4 && (await page.locator('.zp-gods [aria-current=true]').innerText()).includes('长生'), '十二神 selector defaults to 长生');
  ok(await page.locator('.zp-bright').count() >= 10, 'brightness shown');
  ok(await page.locator('.zp-badge', { hasText: '因' }).count() === 1, '来因宫 badge');
  ok((await page.locator('.zp-centre-pro').innerText()).includes('命主') && (await page.locator('.zp-centre-pro').innerText()).includes('子年斗君'), 'rich 中宫');
  ok(await page.locator('.p16-strip[aria-label="大限"] .p16-pill').count() === 12, '大限 strip');
  ok(await page.locator('.zp-lines.is-sanhe').evaluate((s) => getComputedStyle(s).display === 'none'), 'phone: no 三合 lines by default');
  ok(!PLAIN_BANNED.test(await plain(page)), `紫微 Pro plain clean: ${(await plain(page)).match(PLAIN_BANNED)}`);
  ok(!CLASSICAL_BANNED.test(await classical(page)), '紫微 classical neutral');
  ok(await page.locator('.cg-board').evaluate((b) => b.getBoundingClientRect().right <= innerWidth + 1), 'board fits 390');
  await page.screenshot({ path: `${output}/phone-390-ziwei-pro.png`, fullPage: true });
  await page.locator('.zp-cell').nth(3).click(); await page.waitForTimeout(400);
  ok(await page.locator('#ziwei-host [data-inspector].is-open').count() === 1, '紫微 sheet opens');
  const zsolid = await page.locator('#ziwei-host [data-inspector].is-open').evaluate((el) => { let o = 1; for (let n = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o === 1 && getComputedStyle(el).backgroundColor === 'rgb(255, 252, 246)'; });
  ok(zsolid, '紫微 sheet solid');
  await page.keyboard.press('Escape');
  ok(errors.length === 0, `no page errors: ${errors.join(' | ')}`);
  await context.close();
}

for (const [w, h, name] of [[1180, 820, 'ipad-landscape-1180'], [1440, 900, 'desktop-1440']]) {
  const { context, page, go, errors } = await open(w, h, false);
  await go('/chart?view=pro');
  ok(await page.locator('.p16-page [data-inspector]').evaluate((e) => getComputedStyle(e).position === 'sticky'), `${name}: sticky side inspector`);
  ok((await page.locator('.p16-page [data-inspector]').innerText()).includes('基本信息'), `${name}: inspector defaults to 基本信息`);
  ok(await page.locator('.p16-colhead:visible').count() === 6, `${name}: all active columns visible`);
  if (name === 'desktop-1440') {
    await page.locator('.p16-strip[aria-label="流月"] .p16-pill').nth(10).click(); await page.waitForTimeout(500);
    ok(await page.locator('.p16-colhead:visible').count() === 7, 'desktop: 流月 column added');
    await page.locator('.p16-cell[data-row="stem"][data-col="lm"]').click(); await page.waitForTimeout(300);
    ok((await page.locator('.p16-page [data-inspector]').innerText()).includes('流月'), 'inspector shows the tapped column');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${output}/desktop-1440-bazi-pro.png`, fullPage: true });
  }
  await go('/chart?sys=ziwei&view=pro&ly=2026&lm=11'); await ready(page);
  ok(await page.locator('.zp-lines.is-sanhe').evaluate((s) => getComputedStyle(s).display !== 'none' && s.querySelectorAll('line').length === 3), `${name}: 三合 lines drawn`);
  ok(await page.locator('.cg-flag', { hasText: '月' }).count() === 1, `${name}: 流月 layer flag (shared cursor)`);
  ok(await page.locator('.zp-bazi').evaluate((b) => getComputedStyle(b).display !== 'none' && b.innerText.includes('八字起运')), `${name}: 八字参照条 separates ages`);
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: `${output}/${name}-ziwei-pro.png`, fullPage: true });
  if (name === 'desktop-1440') {
    await page.locator('.zp-modes a', { hasText: '飞星' }).click(); await ready(page); await page.waitForTimeout(300);
    ok(page.url().includes('zm=feixing'), '飞星 mode in URL');
    await page.locator('.zp-cell').nth(8).click(); await page.waitForTimeout(300);
    const lines = await page.locator('.zp-lines line').count();
    ok(lines >= 1 && lines <= 4, `飞星 draws only the selected palace (${lines})`);
    ok(await page.locator('.zp-flylist li').count() === 4, '飞化 text equivalent');
    ok(!PLAIN_BANNED.test(await plain(page)), '飞星 plain clean');
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${output}/desktop-1440-ziwei-feixing.png`, fullPage: true });
    await page.locator('.zp-modes a', { hasText: '四化' }).click(); await page.waitForTimeout(700); await ready(page);
    ok(await page.locator('.cg-ziwei.mode-sihua').count() === 1, '四化 mode');
  }
  ok(errors.length === 0, `${name}: no page errors ${errors.join(' | ')}`);
  await context.close();
}
await browser.close();
console.log(`pass16: ${checks} checks passed`);
