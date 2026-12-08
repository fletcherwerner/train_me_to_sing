import { expect, type Page } from '@playwright/test';

/** Opens the Lessons tab. Units fold, so a lesson in a closed unit needs its unit opened first. */
export async function gotoLessons(page: Page) {
  if (!page.url().includes('#/lessons')) await page.getByTestId('tab-lessons').click();
  await expect(page.getByRole('heading', { name: 'Lessons', level: 1 })).toBeVisible();
}

/** Opens the unit that holds the lesson, if it is closed. */
export async function openUnitOf(page: Page, lessonId: string) {
  const row = page.getByTestId(`lesson-${lessonId}`);
  const toggle = page.locator(`[data-testid^="unit-"]:has([data-testid="lesson-${lessonId}"]) [data-testid^="unit-toggle-"]`);
  // Wait for the list to render, then read the unit's state (a click on an open unit would close it).
  await expect(toggle).toBeVisible();
  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
  await expect(row).toBeVisible();
}

/** Goes to the Lessons tab, opens the lesson's unit, and taps the lesson. */
export async function openLesson(page: Page, lessonId: string) {
  await gotoLessons(page);
  await openUnitOf(page, lessonId);
  await page.getByTestId(`lesson-${lessonId}`).click();
}
