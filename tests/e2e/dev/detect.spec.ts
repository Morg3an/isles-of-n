import { expect as baseExpect, test, type Page } from '@playwright/test';

// The development server compiles the worker on first use, which can take over 5 seconds.
const expect = baseExpect.configure({ timeout: 15_000 });

const code = (page: Page) => page.getByLabel('Code');
const says = (page: Page, line: RegExp) => expect(page.getByRole('main').getByRole('status')).toHaveText(line);

/** Opens the page, and lists each request for the worker, which holds the parser. */
async function open(page: Page) {
  const loaded: string[] = [];
  page.on('request', (request) => void (request.url().includes('src_detect_worker') && loaded.push(request.url())));
  await page.goto('/dev/runner');
  await expect(code(page)).toBeEnabled();
  return loaded;
}

test('Genny notices `any`, and the parser loads only once the player types', async ({ page }) => {
  const loaded = await open(page);
  await page.waitForLoadState('networkidle');
  expect(loaded).toEqual([]);
  await code(page).fill('// any\nlet company = "any";');
  await expect.poll(() => loaded.length).toBeGreaterThan(0);
  await code(page).fill('function f(nums: any) {}');
  await says(page, /`any`/);
  await expect(code(page)).toBeFocused();
});

test('she wonders about a loop in a loop', async ({ page }) => {
  await open(page);
  await code(page).fill('for (const a of as) { for (const b of bs) {} }');
  await says(page, /loop/i);
});

test('running tests still works when the worker does not load', async ({ page }) => {
  await page.route(/src_detect_worker/, (route) => route.abort());
  const loaded = await open(page);
  await code(page).fill('function double(n: any) { return n * 2; }');
  await expect.poll(() => loaded.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect(page.getByRole('log')).toContainText('{"kind":"finished"}');
  await expect(page.getByRole('main').getByRole('status')).toHaveText('');
});
