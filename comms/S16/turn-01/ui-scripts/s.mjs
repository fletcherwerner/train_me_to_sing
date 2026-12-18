import { chromium } from 'playwright';
import { appUrl } from '../../../../harness/lib/app-url.mjs';
const base = await appUrl();
const out = 'comms/S16/turn-01/screenshots/';
const b = await chromium.launch();
for (const [n, w, h] of [['laptop', 1280, 800], ['iphone', 393, 852]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true });
  const p = await c.newPage();
  await p.addInitScript(() => {
    if (!localStorage.getItem('tmts.v1'))
      localStorage.setItem('tmts.v1', JSON.stringify({ version: 1, range: { lowMidi: 40, highMidi: 72, assessedAt: '2025-01-01T00:00:00.000Z' }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] }));
  });
  await p.goto(base + '/#/lessons?sim=perfect');
  await p.waitForTimeout(800);
  try { await p.getByTestId('lesson-s3-09').waitFor({ timeout: 1500 }); } catch (e) {
    try { await p.getByText(/Stage 3/).first().click(); await p.waitForTimeout(500); } catch (e2) {}
  }
  await p.screenshot({ path: out + `lessons-${n}.png`, fullPage: true });
  for (const id of ['s3-07', 's3-08', 's3-09']) {
    await p.goto(base + `/#/lesson/${id}?sim=perfect`);
    await p.waitForTimeout(800);
    await p.screenshot({ path: out + `${id}-${n}.png`, fullPage: true });
    try {
      await p.getByRole('button', { name: 'Start', exact: true }).click();
      await p.waitForTimeout(1500);
      await p.screenshot({ path: out + `${id}-ido-${n}.png`, fullPage: true });
    } catch (e) { console.log(id, e.message.slice(0, 80)); }
  }
  await c.close();
}
await b.close();
