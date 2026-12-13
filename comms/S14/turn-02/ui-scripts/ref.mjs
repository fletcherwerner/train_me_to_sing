// A Learn-level lesson run, for comparison with the competition turn screen.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = new URL('../screenshots/', import.meta.url).pathname;
const stored = JSON.stringify({
  version: 2,
  range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
  settings: { latencyOffsetMs: 0 },
  progress: {},
  importedLessons: [],
});
const browser = await chromium.launch({
  args: ['--disable-audio-output', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
for (const [name, width, height] of [['phone', 393, 852], ['laptop', 1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, deviceScaleFactor: 2 });
  await ctx.addInitScript((v) => {
    if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v);
  }, stored);
  const page = await ctx.newPage();
  const button = (n) => page.getByRole('button', { name: n, exact: true });
  const next = () => page.getByRole('button', { name: /^Next/ }).click();
  await page.goto(`${appUrl()}/?sim=perfect#/lesson/s1b-04`);
  await button('Start').click();
  await button('Play').click();
  await page.getByRole('button', { name: /^(Play|Sing along) again$/ }).waitFor({ timeout: 40000 });
  await next();
  await button('Sing along').click();
  await page.getByTestId('practice-line').waitFor({ timeout: 40000 });
  await next();
  await button('Start').click();
  await page.locator('[data-testid=graph-sung][d^="M"]').waitFor({ state: 'attached', timeout: 20000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}${name}-ref-lesson-youdo.png` });
  await ctx.close();
}
await browser.close();
