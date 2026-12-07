// Practise level: fail You do, retry, and look at the caption (R7).
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-02/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852] };
const AT = '2026-01-01T00:00:00.000Z';
const SEED = JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 },
  progress: { 's1b-02': { passed: false, bestScore: 1, attempts: 1, lastAttemptAt: AT, level: 'practise' } },
  importedLessons: [],
});

const browser = await chromium.launch();
for (const [size, [width, height]] of Object.entries(SIZES)) {
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, hasTouch: size === 'phone', isMobile: size === 'phone' });
  await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, SEED);
  const page = await context.newPage();
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${OUT}/${n}-${size}.png`, fullPage: full });
    console.log(`${n}-${size}`);
  };
  const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
  try {
    await page.goto(`${BASE}/?sim=flat70#/lesson/s1b-02`);
    await btn('Start').click();
    await btn('Next: You do').click();
    await shot('practise-01-youdo');
    await page.getByTestId('run-button').click();
    await page.getByTestId('results-verdict').waitFor({ timeout: 60000 });
    await page.waitForTimeout(600);
    await shot('practise-03-results', true);
    await btn(/^Try again/).first().click();
    await page.waitForTimeout(900);
    await shot('practise-04-retry');
  } catch (e) { console.log('FAILED', e.message.split('\n')[0]); await shot('practise-failed', true); }
  await context.close();
}
await browser.close();
