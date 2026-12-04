import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

try {
  for (const [lang, legend, female, male] of [
    ['zh-Hans', '性别', '女', '男'],
    ['en', 'Sex (for the chart)', 'Female', 'Male'],
  ]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await page.goto(base + '?lang=' + lang + '#/welcome?state=filled');
    const form = page.locator('#birth-form');
    const group = form.getByRole('group', { name: legend, exact: true });
    const submit = form.getByRole('button', { name: /进入我的空间|Enter My Space|保存生辰|Save birth details/ });
    const error = group.locator('#birth-gender-error');
    const sameDate = await form.locator('[name=date]').inputValue();
    assert.equal(await group.locator('input[required]').count(), 2);
    assert.equal(await group.locator('xpath=ancestor::details').count(), 0);
    assert.ok(await group.getByRole('radio', { name: male, exact: true }).isVisible());

    // Use the built-in synthetic sample while exercising the missing-choice path.
    await group.locator('input').evaluateAll((inputs) => inputs.forEach((input) => { input.checked = false; }));
    assert.equal(await error.textContent(), '');
    await submit.click();
    assert.match(await error.textContent(), /请先选择男或女|Please choose Male or Female/);
    assert.match(page.url(), /#\/welcome/);

    for (const [label, value, forward, pillar] of [[female, '女', false, '辛巳'], [male, '男', true, '癸未']]) {
      await group.getByRole('radio', { name: label, exact: true }).check();
      assert.equal(await error.textContent(), '');
      assert.equal(await form.locator('[name=date]').inputValue(), sameDate);
      await submit.click();
      await page.waitForURL((url) => ['#/birth', '#/chart'].includes(url.hash));
      await page.evaluate(() => { location.hash = '/chart'; });
      await page.locator('[data-tab=cycles]').click();
      const first = page.locator('.cycle-card strong').first();
      await first.waitFor();
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('daora-platform-v1')));
      assert.equal(saved.input.gender, value);
      assert.equal(saved.result.chart.luck.forward, forward);
      assert.equal(saved.result.chart.luck.cycles[0].ganZhi, pillar);
      if (lang === 'zh-Hans') assert.equal(await first.innerText(), pillar);
      await page.locator('.chart-utilities a[href="#/welcome"]').click();
      assert.ok(await group.getByRole('radio', { name: label, exact: true }).isChecked());
    }
    await page.close();
  }
  console.log('Birth sex validation, saving and cycle direction passed in Chinese and English.');
} finally {
  await browser.close();
}
