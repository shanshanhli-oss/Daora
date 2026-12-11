// Viewport-sized phone stills (390×844 @2x) for the v5 image-only 台面 band: first view at dawn and night, the press glow, the result.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const out = process.env.P14E_OUTPUT || 'test-results/p14e';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await context.newPage();
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });
const settle = () => page.waitForFunction(() => [...document.querySelectorAll('.tm-band img')].every((i) => i.complete));
const sheetTo = (sel, off = 30) => page.evaluate(([s, o]) => { const sh = document.querySelector('#space-sheet'); const el = document.querySelector(s); sh.scrollTop = el.getBoundingClientRect().top - sh.getBoundingClientRect().top + sh.scrollTop - o; }, [sel, off]);
await page.goto(`${base}?lang=zh-Hans#/space`);
await page.evaluate(() => { localStorage.removeItem('daora-daily-draw'); localStorage.removeItem('daora-hulu-daily'); localStorage.setItem('daora-tour-seen', 'yes'); });
let n = 0;
for (const scene of ['dawn', 'night']) {
  n += 1;
  await page.goto(`${base}?lang=zh-Hans&s=${n}#/space?today=1&scene=${scene}`); await page.reload();
  await page.waitForSelector('#p14-today .tm-band'); await settle(); await page.waitForTimeout(900);
  await shot(`0${n}-first-view-${scene}`);
}
// Press: the soft gold glow on the 签筒, held long enough to show the tiny name tip.
const spot = page.locator('#p14-today .tm-spot[data-spot=qiantong]');
await spot.dispatchEvent('pointerdown'); await page.waitForTimeout(600);
await shot('03-press-qiantong');
await spot.dispatchEvent('pointercancel'); await page.waitForTimeout(1000);
await page.locator('#p14-today .tm-spot[data-spot=qiantong]').click();
await page.waitForSelector('#p14-today [data-tool-panel=qian]'); await page.waitForTimeout(400);
await page.locator('#p14-today [data-p14="hold"]').focus(); await page.keyboard.press('Enter');
await page.waitForSelector('#p14-today [data-result]'); await page.waitForTimeout(900);
await sheetTo('#p14-today', 8); await page.waitForTimeout(300);
await shot('04-result');
await sheetTo('[data-result]', 8); await page.waitForTimeout(300);
await shot('05-result-reading');
await browser.close();
console.log('p14e stills written to', out);
