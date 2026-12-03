import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
const output = process.env.REALM_CTA_OUTPUT || 'docs/preview-screenshots/journey-v1/realm-cta';
await mkdir(output, { recursive: true });

const views = [
  [390, 844],
  [810, 900],
  [1024, 768],
  [1440, 900],
];
const realms = [
  {
    path: '/divination',
    opened: (page) => page.getByRole('button', { name: /抽签|Draw a lot/ }),
  },
  {
    path: '/ask',
    opened: (page) => page.locator('[name="question"]'),
  },
  {
    path: '/chart',
    opened: (page) => page.locator('#main'),
  },
  {
    path: '/tongling',
    opened: (page) => page.getByRole('button', { name: /结束静心|Finish quiet practice/ }),
  },
  {
    path: '/ritual',
    opened: (page) => page.locator('[data-timer], #timer').first(),
  },
];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });

function hit(page, selector) {
  return page.locator(selector).evaluate((node) => {
    const r = node.getBoundingClientRect();
    const x = r.x + r.width / 2;
    const y = r.y + r.height / 2;
    const top = document.elementFromPoint(x, y);
    const action = top?.closest('button, a, summary, [data-action]');
    return {
      x, y,
      left: r.left, top: r.top, right: r.right, bottom: r.bottom,
      offscreen: r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1 || r.left < -1,
      hitTag: top?.tagName || null,
      hitClass: (top?.className || '').toString(),
      hitAction: action?.dataset?.action || action?.getAttribute?.('href') || null,
      isSelf: node.contains(top) || top === node,
    };
  });
}

async function openPage(context, lang, path) {
  const page = await context.newPage();
  const url = new URL(base);
  url.searchParams.set('lang', lang);
  url.hash = path;
  await page.goto(url.href);
  await page.locator('#platform').waitFor();
  await page.waitForTimeout(250);
  return page;
}

try {
  for (const lang of ['zh-Hans', 'en']) {
    const short = lang === 'en' ? 'en' : 'zh';
    for (const [width, height] of views) {
      const mobile = width === 390;
      const context = await browser.newContext({
        viewport: { width, height },
        hasTouch: mobile,
        reducedMotion: 'reduce',
      });
      for (const realm of realms) {
        const page = await openPage(context, lang, realm.path);
        const cta = page.locator('[data-action="open-tool"]');
        await cta.waitFor();
        const before = await hit(page, '[data-action="open-tool"]');
        assert.equal(before.offscreen, false, `${lang} ${width} ${realm.path} CTA off-screen ${JSON.stringify(before)}`);
        assert.equal(before.isSelf, true, `${lang} ${width} ${realm.path} CTA covered by ${before.hitTag}.${before.hitClass} action=${before.hitAction}`);
        if (mobile) await cta.tap();
        else await cta.click();
        await page.waitForFunction((path) => location.hash.includes('view=tool') || location.hash.includes(path + '/'), realm.path);
        await realm.opened(page).waitFor();
        if (realm.path === '/divination' && width === 810 && short === 'zh') {
          await page.screenshot({ path: `${output}/chooser-zh-810.png`, animations: 'disabled' });
        }
        if (realm.path === '/divination' && mobile && short === 'zh') {
          await page.screenshot({ path: `${output}/chooser-zh-390.png`, animations: 'disabled' });
        }
        if (realm.path === '/divination') {
          const lot = page.getByRole('button', { name: /抽签|Draw a lot/ });
          const lotBox = await hit(page, 'button[data-action="draw"]');
          assert.equal(lotBox.offscreen, false, `${lang} ${width} 抽签 off-screen`);
          assert.equal(lotBox.isSelf, true, `${lang} ${width} 抽签 covered by ${lotBox.hitTag}`);
          if (mobile) await lot.tap();
          else await lot.click();
          await page.getByText(/今日签文|Today’s lot|Today's lot/).waitFor();
          const time = page.locator('[data-action="meihua-time"]');
          if (mobile) await time.tap();
          else await time.click();
          await page.locator('.divination-reading, .result-card, .result-figure').first().waitFor();
          if (mobile && short === 'zh') {
            await page.screenshot({ path: `${output}/result-zh-390.png`, animations: 'disabled', fullPage: true });
          }
          if (width === 810 && short === 'zh') {
            await page.screenshot({ path: `${output}/result-zh-810.png`, animations: 'disabled' });
          }
        }
        await page.close();
      }
      const masters = await openPage(context, lang, '/masters');
      const card = masters.locator('.master-cards button, .master-cards a, [data-action="booking"], [data-action="master-detail"]').first();
      await card.waitFor();
      if (mobile) await card.tap();
      else await card.click();
      await masters.waitForTimeout(200);
      await masters.close();
      await context.close();
    }
  }
  console.log('realm CTA click-through passed');
} finally {
  await browser.close();
}
