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
  await expect(page.getByTestId('banner')).toBeVisible();
  // Let the banner finish drawing, so nothing is checked while it is still fading in.
  await page.waitForTimeout(3000);
  await expectNoViolations(page, 'Portfolio');
  await page.getByTestId('program-toggle-report-rules').click();
  await page.getByTestId('program-toggle-triage').click();
  await expectNoViolations(page, 'Portfolio, a second program open and the first closed');

  await page.getByTestId('guide-launcher').click();
  await page.getByTestId('guide-suggestion-what-is-groundwork').click();
  await expect(page.getByTestId('guide-answer')).toBeVisible();
  await expectNoViolations(page, 'Guide dock');
  await page.getByTestId('guide-minimize').click();

  await page.getByTestId('switch-program').click();
  await expect(page.getByTestId('hero-demo')).toBeVisible();
  await page.waitForTimeout(1600);
  await expectNoViolations(page, 'Program brief');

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

  // Before the choices are settled, the views that follow the decision show what is open.
  await page.getByTestId('switch-adoption').click();
  await expect(page.getByTestId('adoption')).toBeVisible();
  await expectNoViolations(page, 'Adoption, record still open');
  await page.getByTestId('switch-measures').click();
  await expect(page.getByTestId('measures')).toBeVisible();
  await expectNoViolations(page, 'Measures, record still open');

  await page.getByTestId('switch-program').click();
  await page.getByTestId('nav-signal').click();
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

  await page.getByTestId('next-adoption').click();
  await expectNoViolations(page, 'Adoption, plan differs from the record');
  await page.getByTestId('next-measures').click();
  await expectNoViolations(page, 'Measures, record with a gap');

  await page.getByTestId('health').getByRole('link', { name: 'Open the record' }).click();
  await page.getByTestId('option-builders-first').check();
  await expectNoViolations(page, 'Record, ready');

  await page.getByTestId('next-adoption').click();
  await expectNoViolations(page, 'Adoption, plan matches the record');
  await page.getByTestId('audience-support-team').click();
  await expectNoViolations(page, 'Adoption, another audience');
  await page.getByTestId('next-measures').click();
  await expectNoViolations(page, 'Measures, record ready');
  await page.getByTestId('next-portfolio').click();
  await expect(page.getByTestId('program-stage-triage')).toHaveText('At Adopt, stage 5 of 6');
  await expectNoViolations(page, 'Portfolio, program moved on');
  await page.getByTestId('switch-program').click();
  // The demo on the brief draws itself in. Wait for it, so no text is checked while it is still fading.
  await page.waitForTimeout(1600);
  await expectNoViolations(page, 'Program brief, every choice made');

  await page.goto('/?example=worked#/record');
  await expect(page.getByTestId('example-notice')).toBeVisible();
  await expectNoViolations(page, 'Worked example');
}

test('every screen and state passes an axe-core check at WCAG 2.1 AA', async ({ page }) => {
  await sweep(page);

  await page.goto('/');
  // Let the banner finish drawing, so nothing behind the drawer is still fading in.
  await page.waitForTimeout(3000);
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

test('the four views can be reached and read with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.goto('/');
  await expect(page.getByTestId('banner')).toBeVisible();
  // The skip link is the first stop, and it moves focus to the content.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();

  // The switch is a list of links. Enter opens a view and moves focus to its content.
  await page.getByTestId('switch-adoption').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help three teams take it up.');
  await expect(page.locator('#main')).toBeFocused();

  // An audience is a button. Space selects it and the panel follows.
  await page.getByTestId('audience-managers').focus();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('audience-managers')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('audience-panel').getByRole('heading', { level: 3 })).toHaveText('Managers in the three teams');

  // A portfolio row opens and closes from its own button.
  await page.getByTestId('switch-portfolio').focus();
  await page.keyboard.press('Enter');
  await page.getByTestId('program-toggle-manager-guide').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('program-toggle-manager-guide')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('program-toggle-manager-guide')).toHaveAttribute('aria-expanded', 'false');

  // The guardrail bars carry their values for a keyboard user as well as a pointer.
  await page.getByTestId('switch-measures').focus();
  await page.keyboard.press('Enter');
  const bar = page.getByTestId('split-with').getByTestId('meter');
  await bar.focus();
  await expect(bar).toBeFocused();
  await expect(bar).toHaveAttribute('aria-label', /658 of 802 sessions done in one pass, 82%/);
});
