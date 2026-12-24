import { globSync, readFileSync } from 'node:fs';
import { expect, test, type Request } from '@playwright/test';

// Written out in full, not imported, so a change to the policy has to be made twice on purpose.
const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

for (const path of ['/', '/no-such-page', '/runner/no-such-page']) {
  test(`${path} sends the exact security headers`, async ({ request }) => {
    const headers = (await request.get(path)).headers();
    expect(headers['content-security-policy']).toBe(CSP);
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
  });
}

test('a .css.ts style reaches the page, and the policy blocks nothing we need', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await expect(page.locator('[data-hover]')).toHaveCSS('background-image', 'linear-gradient(165deg, rgb(10, 42, 102), rgb(49, 120, 198))');
  expect(await page.evaluate(async () => [...(await document.fonts.ready)].some((font) => font.status === 'loaded'))).toBe(true);
  expect(errors).toEqual([]);
});

test('every link in the bar opens a real page', async ({ page, request }) => {
  await page.goto('/map');
  const links = await page.getByRole('banner').getByRole('link').evaluateAll((all) => all.map((link) => link.getAttribute('href') ?? ''));
  expect(links).toContain('/map');
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
});

test('development pages are not on the real site', async ({ request }) => {
  expect((await request.get('/dev/styles')).status()).toBe(404);
  expect((await request.get('/dev/runner')).status()).toBe(404);
  expect((await request.get('/dev/player')).status()).toBe(404);
});

// The lesson pages are the ones in the build, so each is checked from the day it is published.
const lessons = globSync('.next/server/app/island/*/*.html').map((file) => file.slice('.next/server/app'.length, -'.html'.length));
for (const path of ['/', '/map', ...lessons]) {
  test(`${path} sends at most 200 KB of compressed JavaScript`, async ({ page }) => {
    const scripts: Request[] = [];
    page.on('requestfinished', (request) => {
      if (request.resourceType() === 'script') scripts.push(request);
    });
    await page.goto(path);
    // Anything the page asks for once it runs counts too.
    await page.waitForTimeout(2_000);
    const sizes = await Promise.all(scripts.map(async (request) => (await request.sizes()).responseBodySize));
    expect(sizes.length).toBeGreaterThan(3);
    expect(sizes.reduce((sum, size) => sum + size, 0)).toBeLessThanOrEqual(200 * 1024);
  });
}

test('draft lessons are not on the real site', async ({ request }) => {
  expect((await request.get('/island/lighthouse-point/sample')).status()).toBe(404);
  // Everything a browser can ask for: scripts, and the pages built ahead of time.
  const files = globSync('.next/{static,server/app}/**/*.{js,html,rsc,json}').filter((file) => !/server\/app\/.*\.js$/.test(file));
  expect(files.length).toBeGreaterThan(10);
  expect(files.filter((file) => /Sample lesson|Find a number by halving|Find the first of many/.test(readFileSync(file, 'utf8')))).toEqual([]);
});
