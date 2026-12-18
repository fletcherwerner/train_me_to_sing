import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';
const out = 'comms/S15/turn-01/screenshots/';
const seed = JSON.stringify({ version: 1, range: { lowMidi: 40, highMidi: 70, assessedAt: new Date().toISOString() }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] });
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
for (const [n, vp] of [['laptop', { width: 1280, height: 800 }], ['phone', { width: 393, height: 852 }]]) {
  const ctx = await b.newContext({ viewport: vp, ignoreHTTPSErrors: true, isMobile: n === 'phone', hasTouch: n === 'phone' });
  await ctx.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, seed);
  const p = await ctx.newPage();
  await p.goto(appUrl() + '/?sim=perfect#/lessons');
  await p.waitForTimeout(800);
  await p.getByText('All songs').click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: out + `songs-list-${n}.png`, fullPage: true });
  await p.goto(appUrl() + '/?sim=perfect#/lesson/s3-06');
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Start/ }).click();
  await p.waitForTimeout(1500);
  await p.screenshot({ path: out + `ido-${n}.png` });
  console.log(n, (await p.locator('body').innerText()).slice(0, 500));
  await p.waitForTimeout(6000);
  await p.screenshot({ path: out + `ido-mid-${n}.png` });
  await ctx.close();
}
await b.close();
