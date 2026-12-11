import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html';
const output = process.env.SPACE_FLOW_OUTPUT || 'docs/preview-screenshots/journey-v1';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;
const distance = (a, b) => Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2);

try {
  for (const width of [390, 1440]) {
    const directory = join(output, `space-flow-${width}`);
    await mkdir(directory, { recursive: true });
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: width === 390,
      isMobile: width === 390,
      timezoneId: 'Europe/London',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.setDefaultTimeout(9000);
    await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
    const snap = (name) => page.screenshot({ path: join(directory, name + '.png') });
    const action = (name) => page.locator(`[data-action="${name}"]`);
    const go = async (path) => {
      await page.evaluate((value) => { location.hash = value; }, path);
      await page.waitForFunction((value) => document.querySelector('#platform').dataset.route === value, path.split('?')[0]);
    };
    const assertSheet = async (name) => {
      const visible = page.locator('#space-sheet > [data-sheet]:visible');
      assert.equal(await visible.count(), 1);
      assert.equal(await visible.getAttribute('data-sheet'), name);
      const rect = await page.locator('#space-sheet').boundingBox();
      const controls = await page.locator('.tiba:visible, .space-chips button:visible, .bottom-nav:visible').all();
      for (const control of controls) {
        assert.ok(!overlaps(rect, await control.boundingBox()) || await control.evaluate((el) => { /* wide screens: the 今日运势 stage is a modal over a dim; what it overlaps must be covered, not reachable */ const behindStage = (el) => {   if (!matchMedia('(min-width: 701px)').matches) return false;   const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);   return !!top && !el.contains(top) && (top.matches('.space-stage') || !!top.closest('#space-sheet')); }; return behindStage(el); }), `${width}: ${name} intersects ${await control.textContent()}`);
      }
    };

    await page.goto(base + '?lang=zh-Hans#/');
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await snap('01-welcome');
    await page.locator('#opening a.cta').click();
    await page.locator('.tx-root').waitFor();
    await snap('02-transition');
    await page.locator('.tx-skip').click();
    const form = page.locator('#birth-form');
    await form.waitFor();
    // Pass 14: a real form starts empty; the sample is an explicit choice.
    assert.equal(await form.locator('[name=date]').inputValue(), '');
    await page.locator('[data-preset="lin"]').click();
    await form.waitFor();
    assert.equal(await form.locator('[name=date]').inputValue(), '1990-06-15');
    assert.equal(await form.locator('[name=time]').inputValue(), '10:30');
    await page.locator('#city-search').fill('北京');
    await page.locator('#city-search-list [role=option]').first().click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: join(directory, '04-message-form.png'), fullPage: true });
    await form.locator('button[type=submit]').click();
    await page.locator('.birth-page').waitFor();
    await page.waitForFunction(() => document.querySelector('.birth-statement')?.textContent.length > 3);
    await snap('03-message-typing');
    await page.locator('[data-action="birth-skip"]').click();
    await page.screenshot({ path: join(directory, '05-arrival-birth.png'), fullPage: true });
    await page.locator('a.birth-chart').click();
    await page.locator('.day-note[data-day=good]').waitFor();
    await assertSheet('rhythm');
    assert.match(await page.locator('.space-element').textContent(), /金.*示例数据/s); // (steps away behind the wide-screen stage)
    await page.locator('.willow-bloom').evaluate((svg) =>
      Promise.all(svg.getAnimations({ subtree: true }).map((animation) => animation.ready.then(() => {
        animation.pause();
        animation.currentTime = 1560;
      }))));
    const bloom = page.locator('.willow-bloom');
    const pixels = await bloom.screenshot();
    const without = await bloom.evaluate(async (svg) => {
      svg.style.opacity = '0';
      await new Promise(requestAnimationFrame);
    }).then(() => bloom.screenshot());
    await bloom.evaluate((svg) => { svg.style.opacity = ''; });
    const brightPixels = await page.evaluate(async ([before, after]) => {
      const decode = async (encoded) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + encoded;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      };
      const [a, b] = await Promise.all([decode(before), decode(after)]);
      let count = 0;
      for (let index = 0; index < a.length; index += 4) {
        if (a[index] > b[index] + 20 && a[index + 1] > b[index + 1] + 13 && a[index] > a[index + 2] + 15) count++;
      }
      return count;
    }, [pixels.toString('base64'), without.toString('base64')]);
    assert.ok(brightPixels > 25, `Only ${brightPixels} firework pixels at ${width}`);
    await snap('06-space-good-day');
    await bloom.evaluate((svg) => svg.getAnimations({ subtree: true }).forEach((animation) => animation.finish()));

    await page.locator('dialog[data-tour="1"][open]').waitFor();
    const hulu = page.locator('dialog .space-guide summary');
    const tourCard = page.locator('dialog article');
    for (const [index, id] of ['chart', 'ask', 'fengshui', 'tongling', 'ritual'].entries()) {
      const target = await page.locator(`[data-feature="${id}"]`).boundingBox();
      await page.waitForTimeout(840);
      assert.ok(distance(target, await hulu.boundingBox()) < 230, `${width}: Hulu did not reach ${id}`);
      assert.ok(!overlaps(target, await tourCard.boundingBox()));
      await snap(`08-tour-${index + 1}`);
      await action('tour-next').click();
    }
    await snap('08-tour-6-nav');
    await action('tour-next').click();
    await snap('08-tour-7-wayfinding');
    await page.getByRole('button', { name: '开始吧' }).click();
    await page.waitForFunction(() => localStorage.getItem('daora-tour-seen') === 'yes');

    await go('/world');
    await page.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
    await go('/space');
    await page.locator('.day-note[data-day=low]').waitFor();
    await assertSheet('rhythm');
    assert.equal(await page.locator('.space-guide').getAttribute('data-pose'), 'burst');
    await page.waitForTimeout(840);
    await snap('07-space-low-day');
    await action('close-rhythm').click();
    await go('/world');
    await go('/space');
    assert.equal(await page.locator('[data-sheet]:visible, dialog[open]').count(), 0);

    await go('/world');
    await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));
    await go('/space');
    assert.equal(await page.locator('main').getAttribute('data-day'), 'normal');
    // Pass 14d: the one 今日运势 (台面 first) opens on the first visit of every day; close it to see the quiet line.
    await assertSheet('rhythm');
    await action('close-rhythm').click();
    await page.waitForTimeout(900); // let the 葫芦 settle back to its rest
    assert.ok(await page.locator('.space-quiet-line').isVisible());
    assert.equal(await bloom.count(), 0);
    await snap('13-normal-day');
    const sign = page.locator('[data-feature=ritual]');
    const resting = await page.locator('.space-guide summary').boundingBox();
    if (width === 390) await sign.tap();
    else {
      // Wide screens: hovering 今日仪式 only explains it; the modal stage opens on a click.
      await sign.hover(); await page.waitForTimeout(300);
      assert.ok(await page.locator('#space-sheet').isHidden(), `${width}: hover does not pop the stage`);
      await sign.click();
    }
    // Pass 14d: 今日仪式 in the art opens the one 今日运势 (台面 first).
    await assertSheet('rhythm');
    await page.waitForTimeout(840);
    const target = await sign.boundingBox();
    // The resting 葫芦 no longer wanders toward hovered signs; it only travels during the tour.
    assert.ok(distance(resting, await page.locator('.space-guide summary').boundingBox()) < 2, `${width}: Hulu left its rest`);
    assert.ok(target);
    await snap('09-sheet-intro');
    await action('space-close').click();
    await page.locator('#space-sheet').waitFor({ state: 'hidden' });
    await action('draw').click();
    await assertSheet('rhythm'); // 今日一抽 opens the same unified 今日运势
    await snap('10-today-draw');
    await page.evaluate(() => {
      document.querySelector('[data-action=rhythm]').click();
      document.querySelector('[data-action=element-room]').click();
    });
    await assertSheet('phase');
    await snap('11-wuxing');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-sheet]:visible').count(), 0);
    if (width === 390) {
      await page.locator('.mobile-more summary').tap();
      await snap('12-mobile-more-tab');
    } else {
      await snap('12-desktop-navigation');
      for (const viewport of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
        await page.setViewportSize(viewport);
        await action('draw').click();
        await assertSheet('rhythm');
        await page.keyboard.press('Escape');
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await go('/space?day=good');
    await page.locator('.willow-bloom').waitFor();
    assert.equal(await page.locator('.willow-bloom path:visible').count(), 0);
    assert.ok(await page.locator('.willow-glow').isVisible());
    await snap('14-good-day-reduced');
    const copy = await page.locator('main').innerText();
    assert.doesNotMatch(copy, /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾/u);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`Space flow passed at ${width}px (${brightPixels} rendered gold pixels)`);
  }
} finally {
  await browser.close();
}
