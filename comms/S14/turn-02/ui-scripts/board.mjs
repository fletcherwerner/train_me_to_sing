// Setup and leaderboard: the action-bar button style changed for the whole competition screen.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = new URL('../screenshots/', import.meta.url).pathname;
const browser = await chromium.launch({ args: ['--disable-audio-output', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
for (const [name, width, height] of [['laptop', 1280, 800], ['phone', 393, 852], ['short', 393, 750]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true, deviceScaleFactor: name === 'laptop' ? 1 : 2 });
  const page = await ctx.newPage();
  const shot = async (n) => {
    await page.screenshot({ path: `${out}${name}-${n}.png` });
    console.log(name, n, await page.evaluate(() => JSON.stringify({ sw: document.documentElement.scrollWidth, buttons: [...document.querySelectorAll('.action-bar .btn')].map((b) => [b.textContent, Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)]) })));
  };
  await page.goto(`${appUrl()}/?sim=perfect#/fun/competition`);
  await page.getByTestId('competition-start').waitFor();
  await shot('setup');
  await page.getByRole('button', { name: 'One competitor fewer' }).click();
  await page.getByTestId('competition-start').click();
  await page.getByTestId('turn-ready').click();
  await page.getByTestId('turn-result').waitFor({ timeout: 40000 });
  await shot('solo-result');
  await page.getByTestId('turn-next').click();
  await page.waitForTimeout(600);
  await shot('leaderboard');
  await ctx.close();
}
await browser.close();
