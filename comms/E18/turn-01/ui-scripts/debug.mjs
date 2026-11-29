import { chromium } from '@playwright/test';
import { appUrl } from '../../../../harness/lib/app-url.mjs';
const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'] });
for (const start of ['/#/?simSeq=perfect', '/#/fun/competition?simSeq=perfect']) {
  const page = await (await browser.newContext({ viewport:{width:1280,height:800}, ignoreHTTPSErrors: true })).newPage();
  await page.goto(appUrl()+start);
  if (!start.includes('fun')) { await page.getByTestId('home-fun-competition').click(); }
  await page.getByTestId('competition-start').click();
  console.log(page.url());
  await page.getByTestId('turn-ready').click();
  await page.getByText('Your turn').waitFor({timeout:20000});
  for (let i=0;i<8;i++){ await page.waitForTimeout(700); console.log(await page.getByTestId('note-guide-text').textContent().catch(()=>'-')); }
  await page.getByTestId('turn-result').waitFor({timeout:30000});
  console.log(await page.getByTestId('turn-result').innerText());
}
await browser.close();
