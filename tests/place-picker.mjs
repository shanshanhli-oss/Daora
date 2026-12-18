import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
const screenshots = process.env.PLACE_SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

async function choose(page, id, query, name, interaction) {
  const input = page.locator('#' + id);
  await input.fill(query);
  const option = page.locator('#' + id + '-list').getByRole('option', { name }).first();
  await option.waitFor();
  return async () => {
    if (interaction === 'keyboard') {
      await input.press('ArrowDown');
      assert.equal(await input.getAttribute('aria-activedescendant'), await option.getAttribute('id'));
      await input.press('Enter');
    } else if (interaction === 'touch') await option.tap();
    else await option.click();
    assert.equal(await input.getAttribute('aria-expanded'), 'false');
  };
}

async function axe(page) {
  const report = await new AxeBuilder({ page }).analyze();
  const serious = report.violations.filter(({ impact }) => ['critical', 'serious'].includes(impact));
  assert.deepEqual(serious.map(({ id, nodes }) => ({ id, selectors: nodes.map(({ target }) => target) })), []);
}

async function birthTime(page, date, clock) {
  await page.locator('[name="date"]').fill(date);
  await page.locator('[name="time"]').fill(clock);
  await page.locator('[name="time"]').blur();
}

try {
  for (const lang of ['zh-Hans', 'en']) {
    for (const width of [390, 1440]) {
      const mobile = width === 390;
      const zh = lang === 'zh-Hans';
      const context = await browser.newContext({
        viewport: { width, height: mobile ? 844 : 900 }, hasTouch: mobile, reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const requested = [];
      page.on('request', (request) => requested.push(request.url()));
      const url = new URL(base);
      url.searchParams.set('lang', lang);
      url.hash = '/welcome?instant=1';
      const shot = async (name) => {
        if (!screenshots || (!zh && !mobile)) return;
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `${screenshots}/${name}-${zh ? 'zh' : 'en'}-${width}.png`, fullPage: true });
      };
      const empty = new URL(url);
      empty.hash += '&state=empty';
      await page.goto(empty.href);
      const form = page.locator('#birth-form');
      await form.waitFor();
      const submit = form.locator('[type="submit"]');
      assert.ok(!requested.some((request) => /\/geo(?:\/|[-.])|places[-.]/.test(request)), 'gazetteer should load on interaction');
      assert.equal(await page.locator('.welcome-settings').getAttribute('open'), null);
      await shot('01-empty');
      await submit.click();
      assert.match(await page.locator('#place-error').innerText(), zh ? /请选择出生地，或输入精确位置/ : /Please choose a place of birth, or enter an exact location/);
      await page.locator('#country-search-list').getByRole('option').first().waitFor();
      assert.ok(await page.locator('#country-search-list').getByRole('option').count() >= 249);

      const interaction = mobile ? 'touch' : 'keyboard';
      const country = await choose(page, 'country-search', zh ? '中国' : 'China', /\bCN$/, interaction);
      await shot('02-country');
      await axe(page);
      await country();
      const province = await choose(page, 'region-search', '辽宁', /Liaoning/, interaction);
      await shot('03-province');
      await province();
      const city = await choose(page, 'city-search', '大连', /Dalian.*Asia\/Shanghai/, interaction);
      await shot('04-city');
      await city();
      await birthTime(page, '1990-06-15', '10:30');
      await form.locator('[name=gender][value=女]').check();
      assert.equal(await form.locator('[name="timeZone"]').inputValue(), 'Asia/Shanghai');
      assert.ok(Math.abs(Number(await form.locator('[name="longitude"]').inputValue()) - 121.6) < 0.02);
      assert.match(await page.locator('#place-summary').innerText(), zh ? /辽宁.*大连.*中国/ : /Liaoning.*Dalian.*China/);
      assert.match(await page.locator('#birth-clock').innerText(), zh ? /北京时间 09:30 \(UTC\+8\)/ : /Beijing time 09:30 \(UTC\+8\)/);
      assert.match(await page.locator('#birth-clock').innerText(), zh ? /当时中国实行夏令时/ : /China observed daylight saving time/);
      assert.equal(await page.locator('.welcome-settings').getAttribute('open'), null);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await shot('05-converted');
      assert.doesNotMatch(await form.innerText(), /能量|energy|\d\s*%|准确率|accuracy/i);
      await axe(page);

      await page.locator('#city-search').fill('zzzzz-no-such-place');
      await page.getByText(zh ? /没有找到。试试拼音/ : /No match yet. Try pinyin/).waitFor();
      await form.locator('[name="unknownTime"]').check();
      assert.equal(await page.locator('#birth-clock').isHidden(), true);
      await form.locator('[name="unknownTime"]').uncheck();

      await submit.click();
      await page.waitForURL(/#\/birth$/);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-platform-v1')).input);
      assert.equal(saved.birthPlace.countryCode, 'CN');
      assert.equal(saved.birthPlace.regionCode, '19');
      assert.equal(saved.birthPlace.cityId, '1814087');
      assert.equal(saved.birthPlace.tz, 'Asia/Shanghai');

      await page.goto(url.href);
      assert.match(await page.locator('#place-summary').innerText(), /大连|Dalian/);
      const uk = await choose(page, 'country-search', zh ? '英国' : 'UK', /\bGB$/, interaction);
      await uk();
      const london = await choose(page, 'city-search', zh ? '伦敦' : 'London', /London.*Europe\/London/, interaction);
      await london();
      await birthTime(page, '1990-06-15', '05:27');
      assert.match(await page.locator('#birth-clock').innerText(), /05:27.*BST, UTC\+1.*12:27 \(UTC\+8\)/);
      if (!zh && mobile) await shot('06-london-converted');

      await page.locator('.exact-place > summary').click();
      await page.locator('#place-lat').fill('51.51');
      await page.locator('#place-lon').fill('-0.12');
      await page.waitForFunction(() => document.querySelector('#place-zone').value === 'Europe/London');
      await page.locator('#place-zone-list option').first().waitFor({ state: 'attached' });
      assert.ok(await page.locator('#place-zone-list option').count() > 300);
      await page.locator('#place-apply').click();
      assert.match(await page.locator('#place-summary').innerText(), zh ? /精确位置/ : /Exact location/);
      assert.match(await page.locator('#birth-clock').innerText(), /BST, UTC\+1.*12:27/);
      assert.equal(await page.locator('.welcome-settings').getAttribute('open'), null);
      const save = page.locator('#birth-form button[type="submit"]');
      await save.click();
      await page.waitForURL(/#\/chart$/);
      const manual = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-platform-v1')).input.birthPlace);
      assert.equal(manual.mode, 'manual');
      assert.equal(manual.lat, 51.51);
      assert.equal(manual.lon, -0.12);
      await context.close();
      console.log(`Place picker passed at ${width}px in ${lang}, including axe.`);
    }
  }

  const legacy = await browser.newPage({ reducedMotion: 'reduce' });
  await legacy.addInitScript(() => {
    localStorage.setItem('daora-platform-v1', JSON.stringify({
      input: {
        name: 'Example · Legacy', date: '1990-01-15', time: '05:27',
        place: 'London', placeZh: '伦敦', timeZone: 'Europe/London', longitude: -0.12574,
      },
    }));
  });
  const legacyUrl = new URL(base);
  legacyUrl.searchParams.set('lang', 'en');
  legacyUrl.hash = '/welcome?instant=1';
  await legacy.goto(legacyUrl.href);
  assert.match(await legacy.locator('#birth-clock').innerText(), /London.*(GMT, )?UTC\+0.*13:27/);
  await legacy.locator('.welcome-settings summary').click();
  await legacy.locator('[name=useTrueSolar]').check();
  assert.match(await legacy.locator('#birth-clock').innerText(), /Local solar time/);
  assert.equal(await legacy.locator('[name=gender]:checked').count(), 0);
  await legacy.locator('[name=gender][value=女]').check();
  await legacy.locator('#birth-form button[type=submit]').click();
  await legacy.waitForURL(/#\/birth$/);
  await legacy.close();
  console.log('Legacy saved birth inputs and the solar-time control passed.');
} finally {
  await browser.close();
}
