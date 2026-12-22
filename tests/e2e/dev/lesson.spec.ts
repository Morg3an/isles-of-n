import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const main = (page: Page) => page.getByRole('main');
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true });
/** The line of code that is highlighted. */
const line = (page: Page) => page.getByRole('region', { name: 'The code' }).locator('[aria-current]');

/** With a clock that the test moves, so nothing waits. */
async function open(page: Page, path = '/island/lighthouse-point/sample') {
  await page.clock.install();
  await page.goto(path);
  // Before React is ready, a press does nothing.
  await expect(async () => {
    await button(page, 'Step').click();
    await expect(button(page, 'Restart')).toBeEnabled({ timeout: 500 });
  }).toPass();
  await button(page, 'Restart').click();
}

test('a draft lesson opens in development, with a label', async ({ page }) => {
  await page.goto('/island/lighthouse-point/sample');
  await expect(page.getByRole('heading', { name: 'Sample lesson' })).toBeVisible();
  await expect(page.getByText('Draft', { exact: true })).toBeVisible();
});

test('stepping by keyboard to the end finishes the step, and it is still finished after a reload', async ({ page }) => {
  await open(page);
  await expect(main(page)).toContainText('Look 1, from 2 to 91. The middle number is 23. That is too small');
  await expect(line(page)).toHaveText('    if (nums[mid] < target) lo = mid + 1;');
  await expect(button(page, 'Back')).toBeDisabled();
  for (let i = 0; i < 3; i++) await button(page, 'Step').press('Enter');
  await expect(main(page)).toContainText('Found it at index 9.');
  await expect(line(page)).toHaveText('    if (nums[mid] === target) return mid;');
  await expect(main(page)).toContainText('Checking one by one from the start takes 10 looks. Halving took 4.');
  await expect(button(page, 'Step')).toBeDisabled();
  // Switched off, but the keyboard stays on it, and another press does nothing.
  await button(page, 'Step').press('Enter');
  await expect(button(page, 'Step')).toBeFocused();
  await expect(main(page)).toContainText('Found it at index 9.');
  await button(page, 'Back').press('Enter');
  await expect(main(page)).toContainText('Look 3, from 56 to 91.');
  await page.goto('/logbook');
  await expect(page.getByText('1 step finished, 0 answers written, 1 day played.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^1 step finished/)).toBeVisible();
});

test('Play moves by itself, Pause stops it, and tapping a number searches for it', async ({ page }) => {
  await open(page);
  await button(page, 'Play').click();
  await page.clock.runFor(5000);
  await expect(main(page)).toContainText('Look 1');
  await page.clock.runFor(1500);
  await expect(main(page)).toContainText('Look 2');
  await button(page, 'Pause').click();
  await page.clock.runFor(10_000);
  await expect(main(page)).toContainText('Look 2');

  await button(page, 'Search for 23').click();
  await expect(main(page)).toContainText('Looking for 23.');
  await expect(main(page)).toContainText('Found it at index 5.');
  await button(page, 'Search for 2').click();
  await expect(button(page, 'Search for 2')).toHaveAttribute('aria-pressed', 'true');
  for (let i = 0; i < 3; i++) await page.clock.runFor(6500);
  await expect(main(page)).toContainText('Found it at index 0.');
  await expect(button(page, 'Play')).toBeVisible();
  await button(page, 'Play').click();
  await expect(main(page)).toContainText('Look 1');
});

for (const width of [1280, 390, 360]) {
  test(`${width} px: no sideways scroll, big targets, no axe problems`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await button(page, 'Step').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const one of await main(page).getByRole('button').all()) {
      const box = await one.boundingBox();
      expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('another visual works in the same player', async ({ page }) => {
  await open(page, '/dev/player');
  await expect(main(page)).toContainText('n is 2.');
  await button(page, '2, start from 3').click();
  await expect(main(page)).toContainText('n is 3.');
  for (let i = 0; i < 3; i++) await button(page, 'Step').click();
  await expect(main(page)).toContainText('It took 3 steps.');
});

test('HTML in a saved draft shows as text', async ({ page }) => {
  const draft = '<img src=x onerror=alert(1)>';
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => void (dialogs.push(dialog.message()), dialog.dismiss()));
  await open(page);
  await button(page, 'Step').click();
  for (let i = 0; i < 2; i++) await button(page, 'Step').click();
  await page.evaluate((text) => {
    const save = JSON.parse(localStorage.getItem('isles-of-n') ?? '');
    localStorage.setItem('isles-of-n', JSON.stringify({ ...save, drafts: { 'lighthouse-point/sample/explain': text } }));
  }, draft);
  await page.goto('/dev/runner');
  await expect(page.getByText(draft)).toBeVisible();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(dialogs).toEqual([]);
});
