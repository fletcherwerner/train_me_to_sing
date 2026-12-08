import { chromium, webkit } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = 'comms/S13/turn-01/screenshots';
const log = (...a) => console.log(...a);

const sizes = [
  { name: 'laptop', engine: chromium, vp: { width: 1280, height: 800 } },
  { name: 'iphone', engine: webkit, vp: { width: 393, height: 852 }, touch: true },
];

async function open(size, query, { dark = false, vp } = {}) {
  let browser;
  try {
    browser = await size.engine.launch();
  } catch (e) {
    log('webkit unavailable', e.message.split('\n')[0]);
    browser = await chromium.launch();
  }
  const ctx = await browser.newContext({
    viewport: vp ?? size.vp,
    ignoreHTTPSErrors: true,
    hasTouch: !!size.touch,
    isMobile: !!size.touch,
    colorScheme: dark ? 'dark' : 'light',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => log('pageerror', e.message));
  await page.goto(`${appUrl()}/#/?${query}`);
  return { browser, page };
}

const tap = (size, loc) => (size.touch ? loc.tap() : loc.click());

async function shot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png` });
  const m = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    sh: document.documentElement.scrollHeight,
    ch: document.documentElement.clientHeight,
    opts: [...document.querySelectorAll('[role=radio]')].map((e) => {
      const r = e.getBoundingClientRect();
      return `${e.textContent} ${Math.round(r.width)}x${Math.round(r.height)}@${Math.round(r.y)} ${e.getAttribute('aria-checked')}`;
    }),
    previewed: document.querySelector('[role=radiogroup]')?.getAttribute('data-previewed') ?? null,
  }));
  log(name, JSON.stringify(m));
}

async function toHandoff(size, page, key) {
  await tap(size, page.getByTestId('home-fun-competition'));
  if (key) await page.getByTestId('competition-key').selectOption(key);
  await tap(size, page.getByTestId('competition-start'));
  await page.getByTestId('turn-handoff').waitFor();
}

for (const size of sizes) {
  const n = size.name;
  // Main walk: setup, hand-off, selections, Low turn, next singer, High turn, board, play again.
  {
    const { browser, page } = await open(size, 'simSeq=octaveDown,perfect');
    const t = (id) => page.getByTestId(id);
    await tap(size, t('home-fun-competition'));
    await t('competition-start').waitFor();
    await shot(page, `${n}-01-setup`);
    await tap(size, t('competition-start'));
    await t('turn-handoff').waitFor();
    await shot(page, `${n}-02-handoff-default`);
    await tap(size, t('octave-low'));
    await shot(page, `${n}-03-handoff-low`);
    await tap(size, t('octave-high'));
    await shot(page, `${n}-04-handoff-high`);
    await tap(size, t('octave-low'));
    await tap(size, t('turn-ready'));
    await page.waitForTimeout(1200);
    await shot(page, `${n}-05-low-listen`);
    await page.getByText('Your turn: sing it back').waitFor({ timeout: 20000 });
    await page.waitForTimeout(4800);
    await shot(page, `${n}-06-low-sing`);
    await t('turn-next').waitFor({ timeout: 25000 });
    await shot(page, `${n}-07-low-result`);
    await tap(size, t('turn-next'));
    await shot(page, `${n}-08-singer2-handoff`);
    await tap(size, t('octave-high'));
    await tap(size, t('turn-ready'));
    await page.getByText('Your turn: sing it back').waitFor({ timeout: 20000 });
    await page.waitForTimeout(4800);
    await shot(page, `${n}-09-high-sing`);
    // Stop mid-turn returns to the hand-off with the choice kept.
    await tap(size, page.getByRole('button', { name: 'Stop' }));
    await shot(page, `${n}-10-after-stop`);
    // Leave dialog during a preview.
    await tap(size, t('octave-middle'));
    await tap(size, page.getByRole('link', { name: 'Back to today' }));
    await page.getByRole('alertdialog').waitFor();
    await shot(page, `${n}-11-leave-dialog`);
    await tap(size, t('leave-stay'));
    await shot(page, `${n}-12-after-stay`);
    await tap(size, t('turn-skip'));
    await shot(page, `${n}-13-leaderboard`);
    await tap(size, page.getByRole('button', { name: 'Play again' }));
    await shot(page, `${n}-14-play-again`);
    await browser.close();
  }
  // Longest labels (G#, A) with a long name.
  for (const [key, label] of [['8', 'gsharp'], ['9', 'a']]) {
    const { browser, page } = await open(size, 'sim=perfect');
    await tap(size, page.getByTestId('home-fun-competition'));
    await page.getByTestId('competitor-name-1').fill('Wwwwwwwwwwwwwwwwwwwwwwww');
    await page.getByTestId('competition-key').selectOption(key);
    await tap(size, page.getByTestId('competition-start'));
    await tap(size, page.getByTestId('octave-high'));
    await shot(page, `${n}-15-key-${label}-longname`);
    await browser.close();
  }
  // Dark mode, keyboard focus, silent state.
  {
    const { browser, page } = await open(size, 'simSeq=silent', { dark: true });
    await toHandoff(size, page);
    await tap(size, page.getByTestId('octave-low'));
    await shot(page, `${n}-16-dark-handoff-low`);
    await page.getByTestId('octave-low').focus();
    await page.keyboard.press('ArrowRight');
    await shot(page, `${n}-17-dark-keyboard-focus`);
    await tap(size, page.getByTestId('turn-ready'));
    await page.getByTestId('turn-retry').waitFor({ timeout: 25000 });
    await shot(page, `${n}-18-silent`);
    await browser.close();
  }
  // Kit showcase.
  {
    const { browser, page } = await open(size, 'x=1');
    await page.goto(`${appUrl()}/#/dev/ui`);
    await page.getByRole('radiogroup', { name: 'Octave' }).scrollIntoViewIfNeeded();
    await shot(page, `${n}-19-dev-ui`);
    await browser.close();
  }
}

// iPhone Safari with its toolbars (shorter visible height) and a narrow phone.
for (const [nm, vp] of [['safari', { width: 393, height: 659 }], ['narrow', { width: 320, height: 568 }]]) {
  const size = sizes[1];
  const { browser, page } = await open(size, 'sim=perfect', { vp });
  await toHandoff(size, page, '8');
  await tap(size, page.getByTestId('octave-middle'));
  await shot(page, `iphone-20-${nm}-handoff`);
  await tap(size, page.getByTestId('turn-ready'));
  await page.getByText('Your turn: sing it back').waitFor({ timeout: 20000 });
  await shot(page, `iphone-21-${nm}-sing`);
  await browser.close();
}
