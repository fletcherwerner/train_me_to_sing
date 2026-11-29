import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = new URL('../screenshots/', import.meta.url).pathname;
const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const SIZES = { laptop: [1280, 800], phone: [393, 852] };

for (const [name, [w, h]] of Object.entries(SIZES)) {
  const phone = name === 'phone';
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
  const page = await ctx.newPage();
  const T = (id) => page.getByTestId(id);

  // Timeline of one take: status, count-in, guide note, lit keys, current chip.
  await page.goto(`${appUrl()}/#/fun/competition?sim=perfect`);
  await T('competition-start').click();
  await T('turn-ready').click();
  await T('run-status').waitFor();
  let last = '';
  const t0 = Date.now();
  while (Date.now() - t0 < 20000 && !(await T('turn-result').count())) {
    const s = await page.evaluate(() => {
      const q = (x) => document.querySelector(x);
      return [
        q('[data-testid=run-status]')?.textContent,
        'beat=' + (q('.beat-indicator')?.textContent ?? ''),
        'guide=' + (q('[data-testid=note-guide-note]')?.textContent ?? ''),
        'text=' + (q('[data-testid=note-guide-text]')?.textContent ?? ''),
        'keys=' + [...document.querySelectorAll('.piano [class*=target], .piano [class*=sung], .piano [class*=match]')].map((e) => (e.getAttribute('data-midi') ?? '') + ':' + e.getAttribute('class')).join(' '),
        'chip=' + (q('.sequence-chip--current')?.textContent ?? ''),
      ].join(' | ');
    });
    if (s !== last) { console.log(name, ((Date.now() - t0) / 1000).toFixed(1), s); last = s; }
    await page.waitForTimeout(150);
  }

  // "Check the mic first" after typing names, then back.
  await page.goto('about:blank');
  await page.goto(`${appUrl()}/#/fun/competition?sim=perfect`);
  await T('competitor-name-1').fill('Maya');
  await page.getByRole('link', { name: 'Check the mic first' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}${name}-32-miccheck-from-setup.png`, fullPage: true });
  console.log(name, 'mic check links:', await page.locator('main a').allInnerTexts(), page.url());
  await page.goBack();
  await page.waitForTimeout(800);
  console.log(name, 'after browser back:', page.url(), 'name1 =', await T('competitor-name-1').inputValue().catch(() => '(not on setup)'));
  await page.screenshot({ path: `${out}${name}-33-setup-after-miccheck.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
