// Turn 4: melody and match miss chips, plus running and tab screens.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-04/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852] };
const AT = '2026-01-01T00:00:00.000Z';
const seed = JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 },
  progress: {}, importedLessons: [],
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
  const go = async (route, sim) => { await page.goto(`${BASE}/?sim=${sim}#${route}`); await page.waitForTimeout(700); };
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${OUT}/${name}-${n}.png`, fullPage: full });
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      small: [...document.querySelectorAll('a[href], button')].map((e) => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(([, w, h]) => w > 0 && (w < 44 || h < 44)),
      clipped: [...document.querySelectorAll('[data-testid="missed-notes"] *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).map((e) => e.className).slice(0, 5),
      focus: document.querySelector('[data-testid="run-focus"]')?.innerText.replace(/\n/g, ' | '),
      chips: document.querySelector('[data-testid="missed-notes"]')?.innerText.replace(/\n/g, ' ').slice(0, 500),
    }));
    console.log(name, n, JSON.stringify(m));
  };
  try { await fn({ page, btn, go, shot }); } catch (e) { console.log(name, 'FAILED', e.message.split('\n')[0]); await shot('failed', true); }
  await context.close();
}

const melody = (id, sim, { running = false, long = false } = {}) => async ({ page, btn, go, shot }) => {
  await go(`/lesson/${id}`, sim);
  await btn('Start').click();
  await btn('Play').click();
  await btn(/^Next: /).click({ timeout: 120000 });
  await btn('Sing along').click();
  await page.getByTestId('practice-line').waitFor({ timeout: 150000 });
  await btn(/^Next: /).click();
  await btn('Start').click();
  if (running) { await page.waitForTimeout(6500); await shot('youdo-running'); }
  await page.getByTestId('results-verdict').waitFor({ timeout: 150000 });
  await page.waitForTimeout(1200); await shot('results'); await shot('results-full', true);
  if (long) {
    // Layout stress: put the longest chip wording on every missed chip.
    await page.evaluate(() => {
      const w = document.createTreeWalker(document.querySelector('[data-testid="missed-notes"]'), NodeFilter.SHOW_TEXT);
      let t; while ((t = w.nextNode())) t.textContent = t.textContent.replace(/(Far low|Low|Far high) \(\d+ cents\)/, 'About a semitone high (100 cents)');
    });
    await shot('longest-wording', true);
  }
};
const match = (sim) => async ({ page, btn, go, shot }) => {
  await go('/lesson/s1a-01', sim);
  await btn('Start').click();
  await btn(/^Try again/).waitFor({ timeout: 150000 });
  await page.waitForTimeout(900); await shot('results');
};
const tabs = async ({ go, shot }) => {
  for (const [n, r] of [['today', '/'], ['lessons', '/lessons'], ['progress', '/progress'], ['settings', '/settings']]) { await go(r, 'perfect'); await shot(n); }
};

await Promise.all([
  run('s1b04-flat70', 'laptop', 'light', melody('s1b-04', 'flat70', { running: true })),
  run('s1b04-flat70', 'phone', 'light', melody('s1b-04', 'flat70', { running: true, long: true })),
  run('s1b04-sharp300', 'phone', 'light', melody('s1b-04', 'sharp300')),
  run('s301-flat70', 'phone', 'dark', melody('s3-01', 'flat70', { long: true })),
  run('s301-flat70', 'laptop', 'light', melody('s3-01', 'flat70', { long: true })),
  run('match-flat70', 'phone', 'light', match('flat70')),
  run('match-flat70', 'laptop', 'light', match('flat70')),
  run('tabs', 'phone', 'light', tabs),
  run('tabs', 'laptop', 'dark', tabs),
]);
await browser.close();
