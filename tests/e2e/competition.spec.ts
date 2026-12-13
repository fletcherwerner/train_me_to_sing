import { expect, test, type Page } from '@playwright/test';

// E18: the party competition. `simSeq` gives each scored take the next simulated singer.

const SIZES = [
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'phone', width: 393, height: 750 },
];

const seed = (page: Page) =>
  page.addInitScript(() => {
    if (localStorage.getItem('tmts.v1')) return;
    localStorage.setItem(
      'tmts.v1',
      JSON.stringify({
        version: 2,
        range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
        settings: { latencyOffsetMs: 0 },
        progress: {},
        importedLessons: [],
      }),
    );
  });

const stored = (page: Page) => page.evaluate(() => localStorage.getItem('tmts.v1'));
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const rows = (page: Page) => page.getByTestId('leaderboard-row');
const status = (page: Page) => page.getByTestId('run-status');
const result = (page: Page) => page.getByTestId('turn-result');
const handoff = (page: Page) => page.getByTestId('turn-handoff');

/** Home, then the competition card, then setup with these names. */
async function setUp(page: Page, query: string, names: string[]) {
  await page.goto(`/#/?${query}`);
  await page.getByTestId('home-fun-competition').click();
  await setNames(page, names);
}

async function setNames(page: Page, names: string[]) {
  const count = page.getByTestId('competitor-count');
  for (let n = Number(await count.textContent()); n < names.length; n++) {
    await page.getByRole('button', { name: 'One competitor more' }).click();
  }
  for (let n = Number(await count.textContent()); n > names.length; n--) {
    await page.getByRole('button', { name: 'One competitor fewer' }).click();
  }
  for (const [i, name] of names.entries()) await page.getByTestId(`competitor-name-${i + 1}`).fill(name);
}

/** From a running take: the listen status, then the sing status, then the result card. */
async function watchTake(page: Page) {
  await expect(status(page)).toHaveText('Listen…');
  await expect(status(page)).toHaveText('Your turn: sing it back', { timeout: 15000 });
  await expect(result(page)).toBeVisible({ timeout: 20000 });
}

async function sing(page: Page, name: string, turn: string) {
  await expect(handoff(page)).toContainText(turn);
  await expect(handoff(page)).toContainText(`Pass to ${name}`);
  await expect(result(page)).toHaveCount(0);
  await page.getByTestId('turn-ready').click();
  await watchTake(page);
}

for (const size of SIZES) {
  test.describe(`Competition (${size.name})`, () => {
    test.setTimeout(150_000);
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      await seed(page);
    });

    test('four players: octaves score the same, silence gets one retry, ties share gold, nothing is stored', async ({
      page,
    }) => {
      await page.goto('/#/?simSeq=perfect,flat40,octaveDown,silent,silent');
      await expect(page.getByTestId('home-week-ring')).toContainText('0 of 4 days this week');
      const before = await stored(page);
      await page.getByTestId('home-fun-competition').click();
      await expect(page.getByRole('heading', { name: 'Competition' })).toBeVisible();
      await expect(page.getByTestId('competitor-count')).toHaveText('2');
      await expect(page.getByRole('link', { name: 'Check the mic first' })).toBeVisible();
      await setNames(page, ['Ana', 'Ben', 'Cy', 'Di']);
      expect(await noSideScroll(page)).toBe(true);
      await page.getByTestId('competition-start').click();

      await sing(page, 'Ana', 'Singer 1 of 4');
      await expect(result(page)).toContainText('Ana: 100%');
      await expect(result(page)).toContainText('3 of 3 notes');
      await expect(result(page)).toContainText('Spot on!');
      await expect(result(page).getByText('✓ hit')).toHaveCount(3);
      await expect(page.getByTestId('turn-next')).toHaveText('Pass to Ben');
      await page.getByTestId('turn-next').click();

      await sing(page, 'Ben', 'Singer 2 of 4');
      await expect(result(page)).toContainText('Ben: 67%');
      await expect(result(page)).toContainText('3 of 3 notes');
      await expect(result(page)).toContainText('Not bad.');
      await page.getByTestId('turn-next').click();

      await sing(page, 'Cy', 'Singer 3 of 4');
      await expect(result(page)).toContainText('Cy: 100%');
      await expect(result(page)).toContainText('3 of 3 notes');
      await page.getByTestId('turn-next').click();

      await sing(page, 'Di', 'Singer 4 of 4');
      await expect(result(page)).toContainText("We couldn't hear you. Try again?");
      await expect(page.getByTestId('turn-next')).toHaveCount(0);
      await expect(page.getByTestId('turn-retry')).toHaveClass(/btn--primary/);
      await page.getByTestId('turn-retry').click();
      await watchTake(page);
      await expect(result(page)).toContainText('Di: 0%');
      await expect(result(page)).toContainText('0 of 3 notes');
      await expect(page.getByTestId('turn-retry')).toHaveCount(0);
      await expect(page.getByTestId('turn-next')).toHaveText('See the leaderboard');
      await page.getByTestId('turn-next').click();

      await expect(page.getByRole('heading', { name: 'Leaderboard' })).toBeVisible();
      await expect(rows(page)).toHaveCount(4);
      await expect(rows(page).nth(0)).toContainText(/🥇.*1.*Ana.*100%.*3\/3 notes/);
      await expect(rows(page).nth(1)).toContainText(/🥇.*1.*Cy.*100%.*3\/3 notes/);
      await expect(rows(page).nth(2)).toContainText(/🥉.*3.*Ben.*67%.*3\/3 notes/);
      await expect(rows(page).nth(3)).toContainText(/4.*Di.*0%.*0\/3 notes/);
      await expect(rows(page).nth(3)).not.toContainText(/🥇|🥈|🥉/);
      await expect(page.getByTestId('leaderboard-winner')).toHaveText('Joint winners: Ana and Cy with 100%');
      expect(await noSideScroll(page)).toBe(true);

      // Nothing was stored, and it was not practice.
      expect(await stored(page)).toBe(before);
      await page.getByRole('link', { name: 'Back to today', exact: true }).last().click();
      await page.getByTestId('leave-confirm').click();
      await expect(page.getByTestId('home-week-ring')).toContainText('0 of 4 days this week');
      await page.getByTestId('tab-progress').click();
      await expect(page.getByTestId('progress-empty')).toBeVisible();
      expect(await stored(page)).toBe(before);
      const everything = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
      expect(everything).not.toContain('Ana');
    });

    test('skip, play again and new competition', async ({ page }) => {
      await setUp(page, 'sim=perfect', ['  Sam ', 'Sam']);
      await page.getByTestId('competition-key').selectOption({ label: 'F' });
      await page.getByTestId('competition-start').click();

      // The second Sam is told apart. The first is skipped.
      await expect(handoff(page)).toContainText('Pass to Sam');
      await page.getByTestId('turn-skip').click();
      await expect(handoff(page)).toContainText('Pass to Sam (2)');
      await page.getByTestId('turn-ready').click();
      await expect(status(page)).toHaveText('Listen…');
      await expect(page.getByTestId('note-guide-note')).toHaveText(/^[FGA]4$/);
      await watchTake(page);
      await page.getByTestId('turn-next').click();

      await expect(rows(page)).toHaveCount(2);
      await expect(rows(page).nth(0)).toContainText('Sam (2)');
      await expect(rows(page).nth(1)).toContainText('Sam');
      await expect(rows(page).nth(1)).toContainText('skipped');
      await expect(page.getByTestId('leaderboard-winner')).toContainText('Winner: Sam (2) with');

      await page.getByRole('button', { name: 'Play again' }).click();
      await expect(handoff(page)).toContainText('Singer 1 of 2');
      await expect(handoff(page)).toContainText('Pass to Sam');
      await page.getByTestId('turn-skip').click();
      await page.getByTestId('turn-skip').click();
      await expect(rows(page)).toHaveCount(2);
      await expect(page.getByTestId('leaderboard-winner')).toHaveCount(0);

      await page.getByRole('button', { name: 'New competition' }).click();
      await expect(page.getByTestId('competitor-count')).toHaveText('2');
      await expect(page.getByTestId('competitor-name-1')).toHaveValue('  Sam ');
      await expect(page.getByTestId('competitor-name-2')).toHaveValue('Sam');
      await expect(page.getByTestId('competition-key')).toHaveValue('5');
    });

    test('the sing screen fits; Stop, a lost mic and paused sound return to the same singer', async ({ page }) => {
      await setUp(page, 'sim=perfect', ['Maya']);
      await page.getByTestId('competition-start').click();

      await page.getByTestId('turn-ready').click();
      await expect(status(page)).toHaveText('Listen…');
      await expect(page.getByTestId('note-guide-dot')).toHaveCount(0);
      await expect(status(page)).toHaveText('Your turn: sing it back', { timeout: 15000 });
      await expect(page.getByTestId('note-guide-dot')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('.sequence-chip')).toHaveCount(3);
      await expect(page.getByTestId('pitch-graph')).toBeVisible();
      const stop = page.getByRole('button', { name: 'Stop' });
      const box = (await stop.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
      expect(await noSideScroll(page)).toBe(true);
      await stop.click();
      await expect(handoff(page)).toContainText('Pass to Maya');

      await page.getByTestId('turn-ready').click();
      await expect(status(page)).toHaveText('Listen…');
      await page.evaluate(() => window.__tmtsTest!.loseMic());
      await expect(handoff(page)).toContainText('Pass to Maya');
      await expect(page.getByRole('alert')).toContainText('The microphone disconnected.');

      await page.getByTestId('turn-ready').click();
      await expect(status(page)).toHaveText('Your turn: sing it back', { timeout: 15000 });
      await page.evaluate(() => window.__tmtsTest!.suspendAudio());
      await expect(handoff(page)).toContainText('Pass to Maya');
      await expect(page.getByRole('alert')).toContainText('The sound stopped.');

      // Nothing was scored by any of those, so leaving does not ask.
      await page.getByRole('link', { name: 'Back to today' }).click();
      await expect(page.getByTestId('home-week-ring')).toBeVisible();
    });

    test('a turn shows the training visualizations; an octave-down line sits on the targets (S14)', async ({ page }) => {
      const everything = () =>
        page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
      const sung = page.getByTestId('graph-sung');
      const sungOff = page.getByTestId('graph-sung-off');
      const labels = page.getByTestId('note-labels');
      const stop = page.getByRole('button', { name: 'Stop' });
      /** Everything a Learn-level You do shows, on one screen with Stop (and the legend above it). */
      const fits = async () => {
        for (const id of ['pitch-graph', 'graph-legend', 'note-labels', 'note-guide', 'run-status']) {
          await expect(page.getByTestId(id)).toBeVisible();
        }
        await expect(page.locator('.piano')).toBeVisible();
        await expect(page.locator('.sequence-chip')).toHaveCount(3);
        const button = (await stop.boundingBox())!;
        const legend = (await page.getByTestId('graph-legend').boundingBox())!;
        expect(button.y + button.height).toBeLessThanOrEqual(size.height);
        expect(legend.y + legend.height).toBeLessThanOrEqual(button.y);
        expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
        expect(await noSideScroll(page)).toBe(true);
      };

      /** How many target bars lie wholly inside the graph's box. */
      const targetsInView = () =>
        page.evaluate(() => {
          const box = document.querySelector('[data-testid="pitch-graph"]')!.getBoundingClientRect();
          return [...document.querySelectorAll('[data-testid="graph-target"]')].filter((bar) => {
            const b = bar.getBoundingClientRect();
            return b.left >= box.left - 1 && b.right <= box.right + 1;
          }).length;
        });
      // The longest, widest name allowed goes on the "Pass to …" button.
      const wide = 'W'.repeat(20);
      await setUp(page, 'simSeq=octaveDown,silent,silent', ['Ana', wide]);
      await page.getByTestId('competition-start').click();
      await expect(handoff(page)).toContainText('Pass to Ana');
      const before = await everything();

      await page.getByTestId('turn-ready').click();
      await expect(status(page)).toHaveText('Listen…');
      await fits();
      await expect(page.getByTestId('graph-target')).toHaveCount(3);
      await expect(page.getByTestId('legend-you')).toBeVisible();
      await expect(sung).toHaveAttribute('d', '');
      await expect(labels).toContainText('Sung: —');
      // All three notes are in view while the piano plays, from the first to the last.
      expect(await targetsInView()).toBe(3);
      await expect(page.getByTestId('note-guide-note')).toHaveText('E4', { timeout: 10000 });
      expect(await targetsInView()).toBe(3);
      await expect(status(page)).toHaveText('Listen…');

      await expect(status(page)).toHaveText('Your turn: sing it back', { timeout: 15000 });
      // Sung an octave below: the line is on the targets, and the label agrees with the target.
      await expect(sung).toHaveAttribute('d', /^M/, { timeout: 10000 });
      await expect(sungOff).toHaveAttribute('d', '');
      await expect(labels).toHaveText(/Target: (\S+) · Sung: \1$/);
      await expect(page.getByTestId('note-guide-dot')).toBeVisible();
      await fits();

      await expect(result(page)).toContainText('Ana: 100%', { timeout: 20000 });
      await expect(result(page)).toContainText('3 of 3 notes');
      await expect(page.getByTestId('results-graph')).toBeVisible();
      await expect(page.getByTestId('graph-legend')).toBeVisible();
      await expect(sung).toHaveAttribute('d', /^M/);
      await expect(sungOff).toHaveAttribute('d', '');
      const next = page.getByTestId('turn-next');
      await expect(next).toHaveText(`Pass to ${wide}`);
      await expect(next).toBeInViewport();
      expect(await next.evaluate((b) => b.scrollWidth <= b.clientWidth)).toBe(true);
      expect(await noSideScroll(page)).toBe(true);
      await next.click();

      await sing(page, wide, 'Singer 2 of 2');
      await expect(result(page)).toContainText("We couldn't hear you. Try again?");
      await expect(page.getByTestId('results-graph')).toHaveCount(0);
      expect(await everything()).toBe(before);
    });

    test('leaving after a scored turn asks to confirm', async ({ page }) => {
      await setUp(page, 'sim=perfect', ['Ana', 'Ben']);
      await page.getByTestId('competition-start').click();
      await sing(page, 'Ana', 'Singer 1 of 2');
      const question = page.getByRole('alertdialog');

      await page.getByRole('link', { name: 'Back to today' }).click();
      await expect(question.getByRole('heading')).toHaveText('Leave the competition?');
      await expect(question).toContainText('Scores will be lost.');
      await page.getByTestId('leave-stay').click();
      await expect(question).toHaveCount(0);
      await expect(result(page)).toContainText('Ana:');

      // The browser's Back asks too, every time.
      for (let i = 0; i < 2; i++) {
        await page.goBack();
        await expect(question).toBeVisible();
        await page.getByTestId('leave-stay').click();
        await expect(result(page)).toContainText('Ana:');
      }

      await page.goBack();
      await page.getByTestId('leave-confirm').click();
      await expect(page.getByTestId('home-week-ring')).toBeVisible();

      // Coming back, the competition is gone.
      await page.getByTestId('home-fun-competition').click();
      await expect(page.getByTestId('competitor-name-1')).toHaveValue('Singer 1');
    });

    test('after "New competition", one Back goes to Home without asking', async ({ page }) => {
      await setUp(page, 'sim=perfect', ['Ana']);
      await page.getByTestId('competition-start').click();
      await sing(page, 'Ana', 'Singer 1 of 1');
      await page.getByTestId('turn-next').click();
      await page.getByRole('button', { name: 'New competition' }).click();
      await expect(page.getByTestId('competitor-name-1')).toHaveValue('Ana');
      await page.goBack();
      await expect(page.getByTestId('home-week-ring')).toBeVisible();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });

    test('twenty players: the count stops at 20 and the leaderboard has 20 rows', async ({ page }) => {
      test.setTimeout(480_000); // twenty real takes of about 13 seconds each
      await page.goto('/#/fun/competition?sim=perfect');
      const more = page.getByRole('button', { name: 'One competitor more' });
      for (let i = 2; i < 20; i++) await more.click();
      await expect(page.getByTestId('competitor-count')).toHaveText('20');
      await expect(more).toBeDisabled();
      await expect(page.getByTestId('competitor-name-20')).toHaveValue('Singer 20');
      // The longest name allowed must not widen the page.
      await page.getByTestId('competitor-name-1').fill('W'.repeat(30));
      await expect(page.getByTestId('competitor-name-1')).toHaveValue('W'.repeat(20));
      expect(await noSideScroll(page)).toBe(true);
      await page.getByTestId('competition-start').click();
      for (let i = 1; i <= 20; i++) {
        await expect(handoff(page)).toContainText(`Singer ${i} of 20`);
        await page.getByTestId('turn-ready').click();
        await expect(result(page)).toBeVisible({ timeout: 25000 });
        await page.getByTestId('turn-next').click();
      }
      await expect(rows(page)).toHaveCount(20);
      expect(await noSideScroll(page)).toBe(true);
      if (size.width < 900) {
        expect(await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)).toBe(true);
      }
      // The winner line and the buttons come after the list, and can be reached.
      const last = (await rows(page).last().boundingBox())!;
      const winner = (await page.getByTestId('leaderboard-winner').boundingBox())!;
      expect(winner.y).toBeGreaterThanOrEqual(last.y + last.height);
      const again = page.getByRole('button', { name: 'Play again' });
      await again.scrollIntoViewIfNeeded();
      await expect(again).toBeInViewport();
    });
  });
}
