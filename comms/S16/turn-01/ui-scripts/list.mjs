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
      localStorage.setItem('tmts.v1', JSON.stringify({ version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] }));
  });
  await p.goto(base + '/#/lessons');
  await p.waitForTimeout(800);
  await p.getByText('All songs').click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: out + `songs-${n}.png`, fullPage: true });
  await c.close();
}
await b.close();
