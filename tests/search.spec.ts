import { expect, test } from '@playwright/test';

test('notes search loads scoped Pagefind data without HTML injection sinks', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/notes/');
  await page.locator('#search-input').fill('coffee');

  const result = page.locator('#search-results a[href="/notes/coffee/"]');
  await expect(result).toBeVisible();
  await expect(result.locator('strong')).toContainText('Coffee');
  expect(pageErrors).toEqual([]);
});

test('shows individual posts, handles no matches and restores the archive on clear', async ({ page }) => {
  await page.goto('/notes/');
  const search = page.getByRole('searchbox', { name: 'Search notes' });
  await search.fill('coffee');
  const results = page.locator('#search-results');
  await expect(results.getByRole('link')).toHaveCount(1);
  await expect(page.getByText('Browse by tag')).toBeHidden();
  await results.getByRole('link').click();
  await expect(page).toHaveURL(/\/notes\/coffee\/$/);
  await page.goto('/notes/');
  await search.fill('zzzznomatch');
  await expect(results).toHaveText('No matching notes.');
  await search.clear();
  await expect(page.getByText('Browse by tag')).toBeVisible();
});
