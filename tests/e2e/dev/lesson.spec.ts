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

test('390 px: Genny is there when a lesson opens', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/island/lighthouse-point/halving');
  // Players never see this label, and it takes the room she needs.
  await page.addStyleTag({ content: 'h1 + div { display: none }' });
  await expect(page.getByRole('button', { name: /^Genny/ })).toBeInViewport();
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

test('the search for the first match goes on after a match, in Learn and in Predict', async ({ page }) => {
  await open(page, '/island/lighthouse-point/first-match');
  await button(page, 'Step').click();
  await expect(main(page)).toContainText('The middle number is 23. That is a match. Remember its index, then keep looking before it.');
  await expect(line(page)).toHaveText('      if (nums[mid] === target) first = mid;');
  for (let i = 0; i < 2; i++) await button(page, 'Step').click();
  await expect(main(page)).toContainText('The first 23 is at index 6.');
  await expect(main(page)).toContainText('Checking one by one from the start takes 7 looks. Halving took 3.');

  await page.getByRole('navigation').getByRole('button', { name: /^Predict/ }).click();
  for (const [i, values] of [['0', '6', '3'], ['0', '3', '1']].entries()) {
    for (const [at, name] of ['lo', 'hi', 'mid'].entries()) await main(page).getByRole('textbox', { name }).fill(values[at] ?? '');
    await button(page, 'Check this round').click();
    if (i === 0) await button(page, 'Next round').click();
  }
  await expect(main(page)).toContainText('hi is 2. 9 was a match, but there may be an earlier one, so hi moved to the index before it.');
});

const tab = (page: Page, name: string) => page.getByRole('navigation', { name: 'Steps in Sample lesson' }).getByRole('button', { name });

/** For just after a reload: before React is ready, a press does nothing. */
const openTab = (page: Page, name: string) =>
  expect(async () => {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute('aria-current', 'step', { timeout: 500 });
  }).toPass();

test('Estimate explains every option, and Next goes on by keyboard', async ({ page }) => {
  await open(page);
  await tab(page, 'Estimate').click();
  await expect(main(page).getByRole('button', { name: /^O\(/ })).toHaveText(['O(1)', 'O(log n)', 'O(n)', 'O(n²)']);
  await button(page, 'O(n)').press('Enter');
  await expect(main(page)).toContainText('O(n): That would need to visit every number.');
  await expect(button(page, 'O(n) Not this one')).toBeFocused();
  await expect(button(page, 'Next: Predict 1')).toHaveCount(0);

  // Halfway: the wrong answer is still there after a reload, and Learn, which is not finished, opens first.
  await page.reload();
  await expect(tab(page, 'Learn')).toHaveAttribute('aria-current', 'step');
  await openTab(page, 'Estimate');
  await expect(button(page, 'O(n) Not this one')).toBeVisible();

  await button(page, 'O(1)').press('Enter');
  await expect(main(page)).toContainText('O(1): It reads one place in the array');
  await expect(tab(page, 'Estimate, done')).toHaveAttribute('aria-current', 'step');
  await button(page, 'Next: Predict 1').press('Enter');
  await expect(page.getByRole('region', { name: 'Predict 1' })).toBeFocused();
});

test('Predict: the output question explains each option, and comes back after a reload', async ({ page }) => {
  await open(page);
  await tab(page, 'Predict 1').click();
  await button(page, '[1,9,10]').click();
  await expect(main(page)).toContainText('That is number order.');
  await page.reload();
  await openTab(page, 'Predict 1');
  await expect(button(page, '[1,9,10] Not this one')).toBeVisible();
  await button(page, '[1,10,9]').press('Enter');
  await expect(main(page)).toContainText('compares the values as text');
  await expect(tab(page, 'Predict 1, done')).toBeVisible();
});

/** The step's own message. The page has one about saving, and the hints have one below. */
const status = (page: Page) => main(page).getByRole('region', { name: /^(Predict|Order)/ }).getByRole('status').first();
const field = (page: Page, name: string) => main(page).getByRole('textbox', { name });

test('Predict: tap or type lo, mid and hi, see why a value was wrong, and carry on after a reload', async ({ page }) => {
  await open(page);
  await tab(page, 'Predict 2').click();
  await button(page, 'Check this round').click();
  await expect(main(page)).toContainText('Fill in every value first.');

  // By tapping. Each tap goes on to the next value.
  await button(page, 'Put index 0 in lo. The number there is 2.').click();
  await button(page, 'Put index 6 in hi. The number there is 31.').click();
  await button(page, 'Put “none” in mid').click();
  await expect(field(page, 'mid')).toHaveValue('none');
  await expect(main(page)).not.toContainText('Look 1');
  await button(page, 'Check this round').press('Enter');
  await expect(status(page)).toHaveText('mid is 3. (0 + 6) / 2 is 3.');
  await expect(main(page)).toContainText('Look 1, from 2 to 31. The middle number is 12.');
  await expect(line(page)).toHaveText('    if (nums[mid] < target) lo = mid + 1;');
  await expect(button(page, 'Next round')).toBeFocused();
  await button(page, 'Next round').press('Enter');
  await expect(page.getByRole('heading', { name: 'Round 2 of 3' })).toBeFocused();

  // By typing, and halfway through a round.
  await field(page, 'lo').fill('4');
  await field(page, 'hi').fill('6');
  await page.reload();
  await openTab(page, 'Predict 2');
  await expect(page.getByRole('heading', { name: 'Round 2 of 3' })).toBeVisible();
  await expect(field(page, 'lo')).toHaveValue('4');
  await field(page, 'mid').fill('5');
  await button(page, 'Check this round').click();
  await expect(main(page)).toContainText('Every value is right.');
  await button(page, 'Next round').click();
  for (const name of ['lo', 'hi', 'mid']) await field(page, name).fill('6');
  await button(page, 'Check this round').click();
  await expect(main(page)).toContainText('You got 2 of 3 rounds right.');
  await expect(tab(page, 'Predict 2, done')).toBeVisible();
  await button(page, 'Start again').click();
  await expect(field(page, 'lo')).toHaveValue('');
});

const code = (page: Page) => main(page).getByRole('listitem').locator('code');
const orderLine = (page: Page, text: string) => main(page).getByRole('listitem').filter({ hasText: text }).locator('button[aria-pressed]');
const placeOf = async (page: Page, text: string) => (await code(page).allTextContents()).indexOf(text);
const SUM = [
  'function sum(nums: number[]): number {',
  '  let total = 0;',
  '  for (const n of nums) {',
  '    total += n;',
  '  }',
  '  return total;',
  '}',
];

/** Lifts the line with the keyboard and moves it to a place. */
async function carry(page: Page, from: number, to: number) {
  const { keyboard } = page;
  await main(page).locator('li button[aria-pressed]').nth(from).focus();
  await keyboard.press('Space');
  for (let i = from; i > to; i--) await keyboard.press('ArrowUp');
  await keyboard.press('Space');
}

test('Order: by keyboard alone, with every move announced', async ({ page }) => {
  await open(page);
  await tab(page, 'Order').click();
  const before = await code(page).allTextContents();
  const total = orderLine(page, 'let total');
  const start = await placeOf(page, SUM[1] ?? '');

  await total.press('ArrowUp');
  expect(await code(page).allTextContents()).toEqual(before);
  await total.press('Space');
  await expect(status(page)).toHaveText(`Lifted from place ${start + 1} of 7.`);
  await page.keyboard.press(start > 0 ? 'ArrowUp' : 'ArrowDown');
  await expect(status(page)).toHaveText(`Moved to place ${start > 0 ? start : 2} of 7.`);
  await expect(total).toBeFocused();
  await expect(total).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(status(page)).toHaveText(`Back at place ${start + 1} of 7.`);
  expect(await code(page).allTextContents()).toEqual(before);

  await button(page, 'Check the order').press('Enter');
  await expect(status(page)).toContainText('in the wrong place');
  await expect(tab(page, 'Order, done')).toHaveCount(0);
  for (const [place, text] of SUM.entries()) {
    const from = (await code(page).allTextContents()).indexOf(text, place);
    await carry(page, from, place);
  }
  await expect(code(page)).toHaveText(SUM, { useInnerText: false });
  await button(page, 'Check the order').press('Enter');
  await expect(status(page)).toHaveText('That order works.');
  await expect(main(page).getByText('Right place')).toHaveCount(7);
  await expect(tab(page, 'Order, done')).toBeVisible();
});

test('Order: arrow buttons move a line, and the order comes back after a reload', async ({ page }) => {
  await open(page);
  await tab(page, 'Order').click();
  const before = await code(page).allTextContents();
  await main(page).getByRole('button', { name: /^Move down/ }).first().click();
  const after = [before[1], before[0], ...before.slice(2)];
  await expect.poll(() => code(page).allTextContents()).toEqual(after);
  await expect(main(page).getByRole('button', { name: /^Move up/ }).first()).toBeDisabled();
  await page.reload();
  await openTab(page, 'Order');
  await expect.poll(() => code(page).allTextContents()).toEqual(after);
});

test('Order: a mouse drags a line, and a click does not lift it', async ({ page }) => {
  await open(page);
  await tab(page, 'Order').click();
  const before = await code(page).allTextContents();
  const rows = main(page).getByRole('listitem').locator('button[aria-pressed]');
  await rows.first().click();
  await expect(rows.first()).toHaveAttribute('aria-pressed', 'false');
  const [from, to] = [await rows.first().boundingBox(), await rows.nth(2).boundingBox()];
  if (!from || !to) throw new Error('no lines');
  await page.mouse.move(from.x + 60, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 60, to.y + 24, { steps: 5 });
  // Nothing is saved until it is let go.
  expect(await code(page).allTextContents()).toEqual(before);
  await page.mouse.up();
  await expect.poll(() => code(page).allTextContents()).toEqual([before[1], before[2], before[0], ...before.slice(3)]);
});

test('Order: a line moved by keyboard stays on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await open(page);
  await tab(page, 'Order').click();
  const first = main(page).locator('li button[aria-pressed]').first();
  await first.press('Space');
  const held = main(page).locator('button[aria-pressed="true"]');
  for (let i = 0; i < 6; i++) await held.press('ArrowDown');
  await expect(status(page)).toContainText('7 of 7');
  await expect(held).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport({ ratio: 1 });
});

test('Order: the page stays still when a line on the screen moves without the focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await open(page);
  await tab(page, 'Order').click();
  const before = await code(page).allTextContents();
  // Safari does not focus a button that is clicked, so the whole step can have the focus.
  const [from, to] = await main(page).getByRole('region', { name: 'Order' }).evaluate((step: HTMLElement) => {
    step.focus({ preventScroll: true });
    scrollTo(0, 160);
    const start = scrollY;
    step.querySelector<HTMLElement>('li button[aria-label^="Move down"]')?.click();
    return [start, scrollY];
  });
  await expect.poll(() => code(page).allTextContents()).toEqual([before[1], before[0], ...before.slice(2)]);
  expect(to).toBe(from);
});

test.describe('with a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  test('Order: a finger on the dots drags a line', async ({ page }) => {
    await open(page);
    await tab(page, 'Order').click();
    const before = await code(page).allTextContents();
    const dots = main(page).getByRole('listitem').locator('button[aria-pressed] svg:first-child');
    await dots.first().scrollIntoViewIfNeeded();
    const [from, to] = [await dots.first().boundingBox(), await dots.nth(1).boundingBox()];
    if (!from || !to) throw new Error('no lines');
    // Real touch events, so the browser decides whether this is a scroll.
    const finger = await page.context().newCDPSession(page);
    const x = from.x + from.width / 2;
    const touch = (type: 'touchStart' | 'touchMove', y: number) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y }] });
    await touch('touchStart', from.y + 8);
    for (let i = 1; i <= 8; i++) await touch('touchMove', from.y + 8 + ((to.y + 20 - from.y) * i) / 8);
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => code(page).allTextContents()).toEqual([before[1], before[0], ...before.slice(2)]);
  });

  test('Order: a second finger does not disturb a drag', async ({ page }) => {
    await open(page);
    await tab(page, 'Order').click();
    const before = await code(page).allTextContents();
    const dots = main(page).getByRole('listitem').locator('button[aria-pressed] svg:first-child');
    await dots.first().scrollIntoViewIfNeeded();
    const [one, two] = [await dots.first().boundingBox(), await dots.nth(3).boundingBox()];
    if (!one || !two) throw new Error('no lines');
    const fingers = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: { x: number; y: number; id: number }[]) =>
      fingers.send('Input.dispatchTouchEvent', { type, touchPoints });
    const first = { x: one.x + 8, y: one.y + 8, id: 0 };
    const second = { x: two.x + 8, y: two.y + 8, id: 1 };
    await touch('touchStart', first);
    await touch('touchStart', first, second);
    await touch('touchMove', first, { ...second, y: second.y + 4 });
    const held = main(page).locator('li[data-held]');
    await expect(held).toHaveAttribute('style', /translateY\(0px\)/);
    // Only the second finger goes up, and the first still holds its line.
    await touch('touchEnd', second);
    await expect(held).toHaveCount(1);
    await touch('touchEnd');
    await expect(held).toHaveCount(0);
    expect(await code(page).allTextContents()).toEqual(before);
  });
});

test('drafts with impossible values open as if they were new', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 3; i++) await button(page, 'Step').click();
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('isles-of-n') ?? '');
    const drafts = {
      'lighthouse-point/sample/predict-output': '[99,-1,0.5]',
      'lighthouse-point/sample/predict-trace': JSON.stringify({ rows: Array.from({ length: 50 }, () => ['<b>x</b>']), checked: -7 }),
      'lighthouse-point/sample/order': JSON.stringify({ order: [0, 0, 99], checked: [-1] }),
    };
    localStorage.setItem('isles-of-n', JSON.stringify({ ...save, drafts }));
  });
  await page.reload();
  await openTab(page, 'Predict 1');
  await expect(button(page, '[1,10,9]')).toBeVisible();
  await tab(page, 'Predict 2').click();
  await expect(page.getByRole('heading', { name: 'Round 3 of 3' })).toBeVisible();
  await expect(field(page, 'lo')).toHaveValue('<b>x</b>');
  await tab(page, 'Order').click();
  await expect(code(page)).toHaveCount(7);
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
  await openTab(page, 'Explain, done');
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
  await open(other);
  for (let i = 0; i < 3; i++) await button(other, 'Step').click();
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
    // Eight steps, each with a full axe check, can take nearly the usual 30 seconds.
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    for (const name of ['Learn', 'Estimate', 'Predict 1', 'Predict 2', 'Order', 'Explain', 'Fix 1', 'Build']) {
      await tab(page, name).click();
      if (name === 'Learn') {
        await button(page, 'Step').click();
      } else if (name === 'Estimate') {
        await button(page, 'O(n)').click();
        await button(page, 'O(1)').click();
      } else if (name === 'Predict 1') {
        await button(page, '[9,10,1]').click();
      } else if (name === 'Predict 2') {
        for (const value of ['lo', 'hi', 'mid']) await field(page, value).fill('0');
        await button(page, 'Check this round').click();
      } else if (name === 'Order') {
        await button(page, 'Check the order').click();
      } else if (name === 'Fix 1' || name === 'Build') {
        await expect(page.getByRole('textbox', { name: 'Code editor' })).toBeVisible({ timeout: 15_000 });
        await button(page, 'Run the tests').click();
        await expect(main(page)).toContainText('did not pass', { timeout: 15_000 });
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
