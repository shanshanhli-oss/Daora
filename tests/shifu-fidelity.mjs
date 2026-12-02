import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { approvedWidths, cases, prepareFrame } from './shifu-frames.mjs';

const base = process.env.SHIFU_URL || 'http://127.0.0.1:4173/shifu.html';
const mockBase = new URL('/docs/design/shifu-room-v1/src/html/', base);
const output = process.argv[2] || '/tmp/shifu-fidelity';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const frames = {};
await mkdir(output, { recursive: true });

function measure(mock) {
  const selectors = mock
    ? 'h1,h2,h3,.h1,.h2,.h3,.bt .h,.btn,.cap,.seg > span,.cbx,.stt,.timer b,b,.mh2 span,.rh .who'
    : 'h1,h2,h3,button,legend,.choice,.pillar-glyph > span:first-child,.cycles b,.consent-card .switch > span,.top [data-clock],.privacy-app-bar > span,.top-title';
  return [...document.querySelectorAll(selectors)].flatMap((element) => {
    if (!element.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) return [];
    const body = ['H1', 'H2', 'H3', 'LEGEND'].includes(element.tagName) ||
      element.matches('.h1,.h2,.h3,.bt .h,.cap,.stt,.top-title');
    const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    const textRange = document.createRange();
    if (body && textNode) textRange.selectNodeContents(textNode);
    const { x, y, width, height } = body && textNode ? textRange.getBoundingClientRect() : element.getBoundingClientRect();
    if (x >= innerWidth || y >= innerHeight || x + width <= 0 || y + height <= 0) return [];
    const text = (body && textNode ? textNode.textContent : element.innerText)?.trim();
    if (!text) return [];
    const { fontSize, fontWeight, color } = getComputedStyle(element);
    return [{ text, x, y, width, height, fontSize: parseFloat(fontSize), fontWeight, color }];
  });
}

const normalized = (text) => text.replace(/\s+/g, '');
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

try {
  for (const [name, route, query = ''] of cases) {
    for (const width of approvedWidths[name] ?? [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const frame = route === 'room'
        ? `room-${width === 390 ? 'mobile' : 'desktop'}-${name.slice(5)}-${width}`
        : `${name}-${width}`;
      await page.goto(new URL(`${frame}.html`, mockBase).href);
      await page.evaluate(() => document.fonts.ready);
      const expected = await page.evaluate(measure, true);
      await page.clock.setFixedTime(new Date('2026-11-28T19:42:32Z'));
      await page.goto(`${base}?lang=zh-Hans&${query}#${route}`);
      await prepareFrame(page, route, query);
      const actual = await page.evaluate(measure, false);
      const pairs = expected.map((reference) => {
        const key = normalized(reference.text);
        const candidates = actual.filter(({ text }) => {
          const value = normalized(text);
          return value === key || (key.length > 1 && value.startsWith(key));
        }).sort((a, b) => distance(reference, a) - distance(reference, b));
        const match = candidates[0];
        const delta = match && Object.fromEntries(
          ['x', 'y', 'width', 'height', 'fontSize'].map((property) => [property, Math.round((match[property] - reference[property]) * 10) / 10]),
        );
        return { reference, match: match ?? null, delta: delta ?? null };
      });
      await page.screenshot({ path: `${output}/${frame}.png` });
      frames[frame] = pairs;
      await context.close();
    }
  }
  await writeFile(`${output}/geometry.json`, JSON.stringify(frames, null, 2));
} finally {
  await browser.close();
}
