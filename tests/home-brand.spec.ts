import { test, expect } from '@playwright/test';

test('homepage introduces Cam and links to his photographs, projects and notes', async ({ page }) => {
  for (const width of [320, 375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.locator('nav').getByRole('link', { name: 'cam', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'cam' })).toHaveCount(1);
    const main = page.getByRole('main');
    await expect(main).toContainText('I’m Cam. I work on search and indexing for Amazon Seller Central.');
    await expect(main.getByRole('link', { name: 'TinyPHX' })).toHaveAttribute('href', 'https://tinyphx.space/');
    await expect(main.getByRole('link', { name: /coffee/ })).toHaveAttribute('href', '/notes/coffee/');
    await expect(main.getByRole('link', { name: /Polestar/ })).toHaveAttribute('href', '/notes/ps2/');
    await expect(page).toHaveTitle('Cam');
    await expect(page.locator('body')).not.toContainText(/Durham/i);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^I’m Cam\. /);
    await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute('title', 'Cam');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
  await page.getByRole('navigation').getByText('Work').click();
  await expect(page).toHaveTitle('Work | Cameron Durham');
  const work = page.getByRole('main');
  for (const url of [
    'https://tinyphx.space/',
    'https://traffic-demo.u64.cam/',
    '/codecanvas/',
    'https://github.com/camerondurham/codecanvas',
    'https://github.com/camerondurham/bug-repro-opensearch-keyword-sort',
    'https://github.com/opensearch-project/opensearch-migrations/issues/1465',
  ]) {
    await expect(work.locator(`a[href="${url}"]`)).toBeVisible();
  }
  await expect(work).toContainText('24 hours');
  await expect(work).toContainText('ADS-B');
});

test('the intro links to Amazon work and previous Work bookmarks still land on their content', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await page.getByRole('link', { name: 'search and indexing' }).click();
  await expect(page).toHaveURL(/\/work\/#impact-heading$/);
  await expect(page.locator(':target')).toHaveText('At Amazon');
  await expect(page.locator(':target')).toBeInViewport();
  for (const [id, label] of [
    ['current-heading', 'Projects'],
    ['selected-heading', 'Open source'],
    ['shipped-heading', 'A new chat in Kiro CLI'],
  ]) {
    await page.goto('/work/#' + id);
    await expect(page.locator(':target')).toHaveText(label);
    await expect(page.locator(':target')).toBeInViewport();
  }
});

test('home links and name still fit on a narrow phone with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  const home = page.getByRole('link', { name: 'cam', exact: true });
  await expect(home).toHaveText('cam');
  const lines = await home.evaluate(link => {
    const range = document.createRange();
    range.selectNodeContents(link);
    return range.getClientRects().length;
  });
  expect(lines).toBe(1);
  const overflows = await page.locator('a, button').evaluateAll(elements =>
    elements.some(el => el.getBoundingClientRect().right > innerWidth),
  );
  expect(overflows).toBe(false);
});

test('photographs wrap in both directions and link to their full compositions', async ({ page }) => {
  await page.goto('/');
  const slide = page.locator('figure:visible');
  await expect(slide).toHaveCount(1);
  await expect(slide).toContainText('Twilight Epiphany');
  await page.getByRole('button', { name: 'Previous photo' }).click();
  await expect(slide).toContainText('Monolith');
  await page.keyboard.press('ArrowRight');
  await expect(slide).toContainText('Twilight Epiphany');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(slide).toContainText('Office windows');
  const image = slide.locator('a');
  const href = await image.getAttribute('href');
  await image.click();
  await expect(page).toHaveURL(new URL(href!, page.url()).href);
  await expect(page.locator('figure:target')).toContainText('Office windows');
  await expect(page.locator('figure:target')).toBeInViewport();
});

test('the featured photo and gallery still work without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Next photo' })).toBeHidden();
  await page.getByRole('link', { name: /Twilight Epiphany/ }).click();
  await expect(page.locator('figure:target')).toBeInViewport();
  await expect(page.locator('figure img')).toHaveCount(6);
  await page.close();
});

test('photo controls skip an unavailable image in either direction', async ({ page }) => {
  await page.route('**/_astro/architecture-1*.webp', route => route.abort());
  await page.goto('/');
  const photo = page.locator('figure:visible cite');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(photo).toHaveText('Cliffs of Moher');
  await page.getByRole('button', { name: 'Previous photo' }).click();
  await expect(photo).toHaveText('Twilight Epiphany');
});

test('a slow photo cannot replace a more recent selection', async ({ page }) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/_astro/architecture-1*.webp', async route => {
    await gate.promise;
    await route.continue();
  });
  await page.goto('/');
  const next = page.getByRole('button', { name: 'Next photo' });
  const first = page.locator('figure:visible cite');
  await next.click();
  await expect(first).toHaveText('Twilight Epiphany');
  await next.click();
  await expect(first).toHaveText('Cliffs of Moher');
  gate.resolve();
  await page.locator('#architecture-1 img').evaluate((image: HTMLImageElement) => image.decode());
  await expect(first).toHaveText('Cliffs of Moher');
});
