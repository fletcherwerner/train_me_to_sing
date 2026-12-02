import { chromium } from 'playwright';
import { appUrl } from '../../../../harness/lib/app-url.mjs';
const base = await appUrl();
const out = new URL('../screenshots/', import.meta.url).pathname;
const b = await chromium.launch();
for (const [n,w,h] of [['laptop',1280,800],['phone',393,852]]) {
 for (const lvl of ['practise','prove']) {
  const ctx = await b.newContext({viewport:{width:w,height:h}, ignoreHTTPSErrors:true});
  const page = await ctx.newPage();
  await page.addInitScript((l)=>{ if(localStorage.getItem('tmts.v1'))return; localStorage.setItem('tmts.v1',JSON.stringify({version:1,range:{lowMidi:45,highMidi:64,assessedAt:'2025-01-01T00:00:00.000Z'},settings:{latencyOffsetMs:0},progress:{'s1b-02':{passed:false,bestScore:1,attempts:1,lastAttemptAt:'2025-01-01T00:00:00.000Z',level:l}},importedLessons:[]}));},lvl);
  const seq = lvl==='practise'?'flat70,flat70,perfect,perfect':'flat70,flat70';
  await page.goto(`${base}/#/lesson/s1b-02?simSeq=${seq}&key=random`);
  await page.getByRole('button',{name:'Start',exact:true}).click();
  if(lvl==='practise') await page.getByRole('button',{name:'Next: You do'}).click();
  const p=`${out}${lvl}-${n}-`;
  await page.screenshot({path:p+'1-before.png'});
  await page.getByTestId('run-button').click();
  await page.getByTestId('results-verdict').waitFor({timeout:40000});
  await page.screenshot({path:p+'2-fail-results.png'});
  await page.getByRole('button',{name:/Try again/}).click();
  await page.screenshot({path:p+'3-retry-ready.png'});
  await page.getByTestId('run-button').click();
  if(lvl==='practise'){ await page.waitForTimeout(7000); await page.screenshot({path:p+'4-retry-singing.png'});}
  else { await page.waitForTimeout(7000); await page.screenshot({path:p+'4-retry-singing.png'});}
  await page.getByTestId('results-verdict').waitFor({timeout:40000});
  await page.screenshot({path:p+'5-retry-results.png'});
  await ctx.close();
 }
}
await b.close();
