import { expect as baseExpect, test, type Page } from '@playwright/test';
import { EMPTY_SAVE, type SaveV1 } from '../../../src/domain/save';
import { DEFAULT_LOOK, PALETTES, PRESETS } from '../../../src/domain/style';

// The development server compiles the editor, the stripper and the worker on first use.
const expect = baseExpect.configure({ timeout: 15_000 });

const main = (page: Page) => page.getByRole('main');
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true });
const editor = (page: Page) => main(page).getByRole('textbox', { name: 'Code editor' });
const tests = (page: Page) => main(page).getByRole('listitem').filter({ hasText: 'should return' });
const genny = (page: Page, line: RegExp) => expect(main(page).getByRole('status').filter({ hasText: line })).toBeVisible();

async function open(page: Page, step = 'Fix 2') {
  await page.goto('/island/lighthouse-point/sample');
  await expect(async () => {
    await page.getByRole('button', { name: new RegExp(`^${step}`) }).click();
    await expect(editor(page)).toBeVisible({ timeout: 5_000 });
  }).toPass();
}

/** Replaces the whole code, as a paste would. */
async function write(page: Page, code: string) {
  await editor(page).press('ControlOrMeta+a');
  await page.keyboard.insertText(code);
}

test('fixing `lo = mid` turns the two tests that never finished green, and it is all there after a reload', async ({ page }) => {
  await open(page);
  await button(page, 'Run the tests').click();
  await expect(main(page)).toContainText('2 of 4 tests did not pass.');
  await expect(tests(page).filter({ hasText: 'Never finished' })).toHaveText([/, 9\) should return 4/, /, 4\) should return -1/]);
  await expect(tests(page).filter({ hasText: 'Passed' })).toHaveCount(2);

  await main(page).getByText('lo = mid;').click();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.type(' + 1');
  await button(page, 'Run the tests').click();
  await expect(main(page)).toContainText('All 4 tests passed.');
  await expect(tests(page).filter({ hasText: 'Passed' })).toHaveCount(4);
  await expect(button(page, 'Next: Build')).toBeVisible();

  await page.reload();
  await open(page, 'Fix 2, done');
  await expect(editor(page)).toContainText('lo = mid + 1;');
});

test('a test shows what came back, an error, and what was printed', async ({ page }) => {
  await open(page);
  await write(page, 'function search(nums: number[], target: number) {\n  console.log("<b>looking</b>", target);\n  if (!nums.length) throw new Error("empty");\n  return target;\n}');
  await button(page, 'Run the tests').click();
  await expect(tests(page).nth(0)).toContainText('Returned 5');
  await expect(tests(page).nth(3)).toContainText('Stopped with an error. Error: empty');
  await expect(main(page).getByRole('region', { name: /^Printed by search\(\[1,3,5,7,9\], 9\)/ })).toHaveText('<b>looking</b> 9');
});

test('code that cannot be read names the line, and Genny reacts', async ({ page }) => {
  await open(page);
  await write(page, 'function search() {\n  return (1;\n}');
  await button(page, 'Run the tests').click();
  await expect(main(page)).toContainText('The game cannot read line 2');
  await genny(page, /Is a bracket|left open|partway/);
});

test('Tab indents, and Escape then Tab leaves, however long the player waits', async ({ page }) => {
  await open(page);
  await expect(editor(page)).toHaveAccessibleDescription('Tab indents. To leave the editor by keyboard, press Escape, then Tab.');
  await write(page, 'let a;');
  await page.keyboard.press('Tab');
  await expect(editor(page)).toHaveText('  let a;');
  await expect(editor(page)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(editor(page)).toHaveText('let a;');

  await page.keyboard.press('Escape');
  await page.waitForTimeout(2_500);
  await page.keyboard.press('Tab');
  await expect(button(page, 'Run the tests')).toBeFocused();
  await expect(editor(page)).toHaveText('let a;');

  // Coming back, Tab indents again, and typing after an Escape brings it back too.
  await editor(page).focus();
  await page.keyboard.press('Tab');
  await expect(editor(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await page.keyboard.type('x');
  await page.keyboard.press('Tab');
  await expect(editor(page)).toBeFocused();
});

test('a reset can be undone, and code that is too long is refused', async ({ page }) => {
  await open(page);
  await expect(button(page, 'Reset the code')).toHaveAttribute('aria-disabled', 'true');
  await write(page, 'let mine = 1;');
  await button(page, 'Run the tests').click();
  await expect(main(page)).toContainText('4 of 4 tests did not pass.');
  await expect(tests(page).filter({ hasText: 'Stopped with an error' })).toHaveCount(4);
  await button(page, 'Reset the code').click();
  await expect(editor(page)).toContainText('lo = mid;');
  // Those results were about the other code.
  await expect(main(page)).not.toContainText('did not pass');
  await expect(tests(page).filter({ hasText: 'Stopped with an error' })).toHaveCount(0);
  await button(page, 'Undo the reset').click();
  await expect(editor(page)).toHaveText('let mine = 1;');
  await editor(page).press('End');
  await page.keyboard.insertText('x'.repeat(8_000));
  await expect(main(page)).toContainText('The editor holds 8,000 characters.');
  await expect(editor(page)).toHaveText('let mine = 1;');
});

test('Genny reads what the player types', async ({ page }) => {
  await open(page);
  await write(page, 'function search(nums: any) {}');
  await genny(page, /`any`/);
});

test('without the editor, a plain text box does the job', async ({ page }) => {
  await page.route(/codemirror|lesson_editor/, (route) => route.abort());
  await open(page);
  await expect(main(page).locator('textarea')).toBeVisible();
  await editor(page).fill('const search = () => -1;');
  await button(page, 'Run the tests').click();
  await expect(main(page)).toContainText('2 of 4 tests did not pass.');
});

for (const width of [1280, 390]) {
  test(`${width} px: the buttons stay where they are when the editor loads`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    let load = () => {};
    const held = new Promise<void>((resolve) => (load = resolve));
    await page.route(/codemirror|lesson_editor/, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/island/lighthouse-point/sample');
    const run = button(page, 'Run the tests');
    const top = () => run.evaluate((el) => Math.round(el.getBoundingClientRect().top + scrollY));
    // Before React is ready, a press does nothing.
    await expect(async () => {
      await page.getByRole('button', { name: /^Build/ }).click();
      await expect(run).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(editor(page)).toHaveCount(0);
    const before = await top();
    load();
    await expect(editor(page)).toBeVisible();
    expect(await top()).toBe(before);
  });
}

test('Build opens the lesson’s visual beside the code', async ({ page }) => {
  await open(page, 'Build');
  await button(page, 'Watch the idea again').click();
  await expect(button(page, 'Step')).toBeVisible();
});

test('390 px with a keyboard open: the line being typed stays between the bars', async ({ page }) => {
  // An on-screen keyboard leaves about this much of a phone.
  await page.setViewportSize({ width: 390, height: 440 });
  await open(page);
  await editor(page).press('ControlOrMeta+End');
  for (let i = 0; i < 12; i++) await page.keyboard.press('Enter');
  await page.keyboard.type('// here');
  const box = await main(page).getByText('// here').boundingBox();
  expect(box?.y).toBeGreaterThan(56);
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThan(440 - 64);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

// The unit tests check these two palettes against every preset.
for (const name of ['Compiler blue', 'Daylight'] as const) {
  test(`${name}: the code colours are the ones the contrast guard checks`, async ({ page }) => {
    const save: SaveV1 = { ...EMPTY_SAVE, settings: { ...EMPTY_SAVE.settings, look: { ...DEFAULT_LOOK, style: PRESETS[name] } } };
    await page.addInitScript((text) => localStorage.setItem('isles-of-n', text), JSON.stringify(save));
    await open(page);
    await write(page, 'let text: string = "one"; // two\n3;');
    const palette = PALETTES[PRESETS[name].panels];
    for (const [text, kind] of [['let', 'keyword'], ['string', 'type'], ['"one"', 'string'], ['// two', 'comment'], ['3', 'number']] as const) {
      const [r, g, b] = [1, 3, 5].map((at) => parseInt(palette[kind].slice(at, at + 2), 16));
      await expect(editor(page).locator('span').getByText(text, { exact: true })).toHaveCSS('color', `rgb(${r}, ${g}, ${b})`);
    }
  });
}
