import { expect, type Page, test } from '@playwright/test';
import { collectProblems, expectAccessible, expectNoOverflow } from './helpers';

function appHtml(heading: string, script = ''): string {
  return `<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><h1>${heading}</h1><script>${script}</script></body></html>`;
}

/** Answers each build with the next document and records the request bodies. */
async function mockGenerate(page: Page, documents: string[]) {
  const requests: Array<{ prompt: string; currentCode?: string }> = [];
  await page.route('**/api/generate', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      contentType: 'text/plain; charset=utf-8',
      headers: { 'X-Model-Used': 'openai/gpt-oss-20b' },
      body: documents[Math.min(requests.length, documents.length) - 1],
    });
  });
  return requests;
}

const preview = (page: Page) =>
  page.frameLocator('iframe[sandbox]').first().locator('h1');

async function buildFromHome(page: Page, prompt: string) {
  await page.goto('/');
  await page.getByLabel('App description').fill(prompt);
  await page.getByRole('button', { name: 'Generate' }).click();
}

test('builds from the home page, refines, and keeps the work after a reload', async ({
  page,
}, testInfo) => {
  const problems = collectProblems(page);
  const requests = await mockGenerate(page, [
    appHtml('First'),
    appHtml('Second'),
  ]);

  await buildFromHome(page, 'Build a notes app');
  await expect(preview(page)).toHaveText('First');
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Notes app');

  await page
    .getByLabel('Ask for changes')
    .filter({ visible: true })
    .fill('Add search');
  await page
    .getByRole('button', { name: 'Send changes' })
    .filter({ visible: true })
    .click();
  await expect(preview(page)).toHaveText('Second');
  expect(requests).toHaveLength(2);
  expect(requests[0].currentCode).toBeUndefined();
  expect(requests[1]).toMatchObject({
    prompt: 'Add search',
    currentCode: appHtml('First'),
  });

  await expectNoOverflow(page);
  await expectAccessible(page);

  await page.reload();
  await expect(preview(page)).toHaveText('Second');
  if (testInfo.project.name !== 'desktop-chromium') {
    await page.getByLabel('Open versions and chat panel').click();
  }
  await page.getByRole('button', { name: /v1.*Build a notes app/ }).click();
  await expect(preview(page)).toHaveText('First');
  expect(problems).toEqual([]);
});

// Regression: the app was dropped if the build ended while the URL was being cleaned.
test('keeps an app that is ready at once on a slow device', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  for (const delay of [45, 65, 90, 115]) {
    await page.unroute('**/api/generate');
    await page.route('**/api/generate', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, delay));
      await route.fulfill({
        contentType: 'text/plain; charset=utf-8',
        body: appHtml(`After ${delay}`),
      });
    });
    await buildFromHome(page, 'Build a quick app');
    await expect(preview(page)).toHaveText(`After ${delay}`);
  }
});

test('generated code cannot read the storage of the site', async ({
  page,
  context,
}) => {
  const probe =
    "document.querySelector('h1').textContent = String(localStorage.getItem('prompt2app_projects_v2')) + ' ' + window.origin;";
  await mockGenerate(page, [appHtml('x', probe)]);
  await buildFromHome(page, 'Build a probe');
  await expect(preview(page)).toHaveText('null null');

  // Regression: the new tab used to run generated code on the site origin.
  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    page
      .getByRole('button', { name: /^Open( preview in new tab)?$/ })
      .filter({ visible: true })
      .first()
      .click(),
  ]);
  await expect(preview(tab)).toHaveText('null null');
});

test('reports runtime errors of the preview and can fix them', async ({
  page,
}) => {
  const requests = await mockGenerate(page, [
    appHtml('Broken', "setTimeout(() => { throw new Error('boom'); }, 50);"),
    appHtml('Fixed'),
  ]);
  await buildFromHome(page, 'Build a broken app');
  const banner = page.getByRole('alert').filter({ hasText: 'boom' });
  await expect(banner).toBeVisible();

  await page.getByRole('button', { name: 'Fix error' }).click();
  await expect(preview(page)).toHaveText('Fixed');
  await expect(banner).toBeHidden();
  expect(requests[1].prompt).toContain('boom');
});

// Regression for CodeQL js/missing-origin-check.
test('ignores error messages that do not come from the preview', async ({
  page,
}) => {
  await mockGenerate(page, [appHtml('Fine')]);
  await buildFromHome(page, 'Build a calm app');
  await expect(preview(page)).toHaveText('Fine');

  const srcdoc = await page
    .locator('iframe[sandbox]')
    .first()
    .getAttribute('srcdoc');
  const instanceId = JSON.parse(
    srcdoc?.match(/INSTANCE_ID = (".*?");/)?.[1] ?? '""'
  );
  expect(instanceId).not.toBe('');
  await page.evaluate((id) => {
    window.postMessage(
      {
        type: 'PROMPT2APP_RUNTIME_ERROR',
        instanceId: id,
        payload: { message: 'forged' },
      },
      '*'
    );
  }, instanceId);
  await page.waitForTimeout(300);
  await expect(page.getByText('forged')).toBeHidden();
});

test('shows API errors and returns to the composer', async ({ page }) => {
  await page.route('**/api/generate', (route) =>
    route.fulfill({ status: 429, json: { error: 'Too many requests.' } })
  );
  await buildFromHome(page, 'Build anything');
  await expect(
    page.getByText('Too many requests.', { exact: true })
  ).toBeVisible();
  await expect(page.getByLabel('App description')).toHaveValue(
    'Build anything'
  );
});

test('stops a running build', async ({ page }) => {
  await page.route('**/api/generate', () => undefined);
  await buildFromHome(page, 'Build something slow');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Something slow'
  );
  await page.getByRole('button', { name: 'Start a new app' }).click();
  await expect(page.getByLabel('App description')).toHaveValue('');
});

test('views, downloads and deletes an app', async ({ page }) => {
  await mockGenerate(page, [appHtml('Saved')]);
  await buildFromHome(page, 'Build a saved app');
  await expect(preview(page)).toHaveText('Saved');

  await page
    .getByRole('button', { name: 'Code', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page.getByText('<h1>Saved</h1>')).toBeVisible();
  await expectAccessible(page);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /^(Download HTML|Save)$/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('saved-app-v1.html');

  await page
    .getByRole('button', { name: 'Open saved apps (1)' })
    .filter({ visible: true })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Clear all' }).click();
  await page.getByRole('button', { name: /Delete all 1/ }).click();
  await expect(
    page.getByRole('heading', { name: 'What do you want to build?' })
  ).toBeVisible();
});

test('enhances a prompt', async ({ page }) => {
  await page.route('**/api/enhance', (route) =>
    route.fulfill({ json: { enhancedPrompt: 'A detailed todo app' } })
  );
  await page.goto('/studio');
  await page.getByLabel('App description').fill('todo');
  await page.getByRole('button', { name: 'Enhance' }).click();
  await expect(page.getByLabel('App description')).toHaveValue(
    'A detailed todo app'
  );
});
