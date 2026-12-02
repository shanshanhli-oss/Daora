import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = process.env.SHIFU_URL || 'http://127.0.0.1:4173/Daora/shifu.html';
const shotDir = process.env.SHIFU_SCREENSHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const cases = [
  ['hub-client', 'hub'],
  ['hub-shifu', 'hub', 'role=shifu'],
  ['precall-1-testing', 'precall', 'demo=testing'],
  ['precall-2-ready-billing', 'precall', 'demo=billing'],
  ['precall-3-failed', 'precall', 'demo=failed'],
  ['room-client', 'room', 'demo=billing&marks=1'],
  ['room-shifu', 'room', 'role=shifu&demo=billing&marks=1'],
  ['media-switcher', 'media', 'demo=billing'],
  ['translation-toggle', 'translation-preview', 'demo=billing'],
  ['annotation-sync', 'annotation', 'role=shifu&demo=billing&marks=1'],
  ['translation-mine', 'translation', 'demo=billing&both=0'],
  ['translation-both', 'translation', 'role=shifu&demo=billing&both=1'],
  ['feedback-1-form', 'feedback'],
  ['feedback-2-statuses', 'feedback-status', 'status=under-review'],
  ['report-1-form-shifu', 'report', 'role=shifu&demo=billing&marks=1'],
  ['report-2-statuses', 'report-status', 'role=shifu&status=restricted'],
  ['report-3-user-notice', 'notice', 'status=reminder'],
  ['consent-settings', 'consent'],
];
const forbidden =
  /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|accurate|guarantee|保证|一定会|厄运|灾|违规|处罚|torii|鸟居|sakura|樱|kimono|和服|shinto|神社|katana|zen garden|枯山水|[\u3040-\u30ff]/iu;
const approvedWidths = {
  'media-switcher': [1440],
  'translation-toggle': [1440],
  'annotation-sync': [1440],
  'translation-mine': [390],
  'translation-both': [390],
  'feedback-2-statuses': [1440],
  'report-2-statuses': [1440],
  'report-3-user-notice': [390],
};
const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const action = (page, name) => page.locator(`[data-action="${name}"]`);
const stages = (page, stage) => page.locator(`[data-billing="${stage}"]`);
let routes = 0;
let scans = 0;
let functional = 0;
if (shotDir) await mkdir(shotDir, { recursive: true });

try {
  for (const lang of ['zh-Hans', 'en'])
    for (const width of [1440, 390])
      for (const reducedMotion of ['reduce', 'no-preference']) {
        const context = await browser.newContext({
          viewport: { width, height: width === 390 ? 844 : 900 },
          reducedMotion,
        });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });
        for (const [name, route, query = ''] of cases) {
          await page.goto(`${base}?lang=${lang}&${query}#${route}`);
          await page.locator('main:visible').last().waitFor();
          await page.evaluate(() =>
            Promise.all(
              document
                .getAnimations()
                .filter(
                  (animation) =>
                    Number.isFinite(animation.effect.getComputedTiming().endTime) &&
                    animation.effect.getComputedTiming().endTime <= 600,
                )
                .map((animation) => animation.finished),
            ),
          );
          assert.equal(await page.locator('html').getAttribute('lang'), lang);
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            `${name} ${lang} ${width} overflow`,
          );
          assert.doesNotMatch(await page.locator('body').innerText(), forbidden, name);
          if (name === 'consent-settings' || name === 'hub-client' || name === 'precall-1-testing') {
            assert.equal(await page.locator('[data-field=consent]').isChecked(), false);
          }
          if (route === 'room' && width === 390) {
            const layout = await page.locator('.room-pillars').evaluate((table) => {
              const [gutter, ...pillars] = table.rows[0].cells;
              const glyphs = [...table.querySelectorAll('.pillar-glyph > span:first-child')];
              const tags = table.querySelectorAll('.mark-tag');
              const intersects = (a, b) =>
                a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
              return {
                gutter: gutter.offsetWidth,
                widths: pillars.map((cell) => cell.offsetWidth),
                size: getComputedStyle(glyphs[0]).fontSize,
                overlap: [...tags].some((tag) =>
                  glyphs.some((glyph) => intersects(tag.getBoundingClientRect(), glyph.getBoundingClientRect())),
                ),
              };
            });
            assert.equal(layout.gutter, 46);
            assert.equal(layout.size, '30px');
            assert.ok(Math.max(...layout.widths) - Math.min(...layout.widths) <= 1);
            assert.equal(layout.overlap, false, `${name} ${lang} annotation overlaps a pillar character`);
          }
          if (query.includes('role=shifu')) assert.equal(await page.locator('[data-field=consent]').count(), 0);
          if (route === 'room' || route === 'hub') {
            const slots = page.locator('button', { hasText: /即将推出|Coming later/ });
            assert.ok(await slots.count());
            for (const slot of await slots.all()) assert.ok(await slot.isDisabled());
          }
          assert.deepEqual(errors, [], name);
          routes++;
          const violations = (await new AxeBuilder({ page }).withTags(axeTags).analyze()).violations.filter(
            ({ impact }) => impact === 'serious' || impact === 'critical',
          );
          assert.deepEqual(
            violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]),
            [],
            `${name} ${lang} ${width}`,
          );
          scans++;
          if (shotDir && lang === 'zh-Hans' && reducedMotion === 'reduce' && (approvedWidths[name] ?? [1440, 390]).includes(width)) {
            const frameOnly = ['room', 'translation', 'notice'].includes(route) ||
              (width === 1440 && ['precall', 'feedback', 'report'].includes(route));
            await page.screenshot({ path: `${shotDir}/${name}-${width}.png`, fullPage: !frameOnly });
          }
        }
        await context.close();
      }
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', { value: undefined });
  });
  const client = await context.newPage();
  const shifu = await context.newPage();
  const open = (page, query) => page.goto(`${base}?lang=en&room=qa&${query}#precall`);
  await open(client, 'role=client');
  const sync = (page, status) => page.locator(`[data-sync="${status}"]:visible`);
  await client.locator('[data-billing="testing"]').waitFor();
  assert.equal(await sync(client, 'synced').count(), 0);
  await open(shifu, 'role=shifu');
  assert.ok(await action(client, 'ready').isDisabled());
  await client.locator('.demo summary').click();
  await action(client, 'skip').click();
  await action(client, 'ready').click();
  assert.equal(await stages(client, 'billing').count(), 0);
  await action(shifu, 'ready').click();
  await stages(client, 'billing').waitFor();
  await stages(shifu, 'billing').waitFor();
  functional++;
  await action(client, 'room').click();
  await action(shifu, 'room').click();
  await sync(client, 'synced').waitFor();
  await sync(shifu, 'synced').waitFor();
  await action(shifu, 'tool-1').click();
  await client.getByText('Shared chart · Zi Wei', { exact: true }).waitFor();
  await action(shifu, 'tool-0').click();
  await client.getByText('Shared chart · BaZi', { exact: true }).waitFor();
  functional++;
  const lone = await context.newPage();
  await lone.goto(base + '?lang=en&room=solo#room');
  await sync(lone, 'waiting').getByText('Waiting', { exact: true }).waitFor();
  await lone.setViewportSize({ width: 390, height: 844 });
  const demoSummary = lone.locator('.live .demo summary');
  await demoSummary.click();
  await action(lone, 'both').click();
  await stages(lone, 'billing').waitFor();
  await lone.close();
  functional++;
  await action(shifu, 'ink-1').click();
  const box = await shifu.locator('.ink').boundingBox();
  await shifu.mouse.move(box.x + 100, box.y + 80);
  await shifu.mouse.down();
  await shifu.mouse.move(box.x + 180, box.y + 130);
  await shifu.mouse.up();
  await client.locator('.ink ellipse').waitFor();
  if (shotDir) {
    await client.screenshot({ path: `${shotDir}/annotation-live-1440.png`, fullPage: true });
    await client.setViewportSize({ width: 390, height: 844 });
    await client.screenshot({ path: `${shotDir}/annotation-live-390.png`, fullPage: true });
    await client.setViewportSize({ width: 1440, height: 900 });
  }
  functional++;
  const sampleCount = await client.locator('.bubble').count();
  await shifu.locator('.live .demo summary').click();
  await action(shifu, 'sample-chat').click();
  await client.waitForFunction((count) => document.querySelectorAll('.bubble').length === count, sampleCount + 1);
  assert.match(await client.locator('.chat-message').last().innerText(), /Translated[\s\S]*circled 午火/);
  functional++;
  await action(shifu, 'media-1').click();
  await client.getByRole('status').filter({ hasText: 'switched to Audio' }).waitFor();
  await action(client, 'enable').click();
  await client.getByRole('status').filter({ hasText: 'Showing your photo' }).waitFor();
  assert.ok(await client.locator('.self.mode-2').isVisible());
  functional += 2;
  await client.locator('.download summary').click();
  const [download] = await Promise.all([client.waitForEvent('download'), action(client, 'txt').click()]);
  assert.equal(download.suggestedFilename(), 'daora-sample-chat.txt');
  functional++;
  await action(shifu, 'report').click();
  await shifu.getByRole('checkbox', { name: 'Disrespect' }).check();
  assert.match(await shifu.locator('#report-form').innerText(), /\[Masked\]/);
  await shifu.getByRole('button', { name: 'Submit report' }).click();
  await shifu.waitForURL('**#report-status');
  await client.waitForURL('**#feedback');
  functional++;
  await client.getByRole('checkbox', { name: 'Ask the platform' }).check();
  await client.getByRole('button', { name: 'Submit feedback' }).click();
  await client.waitForURL('**#feedback-status');
  await client.locator('.demo summary').click();
  await action(client, 'refund:review').click();
  await action(client, 'refund:refunded').click();
  assert.equal(
    await client.getByRole('heading', { name: 'Refunded' }).locator('..').getByText('Current status').count(),
    1,
  );
  functional++;
  await client.goto(base + '?lang=en#consent');
  const consent = client.getByRole('switch');
  await consent.check();
  await client.locator('.top').getByRole('link', { name: 'Back' }).click();
  assert.ok(await consent.isChecked());
  await consent.uncheck();
  await client.getByRole('link', { name: 'Privacy settings' }).click();
  assert.equal(await consent.isChecked(), false);
  functional++;
  for (const [route, off] of [
    ['consent', '当前：关闭（默认）'],
    ['hub', '当前：关闭'],
    ['precall', '当前：关闭（默认）'],
  ]) {
    await client.goto(base + '?lang=zh-Hans&room=consent-qa#' + route);
    const status = client.getByTestId('consent-status');
    const toggle = client.locator('[data-field=consent]');
    assert.equal(await status.textContent(), off);
    await toggle.check();
    assert.equal(await status.textContent(), '当前：开启 · On');
    await toggle.uncheck();
    assert.equal(await status.textContent(), off);
    functional++;
  }
  const platform = base.replace('shifu.html', 'platform.html');
  await client.goto(platform + '?lang=en#/space');
  assert.equal(await client.locator('nav a[href*="shifu"]').count(), 0);
  await client.getByRole('link', { name: 'Master Connect' }).click();
  await client.waitForURL('**/shifu.html*#hub');
  functional++;
  await client.goto(platform + '?lang=zh-Hans#/me');
  await client.getByRole('link', { name: '找师傅', exact: true }).click();
  await client.getByRole('link', { name: '师傅连线中枢', exact: true }).click();
  await client.waitForURL('**/shifu.html*#hub');
  functional++;
  await context.close();
  console.log(`Shifu UI passed ${routes} route checks, ${scans} axe scans, and ${functional} interaction checks.`);
} finally {
  await browser.close();
}
