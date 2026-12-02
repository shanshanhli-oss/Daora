import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { chromium } from 'playwright';
import { prepareFrame } from './shifu-frames.mjs';

const design = 'docs/design/journey-v1/design';
const output = process.env.JOURNEY_FRAME_OUTPUT || 'docs/preview-screenshots/journey-v1';
const base = new URL(process.env.PLATFORM_URL || 'http://127.0.0.1:5181/platform.html');
const space = 'my-space-room-v3';
const flow = space + '/yishi-yiwen-flow';
const landscape = 'opening-page/v3-landscape';
const frames = [];
const image = /\.(?:jpg|png)$/;
const stem = (file) => basename(file, extname(file));
function add(step, approved, route, setup = '', lang = /-en[.-]/.test(approved) ? 'en' : 'zh-Hans') {
  const width = /(?:390|mobile)/.test(approved) ? 390 : 1440;
  const url = new URL(base);
  if (step === '08') url.pathname = url.pathname.replace('platform.html', 'shifu.html');
  url.searchParams.set('lang', lang);
  url.hash = route;
  frames.push({
    step, label: stem(approved), approved, capture: step + '__' + stem(approved) + '.png',
    url: url.pathname + url.search + url.hash, viewport: { width, height: width === 390 ? 844 : 900 }, setup,
  });
}
async function collection(folder, classify) {
  for (const file of (await readdir(join(design, folder))).filter((entry) => image.test(entry)).sort()) {
    const args = classify(file);
    if (args) add(args[0], folder + '/' + file, ...args.slice(1));
  }
}
await collection(landscape, (file) => file.startsWith('s1-') ? ['01', '/'] : null);
await collection('opening-page/v2d-bagua', (file) => file.startsWith('v2d-') ? ['01', '/'] : null);
await collection(landscape + '/transition-v3', (file) => {
  const phase = stem(file).replace('still-', '');
  return ['02', phase === 'welcome' ? '/welcome?state=empty' : phase === 'idle' ? '/' : '/transition?frame=' + phase];
});
await collection('welcome/refined-a/stills', (file) => {
  const match = stem(file).match(/^(desktop|mobile)-(en|zh)-(statement|empty|filled|error|unknown-time)$/);
  return match ? ['03', '/welcome?state=' + match[3].replace('-time', ''), '', match[2] === 'en' ? 'en' : 'zh-Hans'] : null;
});
await collection('new-world/stills', (file) => ['04', '/world?scene=' + file.split('-')[1]]);
await collection(space + '/dir-c', (file) => {
  if (/^tour/.test(file)) return ['05', '/space?tour=' + (file.match(/^tour-([123])/)?.[1] || '1')];
  if (/^low/.test(file)) return ['05', '/space?day=low', 'low'];
  if (/^good/.test(file)) return ['05', '/space?day=good' + (file.includes('reduced') ? '&motion=reduce' : '')];
  if (file.startsWith('wuxing')) return ['05', '/space?wuxing=' + (file.includes('-a-') ? 'a' : 'b')];
  return ['05', '/space' + (/home-1440|intro|overview/.test(file) ? '?intro=divination' : '')];
});
await collection(space + '/entry-screens', (file) => {
  const index = Number(file.match(/^entry-([1-5])/)?.[1]);
  return index ? ['06', ['','/ask','/chart','/divination','/tongling','/ritual'][index]] : null;
});
await collection(flow, (file) => {
  if (/^masters-directory/.test(file)) return ['07', '/masters'];
  if (/^master-card/.test(file)) return ['07', '/masters', 'master'];
  if (/^cast/.test(file)) return ['06a', '/ask/cast', file.includes('keyframe') ? 'cast:' + file.match(/(\d)\.jpg$/)[1] : 'cast'];
  const step = Number(file.match(/^step-(\d)/)?.[1]);
  return step ? [step === 5 ? '07' : '06a', ['/ask?view=tool','/ask/cast','/ask/hexagram','/ask/reading','/ask/masters'][step - 1], step === 1 ? 'question' : step === 2 ? 'cast' : 'hexagram'] : null;
});
await collection(flow + '/bianyao', () => ['06a', '/ask/hexagram', 'moving']);
await collection('mingpan-v2', (file) => {
  const tab = file.match(/^mingpan-v2-(chart|readings|flow|nearjie|clockchange|ukclock|nohour)/)?.[1];
  if (!tab) return null;
  return ['06b', tab === 'clockchange' ? '/welcome?instant=1' : '/chart', ['chart', tab, file].join(':')];
});
await collection('masters-everywhere', (file) => {
  const routes = {
    '2': '/divination?result=1', '3': '/tongling?after=1', '4': '/ritual?done=1',
    '5a': '/space?draw=1', '5b': '/space?day=good', '6': '/world?scene=butterfly',
    '7': '/me', '8a': '/space', '8b': '/chart', '8c': '/space',
    directory: '/masters?shushu=六爻&topic=抉择&from=ask&ref=11',
    entry: '/masters', overview: '/masters',
  };
  const key = file.split('-')[0].replace('.png', '');
  return routes[key] ? ['06c', routes[key], key === '7' ? 'history' : key === '8b' ? 'chart:chart:' : ''] : null;
});

for (const width of [1440, 390]) {
  add('08', '../../shifu-room-v1/hub-client-' + width + '.png', 'hub', 'shifu:hub');
  for (const role of ['client', 'shifu']) {
    const location = width === 390 ? 'mobile' : 'desktop';
    add('08', `../../shifu-room-v1/room-${location}-${role}-${width}.png`, 'room', 'shifu:room:' + role);
    const frame = frames.at(-1);
    const url = new URL(frame.url, base);
    url.searchParams.set('role', role);
    url.searchParams.set('demo', 'billing');
    url.searchParams.set('marks', '1');
    frame.url = url.pathname + url.search + url.hash;
  }
}

const dimensionsScript = `import json,sys
from PIL import Image
print(json.dumps([Image.open(name).size for name in json.load(sys.stdin)]))`;
const dimensions = JSON.parse(execFileSync('python3', ['-c', dimensionsScript], {
  input: JSON.stringify(frames.map((frame) => join(design, frame.approved))),
}));

const action = (page, name) => page.locator(`[data-action="${name}"]`);
const go = (page, route) => page.evaluate((hash) => { location.hash = hash; }, route);
async function waitRoute(page, route) {
  await page.waitForFunction((path) => document.querySelector('#platform')?.dataset.route === path, route.split('?')[0]);
}
async function setupFrame(page, frame) {
  const route = new URL(frame.url, base).hash.slice(1);
  await page.goto(new URL(frame.url, base).href);
  if (frame.setup.startsWith('shifu:')) {
    const [, screen] = frame.setup.split(':');
    await prepareFrame(page, screen, new URL(page.url()).search);
    return;
  }
  await waitRoute(page, route);
  if (frame.setup === 'low') await action(page, 'rhythm').first().click();
  if (frame.setup === 'master') await action(page, 'master-detail').first().click();
  if (['hexagram', 'moving', 'question', 'history'].includes(frame.setup) || frame.setup.startsWith('cast')) {
    await go(page, '/ask?view=tool');
    await waitRoute(page, '/ask');
    await page.locator('[name="question"]').fill('下个月想换一份工作，现在动合适吗？');
    if (frame.setup === 'question') return;
    await page.locator('#question-form button').click();
    const values = [7, 7, frame.setup === 'moving' ? 9 : 7, 8, 8, 8];
    for (const line of frame.setup.startsWith('cast') ? values.slice(0, 3) : values) {
      await page.locator(`[data-line="${line}"]`).click();
    }
    if (frame.setup.startsWith('cast')) {
      const keyframe = Number(frame.setup.split(':')[1]);
      if (keyframe) {
        await action(page, 'coin').click();
        await page.locator('.coins span').first().evaluate((coin, position) => {
          for (const node of coin.parentElement.children) {
            for (const animation of node.getAnimations()) {
              animation.pause();
              animation.currentTime = position;
            }
          }
        }, [0, 35, 230, 490, 620][keyframe]);
      }
      return;
    }
    await action(page, 'finish-cast').click();
    await waitRoute(page, '/ask/hexagram');
    if (frame.setup === 'history') {
      await go(page, '/ask/reading');
      await action(page, 'save-reading').click();
      await waitRoute(page, '/me');
    } else {
      await go(page, route);
      await waitRoute(page, route);
    }
  }
  if (frame.setup.startsWith('chart:')) {
    const [, tab, file] = frame.setup.split(':');
    await go(page, '/welcome?instant=1');
    await page.locator(`[data-preset="${tab === 'nearjie' ? 'chen' : 'lin'}"]`).click();
    if (tab === 'nohour') await page.locator('[name="unknownTime"]').check();
    if (['clockchange', 'ukclock'].includes(tab)) {
      await page.locator('[name="date"]').fill(tab === 'ukclock' ? '2000-06-20' : file.includes('missing') ? '2026-03-29' : '2026-10-25');
      await page.locator('[name="time"]').fill(tab === 'ukclock' ? '00:30' : '01:30');
      await page.locator('#country-search').fill('UK');
      await page.locator('#country-search-list [role="option"]').first().click();
      await page.locator('#city-search').fill('London');
      await page.getByRole('option', { name: /Europe\/London$/ }).first().click();
      if (tab === 'clockchange') {
        await page.locator('#clock-settings p').waitFor();
        return;
      }
    }
    await page.locator('#birth-form button[type="submit"]').click();
    await waitRoute(page, '/world');
    await go(page, route);
    await waitRoute(page, route);
    if (tab === 'readings') await page.locator('[data-tab="reading"]').click();
    if (tab === 'readings' && file.includes('-L3')) await page.locator('[data-reading="3"]').click();
    if (tab === 'flow') await page.locator('[data-tab="cycles"]').click();
    if (tab === 'nearjie' && file.includes('expanded')) await action(page, 'alternate').click();
    if (file.includes('params-open')) await page.locator('.chart-page details summary').last().click();
  }
}

const mockGeometry = {
  '05__home-1440.png': [space + '/src/html/c-home-1440.html', [
    ['.tiba .v', '.tiba .v'], ['.intro', '.space-intro'], ['.intro .btn', '.space-intro .button'],
  ]],
  '05__home-mobile-390.png': [space + '/src/html/c-home-mobile-390.html', [
    ['.tiba .v', '.tiba .v'], ['.chip:has(.wxdot)', '.space-element'],
    ['.chip:has(svg[width="58"])', '.space-draw'], ['.chip:has(svg[width="56"])', '.space-rhythm'], ['.tabs', '.bottom-nav'],
  ]],
  '06__entry-1-yishi-yiwen-lake-1440.png': [space + '/src/html/entry-1-yishi-yiwen-lake.html', [
    ['.btn', '.entry-cta'], ['.chip', '.wayfinding .quiet'],
  ]],
  '06a__step-1-question-1440.png': [space + '/src/html/flow1.html', [
    ['.panel', '.flow-content'], ['.panel .btn:last-of-type', '#question-form .primary'],
  ]],
  '06a__step-2-cast-1440.png': [space + '/src/html/flow2.html', [
    ['.panel', '.cast-panel'], ['.btn', '.cast-desk .primary'],
  ]],
  '06a__step-4-ai-reading-1440.png': [space + '/src/html/flow4.html', [
    ['.panel', '.ai-card'], ['.panel .btn', '.ai-card .actions > :is(.button,button)'],
  ]],
  '06a__step-3-hexagram-1440.png': [space + '/src/html/flow3.html', [
    ['.steps', '.flow-steps'], ['.panel', '.hexagram-reading'], ['.panel .btn', '.hexagram-reading > .primary'],
  ]],
};
const measured = [];
async function boxes(page, selectors) {
  return page.evaluate((selectors) => selectors.map((selector) =>
    [...document.querySelectorAll(selector)].map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [x, y, width, height].map((value) => Math.round(value * 10) / 10);
    })), selectors);
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  for (const [index, frame] of frames.entries()) {
    const castFrame = frame.setup.startsWith('cast:');
    const context = await browser.newContext({ viewport: frame.viewport, reducedMotion: castFrame ? 'no-preference' : 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    await setupFrame(page, frame);
    await page.evaluate(() => document.fonts.ready.then(() => window.scrollTo(0, 0)));
    await page.screenshot({
      path: join(output, frame.capture),
      animations: castFrame ? 'allow' : 'disabled',
      fullPage: dimensions[index][1] > frame.viewport.height * 1.2,
    });

    const geometry = mockGeometry[frame.capture];
    if (geometry) {
      const [mockPath, pairs] = geometry;
      const application = await boxes(page, pairs.map(([, selector]) => selector));
      const mock = await context.newPage();
      await mock.goto(new URL('/' + join(design, mockPath), base).href);
      await mock.evaluate(() => document.fonts.ready);
      const reference = await boxes(mock, pairs.map(([selector]) => selector));
      measured.push({ capture: frame.capture, mockPath, viewport: frame.viewport, comparisons: pairs.map(([referenceSelector, applicationSelector], i) => ({
        referenceSelector, applicationSelector, reference: reference[i], application: application[i],
      })) });
      await mock.close();
    }
    console.log(frame.capture);
    await context.close();
  }
  const map = frames.map(({ setup: _setup, ...frame }) => frame);
  assert.equal(new Set(map.map(({ capture }) => capture)).size, map.length);
  await writeFile(join(output, 'map.json'), JSON.stringify(map, null, 2) + '\n');
  await writeFile(join(output, 'geometry-diff.json'), JSON.stringify(measured, null, 2) + '\n');
  execFileSync('python3', ['tests/journey-contact-sheet.py', design, output]);
  await mkdir(join(output, 'motion'), { recursive: true });
  for (const [name, route, interact] of [
    ['welcome', '/', async (page) => { await page.waitForTimeout(1800); await page.locator('.bagua-wrap').hover(); }],
    ['transition', '/transition', async () => {}],
    ['low-day', '/space?day=low', async (page) => { await page.locator('.journey-guide summary').hover(); await page.waitForTimeout(1200); await action(page, 'rhythm').first().click(); }],
  ]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: join(output, 'motion'), size: { width: 960, height: 600 } } });
    const page = await context.newPage();
    const url = new URL(base);
    url.searchParams.set('lang', 'zh-Hans');
    url.hash = route;
    await page.goto(url.href);
    const start = Date.now();
    await interact(page);
    await page.waitForTimeout(Math.max(0, 5900 - (Date.now() - start)));
    const video = page.video();
    await context.close();
    await video.saveAs(join(output, 'motion', name + '.webm'));
    await video.delete();
  }
  execFileSync('python3', ['tests/journey-motion-gif.py', process.env.JOURNEY_FFMPEG || 'ffmpeg', join(output, 'motion')]);
  console.log(`Captured ${frames.length} approved-frame comparisons and three motion recordings.`);
} finally {
  await browser.close();
}
