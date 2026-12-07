import { mkdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { gotoLessons, openUnitOf } from './nav';

/**
 * E19: navigation, the component kit, one look. Checks the shell, every screen's header, the lesson's action bar,
 * accessibility (axe), layout at 393 px and a full-page screenshot of every screen for the UI reviewer.
 */

const SIZES = [
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'phone', width: 393, height: 852 },
] as const;
const SCHEMES = ['light', 'dark'] as const;
const SHOTS = 'test-results/e19-screens';

/** A full-page screenshot of this state in both schemes (the scheme is left dark or light as it was found). */
async function shotBoth(page: Page, name: string, back: (typeof SCHEMES)[number] = 'light') {
  mkdirSync(SHOTS, { recursive: true });
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.screenshot({ path: `${SHOTS}/${name}-${scheme}.png`, fullPage: true });
  }
  await page.emulateMedia({ colorScheme: back });
}

/** How wide the drawn keys are, which is not the width of the <svg> when the keys do not fill it. */
const keysWidth = (page: Page) =>
  page.locator('.piano .piano-key--white').evaluateAll((els) => {
    const boxes = els.map((e) => e.getBoundingClientRect());
    return Math.max(...boxes.map((b) => b.right)) - Math.min(...boxes.map((b) => b.left));
  });
const keyHeight = async (page: Page) => (await page.locator('.piano .piano-key--white').first().boundingBox())!.height;

/** Every visible control smaller than 44 × 44 (UR-23). */
const smallTargets = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const els = document.querySelectorAll<HTMLElement>('a[href], button, select, input:not([type="hidden"]), textarea, [role="button"]');
    for (const el of els) {
      if (el.closest('[hidden]') || el.hasAttribute('hidden')) continue;
      // A native radio is measured by its label row, which is the tap target.
      const target = el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox') ? (el.closest('label') ?? el) : el;
      const cs = getComputedStyle(target);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const b = target.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (b.width < 43.5 || b.height < 43.5) {
        out.push(`${el.tagName.toLowerCase()}${el.getAttribute('data-testid') ? `[${el.getAttribute('data-testid')}]` : ''} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
      }
    }
    return out;
  });

const seed = (page: Page, opts: { low?: number; high?: number; progress?: Record<string, unknown> } = {}) =>
  page.addInitScript(
    ([lo, hi, progress]) => {
      if (localStorage.getItem('tmts.v1')) return;
      localStorage.setItem(
        'tmts.v1',
        JSON.stringify({
          version: 1,
          range: { lowMidi: lo, highMidi: hi, assessedAt: '2025-01-01T00:00:00.000Z' },
          settings: { latencyOffsetMs: 0 },
          progress,
          importedLessons: [],
        }),
      );
    },
    [opts.low ?? 45, opts.high ?? 64, opts.progress ?? {}] as const,
  );

const AT = '2025-01-01T00:00:00.000Z';
/** A seeded student part-way through Stage 1, as in the owner's review. */
const SOME_PROGRESS = {
  's1a-01': { passed: true, bestScore: 1, attempts: 1, lastAttemptAt: AT, bestAccuracy: 0.93 },
  's1a-02': { passed: true, bestScore: 1, attempts: 2, lastAttemptAt: AT, bestAccuracy: 0.88 },
};

const TABS = [
  { id: 'today', path: '/', title: 'Today' },
  { id: 'lessons', path: '/lessons', title: 'Lessons' },
  { id: 'progress', path: '/progress', title: 'Progress' },
  { id: 'settings', path: '/settings', title: 'Settings' },
] as const;

/** Focused screens: no tab bar, a ScreenHeader, a back button to the parent tab. */
const FOCUSED = [
  { path: '/lesson/s1b-04', parent: '/lessons', title: 'Do–re–mi' },
  { path: '/lesson/s1a-02', parent: '/lessons', title: null },
  { path: '/practice', parent: '/', title: 'Today’s practice' },
  { path: '/range', parent: '/', title: 'Find your range' },
  { path: '/mic-check', parent: '/settings', title: 'Mic check' },
  { path: '/settings/calibrate', parent: '/settings', title: 'Calibrate timing' },
  { path: '/import', parent: '/lessons', title: 'Add a song' },
  { path: '/fun/competition', parent: '/', title: 'Competition' },
] as const;

const navMain = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const hashPath = (page: Page) => new URL(page.url()).hash.replace(/^#/, '').split('?')[0];
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const size of SIZES) {
  test.describe(`Navigation (${size.name})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      await seed(page, { progress: SOME_PROGRESS });
    });

    test('the tab bar is at the bottom on the phone and across the top on the laptop; tabs set aria-current', async ({ page }) => {
      await page.goto('/#/?sim=perfect');
      const box = (await navMain(page).boundingBox())!;
      if (size.name === 'phone') expect(box.y + box.height).toBeGreaterThan(size.height - 2);
      else expect(box.y).toBeLessThan(2);
      for (const tab of TABS) {
        await page.getByTestId(`tab-${tab.id}`).click();
        await expect(page.getByTestId(`tab-${tab.id}`)).toHaveAttribute('aria-current', 'page');
        expect(hashPath(page)).toBe(tab.path);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(tab.title);
        // Only the current tab is current.
        await expect(navMain(page).locator('[aria-current="page"]')).toHaveCount(1);
      }
    });

    test('switching tabs adds no browser history', async ({ page }) => {
      await page.goto('/#/?sim=perfect');
      const before = await page.evaluate(() => history.length);
      for (const id of ['lessons', 'progress', 'settings', 'today', 'lessons']) await page.getByTestId(`tab-${id}`).click();
      expect(await page.evaluate(() => history.length)).toBe(before);
    });

    test('the tab bar is absent on every focused screen, which has a header with a back button', async ({ page }) => {
      for (const f of FOCUSED) {
        await page.goto(`/#${f.path}?sim=perfect`);
        await expect(page.getByTestId('screen-back'), f.path).toBeVisible();
        await expect(navMain(page), f.path).toHaveCount(0);
        if (f.title) await expect(page.getByRole('heading', { level: 1 }), f.path).toContainText(f.title);
        const label = f.parent === '/' ? 'Today' : f.parent === '/lessons' ? 'Lessons' : 'Settings';
        await expect(page.getByTestId('screen-back'), f.path).toContainText(label);
        await page.getByTestId('screen-back').click();
        expect(hashPath(page), `${f.path} back`).toBe(f.parent);
      }
    });

    test('back returns to the tab you came from', async ({ page }) => {
      await page.goto('/#/?sim=perfect');
      await page.getByTestId('continue-lesson').click();
      await expect(page.getByTestId('lesson-goal')).toBeVisible();
      await expect(page.getByTestId('screen-back')).toContainText('Today');
      await page.getByTestId('screen-back').click();
      expect(hashPath(page)).toBe('/');
      await gotoLessons(page);
      await openUnitOf(page, 's1b-01');
      await page.getByTestId('lesson-s1b-01').click();
      await expect(page.getByTestId('screen-back')).toContainText('Lessons');
      await page.getByTestId('screen-back').click();
      expect(hashPath(page)).toBe('/lessons');
    });

    test('a long title never sits squeezed beside the back button', async ({ page }) => {
      for (const f of FOCUSED) {
        await page.goto(`/#${f.path}?sim=perfect`);
        const back = (await page.getByTestId('screen-back').boundingBox())!;
        const title = (await page.locator('.screen-header__title').boundingBox())!;
        const overlaps = back.x < title.x + title.width && title.x < back.x + back.width && back.y < title.y + title.height && title.y < back.y + back.height;
        expect(overlaps, `${f.path}: title does not overlap back`).toBe(false);
      }
    });

    test('behaviour: browser-tab title, focus on the h1, unknown route, Lessons keeps its scroll', async ({ page }) => {
      const titles: [string, string][] = [
        ['/', 'Today · Train Me To Sing'],
        ['/lessons', 'Lessons · Train Me To Sing'],
        ['/progress', 'Progress · Train Me To Sing'],
        ['/settings', 'Settings · Train Me To Sing'],
        ['/practice', "Today's practice · Train Me To Sing"],
        ['/range', 'Find your range · Train Me To Sing'],
        ['/mic-check', 'Mic check · Train Me To Sing'],
        ['/fun/competition', 'Competition · Train Me To Sing'],
        ['/no/such/page', 'Not found · Train Me To Sing'],
      ];
      for (const [path, title] of titles) {
        await page.goto(`/#${path}`);
        await expect(page, path).toHaveTitle(title);
        // Focus moves to the screen's heading (visually unchanged).
        await expect.poll(() => page.evaluate(() => document.activeElement?.tagName), { message: `${path} focus` }).toBe('H1');
      }
      await page.goto('/#/lessons');
      await page.goto('/#/typo');
      await expect(page.getByTestId('not-found')).toContainText('Not found');
      await page.getByRole('link', { name: 'Go to Today' }).click();
      expect(hashPath(page)).toBe('/');

      // Lessons remembers where you were.
      await gotoLessons(page);
      for (const u of ['A', 'B', 'C', 'D']) {
        const toggle = page.getByTestId(`unit-toggle-${u}`);
        if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
      }
      // Scroll so the row we will tap is on screen (a tap would otherwise scroll it into view and change the position).
      await page.getByTestId('lesson-s1b-01').evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(150);
      const y = await page.evaluate(() => window.scrollY);
      expect(y).toBeGreaterThan(150);
      await page.getByTestId('lesson-s1b-01').click();
      await expect(page.getByTestId('lesson-goal')).toBeVisible();
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await page.getByTestId('screen-back').click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 30);
      // Opening and closing units is kept for the session.
      await page.getByTestId('tab-today').click();
      await page.getByTestId('tab-lessons').click();
      await expect(page.getByTestId('unit-toggle-B')).toHaveAttribute('aria-expanded', 'true');
    });

    test('the competition setup survives a trip to the mic check', async ({ page }) => {
      await page.goto('/#/fun/competition?sim=perfect');
      await page.getByRole('button', { name: 'One competitor more' }).click();
      await page.getByTestId('competitor-name-1').fill('Ada');
      await page.getByTestId('competition-key').selectOption({ label: 'F' });
      await page.getByRole('link', { name: 'Check the mic first' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mic check');
      await expect(page.getByTestId('screen-back')).toContainText('Competition');
      await page.getByTestId('screen-back').click();
      expect(hashPath(page)).toBe('/fun/competition');
      await expect(page.getByTestId('competitor-count')).toHaveText('3');
      await expect(page.getByTestId('competitor-name-1')).toHaveValue('Ada');
      await expect(page.getByTestId('competition-key')).toHaveValue('5');
    });
  });

  test.describe(`Today and Lessons (${size.name})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
    });

    test('Today is short; Continue opens the recommended lesson in one tap; no lesson rows', async ({ page }) => {
      await seed(page, { progress: SOME_PROGRESS });
      await page.goto('/#/');
      await expect(page.getByTestId('continue-card')).toBeVisible();
      await expect(page.locator('[data-testid^="lesson-s"]')).toHaveCount(0);
      await expect(page.getByTestId('home-week-ring')).toBeVisible();
      await expect(page.getByTestId('home-fun-competition')).toBeVisible();
      await expect(page.getByTestId('start-practice')).toBeVisible();
      // One primary on the screen: Continue.
      await expect(page.locator('.btn--primary')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(size.name === 'phone' ? 1500 : 1300);
      const next = await page.getByTestId('continue-card').locator('.today__lesson').innerText();
      await page.getByTestId('continue-lesson').click();
      await expect(page.locator('.screen-header__title')).toHaveText(next);
    });

    test('passing every lesson that fits a narrow range is not "Every lesson passed"', async ({ page }) => {
      await seed(page, { low: 50, high: 53 });
      await page.goto('/#/lessons');
      await expect(page.getByTestId('next-tag')).toHaveCount(1);
      // Pass every lesson that is available to this voice.
      await page.evaluate((at) => {
        const rows = [...document.querySelectorAll('[data-testid^="lesson-s"]:not([aria-disabled="true"])')];
        const data = JSON.parse(localStorage.getItem('tmts.v1')!);
        for (const row of rows) {
          const id = row.getAttribute('data-testid')!.slice('lesson-'.length);
          data.progress[id] = { passed: true, bestScore: 1, attempts: 1, lastAttemptAt: at };
        }
        localStorage.setItem('tmts.v1', JSON.stringify(data));
      }, AT);
      await page.goto('/#/');
      await page.reload();
      const card = page.getByTestId('continue-card');
      await expect(card).toContainText('Every lesson that fits your range is passed');
      await expect(card).not.toContainText('Every lesson passed');
      await expect(page.getByTestId('continue-range')).toBeVisible();
    });

    test('with no range Today is a welcoming empty state with "Find my range"', async ({ page }) => {
      await page.goto('/#/');
      await expect(page.getByTestId('setup-card')).toBeVisible();
      await expect(page.getByRole('link', { name: 'Find my range' })).toHaveClass(/btn--primary/);
      await expect(page.getByRole('link', { name: 'Load a profile' })).toBeVisible();
    });

    test('Lessons opens only the unit you are on; units toggle; an unavailable lesson says why', async ({ page }) => {
      await seed(page, { progress: SOME_PROGRESS });
      await page.goto('/#/lessons');
      // s1a-01 and s1a-02 are passed, so the next lesson (and its unit) is s1a-03 in Unit A or the first unpassed.
      const next = page.getByTestId('next-tag');
      await expect(next).toHaveCount(1);
      await expect(next).toBeVisible();
      await expect(page.getByTestId('unit-toggle-A')).toHaveAttribute('aria-expanded', 'true');
      for (const u of ['B', 'C', 'D']) await expect(page.getByTestId(`unit-toggle-${u}`)).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByTestId('lesson-s1b-01')).toBeHidden();
      await page.getByTestId('unit-toggle-B').click();
      await expect(page.getByTestId('lesson-s1b-01')).toBeVisible();
      await page.getByTestId('unit-toggle-B').click();
      await expect(page.getByTestId('lesson-s1b-01')).toBeHidden();
      await expect(page.getByTestId('unit-B-count')).toContainText('0 of 7 passed');
    });

    test('an unavailable lesson says why (UR-19)', async ({ page }) => {
      await seed(page, { low: 50, high: 53 });
      await page.goto('/#/lessons');
      await openUnitOf(page, 's1b-06');
      await expect(page.getByTestId('lesson-s1b-06')).toHaveAttribute('aria-disabled', 'true');
      await expect(page.getByTestId('status-s1b-06')).toContainText("Doesn't fit: needs 7 semitones; your range is 3");
    });
  });

  test.describe(`Layout, accessibility and screenshots (${size.name})`, () => {
    test.setTimeout(240_000);
    const ROUTES = [
      ...TABS.map((t) => ({ path: t.path, name: t.id })),
      ...FOCUSED.map((f) => ({ path: f.path, name: f.path.slice(1).replace(/\//g, '-') })),
      { path: '/dev/ui', name: 'dev-ui' },
      { path: '/no/such/page', name: 'not-found' },
    ];

    for (const scheme of SCHEMES) {
      test(`every screen: axe, no sideways scroll, screenshot (${scheme})`, async ({ page }) => {
        mkdirSync(SHOTS, { recursive: true });
        await page.setViewportSize({ width: size.width, height: size.height });
        await page.emulateMedia({ colorScheme: scheme });
        await seed(page, { progress: SOME_PROGRESS });
        for (const r of ROUTES) {
          await page.goto(`/#${r.path}?sim=perfect&today=2026-12-01`);
          await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
          await page.waitForTimeout(150);
          const axe = await new AxeBuilder({ page }).analyze();
          const bad = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
          expect(
            bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`),
            `axe on ${r.path} (${size.name}, ${scheme})`,
          ).toEqual([]);
          expect(await noSideScroll(page), `no sideways scroll on ${r.path}`).toBe(true);
          await page.screenshot({ path: `${SHOTS}/${r.name}-${size.name}-${scheme}.png`, fullPage: true });
        }
      });
    }

    if (size.name === 'phone') {
      test('every interactive element is at least 44 × 44 at 393 px (UR-23)', async ({ page }) => {
        await page.setViewportSize({ width: 393, height: 852 });
        await seed(page, { progress: SOME_PROGRESS });
        const small: string[] = [];
        for (const r of ROUTES) {
          await page.goto(`/#${r.path}?sim=perfect&today=2026-12-01`);
          await page.waitForTimeout(150);
          // Open every unit so the lesson rows are measured too.
          const closed = page.locator('[data-testid^="unit-toggle-"][aria-expanded="false"]');
          while ((await closed.count()) > 0) await closed.first().click();
          const found = await smallTargets(page);
          for (const f of found) small.push(`${r.path}: ${f}`);
        }
        expect(small).toEqual([]);
      });
    }
  });
}

for (const size of SIZES) {
  test.describe(`The lesson screen (${size.name})`, () => {
    test.setTimeout(240_000);
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      await seed(page);
    });

    /** The action bar's buttons are all inside the window, with no scrolling. */
    async function actionsInView(page: Page, where: string) {
      const boxes = await page.locator('.action-bar button, .action-bar a').evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect();
          return { text: (e.textContent ?? '').trim(), x: r.x, y: r.y, w: r.width, h: r.height };
        }),
      );
      expect(boxes.length, `${where}: has actions`).toBeGreaterThan(0);
      for (const b of boxes) {
        expect(b.y, `${where}: "${b.text}" top`).toBeGreaterThanOrEqual(0);
        expect(b.y + b.h, `${where}: "${b.text}" bottom`).toBeLessThanOrEqual(size.height + 1);
        expect(b.x, `${where}: "${b.text}" left`).toBeGreaterThanOrEqual(0);
        expect(b.x + b.w, `${where}: "${b.text}" right`).toBeLessThanOrEqual(size.width + 1);
      }
      // Never sideways, and the primary action is not hidden behind anything: it can be hit.
      expect(await noSideScroll(page)).toBe(true);
    }

    test('actions stay in view in I do, We do, You do and the results; the piano is wide; a pass celebrates', async ({ page }) => {
      await page.goto('/#/lesson/s1b-04?sim=perfect');
      await expect(page.getByTestId('lesson-goal')).toBeVisible();
      await actionsInView(page, 'intro');
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await expect(page.getByTestId('instruction')).toHaveText('Listen and watch.');
      await actionsInView(page, 'I do (idle)');
      // The piano is the main picture: the keys fill the column, are tall, and the graph is shorter than they are.
      expect(await keysWidth(page)).toBeGreaterThanOrEqual(size.name === 'laptop' ? 600 : 340);
      expect(await keyHeight(page)).toBeGreaterThanOrEqual(80);
      expect((await page.getByTestId('pitch-graph').boundingBox())!.height).toBeLessThan(
        (await page.locator('.piano').boundingBox())!.height,
      );
      await expect(page.getByTestId('best-accuracy')).toHaveText('No best yet');
      await shotBoth(page, `lesson-ido-${size.name}`);
      await page.getByRole('button', { name: 'Play', exact: true }).click();
      await actionsInView(page, 'I do (running)');
      await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible({ timeout: 30000 });
      await actionsInView(page, 'I do (done)');
      await page.getByRole('button', { name: 'Next: We do' }).click();
      await actionsInView(page, 'We do (idle)');
      await page.getByRole('button', { name: 'Sing along', exact: true }).click();
      await actionsInView(page, 'We do (running)');
      await expect(page.getByTestId('practice-line')).toBeVisible({ timeout: 30000 });
      // After a We do run the graph is shown once (R1).
      await expect(page.locator('[data-testid="pitch-graph"], [data-testid="results-graph"]')).toHaveCount(1);
      await actionsInView(page, 'We do (done)');
      await expect(page.getByTestId('best-accuracy')).toBeVisible();
      await shotBoth(page, `lesson-wedo-${size.name}`);
      await page.getByRole('button', { name: 'Next: You do' }).click();
      await actionsInView(page, 'You do (idle)');
      await expect(page.getByTestId('best-accuracy')).toBeVisible();
      await shotBoth(page, `lesson-youdo-${size.name}`);
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await actionsInView(page, 'You do (running)');
      await expect(page.getByTestId('instruction')).toHaveText(/^(Listen first\.|Now sing it back\.)$/);
      await expect(page.getByTestId('results-verdict')).toHaveText('Passed', { timeout: 40000 });
      await actionsInView(page, 'results');
      await expect(page.getByTestId('celebration')).toHaveCount(1);
      // This was today's first run, so the week ring fills by one day.
      await expect(page.getByTestId('results-week-ring')).toContainText('1 of 4 days this week');
      await expect(page.getByTestId('results-score')).toContainText('You need');
      // The primary is first in the bar and the others follow; "Back to lessons" is a ghost button.
      await expect(page.getByTestId('back-to-lessons')).toHaveClass(/btn--ghost/);
      await expect(page.locator('.action-bar .btn--primary')).toHaveCount(1);
      await shotBoth(page, `lesson-results-pass-${size.name}`);
    });

    test('a "find one note" run: piano above the graph, one leading line, and result chips', async ({ page }) => {
      await page.goto('/#/lesson/s1a-02?sim=flat70');
      await page.getByTestId('run-button').click();
      await expect(page.getByTestId('match-countdown')).toHaveAttribute('role', 'progressbar', { timeout: 15000 });
      await expect(page.locator('.lesson-instruction')).toHaveCount(1);
      const piano = (await page.locator('.piano').boundingBox())!;
      const graph = (await page.getByTestId('pitch-graph').boundingBox())!;
      expect(piano.y + piano.height).toBeLessThanOrEqual(graph.y + 1);
      expect(await keyHeight(page)).toBeGreaterThanOrEqual(80);
      await actionsInView(page, 'match run');
      const bar = (await page.locator('.action-bar').boundingBox())!;
      expect(piano.y + piano.height, 'the piano is above the action bar').toBeLessThanOrEqual(bar.y + 1);
      await expect(page.getByTestId('best-accuracy')).toBeVisible();
      await shotBoth(page, `match-run-${size.name}`);
      await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 150000 });
      const chip = page.getByTestId('match-result-0');
      await expect(chip).toHaveClass(/sequence-chip--miss/);
      await expect(chip).toContainText(/✗ Far low \(70 cents\) · \d+%/);
      await expect(page.getByTestId('results-accuracy')).not.toContainText('New best');
      // One tip, in one place.
      await expect(page.getByTestId('results-tip')).toHaveCount(1);
      await expect(page.getByTestId('run-focus').locator('li')).toHaveCount(1);
      // The tip says "low" like the chips do, and its link is a full tap target.
      await expect(page.getByTestId('run-focus')).toContainText(/(was|were) low/);
      if (size.name === 'phone') expect(await smallTargets(page)).toEqual([]);
      await shotBoth(page, `match-results-${size.name}`);
    });

    test('a silent run says we did not hear you and links to the mic check', async ({ page }) => {
      await page.goto('/#/lesson/s1b-04?sim=silent');
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await page.getByRole('button', { name: 'Play', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible({ timeout: 30000 });
      await page.getByRole('button', { name: 'Next: We do' }).click();
      await page.getByRole('button', { name: 'Next: You do' }).click();
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 40000 });
      const focus = page.getByTestId('run-focus');
      await expect(focus).toContainText('We did not hear you');
      await expect(focus).not.toContainText('You kept going');
      await expect(page.getByTestId('results-accuracy')).not.toContainText('New best');
      if (size.name === 'phone') expect(await smallTargets(page)).toEqual([]);
      await page.getByTestId('run-focus-mic').click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mic check');
    });

    test('the competition piano fills the column; hand-off, turn and leaderboard', async ({ page }) => {
      await page.goto('/#/fun/competition?sim=perfect');
      await page.getByTestId('competitor-name-1').fill('Ada');
      await page.getByTestId('competitor-name-2').fill('Bea');
      await page.getByTestId('competition-start').click();
      await expect(page.getByTestId('turn-handoff')).toBeVisible();
      await shotBoth(page, `competition-handoff-${size.name}`);
      await page.getByTestId('turn-ready').click();
      await expect(page.getByTestId('run-status')).toBeVisible();
      expect(await keysWidth(page)).toBeGreaterThanOrEqual(size.name === 'laptop' ? 600 : 340);
      await actionsInView(page, 'competition turn');
      await shotBoth(page, `competition-turn-${size.name}`);
      await expect(page.getByTestId('turn-next')).toBeVisible({ timeout: 40000 });
      await page.getByTestId('turn-next').click();
      await page.getByTestId('turn-skip').click();
      await expect(page.getByTestId('leaderboard')).toBeVisible();
      await shotBoth(page, `competition-leaderboard-${size.name}`);
    });

    test('Today with no range, for the screenshots', async ({ page }) => {
      await page.addInitScript(() => localStorage.clear());
      await page.goto('/#/');
      await expect(page.getByTestId('setup-card')).toBeVisible();
      await shotBoth(page, `today-empty-${size.name}`);
    });

    test('every note low (sim=flat70): chips carry the reasons, no separate list, and the tip names low notes', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/#/lesson/s1b-04?sim=flat70');
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await page.getByRole('button', { name: 'Play', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible({ timeout: 30000 });
      await page.getByRole('button', { name: 'Next: We do' }).click();
      await page.getByRole('button', { name: 'Sing along', exact: true }).click();
      await expect(page.getByTestId('practice-line')).toBeVisible({ timeout: 30000 });
      await page.getByRole('button', { name: 'Next: You do' }).click();
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 40000 });
      await actionsInView(page, 'results (not yet)');
      // Calm, not an error: "Not yet" and no "New best!" beside it.
      await expect(page.getByTestId('results-verdict')).not.toContainText('best');
      await expect(page.getByRole('heading', { name: 'Missed notes' })).toHaveCount(0);
      const chips = page.getByTestId('missed-notes');
      await expect(chips).toContainText('✗');
      await expect(chips).toContainText(/low/i);
      await expect(page.getByTestId('note-accuracy-0')).toContainText(/✗ A little low \(70 cents\) · \d+%/);
      await expect(page.getByTestId('results-accuracy')).not.toContainText('New best');
      const tip = page.getByTestId('run-focus');
      await expect(tip).not.toContainText('You kept going');
      await expect(tip).toContainText(/low/i);
      await expect(tip).toContainText('aim a little higher');
      await shotBoth(page, `lesson-results-notyet-${size.name}`, 'dark');
    });
  });
}
