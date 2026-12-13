// Samples the turn screen every 400 ms and reports which target bars are inside the graph box.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const out = new URL('../screenshots/', import.meta.url).pathname;
const browser = await chromium.launch({ args: ['--disable-audio-output', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
for (const [name, w, h] of [['phone', 393, 852], ['laptop', 1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const [key, octave] of [['C', null], ['C#', null]]) {
    await page.goto('about:blank');
    await page.goto(`${appUrl()}/?sim=perfect#/fun/competition`);
    await page.getByRole('button', { name: 'One competitor fewer' }).click();
    const sel = page.getByTestId('competition-key');
    const labels = await sel.locator('option').allTextContents();
    await sel.selectOption({ label: labels.find((l) => l.trim() === key) ?? labels[0] });
    await page.getByTestId('competition-start').click();
    await page.getByTestId('turn-ready').click();
    const t0 = Date.now();
    let shotListen = 0;
    while (await page.getByTestId('run-status').count()) {
      const s = await page.evaluate(() => {
        const g = document.querySelector('[data-testid=pitch-graph]')?.getBoundingClientRect();
        if (!g) return null;
        const vis = [...document.querySelectorAll('[data-testid=graph-target]')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > g.left && r.left < g.right; }).length;
        return { status: document.querySelector('[data-testid=run-status]')?.textContent, vis, target: document.querySelector('[data-testid=note-labels]')?.textContent, count: document.querySelector('.beat-indicator')?.textContent };
      });
      if (!s) break;
      const t = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(name, key, t, s.status, 'targets visible:', s.vis, s.target);
      if (s.status === 'Listen…' && t > 2.5 && !shotListen) { await page.screenshot({ path: `${out}${name}-listen-late-${key === 'C' ? 'c' : 'cs'}.png` }); shotListen = 1; }
      await page.waitForTimeout(400);
    }
    // Axis labels on the result card.
    await page.getByTestId('results-graph').screenshot({ path: `${out}${name}-result-axis-${key === 'C' ? 'c' : 'cs'}.png` });
  }
  await ctx.close();
}
await browser.close();
