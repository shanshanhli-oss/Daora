import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const phase = process.argv[2];
if (!['before', 'after'].includes(phase)) throw new Error('Specify before or after.');
const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html';
const output = 'docs/preview-screenshots/journey-v1/type-zh';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

try {
  for (const width of [390, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));
    const go = (route) => page.goto(base + '?lang=zh-Hans#' + route);
    const snap = async (name, locator = page) => {
      await page.evaluate(() => document.fonts.ready);
      const format = locator === page ? { type: 'jpeg', quality: 88 } : { type: 'png' };
      const extension = format.type === 'jpeg' ? 'jpg' : 'png';
      await locator.screenshot({ path: `${output}/${phase}-${name}-${width}.${extension}`, animations: 'disabled', ...format });
    };
    if (phase === 'after') {
      await go('/');
      await snap('landing');
    }
    await go('/welcome?state=filled');
    await page.locator('#birth-form').waitFor();
    await snap('welcome');
    if (phase === 'after' && width !== 1440) await snap('gender', page.locator('.birth-gender'));
    await go('/space?day=normal');
    await snap('space');
    await go('/divination');
    await snap('divination');
    await go('/welcome?state=filled');
    await page.locator('[data-preset=lin]').click();
    await page.locator('#birth-form button[type=submit]').click();
    await page.waitForURL('**#/world');
    await go('/chart');
    await page.locator('.chart-page').waitFor();
    await snap('chart');
    if (phase === 'after') {
      await go('/tongling');
      await snap('tongling');
      if (width === 1024) {
        for (const preset of ['lin', 'chen']) {
          await go('/welcome?state=filled');
          await page.locator(`[data-preset="${preset}"]`).click();
          await page.locator('#birth-form button[type=submit]').click();
          await page.waitForURL((url) => ['#/world', '#/chart'].includes(url.hash));
          await go('/chart');
          await page.locator('[data-tab=cycles]').click();
          await snap(`dayun-${preset}`, page.locator('.cycle-scroll'));
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
