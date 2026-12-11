// Pass 14: 今日运势 card → 台面 (dawn/night, v5), five tools with a daily lock, 问事卡, 问葫芦, one-screen 一事一问, 5-tab nav.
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
  await page.evaluate(() => localStorage.setItem('daora-tour-seen', 'yes'));
  await page.reload(); await page.waitForSelector('#main'); await page.waitForTimeout(400);
  // ONE 今日运势: it opens on the first visit of the day with the 台面 band first under the title.
  ok(await page.locator('#p14-today').count() === 1, 'exactly one 今日运势 block');
  ok(await page.locator('#fortune-title').count() === 1 && (await page.locator('#fortune-title').innerText()).includes('今日运势'), 'one 今日运势 title');
  ok(await page.locator('text=今日运势').evaluateAll((els) => els.filter((e) => e.offsetParent && /^今日运势$/.test(e.textContent.trim())).length) === 1, 'no second 今日运势 card');
  ok(await page.locator('.day-note[data-sheet=rhythm]').evaluate((el) => !el.hidden), 'opens on first visit');
  ok(await page.locator('.p14-title-row:has(#fortune-title) + #p14-today > .tm-band:first-child').count() === 1, 'band directly under the title');
  ok(await page.locator('.fortune-template').evaluate((d) => !d.open), 'template folded before the draw');
  ok(!(await page.locator('.day-note').innerText()).includes('轻触台面上的一样'), 'no instruction line under the band');
  ok(await page.locator('.tm-chips, .tm-hint, .tm-band .tm-spot span').count() === 0, 'no chip row, hint or label spans');
  ok(await page.evaluate(() => { const band = document.querySelector('.tm-band'); const t = band.innerText.trim(); const after = band.parentElement.querySelector('.tm-band ~ *:not(details)'); return t === '' && (!after || !after.innerText.trim()); }), 'no visible text on or under the band');
  ok(await page.locator('.p14-title-row .p14-cast-one').count() === 1, '起一卦 sits quietly in the title row');
  {
    const nav = await page.locator('.bottom-nav > a').evaluateAll((els) => els.map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.nav-symbol,.nav-shifu-hint').forEach((x) => x.remove()); return c.textContent.trim(); }));
    if (tag === 'phone') { assert.deepEqual(nav, ['空间', '问', '命盘', '师傅', '我的'], 'five tab nav'); checks += 1; }
  }
  ok(await page.locator('a[href="#/fengshui"]').count() > 0, '风水 entry in space');
  await page.waitForFunction(() => document.querySelector('.tm-band img')?.complete);
  const first = await page.evaluate(() => {
    const r = document.querySelector('.tm-band').getBoundingClientRect();
    const bar = document.querySelector('.bottom-nav');
    const barTop = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
    return { top: r.top, bottom: r.bottom, h: r.height, barTop, scrollY };
  });
  if (tag === 'phone') {
    ok(first.scrollY === 0, 'no scrolling needed');
    ok(first.top >= 0 && first.bottom <= 844 && first.bottom <= first.barTop, `band fully visible in the first 844px, above the bar (${Math.round(first.top)}–${Math.round(first.bottom)})`);
    ok(first.h >= 240, `band is bigger: ${Math.round(first.h)}px`);
  }
  await shot('01-space-first-view', false);
  const bandCheck = async (scene) => {
    ok(await page.locator(`.tm-band[data-time=${scene}][data-art=v5]`).count() === 1, scene);
    await page.waitForFunction(() => document.querySelector('.tm-band img')?.complete);
    const geo = await page.evaluate(() => {
      const bandR = document.querySelector('.tm-band').getBoundingClientRect();
      const spots = [...document.querySelectorAll('.tm-band .tm-spot')].map((e) => { const r = e.getBoundingClientRect(); const tip = getComputedStyle(e, '::after'); return { r: [r.left, r.right, r.top, r.bottom, r.width, r.height], label: e.getAttribute('aria-label'), tag: e.tagName, tab: e.tabIndex, tipHidden: Number(tip.opacity) === 0, text: e.textContent.trim() }; });
      const img = document.querySelector('.tm-band img'); const ir = img.getBoundingClientRect(); const fit = getComputedStyle(img).objectFit;
      return { band: [bandR.left, bandR.right, bandR.top, bandR.bottom], spots, img: [ir.left, ir.right, ir.width, img.naturalWidth / img.naturalHeight, ir.width / ir.height], fit, vw: innerWidth, vh: innerHeight };
    });
    ok(geo.spots.length === 5, 'five tools');
    { // Only empty sky/table is trimmed: every drawn item (Design's v5 boxes) shows in full with a clear margin to the band edges.
      const items = await page.evaluate(async () => {
        const band = document.querySelector('.tm-band'); const r = band.getBoundingClientRect(); const img = band.querySelector('img');
        const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight); const dw = img.naturalWidth * scale; const dh = img.naturalHeight * scale;
        const ox = r.left + (r.width - dw) / 2; const oy = r.top + (r.height - dh) / 2;
        const boxes = await (await fetch(new URL(`/src/p14/assets/taimian-v5-${band.dataset.time}-band-hitboxes.json`, location.origin))).json().catch(() => null);
        return boxes && boxes.map((b) => ({ id: b.id, l: ox + b.x / 100 * dw - r.left, rr: r.right - (ox + (b.x + b.w) / 100 * dw), t: oy + b.y / 100 * dh - r.top, bt: r.bottom - (oy + (b.y + b.h) / 100 * dh) }));
      });
      if (items) items.forEach((it) => ok(it.l >= 12 && it.rr >= 12 && it.t >= 0 && it.bt >= 0, `${it.id} fully shown with margin (${Math.round(Math.min(it.l, it.rr))}px)`));
    }
    const names = ['签筒', '龟甲', '铜钱', '蓍草', '筊杯'];
    geo.spots.forEach(({ r, label, tag: el, tab, tipHidden, text }, i) => {
      if (tag === 'phone') ok(r[4] >= 43.5 && r[5] >= 43.5, 'tap ≥44px');
      ok(r[0] >= geo.band[0] - 0.5 && r[1] <= geo.band[1] + 0.5 && r[2] >= geo.band[2] - 0.5 && r[3] <= geo.band[3] + 0.5, `${names[i]} hit area inside the band`);
      ok(r[0] >= 0 && r[1] <= geo.vw && r[2] >= 0 && r[3] <= geo.vh, `${names[i]} hit area inside the viewport`);
      ok(el === 'BUTTON' && tab === 0 && (label || '').includes(names[i]), `${names[i]} is a focusable button with its name`);
      ok(text === '' && tipHidden, `${names[i]}: no visible label at rest`);
    });
    for (let i = 0; i < 4; i += 1) ok(geo.spots[i].r[1] <= geo.spots[i + 1].r[0] + 0.5, 'no overlap');
    if (tag !== 'phone') {
      await page.locator('.tm-spot[data-spot=tongqian]').hover(); await page.waitForTimeout(260);
      ok(await page.locator('.tm-spot[data-spot=tongqian]').evaluate((e) => getComputedStyle(e).boxShadow !== 'none' && Number(getComputedStyle(e, '::after').opacity) > 0.9), 'hover: soft gold glow and a tiny tip');
      await page.mouse.move(2, 2);
    } else {
      await page.locator('.tm-spot[data-spot=tongqian]').dispatchEvent('pointerdown');
      ok(await page.locator('.tm-spot[data-spot=tongqian]').evaluate((e) => e.classList.contains('is-pressed')), 'press: glow class on');
      await page.waitForTimeout(520);
      ok(await page.locator('.tm-spot[data-spot=tongqian]').evaluate((e) => e.classList.contains('show-tip')), 'long-press: tiny tip');
      await page.locator('.tm-spot[data-spot=tongqian]').dispatchEvent('pointercancel');
      ok(await page.locator('.tm-spot[data-spot=tongqian]').evaluate((e) => !e.classList.contains('is-pressed')), 'release: glow off');
    }
    await page.keyboard.press('Tab');
    await page.locator('.tm-spot[data-spot=qiantong]').focus();
    ok(await page.locator('.tm-spot[data-spot=qiantong]').evaluate((e) => e.matches(':focus') && getComputedStyle(e).outlineStyle !== 'none'), 'visible focus ring');
    await page.waitForTimeout(500);
    ok(await page.evaluate(() => {
      const r = document.querySelector('.tm-band').getBoundingClientRect();
      const gs = [...document.querySelectorAll('[data-hulu-float], #platform > .journey-guide')];
      const visibleOver = (el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || Number(cs.opacity) < 0.05 || el.classList.contains('p14-guide-away')) return false; const a = el.getBoundingClientRect(); return a.width > 0 && a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; };
      const dust = document.querySelector('canvas.hulu-dust');
      const dustShown = dust && Number(getComputedStyle(dust).opacity) > 0.05;
      const anyOver = gs.some((g) => { const a = g.getBoundingClientRect(); return a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; });
      return !gs.some(visibleOver) && !(anyOver && dustShown);
    }), 'floating 葫芦 and its sparkles never over the band');
  };
  for (const scene of ['dawn', 'night']) {
    await go(`/space?today=1&scene=${scene}`);
    ok(await page.locator('.day-note[data-sheet=rhythm]').evaluate((el) => !el.hidden), 'deep link opens the unified 今日运势');
    await bandCheck(scene);
    await shot(`03-band-${scene}`, false);
  }
  await go('/today/table?tool=qian');
  ok((await page.evaluate(() => location.hash)).startsWith('#/space?today=1&tool=qian'), 'old #/today/table opens the unified view');
  ok(await page.locator('#p14-today [data-tool-panel=qian]').count() === 1, 'tool panel inline');
  await page.locator('#p14-today [data-tool-panel]').scrollIntoViewIfNeeded();
  await shot('02-tool-panel', false);
  const tools = [['qian', 'hold'], ['liuyao', 'fill'], ['shicao', 'cast'], ['jiaobei', 'hold'], ['meihua', 'today']];
  for (const [tool, how] of tools) {
    await clear();
    await go(`/space?today=1&t=${tool}`);
    await page.reload(); await page.waitForSelector('#p14-today');
    if (tool === 'meihua') await page.locator('.day-note [data-p14="meihua-today"]').click();
    else {
      await page.locator(`#p14-today .tm-band [data-tool=${tool}]`).first().click();
      await page.waitForSelector(`#p14-today [data-tool-panel=${tool}]`);
      if (how === 'hold') { const b = page.locator('#p14-today [data-p14="hold"]'); await b.focus(); await page.keyboard.press('Enter'); }
      else await page.locator(`#p14-today [data-p14="${how}"]`).click();
    }
    await page.waitForSelector(`#p14-today [data-result][data-tool=${tool}]`, { timeout: 6000 });
    ok((await page.evaluate(() => location.hash)).startsWith('#/space'), 'result renders inline, no navigation');
    ok(await page.locator('.day-note[data-sheet=rhythm]').evaluate((el) => !el.hidden), 'still in the open 今日运势');
    ok(await page.locator('#p14-today > .tm-band + [data-result]').count() === 1, 'result right under the band');
    const order = await page.locator('.day-note').evaluate((n) => { const pos = (s) => { const e = n.querySelector(s); return e ? e.getBoundingClientRect().top : -1; }; return [pos('[data-result]'), pos('.fortune-template'), pos('[data-p14="hulu"]'), pos('.p14-after a[href="#/cards"]')]; });
    ok(order.every((v) => v >= 0) && order[0] < order[1] && order[1] < order[2] && order[2] < order[3], 'result → 宜/不宜 → 问葫芦 → 看问事卡');
    ok(await page.locator('.fortune-template').evaluate((d) => d.open), 'template shown after the draw');
    const t = await page.locator('.day-note').innerText();
    ok(!BANNED.test(t), `gentle ${tool}`);
    ok(t.includes('已存为问事卡') && /示例 · 模板解读/.test(t), 'saved card; template still marked');
    await page.locator('#p14-today [data-result]').scrollIntoViewIfNeeded();
    if (tool === 'qian') {
      await page.evaluate(() => { const s = document.querySelector('#space-sheet'); const r = document.querySelector('[data-result]'); s.scrollTop = r.offsetTop - 40; });
      await shot('04-result-qian', false);
      await page.evaluate(() => { const s = document.querySelector('#space-sheet'); s.scrollTop = document.querySelector('.fortune-template').offsetTop - 30; });
      await shot('04-result-qian-yi', false);
    } else await shot(`04-result-${tool}`, false);
  }
  // Daily lock: the band shows a quiet done state, no second draw.
  await go('/space?today=1&done=1');
  ok(await page.locator('#p14-today .tm-band [data-done]').count() === 1, 'done state in the band');
  ok(await page.locator('#p14-today .tm-band .tm-spot').count() === 0, 'no second draw');
  ok(/今天的已经在这里了/.test(await page.locator('#p14-today .tm-band').innerText()), 'done copy');
  await shot('05-band-done', false);
  await page.locator('[data-p14="hulu"]').click();
  await page.waitForSelector('[data-hulu-text]');
  await page.locator('[data-hulu-reading]').scrollIntoViewIfNeeded();
  await shot('06-hulu', false);
  await go('/space?today=1&again=1');
  ok(await page.locator('[data-hulu-text]').count() === 1, 'hulu kept');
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
      const form = document.querySelector('#ask14-form .p14-methods').getBoundingClientRect().width; // the methods column (two columns from 1280)
      const rows = [...document.querySelectorAll('.p14-method')].map((r) => ({ w: r.getBoundingClientRect().width, radio: r.querySelector('input').getBoundingClientRect().width }));
      const empty = [...document.querySelectorAll('.p14-method em, .p14-chip, .tm-chips button')].filter((e) => getComputedStyle(e).display !== 'none' && !e.textContent.trim()).length;
      const f = document.querySelector('#ask14-form').getBoundingClientRect(); const m = document.querySelector('#ask14-form .p14-methods').getBoundingClientRect(); const q = document.querySelector('#ask14-q').getBoundingClientRect();
      return { form, rows, empty, twoCol: innerWidth >= 1280 ? m.left > q.right && m.width >= f.width * 0.4 : Math.abs(m.left - q.left) < 6 && m.top > q.bottom };
    });
    ok(rows.twoCol, 'desktop: question left, methods right; phone: one column');
    rows.rows.forEach((r) => { ok(r.w >= rows.form * 0.8, 'method row fills its column'); ok(r.radio <= 24, 'small radio'); });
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
