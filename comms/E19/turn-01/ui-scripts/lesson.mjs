// Lesson states at laptop, phone and short phone (toolbars showing).
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-01/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852], short: [393, 660] };
const AT = '2026-01-01T00:00:00.000Z';
const SEED = JSON.stringify({
  version: 1,
  range: { lowMidi: 45, highMidi: 64, assessedAt: AT },
  settings: { latencyOffsetMs: 0 },
  progress: {
    's1a-01': { passed: true, bestScore: 1, attempts: 1, lastAttemptAt: AT, bestAccuracy: 0.93 },
    's1a-02': { passed: true, bestScore: 1, attempts: 2, lastAttemptAt: AT, bestAccuracy: 0.88 },
  },
  importedLessons: [],
});

const [, , lesson, sim, sizeName, scheme = 'light'] = process.argv;
const [width, height] = SIZES[sizeName];
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height }, ignoreHTTPSErrors: true, colorScheme: scheme,
  hasTouch: sizeName !== 'laptop', isMobile: sizeName !== 'laptop',
});
await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, SEED);
const page = await context.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message));
const tag = `${lesson}-${sim}-${sizeName}${scheme === 'dark' ? '-dark' : ''}`;
const shot = async (name, full = false) => {
  await page.screenshot({ path: `${OUT}/${tag}-${name}.png`, fullPage: full });
  const info = await page.evaluate(() => {
    const bar = document.querySelector('.action-bar');
    return {
      sh: document.documentElement.scrollHeight, iw: document.documentElement.scrollWidth,
      barTop: bar ? Math.round(bar.getBoundingClientRect().top) : null,
      buttons: [...document.querySelectorAll('.action-bar button, .action-bar a')].map((e) => e.textContent.trim()),
    };
  });
  console.log(tag, name, JSON.stringify(info));
};
const btn = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const waitAgain = () => btn(/^(Play|Sing along|Start) again|^Next|^Try again/).first().waitFor({ timeout: 150000 });

try {
  await page.goto(`${BASE}/?sim=${sim}#/lesson/${lesson}`);
  await page.getByTestId('lesson-goal').waitFor();
  await shot('01-intro');
  await btn('Start').click();
  await page.getByTestId('instruction').waitFor();
  await shot('02-ido-idle');
  const info = page.getByRole('button', { name: /level|about/i }).first();
  if (await info.count()) { await info.click(); await shot('02b-level-info'); await info.click().catch(() => {}); await page.keyboard.press('Escape'); }
  await btn('Play').click();
  await page.waitForTimeout(5600);
  await shot('03-ido-running');
  await waitAgain();
  await page.waitForTimeout(500);
  await shot('04-ido-done');
  await btn(/^Next: /).click();
  await shot('05-wedo-idle');
  await btn('Sing along').click();
  await page.waitForTimeout(6200);
  await shot('06-wedo-running');
  await page.getByTestId('practice-line').waitFor({ timeout: 150000 });
  await page.waitForTimeout(500);
  await shot('07-wedo-done');
  await shot('07-wedo-done-full', true);
  await btn(/^Next: /).click();
  await shot('08-youdo-idle');
  await btn('Start').click();
  await page.waitForTimeout(6500);
  await shot('09-youdo-running');
  await page.getByTestId('results-verdict').waitFor({ timeout: 150000 });
  await page.waitForTimeout(1200);
  await shot('10-results');
  await shot('10-results-full', true);
  const again = btn(/^Try again/);
  if (await again.count()) {
    await again.first().click();
    await page.waitForTimeout(800);
    await shot('11-retry');
    const start = btn('Start');
    if (await start.count()) await start.click();
    await page.waitForTimeout(6500);
    await shot('12-retry-running');
  }
  await page.goto(`${BASE}/?sim=${sim}#/progress`);
  await page.waitForTimeout(500);
  await shot('13-progress-after', true);
  await page.goto(`${BASE}/?sim=${sim}#/`);
  await page.waitForTimeout(500);
  await shot('14-today-after', true);
} catch (e) {
  console.log(tag, 'FAILED', e.message.split('\n')[0]);
  await shot('99-failed', true);
}
await browser.close();
