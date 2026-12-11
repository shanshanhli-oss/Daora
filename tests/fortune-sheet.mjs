import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const base = process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html';
const output = process.env.FORTUNE_OUTPUT || 'docs/preview-screenshots/journey-v1/fortune';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const frames = [[390, 844], [820, 768], [1024, 768], [1440, 900]];
const levels = ['good', 'normal', 'low'];
const headings = {
  zh: ['宜', '不宜', '留意事项', '三条具体建议'],
  en: ['Favour', 'Go gently on', 'Things to notice', 'Three practical suggestions'],
};

async function freezeEffect(effect) {
  const count = await effect.evaluate(async (svg) => {
    const animations = svg.getAnimations({ subtree: true });
    await Promise.all(animations.map(async (animation) => {
      await animation.ready;
      animation.pause();
      animation.currentTime = 1350;
    }));
    return animations.length;
  });
  assert.ok(count > 0);
}

async function checkGold(page, effect) {
  // The wide-screen 今日运势 stage (and its dim) sits in front of the sky; look at the effect itself, not at what stands in front of it.
  await page.evaluate(() => { const sh = document.querySelector('#space-sheet'); if (sh) sh.style.visibility = 'hidden'; const st = document.createElement('style'); st.id = 'no-dim'; st.textContent = '.space-stage::after{display:none!important}'; document.head.append(st); });
  const before = await effect.screenshot();
  await effect.evaluate((svg) => { svg.style.opacity = '0'; });
  const after = await effect.screenshot();
  await effect.evaluate((svg) => { svg.style.opacity = ''; });
  await page.evaluate(() => { const sh = document.querySelector('#space-sheet'); if (sh) sh.style.visibility = ''; document.getElementById('no-dim')?.remove(); });
  const count = await page.evaluate(async (screenshots) => {
    const [lit, dark] = await Promise.all(screenshots.map(async (source) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + source;
      await img.decode();
      const canvas = new OffscreenCanvas(img.width, img.height);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, img.width, img.height).data;
    }));
    let gold = 0;
    for (let i = 0; i < lit.length; i += 4) {
      if (lit[i] > dark[i] + 24 && lit[i + 1] > dark[i + 1] + 15 && lit[i] > lit[i + 2] + 20) gold++;
    }
    return gold;
  }, [before, after].map((buffer) => buffer.toString('base64')));
  assert.ok(count > 12, `Only ${count} gold pixels`);
}

async function checkChrome(page, day) {
  const clipped = await page.evaluate((level) => {
    const nav = document.querySelector('.bottom-nav');
    const navVisible = nav && getComputedStyle(nav).display !== 'none' && nav.getClientRects().length;
    const bottom = navVisible ? nav.getBoundingClientRect().top : innerHeight;
    const sheetOpen = !document.querySelector('#space-sheet')?.hidden;
    const nodes = [];
    const title = document.querySelector('.space-title');
    if (title && getComputedStyle(title).visibility !== 'hidden' && getComputedStyle(title).opacity !== '0') {
      nodes.push(title);
    }
    for (const node of document.querySelectorAll('.space-chips button, .space-quiet-line')) {
      const style = getComputedStyle(node);
      if (!node || style.visibility === 'hidden' || style.opacity === '0' || style.display === 'none') continue;
      if (sheetOpen && (node.classList.contains('space-draw') || node.classList.contains('space-rhythm') ||
        node.classList.contains('space-quiet-line'))) continue;
      nodes.push(node);
    }
    return nodes.filter((node) => {
      const box = node.getBoundingClientRect();
      return box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > bottom + 1;
    }).map((node) => node.className);
  }, day);
  assert.deepEqual(clipped, []);
}

// Pass 14d: the template 宜/不宜 folds under the 台面 before today's draw; a tap on its line unfolds it.
async function openTemplate(page) {
  const summary = page.locator('#space-sheet .fortune-template > summary');
  if (await summary.count() && !(await page.locator('#space-sheet .fortune-template').evaluate((d) => d.open))) {
    await summary.scrollIntoViewIfNeeded();
    await summary.click();
  }
}

async function checkSheetReachable(page, lang) {
  const sheet = page.locator('#space-sheet');
  const note = sheet.locator('.day-note');
  await openTemplate(page);
  const fade = await sheet.evaluate((node) => node.classList.contains('sheet-overflow'));
  const headings = lang === 'zh'
    ? ['宜', '不宜', '留意事项', '三条具体建议']
    : ['Favour', 'Go gently on', 'Things to notice', 'Three practical suggestions'];
  for (const name of headings) {
    const heading = note.getByRole('heading', { name, exact: true });
    await heading.scrollIntoViewIfNeeded();
    const fully = await heading.evaluate((node) => {
      const panel = document.querySelector('#space-sheet');
      const nav = document.querySelector('.bottom-nav');
      const navVisible = nav && getComputedStyle(nav).display !== 'none' && nav.getClientRects().length;
      const a = node.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      const floor = navVisible ? Math.min(b.bottom, nav.getBoundingClientRect().top) : b.bottom;
      return a.top >= b.top - 2 && a.bottom <= floor + 2 && a.height > 8;
    });
    assert.ok(fully, `${name} is not fully in the open sheet`);
  }
  const last = note.locator('ol > li').last();
  await last.scrollIntoViewIfNeeded();
  const lastVisible = await last.evaluate((node) => {
    const panel = document.querySelector('#space-sheet');
    const a = node.getBoundingClientRect();
    const b = panel.getBoundingClientRect();
    return a.top >= b.top - 2 && a.bottom <= b.bottom + 2;
  });
  assert.ok(lastVisible, 'the last suggestion is not reachable inside the sheet');
  const leftover = await sheet.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop);
  if (leftover > 12) {
    assert.ok(fade, 'a tall sheet should show a scroll fade hint');
    const fadeOpacity = await sheet.evaluate((node) => Number(getComputedStyle(node.querySelector('.sheet-fade')).opacity));
    assert.ok(fadeOpacity > 0.5, 'the scroll fade should be visible before the end');
  }
  const drawVisible = await page.locator('.space-draw').evaluate((node) => getComputedStyle(node).visibility !== 'hidden' && Number(getComputedStyle(node).opacity) > 0.5);
  const rhythmVisible = await page.locator('.space-rhythm').evaluate((node) => getComputedStyle(node).visibility !== 'hidden' && Number(getComputedStyle(node).opacity) > 0.5);
  assert.equal(drawVisible, false, '今日一抽 should be hidden or dimmed while the sheet is open');
  assert.equal(rhythmVisible, false, '今日运势 chip should be hidden or dimmed while the sheet is open');
}

try {
  await mkdir(output, { recursive: true });
  for (const [width, height] of frames) {
    for (const lang of ['zh', 'en']) {
      const context = await browser.newContext({
        viewport: { width, height }, isMobile: width === 390, hasTouch: width === 390,
        timezoneId: 'Europe/London',
      });
      await context.addInitScript(() => localStorage.setItem('daora-tour-seen', 'yes'));
      const page = await context.newPage();
      page.setDefaultTimeout(9000);
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));
      const url = (suffix) => `${base}?lang=${lang === 'zh' ? 'zh-Hans' : 'en'}#/space${suffix}`;
      const sheet = page.locator('#space-sheet');
      const chip = page.locator('.space-rhythm');
      const take = (name) => page.screenshot({ path: join(output, `${name}-${width}-${lang}.png`) });
      for (const day of levels) {
        await page.goto(url('?day=' + day));
        await page.locator(`.space-stage[data-day=${day}]`).waitFor();
        await checkChrome(page, day);
        const effect = page.locator('.fortune-effect');
        if (day !== 'low') {
          await freezeEffect(effect);
          assert.equal(await effect.evaluate((svg) => getComputedStyle(svg).pointerEvents), 'none');
          await checkGold(page, effect);
        }
        if (await sheet.isVisible()) await page.locator('.space-sheet-close').click();
        await chip.click();
        await sheet.waitFor();
        await checkChrome(page, day);
        const panel = await sheet.boundingBox();
        for (const control of await page.locator('.tiba:visible, .bottom-nav:visible').all()) {
          const box = await control.boundingBox();
          if (!box) continue;
          assert.ok(panel.x + panel.width <= box.x + 1 || box.x + box.width <= panel.x + 1 ||
            panel.y + panel.height <= box.y + 1 || box.y + box.height <= panel.y + 1 || await control.evaluate((el) => { /* wide screens: the 今日运势 stage is a modal over a dim; what it overlaps must be covered, not reachable */ const behindStage = (el) => {   if (!matchMedia('(min-width: 701px)').matches) return false;   const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);   return !!top && !el.contains(top) && (top.matches('.space-stage') || !!top.closest('#space-sheet')); }; return behindStage(el); }),
          `${width}px ${lang} ${day}: sheet intersects ${await control.innerText()}`);
        }
        const note = sheet.locator('.day-note');
        await checkSheetReachable(page, lang);
        for (const name of headings[lang]) await note.getByRole('heading', { name, exact: true }).waitFor({ state: 'visible' });
        assert.equal(await note.locator('ol > li').count(), 3);
        assert.deepEqual(await note.locator('ul').evaluateAll((lists) => lists.map((list) => list.children.length)), [2, 2]);
        assert.equal(await note.locator('dt').count(), 3);
        const copy = await note.innerText();
        assert.match(copy, lang === 'zh' ? /示例 · 模板解读.*示例数据/ : /Example · template reading.*Example data/);
        assert.doesNotMatch(copy, /能量|\benergy\b|[%％]|准确|精准|灵验|accuracy|guarantee|凶|祸|灾/u);
        if (day === 'low') {
          assert.ok(await note.locator('.fortune-reminder').isVisible());
          assert.ok(await note.getByRole('link', { name: /师傅|practitioner/ }).isVisible());
        } else {
          await freezeEffect(effect);
          await checkGold(page, effect);
          if (lang === 'zh' && [390, 1024].includes(width)) {
            await take(`sheet-${day}`);
            await page.locator('.space-sheet-close').click();
            await take(day === 'good' ? 'fireworks' : 'sparks');
            await chip.click();
          }
        }
        await note.locator('[data-action=close-rhythm]').click();
        await sheet.waitFor({ state: 'hidden' });
        assert.ok(await chip.evaluate((node) => node === document.activeElement));
      }

      for (const [day, selector] of [['good', '.willow-glow'], ['normal', '.fortune-still']]) {
        await page.goto(url(`?day=${day}&motion=reduce`));
        await page.reload();
        const effect = page.locator('.fortune-effect');
        await effect.waitFor();
        assert.ok(await effect.locator(selector).isVisible());
        assert.equal(await effect.evaluate((svg) => svg.getAnimations({ subtree: true }).length), 0);
      }
      if (width === 390 && lang === 'zh') {
        await context.addInitScript(() => localStorage.setItem('daora-tour-seen', 'yes'));
        const notices = new Set();
        for (const date of [2, 4, 6]) {
          await page.clock.setFixedTime(new Date(`2026-12-0${date}T12:00:00Z`));
          await page.goto(url(''));
          await page.reload();
          assert.equal(await page.locator('.space-stage').getAttribute('data-day'), 'normal');
          if (!(await sheet.isVisible())) await chip.click();
          await openTemplate(page);
          notices.add(await sheet.locator('.fortune-section').filter({ hasText: '留意事项' }).innerText());
        }
        assert.equal(notices.size, 3);
      }
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url('?day=normal'));
      await page.reload();
      await page.locator('.fortune-still').waitFor();
      assert.equal(await page.locator('.fortune-spark:visible').count(), 0);
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log(`Fortune sheets, motion, and chrome passed at ${width}×${height} in zh and en`);
  }
} finally {
  await browser.close();
}
