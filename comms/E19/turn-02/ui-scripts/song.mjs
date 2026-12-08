// Song with lyrics while singing at short window heights, and the size of the tip's links.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-02/screenshots';
const BASE = appUrl();
const AT = '2026-01-01T00:00:00.000Z';
const SEED = JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 },
  progress: {}, importedLessons: [],
});
const browser = await chromium.launch();

async function run(tag, height, fn) {
  const context = await browser.newContext({ viewport: { width: 393, height }, ignoreHTTPSErrors: true, hasTouch: true, isMobile: true });
  await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, SEED);
  const page = await context.newPage();
  const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
  const shot = async (n) => {
    await page.screenshot({ path: `${OUT}/${tag}-${n}.png` });
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      return {
        barTop: r('.action-bar') && Math.round(r('.action-bar').top),
        pianoBottom: r('.piano') && Math.round(r('.piano').bottom),
        graphBottom: r('.pitch-graph') && Math.round(r('.pitch-graph').bottom),
        links: [...document.querySelectorAll('.run-focus a')].map((a) => [a.textContent, Math.round(a.getBoundingClientRect().width), Math.round(a.getBoundingClientRect().height)]),
      };
    });
    console.log(`${tag}-${n}`, JSON.stringify(m));
  };
  try {
    await fn({ page, btn, shot });
  } catch (e) { console.log(tag, 'FAILED', e.message.split('\n')[0]); await shot('failed'); }
  await context.close();
}

const jobs = [660, 721].map((height) => run(`song-h${height}`, height, async ({ page, btn, shot }) => {
  await page.goto(`${BASE}/?sim=flat70#/lesson/s3-04`);
  await btn('Start').click();
  await btn('Play').click();
  await btn('Play again').waitFor({ timeout: 90000 });
  await btn('Next: We do').click();
  await btn('Sing along').click();
  await page.waitForTimeout(8000);
  await shot('wedo-running');
}));
jobs.push(run('link', 852, async ({ page, btn, shot }) => {
  await page.goto(`${BASE}/?sim=flat70#/lesson/s1a-01`);
  await btn('Start').click();
  await btn(/^Try again/).waitFor({ timeout: 150000 });
  await page.waitForTimeout(500);
  await shot('practise-link');
}));
await Promise.all(jobs);
await browser.close();
