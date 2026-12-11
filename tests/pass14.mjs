// Pass 14: 今日运势 card → 台面 (dawn/night, v4), five tools with a daily lock, 问事卡, 问葫芦, one-screen 一事一问, 5-tab nav.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const output = process.env.PASS14_OUTPUT || 'test-results/p14/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|厄运|灾|破财|祸|凶|煞|注定/u;
let checks = 0;
const ok = (v, m) => { assert.ok(v, m); checks += 1; };

for (const [width, height, tag] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: tag === 'phone' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name, full = true) => page.screenshot({ path: `${output}/${name}-${tag}.png`, fullPage: full });
  const go = async (hash) => { await page.goto(`${base}?lang=zh-Hans#${hash}`); await page.waitForSelector('#main'); await page.waitForTimeout(250); };
  const text = () => page.locator('#main').innerText();
  const clear = () => page.evaluate(() => { localStorage.removeItem('daora-daily-draw'); localStorage.removeItem('daora-hulu-daily'); });

  await go('/space');
  await clear();
  await go('/space');
  ok(await page.locator('.p14-today-card').count() === 1, 'today card on space');
  const nav = await page.locator('.bottom-nav > a').evaluateAll((els) => els.map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.nav-symbol,.nav-shifu-hint').forEach((x) => x.remove()); return c.textContent.trim(); }));
  assert.deepEqual(nav, ['空间', '问', '命盘', '师傅', '我的'], 'five tab nav'); checks += 1;
  ok(await page.locator('a[href="#/fengshui"]').count() > 0, '风水 entry in space');
  await shot('01-space-today');
  await go('/today'); ok(!BANNED.test(await text()), 'gentle today'); await shot('02-today');
  for (const scene of ['dawn', 'night']) {
    await go(`/today/table?scene=${scene}`);
    ok(await page.locator(`.p14-table[data-time=${scene}][data-art=v4]`).count() === 1, scene);
    await page.waitForFunction(() => document.querySelector('.tm-scene img')?.complete);
    const boxes = await page.locator('.tm-spot').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right, r.width, r.height]));
    ok(boxes.length === 5, 'five tools');
    if (tag === 'phone') boxes.forEach(([, , w, h]) => ok(w >= 43.5 && h >= 43.5, 'tap ≥44px'));
    for (let i = 0; i < 4; i += 1) ok(boxes[i][1] <= boxes[i + 1][0] + 0.5, 'no overlap');
    await shot(`03-table-${scene}`, false);
    if (tag === 'phone') {
      const geo = await page.evaluate(() => {
        const bar = document.querySelector('.bottom-nav').getBoundingClientRect().top;
        const frame = (document.querySelector('.tm-frame') || document.querySelector('.tm-scene')).getBoundingClientRect();
        const labels = [...document.querySelectorAll('.tm-spot span')].map((s) => s.getBoundingClientRect());
        const spots = [...document.querySelectorAll('.tm-spot')].map((s) => s.getBoundingClientRect());
        const guide = document.querySelector('#platform > .journey-guide');
        return { bar, frame: [frame.left, frame.right, frame.bottom], labels: labels.map((r) => [r.left, r.right, r.bottom]), spots: spots.map((r) => [r.top, r.bottom]),
          guide: guide ? getComputedStyle(guide).display : 'none' };
      });
      ok(geo.guide === 'none', 'no floating 葫芦 on the 台面');
      geo.labels.forEach(([l, r, b]) => { ok(b <= geo.bar - 8, 'label above the bar'); ok(l >= geo.frame[0] - 0.5 && r <= geo.frame[1] + 0.5, 'label inside the art'); ok(b <= geo.frame[2], 'label inside the frame'); });
      geo.spots.forEach(([t, b]) => { ok(b <= geo.bar - 8, 'item above the bar'); ok(t >= 844 * 0.33, 'item in the lower two thirds'); });
    }
  }
  const tools = [['qian', 'hold'], ['liuyao', 'fill'], ['shicao', 'cast'], ['jiaobei', 'hold'], ['meihua', 'today']];
  for (const [tool, how] of tools) {
    await clear();
    if (tool === 'meihua') { await go('/today'); await page.locator('[data-p14="meihua-today"]').click(); }
    else {
      await go(`/today/table?tool=${tool}`);
      if (how === 'hold') { const b = page.locator('[data-p14="hold"]'); await b.focus(); await page.keyboard.press('Enter'); }
      else await page.locator(`[data-p14="${how}"]`).click();
    }
    await page.waitForSelector(`.p14-result[data-tool=${tool}]`, { timeout: 6000 });
    ok(!BANNED.test(await text()), `gentle ${tool}`);
    ok((await text()).includes('已存为问事卡'), 'saved card');
    await shot(`04-result-${tool}`);
  }
  // Daily lock: table shows done state, no redraw.
  await go('/today/table');
  ok(await page.locator('[data-done]').count() === 1, 'done state');
  ok(await page.locator('.tm-spot[disabled]').count() === 5, 'locked tools');
  await shot('05-table-done', false);
  await go('/today/result');
  await page.locator('[data-p14="hulu"]').click();
  await page.waitForSelector('[data-hulu-text]');
  await shot('06-hulu');
  await go('/today/result');
  ok(await page.locator('[data-hulu-text]').count() === 1, 'hulu kept');
  await go('/cards'); ok((await text()).includes('今日一抽'), 'cards list'); await shot('07-cards');
  await go('/ask');
  ok(await page.locator('#ask14-form').count() === 1, 'one-screen ask');
  await page.fill('#ask14-q', '明年春天要不要换到上海的工作？');
  await page.locator('[data-p14="topic"][data-value="工作"]').click();
  ok(await page.locator('.p14-method.is-rec input[value=qimen], .p14-method.is-rec input[value=ziwei]').count() >= 1, 'recommend by question');
  ok(await page.locator('.p14-methods label').last().locator('input[value=shifu]').count() === 1, 'shifu last');
  {
    const rows = await page.evaluate(() => {
      const form = document.querySelector('#ask14-form').getBoundingClientRect().width;
      const rows = [...document.querySelectorAll('.p14-method')].map((r) => ({ w: r.getBoundingClientRect().width, radio: r.querySelector('input').getBoundingClientRect().width }));
      const empty = [...document.querySelectorAll('.p14-method em, .p14-chip')].filter((e) => getComputedStyle(e).display !== 'none' && !e.textContent.trim()).length;
      return { form, rows, empty };
    });
    rows.rows.forEach((r) => { ok(r.w >= rows.form * 0.8, 'method row full width'); ok(r.radio <= 24, 'small radio'); });
    ok(rows.empty === 0, 'no empty pills');
  }
  if (tag === 'phone') {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(150);
    const clear = await page.evaluate(() => { const bar = document.querySelector('.bottom-nav').getBoundingClientRect().top; const last = [...document.querySelectorAll('#main button, #main a')].pop().getBoundingClientRect().bottom; return last <= bar; });
    ok(clear, 'last control clears the bar');
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await shot('08-ask');
  await page.locator('input[value=meihua]').check();
  await page.locator('#ask14-form button[type=submit]').click();
  await page.waitForSelector('.p14-meihua');
  await page.locator('[data-p14="meihua-time"]').click();
  await page.waitForSelector('.p14-meihua[data-cast]');
  ok(/体用|用生体|体克用|体生用|用克体/.test(await text()), 'plain 体用');
  await shot('09-meihua');
  await go('/me'); ok(await page.locator('[data-reminder] input[type=time]').inputValue() === '08:00', 'reminder default 08:00'); await shot('10-me-reminder');
  ok(errors.length === 0, `no page errors: ${errors.join('; ')}`);
  await context.close();
}
await browser.close();
console.log(`pass14 ok · ${checks} checks`);
