// Re-capture Today on the phone: first load, waiting for the heading rather than a fixed delay.
import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';

const seed = JSON.stringify({ version: 1, range: { lowMidi: 45, highMidi: 64, assessedAt: '2026-01-01T00:00:00.000Z' }, settings: { latencyOffsetMs: 0 }, progress: {}, importedLessons: [] });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, ignoreHTTPSErrors: true, hasTouch: true, isMobile: true });
await context.addInitScript((v) => localStorage.setItem('tmts.v1', v), seed);
const page = await context.newPage();
page.on('pageerror', (e) => console.log('pageerror', e.message));
const t0 = Date.now();
await page.goto(`${appUrl()}/?sim=perfect#/`);
await page.locator('h1').first().waitFor({ timeout: 30000 });
console.log('heading after ms', Date.now() - t0);
await page.waitForTimeout(500);
await page.screenshot({ path: 'comms/E19/turn-04/screenshots/tabs-phone-today.png' });
await browser.close();
