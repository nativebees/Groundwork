import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Automated accessibility check. axe-core catches a subset of problems (names,
 * roles, contrast, structure). It does not replace testing with a screen reader,
 * which has not been done.
 */

async function expectNoViolations(page: Page, label: string) {
  await page.waitForTimeout(450);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const found = results.violations.map((v) => `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes) ${v.nodes[0]?.target.join(' ')}`);
  expect(found, `${label} should have no axe violations`).toEqual([]);
}

async function sweep(page: Page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.goto('/');
  await expect(page.getByTestId('hero-demo')).toBeVisible();
  await page.waitForTimeout(1600);
  await expectNoViolations(page, 'Overview');

  await page.getByTestId('guide-launcher').click();
  await page.getByTestId('guide-suggestion-what-is-groundwork').click();
  await expect(page.getByTestId('guide-answer')).toBeVisible();
  await expectNoViolations(page, 'Guide dock');
  await page.getByTestId('guide-minimize').click();

  await page.getByTestId('start-guide').click();
  await expect(page.getByTestId('smart-report')).toBeVisible();
  for (const tab of ['automating', 'pain-points', 'recommendations', 'workstreams']) {
    await page.getByTestId(`report-tab-${tab}`).click();
    await expectNoViolations(page, `Smart Report, ${tab}`);
  }
  await page.getByTestId('ws-triage').click();
  await expectNoViolations(page, 'Signal, workstream open');
  await page.getByTestId('option-by-person').check();
  await expectNoViolations(page, 'Signal, out-of-bounds choice');
  await page.getByTestId('option-conversation').check();
  await expectNoViolations(page, 'Signal, choice made');

  await page.getByTestId('next-frame').click();
  await expectNoViolations(page, 'Frame');
  await page.getByTestId('option-ownership').check();
  await expectNoViolations(page, 'Frame, choice made');

  await page.getByTestId('next-align').click();
  await expectNoViolations(page, 'Align');
  await page.getByTestId('option-leave').check();
  await expectNoViolations(page, 'Align, option with gaps');
  await page.getByTestId('option-shared').check();
  await expectNoViolations(page, 'Align, option chosen');

  await page.getByTestId('next-record').click();
  await expectNoViolations(page, 'Record, draft');
  await page.getByTestId('option-wiki').check();
  await expectNoViolations(page, 'Record, with a gap');
  await page.getByTestId('option-builders-first').check();
  await expectNoViolations(page, 'Record, ready');

  await page.goto('/?example=worked#/record');
  await expect(page.getByTestId('example-notice')).toBeVisible();
  await expectNoViolations(page, 'Worked example');
}

test('every screen and state passes an axe-core check at WCAG 2.1 AA', async ({ page }) => {
  await sweep(page);

  await page.goto('/');
  // Let the hero finish drawing, so nothing behind the drawer is still fading in.
  await page.waitForTimeout(1600);
  await page.getByTestId('open-about').click();
  await expect(page.getByTestId('about-drawer')).toBeVisible();
  await expectNoViolations(page, 'About drawer');
  await page.keyboard.press('Escape');
  await page.getByTestId('open-reset').click();
  await expect(page.getByTestId('reset-dialog')).toBeVisible();
  await expectNoViolations(page, 'Start-over dialog');
});

test('the same screens pass on a phone @narrow', async ({ page }) => {
  await sweep(page);
});
