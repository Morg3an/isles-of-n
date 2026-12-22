import { expect, test } from '@playwright/test';

test('a draft lesson opens in development, with a label', async ({ page }) => {
  await page.goto('/island/lighthouse-point/sample');
  await expect(page.getByRole('heading', { name: 'Sample lesson' })).toBeVisible();
  await expect(page.getByText('Draft', { exact: true })).toBeVisible();
});
