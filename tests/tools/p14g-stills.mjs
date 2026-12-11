// Pass 14f/g stills: 我的空间 + 今日运势 at phone 390, iPad portrait 820, iPad landscape 1180, desktop 1440; 一事一问, 命盘, 师傅, 我的, 问事卡 and a 梅花 result at iPad and desktop.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const out = process.env.P14F_OUTPUT || 'test-results/p14g'; await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const sets = [['phone-390', 390, 844, 2, true], ['ipad-portrait-820', 820, 1180, 1, true], ['ipad-landscape-1180', 1180, 820, 1, true], ['desktop-1440', 1440, 900, 1, false]];
for (const [name, w, h, dpr, touch] of sets) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: w < 500 });
  const page = await context.newPage();
  await page.goto(`${base}?lang=zh-Hans#/space`); await page.evaluate(() => { localStorage.setItem('daora-tour-seen', 'yes'); localStorage.removeItem('daora-daily-draw'); });
  for (const [label, route, wait] of [['space-today', '/space?today=1&scene=dawn', '.tm-band img'], ['space-today-night', '/space?today=1&scene=night', '.tm-band img'], ['ask', '/ask', '#main'], ['chart', '/chart', '#main'], ['masters', '/masters', '#main'], ['me', '/me', '#main'], ['cards', '/cards', '#main'], ['meihua', '/ask/meihua', '#main']]) {
    if (label === 'space-today-night' && w !== 1440) continue;
    if (!label.startsWith('space') && w === 390) continue;
    if (['masters', 'me', 'cards', 'meihua'].includes(label) && w === 1180) continue;
    await page.goto(`${base}?lang=zh-Hans&s=${name}${label}#${route}`); await page.reload(); await page.waitForSelector(wait); await page.waitForTimeout(1100);
    await page.screenshot({ path: `${out}/${name}-${label}.png` });
  }
  await context.close();
}
await browser.close(); console.log('p14g stills written to', out);
