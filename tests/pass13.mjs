// Pass 13: user name everywhere, 风水布局, 今日仪式 tools, 档案库, consult consent, 大运流年 layers, 问事卡.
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
const output = process.env.PASS13_OUTPUT || 'test-results/p13/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸/u;
const shot = (page, name) => page.screenshot({ path: `${output}/${name}.png`, fullPage: true });

for (const [width, height, tag] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const go = async (hash, lang = 'zh-Hans') => {
    await page.goto(`${base}?lang=${lang}#${hash}`);
    await page.waitForSelector('#main');
  };
  // 4. Name: enter "Summer" over the sample data.
  await go('/welcome?state=filled');
  await page.fill('input[name=name]', 'Summer');
  const gender = page.locator('input[name=gender][value="女"]');
  if (!(await gender.isChecked())) await gender.check({ force: true });
  await page.locator('#birth-form [type=submit]').click();
  await page.waitForFunction(() => location.hash.startsWith('#/birth') || location.hash.startsWith('#/chart'));
  for (const hash of ['/birth?instant=1', '/chart', '/chart/layers?date=2027-02-05']) {
    await go(hash);
    const text = await page.locator('#main').innerText();
    assert.match(text, /Summer/, `${hash} shows the user's name`);
    assert.doesNotMatch(text, /林小姐/, `${hash} hides the sample name`);
  }
  await shot(page, `layers-${tag}-zh`);
  const layers = await page.locator('.layer-card').count();
  assert.equal(layers, 4);
  assert.match(await page.locator('[data-layer="流年"] h2').innerText(), /丁未/);
  assert.match(await page.locator('[data-layer="流月"] h2').innerText(), /壬寅/);
  const chat = await page.evaluate(async () => (await import('/src/ai/hulu-answers.js')).huluAnswer('我是谁', { person: 'Summer' }, 'zh-Hans').text);
  assert.doesNotMatch(chat, /林小姐/);

  // 1. 一事一问 → card in 我的空间.
  await go('/ask?view=tool');
  await page.fill('#question-form textarea', '这周搬家顺利吗？');
  await page.locator('#question-form [type=submit]').click();
  await page.waitForFunction(() => location.hash.startsWith('#/ask/cast'));
  for (let i = 0; i < 6; i += 1) await page.locator('[data-line="7"]').first().click();
  await page.locator('[data-action="finish-cast"]').click();
  await page.waitForFunction(() => location.hash.startsWith('#/ask/hexagram'));
  await go('/space?day=normal');
  await page.waitForSelector('.space-cards-link');
  assert.match(await page.locator('.space-cards-link').innerText(), /1/);
  await go('/cards');
  assert.match(await page.locator('.question-card').first().innerText(), /搬家/);
  await shot(page, `cards-${tag}-zh`);
  await page.locator('[data-action="reopen-card"]').first().click();
  await page.waitForFunction(() => location.hash.startsWith('#/ask/hexagram'));

  // 2. 风水布局.
  await go('/fengshui');
  assert.match(await page.locator('h1').innerText(), /风水布局，趋吉避凶/);
  assert.doesNotMatch(await page.locator('.top > nav').first().textContent(), /风水布局/); // locked five-tab nav
  assert.match(await page.locator('.mobile-menu nav').first().textContent(), /风水布局，趋吉避凶/); // still in the ☰ menu
  await page.locator('[data-dir="N"]').click();
  assert.match(await page.locator('.fs-advice h2').innerText(), /坎宅 · 东四宅/);
  assert.equal(await page.locator('[data-palace="N"]').getAttribute('data-star'), '5');
  assert.equal(await page.locator('[data-palace="C"]').getAttribute('data-star'), '9');
  assert.doesNotMatch(await page.locator('#main').innerText(), BANNED);
  await shot(page, `fengshui-${tag}-zh`);

  // 3. 今日仪式.
  // Redesigned in pass 13.1 (tests/pass13b.mjs covers the full flow).
  await go('/ritual?view=tool');
  assert.equal(await page.locator('.rt-incense [data-ritual="minutes"][aria-pressed="true"]').count(), 1);
  assert.equal(await page.locator('.rt-incense [data-ritual="tone"][aria-pressed="true"]').count(), 1);
  await go('/ritual?view=tool&sec=sanqing');
  const ritualText = await page.locator('#main').innerText();
  for (const name of ['三清道祖', '元始天尊', '灵宝天尊', '道德天尊']) assert.match(ritualText, new RegExp(name));
  await shot(page, `ritual-${tag}-zh`);

  // 5. 档案库: 15 free, 16th upgrade (pass 13.2).
  await go('/profiles');
  for (let i = 0; i < 15; i += 1) {
    if (i === 2) {
      // Two through the shared form; the rest seeded to reach the 15 free slots quickly.
      await page.evaluate(() => {
        const list = JSON.parse(localStorage.getItem('daora-profiles'));
        for (let n = 3; n <= 15; n += 1) list.push({ id: `seed${n}`, name: `示例档案 ${n}`, relation: '家人', gender: '女', date: '1992-03-0' + (((n - 1) % 9) + 1), time: '', unknownTime: true, place: '', consentAt: '2026-12-01T00:00:00Z' });
        localStorage.setItem('daora-profiles', JSON.stringify(list));
      });
      await page.reload();
      await page.waitForFunction(() => document.querySelectorAll('.profile-card').length === 15);
      break;
    }
    await page.locator('[data-action="profile-new"]').click();
    await page.waitForSelector('#profile-form');
    await page.fill('#profile-form input[name=name]', `示例档案 ${i + 1}`);
    await page.fill('#profile-form input[name=date]', '1992-03-0' + ((i % 9) + 1));
    await birthBasics(page);
    const consent = page.locator('#profile-form [data-consent]:not([hidden]) input');
    if (await consent.count()) await consent.check();
    await page.locator('#profile-form button.primary').click();
    await page.waitForFunction((n) => document.querySelectorAll('.profile-card').length === n, i + 1);
  }
  await page.locator('.profile-card a[href*="edit="]').first().click();
  await page.fill('#profile-form input[name=name]', '示例档案 改');
  await page.locator('#profile-form button.primary').click();
  await page.waitForFunction(() => !document.querySelector('#profile-form') && document.querySelector('.profile-card')?.textContent.includes('改'));
  assert.match(await page.locator('.profile-card').first().innerText(), /改/);
  await shot(page, `profiles-${tag}-zh`);
  await page.locator('[data-action="profile-new"]').click();
  await page.waitForSelector('[data-upgrade]');
  assert.match(await page.locator('[data-upgrade]').innerText(), /扩充名额[\s\S]*每多一个档案 US\$2\.99/);
  await shot(page, `profiles-upgrade-${tag}-zh`);
  await go('/profiles');
  await page.locator('[data-action="profile-delete"]').last().click();
  await page.waitForFunction(() => document.querySelectorAll('.profile-card').length === 14);

  // 6. Consultation consent.
  await page.goto(`${shifuBase}?role=client&room=demo&lang=zh-Hans#attach`);
  await page.locator('[data-action="attach-pick"]').first().click();
  assert.match(await page.locator('.attach-confirm').innerText(), /是否将此档案分享给这位师傅？/);
  assert.equal(await page.evaluate(() => localStorage.getItem('daora-session-profile')), null);
  await shot(page, `consult-consent-${tag}-zh`);
  await page.locator('[data-action="attach-confirm"]').click();
  await page.waitForSelector('.attached-profile');
  await page.goto(`${shifuBase}?role=shifu&room=demo&lang=zh-Hans#attach`);
  assert.match(await page.locator('.attach-view').innerText(), /示例档案 改/);
  await shot(page, `consult-shifu-${tag}-zh`);

  // English stills.
  for (const [hash, name] of [['/fengshui?sit=W', 'fengshui'], ['/ritual?view=tool', 'ritual'], ['/chart/layers?date=2027-02-05', 'layers']]) {
    await go(hash, 'en');
    assert.match(await page.locator('#main').innerText(), /[A-Za-z]/);
    if (name === 'fengshui') assert.match(await page.locator('h1').innerText(), /Feng Shui Layout · Seek the Auspicious/);
    await shot(page, `${name}-${tag}-en`);
  }
  await go('/space?day=normal');
  await shot(page, `space-${tag}-zh`);
  console.log(`Pass 13 checks passed at ${width}px`);
  await context.close();
}
await browser.close();
