// Run from the project root after npm ci and npm run build.
// node scripts/verify-pages.mjs                       # Temporary local preview under the Pages path
// node scripts/verify-pages.mjs <full Pages URL>      # An existing deployment
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const prefix = '/Groundwork/';
const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
let server;
let browser;

try {
  let target = process.argv[2];
  if (!target) {
    assert.ok(existsSync('dist/index.html'), 'Run npm run build from the project root first.');
    server = await preview({
      configFile: false,
      base: prefix,
      appType: 'mpa',
      preview: { host: '127.0.0.1', port: 0 },
    });
    target = new URL(prefix, `http://127.0.0.1:${server.httpServer.address().port}`).href;
  }
  const base = new URL(target);
  const allowedProtocol = base.protocol === 'https:' || (base.protocol === 'http:' && loopbackHosts.has(base.hostname));
  assert.ok(allowedProtocol, 'Pass the HTTPS deployment URL or an HTTP loopback URL.');
  assert.equal(base.pathname, prefix, 'Use the deployed prefix including the trailing slash.');
  assert.ok(!base.search && !base.hash, 'Start with the site URL before any query or hash.');

  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  // A release check should not be counted as a visit.
  await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
  const failures = [];
  const assets = new Set();
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('requestfailed', (request) => failures.push(`${request.url()} failed: ${request.failure()?.errorText}`));
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.origin !== base.origin) return;
    if (response.status() >= 400) failures.push(`${response.status()} ${url.pathname}`);
    if (['script', 'stylesheet', 'font', 'image'].includes(response.request().resourceType())) assets.add(url.pathname);
  });

  const home = await page.goto(base.href);
  assert.ok(home?.ok(), `Portfolio returned ${home?.status()}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Turn shared problems into decisions that hold.');
  await expect(page.getByTestId('board').getByRole('heading', { level: 3 })).toHaveCount(4);
  await expect(page.getByTestId('program-stage-triage')).toHaveText('At Signal, stage 1 of 6');
  await expect(page).toHaveTitle(/Groundwork/);
  for (const family of ['Newsreader Variable', 'Instrument Sans Variable']) {
    const faces = await page.evaluate(async (name) => (await document.fonts.load(`16px "${name}"`)).length, family);
    assert.ok(faces > 0, `Expected the bundled font ${family} to load.`);
  }

  // A visitor opens the program that is due and makes one choice of their own.
  await page.getByTestId('open-program').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Who owns the triage workflow?');
  await page.getByTestId('start-guide').click();
  await page.getByTestId('ws-triage').click();
  await page.getByTestId('option-forward').check();
  await page.getByTestId('nav-home').click();

  // The worked example opens the finished record and survives a reload.
  await page.getByTestId('open-example').click();
  await expect(page).toHaveURL(new URL('?example=worked#/record', base).href);
  await expect(page.getByTestId('rules-kept')).toHaveText('4 of 4 kept');
  await expect(page.getByTestId('record')).toContainText('One home, named owners');
  await page.reload();
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toBeVisible();
  await expect(page.getByTestId('rules-kept')).toHaveText('4 of 4 kept');

  // Inside the example, the plan and the measures read from the finished record.
  await page.getByTestId('switch-adoption').click();
  await expect(page.getByTestId('plan-basis')).toHaveAttribute('data-fit', 'matches');
  await page.getByTestId('switch-measures').click();
  await expect(page.getByTestId('health')).toHaveAttribute('data-status', 'ready');
  await expect(page.getByTestId('baseline-one-pass')).toHaveText('71%');

  // Leaving it returns to the visitor's own run, unchanged.
  await page.getByRole('link', { name: 'Return to my own run' }).click();
  await expect(page).toHaveURL(new URL('#/', base).href);
  await page.getByTestId('switch-program').click();
  await page.getByTestId('nav-signal').click();
  await expect(page.getByTestId('option-forward')).toBeChecked();
  await page.getByTestId('nav-record').click();
  await expect(page.getByTestId('rules-kept')).toHaveText('0 of 4 kept');

  // A direct link to a step, and to a view after the decision, survives a reload.
  for (const [hash, title] of [
    ['#/align', 'Bring three leaders to one option.'],
    ['#/adoption', 'Help three teams take it up.'],
    ['#/measures', 'Know whether it held.'],
  ]) {
    const deepLink = new URL(hash, base);
    await page.goto(deepLink.href);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await page.reload();
    await expect(page).toHaveURL(deepLink.href);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  }

  for (const path of assets) assert.ok(path.startsWith(base.pathname), `Unexpected root-relative asset: ${path}`);
  for (const extension of ['.js', '.css', '.woff2']) {
    assert.ok(
      [...assets].some((path) => path.endsWith(extension)),
      `Missing network response for ${extension}`,
    );
  }
  assert.deepEqual(failures, [], 'Browser errors or failed requests');
  console.log(
    `Passed ${base.href} with ${assets.size} scoped assets: portfolio, program, worked example, restored run and deep-link reloads.`,
  );
} finally {
  await Promise.all([browser?.close(), server?.close()]);
}
