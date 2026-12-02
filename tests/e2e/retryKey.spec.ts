import { expect, test, type Page } from '@playwright/test';

// S12: a retry keeps the key (a new key only after a pass), and a Practise retry shows the guide.

const SIZES = [
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'phone', width: 393, height: 852 },
];

const seed = (page: Page, level: string) =>
  page.addInitScript((lvl) => {
    if (localStorage.getItem('tmts.v1')) return;
    localStorage.setItem(
      'tmts.v1',
      JSON.stringify({
        version: 1,
        range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
        settings: { latencyOffsetMs: 0 },
        progress: {
          's1b-02': { passed: false, bestScore: 1, attempts: 1, lastAttemptAt: '2025-01-01T00:00:00.000Z', level: lvl },
        },
        importedLessons: [],
      }),
    );
  }, level);

const start = (page: Page) => page.getByTestId('run-button');
const intro = (page: Page) => page.getByRole('button', { name: 'Start', exact: true });
const startNote = async (page: Page) => (await page.getByTestId('start-note').innerText()).trim();

/** Intro Start; a Practise visit begins at We do, so skip to You do without singing. */
async function intoYouDo(page: Page, level: 'practise' | 'prove') {
  await intro(page).click();
  if (level === 'practise') await page.getByRole('button', { name: 'Next: You do' }).click();
}

for (const size of SIZES) {
  test.describe(`Retry keeps the key (${size.name})`, () => {
    test.setTimeout(150_000);
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
    });

    test('Practise: same key and guide on after fails; new key and normal help after a pass', async ({ page }) => {
      await seed(page, 'practise');
      await page.goto('/#/lesson/s1b-02?simSeq=flat70,flat70,perfect,perfect&key=random');
      await intoYouDo(page, 'practise');
      const key = await startNote(page);
      await expect(page.getByTestId('note-guide')).toHaveCount(0);
      await expect(page.getByTestId('retry-help')).toHaveCount(0);

      await start(page).click();
      await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 40000 });
      const again = page.getByRole('button', { name: 'Try again (same key)' });
      await expect(again).toHaveClass(/btn--primary/);
      await again.click();
      expect(await startNote(page)).toBe(key);
      await expect(page.getByTestId('retry-help')).toHaveText('The guide is on for this try.');

      // The retry: the guide is there before any rescue delay, with its dot while singing.
      await start(page).click();
      await expect(page.getByTestId('note-guide')).toBeVisible();
      await expect(page.getByTestId('note-guide')).toHaveAttribute('data-state', /.+/);
      await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 40000 });
      await expect(page.getByTestId('guide-helped')).toHaveText('The guide helped on every note this time.');
      await page.getByRole('button', { name: 'Try again (same key)' }).click();
      expect(await startNote(page)).toBe(key);

      // Third try passes with the guide on.
      await start(page).click();
      await expect(page.getByTestId('note-guide')).toBeVisible();
      await expect(page.getByTestId('results-verdict')).toHaveText(/Level passed|Passed/, { timeout: 40000 });
      await expect(page.getByTestId('guide-helped')).toHaveText('The guide helped on every note this time.');
      await page.getByRole('button', { name: 'Try again', exact: true }).click();
      expect(await startNote(page)).not.toBe(key);
      await expect(page.getByTestId('retry-help')).toHaveCount(0);
      await expect(page.getByTestId('note-guide')).toHaveCount(0);
    });

    test('Prove: a failed attempt keeps the key and shows no guide', async ({ page }) => {
      await seed(page, 'prove');
      await page.goto('/#/lesson/s1b-02?simSeq=flat70,flat70&key=random');
      await intoYouDo(page, 'prove');
      const key = await startNote(page);
      await start(page).click();
      await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 40000 });
      await page.getByRole('button', { name: 'Try again (same key)' }).click();
      expect(await startNote(page)).toBe(key);
      await expect(page.getByTestId('retry-help')).toHaveCount(0);
      await start(page).click();
      await expect(page.getByTestId('count-in')).toBeVisible({ timeout: 15000 });
      await expect(page.getByTestId('count-in')).toBeHidden({ timeout: 15000 });
      await expect(page.getByTestId('note-guide')).toHaveCount(0);
      await expect(page.getByTestId('retry-help')).toHaveCount(0);
    });
  });
}
