import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import lighthouse from 'lighthouse';

const directory = await mkdtemp(join(tmpdir(), 'daora-lighthouse-'));
const port = Number(process.env.LIGHTHOUSE_PORT || 9231);
const base = process.env.PLATFORM_URL || 'http://127.0.0.1:4173/Daora/platform.html';
let context;
try {
  context = await chromium.launchPersistentContext(directory, {
    executablePath: process.env.CHROME_PATH, headless: true, args: [`--remote-debugging-port=${port}`],
  });
  const page = context.pages()[0];
  await page.goto(base + '?lang=en#/welcome');
  await page.locator('[data-preset="lin"]').click();
  await page.locator('#birth-form button[type=submit]').click();
  await page.waitForURL('**#/world');
  for (const route of ['/', '/space', '/chart']) {
    const report = await lighthouse(base + '?lang=en#' + route, {
      port, logLevel: 'error', onlyCategories: ['performance'], disableStorageReset: true,
    });
    if (!report?.lhr.categories.performance || report.lhr.runtimeError) {
      throw new Error(report?.lhr.runtimeError?.message || `No Lighthouse result for ${route}`);
    }
    console.log(`${route} · mobile performance ${Math.round(report.lhr.categories.performance.score * 100)}`);
  }
} finally {
  await context?.close();
  await rm(directory, { recursive: true, force: true });
}
