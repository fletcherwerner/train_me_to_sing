// Melody results after singing three semitones high.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-03/screenshots';
const AT = '2026-01-01T00:00:00.000Z';
const seed = JSON.stringify({ version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, ignoreHTTPSErrors: true, hasTouch: true, isMobile: true });
await context.addInitScript((v) => localStorage.setItem('tmts.v1', v), seed);
const page = await context.newPage();
const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
await page.goto(`${appUrl()}/?sim=sharp300#/lesson/s1b-04`);
await btn('Start').click();
await btn('Play').click();
await btn(/^Next: /).click({ timeout: 90000 });
await btn('Sing along').click();
await page.getByTestId('practice-line').waitFor({ timeout: 150000 });
await btn(/^Next: /).click();
await btn('Start').click();
await page.getByTestId('results-verdict').waitFor({ timeout: 150000 });
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/s1b04-sharp300-phone-results.png` });
console.log(await page.getByTestId('missed-notes').innerText());
console.log(await page.getByTestId('run-focus').innerText());
await browser.close();
