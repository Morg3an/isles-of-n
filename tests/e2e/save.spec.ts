import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

// From version 1, so these tests also show that an old save still opens.
const SAVE = {
  version: 1,
  updatedAt: '2026-12-22T09:30:00.000Z',
  xp: 0,
  // The sample lesson is always a draft, so this also shows that progress in a hidden lesson is kept.
  steps: { 'lighthouse-point/sample/learn': { doneAt: '2026-12-22T09:00:00.000Z' }, 'no/such/step': { doneAt: '2026-12-22T09:00:00.000Z' } },
  reviews: {},
  drafts: {},
  daysPlayed: ['2026-12-21', '2026-12-22'],
  settings: {
    look: {
      style: { start: '#112233', end: '#445566', angle: 90, blur: 14, glass: 62, corners: 20, panels: 'dark' },
      genny: 'Compiler',
      hover: 'lift',
      calm: false,
    },
    genny: 'on',
  },
};

/** Picks a file until the page answers: before React is ready, the choice does not reach it. */
async function pick(page: Page, text: string, answer: Locator = page.getByRole('dialog')) {
  await expect(async () => {
    await page.locator('input[type=file]').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(text) });
    await expect(answer).toBeVisible({ timeout: 1000 });
  }).toPass();
}

const stored = (page: Page, key = 'isles-of-n') => page.evaluate((name) => localStorage.getItem(name), key);

test('a save moves between browsers as a file, by keyboard, and survives a reload', async ({ page, browser }) => {
  await page.goto('/logbook');
  await expect(page.getByText(/^0 steps .* 0 days played/)).toBeVisible();
  await pick(page, JSON.stringify(SAVE));
  const dialog = page.getByRole('dialog', { name: 'Replace your progress?' });
  await expect(dialog).toContainText('In the file: 1 step finished, 0 answers saved, 2 days played. Saved on 22 December 2026.');
  expect(await stored(page)).toBeNull();
  await dialog.getByRole('button', { name: 'Replace my progress' }).press('Enter');
  await expect(page.getByText('Your progress has been replaced.')).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^1 step .* 2 days played/)).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my progress' }).press('Enter');
  const file = await download;
  expect(file.suggestedFilename()).toBe('isles-of-n-save.json');
  expect(JSON.parse(readFileSync(await file.path(), 'utf8'))).toMatchObject({ version: 2, daysPlayed: SAVE.daysPlayed });
  const other = await browser.newPage();
  await other.goto('/logbook');
  await pick(other, readFileSync(await file.path(), 'utf8'));
  await expect(other.getByRole('dialog')).toContainText('2 days played');
  await other.close();
});

test('the saved look is used', async ({ page }) => {
  await page.addInitScript((text) => localStorage.setItem('isles-of-n', text), JSON.stringify(SAVE));
  await page.goto('/logbook');
  await expect(page.locator('[data-hover]')).toHaveCSS('background-image', 'linear-gradient(90deg, rgb(17, 34, 51), rgb(68, 85, 102))');
});

test('keeping the current progress changes nothing, and the same file can be picked again', async ({ page }) => {
  await page.goto('/logbook');
  for (const close of ['Keep what I have', 'Close']) {
    await pick(page, JSON.stringify(SAVE));
    await page.getByRole('dialog').getByRole('button', { name: close }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  }
  expect(await stored(page)).toBeNull();
});

for (const [name, text, message] of [
  ['a damaged file', JSON.stringify(SAVE).slice(0, -9), 'That file is damaged'],
  ['a colour with an address in it', JSON.stringify(SAVE).replace('#112233', '#0a2a66, url(https://x.test/a)'), 'That file is damaged'],
  ['a file over 1 MB', ' '.repeat(1_000_001), 'That file is over 1 MB'],
] as const) {
  test(`refuses ${name}`, async ({ page }) => {
    await page.goto('/logbook');
    await pick(page, text, page.getByRole('status').filter({ hasText: message }));
    await expect(page.getByRole('dialog')).toBeHidden();
    expect(await stored(page)).toBeNull();
  });
}

test('a damaged save is reported until a good file replaces it', async ({ page }) => {
  await page.goto('/logbook');
  await page.evaluate(() => localStorage.setItem('isles-of-n', 'broken'));
  await page.reload();
  const notice = page.getByText('Your saved progress is damaged');
  await expect(notice).toBeVisible();
  await pick(page, JSON.stringify(SAVE));
  await page.getByRole('button', { name: 'Replace my progress' }).click();
  await expect(notice).toBeHidden();
  expect(await stored(page, 'isles-of-n-damaged')).toBe('broken');
});

test('with storage blocked, the page works and says progress will not be kept', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/logbook');
  await expect(page.getByText('This browser is not storing your progress.')).toBeVisible();
  await pick(page, JSON.stringify(SAVE));
  await page.getByRole('button', { name: 'Replace my progress' }).click();
  await expect(page.getByText('This browser could not store the file.')).toBeVisible();
  expect(errors).toEqual([]);
});
