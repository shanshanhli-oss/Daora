// Pass 13.2: realistic ritual scenes, Apple-style type, relation-tagged profiles, multi-attach, 合盘.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

// Pass 13.4: the profile form is the shared birth entry (sex, place picker, 不知道时辰).
async function birthBasics(page) {
  await page.locator('#profile-form input[name=gender][value="女"]').check({ force: true });
  await page.locator('#profile-form input[name=unknownTime]').check();
  await page.locator('#country-search').fill('中国');
  await page.locator('#country-search-list').getByRole('option', { name: /\bCN$/ }).first().click();
  await page.locator('#city-search').fill('北京');
  await page.locator('#city-search-list').getByRole('option', { name: /Beijing.*Asia\/Shanghai/ }).first().click();
}
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const shifuBase = new URL('shifu.html', base).href;
const output = process.env.PASS13C_OUTPUT || 'test-results/p13c/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞|不合|注定/u;
const REL = ['本人', '伴侣', '家人', '朋友', '同事', '其他'];
const sample = (n) => Array.from({ length: n }, (_, i) => ({
  id: `s${i}`, name: i === 0 ? '示例·林小姐' : i === 1 ? '示例·陈先生' : `示例·小${String.fromCharCode(65 + i)}`, gender: i % 2 ? '男' : '女',
  date: `19${88 + (i % 10)}-0${(i % 9) + 1}-1${i % 10}`, time: '09:30', place: '示例城市', relation: REL[i % 6], ...(i % 6 ? { consentAt: '2026-12-01T00:00:00Z' } : {}),
}));

for (const [width, height, tag] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = (name, full = false) => page.screenshot({ path: `${output}/${name}-${tag}.png`, fullPage: full });
  const go = async (hash, lang = 'zh-Hans') => { await page.goto(`${base}?lang=${lang}#${hash}`); await page.waitForSelector('#main'); };
  const seed = (n) => page.evaluate((list) => { localStorage.setItem('daora-profiles', JSON.stringify(list)); localStorage.removeItem('daora-session-profile'); }, sample(n));
  const center = (sel) => page.locator(sel).first().evaluate((n) => n.scrollIntoView({ block: 'center' }));

  // Type: system stack first, no WenKai/Noto Serif in the UI.
  await go('/space?day=normal');
  const family = await page.evaluate(() => getComputedStyle(document.querySelector('h1, .brand') || document.body).fontFamily);
  assert.match(family, /^-apple-system, (?:BlinkMacSystemFont|"system-ui"), "SF Pro Text", "SF Pro Display", "PingFang SC", "Daora Inter", "Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif$/);
  const serif = await page.evaluate(() => [...document.querySelectorAll('body *')].some((n) => /WenKai|Noto Serif|Songti|Cormorant/.test(getComputedStyle(n).fontFamily)));
  assert.equal(serif, false, 'no serif/kai faces in the UI');
  await shot('20-space');

  // A. 焚香: photo scene + live layer.
  for (const lang of tag === 'phone' ? ['zh-Hans', 'en'] : ['zh-Hans', 'en']) {
    await go('/ritual?view=tool', lang);
    const suffix = lang === 'en' ? '-en' : '';
    assert.equal(await page.locator('.fx-scene img').count(), 1);
    assert.equal(await page.locator('.rt-stage svg').count(), 0, 'no line-art props');
    await page.locator('.fx-scene img').evaluate((n) => n.decode());
    await center('.fx-scene');
    await shot(`01-incense-idle${suffix}`);
    await page.locator('[data-ritual="minutes"][data-minutes="3"]').click();
    await page.locator('[data-ritual="light"]').click();
    await page.waitForSelector('.rt-stage[data-light="ignite"]');
    await center('.fx-scene');
    await page.waitForTimeout(160);
    await shot(`02-incense-ignite${suffix}`);
    await page.waitForSelector('.rt-stage[data-light="wave"]');
    await page.waitForTimeout(420);
    await shot(`03-incense-extinguish${suffix}`);
    await page.waitForSelector('.rt-stage[data-light="burning"]', { timeout: 6000 });
    await page.waitForTimeout(4200);
    await center('.fx-scene');
    await shot(`04-incense-smoke${suffix}`);
    assert.doesNotMatch(await page.locator('#main').innerText(), BANNED);
  }
  // 冥想 and 敬三清
  await go('/ritual?view=tool&sec=meditate');
  assert.equal(await page.locator('.jx-scene img').count(), 1);
  assert.equal(await page.locator('.rt-photo-pad img').count(), 2, '木鱼 and 引磬 are photo buttons');
  await page.locator('.jx-scene img').evaluate((n) => n.decode());
  await page.locator('[data-ritual="yinqing"]').last().click();
  await page.waitForTimeout(1500);
  await center('.jx-scene');
  await shot('05-meditate');
  await go('/ritual?view=tool&sec=sanqing');
  await page.locator('.sq-scene img').evaluate((n) => n.decode());
  await shot('06-sanqing');
  await go('/ritual?done=1');
  await shot('07-ritual-done');
  await go('/ritual');
  await shot('08-ritual-entry');

  // C. 档案库 with relation tags; 16th profile pricing.
  await seed(15);
  await go('/profiles');
  assert.equal(await page.locator('.relation-tag').count(), 15);
  assert.match(await page.locator('.profile-list').innerText(), /本人[\s\S]*伴侣[\s\S]*家人[\s\S]*朋友[\s\S]*同事[\s\S]*其他/);
  await shot('09-profiles-relations');
  await page.locator('[data-action="profile-new"]').click();
  await page.waitForSelector('[data-upgrade]');
  assert.match(await page.locator('[data-upgrade]').innerText(), /每多一个档案 US\$2\.99/);
  await page.locator('[data-action="buy-slot"]').click();
  assert.match(await page.locator('.buy-note').innerText(), /即将推出/);
  await shot('10-profile-16-pricing');

  // Consent checkbox for a non-self profile.
  await seed(1);
  await go('/profiles?edit=new');
  await page.selectOption('#profile-form select[name=relation]', '朋友');
  await page.fill('#profile-form input[name=name]', '示例·小B');
  await page.fill('#profile-form input[name=date]', '1991-04-12');
  await birthBasics(page);
  assert.equal(await page.locator('[data-consent]').isVisible(), true);
  assert.match(await page.locator('[data-consent]').innerText(), /请确认对方同意你保存其出生信息/);
  await page.locator('#profile-form button.primary').click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('daora-profiles')).length), 1, 'not saved without consent');
  await center('[data-consent]');
  await shot('11-consent-checkbox');
  await page.locator('[data-consent] input').check();
  await page.locator('#profile-form button.primary').click();
  await page.waitForFunction(() => document.querySelectorAll('.profile-card').length === 2);

  // D. 合盘
  await seed(4);
  await go('/hepan?a=s0&b=s1');
  for (const part of ['day', 'branches', 'elements', 'tengods', 'notes']) assert.equal(await page.locator(`[data-hp="${part}"]`).count(), 1);
  assert.equal(await page.locator('.person-chart').count(), 2);
  const hp = await page.locator('#main').innerText();
  assert.doesNotMatch(hp, BANNED);
  await shot('12-hepan', true);
  await go('/hepan?a=s0&b=s1', 'en');
  assert.doesNotMatch(await page.locator('#main').innerText(), BANNED);
  await shot('13-hepan-en', true);

  // Consult: multi-attach, then the 师傅 switcher and 合盘.
  await page.goto(`${shifuBase}?role=client&room=demo&lang=zh-Hans#attach`);
  await page.locator('[data-action="attach-toggle"][data-id="s0"]').check();
  await page.locator('[data-action="attach-toggle"][data-id="s1"]').check();
  await page.locator('[data-action="attach-toggle"][data-id="s2"]').check();
  await page.locator('[data-action="attach-many"]').click();
  const confirm = await page.locator('.attach-confirm').innerText();
  assert.match(confirm, /将分享 3 份：示例·林小姐、示例·陈先生、示例·小C/);
  assert.equal(await page.evaluate(() => localStorage.getItem('daora-session-profile')), null);
  await center('.attach-confirm');
  await shot('14-consult-multi-attach');
  await page.locator('[data-action="attach-confirm"]').click();
  await page.goto(`${shifuBase}?role=shifu&room=demo&lang=zh-Hans#attach`);
  assert.equal(await page.locator('.chart-switcher [role=tab]').count(), 3);
  await page.locator('.chart-switcher [data-id="s1"]').click();
  assert.equal(await page.locator('.chart-switcher [data-id="s1"]').getAttribute('aria-selected'), 'true');
  assert.match(await page.locator('.attach-view .person-chart figcaption').innerText(), /示例·陈先生/);
  await shot('15-shifu-switcher');
  await page.locator('[data-action="shifu-hepan"]').click();
  await page.waitForSelector('.shifu-hepan');
  await center('.shifu-hepan');
  await shot('16-shifu-hepan');

  await seed(1);
  await go('/chart');
  await shot('21-chart');
  assert.deepEqual(errors, []);
  console.log(`Pass 13.2 checks passed at ${width}px`);
  await context.close();
}
await browser.close();
