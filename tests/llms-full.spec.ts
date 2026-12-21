import { expect, test } from '@playwright/test';

test('llms-full exposes only configured public collection entries', async ({ request }) => {
  const response = await request.get('/llms-full.txt');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toContain('text/plain');

  const body = await response.text();
  expect(body).toContain('requests for this file are visible in server analytics');
  expect(body).toContain('<!-- source: /src/content/projects/codecanvas.md -->');
  expect(body).not.toContain('https://u64.cam-visible');
  expect(body).not.toContain('/src/content/projects/remux.md');
  expect(body).not.toContain('/src/content/projects/stack-overflow-client.md');
  expect(body).not.toContain('/src/content/notes/orbit-on-nixos-unofficial.md');
});

test('the text export limits work history to the summaries on Work', async ({ page, request }) => {
  const body = await (await request.get('/llms-full.txt')).text();
  await page.goto('/work/');
  const summaries = await page.getByRole('region', { name: 'At Amazon' }).locator('article p').allTextContents();
  expect(summaries.length).toBeGreaterThan(0);
  const entries = body.split('<!-- source: ').filter(entry => entry.startsWith('/src/content/impact/'));
  const exported = entries.map(entry => entry.split('-->')[1].trim().replace(/^## .+\n\n/, ''));
  expect(exported.sort()).toEqual(summaries.sort());
});

test('the text export links to built gallery and coffee images', async ({ page, request }) => {
  const body = await (await request.get('/llms-full.txt')).text();
  const images = [...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(match => match[1]);
  for (const path of ['/photos/', '/notes/coffee/']) {
    await page.goto(path);
    const variants = await page.locator('main img').evaluateAll(elements => elements.map(img => [
      img.getAttribute('src'),
      ...(img.getAttribute('srcset') ?? '').split(',').map(item => item.trim().split(' ')[0]),
    ]));
    expect(variants.length).toBeGreaterThan(0);
    for (const sources of variants) {
      const url = images.find(image => sources.includes(image));
      expect(url, `Missing exported image for ${sources[0]}`).toBeDefined();
      const image = await request.get(url!);
      expect(image.ok(), url).toBeTruthy();
      expect(image.headers()['content-type']).toMatch(/^image\//);
    }
  }
});
