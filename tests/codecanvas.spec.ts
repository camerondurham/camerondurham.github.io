import { test, expect } from '@playwright/test';

test('CodeCanvas runs the selected language, switches streams and resets', async ({ page }) => {
  await page.route('https://runner.fly.dev/api/v1/languages', route =>
    route.fulfill({ json: { languages: ['bash', 'python3'] } }));
  await page.route('https://runner.fly.dev/api/v1/run', route =>
    route.fulfill({ json: { stdout: 'example', stderr: 'warning' } }));

  await page.goto('/codecanvas/');
  const source = page.getByRole('textbox', { name: 'Source code' });
  await expect(source).toHaveValue(/echo/);
  await page.getByLabel('Language').selectOption('python3');
  await expect(source).toHaveValue(/print/);
  await source.fill('print("example")');
  const [request] = await Promise.all([
    page.waitForRequest('https://runner.fly.dev/api/v1/run'),
    page.getByRole('button', { name: 'Run', exact: true }).click(),
  ]);
  expect(request.postDataJSON()).toEqual({ language: 'python3', source: 'print("example")' });
  const output = page.locator('[data-output]');
  await expect(output).toHaveText('warning');
  const stdout = page.getByRole('button', { name: 'stdout' });
  await stdout.click();
  await expect(stdout).toHaveAttribute('aria-pressed', 'true');
  await expect(output).toHaveText('example');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(output).toBeEmpty();
  await expect(source).toHaveValue(/enumerate/);
});
