// Melody lesson: I do, We do, You do, results, then Progress.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-03/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852], short: [393, 660] };
const AT = '2026-01-01T00:00:00.000Z';
const seed = JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT }, settings: { latencyOffsetMs: 0 },
  progress: {}, importedLessons: [],
});
const browser = await chromium.launch();

async function run(sim, size, scheme = 'light') {
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, colorScheme: scheme, hasTouch: size !== 'laptop', isMobile: size !== 'laptop' });
  await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, seed);
  const page = await context.newPage();
  const name = `s1b04-${sim}-${size}${scheme === 'dark' ? '-dark' : ''}`;
  const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${OUT}/${name}-${n}.png`, fullPage: full });
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      links: [...document.querySelectorAll('.run-focus__link')].map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().height)]),
      small: [...document.querySelectorAll('a[href], button')].map((e) => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(([, w, h]) => w > 0 && (w < 44 || h < 44)),
      focus: document.querySelector('[data-testid="run-focus"]')?.innerText,
      chips: document.querySelector('[data-testid="missed-notes"]')?.innerText.replace(/\n/g, ' '),
    }));
    console.log(name, n, JSON.stringify(m));
  };
  try {
    await page.goto(`${BASE}/?sim=${sim}#/lesson/s1b-04`);
    await btn('Start').click();
    await btn('Play').click();
    await btn(/^Next: /).click({ timeout: 90000 });
    await btn('Sing along').click();
    await page.waitForTimeout(6200); await shot('wedo-running');
    await page.getByTestId('practice-line').waitFor({ timeout: 150000 });
    await btn(/^Next: /).click();
    await btn('Start').click();
    await page.waitForTimeout(6500); await shot('youdo-running');
    await page.getByTestId('results-verdict').waitFor({ timeout: 150000 });
    await page.waitForTimeout(1200); await shot('results'); await shot('results-full', true);
    await page.goto(`${BASE}/?sim=${sim}#/progress`);
    await page.waitForTimeout(700); await shot('progress', true);
  } catch (e) { console.log(name, 'FAILED', e.message.split('\n')[0]); await shot('failed', true); }
  await context.close();
}

await Promise.all([
  run('flat70', 'laptop'), run('flat70', 'phone'), run('flat70', 'short'),
  run('perfect', 'phone', 'dark'), run('silent', 'phone'),
]);
await browser.close();
