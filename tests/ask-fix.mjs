import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
const output = process.env.ASK_SCREENSHOTS ?? 'docs/preview-screenshots/journey-v1/ask-fix';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const tools = ['/chart', '/divination', '/tongling', '/ritual', '/masters', '/world', '/me'];

async function geometry(page, shifu = false) {
  const failures = await page.evaluate((shifu) => {
    const boxes = (
      shifu
        ? ['#shifu > .top', '.journey-wayfinding > a', '.hub-realm > summary', 'main h1']
        : ['#platform > .top', '.wayfinding > a', '.realm-trigger', '.flow-steps', 'main h1']
    ).flatMap((selector) => {
      const node = document.querySelector(selector);
      if (!node && selector === '.flow-steps' && !location.hash.startsWith('#/ask')) return [];
      if (!node || !node.getClientRects().length) return [{ selector }];
      return [{ selector, ...node.getBoundingClientRect().toJSON() }];
    });
    const issues = [];
    for (const [index, a] of boxes.entries()) {
      if (!a.width || !a.height || a.left < -1 || a.right > innerWidth + 1) issues.push(a.selector);
      for (const b of boxes.slice(index + 1)) {
        if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
          issues.push(`${a.selector} overlaps ${b.selector}`);
      }
    }
    const pills = [...document.querySelectorAll('.flow-steps > li')];
    if (pills.some((pill) => pill.getBoundingClientRect().left < 0 || pill.getBoundingClientRect().right > innerWidth))
      issues.push('step pill clipped');
    if (document.documentElement.scrollWidth > innerWidth) issues.push('page overflows horizontally');
    return issues;
  }, shifu);
  assert.deepEqual(failures, [], `${page.viewportSize().width} ${page.url()}`);
}

try {
  await mkdir(output, { recursive: true });
  for (const [lang, short, question] of [
    ['zh-Hans', 'zh', '是否应该在明年换工作？'],
    ['en', 'en', 'Should I change jobs next year?'],
  ]) {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 900 },
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const url = new URL(base);
      url.searchParams.set('lang', lang);
      url.hash = '/ask?view=entry';
      await page.goto(url.href);
      const action = (name) => page.locator(`[data-action="${name}"]`);
      await geometry(page);
      await action('open-tool').click();
      await page.waitForURL((url) => url.hash.includes('view=tool'));
      await page.locator('[name="question"]').waitFor();
      await page.locator('[name="question"]').fill(question);
      await page.locator('#question-form button[type="submit"], #question-form button.primary').first().click();
      await page.locator('main[data-step="2"]').waitFor();
      await geometry(page);
      for (const value of [8, 6, 7, 8, 9, 8]) await page.locator(`[data-line="${value}"]`).click();
      await action('finish-cast').click();
      await page.locator('main[data-step="3"]').waitFor();
      await geometry(page);
      const capture = async (name, fullPage = false) => {
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `${output}/${name}.png`, fullPage, animations: 'disabled' });
      };
      if (width === 390) {
        await capture(`step3-390-${short}`);
        await capture(`step3-390-${short}-full`, true);
        if (short === 'zh') await capture('top-overlap-after');
      }
      await page
        .getByRole('link', { name: lang === 'en' ? 'Continue to the reading' : '看看对你这件事怎么说 →' })
        .click();
      await page.locator('.ai-card').waitFor();
      await geometry(page);
      const expected = ['figures', 'original', 'imagery', 'moving', 'rule', 'changed', 'question', 'practice'];
      assert.deepEqual(
        await page
          .locator('[data-reading-section]')
          .evaluateAll((nodes) => nodes.map((node) => node.dataset.readingSection)),
        expected,
      );
      assert.equal(await page.locator('.reading-question').innerText(), question);
      assert.deepEqual(
        await page.locator('.reading-figure p:not(.eyebrow)').allTextContents(),
        lang === 'en' ? ['39 · Obstruction', '46 · Pushing Upward'] : ['39 · 水山蹇', '46 · 地风升'],
      );
      assert.doesNotMatch(
        await page.locator('.ai-card').innerText(),
        /能量|准确率|\benergy\b|\baccuracy\b|\bdoom\b|\bdisaster\b|[%％]/i,
      );
      assert.deepEqual(
        await page
          .locator('[data-reading-section="moving"] li')
          .evaluateAll((nodes) => nodes.map((node) => node.value)),
        [2, 5],
      );
      assert.match(await page.locator('[data-reading-section="moving"]').innerText(), /大蹇朋来/);
      assert.match(
        await page.locator('[data-reading-section="rule"] li').first().innerText(),
        lang === 'en' ? /already given above/ : /主读已见于上文/,
      );
      const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      assert.deepEqual(
        scan.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]),
        [],
      );
      if (width === 390) {
        await capture(`step4-390-${short}`);
        await capture(`step4-390-${short}-full`, true);
      } else if (short === 'zh') await capture('step4-1440-zh');
      await page.reload();
      assert.equal(await page.locator('.reading-question').innerText(), question);
      await page.locator('main a[href="#/ask/masters"]').click();
      await page.locator('main[data-step="5"]').waitFor();
      await geometry(page);
      await page.locator('main a[href="#/ask/reading"]').click();
      await action('save-reading').click();
      await page.locator('.history-row').filter({ hasText: question }).waitFor();
      for (const route of tools) {
        url.hash = route;
        await page.goto(url.href);
        await page.locator(`#platform[data-route="${route}"] main h1`).waitFor();
        await geometry(page);
      }
      const shifu = new URL('shifu.html', url);
      shifu.hash = 'hub';
      for (const role of ['client', 'shifu']) {
        shifu.search = new URLSearchParams({ role, lang, room: 'demo' }).toString();
        await page.goto(shifu.href);
        await page.locator('#shifu main h1').waitFor();
        await geometry(page, true);
        await page.locator('.hub-realm > summary').click();
        await page.locator('.hub-realm nav').waitFor();
      }
      assert.deepEqual(errors, []);
      await context.close();
      console.log(`Ask flow, geometry and axe passed for ${lang} at ${width}px`);
    }
  }
} finally {
  await browser.close();
}
