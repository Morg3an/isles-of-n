import AxeBuilder from '@axe-core/playwright';
import { expect as baseExpect, test, type Locator, type Page } from '@playwright/test';
import { halving } from '../../../content/en/lighthouse-point/halving.lesson';
import { EMPTY_SAVE, type SaveV1 } from '../../../src/domain/save';

// The development server compiles the editor, the stripper and the worker on first use.
const expect = baseExpect.configure({ timeout: 15_000 });

const main = (page: Page) => page.getByRole('main');
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true });
const island = (page: Page, name: string) => main(page).getByRole('button', { name: new RegExp(`^${name} `) });
const link = (page: Page, name: string) => main(page).getByRole('link', { name, exact: true });

/** Goes to a control with nothing but the Tab key. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let i = 0; i < 90; i++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('The Tab key never got there');
}

const WAYS = {
  mouse: { go: (_: Page, target: Locator) => target.click(), press: (_: Page, target: Locator) => target.click() },
  touch: { go: (_: Page, target: Locator) => target.tap(), press: (_: Page, target: Locator) => target.tap() },
  keyboard: {
    go: tabTo,
    press: async (page: Page, target: Locator) => {
      await tabTo(page, target);
      await page.keyboard.press('Enter');
    },
  },
};

for (const [way, { go, press }] of Object.entries(WAYS)) {
  test.describe(`by ${way}`, () => {
    test.use(way === 'touch' ? { hasTouch: true, isMobile: true, viewport: { width: 360, height: 740 } } : {});

    test('from the title screen to a finished lesson, and back to a map that remembers it', async ({ page }) => {
      test.setTimeout(90_000);
      const order = halving.steps.find((step) => step.kind === 'order');
      const fix = halving.steps.find((step) => step.kind === 'fix');
      if (!order || fix?.kind !== 'fix') throw new Error('The lesson lost a step');

      await page.goto('/');
      await press(page, link(page, 'Set sail'));
      await press(page, island(page, 'Lighthouse Point'));
      await press(page, link(page, `Start: ${halving.title}`));

      await expect(page.getByRole('heading', { name: halving.title })).toBeVisible();
      await go(page, button(page, 'Step'));
      while (await button(page, 'Next: Estimate').isHidden()) await press(page, button(page, 'Step'));
      await press(page, button(page, 'Next: Estimate'));

      await press(page, button(page, 'O(log n)'));
      await press(page, button(page, 'Next: Predict'));

      for (const [i, values] of [['0', '7', '3'], ['4', '7', '5'], ['4', '4', '4']].entries()) {
        for (const [at, name] of ['lo', 'hi', 'mid'].entries()) {
          await go(page, main(page).getByRole('textbox', { name }));
          await page.keyboard.type(values[at] ?? '');
        }
        await press(page, button(page, 'Check this round'));
        if (i < 2) await press(page, button(page, 'Next round'));
      }
      await expect(main(page)).toContainText('You got 3 of 3 rounds right.');
      await press(page, button(page, 'Next: Order'));

      const rows = main(page).getByRole('listitem').filter({ has: page.locator('code') });
      for (const [place, text] of order.lines.entries()) {
        const at = async () => (await rows.locator('code').allTextContents()).indexOf(text, place);
        for (let from = await at(); from > place; from--) {
          await press(page, rows.nth(from).getByRole('button', { name: /^Move up/ }));
          await expect.poll(at).toBe(from - 1);
        }
      }
      await press(page, button(page, 'Check the order'));
      await press(page, button(page, 'Next: Explain'));

      await go(page, main(page).getByRole('textbox'));
      await page.keyboard.type('The numbers are in order, so one look rules out a half.');
      await press(page, button(page, 'Compare with the model answer'));
      await press(page, button(page, 'Next: Fix'));

      await go(page, main(page).getByRole('textbox', { name: 'Code editor' }));
      await page.keyboard.press('ControlOrMeta+a');
      await page.keyboard.insertText(fix.solution);
      await page.keyboard.press('Escape');
      await press(page, button(page, 'Run the tests'));
      await expect(main(page).getByRole('status').filter({ hasText: `You finished “${halving.title}”.` })).toBeVisible();
      await press(page, link(page, 'Back to the map'));

      for (const again of [false, true]) {
        if (again) await page.reload();
        await expect(island(page, 'Lighthouse Point')).toHaveAccessibleName('Lighthouse Point 1 of 3 lessons finished');
        await expect(link(page, `Play again: ${halving.title}`)).toBeVisible();
      }
    });
  });
}

test('the last step leads back to one that was skipped', async ({ page }) => {
  const steps = Object.fromEntries(halving.steps.filter(({ id }) => id !== 'estimate').map(({ id }) => [`lighthouse-point/halving/${id}`, { doneAt: '2026-12-23T10:00:00.000Z' }]));
  const save: SaveV1 = { ...EMPTY_SAVE, steps };
  await page.addInitScript((text) => localStorage.setItem('isles-of-n', text), JSON.stringify(save));
  await page.goto('/island/lighthouse-point/halving');
  // Before React is ready, a press does nothing.
  await expect(async () => {
    await page.getByRole('button', { name: /^Fix/ }).click();
    await expect(button(page, 'Next: Estimate')).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(link(page, 'Back to the map')).toHaveCount(0);
});

for (const width of [1280, 360]) {
  test(`${width} px: the map is a list of 20 islands with big targets and no axe problems`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/map');
    const islands = page.getByRole('list', { name: 'Islands' }).getByRole('listitem');
    await expect(islands).toHaveCount(20);
    // Where the player is going is on the screen from the start.
    await expect(island(page, 'Lighthouse Point')).toBeInViewport({ ratio: 0.9 });

    const locked = island(page, 'Graph City');
    await expect(async () => {
      await locked.press('Enter');
      await expect(main(page).getByRole('status').filter({ hasText: 'Finish Queue Harbour and Binary Canopy to open it.' })).toBeInViewport({ timeout: 500 });
    }).toPass();
    await expect(locked).toBeFocused();
    await expect(locked).toHaveAccessibleName('Graph City locked');
    await expect(main(page).getByRole('link')).toHaveCount(0);

    for (const target of await islands.getByRole('button').all()) {
      const box = await target.boundingBox();
      expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
    }
    // The card grows from one line to a list of lessons, and all of it has to show above the bar.
    await island(page, 'Lighthouse Point').click();
    const lastLesson = main(page).getByRole('region', { name: 'Lighthouse Point' }).getByRole('listitem').last();
    await expect(lastLesson).toBeInViewport({ ratio: 1 });
    const bar = width === 360 ? await page.getByRole('banner').getByRole('navigation').boundingBox() : null;
    const card = await lastLesson.boundingBox();
    expect((card?.y ?? Infinity) + (card?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 800);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
