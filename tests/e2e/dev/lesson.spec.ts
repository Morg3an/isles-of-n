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
  await expect(page.getByText('1 step finished, 0 answers saved, 1 day played.', { exact: true })).toBeVisible();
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

const tab = (page: Page, name: string) => page.getByRole('navigation', { name: 'Steps in Sample lesson' }).getByRole('button', { name });

test('Estimate explains every option, and Next goes on by keyboard', async ({ page }) => {
  await open(page);
  await tab(page, 'Estimate').click();
  await expect(main(page).getByRole('button', { name: /^O\(/ })).toHaveText(['O(1)', 'O(log n)', 'O(n)', 'O(n²)']);
  await button(page, 'O(n)').press('Enter');
  await expect(main(page)).toContainText('O(n): That would need to visit every number.');
  await expect(button(page, 'O(n) Not this one')).toBeFocused();
  await expect(button(page, 'Next: Explain')).toHaveCount(0);

  // Halfway: the wrong answer is still there after a reload, and Learn, which is not finished, opens first.
  await page.reload();
  await expect(tab(page, 'Learn')).toHaveAttribute('aria-current', 'step');
  await tab(page, 'Estimate').click();
  await expect(button(page, 'O(n) Not this one')).toBeVisible();

  await button(page, 'O(1)').press('Enter');
  await expect(main(page)).toContainText('O(1): It reads one place in the array');
  await expect(tab(page, 'Estimate, done')).toHaveAttribute('aria-current', 'step');
  await button(page, 'Next: Explain').press('Enter');
  await expect(page.getByRole('region', { name: 'Explain' })).toBeFocused();
});

test('Explain: write, compare, mark yourself, and find it all again after a reload', async ({ page }) => {
  await open(page);
  await tab(page, 'Explain').click();
  const answer = page.getByRole('textbox', { name: 'Why does binary search need the numbers to be sorted?' });
  await expect(main(page)).toContainText('You mark this one yourself. The game cannot judge what you write.');
  await answer.fill('Because.');
  await button(page, 'Compare with the model answer').click();
  await expect(main(page)).toContainText('Write at least one full sentence first.');
  await expect(page.getByRole('heading', { name: 'Model answer' })).toHaveCount(0);

  // Typing in the middle must not send the cursor to the end.
  const text = 'One look tells you which half to drop. <img src=x onerror=alert(1)>';
  await answer.fill(text);
  await expect(main(page)).not.toContainText('Write at least one full sentence first.');
  await answer.press('Home');
  await answer.pressSequentially('So: ');
  await button(page, 'Compare with the model answer').press('Enter');
  await expect(page.getByRole('heading', { name: 'Model answer' })).toBeFocused();
  await page.getByRole('checkbox', { name: 'It says that one look rules out a half.' }).press('Space');

  await page.reload();
  await tab(page, 'Explain, done').click();
  await expect(answer).toHaveValue(`So: ${text}`);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(1);
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
});

test('Explain says when the answer is as long as it can be', async ({ page }) => {
  await open(page);
  await tab(page, 'Explain').click();
  const full = main(page).getByText('That is the longest answer the game can keep.');
  await page.getByRole('textbox').fill('x'.repeat(1999));
  await expect(full).toHaveCount(0);
  await page.getByRole('textbox').press('x');
  await expect(full).toBeVisible();
});

test('finishing a step in another tab does not move the player off it', async ({ page, context }) => {
  await open(page);
  const other = await context.newPage();
  await other.goto('/island/lighthouse-point/sample');
  await expect(async () => {
    await button(other, 'Step').click();
    await expect(tab(other, 'Learn, done')).toBeVisible({ timeout: 100 });
  }).toPass();
  await expect(tab(page, 'Learn, done')).toHaveAttribute('aria-current', 'step');
});

test('hints come one at a time, and a new step starts with none', async ({ page }) => {
  await open(page);
  await button(page, 'Give me a hint').press('Enter');
  await expect(main(page)).toContainText('Watch which half goes dark after each look.');
  await expect(main(page)).not.toContainText('Count the looks');
  await button(page, 'Give me another hint').press('Enter');
  await expect(main(page)).toContainText('Count the looks');
  await button(page, 'No more hints').press('Enter');
  await expect(button(page, 'No more hints')).toBeFocused();
  await tab(page, 'Estimate').click();
  await expect(button(page, 'Give me a hint')).toBeVisible();
});

for (const width of [1280, 390, 360]) {
  test(`${width} px: every step fits, with big targets and no axe problems`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    for (const name of ['Learn', 'Estimate', 'Explain']) {
      await tab(page, name).click();
      if (name === 'Learn') {
        await button(page, 'Step').click();
      } else if (name === 'Estimate') {
        await button(page, 'O(n)').click();
        await button(page, 'O(1)').click();
      } else {
        await page.getByRole('textbox').fill('One look tells you which half to drop.');
        await button(page, 'Compare with the model answer').click();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      for (const one of await main(page).locator('button, label').all()) {
        const box = await one.boundingBox();
        expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
      }
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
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
