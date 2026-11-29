import { chromium } from '@playwright/test';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = new URL('../screenshots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const dark = process.argv.includes('--dark');
// Clear this script's earlier captures in the same colour mode.
for (const f of readdirSync(out)) if (f.endsWith('.png') && f.endsWith('-dark.png') === dark) rmSync(out + f);
const SIZES = { laptop: [1280, 800], phone: [393, 852] };
const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });

await Promise.all(Object.entries(SIZES).map(async ([name, [w, h]]) => {
  const phone = name === 'phone';
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript(() => {
    if (!localStorage.getItem('tmts.v1')) localStorage.setItem('tmts.v1', JSON.stringify({ version: 2, range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] }));
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(name, 'pageerror', e.message));
  const sfx = dark ? '-dark' : '';
  const shot = async (n, full = false) => {
    await page.screenshot({ path: `${out}${name}-${n}${sfx}.png`, fullPage: full });
    const m = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      sh: document.documentElement.scrollHeight, ih: innerHeight,
      small: [...document.querySelectorAll('main button,main a,main input,main select,[role=alertdialog] button')].map((e) => { const r = e.getBoundingClientRect(); return { t: (e.textContent || e.value || e.getAttribute('aria-label') || '').slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((r) => r.w && (r.w < 44 || r.h < 44)),
    }));
    console.log(name + sfx, n, `scrollW ${m.sw}/${m.cw} scrollH ${m.sh}/${m.ih}`, m.small.length ? JSON.stringify(m.small.slice(0, 8)) : '');
  };
  const T = (id) => page.getByTestId(id);
  const status = T('run-status');
  const ready = () => T('turn-ready').click();
  const result = () => T('turn-result').waitFor({ timeout: 30000 });
  const yourTurn = async () => { await status.getByText('Your turn').waitFor({ timeout: 20000 }); };

  await page.goto(`${appUrl()}/#/?simSeq=perfect,flat40,octaveDown,silent,silent,sharp300`);
  await T('home-fun-competition').waitFor();
  await page.waitForTimeout(500);
  await shot('01-home', true);
  await T('home-fun-competition').scrollIntoViewIfNeeded();
  await shot('02-home-card');
  await T('home-fun-competition').click();
  await T('competition-start').waitFor();
  await shot('03-setup-default', true);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'One competitor more' }).click();
  for (const [i, n] of ['Ana', 'Ben', 'Wilhelmina-Alexandra', 'Di', 'Eve'].entries()) await T(`competitor-name-${i + 1}`).fill(n);
  await T('competitor-name-5').blur();
  await shot('04-setup-five', true);
  await T('competition-start').click();
  await T('turn-handoff').waitFor();
  await shot('05-handoff');

  await ready();
  await status.getByText('Listen…').waitFor();
  await page.waitForTimeout(1200);
  await shot('06-listen');
  await yourTurn();
  await shot('07-sing-countin');
  await page.waitForTimeout(4200);
  await shot('08-sing-perfect');
  await result();
  await shot('09-result-100');
  await T('turn-next').click();
  await shot('10-handoff-2');
  await ready();
  await yourTurn();
  await page.waitForTimeout(4200);
  await shot('11-sing-flat');
  await result();
  await shot('12-result-flat');

  await page.getByRole('link', { name: 'Back to lessons' }).first().click();
  await page.getByRole('alertdialog').waitFor();
  await shot('13-leave-dialog');
  await T('leave-stay').click();
  await T('turn-next').click();
  await ready();
  await yourTurn();
  await page.waitForTimeout(4200);
  await shot('14-sing-octavedown-longname');
  await result();
  await shot('15-result-longname');
  await T('turn-next').click();
  await ready();
  await result();
  await shot('16-silent-retry');
  await T('turn-retry').click();
  await status.waitFor();
  await result();
  await shot('17-result-0');
  await T('turn-next').click();
  await ready();
  await yourTurn();
  await page.waitForTimeout(4200);
  await shot('18-sing-sharp');
  await result();
  await shot('19-result-sharp');
  await T('turn-next').click();
  await T('leaderboard').waitFor();
  await page.waitForTimeout(300);
  await shot('20-leaderboard');
  await shot('21-leaderboard-full', true);

  await page.getByRole('button', { name: 'Play again' }).click();
  await ready();
  await status.getByText('Listen…').waitFor();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__tmtsTest?.loseMic());
  await page.getByRole('alert').waitFor();
  await shot('22-mic-lost');
  await ready();
  await yourTurn();
  await page.evaluate(() => window.__tmtsTest?.suspendAudio());
  await page.getByRole('alert').filter({ hasText: 'sound' }).waitFor();
  await shot('23-sound-stopped');
  for (let i = 0; i < 5; i++) await T('turn-skip').click();
  await T('leaderboard').waitFor();
  await shot('24-leaderboard-allskipped', true);

  await page.getByRole('button', { name: 'New competition' }).click();
  const more = page.getByRole('button', { name: 'One competitor more' });
  while (await more.isEnabled()) await more.click();
  await T('competitor-name-1').fill('WWWWWWWWWWWWWWWWWWWW');
  await T('competitor-name-1').blur();
  await shot('25-setup-20', true);
  await T('competition-start').click();
  await ready();
  await page.getByRole('button', { name: 'Stop' }).waitFor();
  await page.waitForTimeout(1000);
  await shot('26-sing-wide-name');
  await page.getByRole('button', { name: 'Stop' }).click();
  await shot('27-handoff-wide-name');
  for (let i = 0; i < 20; i++) await T('turn-skip').click();
  await shot('28-leaderboard-20', true);

  // Short viewport: iPhone Safari with its toolbars showing.
  if (phone) {
    await page.setViewportSize({ width: 393, height: 659 });
    await page.getByRole('button', { name: 'Play again' }).click();
    await ready();
    await yourTurn();
    await page.waitForTimeout(4200);
    await shot('29-sing-short-viewport');
    await result();
    await shot('30-result-short-viewport');
  }
  await ctx.close();
}));

// Microphone denied at Start.
for (const [name, [w, h]] of Object.entries(SIZES)) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
  });
  const page = await ctx.newPage();
  await page.goto(`${appUrl()}/#/fun/competition`);
  await page.getByTestId('competition-start').click();
  await page.getByRole('alert').waitFor({ timeout: 10000 });
  await page.screenshot({ path: `${out}${name}-31-mic-denied${dark ? '-dark' : ''}.png`, fullPage: true });
  console.log(name, 'denied:', await page.getByRole('alert').innerText());
  await ctx.close();
}
await browser.close();
