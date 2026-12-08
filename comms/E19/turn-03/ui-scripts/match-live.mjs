// "Find one note" while singing 70 cents low: what the live guide and run lines say.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-03/screenshots';
const AT = '2026-01-01T00:00:00.000Z';
const seed = JSON.stringify({ version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, ignoreHTTPSErrors: true, hasTouch: true, isMobile: true });
await context.addInitScript((v) => localStorage.setItem('tmts.v1', v), seed);
const page = await context.newPage();
await page.goto(`${appUrl()}/?sim=flat70#/lesson/s1a-01`);
await page.getByRole('button', { name: 'Start', exact: true }).click();
for (let i = 1; i <= 8; i++) {
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${OUT}/match-live-phone-${i}.png` });
  const text = await page.evaluate(() => document.querySelector('main')?.innerText ?? document.body.innerText);
  console.log(i, text.split('\n').filter((l) => /low|flat/i.test(l)).join(' | '));
}
await browser.close();
