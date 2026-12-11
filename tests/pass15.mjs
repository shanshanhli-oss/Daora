// Pass 15: 紫微 on #/chart (八字|紫微 segment), /ask/ziwei, /ask/qimen (时家奇门), 问事卡 by kind, gentle copy.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const output = process.env.PASS15_OUTPUT || 'test-results/p15';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞|注定|分数|得分|死门|惊门|白虎|玄武|空亡|伤门|天芮|击刑|门迫|化忌|没有感情|没有事业/u;
const CLASSICAL_BANNED = /能量|[%％]|准确|精准|灵验|凶/u;
let checks = 0;
const ok = (v, m) => { assert.ok(v, m); checks += 1; };
const plain = (page) => page.locator('#main').evaluate((m) => { const c = m.cloneNode(true); c.querySelectorAll('[data-classical]').forEach((x) => x.remove()); c.style.cssText = 'position:absolute;left:-9999px'; document.body.append(c); const t = c.innerText; c.remove(); return t; });
const classical = (page) => page.locator('#main [data-classical]').allTextContents().then((a) => a.join(' '));

async function open(width, height, touch) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  // The 命盘 lives in memory, so after the first load we move by hash only.
  const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(350); await page.waitForSelector('#main'); };
  await page.goto(`${base}?lang=zh-Hans#/welcome`); await page.waitForSelector('#main');
  await page.evaluate(() => { localStorage.setItem('daora-tour-seen', 'yes'); localStorage.removeItem('daora-question-cards'); localStorage.removeItem('daora-profiles'); });
  await page.reload(); await page.waitForSelector('[data-preset="lin"]');
  await page.locator('[data-preset="lin"]').first().click();
  await page.locator('#birth-form button[type="submit"]').click();
  await page.waitForTimeout(800);
  return { context, page, go, errors };
}
const ready = (page) => page.waitForSelector('#ziwei-host[data-ready] .cg-cell', { timeout: 15000 });
async function ask(page, go, question, method, topic) {
  await go('/ask');
  await page.fill('#ask14-q', question);
  if (topic) await page.locator(`[data-p14="topic"][data-value="${topic}"]`).click();
  await page.fill('#ask14-q', question);
  await page.locator(`input[name=method][value=${method}]`).check({ force: true });
  await page.locator('#ask14-form button[type=submit]').click();
  await page.waitForTimeout(500);
}

{ // phone 390
  const { context, page, go, errors } = await open(390, 844, true);
  await go('/chart');
  ok(await page.locator('.cg-seg [role=tab]').count() === 2, '八字|紫微 segment on #/chart');
  ok((await page.locator('.cg-seg [aria-selected=true]').innerText()).includes('八字'), '八字 selected by default');
  await page.locator('.cg-seg [role=tab]', { hasText: '紫微' }).click();
  await ready(page);
  ok(await page.locator('.cg-ziwei .cg-cell').count() === 12, '12 palaces');
  ok((await page.locator('.cg-cell.is-selected .cg-pname').innerText()).startsWith('命宫'), '命宫 selected by default');
  ok(await page.locator('.cg-cell.is-sanfang').count() === 3, '三方四正 highlighted (3 companions)');
  ok(await page.locator('.cg-summary .cg-line').count() === 2, 'two-line plain summary');
  ok(/虚岁 · \d{4}–\d{4}/.test(await page.locator('.cg-summary').innerText()), '虚岁 大限 with Gregorian years');
  ok(await page.locator('.cg-flag', { hasText: '大限' }).count() === 1 && await page.locator('.cg-flag', { hasText: '流年' }).count() === 1, '大限 and 流年 marked');
  ok((await page.locator('.cg-notes').innerText()).includes('正月初一'), '正月初一 vs 立春 note');
  ok(await page.locator('.cg-board').evaluate((b) => b.getBoundingClientRect().right <= innerWidth + 1), 'board fits 390');
  ok(await page.locator('.cg-cell').first().evaluate((b) => b.getBoundingClientRect().height >= 44), 'cells ≥ 44px');
  const plainZ = await plain(page);
  ok(!BANNED.test(plainZ), `ziwei plain copy clean: ${plainZ.match(BANNED)}`);
  await page.screenshot({ path: `${output}/phone-390-chart-ziwei.png`, fullPage: true });
  const empty = page.locator('.cg-cell:has(.cg-empty)').first();
  await (await empty.count() ? empty : page.locator('.cg-cell').nth(2)).click();
  await page.waitForTimeout(400);
  ok(await page.locator('[data-inspector].is-open').count() === 1, 'bottom sheet opens ≤1023');
  const ins = await page.locator('[data-inspector]').innerText();
  ok(!/没有感情|没有事业/.test(ins), 'empty palace never says 没有');
  if (await empty.count()) ok(ins.includes('弹性大、受外部与对宫影响明显'), 'borrow-opposite copy');
  await page.locator('[data-inspector] details.cg-pro summary').click();
  await page.waitForTimeout(250);
  ok(!CLASSICAL_BANNED.test(await classical(page)), 'classical layer clean');
  await page.screenshot({ path: `${output}/phone-390-chart-ziwei-sheet.png` });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok(await page.locator('[data-inspector].is-open').count() === 0, 'Escape closes sheet');

  // Unknown hour → 12-时辰 picker with 估算; missing profile → 档案已删除
  await page.evaluate(() => { const list = JSON.parse(localStorage.getItem('daora-profiles') || '[]'); list.push({ id: 'p15chen', name: '示例·陈先生', gender: '男', date: '1985-03-08', time: '', unknownTime: true, place: 'Shanghai', placeZh: '上海', timeZone: 'Asia/Shanghai', longitude: 121.47, relation: '朋友', ziRule: 'next_day' }); localStorage.setItem('daora-profiles', JSON.stringify(list)); });
  await go('/chart?sys=ziwei&p=p15chen');
  ok(await page.locator('.cg-shichen .cg-ribbon', { hasText: '估算' }).count() === 1, 'missing hour: chart withheld, 估算 picker');
  ok(await page.locator('.cg-shi-grid .cg-chip').count() === 12, '12 时辰 choices');
  await page.locator('.cg-shi-grid .cg-chip').nth(4).click();
  await ready(page);
  ok(await page.locator('.cg-summary .cg-ribbon', { hasText: '估算' }).count() === 1, 'estimated chart keeps the ribbon');

  // 奇门
  await ask(page, go, '下周什么时候去谈合作比较好？我想把节奏放稳一点，也想知道往哪个方向多看看机会。这件事拖了很久了，想听听看。家里人也很关心这件事，先写下来慢慢看。', 'qimen', '工作');
  ok(page.url().includes('/ask/qimen?card='), 'qimen route');
  ok(await page.locator('[data-p15="qm-cast"]').count() === 2 && await page.locator('details.cg-when').evaluate((d) => !d.open), 'cast-now + collapsed 指定时间');
  await page.locator('[data-p15="qm-cast"]').first().click(); await page.waitForTimeout(400);
  ok(await page.locator('.cg-q-board .cg-cell').count() === 9, '3×3 洛书');
  ok((await page.locator('.cg-luoshu').innerText()).includes('后天 · 洛书九宫'), 'Luoshu label');
  const order = await page.locator('.cg-q-board .cg-cell').evaluateAll((els) => els.map((e) => e.dataset.index).join(''));
  ok(order === '492357816', `south on top 巽离坤/震中兑/艮坎乾 (${order})`);
  ok(await page.locator('.cg-summary .cg-line').count() === 3, 'three-line plain summary');
  ok(/方位/.test(await page.locator('.cg-summary').innerText()) && /参考时段/.test(await page.locator('.cg-summary').innerText()), '方位 + 参考时段');
  ok(!/凶/.test((await page.locator('h1, h2, h3').allInnerTexts()).join(' ')), '凶 never in a headline');
  ok((await page.locator('#main').innerText()).includes('（寄）'), '天禽（寄）shown');
  const plainQ = await plain(page);
  ok(!BANNED.test(plainQ), `qimen plain copy clean: ${plainQ.match(BANNED)}`);
  ok((await page.locator('.p15-q').innerText()).length > 60, 'full question kept (80 chars, not 60)');
  await page.screenshot({ path: `${output}/phone-390-ask-qimen.png`, fullPage: true });
  await page.locator('.cg-q-board .cg-cell[data-index="2"]').click(); await page.waitForTimeout(400);
  ok(await page.locator('[data-inspector].is-open').count() === 1, 'qimen sheet');
  await page.locator('[data-inspector] details.cg-pro summary').click(); await page.waitForTimeout(250);
  ok(!CLASSICAL_BANNED.test(await classical(page)), 'qimen classical layer clean');
  await page.screenshot({ path: `${output}/phone-390-ask-qimen-sheet.png` });
  const qimenUrl = page.url();
  // 紫微 ask
  await ask(page, go, '明年感情上要留意些什么？', 'ziwei', '感情');
  ok(page.url().includes('/ask/ziwei?card='), 'ziwei ask route');
  await ready(page);
  ok((await page.locator('.cg-cell.is-selected .cg-pname').innerText()).startsWith('夫妻宫'), '感情 → 夫妻宫');
  ok(await page.locator('[data-p15="hulu"]').count() === 1 && await page.locator('a[href*="masters"]').count() >= 1, '问葫芦 + 约师傅');
  await page.waitForTimeout(300);

  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-question-cards')).find((c) => c.plate).plate.input.clock);
  await page.goto(qimenUrl); await page.waitForSelector('.cg-q-board');
  ok(await page.locator('[data-p15="qm-cast"]').count() === 0, 'one cast per card');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('daora-question-cards')).find((c) => c.plate).plate.input.clock) === before, 'plate stored, not recomputed');

  // Cards
  await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('daora-question-cards')); c.push({ id: 'qgone', at: new Date().toISOString(), question: '示例·旧卡', kind: 'ziwei', title: '紫微斗数 · 命宫', summary: '示例', ref: { profileId: 'deleted-x', engine: 'iztro@2.5.7', focusPalace: '命宫' } }); localStorage.setItem('daora-question-cards', JSON.stringify(c)); });
  await go('/cards');
  const cards = await page.locator('#main').innerText();
  ok(!cards.includes('尚未起卦'), 'no 尚未起卦 for cast cards');
  ok(cards.includes('奇门遁甲') && cards.includes('紫微斗数'), 'kind labels');
  ok(cards.includes('档案已删除'), 'deleted profile → 档案已删除');
  await page.screenshot({ path: `${output}/phone-390-cards.png`, fullPage: true });
  ok(errors.length === 0, `no page errors: ${errors.join(' | ')}`);
  await context.close();
}

for (const [w, h, name] of [[1180, 820, 'ipad-landscape-1180'], [1440, 900, 'desktop-1440']]) {
  const { context, page, go, errors } = await open(w, h, w < 1400);
  await go('/chart?sys=ziwei'); await ready(page);
  ok(await page.locator('[data-inspector]').evaluate((e) => getComputedStyle(e).position === 'sticky' && e.getBoundingClientRect().width > 250), `${name}: sticky side inspector`);
  await page.locator('.cg-cell').nth(5).click(); await page.waitForTimeout(200);
  ok(await page.locator('body.cg-sheet-open').count() === 0, `${name}: no sheet on wide screens`);
  await page.locator('.cg-cell.is-selected').first().scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: `${output}/${name}-chart-ziwei.png`, fullPage: true });
  if (name === 'desktop-1440') {
    await ask(page, go, '这周哪天出门谈事比较好？', 'qimen', '工作');
    await page.locator('[data-p15="qm-cast"]').first().click(); await page.waitForTimeout(400);
    ok(await page.locator('[data-inspector]').evaluate((e) => getComputedStyle(e).position === 'sticky'), 'qimen sticky inspector');
    await page.screenshot({ path: `${output}/desktop-1440-ask-qimen.png`, fullPage: true });
  }
  ok(errors.length === 0, `${name}: no page errors ${errors.join(' | ')}`);
  await context.close();
}
await browser.close();
console.log(`pass15: ${checks} checks passed`);
