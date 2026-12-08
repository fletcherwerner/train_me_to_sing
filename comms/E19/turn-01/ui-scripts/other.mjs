// Tabs in the viewport, dialogs, competition, range, mic check, mic denied, practice, empty states.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-01/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852] };
const AT = '2026-01-01T00:00:00.000Z';
const data = (progress, range = { lowMidi: 45, highMidi: 64, assessedAt: AT }) =>
  JSON.stringify({ version: 1, range, settings: { latencyOffsetMs: 0 }, progress, importedLessons: [] });

const browser = await chromium.launch();
const only = process.argv[2];

async function run(name, size, fn, { seed = data({}), scheme = 'light' } = {}) {
  if (only && !name.startsWith(only)) return;
  const [width, height] = SIZES[size];
  const context = await browser.newContext({
    viewport: { width, height }, ignoreHTTPSErrors: true, colorScheme: scheme,
    hasTouch: size === 'phone', isMobile: size === 'phone',
  });
  if (seed) await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, seed);
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  const tag = `${name}-${size}${scheme === 'dark' ? '-dark' : ''}`;
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${OUT}/${tag}-${n}.png`, fullPage: full });
    console.log(`${tag}-${n}`);
  };
  const go = async (route, q = 'sim=perfect') => {
    await page.goto('about:blank');
    await page.goto(`${BASE}/?${q}#${route}`);
    await page.waitForTimeout(700);
  };
  const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
  try { await fn({ page, shot, go, btn, context }); }
  catch (e) { console.log(tag, 'FAILED', e.message.split('\n')[0]); await shot('failed', true); }
  await context.close();
}

for (const size of ['laptop', 'phone']) {
  await run('tabs', size, async ({ page, shot, go }) => {
    for (const [n, r] of [['today', '/'], ['lessons', '/lessons'], ['settings', '/settings']]) {
      await go(r); await shot(n);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(200); await shot(`${n}-bottom`);
    }
    await go('/lessons');
    for (const t of await page.locator('[data-testid^="unit-toggle-"][aria-expanded="false"]').all()) await t.click().catch(() => {});
    await shot('lessons-open', true);
  });
  await run('narrowrange', size, async ({ page, shot, go }) => {
    await go('/lessons'); await shot('lessons', true);
    for (let i = 0; i < 8; i++) {
      const c = page.locator('[data-testid^="unit-toggle-"][aria-expanded="false"]');
      if (!(await c.count())) break;
      await c.first().click();
    }
    await shot('lessons-open', true);
    await go('/'); await shot('today', true);
  }, { seed: data({}, { lowMidi: 50, highMidi: 53, assessedAt: AT }) });

  await run('dialogs', size, async ({ page, shot, go, btn }) => {
    await go('/settings');
    await btn(/Reset/).first().click(); await page.waitForTimeout(400); await shot('reset');
    await page.keyboard.press('Escape');
    await btn(/Export/).first().click().catch(() => {}); await page.waitForTimeout(400); await shot('toast');
    await go('/practice'); await shot('practice');
    await btn(/Stop for today/).click(); await page.waitForTimeout(400); await shot('practice-stop');
  });

  await run('practice', size, async ({ page, shot, go, btn }) => {
    await go('/practice'); await shot('01', true);
    const start = btn(/^(Start|Play)/).first();
    if (await start.count()) { await start.click(); await page.waitForTimeout(4000); await shot('02-running'); await page.waitForTimeout(12000); await shot('03-later', true); }
  });

  await run('comp', size, async ({ page, shot, go, btn }) => {
    await go('/fun/competition', 'simSeq=perfect,sharp300,silent,silent');
    await btn('One competitor more').click();
    await shot('01-setup', true);
    await page.getByTestId('competition-start').click(); await page.waitForTimeout(500); await shot('02-handoff');
    await page.getByTestId('turn-ready').click(); await page.waitForTimeout(1500); await shot('03-listen');
    await page.getByText('Your turn: sing it back').waitFor({ timeout: 20000 }); await page.waitForTimeout(1500); await shot('04-sing');
    await page.getByTestId('turn-result').waitFor({ timeout: 30000 }); await page.waitForTimeout(500); await shot('05-result', true);
    await btn(/Back to today/).first().click().catch(async () => { await page.getByRole('link', { name: /Back to today/ }).first().click(); });
    await page.waitForTimeout(400); await shot('06-leave-dialog');
    await page.getByTestId('leave-stay').click();
    await page.getByTestId('turn-next').click(); await page.getByTestId('turn-ready').click();
    await page.getByTestId('turn-result').waitFor({ timeout: 30000 }); await shot('07-result-miss', true);
    await page.getByTestId('turn-next').click(); await page.getByTestId('turn-ready').click();
    await page.getByTestId('turn-result').waitFor({ timeout: 30000 }); await shot('08-silent', true);
    await page.getByTestId('turn-retry').click();
    await page.getByTestId('turn-next').waitFor({ timeout: 30000 }); await page.getByTestId('turn-next').click();
    await page.waitForTimeout(500); await shot('09-leaderboard', true); await shot('09-leaderboard-view');
  });

  await run('range', size, async ({ page, shot, go, btn }) => {
    await go('/', ''); await shot('00-today-empty', true);
    await go('/range', 'sim=range:45,64'); await shot('01', true);
    for (let i = 0; i < 14; i++) {
      const b = page.locator('.action-bar button:not([disabled])').first();
      if (await b.count()) {
        const label = (await b.textContent()).trim();
        console.log('range click', label);
        if (/save|done/i.test(label)) break;
        await b.click();
      }
      await page.waitForTimeout(2500);
      await shot(`02-step${String(i).padStart(2, '0')}`);
      await page.waitForTimeout(3500);
    }
    await shot('03-final', true);
  }, { seed: null });

  await run('mic', size, async ({ page, shot, go, btn }) => {
    await go('/mic-check'); await shot('01', true);
    const b = page.locator('.action-bar button').first();
    if (await b.count()) { await b.click(); await page.waitForTimeout(4000); await shot('02-running', true); }
    await go('/mic-check', 'sim=silent');
    const c = page.locator('.action-bar button').first();
    if (await c.count()) { await c.click(); await page.waitForTimeout(8000); await shot('03-silent', true); }
    await go('/lesson/s1b-04', ''); await btn('Start').click(); await page.waitForTimeout(400);
    await btn('Play').click().catch(() => {}); await page.waitForTimeout(1000); await shot('04-nomic-ido');
    await go('/mic-check', ''); await page.locator('.action-bar button').first().click().catch(() => {}); await page.waitForTimeout(1500); await shot('05-denied', true);
  });

  await run('misc', size, async ({ page, shot, go }) => {
    await go('/progress'); await shot('progress-empty', true);
    await go('/lesson/s1a-01'); await shot('match-intro');
    await go('/lesson/zzz'); await shot('bad-lesson', true);
    await go('/import');
    await page.locator('input[type=file]').setInputFiles({ name: 'bad.mid', mimeType: 'audio/midi', buffer: Buffer.from('nope') });
    await page.waitForTimeout(800); await shot('import-error', true);
  });
}
await browser.close();
