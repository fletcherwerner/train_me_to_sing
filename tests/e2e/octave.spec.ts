import { expect, test, type Page } from '@playwright/test';

// S13: each singer picks their octave on their hand-off in the party competition.

const SIZES = [
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'phone', width: 393, height: 750 },
];

type Octave = 'low' | 'middle' | 'high';

const handoff = (page: Page) => page.getByTestId('turn-handoff');
const group = (page: Page) => page.getByRole('radiogroup', { name: 'Octave' });
const option = (page: Page, o: Octave) => page.getByTestId(`octave-${o}`);
const guideNote = (page: Page) => page.getByTestId('note-guide-note');
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

/** The competition with two singers, in C, at the first hand-off. */
async function start(page: Page, query: string) {
  await page.goto(`/#/?${query}`);
  await page.getByTestId('home-fun-competition').click();
  await expect(page.getByText('Each singer picks the octave that suits their voice.')).toBeVisible();
  await page.getByTestId('competition-start').click();
  await expect(handoff(page)).toContainText('Pass to Singer 1');
}

async function expectChecked(page: Page, checked: Octave) {
  for (const o of ['low', 'middle', 'high'] as const) {
    await expect(option(page, o)).toHaveAttribute('aria-checked', String(o === checked));
  }
}

for (const size of SIZES) {
  test.describe(`Octave choice (${size.name})`, () => {
    test.setTimeout(120_000);
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
    });

    test('choose and hear it, sing in it, the next singer starts at Middle, Play again keeps it', async ({ page }) => {
      await start(page, 'simSeq=octaveDown');
      await expectChecked(page, 'middle');
      await expect(group(page).getByRole('radio')).toHaveText(['Low · C3', 'Middle · C4', 'High · C5']);

      await option(page, 'low').click();
      await expectChecked(page, 'low');
      await expect(group(page)).toHaveAttribute('data-previewed', '48');
      await option(page, 'high').click();
      await expectChecked(page, 'high');
      await expect(group(page)).toHaveAttribute('data-previewed', '72');

      // The layout: three side by side, 44 px tall, above "I'm ready", nothing off the side.
      const boxes = [];
      for (const o of ['low', 'middle', 'high'] as const) boxes.push((await option(page, o).boundingBox())!);
      for (const b of boxes) {
        expect(b.height).toBeGreaterThanOrEqual(44);
        expect(b.width).toBeGreaterThanOrEqual(44);
        expect(b.y).toBe(boxes[0].y);
      }
      const ready = (await page.getByTestId('turn-ready').boundingBox())!;
      expect(boxes[0].y + boxes[0].height).toBeLessThanOrEqual(ready.y);
      expect(await noSideScroll(page)).toBe(true);

      // The keyboard moves the choice, with a visible focus ring.
      await page.keyboard.press('ArrowRight');
      await expect(option(page, 'low')).toBeFocused();
      await expectChecked(page, 'low');
      await expect(group(page)).toHaveAttribute('data-previewed', '48');
      expect(await option(page, 'low').evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');

      // The turn is in the low octave: the guide's targets say so, listening and singing.
      await page.getByTestId('turn-ready').click();
      const status = page.getByTestId('run-status');
      await expect(status).toHaveText('Listen…');
      await expect(guideNote(page)).toHaveText('C3');
      await expect(status).toHaveText('Your turn: sing it back', { timeout: 15000 });
      await expect(guideNote(page)).toHaveText('C3');
      await expect(guideNote(page)).toHaveText('D3', { timeout: 10000 });
      await expect(guideNote(page)).toHaveText('E3', { timeout: 10000 });
      const result = page.getByTestId('turn-result');
      await expect(result).toContainText('Singer 1: 100%', { timeout: 20000 });
      await expect(result).toContainText('3 of 3 notes');
      await page.getByTestId('turn-next').click();

      await expect(handoff(page)).toContainText('Pass to Singer 2');
      await expectChecked(page, 'middle');
      await page.getByTestId('turn-skip').click();

      await page.getByRole('button', { name: 'Play again' }).click();
      await expect(handoff(page)).toContainText('Pass to Singer 1');
      await expectChecked(page, 'low');
      await page.getByTestId('turn-skip').click();
      await expectChecked(page, 'middle');
    });

    test('leaving stops the preview', async ({ page }) => {
      await start(page, 'sim=perfect');
      // Leaving asks only once there is a score to lose, so the first singer sings.
      await page.getByTestId('turn-ready').click();
      await expect(page.getByTestId('turn-result')).toBeVisible({ timeout: 25000 });
      await page.getByTestId('turn-next').click();

      await option(page, 'low').click();
      await expect(group(page)).toHaveAttribute('data-previewed', '48');
      await page.getByRole('link', { name: 'Back to today' }).click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await expect(group(page)).not.toHaveAttribute('data-previewed');
      await page.getByTestId('leave-stay').click();
      await expectChecked(page, 'low');
    });
  });
}
