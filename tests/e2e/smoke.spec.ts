import { expect, test } from '@playwright/test';
import { collectProblems, expectAccessible, expectNoOverflow } from './helpers';

const ROUTES = ['/', '/studio', '/privacy', '/terms'];

for (const route of ROUTES) {
  test(`renders ${route} without errors, overflow or a11y problems`, async ({
    page,
  }) => {
    const problems = collectProblems(page);
    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute(
      'href',
      `https://prompt2app.tanisheesh.in${route === '/' ? '' : route}`
    );
    const title = await page.title();
    expect(title.length).toBeLessThanOrEqual(60);

    await expectNoOverflow(page);
    await expectAccessible(page);
    expect(problems).toEqual([]);
  });
}

test('unknown pages answer with a real 404', async ({ page }) => {
  const response = await page.goto('/definitely-not-a-page');
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { name: 'This page does not exist' })
  ).toBeVisible();
  await expectNoOverflow(page);
  await expectAccessible(page);
});

test('health, robots, sitemap and llms.txt answer', async ({ request }) => {
  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: 'ok' });

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Allow: /api/openapi.json');
  expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);

  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url).pathname
  );
  expect(paths).toHaveLength(5);
  for (const path of paths) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  expect((await request.get('/llms.txt')).status()).toBe(200);
});

test('crawlers can read the API docs', async ({ request }) => {
  const docs = await request.get('/api-docs');
  expect(await docs.text()).toContain('<h1>Prompt2App API</h1>');
});

test('home page has a working 1200x630 social card', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const meta = (key: string) =>
    page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();
  await expect(meta('og:image:width')).toHaveAttribute('content', '1200');
  await expect(meta('og:image:height')).toHaveAttribute('content', '630');
  await expect(meta('twitter:card')).toHaveAttribute(
    'content',
    'summary_large_image'
  );
  const image = await meta('og:image').getAttribute('content');
  const { pathname, search } = new URL(image ?? '', page.url());
  const res = await request.get(`${pathname}${search}`);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/');
});

test('footer shows the year, credits and live status', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer).toContainText(String(new Date().getFullYear()));
  for (const href of [
    'https://tanisheesh.in',
    'https://github.com/nishant-codess',
    'https://github.com/sponsors/tanisheesh',
    'https://buymeacoffee.com/tanisheesh',
    '/privacy',
    '/terms',
    '/api-docs',
  ]) {
    await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
  }
  await expect(footer).toContainText('All Systems Functional');
});

test('footer does not claim to be healthy when it is not', async ({ page }) => {
  await page.route('**/api/health', (route) =>
    route.fulfill({ status: 503, json: { status: 'degraded' } })
  );
  await page.goto('/');
  await expect(page.locator('footer')).toContainText('System Degraded');
});
