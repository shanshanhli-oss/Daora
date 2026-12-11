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
  ok(await page.locator('#p14-today .tm-band').count() === 1, 'inline 台面 band in 今日运势');
  ok(await page.locator('#p14-today .p14-today-card > .tm-band').evaluate((el) => el.previousElementSibling?.classList.contains('p14-today-head')), 'band is first in the card');
  {
    const nav = await page.locator('.bottom-nav > a').evaluateAll((els) => els.map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.nav-symbol,.nav-shifu-hint').forEach((x) => x.remove()); return c.textContent.trim(); }));
    if (tag === 'phone') { assert.deepEqual(nav, ['空间', '问', '命盘', '师傅', '我的'], 'five tab nav'); checks += 1; }
  }
  ok(await page.locator('a[href="#/fengshui"]').count() > 0, '风水 entry in space');
  const band = await page.locator('.tm-band').evaluate((el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; });
  if (tag === 'phone') {
    ok(band.h <= 844 * 0.36, `band ≤ 36% of the viewport (${Math.round(band.h)}px)`);
    ok(band.h >= 200, 'band is not tiny');
    ok(band.top <= 844 * 1.3, `band starts within 1.3 screens (${Math.round(band.top)}px)`);
  }
  await shot('01-space-today');
  for (const scene of ['dawn', 'night']) {
    await go(`/space?today=1&scene=${scene}`);
    ok(await page.locator(`.tm-band[data-time=${scene}][data-art=v4]`).count() === 1, scene);
    await page.waitForFunction(() => document.querySelector('.tm-band img')?.complete);
    const geo = await page.evaluate(() => {
      const bandR = document.querySelector('.tm-band').getBoundingClientRect();
      const spots = [...document.querySelectorAll('.tm-band .tm-spot')].map((e) => { const r = e.getBoundingClientRect(); const l = e.querySelector('span').getBoundingClientRect(); return { r: [r.left, r.right, r.top, r.bottom, r.width, r.height], l: [l.left, l.right, l.top, l.bottom] }; });
      const bar = document.querySelector('.bottom-nav')?.getBoundingClientRect().top ?? innerHeight;
      return { band: [bandR.left, bandR.right, bandR.top, bandR.bottom], spots, bar };
    });
    ok(geo.spots.length === 5, 'five tools');
    geo.spots.forEach(({ r, l }) => {
      if (tag === 'phone') ok(r[4] >= 43.5 && r[5] >= 43.5, 'tap ≥44px');
      ok(l[0] >= geo.band[0] - 0.5 && l[1] <= geo.band[1] + 0.5 && l[3] <= geo.band[3] + 0.5 && l[2] >= geo.band[2], 'label inside the band');
    });
    for (let i = 0; i < 4; i += 1) ok(geo.spots[i].r[1] <= geo.spots[i + 1].r[0] + 0.5, 'no overlap');
    if (tag === 'phone') ok(geo.band[3] <= geo.bar, 'deep link scrolls the band fully above the bar');
    ok(await page.evaluate(() => { const g = document.querySelector('#platform > .journey-guide'); if (!g || g.classList.contains('p14-guide-away')) return true; const a = g.getBoundingClientRect(); return [...document.querySelectorAll('.tm-band')].every((el) => { const r = el.getBoundingClientRect(); return !(a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top); }); }), 'floating 葫芦 never over the band');
    await shot(`03-band-${scene}`, false);
  }
  ok((await page.evaluate(() => location.hash)).startsWith('#/space'), 'deep link stays in 我的空间');
  await go('/today/table?tool=qian');
  ok((await page.evaluate(() => location.hash)).startsWith('#/space?today=1&tool=qian'), 'old #/today/table opens the inline band');
  ok(await page.locator('#p14-today [data-tool-panel=qian]').count() === 1, 'tool panel inline');
  const tools = [['qian', 'hold'], ['liuyao', 'fill'], ['shicao', 'cast'], ['jiaobei', 'hold'], ['meihua', 'today']];
  for (const [tool, how] of tools) {
    await clear();
    await go(`/space?today=1&t=${tool}`);
    await page.reload(); await page.waitForSelector('#p14-today');
    if (tool === 'meihua') await page.locator('#p14-today [data-p14="meihua-today"]').click();
    else {
      await page.locator(`#p14-today .tm-band [data-tool=${tool}]`).first().click();
      await page.waitForSelector(`#p14-today [data-tool-panel=${tool}]`);
      if (how === 'hold') { const b = page.locator('#p14-today [data-p14="hold"]'); await b.focus(); await page.keyboard.press('Enter'); }
      else await page.locator(`#p14-today [data-p14="${how}"]`).click();
    }
    await page.waitForSelector(`#p14-today [data-result][data-tool=${tool}]`, { timeout: 6000 });
    ok((await page.evaluate(() => location.hash)).startsWith('#/space'), 'result renders inline, no navigation');
    ok(await page.locator('#p14-today .tm-band + * , #p14-today .tm-band ~ [data-result]').count() >= 1, 'result below the band');
    const t = await page.locator('#p14-today').innerText();
    ok(!BANNED.test(t), `gentle ${tool}`);
    ok(t.includes('已存为问事卡'), 'saved card');
    ok(await page.locator('#p14-today [data-p14="hulu"]').count() === 1 && await page.locator('#p14-today a[href="#/cards"]').count() === 1, '问葫芦 and 看问事卡 below');
    await page.locator('#p14-today [data-result]').scrollIntoViewIfNeeded();
    await shot(`04-result-${tool}`, false);
  }
  // Daily lock: the band shows a quiet done state, no second draw.
  await go('/space?today=1&done=1');
  ok(await page.locator('#p14-today .tm-band [data-done]').count() === 1, 'done state in the band');
  ok(await page.locator('#p14-today .tm-band .tm-spot').count() === 0, 'no second draw');
  ok(/今天的已经在这里了/.test(await page.locator('#p14-today .tm-band').innerText()), 'done copy');
  await shot('05-band-done', false);
  await page.locator('#p14-today [data-p14="hulu"]').click();
  await page.waitForSelector('#p14-today [data-hulu-text]');
  await page.locator('#p14-today [data-hulu-reading]').scrollIntoViewIfNeeded();
  await shot('06-hulu', false);
  await go('/space?today=1&again=1');
  ok(await page.locator('#p14-today [data-hulu-text]').count() === 1, 'hulu kept');
  await go('/cards'); ok((await text()).includes('今日一抽'), 'cards list'); await shot('07-cards');
  await go('/ask');
  ok(await page.locator('#ask14-form').count() === 1, 'one-screen ask');
  await page.fill('#ask14-q', '明年春天要不要换到上海的工作？');
  await page.locator('[data-p14="topic"][data-value="工作"]').click();
  {
    const order = await page.locator('.p14-method').evaluateAll((els) => els.map((e) => e.dataset.method));
    assert.deepEqual(order.slice(3), ['qimen', 'ziwei', 'shifu'].filter((m) => order.slice(3).includes(m)).sort((a, b) => order.indexOf(a) - order.indexOf(b))); checks += 1;
    assert.deepEqual([...order.slice(3)].sort(), ['qimen', 'shifu', 'ziwei']); checks += 1;
    ok(['meihua', 'bazi', 'hepan'].includes(order[0]) && ['meihua', 'bazi', 'hepan'].every((m) => order.indexOf(m) < 3), 'built methods first');
    ok(order.indexOf('qimen') > 2 && order.indexOf('ziwei') > 2 && order.at(-1) === 'shifu', 'coming-soon after, 师傅 last');
    ok(await page.locator('.p14-method[data-method=qimen] .p14-rec, .p14-method[data-method=ziwei] .p14-rec').count() === 0, 'unbuilt never 推荐');
    ok(await page.locator('.p14-method[data-method=qimen] input, .p14-method[data-method=ziwei] input').evaluateAll((els) => els.every((e) => !e.checked)), 'unbuilt not pre-selected');
  }
  ok(await page.locator('.p14-methods label').last().locator('input[value=shifu]').count() === 1, 'shifu last');
  {
    const rows = await page.evaluate(() => {
      const form = document.querySelector('#ask14-form').getBoundingClientRect().width;
      const rows = [...document.querySelectorAll('.p14-method')].map((r) => ({ w: r.getBoundingClientRect().width, radio: r.querySelector('input').getBoundingClientRect().width }));
      const empty = [...document.querySelectorAll('.p14-method em, .p14-chip, .tm-chips button')].filter((e) => getComputedStyle(e).display !== 'none' && !e.textContent.trim()).length;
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
  if (tag === 'phone') {
    await page.locator('.p14-methods').scrollIntoViewIfNeeded();
    for (let y = 0; y < 3; y += 1) {
      await page.evaluate((k) => window.scrollTo(0, document.querySelector('.p14-methods').getBoundingClientRect().top + scrollY - 120 + k * 250), y);
      await page.waitForTimeout(120);
      ok(await page.evaluate(() => { const g = document.querySelector('#platform > .journey-guide'); if (!g || g.classList.contains('p14-guide-away')) return true; const a = g.getBoundingClientRect(); return [...document.querySelectorAll('.p14-method')].every((el) => { const r = el.getBoundingClientRect(); return !(a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top); }); }), 'floating 葫芦 never over the method rows');
    }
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
