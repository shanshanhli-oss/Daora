// Pass 13.4: the 档案库 form reuses the main birth entry (sex, date + 时辰, 不知道时辰, worldwide place picker,
// 北京时间 line); profiles are calculated like 本人; 我的空间 shows 「亲友的盘」.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5195/platform.html';
const output = process.env.PASS13E_OUTPUT || 'test-results/p13e/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财|祸|凶|煞|注定/u;
const PHASE_COLOURS = ['rgb(109, 190, 143)', 'rgb(232, 128, 106)', 'rgb(190, 138, 92)', 'rgb(245, 166, 35)', 'rgb(127, 168, 220)'];

async function choose(page, id, query, name) {
  await page.locator('#' + id).fill(query);
  const option = page.locator('#' + id + '-list').getByRole('option', { name }).first();
  await option.waitFor();
  await option.click();
}

for (const [width, height, tag] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: tag === 'phone' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const shot = async (name, full = false) => { await page.evaluate(() => document.activeElement?.blur()); return page.screenshot({ path: `${output}/${name}-${tag}.png`, fullPage: full }); };
  const go = async (hash) => { await page.goto(`${base}?lang=zh-Hans#${hash}`); await page.waitForSelector('#main'); };
  const noOverflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await go('/space');
  await page.evaluate(() => localStorage.removeItem('daora-profiles'));

  // 我的空间 · 亲友的盘, empty.
  await go('/space');
  // The once-a-day fortune sheet opens on the first visit; close it so the row is in view.
  if (await page.locator('.space-sheet-close').isVisible()) await page.locator('.space-sheet-close').click();
  await page.locator('.space-kin').scrollIntoViewIfNeeded();
  assert.match(await page.locator('.space-kin h2').innerText(), /亲友的盘/);
  assert.ok(await page.locator('.space-kin .kin-empty').isVisible());
  assert.equal(await page.locator('.space-kin a[href="#/profiles?edit=new"]').count(), 1);
  assert.doesNotMatch(await page.locator('.space-kin').innerText(), BANNED);
  await shot('05-space-kin-empty');

  // The add form: the main birth-entry component.
  await go('/profiles?edit=new');
  const form = page.locator('#profile-form');
  for (const part of ['.birth-date-time', '.birth-gender-options', '#place-picker', '#country-search', 'input[name=unknownTime]', '.welcome-settings', '#birth-clock']) {
    assert.equal(await form.locator(part).count(), 1, `shared field ${part}`);
  }
  assert.equal(await form.locator('input[name=place]:not([type=hidden])').count(), 0, 'no plain text place field');
  assert.equal(await form.locator('input[name=time]').inputValue(), '', 'time does not default to now');
  assert.match(await form.locator('input[name=time] + span').innerText(), /选择出生时间/);
  assert.match(await form.locator('input[name=date] + span').innerText(), /选择出生日期/);
  assert.ok((await form.locator('input[name=gender]').evaluateAll((n) => n.map((x) => getComputedStyle(x).opacity))).every((o) => o === '0'), 'styled sex control, no raw radios');
  assert.equal(await form.locator('[data-consent]').isVisible(), true, 'consent for a non-本人 profile');
  await noOverflow();
  await shot('01-form-empty', true);

  // Overseas city: New York, 22:00 → 北京时间 11:00 next day.
  await form.locator('input[name=name]').fill('示例·陈先生');
  await form.locator('select[name=relation]').selectOption('朋友');
  await form.locator('input[name=date]').fill('1995-01-10');
  await form.locator('input[name=time]').fill('22:00');
  await form.locator('input[name=gender][value="男"]').check({ force: true });
  await choose(page, 'country-search', '美国', /\bUS$/);
  await choose(page, 'city-search', '纽约', /New York.*America\/New_York/);
  await page.waitForFunction(() => /北京时间 11:00/.test(document.querySelector('#birth-clock')?.textContent || ''));
  assert.match(await form.locator('#birth-clock').innerText(), /出生地时间 22:00 · 纽约.*→ 北京时间 11:00 \(UTC\+8\)（次日）/);
  assert.match(await form.locator('#birth-preview').innerText(), /年[\s\S]*月[\s\S]*日[\s\S]*时/);
  await form.locator('[data-consent] input').check();
  await form.locator('#birth-clock').scrollIntoViewIfNeeded();
  await noOverflow();
  await shot('02-form-overseas', true);
  await form.locator('button.primary').click();
  await page.waitForFunction(() => location.hash === '#/profiles' && document.querySelectorAll('.profile-card').length === 1);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-profiles'))[0]);
  assert.equal(stored.timeZone, 'America/New_York');
  assert.equal(stored.birthPlace.countryCode, 'US');
  assert.ok(Number.isFinite(stored.longitude));
  assert.equal(stored.unknownTime, false);

  // Saved friend chart.
  await page.locator('.profile-card a[href*="chart="]').first().click();
  await page.waitForSelector('.person-chart .hero-pillars');
  assert.match(await page.locator('[data-profile-clock]').innerText(), /北京时间 11:00/);
  const chars = await page.locator('.person-chart .hero-pillars .pillar-character').evaluateAll((n) => n.map((x) => getComputedStyle(x).color));
  assert.equal(chars.length, 8);
  assert.ok(chars.every((c) => PHASE_COLOURS.includes(c)));
  assert.doesNotMatch(await page.locator('#main').innerText(), BANNED);
  await shot('03-friend-chart', true);

  // Unknown hour: 不知道出生时辰 leaves out the hour pillar.
  await go('/profiles?edit=new');
  await form.locator('input[name=name]').fill('示例·小C');
  await form.locator('select[name=relation]').selectOption('家人');
  await form.locator('input[name=date]').fill('1993-09-03');
  await form.locator('input[name=gender][value="女"]').check({ force: true });
  await form.locator('input[name=unknownTime]').check();
  assert.equal(await form.locator('input[name=time]').isDisabled(), true);
  assert.match(await form.locator('input[name=time] + span').innerText(), /不知道时辰/);
  await choose(page, 'country-search', '中国', /\bCN$/);
  await choose(page, 'city-search', '上海', /Shanghai.*Asia\/Shanghai/);
  await page.waitForFunction(() => document.querySelector('#birth-preview')?.textContent.includes('年'));
  await form.locator('[data-consent] input').check();
  await shot('04-form-unknown-hour', true);
  await form.locator('button.primary').click();
  await page.waitForFunction(() => document.querySelectorAll('.profile-card').length === 2);
  const second = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-profiles'))[1]);
  assert.equal(second.unknownTime, true);
  assert.equal(second.time, '');
  await page.evaluate((id) => { location.hash = `/profiles?chart=${id}`; }, second.id);
  await page.waitForSelector('.person-chart .hero-pillars');
  assert.equal(await page.locator('.hero-pillar[data-pillar=hour] .pillar-character').evaluateAll((n) => n.filter((x) => x.textContent.trim() && x.textContent.trim() !== '—').length), 0, 'no hour pillar (shown as —, like the main chart)');
  assert.match(await page.locator('[data-profile-clock]').innerText(), /不知道出生时辰/);

  // A third sample, then 我的空间 · 亲友的盘 with cards.
  await page.evaluate(() => {
    const list = JSON.parse(localStorage.getItem('daora-profiles'));
    list.push({ id: 's3', name: '示例·周女士', relation: '伴侣', gender: '女', date: '1991-04-21', time: '07:45', unknownTime: false, place: 'London', placeZh: '伦敦', timeZone: 'Europe/London', longitude: -0.1257, consentAt: '2026-12-01T00:00:00Z' });
    localStorage.setItem('daora-profiles', JSON.stringify(list));
  });
  await go('/space');
  // The once-a-day fortune sheet opens on the first visit; close it so the row is in view.
  if (await page.locator('.space-sheet-close').isVisible()) await page.locator('.space-sheet-close').click();
  await page.locator('.space-kin').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('.space-kin .kin-card').count(), 3);
  assert.equal(await page.locator('.space-kin .kin-card .name-seal').count(), 3);
  assert.equal(await page.locator('.space-kin .kin-card .relation-tag').count(), 3);
  const day = await page.locator('.space-kin .kin-card .pillar-character').evaluateAll((n) => n.map((x) => getComputedStyle(x).color));
  assert.equal(day.length, 3);
  assert.ok(day.every((c) => PHASE_COLOURS.includes(c)), '日主 in its 五行 colour');
  assert.equal(await page.locator('.space-kin a[href="#/hepan"]').count(), 1);
  assert.equal(await page.locator('.bottom-nav > a').count(), 5, 'five tabs: 空间·问·命盘·师傅·我的');
  await noOverflow();
  await shot('06-space-kin');
  await page.locator('.space-kin .kin-card').first().click();
  await page.waitForFunction(() => location.hash.startsWith('#/profiles?chart='));
  await page.waitForSelector('.person-chart');

  assert.deepEqual(errors, []);
  await context.close();
  console.log(`Pass 13.4 checks passed at ${width}px`);
}
await browser.close();
