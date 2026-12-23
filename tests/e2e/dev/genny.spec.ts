import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function open(page: Page) {
  // Always the first free panel, never the side. Each value differs a little, because React makes unique names with it.
  await page.addInitScript(() => {
    let calls = 0;
    Math.random = () => 0.25 + calls++ * 1e-6;
  });
  await page.clock.install();
  await page.goto('/dev/styles');
  await expect(body(page)).toHaveAttribute('data-pose', 'up');
}

const body = (page: Page) => page.locator('[data-pose]');
const genny = (page: Page) => page.getByRole('button', { name: /^Genny/ });
// Only inside the page: the development server's "Compiling" badge is a status too.
const speech = (page: Page) => page.getByRole('main').getByRole('status');

async function sulk(page: Page) {
  for (let i = 0; i < 7; i++) await genny(page).click();
  await page.clock.runFor(1700);
  await expect(body(page)).toHaveAttribute('data-pose', 'ears');
}

/** How far her feet are from the top edge of each of the two panels. */
const gaps = (page: Page) =>
  page.evaluate(() => {
    const feet = document.querySelector('[data-pose] button')?.getBoundingClientRect().bottom ?? NaN;
    return ['Tests pass', 'sleepy'].map((text) => {
      const inside = [...document.querySelectorAll('section button, section li')].find((el) => el.textContent === text);
      let panel = inside?.parentElement;
      while (panel && getComputedStyle(panel).backgroundColor === 'rgba(0, 0, 0, 0)') panel = panel.parentElement;
      return Math.round(Math.abs((panel?.getBoundingClientRect().top ?? NaN) - feet));
    });
  });

test('takes no room on the page while there is no free place for her', async ({ page }) => {
  // Too low for her to fit anywhere.
  await page.setViewportSize({ width: 1280, height: 90 });
  await page.goto('/dev/styles');
  await expect(body(page)).toHaveAttribute('data-pose', 'up');
  await expect(body(page)).toHaveAttribute('data-away');
  // Any height here goes when she finds a place, and the page jumps.
  expect(await body(page).locator('..').evaluate((el) => el.clientHeight)).toBe(0);
});

test('sulks behind the panel with only her ears showing, and is back after six seconds', async ({ page }) => {
  await open(page);
  await sulk(page);
  expect((await gaps(page))[0]).toBe(0);
  // Her body is not drawn at all, so nothing but her ears can show.
  expect(await body(page).locator('ellipse').first().evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
  await page.clock.runFor(3500);
  await expect(body(page)).toHaveAttribute('data-pose', 'ears');
  await page.clock.runFor(2500);
  await expect(body(page)).toHaveAttribute('data-pose', 'up');
});

test('keeps her place when the panel redraws, and gives hints while she sulks', async ({ page }) => {
  await open(page);
  await sulk(page);
  await page.getByRole('button', { name: 'Redraw this panel' }).click();
  await page.clock.runFor(100);
  expect((await gaps(page))[0]).toBe(0);
  await page.getByRole('button', { name: 'Hint', exact: true }).click();
  await expect(speech(page)).toHaveText('Look at the middle one first.');
  await expect(body(page)).toHaveAttribute('data-pose', 'ears');
  await page.clock.runFor(100);
  // The hint made the panel taller. She is still on its edge.
  expect((await gaps(page))[0]).toBe(0);
});

test('moves to the next panel when hers scrolls away', async ({ page }) => {
  await open(page);
  await sulk(page);
  await page.evaluate(() => scrollTo(0, 330));
  await page.clock.runFor(600);
  await expect(body(page)).toHaveAttribute('data-pose', 'ears');
  expect((await gaps(page))[1]).toBe(0);
});

for (const width of [1280, 390]) {
  test(`${width} px: never covers the focused control or the text cursor`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    const covered = () =>
      page.evaluate(() => {
        const focused = document.activeElement;
        const own = document.querySelector('[data-pose]')?.parentElement;
        if (!focused || focused === document.body || own?.contains(focused)) return '';
        const a = focused.getBoundingClientRect();
        const parts = [own?.querySelector('[data-pose]:not([data-away]) button'), own?.querySelector('[data-pose] ~ :not([data-empty])')];
        const hit = parts.some((part) => {
          const b = part?.getBoundingClientRect();
          return b && a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
        });
        return hit ? `${focused.textContent} at ${Math.round(a.top)}` : '';
      });
    const problems: string[] = [];
    let spoke = false;
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press('Tab');
      // Speaking again and again, so her bubble has to keep out of the way too.
      if (await page.getByRole('button', { name: 'Tests pass' }).evaluate((el) => el === document.activeElement)) await page.keyboard.press('Enter');
      await page.clock.runFor(600);
      spoke ||= (await speech(page).textContent()) !== '';
      problems.push(await covered());
    }
    expect(problems.filter(Boolean)).toEqual([]);
    expect(spoke).toBe(true);

    await page.evaluate(() => scrollTo(0, 0));
    await page.clock.runFor(600);
    await expect(genny(page)).toBeInViewport();
    await page.evaluate(() => {
      const box = document.querySelector('[data-pose] button')?.getBoundingClientRect();
      const field = document.createElement('textarea');
      field.style.cssText = `position:fixed;left:${box?.left ?? 0}px;top:${box?.top ?? 0}px;width:90px;height:60px`;
      document.body.append(field);
      field.focus();
    });
    expect(await covered()).toBe('');

    // An editor that fills the screen leaves her speech only the top bar, even when it is two lines long.
    await page.locator('body > textarea').evaluate((el) => {
      el.style.cssText = 'position:fixed;inset:72px 8px;width:auto;height:auto';
    });
    // Her second line about red tests is a long one.
    for (let i = 0; i < 2; i++) {
      await page.getByRole('button', { name: 'Two fail' }).dispatchEvent('click');
      await page.clock.runFor(2000);
    }
    expect((await speech(page).boundingBox())?.height).toBeGreaterThan(40);
    expect(await covered()).toBe('');
  });
}

test('stands still with reduced motion, and when she is set to calm', async ({ page }) => {
  const moving = () => body(page).evaluate((el) => el.getAnimations({ subtree: true }).length);
  await open(page);
  expect(await moving()).toBeGreaterThan(0);
  await page.getByRole('combobox', { name: 'Genny' }).selectOption('calm');
  expect(await moving()).toBe(0);
  await page.getByRole('combobox', { name: 'Genny' }).selectOption('on');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await sulk(page);
  expect(await moving()).toBe(0);
  await page.getByRole('combobox', { name: 'Genny' }).selectOption('off');
  await expect(body(page)).toHaveCount(0);
});

test('her menu works by keyboard and has no axe problems', async ({ page }) => {
  await open(page);
  await genny(page).focus();
  await page.keyboard.press('Enter');
  await expect(genny(page)).toHaveAttribute('aria-expanded', 'true');
  expect((await new AxeBuilder({ page }).exclude('nextjs-portal').analyze()).violations).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Give me a hint' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(genny(page)).toBeFocused();
  await expect(genny(page)).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(speech(page)).toHaveText('Look at the middle one first.');
  await expect(genny(page)).toBeFocused();

  // On a fast computer this would be the third poke in a row, and she would say that it tickles.
  await page.clock.runFor(1700);
  // A click on her words is not leaving. Leaving closes the menu, and she listens again.
  await page.keyboard.press('Enter');
  await page.getByText('Coucou! Need something?').click({ force: true });
  await expect(genny(page)).toHaveAttribute('aria-expanded', 'true');
  await genny(page).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(genny(page)).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Two fail' }).click();
  await expect(speech(page)).toHaveText('2 still red. We’re close.');
});
