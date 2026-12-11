// Bytes fetched on a fresh visit before 我的空间: the opening (#/) and a direct #/space visit.
import { chromium } from 'playwright';
const base = process.env.SIZE_URL || 'http://127.0.0.1:5296/platform.html';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const out = {};
for (const [label, hash, ua] of [['opening', '#/', 'iphone'], ['space', '#/space', 'iphone'], ['space-android', '#/space', 'android']]) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: ua === 'iphone' ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : undefined });
  const page = await context.newPage();
  let total = 0; const files = [];
  page.on('response', async (r) => { try { const b = await r.body(); total += b.length; files.push([b.length, r.url().split('/').pop().slice(0, 60)]); } catch {} });
  await page.goto(base + '?lang=zh-Hans' + hash, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  files.sort((a, b) => b[0] - a[0]);
  out[label] = { total, top: files.slice(0, 12) };
  await context.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 1));
