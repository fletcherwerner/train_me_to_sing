import { expect, test } from '@playwright/test';
import { openUnitOf } from './nav';

test.setTimeout(180_000);

test('sim=perfect: Stage 3 listed; We do Line 1 only; complete s3-01', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('tmts.v1')) return;
    localStorage.setItem(
      'tmts.v1',
      JSON.stringify({
        version: 1,
        range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
        settings: { latencyOffsetMs: 0 },
        progress: {},
        importedLessons: [],
      }),
    );
  });
  await page.goto('/#/lessons?sim=perfect');
  await expect(page.getByTestId('stage-3-count')).toHaveText('0 of 9 passed');
  await openUnitOf(page, 's3-01');
  await page.getByTestId('lesson-s3-01').click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByTestId('now-singing')).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: /^(Play|Sing along) again$/ })).toBeVisible({ timeout: 40000 });
  await page.getByRole('button', { name: 'Next' }).click();

  await page.getByTestId('phrase-select').selectOption({ label: 'Line 1' });
  await page.getByRole('button', { name: 'Sing along' }).click();
  await expect(page.getByTestId('practice-line')).toHaveText('Practice run: 3 of 3 notes.', { timeout: 40000 });
  await expect(page.getByTestId('chip-2')).toHaveClass(/sequence-chip--hit/);
  await expect(page.getByTestId('chip-3')).toHaveCount(0);

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByTestId('phrase-select')).toHaveCount(0);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByTestId('results-verdict')).toHaveText('Passed', { timeout: 60000 });
  await expect(page.getByTestId('results-score')).toContainText('17 of 17');
  await page.getByRole('link', { name: 'Back to lessons' }).first().click();
  await expect(page.getByTestId('stage-3-count')).toHaveText('0 of 9 passed');
  await expect(page.getByTestId('status-s3-01')).toContainText('Passed once');
});

test('sim=silent: results group misses by line', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'tmts.v1',
      JSON.stringify({
        version: 1,
        range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
        settings: { latencyOffsetMs: 0 },
        progress: {},
        importedLessons: [],
      }),
    );
  });
  await page.goto('/#/lesson/s3-01?sim=silent');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: /^(Play|Sing along) again$/ })).toBeVisible({ timeout: 40000 });
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByTestId('results-verdict')).toHaveText('Not yet', { timeout: 60000 });
  await expect(page.getByTestId('missed-by-phrase')).toContainText('Line 3: 8 missed');
});

test('sim=perfect: Happy Birthday (s3-06) passes; We do Line 3 shows only its chips', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('tmts.v1')) return;
    localStorage.setItem(
      'tmts.v1',
      JSON.stringify({
        version: 1,
        range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
        settings: { latencyOffsetMs: 0 },
        progress: {},
        importedLessons: [],
      }),
    );
  });
  await page.goto('/#/lessons?sim=perfect');
  await openUnitOf(page, 's3-06');
  await page.getByTestId('lesson-s3-06').click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: /^(Play|Sing along) again$/ })).toBeVisible({ timeout: 40000 });
  await page.getByRole('button', { name: 'Next' }).click();

  await page.getByTestId('phrase-select').selectOption({ label: 'Line 3' });
  await page.getByRole('button', { name: 'Sing along' }).click();
  await expect(page.getByTestId('practice-line')).toHaveText('Practice run: 7 of 7 notes.', { timeout: 40000 });
  await expect(page.getByTestId('chip-6')).toHaveClass(/sequence-chip--hit/);
  await expect(page.getByTestId('chip-7')).toHaveCount(0);

  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByTestId('results-verdict')).toHaveText('Passed', { timeout: 60000 });
  await expect(page.getByTestId('results-score')).toContainText('25 of 25');
});

test('sim=perfect: Jingle Bells (s3-07) passes; Stage 3 lists nine songs', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('tmts.v1')) return;
    localStorage.setItem(
      'tmts.v1',
      JSON.stringify({
        version: 1,
        range: { lowMidi: 45, highMidi: 64, assessedAt: '2025-01-01T00:00:00.000Z' },
        settings: { latencyOffsetMs: 0 },
        progress: {},
        importedLessons: [],
      }),
    );
  });
  await page.goto('/#/lessons?sim=perfect');
  await expect(page.getByTestId('stage-3-count')).toHaveText('0 of 9 passed');
  await openUnitOf(page, 's3-07');
  for (const id of ['s3-07', 's3-08', 's3-09']) await expect(page.getByTestId(`lesson-${id}`)).toBeVisible();
  await page.getByTestId('lesson-s3-07').click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('button', { name: /^(Play|Sing along) again$/ })).toBeVisible({ timeout: 40000 });
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByTestId('results-verdict')).toHaveText('Passed', { timeout: 60000 });
  await expect(page.getByTestId('results-score')).toContainText('25 of 25');
});
