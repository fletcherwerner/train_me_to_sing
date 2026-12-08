// Counts the sound sources the app schedules when an octave is tapped. It cannot judge how they sound.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, ignoreHTTPSErrors: true });
await ctx.addInitScript(() => {
  window.__starts = [];
  window.__stops = 0;
  for (const C of [OscillatorNode, AudioBufferSourceNode]) {
    const start = C.prototype.start;
    const stop = C.prototype.stop;
    C.prototype.start = function (when, ...rest) {
      window.__starts.push({
        kind: C.name,
        inSec: +((when ?? 0) - this.context.currentTime).toFixed(2),
        freq: this.frequency ? Math.round(this.frequency.value) : null,
        rate: this.playbackRate ? +this.playbackRate.value.toFixed(3) : null,
        state: this.context.state,
      });
      return start.call(this, when, ...rest);
    };
    C.prototype.stop = function (...a) {
      window.__stops++;
      return stop.apply(this, a);
    };
  }
});
const page = await ctx.newPage();
await page.goto(`${appUrl()}/#/?sim=perfect`);
await page.getByTestId('home-fun-competition').click();
await page.getByTestId('competition-start').click();
await page.getByTestId('turn-handoff').waitFor();
for (const o of ['low', 'low', 'middle', 'high']) {
  await page.evaluate(() => ((window.__starts = []), (window.__stops = 0)));
  await page.getByTestId(`octave-${o}`).click();
  await page.waitForTimeout(500);
  console.log(o, JSON.stringify(await page.evaluate(() => ({ starts: window.__starts, stops: window.__stops }))));
}
await browser.close();
