import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';
const out = 'comms/S15/turn-01/screenshots/';
const seed = JSON.stringify({ version: 1, range: { lowMidi: 40, highMidi: 70, assessedAt: new Date().toISOString() }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] });
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
for (const [n, vp] of [['laptop', { width: 1280, height: 800 }], ['phone', { width: 393, height: 852 }]]) {
  const ctx = await b.newContext({ viewport: vp, ignoreHTTPSErrors: true, isMobile: n === 'phone', hasTouch: n === 'phone' });
  await ctx.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, seed);
  const p = await ctx.newPage();
  await p.goto(appUrl() + '/?sim=perfect#/lesson/s3-06');
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Start/ }).click();
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: /Next: We do/ }).click();
  await p.waitForTimeout(800);
  await p.getByRole('combobox').first().selectOption({ label: 'Line 3' }).catch(async e => { console.log('select fail', e.message.slice(0,100)); });
  await p.waitForTimeout(500);
  await p.screenshot({ path: out + `wedo-line3-${n}.png` });
  await p.getByRole('button', { name: /^(Play|Start|Sing)/ }).first().click().catch(()=>{});
  await p.waitForTimeout(2500);
  await p.screenshot({ path: out + `wedo-lead-${n}.png` });
  await ctx.close();
}
await b.close();
