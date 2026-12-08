// Turn 3: tip links, miss chips and tip wording, plus a pass over the main screens.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-03/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852], short: [393, 660] };
const AT = '2026-01-01T00:00:00.000Z';
const seed = JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 },
  progress: { 's1a-01': { passed: true, bestScore: 1, attempts: 1, lastAttemptAt: AT, bestAccuracy: 0.93 } },
  importedLessons: [],
});
const browser = await chromium.launch();

async function run(tag, size, scheme, fn) {
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, colorScheme: scheme, hasTouch: size !== 'laptop', isMobile: size !== 'laptop' });
  await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, seed);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  const name = `${tag}-${size}${scheme === 'dark' ? '-dark' : ''}`;
  const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
  const go = async (route, sim = 'perfect') => { await page.goto(`${BASE}/?sim=${sim}#${route}`); await page.waitForTimeout(700); };
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${OUT}/${name}-${n}.png`, fullPage: full });
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      links: [...document.querySelectorAll('.run-focus__link')].map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]),
      small: [...document.querySelectorAll('a[href], button')].map((e) => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(([, w, h]) => w > 0 && (w < 44 || h < 44)),
      focus: document.querySelector('[data-testid="run-focus"]')?.innerText,
      chips: [...document.querySelectorAll('[data-testid^="match-result-"], [data-testid="missed-notes"] > *')].slice(0, 5).map((e) => e.innerText.replace(/\n/g, ' ')),
    }));
    console.log(name, n, JSON.stringify(m));
  };
  try { await fn({ page, btn, go, shot }); } catch (e) { console.log(name, 'FAILED', e.message.split('\n')[0]); await shot('failed', true); }
  await context.close();
}

const match = (sim) => async ({ page, btn, go, shot }) => {
  await go('/lesson/s1a-01', sim);
  await btn('Start').click();
  await btn(/^Try again/).waitFor({ timeout: 150000 });
  await page.waitForTimeout(900); await shot('results'); await shot('results-full', true);
};
const melody = (sim) => async ({ page, btn, go, shot }) => {
  await go('/lesson/s1b-04', sim);
  await btn('Start').click();
  await btn('Next: We do').click();
  await btn('Sing along').click();
  await page.waitForTimeout(6200); await shot('wedo-running');
  await page.getByTestId('practice-line').waitFor({ timeout: 150000 });
  await btn(/^Next: /).click();
  await btn('Start').click();
  await page.waitForTimeout(6500); await shot('youdo-running');
  await page.getByTestId('results-verdict').waitFor({ timeout: 150000 });
  await page.waitForTimeout(1200); await shot('results'); await shot('results-full', true);
  await go('/progress', sim); await shot('progress', true);
};
const tabs = async ({ go, shot }) => {
  for (const [n, r] of [['today', '/'], ['lessons', '/lessons'], ['settings', '/settings'], ['mic', '/mic-check'], ['range', '/range'], ['notfound', '/nope']]) { await go(r); await shot(n); }
};

const jobs = [];
for (const size of ['laptop', 'phone']) {
  jobs.push(run('match-flat70', size, 'light', match('flat70')));
  jobs.push(run('match-silent', size, 'light', match('silent')));
  jobs.push(run('s1b04-flat70', size, 'light', melody('flat70')));
}
jobs.push(run('match-silent', 'phone', 'dark', match('silent')));
jobs.push(run('s1b04-perfect', 'phone', 'dark', melody('perfect')));
jobs.push(run('s1b04-silent', 'phone', 'light', melody('silent')));
jobs.push(run('s1b04-flat70', 'short', 'light', melody('flat70')));
jobs.push(run('tabs', 'laptop', 'light', tabs));
jobs.push(run('tabs', 'phone', 'dark', tabs));
await Promise.all(jobs);
await browser.close();
