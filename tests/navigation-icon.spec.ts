import { test, expect } from '@playwright/test';

test('Guestbook stays tappable all the way to its right edge on a small phone', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 320, height: 568 } });
  await page.goto('/');
  const link = page.getByRole('navigation').getByRole('link', { name: 'Guestbook' });
  const { x, y, width, height } = (await link.boundingBox())!;
  await page.touchscreen.tap(Math.floor(x + width - 1), y + height / 2);
  await expect(page).toHaveURL(/\/guestbook\/$/);
  await page.close();
});

test('navigation separates primary sections from footer links and retains the favicon', async ({ page, request }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const main = page.getByRole('navigation', { name: 'Main' });
    for (const label of ['Work', 'Photos', 'Guestbook']) {
      await expect(main.getByRole('link', { name: label })).toHaveAttribute('href', `/${label.toLowerCase()}/`);
    }
    for (const label of ['Notes', 'CodeCanvas']) {
      await expect(main.getByRole('link', { name: label })).toHaveCount(0);
      const footerLink = page.getByRole('contentinfo').getByRole('link', { name: label });
      await expect(footerLink).toBeVisible();
      await expect(footerLink).toHaveAttribute('href', `/${label.toLowerCase()}/`);
    }
  }
  expect((await request.get('/notes/')).status()).toBe(200);
  for (const [selector, type] of [['link[rel="icon"][type="image/svg+xml"]', 'image/svg+xml'], ['link[rel="icon"][href="/favicon.ico"]', 'image/']] as const) {
    const href = await page.locator(selector).getAttribute('href');
    expect(href).toBeTruthy();
    const response = await request.get(href!);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(type);
    expect((await response.body()).length).toBeGreaterThan(100);
  }
});
