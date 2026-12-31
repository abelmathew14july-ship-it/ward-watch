import { expect, test } from '@playwright/test';

test('unauthenticated dashboard route redirects to sign-in', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/sign-in(?:\?next=%2Fdashboard)?/);
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('unauthenticated hazard routes redirect to sign-in', async ({ page }) => {
  for (const route of ['/flood-dam', '/landslide-guide']) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/sign-in(?:\?next=.*)?$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  }
});

test('sign-in page offers Google only', async ({ page }) => {
  await page.goto('/sign-in');
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  await expect(page.getByRole('button', { name: /password/i })).toHaveCount(0);
});

test('public shell has no horizontal overflow at supported widths', async ({ page }) => {
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/sign-in');
    await expect(page.locator('body')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  }
});

test('sign-out route redirects to sign-in', async ({ request }) => {
  const response = await request.post('/auth/sign-out', { maxRedirects: 0 });
  expect([302, 303, 307, 308]).toContain(response.status());
  expect(response.headers().location).toMatch(/\/sign-in$/);
});
