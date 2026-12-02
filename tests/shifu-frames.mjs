export const cases = [
  ['hub-client', 'hub'],
  ['hub-shifu', 'hub', 'role=shifu'],
  ['precall-1-testing', 'precall', 'demo=testing'],
  ['precall-2-ready-billing', 'precall', 'demo=billing'],
  ['precall-3-failed', 'precall', 'demo=failed'],
  ['room-client', 'room', 'demo=billing&marks=1'],
  ['room-shifu', 'room', 'role=shifu&demo=billing&marks=1'],
  ['media-switcher', 'media', 'demo=billing'],
  ['translation-toggle', 'translation-preview', 'demo=billing'],
  ['annotation-sync', 'annotation', 'role=shifu&demo=billing&marks=1'],
  ['translation-mine', 'translation', 'demo=billing&both=0'],
  ['translation-both', 'translation', 'demo=billing&both=1'],
  ['feedback-1-form', 'feedback'],
  ['feedback-2-statuses', 'feedback-status', 'status=under-review'],
  ['report-1-form-shifu', 'report', 'role=shifu&demo=billing&marks=1'],
  ['report-2-statuses', 'report-status', 'role=shifu&status=restricted'],
  ['report-3-user-notice', 'notice', 'status=reminder'],
  ['consent-settings', 'consent'],
];
export const approvedWidths = {
  'media-switcher': [1440],
  'translation-toggle': [1440],
  'annotation-sync': [1440],
  'translation-mine': [390],
  'translation-both': [390],
  'feedback-2-statuses': [1440],
  'report-2-statuses': [1440],
  'report-3-user-notice': [390],
};

export async function prepareFrame(page, route, query) {
  if (route === 'room' || route === 'annotation') {
    await page.locator('[data-sync]').first().waitFor({ state: 'attached' });
    await page.evaluate((role) => {
      const channel = new BroadcastChannel('daora-shifu-room-sample');
      channel.postMessage({ type: 'pulse', role });
      channel.close();
    }, query.includes('role=shifu') ? 'client' : 'shifu');
    await page.locator('[data-sync="synced"]').first().waitFor({ state: 'attached' });
  }
  if (route === 'room') await page.locator('[data-action="ink-1"]').click();
  if (route === 'translation') {
    await page.locator('.bubbles').evaluate((list) => {
      // Frame the approved excerpt without changing the live conversation history.
      for (const earlier of [...list.children].slice(0, -3)) earlier.hidden = true;
    });
  }
  if (route === 'report') {
    await page.locator('#report-form [name="reason"]').nth(0).check();
    await page.locator('#report-form [name="reason"]').nth(2).check();
  }
  if (route === 'feedback') {
    await page.locator('[name="rating"][value="3"]').check();
    await page.locator('[name="reason"]').first().check();
    await page.locator('[name="reason"]').nth(2).check();
    await page.locator('[name="refund"]').check();
  }
  await page.evaluate(() => document.fonts.ready.then(() => window.scrollTo(0, 0)));
}
