// Window heights around iPhone Safari, tap targets, You do while singing, mic check with a held note.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-02/screenshots';
const BASE = appUrl();
const AT = '2026-01-01T00:00:00.000Z';
const SEED = JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 },
  progress: { 's1b-02': { passed: false, bestScore: 1, attempts: 1, lastAttemptAt: AT, level: 'practise' } },
  importedLessons: [],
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
      const bar = r('.action-bar');
      const bottoms = ['.piano', '.pitch-graph', '.sequence-strip'].map((s) => [s, r(s) && Math.round(r(s).bottom), r(s) && Math.round(r(s).height)]);
      const small = [...document.querySelectorAll('a, button')]
        .map((e) => [e.textContent.trim().slice(0, 40), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)])
        .filter(([, w, h]) => w > 0 && (w < 44 || h < 44));
      return { barTop: bar && Math.round(bar.top), bottoms, small, sw: document.documentElement.scrollWidth };
    });
    console.log(`${tag}-${n}`, JSON.stringify(m));
  };
  const go = async (route, q) => { await page.goto(`${BASE}/?${q}#${route}`); await page.waitForTimeout(600); };
  try { await fn({ page, btn, shot, go }); } catch (e) { console.log(tag, 'FAILED', e.message.split('\n')[0]); await shot('failed'); }
  await context.close();
}

const jobs = [];
for (const height of [660, 721]) {
  // Song with lyrics: We do and You do while singing.
  jobs.push(run(`h${height}-song`, height, async ({ page, btn, shot, go }) => {
    await go('/lesson/s3-04', 'sim=flat70');
    await btn('Start').click();
    await btn('Next: We do').click();
    await btn('Sing along').click();
    await page.waitForTimeout(7000); await shot('wedo-running');
    await btn('Stop').click(); await page.waitForTimeout(500);
    await btn(/^Next: /).click();
    await btn('Start').click();
    await page.waitForTimeout(31000); await shot('youdo-running');
  }));
  // Practise retry, then singing.
  jobs.push(run(`h${height}-retry`, height, async ({ page, btn, shot, go }) => {
    await go('/lesson/s1b-02', 'sim=flat70');
    await btn('Start').click();
    await btn('Next: You do').click();
    await page.getByTestId('run-button').click();
    await page.waitForTimeout(9500); await shot('youdo-singing');
    await page.getByTestId('results-verdict').waitFor({ timeout: 60000 });
    await page.waitForTimeout(600); await shot('results');
    await btn(/^Try again/).first().click();
    await page.waitForTimeout(900); await shot('idle');
    await page.getByTestId('run-button').click();
    await page.waitForTimeout(9500); await shot('singing');
  }));
}
jobs.push(run('x-silent', 852, async ({ page, btn, shot, go }) => {
  await go('/lesson/s1a-01', 'sim=silent');
  await btn('Start').click();
  await btn(/^Try again/).waitFor({ timeout: 150000 });
  await page.waitForTimeout(600); await shot('match-results');
}));
jobs.push(run('x-mic', 852, async ({ page, shot, go }) => {
  await go('/mic-check', 'sim=range:50,64');
  await page.locator('.action-bar button').first().click();
  for (let i = 0; i < 5; i++) { await page.waitForTimeout(1200); await shot(`held-${i}`); }
}));
jobs.push(run('x-lessons', 852, async ({ shot, go }) => { await go('/lessons', 'sim=perfect'); await shot('targets'); }));
await Promise.all(jobs);
await browser.close();
