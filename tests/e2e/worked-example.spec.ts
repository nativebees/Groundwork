import { expect, test } from '@playwright/test';

test('a reviewer can open the finished record and return to their own unchanged run', async ({ page }) => {
  // Make one choice of their own first.
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.goto('/#/frame');
  await page.getByTestId('option-rollout').check();
  await page.getByTestId('nav-home').click();

  await page.getByTestId('open-example').click();
  await expect(page).toHaveURL(/\?example=worked#\/record$/);
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toBeVisible();
  await expect(page.getByTestId('rules-kept')).toHaveText('4 of 4 kept');
  await expect(page.getByTestId('record')).toContainText('One home, named owners');
  await expect(page.getByTestId('save-status')).toHaveText('Example choices last until refresh');
  // The link opens on the record itself, with the notice that it is an example still in view.
  await expect(page.getByRole('heading', { name: 'Who owns the triage workflow' })).toBeInViewport();
  await expect(page.getByTestId('rules-kept')).toBeInViewport();
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toBeInViewport();

  // The example can be explored. Its steps show the choices that were made.
  await page.getByTestId('nav-align').click();
  await expect(page.getByTestId('option-shared')).toBeChecked();
  await expect(page.getByTestId('signing-count')).toHaveText('3 of 3 would sign.');

  // The plan, the measures and the portfolio all read from the example's choices.
  await page.getByTestId('switch-adoption').click();
  await expect(page.getByTestId('plan-basis')).toHaveAttribute('data-fit', 'matches');
  await page.getByTestId('switch-measures').click();
  await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'ready');
  await page.getByTestId('switch-portfolio').click();
  await expect(page.getByTestId('program-stage-triage')).toHaveText('At Adopt, stage 5 of 6');
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toBeVisible();

  // A change inside the example lasts until refresh and never reaches the visitor's own run.
  await page.getByTestId('switch-program').click();
  await page.getByTestId('nav-align').click();
  await page.getByTestId('option-leave').check();
  await page.reload();
  await expect(page.getByTestId('option-shared')).toBeChecked();

  await page.getByRole('link', { name: 'Return to my own run' }).click();
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toHaveCount(0);
  // Back on the portfolio, the program stands where the visitor left it.
  await expect(page.getByTestId('program-stage-triage')).toHaveText('At Signal, stage 1 of 6');
  await page.getByTestId('switch-program').click();
  await page.getByTestId('nav-frame').click();
  await expect(page.getByTestId('option-rollout')).toBeChecked();
  await page.getByTestId('nav-record').click();
  await expect(page.getByTestId('rules-kept')).toHaveText('0 of 4 kept');
});

test('the program brief also opens the finished record', async ({ page }) => {
  await page.goto('/#/program');
  await page.getByTestId('open-example').click();
  await expect(page).toHaveURL(/\?example=worked#\/record$/);
  await expect(page.getByTestId('rules-kept')).toHaveText('4 of 4 kept');
});
