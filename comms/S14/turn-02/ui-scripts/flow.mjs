import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = new URL('../screenshots/', import.meta.url).pathname;
const dark = process.argv.includes('--dark');
const SIZES = { laptop: [1280, 800], phone: [393, 852], short: [393, 750] };
const only = process.argv.find((a) => a.startsWith('--sizes='))?.slice(8).split(',') ?? Object.keys(SIZES);
const browser = await chromium.launch({ args: ['--disable-audio-output', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });

await Promise.all(only.map(async (name) => {
  const [w, h] = SIZES[name];
  const phone = name !== 'laptop';
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript(() => {
    if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', JSON.stringify({ version: 2, range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] }));
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(name, 'pageerror', e.message));
  const sfx = dark ? '-dark' : '';
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${out}${name}-${n}${sfx}.png`, fullPage: full });
    const m = await page.evaluate(() => {
      const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.height)]; };
      return {
        sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, ih: innerHeight,
        graph: box('.pitch-graph'), legend: box('.graph-legend'), bar: box('.action-bar'), piano: box('.piano'),
        labels: document.querySelector('[data-testid=note-labels]')?.textContent,
      };
    });
    console.log(name + sfx, n, JSON.stringify(m));
  };
  const st = page.getByTestId('run-status');
  const result = page.getByTestId('turn-result');
  const ready = () => page.getByTestId('turn-ready').click();
  const setUp = async (query, names, key) => {
    await page.goto('about:blank');
    await page.goto(`${appUrl()}/?${query}#/fun/competition`);
    for (let n = 2; n > names.length; n--) await page.getByRole('button', { name: 'One competitor fewer' }).click();
    for (let n = 2; n < names.length; n++) await page.getByRole('button', { name: 'One competitor more' }).click();
    for (const [i, v] of names.entries()) await page.getByTestId(`competitor-name-${i + 1}`).fill(v);
    if (key) await page.getByTestId('competition-key').selectOption({ label: key });
    await page.getByTestId('competition-start').click();
  };
  const take = async (tag) => {
    await ready();
    await st.getByText('Listen…').waitFor();
    await page.waitForTimeout(900);
    await shot(`${tag}-1-listen`);
    await st.getByText('Your turn: sing it back').waitFor({ timeout: 20000 });
    await page.waitForTimeout(300);
    await shot(`${tag}-2-countin`);
    await page.locator('[data-testid=graph-sung][d^="M"]').waitFor({ state: 'attached', timeout: 12000 }).catch(() => console.log(name, tag, 'no sung line'));
    await page.waitForTimeout(400);
    await shot(`${tag}-3-sing-early`);
    await page.waitForTimeout(1500);
    await shot(`${tag}-4-sing-late`);
    await result.waitFor({ timeout: 20000 });
    await page.waitForTimeout(300);
    await shot(`${tag}-5-result`);
    await shot(`${tag}-5-result-full`, true);
  };

  await setUp('simSeq=perfect,sharp300,wobble,silent,silent', ['Ana', 'Ben', 'WWWWWWWWWWWWWWWWWWWW', 'Di']);
  await shot('handoff');
  await take('perfect');
  await page.getByTestId('turn-next').click();
  await take('sharp300');
  await page.getByTestId('turn-next').click();
  await take('wobble-longname');
  await page.getByTestId('turn-next').click();
  await ready();
  await result.waitFor({ timeout: 30000 });
  await shot('silent-card');

  // High octave, sung an octave below; highest key.
  await setUp('simSeq=octaveDown', ['Cy'], 'B');
  await page.getByTestId('octave-1').or(page.locator('[data-testid^=octave-]').last()).first().click().catch(async () => page.locator('[data-testid^=octave-]').last().click());
  await take('high-octavedown');

  // Reference: Learn-level You do in a lesson.
  await page.goto('about:blank');
  await page.goto(`${appUrl()}/?sim=perfect#/lesson/s1b-04`);
  const b = (n) => page.getByRole('button', { name: n, exact: true });
  await b('Start').click();
  await b('Play').click();
  await page.getByRole('button', { name: /^Play again$/ }).waitFor({ timeout: 30000 });
  await b('Next').click();
  await b('Sing along').click();
  await page.getByTestId('practice-line').waitFor({ timeout: 30000 });
  await b('Next').click();
  await b('Start').click();
  await page.locator('[data-testid=graph-sung][d^="M"]').waitFor({ state: 'attached', timeout: 20000 });
  await page.waitForTimeout(1200);
  await shot('ref-lesson-youdo');
  await page.getByTestId('results-verdict').waitFor({ timeout: 40000 });
  await shot('ref-lesson-results-full', true);
}));
await browser.close();
