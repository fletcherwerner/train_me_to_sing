// Match lesson ("Find one note"), the Practise retry caption, and You do while singing.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const OUT = 'comms/E19/turn-01/screenshots';
const BASE = appUrl();
const SIZES = { laptop: [1280, 800], phone: [393, 852] };
const AT = '2026-01-01T00:00:00.000Z';
const seed = (progress) => JSON.stringify({
  version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: AT },
  settings: { latencyOffsetMs: 0 }, progress, importedLessons: [],
});

const browser = await chromium.launch();

async function open(size, progress, sim, lesson) {
  const [width, height] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, hasTouch: size === 'phone', isMobile: size === 'phone' });
  await context.addInitScript((v) => { if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', v); }, seed(progress));
  const page = await context.newPage();
  await page.goto(`${BASE}/?sim=${sim}#/lesson/${lesson}`);
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${OUT}/${n}-${size}.png`, fullPage: full });
    const m = await page.evaluate(() => {
      const h = (s) => { const e = document.querySelector(s); return e ? [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)] : null; };
      return { piano: h('.piano'), graph: h('.pitch-graph'), guide: h('.note-guide'), sh: document.documentElement.scrollHeight };
    });
    console.log(`${n}-${size}`, JSON.stringify(m));
  };
  const btn = (n) => page.getByRole('button', { name: n, exact: typeof n === 'string' });
  return { context, page, shot, btn };
}

for (const size of ['laptop', 'phone']) {
  // Match lesson.
  for (const sim of ['perfect', 'flat70']) {
    const { context, page, shot, btn } = await open(size, {}, sim, 's1a-01');
    try {
      await btn('Start').click();
      await page.waitForTimeout(1500); await shot(`match-${sim}-01`);
      await page.waitForTimeout(4000); await shot(`match-${sim}-02`);
      await page.waitForTimeout(48000); await shot(`match-${sim}-03-end`); await shot(`match-${sim}-03-end-full`, true);
    } catch (e) { console.log('FAILED', e.message.split('\n')[0]); await shot(`match-${sim}-failed`, true); }
    await context.close();
  }
  // Practise level: fail, retry, and look at the caption.
  const progress = { 's1b-04': { passed: false, bestScore: 1, attempts: 2, lastAttemptAt: AT, level: 2, levelPasses: 0 } };
  const { context, page, shot, btn } = await open(size, progress, 'flat70', 's1b-04');
  try {
    await btn('Start').click();
    await shot('practise-00');
    for (let i = 0; i < 4; i++) {
      const next = btn(/^Next: /);
      if (await btn('Play').count()) { await btn('Play').click(); await btn('Play again').waitFor({ timeout: 40000 }); await next.click(); continue; }
      if (await btn('Sing along').count()) { await btn('Sing along').click(); await page.getByTestId('practice-line').waitFor({ timeout: 40000 }); await next.click(); continue; }
      break;
    }
    await shot('practise-01-youdo');
    await btn('Start').click();
    await page.waitForTimeout(9500); await shot('practise-02-singing');
    await page.getByTestId('results-verdict').waitFor({ timeout: 40000 });
    await page.waitForTimeout(600); await shot('practise-03-results', true);
    await btn(/^Try again/).first().click();
    await page.waitForTimeout(900); await shot('practise-04-retry');
    await page.waitForTimeout(9000); await shot('practise-05-retry-singing');
  } catch (e) { console.log('FAILED', e.message.split('\n')[0]); await shot('practise-failed', true); }
  await context.close();
}
await browser.close();
