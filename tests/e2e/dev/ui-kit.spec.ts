import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { HOVERS } from '../../../src/domain/style';

const box = async (locator: Locator) => {
  const found = await locator.boundingBox();
  if (!found) throw new Error('not on screen');
  return found;
};

async function open(page: Page, hover: string = 'lift') {
  await page.goto('/dev/styles');
  // Waits for React too: before that, the choice does not reach the page.
  await expect(async () => {
    await page.getByLabel('Hover').selectOption('none');
    await page.getByLabel('Hover').selectOption(hover);
    await expect(page.locator('[data-hover]').first()).toHaveAttribute('data-hover', hover, { timeout: 500 });
  }).toPass();
}

for (const width of [1280, 720, 360]) {
  test(`${width} px: no sideways scroll, big targets, bar in the right place, no axe problems`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    const nav = await box(page.getByRole('navigation', { name: 'Main' }));
    if (width === 1280) expect(nav.y).toBeLessThan(64);
    else expect(nav.y + nav.height).toBe(800);

    const small = await page.locator('main button, header a').evaluateAll((all) =>
      all.filter((el) => el.getClientRects().length > 0 && Math.min(el.getBoundingClientRect().width, el.getBoundingClientRect().height) < 44).map((el) => el.textContent),
    );
    expect(small).toEqual([]);

    expect((await new AxeBuilder({ page }).exclude('nextjs-portal').analyze()).violations).toEqual([]);
    // The last one has a long word as its title.
    await page.getByRole('button', { name: 'Open the dialog' }).last().click();
    expect(await page.getByRole('dialog').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    expect((await new AxeBuilder({ page }).exclude('nextjs-portal').analyze()).violations).toEqual([]);
  });
}

for (const hover of HOVERS) {
  test(`${hover}: everything works by keyboard, with visible focus`, async ({ page }) => {
    await open(page, hover);
    const part = page.getByRole('region', { name: 'Compiler blue' });
    const press = async (name: string) => {
      const button = part.getByRole('button', { name });
      // Tab, not focus(), so this also proves the button can be reached.
      for (let i = 0; i < 30 && !(await button.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS('outline', '3px solid rgb(255, 216, 77)');
      await expect(button).toHaveCSS('box-shadow', 'rgb(43, 33, 0) 0px 0px 0px 3px');
      await expect(button).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Enter');
    };
    await press('Learn, done');
    await expect(part.getByRole('button', { name: 'Learn, done' })).toHaveAttribute('aria-current', 'step');
    await press('O(log n)');
    await expect(part.getByText('Right')).toBeVisible();
    await press('Open the dialog');
    const dialog = page.getByRole('dialog', { name: 'Compiler blue' });
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(part.getByRole('button', { name: 'Open the dialog' })).toBeFocused();
    await press('Reset');
    await expect(part.getByText('Right')).toBeHidden();
  });

  test(`${hover}: the mouse changes only the button under it, and Calm stops movement`, async ({ page }) => {
    await open(page, hover);
    const part = page.getByRole('region', { name: 'Compiler blue' });
    const button = part.getByRole('button', { name: 'Reset' });
    const neighbour = part.getByRole('button', { name: 'Switched off' });
    await button.scrollIntoViewIfNeeded();
    const before = await box(neighbour);
    const moves = !['glow', 'none'].includes(hover);

    await button.hover();
    if (moves) await expect(button).not.toHaveCSS('transform', 'none');
    else await expect(button).toHaveCSS('transform', 'none');
    if (hover === 'glow') await expect(button).not.toHaveCSS('filter', 'none');
    expect(await box(neighbour)).toEqual(before);

    if (moves) {
      // Near an edge, a button that moves away from the mouse would shake. Wide ones move the most.
      const wide = part.getByRole('button', { name: 'O(n)' });
      const rest = async () => {
        await page.mouse.move(0, 0);
        await expect(wide).toHaveCSS('transform', 'none');
      };
      await rest();
      const { x, y, width, height } = await box(wide);
      const edges = [[x + width / 2, y + 1], [x + width / 2, y + height - 1], [x + 1, y + height / 2], [x + width - 1, y + height / 2]] as const;
      for (const [edgeX, edgeY] of edges) {
        await rest();
        const entered = await wide.evaluateHandle((el) => {
          const count = { times: 0 };
          el.addEventListener('pointerenter', () => count.times++);
          return count;
        });
        for (let i = 0; i < 15; i++) {
          await page.mouse.move(edgeX, edgeY + (i % 2) / 4);
          await page.waitForTimeout(25);
        }
        expect(await entered.evaluate((count) => count.times)).toBe(1);
      }
    }

    await neighbour.hover({ force: true });
    await expect(neighbour).toHaveCSS('transform', 'none');
    await expect(neighbour).toHaveCSS('filter', 'none');

    await page.getByRole('checkbox', { name: 'Calm' }).check();
    await button.hover();
    await expect(button).toHaveCSS('transform', 'none');
    await expect(button).toHaveCSS('transition-property', 'none');

    await page.getByRole('checkbox', { name: 'Calm' }).uncheck();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await button.hover();
    await expect(button).toHaveCSS('transform', 'none');
  });
}

test('the first Tab offers a way past the bar', async ({ page }) => {
  await open(page);
  await page.goto('/dev/styles');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});
