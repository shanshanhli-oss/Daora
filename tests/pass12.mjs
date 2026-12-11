// Pass 12: 树洞 reveal, /birth layout, resting + draggable 葫芦 with stardust and chat,
// layered detailed readings, and the brighter 我的空间 top on phones. Saves stills as it goes.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html';
const output = process.env.PASS12_OUTPUT || 'test-results/p12/stills';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const BANNED = /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|厄运|灾|破财/u;
const box = (locator) => locator.boundingBox();
const centre = (rect) => [rect.x + rect.width / 2, rect.y + rect.height / 2];

async function goldPixels(page, clip, toggle) {
  const withDust = await page.screenshot({ clip });
  await page.evaluate(toggle, true);
  await page.waitForTimeout(60);
  const without = await page.screenshot({ clip });
  await page.evaluate(toggle, false);
  return page.evaluate(async ([a, b]) => {
    const decode = async (encoded) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + encoded;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const [x, y] = await Promise.all([decode(a), decode(b)]);
    let count = 0;
    for (let i = 0; i < x.length; i += 4) if (x[i] > y[i] + 18 && x[i + 1] > y[i + 1] + 10 && x[i] >= x[i + 2]) count += 1;
    return count;
  }, [withDust.toString('base64'), without.toString('base64')]);
}

try {
  for (const width of [390, 1440]) {
    const phone = width === 390;
    const context = await browser.newContext({
      viewport: { width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, timezoneId: 'Europe/London',
    });
    await context.addInitScript(() => {
      if (!sessionStorage.getItem('pass12')) {
        sessionStorage.setItem('pass12', '1');
        localStorage.setItem('daora-tour-seen', 'yes');
      }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.setDefaultTimeout(12000);
    const still = (name, options = {}) => page.screenshot({ path: join(output, `${name}-${width}.png`), ...options });

    // 1. 树洞: emptiness → spark → 符 → words → ask, two different skies.
    await page.goto(base + '?lang=zh-Hans#/transition');
    const scene = page.locator('.treehole');
    const stages = [];
    for (const [stage, label] of [['void', '1-void'], ['spark', '2-spark'], ['seal', '3-seal'], ['words', '4-words'], ['ask', '5-ask']]) {
      await page.waitForFunction((name) => document.querySelector('.treehole')?.dataset.stage === name, stage, { timeout: 9000 });
      await page.waitForTimeout(stage === 'words' ? 1700 : stage === 'seal' ? 1300 : stage === 'ask' ? 2600 : stage === 'void' ? 60 : 450);
      stages.push(stage);
      await still(`treehole-${label}`);
    }
    assert.deepEqual(stages, ['void', 'spark', 'seal', 'words', 'ask']);
    const skies = await page.evaluate(() => [...document.querySelectorAll('.th-sky')].map((node) => ({
      image: getComputedStyle(node).backgroundImage, opacity: Number(getComputedStyle(node).opacity),
    })));
    assert.match(skies[0].image, /bg-ink-peak/);
    assert.match(skies[1].image, /bg-ink-stars/);
    assert.ok(skies[1].opacity > 0.9 && skies[0].opacity < 0.1, 'ask screen uses the starry night, not the mist');
    assert.equal(await page.locator('.th-fu path').count() > 8, true);
    const prompt = page.locator('.th-prompt');
    const firstPrompt = await prompt.innerText();
    await page.waitForFunction((text) => (document.querySelector('.th-prompt')?.textContent ?? text) !== text, firstPrompt, { timeout: 5000 });
    assert.deepEqual(await page.locator('[data-topic]').allInnerTexts(), ['感情', '工作', '家人', '今天']);
    await page.locator('[data-topic="work"]').click();
    assert.equal(await page.locator('[data-topic="work"]').getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('#treehole-input').inputValue(), /^工作上/);
    const input = await box(page.locator('#treehole-input'));
    const hulu = await box(page.locator('.th-hulu'));
    assert.ok(hulu.y < input.y + input.height + 70 && hulu.x < input.x + input.width, '葫芦 sits beside the input');
    await page.locator('#treehole-input').fill('工作上让我在意的是，节奏有点乱。');
    await page.locator('.th-hulu').click();
    await page.locator('.hulu-chat:not([hidden])').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#treehole-form button[type="submit"]').click();
    await page.locator('.th-received:not([hidden])').waitFor();
    assert.match(await page.evaluate(() => localStorage.getItem('daora-treehole')), /节奏有点乱/);
    assert.doesNotMatch(await page.locator('main').innerText(), BANNED);
    await still('treehole-6-received');

    // 2. /birth: statement and 星盘 on one screen; tap the chart to enter 我的空间.
    await page.goto(base + '?lang=zh-Hans#/welcome');
    await page.locator('[data-preset="lin"]').click();
    await page.locator('#birth-form button[type="submit"]').click();
    await page.waitForURL('**#/birth');
    const statement = page.locator('.birth-statement');
    await page.waitForFunction(() => document.querySelector('.birth-statement')?.textContent.length > 4);
    const early = (await statement.textContent()).length;
    await page.waitForTimeout(500);
    assert.ok((await statement.textContent()).length > early, 'statement types out');
    await page.locator('.birth-page[data-typed="done"]').waitFor({ timeout: 12000 });
    assert.equal(await page.locator('.birth-title').innerText(), '你的生命为什么这样形成');
    const copy = await box(page.locator('.birth-copy'));
    const chart = await box(page.locator('a.birth-chart'));
    if (phone) assert.ok(copy.y + copy.height <= chart.y + 1, 'phone: text above chart');
    else assert.ok(copy.x + copy.width <= chart.x + 1 && copy.y < chart.y + chart.height, 'desktop: text left of chart');
    assert.ok(chart.y + chart.height <= (phone ? 844 : 900) + 1, 'birth page fits on one screen');
    assert.match(await page.locator('.birth-star').getAttribute('aria-label'), /示例·林小姐/);
    await still('birth');
    await page.locator('a.birth-chart').click();
    await page.waitForURL('**#/space');

    // 3. 我的空间: 葫芦 rests bottom-right, stays put on hover, sparkles with stardust.
    await page.evaluate(() => { location.hash = '/space?day=normal'; });
    await page.locator('.space-guide[data-hulu-float] summary').waitFor();
    await page.waitForTimeout(900);
    const summary = page.locator('.space-guide summary');
    const rest = await box(summary);
    assert.ok(rest.x + rest.width > width - 90 && rest.y > (phone ? 844 : 900) * 0.45, `${width}: resting bottom-right`);
    const sign = page.locator('[data-feature="ritual"]');
    if (phone) await sign.tap();
    else {
      // Wide screens: the first-visit 今日运势 stage is modal over a dim; close it before reaching the sign behind it.
      if (await page.locator('#space-sheet').waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false)) { await page.locator('.space-sheet-close').click(); await page.locator('#space-sheet').waitFor({ state: 'hidden' }); await page.waitForTimeout(400); }
      await sign.hover();
    }
    await page.waitForTimeout(900);
    const after = await box(summary);
    assert.ok(Math.abs(after.x - rest.x) < 2 && Math.abs(after.y - rest.y) < 2, 'resting 葫芦 does not wander');
    await page.locator('[data-action="space-close"]').click({ force: true }).catch(() => {});
    await page.keyboard.press('Escape');
    const dust = page.locator('canvas.hulu-dust');
    await page.waitForFunction(() => Number(document.querySelector('canvas.hulu-dust')?.dataset.particles) > 5);
    assert.equal(await dust.getAttribute('data-dust'), 'live');
    const area = await box(summary);
    const clip = { x: Math.max(0, area.x - 60), y: Math.max(0, area.y - 80), width: Math.min(area.width + 120, width - Math.max(0, area.x - 60)), height: area.height + 100 };
    const gold = await goldPixels(page, clip, (hide) => { document.querySelector('canvas.hulu-dust').style.opacity = hide ? '0' : ''; });
    assert.ok(gold > 8, `${width}: only ${gold} stardust pixels`);
    await page.screenshot({ path: join(output, `hulu-stardust-${width}.png`), clip });
    if (phone) await still('space-top', { clip: { x: 0, y: 0, width: 390, height: 420 } });
    if (phone) {
      const light = await page.evaluate(async () => {
        const stage = document.querySelector('.space-stage');
        return getComputedStyle(stage).backgroundBlendMode;
      });
      assert.match(light, /screen/);
    }

    // 4. 葫芦 chat: local, context-aware answers.
    await summary.click();
    const chat = page.locator('.hulu-chat:not([hidden])');
    await chat.waitFor();
    assert.match(await chat.innerText(), /本地示例回答/);
    await chat.locator('.hulu-chips button').first().click();
    const last = () => chat.locator('.hulu-msg[data-from="hulu"]').last();
    await page.waitForFunction(() => document.querySelectorAll('.hulu-msg[data-from="hulu"]').length >= 2);
    assert.equal(await last().getAttribute('data-intent'), 'wuxing');
    assert.match(await last().innerText(), /示例·林小姐.*金/s);
    for (const [question, intent, pattern] of [['今天运气怎么样', 'today', /今日日干属/], ['这里是什么意思', 'here', /我的空间/]]) {
      await chat.locator('#hulu-input').fill(question);
      await chat.locator('.hulu-form button').click();
      await page.waitForFunction((name) => [...document.querySelectorAll('.hulu-msg[data-from="hulu"]')].at(-1)?.dataset.intent === name, intent);
      assert.match(await last().innerText(), pattern);
    }
    assert.ok(await chat.locator('[data-hulu="tour"]').isVisible());
    assert.doesNotMatch(await chat.innerText(), BANNED);
    await still('hulu-chat');
    await page.keyboard.press('Escape');
    await page.locator('.hulu-chat').waitFor({ state: 'hidden' });
    assert.ok(await summary.evaluate((node) => node === document.activeElement));

    // 5. Drag the 葫芦; the spot is remembered after a reload.
    const start = await box(summary);
    const [sx, sy] = centre(start);
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx - 60, sy - 80, { steps: 6 });
    await page.mouse.move(sx - 120, sy - 220, { steps: 6 });
    await page.mouse.up();
    const moved = await box(summary);
    assert.ok(Math.hypot(moved.x - start.x, moved.y - start.y) > 150, 'dragging moves the 葫芦');
    assert.equal(await page.locator('.hulu-chat:not([hidden])').count(), 0, 'a drag does not open the chat');
    const stored = JSON.parse(await page.evaluate(() => localStorage.getItem('daora-hulu-pos')));
    assert.ok(stored.right > 0 && stored.bottom > 0);
    await page.reload();
    await page.locator('.space-guide[data-hulu-placed="saved"] summary').waitFor();
    const reloaded = await box(page.locator('.space-guide summary'));
    assert.ok(Math.abs(reloaded.x - moved.x) < 3 && Math.abs(reloaded.y - moved.y) < 3, 'position persists');
    await page.evaluate(() => localStorage.removeItem('daora-hulu-pos'));

    // 6. Reduced motion: still glints, no animation loop.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('canvas.hulu-dust')?.dataset.dust === 'still');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.space-guide summary img')).animationName), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    // 7. Layered detailed readings everywhere.
    const checkDetail = async (kind, name) => {
      const detail = page.locator(`.detail-reading[data-detail="${kind}"]`);
      await detail.waitFor();
      assert.ok((await detail.locator('.detail-overview').innerText()).length > 10);
      assert.deepEqual(await detail.locator('.detail-section h3').allInnerTexts(), ['事业', '感情', '健康', '财运', '人际']);
      for (const field of ['.detail-basis', '.detail-body', '.detail-advice']) {
        const texts = await detail.locator(field).allInnerTexts();
        assert.equal(texts.length, 5);
        assert.ok(texts.every((text) => text.trim().length > 6), `${kind} ${field} filled`);
        assert.equal(new Set(texts).size, 5, `${kind} ${field} unique`);
      }
      assert.doesNotMatch(await detail.innerText(), BANNED);
      await detail.scrollIntoViewIfNeeded();
      const overlays = '.bottom-nav, [data-hulu-float], canvas.hulu-dust, #platform > .top';
      await page.evaluate((selector) => document.querySelectorAll(selector).forEach((node) => { node.style.visibility = 'hidden'; }), overlays);
      if (name) await detail.screenshot({ path: join(output, `${name}-${width}.png`) });
      await page.evaluate((selector) => document.querySelectorAll(selector).forEach((node) => { node.style.visibility = ''; }), overlays);
    };
    await page.evaluate(() => { location.hash = '/chart'; });
    await page.locator('[data-tab="reading"]').click();
    await page.locator('[data-reading="3"]').click();
    await checkDetail('bazi', 'detail-bazi');
    assert.match(await page.locator('.detail-reading[data-detail="bazi"] .detail-basis').first().innerText(), /月干/);

    await page.evaluate(() => { location.hash = '/ask?view=entry'; });
    await page.locator('[data-action="open-tool"]').click();
    await page.locator('[name="question"]').fill('工作上该怎样安排？');
    await page.locator('#question-form button').click();
    for (const value of [7, 7, 9, 8, 8, 8]) await page.locator(`[data-line="${value}"]`).click();
    await page.locator('[data-action="finish-cast"]').click();
    await page.waitForURL('**#/ask/hexagram');
    await page.evaluate(() => { location.hash = '/ask/reading'; });
    await checkDetail('liuyao', 'detail-liuyao');

    await page.evaluate(() => { location.hash = '/divination?view=tool'; });
    await page.locator('[data-action="meihua-numbers"]').click();
    await page.locator('#number-form input[name="first"]').fill('2');
    await page.locator('#number-form input[name="second"]').fill('6');
    await page.locator('#number-form button').click();
    await checkDetail('meihua');

    await page.evaluate(() => {
      const now = new Date();
      const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
      localStorage.setItem('daora-lot-today', JSON.stringify({ date, no: 12, question: '' }));
      location.hash = '/divination?view=lot-reading';
    });
    await checkDetail('lot', 'detail-lot');
    assert.equal(await page.locator('.lot-reading dl').count(), 0, 'old guidance list replaced by the detail');

    assert.deepEqual(errors, []);
    await context.close();
    console.log(`Pass 12 checks passed at ${width}px`);
  }
} finally {
  await browser.close();
}
