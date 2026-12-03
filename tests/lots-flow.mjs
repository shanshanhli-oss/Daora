import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
const output = process.env.LOTS_OUTPUT || 'docs/preview-screenshots/journey-v1/lots';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const banned = /凶|灾|祸|破财|识图提问|[%％]|\b(?:energy|bad omen|accuracy|prediction)\b/i;

try {
  for (const lang of ['zh-Hans', 'en']) {
    for (const width of [390, 1024]) {
      const isZh = lang === 'zh-Hans';
      const mobile = width === 390;
      const context = await browser.newContext({
        viewport: { width, height: mobile ? 844 : 768 },
        hasTouch: mobile,
        reducedMotion: mobile ? 'no-preference' : 'reduce',
      });
      await context.addInitScript((mock) => {
        if (mock === 'missing') {
          Object.defineProperty(window, 'DeviceMotionEvent', { value: undefined, configurable: true });
          return;
        }
        if (mock === 'denied') {
          Object.defineProperty(DeviceMotionEvent, 'requestPermission', {
            value: async () => {
              window.motionPermissionTried = true;
              return 'denied';
            },
            configurable: true,
          });
        }
      }, isZh ? 'denied' : mobile ? 'missing' : 'sensor');
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const url = new URL(base);
      url.searchParams.set('lang', lang);
      url.hash = '/divination';
      await page.goto(url.href);
      await page.locator('[data-action="open-tool"]').click();
      await page.locator('.method-card').last().waitFor();
      assert.equal(await page.locator('.method-card').count(), 3);
      assert.equal(await page.locator('#number-form').isVisible(), false);
      if (isZh && !mobile) await page.screenshot({ path: `${output}/chooser-1024-zh.png` });
      await page.locator('.method-card a').click();
      const question = isZh ? '怎样安排今天的学习？' : 'How could I organise today’s study?';
      if (mobile) await page.locator('[name="lot-question"]').fill(question);
      await page.locator('[data-action="lot-start"]').click();
      if (isZh) assert.equal(await page.evaluate(() => window.motionPermissionTried), true);
      if (!isZh && mobile) assert.equal(await page.evaluate(() => typeof DeviceMotionEvent), 'undefined');
      const tube = page.locator('.lot-tube');
      if (isZh && mobile) {
        await tube.hover();
        await page.mouse.down();
        await page.locator('.lot-tube.is-shaking').waitFor();
        await page.screenshot({ path: `${output}/shake-390-zh.png`, timeout: 5000 });
        await page.mouse.up();
      } else if (mobile) await tube.tap();
      else if (isZh) await tube.click();
      else {
        await page.evaluate(() => window.dispatchEvent(new DeviceMotionEvent('devicemotion', {
          acceleration: { x: 17, y: 0, z: 0 },
        })));
      }
      const reading = page.locator('.lot-reading');
      await reading.waitFor();
      assert.match(await reading.locator('.lot-number').innerText(), isZh ? /第\d+签/ : /Lot \d+/);
      assert.equal(await reading.locator('blockquote li').count(), 4);
      assert.match(await reading.locator('blockquote').innerText(), /[\u3400-\u9fff]/);
      await reading.locator('.lot-grade').waitFor();
      assert.match(await reading.innerText(), isZh ? /逐句白话[\s\S]+整体解/ : /Line by line[\s\S]+Overall reading/);
      assert.match(await reading.innerText(), isZh ? /示例 · 模板解读/ : /Example · template reading/);
      assert.equal(await reading.locator('a[href^="#/masters"]').count(), 1);
      assert.doesNotMatch(await reading.innerText(), banned);
      if (mobile) assert.match(await reading.locator('.lot-question').innerText(), new RegExp(question.slice(0, 10)));
      else assert.equal(await reading.locator('.lot-question').count(), 0);
      const label = await reading.locator('.lot-number').innerText();
      if (mobile) {
        const short = isZh ? 'zh' : 'en';
        await page.screenshot({ path: `${output}/lot-390-${short}.png` });
        await page.screenshot({ path: `${output}/reading-390-${short}.png`, fullPage: true });
      }
      await page.reload();
      assert.equal(await reading.locator('.lot-number').innerText(), label);
      await reading.locator('a[href="#/divination"]').click();
      await page.locator('[data-action="open-tool"]').click();
      await page.locator('.method-card a').click();
      await page.locator('.lot-tube').click();
      assert.match(await page.locator('.lot-status').innerText(), isZh ? /今日已有一签/ : /You already have today’s lot/);
      await page.locator('[data-action="lot-open"]').click();
      assert.equal(await reading.locator('.lot-number').innerText(), label);

      await page.goto(new URL('#/divination?view=tool', url).href);
      await page.locator('[data-action="meihua-numbers"]').click();
      await page.locator('#plum-question input').fill(question);
      await page.locator('#number-form input[name="first"]').fill('2');
      await page.locator('#number-form input[name="second"]').fill('6');
      await page.locator('#number-form button').click();
      const plum = page.locator('.result-card');
      await plum.locator('[data-reading-section="body-use"]').waitFor();
      assert.equal(await plum.locator('.reading-figure').count(), 2);
      for (const section of ['original', 'moving', 'nuclear', 'question', 'practice']) {
        await plum.locator(`[data-reading-section="${section}"]`).waitFor();
      }
      assert.doesNotMatch(await plum.innerText(), banned);
      assert.equal(await plum.locator('a[href^="#/masters"]').count(), 1);

      await page.goto(new URL('#/divination?view=tool', url).href);
      await page.locator('#grove-coins button').click();
      for (const value of [7, 7, 9, 8, 8, 8]) await page.locator(`[data-line="${value}"]`).click();
      await page.locator('[data-action="finish-cast"]').click();
      await page.locator('.ai-card [data-reading-section="practice"]').waitFor();
      assert.doesNotMatch(await page.locator('.ai-card').innerText(), banned);
      assert.match(await page.locator('.reading-question').innerText(), isZh ? /今日一事/ : /One matter today/);
      assert.deepEqual(errors, []);
      await context.close();
    }
  }
  console.log('Bilingual lot ritual, daily limit and full cast readings passed at 390px and 1024px');
} finally {
  await browser.close();
}
