import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * Browser tests for the journey Groundwork is built around: see four programs in
 * the order they need attention, take the one that is due from its signal to a
 * record that holds, then plan how it lands and how anyone will know it held.
 */

async function openFresh(page: Page, path = '/') {
  await page.goto(path);
  await page.evaluate(() => window.localStorage.clear());
  await page.goto(path);
}

async function noHorizontalOverflow(page: Page) {
  // Compare with the device width. On a phone, innerWidth grows with overflowing content, so it cannot be the yardstick.
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth, 'page should not scroll sideways').toBeLessThanOrEqual(page.viewportSize()!.width + 1);
}

/** The four choices that keep every ground rule. */
async function runStrongPath(page: Page) {
  await page.getByTestId('ws-triage').click();
  await page.getByTestId('option-conversation').check();
  await page.getByTestId('next-frame').click();
  await page.getByTestId('option-ownership').check();
  await page.getByTestId('next-align').click();
  await page.getByTestId('option-shared').check();
  await page.getByTestId('next-record').click();
  await page.getByTestId('option-builders-first').check();
}

test.describe('golden path', () => {
  test('a visitor can go from four programs to one decision, its adoption plan and its measures, with no login or external data', async ({
    page,
  }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).hostname !== 'localhost') external.push(request.url());
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await openFresh(page);

    /* Portfolio: the purpose, the boundaries and four programs in order */
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn shared problems into decisions that hold.');
    await expect(page.getByText('Independent portfolio concept by Sean Gillespie')).toBeVisible();
    await expect(page.getByText('Demo, synthetic company data')).toBeVisible();
    await expect(page.getByText('Scripted guidance')).toBeVisible();
    await expect(page.getByTestId('switch-portfolio')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('program-bar')).toHaveCount(0);
    await expect(page.getByTestId('banner-line')).toHaveText('Four programs, held at once. The first needs a decision on 11 Dec 2026.');
    await expect(page.getByTestId('banner')).toContainText('a synthetic company');
    await expect(page.getByTestId('board').getByRole('heading', { level: 3 })).toHaveCount(4);
    await expect(page.getByTestId('program-stage-triage')).toHaveText('At Signal, stage 1 of 6');
    await expect(page.getByTestId('program-stage-report-rules')).toHaveText('At Align, stage 3 of 6');
    await expect(page.getByTestId('program-stage-manager-guide')).toHaveText('At Adopt, stage 5 of 6');
    await expect(page.getByTestId('program-stage-role-review')).toHaveText('Not started');
    // The program that is due opens with its detail. The others open on request and say they are summaries.
    await expect(page.getByTestId('program-toggle-triage')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('program-details-triage')).toContainText('Imani Brooks, Chief People Officer');
    await expect(page.getByTestId('program-toggle-role-review')).toHaveAttribute('aria-expanded', 'false');
    await page.getByTestId('program-toggle-role-review').click();
    await expect(page.getByTestId('program-toggle-role-review')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('program-details-role-review')).toContainText('Shown in summary');
    await expect(page.getByTestId('program-details-role-review')).toContainText('Program 1, Triage workflow ownership');
    await expect(page.getByTestId('week')).toContainText('People leadership review. Imani decides.');
    await expect(page.getByTestId('ordering')).toContainText('Is a date already forcing a decision?');
    // The banner's animation can be paused.
    await page.getByTestId('banner-pause').click();
    await expect(page.getByTestId('banner')).toHaveAttribute('data-paused', 'true');
    await expect(page.getByTestId('banner-pause')).toHaveAttribute('aria-pressed', 'true');

    /* The program brief: the situation, where it stands and the idea shown working */
    await page.getByTestId('open-program').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who owns the triage workflow?');
    await expect(page.getByTestId('switch-program')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('nav-brief')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('brief-stage')).toHaveText('At Signal, stage 1 of 6');
    await expect(page.getByTestId('hero-line-owners')).toHaveAttribute('data-active', 'true');
    await page.getByTestId('hero-ask-finance').click();
    await expect(page.getByTestId('hero-line-not-decided')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('hero-line-owners')).toHaveAttribute('data-active', 'false');
    for (const step of ['signal', 'frame', 'align', 'record']) {
      await expect(page.getByTestId(`brief-step-${step}`)).toHaveAttribute('data-done', 'false');
    }
    await expect(page.getByTestId('brief-after-adoption')).toContainText('Who hears what');
    await expect(page.getByTestId('brief-after-measures')).toContainText('day 30 and day 90');
    await expect(page.getByTestId('start-guide')).toHaveText('Start with the signal');

    /* Step 1. The page opens on the report alone. Each further part waits for an action. */
    await page.getByTestId('start-guide').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Read what changed.');
    await expect(page.getByTestId('switch-program')).toHaveAttribute('aria-current', 'true');
    await expect(page.getByTestId('nav-signal')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('step-rule')).toContainText('Ground rule 1');
    const report = page.getByTestId('smart-report');
    await expect(report).toContainText('Synthetic report, modeled on the real feature');
    await expect(report).toContainText('5,500');
    await expect(page.getByTestId('smart-report-scope')).toContainText('attribution to individuals off');
    await expect(report).toContainText('not designed for evaluating individual performance or making employment decisions');
    await expect(page.getByTestId('stage-read')).toHaveCount(0);
    await expect(page.getByTestId('next-frame')).toHaveCount(0);

    await page.getByTestId('report-tab-automating').click();
    await expect(report).toContainText('802 of 1,310');
    await page.getByTestId('report-tab-workstreams').click();
    await page.getByTestId('ws-ticket-replies').click();
    await expect(page.getByTestId('ws-drilldown')).toContainText('This demo follows one workstream in depth');
    await expect(page.getByTestId('stage-read')).toHaveCount(0);
    await page.getByTestId('ws-triage').click();
    await expect(page.getByTestId('ws-drilldown')).toContainText('each session shows “User”');
    await expect(page.getByTestId('stage-read')).toContainText('1,310 of 5,500 sessions');
    await expect(page.getByTestId('stage-read')).toContainText('Who built the workflow');

    // An out-of-bounds use of the report is explained, and the visitor can change their mind.
    await page.getByTestId('option-by-person').check();
    await expect(page.getByTestId('feedback-report-use')).toContainText('Out of bounds for a usage report');
    await expect(page.getByTestId('feedback-report-use')).toContainText('not designed for evaluating individuals');
    await page.getByTestId('option-conversation').check();
    await expect(page.getByTestId('feedback-report-use')).toContainText('Keeps ground rule 1');

    /* Step 2. Three asks become one question, and the decider is named. */
    await page.getByTestId('next-frame').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Name the decision.');
    await expect(page.getByTestId('asks')).toContainText('Sales Operations');
    await expect(page.getByTestId('asks')).toContainText('two open coordinator roles');
    await expect(page.getByTestId('stage-decider')).toHaveCount(0);
    await page.getByTestId('option-cut-roles').check();
    await expect(page.getByTestId('feedback-framing')).toContainText('employment decision resting on a usage report');
    await page.getByTestId('option-ownership').check();
    await expect(page.getByTestId('feedback-framing')).toContainText('Keeps ground rule 2');
    await expect(page.getByTestId('stage-decider')).toContainText('Imani Brooks, Chief People Officer');
    await expect(page.getByTestId('stage-decider')).toContainText('You do not make the call');

    /* Step 3. Three leaders, three options. Each option shows who signs and what is left unowned. */
    await page.getByTestId('next-align').click();
    await expect(page.getByTestId('leader-support')).toContainText('Resists process');
    await expect(page.getByTestId('leader-finance')).toContainText('Wants a lot of process');
    await expect(page.getByTestId('leader-tools')).toContainText('Technical, wants requirements');
    await page.getByTestId('option-leave').check();
    await expect(page.getByTestId('signing-count')).toHaveText('1 of 3 would sign.');
    await expect(page.getByTestId('reaction-finance')).toHaveAttribute('data-signs', 'false');
    await expect(page.getByTestId('owners')).toContainText('Nobody');
    await page.getByTestId('option-shared').check();
    await expect(page.getByTestId('signing-count')).toHaveText('3 of 3 would sign.');
    await expect(page.getByTestId('owners')).not.toContainText('Nobody');
    await expect(page.getByTestId('owners')).toContainText('Finance and People, at February planning');
    await expect(page.getByTestId('feedback-option')).toContainText('Keeps ground rule 3');

    /* Step 4. The record is built from the choices. One choice is left. */
    await page.getByTestId('next-record').click();
    await expect(page.getByTestId('rules-kept')).toHaveText('3 of 4 kept');
    await expect(page.getByTestId('record-status')).toContainText('A draft');
    await expect(page.getByTestId('closing')).toHaveCount(0);
    await expect(page.getByTestId('next-adoption')).toHaveCount(0);
    await page.getByTestId('option-builders-first').check();
    await expect(page.getByTestId('rules-kept')).toHaveText('4 of 4 kept');
    await expect(page.getByTestId('record-status')).toContainText('Ready to hand over');
    const record = page.getByTestId('record');
    await expect(record).toContainText('Who owns the triage workflow');
    await expect(record).toContainText('Imani Brooks, Chief People Officer');
    await expect(record).toContainText('Who owns a workflow three teams now rely on');
    await expect(record).toContainText('One home, named owners');
    await expect(record).toContainText('That goes to February planning');
    await expect(record).toContainText('Proposed, not measured');
    await expect(page.getByTestId('closing')).toContainText('The decision is ready. Landing it comes next.');
    for (const rule of ['rule-evidence', 'rule-question', 'rule-owners', 'rule-people']) {
      await expect(page.getByTestId(`rule-${rule}`)).toHaveAttribute('data-status', 'kept');
    }

    /* The record downloads as a local file */
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-markdown').click()]);
    expect(download.suggestedFilename()).toMatch(/^groundwork-decision-record-\d{4}-\d{2}-\d{2}\.md$/);
    const markdown = readFileSync((await download.path())!, 'utf8');
    expect(markdown).toContain('# Decision record: Who owns the triage workflow');
    expect(markdown).toContain('Ready to hand over (4 of 4 ground rules kept)');
    expect(markdown).toContain('| Hosting and upkeep | Internal Tools (Dev Malhotra) |');
    expect(markdown).toContain('## Reopen this decision if');
    await expect(page.getByTestId('toast')).toContainText('Nothing was sent anywhere');

    /* Stage 5. The adoption plan follows the record: who hears what, from whom and when. */
    await page.getByTestId('next-adoption').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help three teams take it up.');
    await expect(page.getByTestId('switch-adoption')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('program-bar')).toHaveCount(0);
    await expect(page.getByTestId('step-rule')).toContainText('Ground rule 4');
    await expect(page.getByTestId('step-rule')).toHaveAttribute('data-status', 'kept');
    await expect(page.getByTestId('plan-basis')).toHaveAttribute('data-fit', 'matches');
    await expect(page.getByTestId('timeline').getByRole('listitem')).toHaveCount(9);
    // The first group to hear is selected, and its day is marked on the timeline.
    await expect(page.getByTestId('audience-builders')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('moment-builders')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('audience-panel')).toContainText('Marcus Bell. In person, before anyone else.');
    await expect(page.getByTestId('audience-message')).toContainText('Draft, not sent');
    await expect(page.getByTestId('audience-panel')).toContainText('Is this the first step to replacing us?');
    await page.getByTestId('audience-new-teams').click();
    await expect(page.getByTestId('audience-new-teams')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('audience-builders')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('audience-panel').getByRole('heading', { level: 3 })).toHaveText('Sales Operations and IT Helpdesk');
    await expect(page.getByTestId('moment-new-teams')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('moment-builders')).toHaveAttribute('data-active', 'false');
    await expect(page.getByTestId('first-week')).toContainText('Retire the copy');
    await expect(page.getByTestId('left-out')).toContainText('Any claim about time saved');

    const [plan] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-adoption').click()]);
    expect(plan.suggestedFilename()).toMatch(/^groundwork-adoption-plan-\d{4}-\d{2}-\d{2}\.md$/);
    const planText = readFileSync((await plan.path())!, 'utf8');
    expect(planText).toContain('# Adoption plan: Who owns the triage workflow');
    expect(planText).toContain('### 1. The two coordinators');
    expect(planText).toContain('the messages are drafts that nobody has received');
    expect(planText).toContain('## Left out of every message');
    await expect(page.getByTestId('toast')).toContainText('Nothing was sent anywhere');

    /* Stage 6. The measures: what the record says today, and what gets read later. */
    await page.getByTestId('next-measures').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Know whether it held.');
    await expect(page.getByTestId('switch-measures')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('step-rule')).toContainText('Ground rule 1');
    await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'ready');
    await expect(page.getByTestId('health-line')).toContainText('Ready to hand over');
    await expect(page.getByTestId('health-rules')).toContainText('4 of 4');
    await expect(page.getByTestId('health-owners')).toContainText('Nothing is left with nobody');
    await expect(page.getByTestId('health-leaders')).toContainText('3 of 3');
    // A real table: one header row and five measures. Baselines come from the November report.
    const table = page.getByTestId('measures-table');
    await expect(table.getByRole('row')).toHaveCount(6);
    await expect(table.getByRole('columnheader')).toHaveCount(5);
    await expect(page.getByTestId('baseline-pasted')).toHaveText('16%');
    await expect(page.getByTestId('baseline-one-pass')).toHaveText('71%');
    await expect(page.getByTestId('baseline-teams-on-shared')).toHaveText('0 of 3');
    // Nothing after go-live has a value, and the table says so.
    await expect(page.getByTestId('measure-teams-on-shared')).toContainText('No reading yet');
    await expect(page.getByTestId('measure-one-pass')).toContainText('No target. Compare with November');
    await expect(page.getByTestId('measure-approved-changes')).toContainText('Nothing is read at this point.');
    await expect(page.getByTestId('split-with')).toContainText('82%');
    await expect(page.getByTestId('split-with')).toContainText('658 of 802 sessions');
    await expect(page.getByTestId('split-without')).toContainText('54%');
    // Three measures were asked for and declined, each with a reason.
    await expect(page.getByTestId('declined').getByRole('listitem')).toHaveCount(3);
    await expect(page.getByTestId('declined-hours-saved')).toContainText('any figure would be invented');
    await expect(page.getByTestId('declined-per-person')).toContainText('a ranking of people');
    await page.getByTestId('ask-no-hours').click();
    await expect(page.getByTestId('guide-answer').last()).toHaveAttribute('data-kind', 'entry');
    await page.getByTestId('guide-minimize').click();

    /* Back at the portfolio, the board has moved with the run. */
    await page.getByTestId('next-portfolio').click();
    await expect(page.getByTestId('home')).toBeVisible();
    await expect(page.getByTestId('program-stage-triage')).toHaveText('At Adopt, stage 5 of 6');
    await expect(page.getByTestId('program-triage')).toHaveAttribute('data-stage', 'adopt');
    await expect(page.getByTestId('program-details-triage')).toContainText('The record is ready to hand over');

    /* Refresh keeps the choices. Direct links survive a reload. */
    await page.reload();
    await expect(page.getByTestId('program-stage-triage')).toHaveText('At Adopt, stage 5 of 6');
    await page.goto('/#/align');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bring three leaders to one option.');
    await expect(page.getByTestId('option-shared')).toBeChecked();
    await expect(page.getByTestId('nav-align')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('switch-program')).toHaveAttribute('aria-current', 'true');
    await expect(page.getByTestId('save-status')).toContainText(/Saved in this browser|Choices save in this browser/);
    await page.getByTestId('nav-brief').click();
    await expect(page.getByTestId('start-guide')).toHaveText('Open the record');
    for (const step of ['signal', 'frame', 'align', 'record']) {
      await expect(page.getByTestId(`brief-step-${step}`)).toHaveAttribute('data-done', 'true');
    }
    await page.goto('/#/measures');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Know whether it held.');
    await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'ready');

    /* Starting over clears the choices */
    await page.getByTestId('open-reset').click();
    await page.getByTestId('reset-everything').click();
    await expect(page.getByTestId('home')).toBeVisible();
    await expect(page.getByTestId('program-stage-triage')).toHaveText('At Signal, stage 1 of 6');
    // The foot of the portfolio names the next view, as every view does.
    await page.getByTestId('next-program').click();
    await expect(page.getByTestId('switch-program')).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('start-guide')).toHaveText('Start with the signal');
    await page.getByTestId('nav-record').click();
    await expect(page.getByTestId('rules-kept')).toHaveText('0 of 4 kept');

    expect(external, 'no request should leave localhost').toEqual([]);
    expect(errors, 'no uncaught page errors').toEqual([]);
  });

  test('weak choices produce a record, a plan and measures that say where it would not hold', async ({ page }) => {
    await openFresh(page, '/#/signal');
    await page.getByTestId('ws-triage').click();
    await page.getByTestId('option-forward').check();
    await page.getByTestId('next-frame').click();
    await page.getByTestId('option-rollout').check();
    await page.getByTestId('next-align').click();
    await page.getByTestId('option-centralise').check();
    await expect(page.getByTestId('signing-count')).toHaveText('1 of 3 would sign.');
    await page.getByTestId('next-record').click();
    await page.getByTestId('option-wiki').check();

    await expect(page.getByTestId('rules-kept')).toHaveText('0 of 4 kept');
    await expect(page.getByTestId('record-status')).toContainText('Not ready to hand over');
    await expect(page.getByTestId('rule-rule-owners')).toHaveAttribute('data-status', 'broken');
    await expect(page.getByTestId('closing')).toHaveCount(0);
    await expect(page.getByTestId('record')).toContainText('Gap.');
    await expect(page.getByTestId('record-owners')).toContainText('Nobody in Support');
    // The staffing question is never decided from the report, whatever was chosen.
    await expect(page.getByTestId('record')).toContainText('the usage report is not part of it');

    // The plan says it follows a different recommendation, and the measures show the gaps.
    await page.getByTestId('next-adoption').click();
    await expect(page.getByTestId('plan-basis')).toHaveAttribute('data-fit', 'differs');
    await expect(page.getByTestId('plan-basis')).toContainText('This plan follows “One home, named owners”');
    await expect(page.getByTestId('step-rule')).toHaveAttribute('data-status', 'broken');
    await page.getByTestId('next-measures').click();
    await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'gaps');
    await expect(page.getByTestId('health-line')).toContainText('Not ready to hand over');
    await expect(page.getByTestId('health-rules')).toContainText('0 of 4');
    await expect(page.getByTestId('health-owners')).toContainText('left with nobody');
    await expect(page.getByTestId('health-leaders')).toContainText('1 of 3');
    // The portfolio keeps the program at Record until its record is ready.
    await page.getByTestId('switch-portfolio').click();
    await expect(page.getByTestId('program-stage-triage')).toHaveText('At Record, stage 4 of 6');
    await expect(page.getByTestId('program-details-triage')).toContainText('It keeps 0 of 4 ground rules');

    // A broken rule links back to the choice behind it.
    await page.goto('/#/record');
    await page.getByTestId('rule-rule-owners').getByRole('link', { name: 'Change this choice' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bring three leaders to one option.');
    await page.getByTestId('option-shared').check();
    await page.getByTestId('nav-record').click();
    await expect(page.getByTestId('rules-kept')).toHaveText('1 of 4 kept');
  });

  test('an unfinished record shows what is still open and where to go', async ({ page }) => {
    await openFresh(page, '/#/record');
    await expect(page.getByTestId('rules-kept')).toHaveText('0 of 4 kept');
    await expect(page.getByTestId('record-status')).toContainText('A draft');
    await expect(page.getByTestId('record')).toContainText('Not chosen yet.');
    await page.getByTestId('record').getByRole('link', { name: 'Go to Frame' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Name the decision.');
  });

  test('the plan and the measures can be read before any choice, and say what is still open', async ({ page }) => {
    await openFresh(page, '/#/adoption');
    await expect(page.getByTestId('plan-basis')).toHaveAttribute('data-fit', 'open');
    await expect(page.getByTestId('plan-basis')).toContainText('Your run has no recommendation yet');
    await expect(page.getByTestId('step-rule')).toHaveAttribute('data-status', 'open');
    await expect(page.getByTestId('audience-message')).toContainText('Draft, not sent');

    await page.getByTestId('switch-measures').click();
    await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'open');
    await expect(page.getByTestId('health-line')).toHaveText('A draft. Some choices are still open.');
    for (const meter of ['rules', 'owners', 'leaders']) {
      await expect(page.getByTestId(`health-${meter}`)).toHaveAttribute('data-open', 'true');
      await expect(page.getByTestId(`health-${meter}`)).toContainText('Open');
    }
    // The baselines do not depend on the visitor's choices. They come from the report.
    await expect(page.getByTestId('baseline-one-pass')).toHaveText('71%');
    await page.getByTestId('health').getByRole('link', { name: 'Open the record' }).click();
    await expect(page.getByTestId('rules-kept')).toHaveText('0 of 4 kept');
  });

  test('blocked browser storage falls back to memory and says so', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('storage blocked');
        },
      });
    });
    await page.goto('/#/frame');
    await expect(page.getByTestId('save-status')).toContainText('Not saved to this browser');
    await page.getByTestId('option-ownership').check();
    await expect(page.getByTestId('stage-decider')).toBeVisible();
  });

  test('the About drawer states the boundaries and how the demo maps to the role', async ({ page }) => {
    await openFresh(page);
    await page.getByTestId('open-about').click();
    const about = page.getByTestId('about-drawer');
    await expect(about).toContainText('It is not an Anthropic product');
    await expect(about.getByTestId('role-fit')).toContainText('Own the priorities of several company-wide programs');
    await expect(about.getByTestId('role-fit')).toContainText('Lead cross-team work to a clear, documented decision');
    await expect(about.getByTestId('role-fit')).toContainText('Help leaders and teams understand and adopt new ways of working');
    await expect(about.getByTestId('role-fit')).toContainText('Not shown.');
    await expect(about.getByTestId('ground-rules')).toContainText('Reports describe work, never people');
    await expect(about.getByTestId('ask-mode')).toContainText('Scripted answers');
    await expect(about.getByTestId('visit-analytics')).toContainText('No visit analytics are running in this copy');
    await expect(about.getByTestId('source-src-role')).toContainText('Workforce Transformation Program Manager');
    await expect(about.getByTestId('source-src-smart-reports-doc')).toContainText('Checked 2026-11-30');
    // Focus stays inside the dialog.
    for (let i = 0; i < 30; i += 1) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(about).toBeHidden();
    await expect(page.getByTestId('open-about')).toBeFocused();
  });

  test('reduced motion keeps the banner still and every view readable', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByTestId('banner')).toBeVisible();
    // With nothing moving there is nothing to pause, so the control is not offered.
    await expect(page.getByTestId('banner-pause')).toHaveCount(0);
    await expect(page.getByTestId('banner-line')).toBeVisible();
    await page.getByTestId('switch-measures').click();
    await expect(page.getByTestId('baseline-one-pass')).toHaveText('71%');
    await context.close();
  });
});

test.describe('guide dock', () => {
  test('answers from a reviewed set, admits what it does not know and minimizes', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).hostname !== 'localhost') external.push(request.url());
    });
    await openFresh(page, '/#/signal');
    // The dock never opens on its own.
    await expect(page.getByTestId('guide-panel')).toHaveCount(0);
    await page.getByTestId('guide-launcher').click();
    const panel = page.getByTestId('guide-panel');
    await expect(panel.getByTestId('guide-mode')).toHaveText('Scripted answers');
    await expect(panel.getByTestId('guide-note')).toContainText('Nothing you type leaves this browser');

    await panel.getByTestId('guide-suggestion-what-is-smart-report').click();
    await expect(panel.getByTestId('guide-answer').last()).toHaveAttribute('data-kind', 'entry');
    await expect(panel.getByTestId('guide-answer').last()).toContainText('28 days');

    await panel.getByTestId('guide-input').fill('Can the report decide the headcount for those roles?');
    await panel.getByTestId('guide-send').click();
    await expect(panel.getByTestId('guide-answer').last()).toContainText('employment decisions');

    await panel.getByTestId('guide-input').fill('zxqv plumbus');
    await page.keyboard.press('Enter');
    await expect(panel.getByTestId('guide-answer').last()).toHaveAttribute('data-kind', 'none');

    await page.keyboard.press('Escape');
    await expect(page.getByTestId('guide-panel')).toHaveCount(0);
    await expect(page.getByTestId('guide-launcher')).toBeFocused();

    // A page can hand the dock a question.
    await page.getByTestId('ws-triage').click();
    await page.getByTestId('ask-automating').click();
    await expect(page.getByTestId('guide-answer').last()).toHaveAttribute('data-kind', 'entry');
    await page.getByTestId('guide-minimize').click();
    await expect(page.getByTestId('guide-panel')).toHaveCount(0);
    expect(external, 'the dock makes no network request').toEqual([]);
  });

  test('takes a question from each of the new views and offers ones that fit it', async ({ page }) => {
    await openFresh(page);
    await page.getByTestId('ask-parked').click();
    const panel = page.getByTestId('guide-panel');
    await expect(panel.getByTestId('guide-answer').last()).toHaveAttribute('data-kind', 'entry');
    await expect(panel.getByTestId('guide-suggestion-priorities')).toBeVisible();
    await page.getByTestId('guide-minimize').click();

    await page.getByTestId('switch-adoption').click();
    await page.getByTestId('ask-usage-tracked').click();
    await expect(panel.getByTestId('guide-answer').last()).toHaveAttribute('data-kind', 'entry');
    await expect(panel.getByTestId('guide-suggestion-who-hears')).toBeVisible();
    await page.getByTestId('guide-minimize').click();

    await page.getByTestId('switch-measures').click();
    await page.getByTestId('ask-guardrail').click();
    await expect(panel.getByTestId('guide-answer').last()).toContainText('82% of triage sessions');
    await expect(panel.getByTestId('guide-suggestion-no-hours')).toBeVisible();
  });
});

test.describe('narrow screens @narrow', () => {
  test('the four views and the four steps work on a phone @narrow', async ({ page }) => {
    await openFresh(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn shared problems into decisions that hold.');
    await noHorizontalOverflow(page);
    await page.getByTestId('program-toggle-report-rules').click();
    await expect(page.getByTestId('program-toggle-report-rules')).toHaveAttribute('aria-expanded', 'true');
    await noHorizontalOverflow(page);

    await page.getByTestId('switch-program').click();
    await noHorizontalOverflow(page);
    await page.getByTestId('hero-ask-tools').click();
    await expect(page.getByTestId('hero-line-done')).toHaveAttribute('data-active', 'true');

    await page.getByTestId('start-guide').click();
    await noHorizontalOverflow(page);
    await runStrongPath(page);
    await noHorizontalOverflow(page);
    await expect(page.getByTestId('rules-kept')).toHaveText('4 of 4 kept');
    await expect(page.getByTestId('record')).toContainText('One home, named owners');

    await page.getByTestId('next-adoption').click();
    await noHorizontalOverflow(page);
    await page.getByTestId('audience-company').click();
    await expect(page.getByTestId('audience-panel').getByRole('heading', { level: 3 })).toHaveText('Everyone else');
    await noHorizontalOverflow(page);

    await page.getByTestId('next-measures').click();
    await noHorizontalOverflow(page);
    await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'ready');
    // Stacked on a phone, every later cell still says that it is not due.
    await expect(page.getByTestId('measure-pasted')).toContainText('Not due. Should show');

    await page.getByTestId('switch-program').click();
    await page.getByTestId('nav-align').click();
    await noHorizontalOverflow(page);
    await page.getByTestId('nav-signal').click();
    await noHorizontalOverflow(page);
    await page.reload();
    await expect(page.getByTestId('option-conversation')).toBeChecked();
  });
});
