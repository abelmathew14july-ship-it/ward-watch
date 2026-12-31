import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const fixtureSession = {
  access_token: 'playwright-fixture-token',
  refresh_token: 'playwright-fixture-refresh',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: {
    id: 'playwright-fixture-user',
    app_metadata: { provider: 'google', providers: ['google'] },
    user_metadata: { full_name: 'Playwright Fixture' },
    aud: 'authenticated',
    role: 'authenticated',
    email: 'playwright-fixture@example.test',
    created_at: '2026-01-01T00:00:00.000Z',
  },
};

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    {
      name: 'sb-127-auth-token',
      value: `base64-${Buffer.from(JSON.stringify(fixtureSession)).toString('base64url')}`,
      url: 'http://127.0.0.1:3001',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
});

test('navigates dashboard pages and filters fixture data by ward', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Overview', level: 1 })).toBeVisible();

  await page.getByRole('combobox', { name: 'Filter by ward' }).selectOption('ward-cn');
  await page.getByRole('link', { name: 'Live Monitoring' }).click();
  await expect(page).toHaveURL(/\/live-monitoring$/);
  await expect(page.getByText('Chendamangalam East').first()).toBeVisible();
  await expect(page.getByRole('row', { name: /WW-014/ })).toHaveCount(0);

  const pages = [
    ['Flood & Dam', '/flood-dam', 'Flood & Dam'],
    ['Landslide & Safety', '/landslide-guide', 'Landslide & Safety'],
    ['Map View', '/map', 'Map View'],
    ['Stations', '/stations', 'Station Details'],
    ['Alerts', '/alerts', 'Alert Management'],
    ['Wards', '/wards', 'Ward Management'],
    ['Responders', '/responders', 'Responder Management'],
    ['Analytics', '/analytics', 'Analytics'],
    ['Settings', '/settings', 'Settings'],
  ] as const;

  for (const [linkName, path, heading] of pages) {
    await page.getByRole('link', { name: linkName }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
  }
});

test('dashboard pages remain responsive and expose labeled controls', async ({ page }) => {
  test.setTimeout(120_000);
  const pages = [
    ['/dashboard', 'Overview'],
    ['/live-monitoring', 'Live Monitoring'],
    ['/flood-dam', 'Flood & Dam'],
    ['/landslide-guide', 'Landslide & Safety'],
    ['/map', 'Map View'],
    ['/stations', 'Station Details'],
    ['/alerts', 'Alert Management'],
    ['/wards', 'Ward Management'],
    ['/responders', 'Responder Management'],
    ['/analytics', 'Analytics'],
    ['/settings', 'Settings'],
  ] as const;

  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, heading] of pages) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.locator('nav[aria-label="Dashboard navigation"]')).toBeAttached();

      const unlabeledControls = await page.evaluate(() =>
        Array.from(document.querySelectorAll('button, input, select, textarea'))
          .filter((element) => {
            const label = element.getAttribute('aria-label');
            const labelledBy = element.getAttribute('aria-labelledby');
            const hasLabelledByTarget = labelledBy
              ? labelledBy.split(/\s+/).every((id) => document.getElementById(id))
              : false;
            const hasText = element.tagName === 'BUTTON' && Boolean(element.textContent?.trim());
            const hasLabelElement =
              Boolean(element.closest('label')) ||
              (element.id ? Boolean(document.querySelector(`label[for="${element.id}"]`)) : false);
            return !label?.trim() && !hasLabelledByTarget && !hasText && !hasLabelElement;
          })
          .map((element) => element.outerHTML),
      );
      expect(unlabeledControls).toEqual([]);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `${path} at ${width}px`).toBe(false);

      if (width === 1280) {
        const accessibility = await new AxeBuilder({ page }).analyze();
        expect(
          accessibility.violations.map(({ id, impact, description, nodes }) => ({
            id,
            impact,
            description,
            nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
          })),
        ).toEqual([]);
      }
    }
  }
});

test('hazard pages clearly label fixtures and preserve emergency guide actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/flood-dam');
  await expect(page.getByText('No live data feed is connected')).toBeVisible();
  await expect(page.getByText(/Test-only Flood and dam preview/)).toBeVisible();
  await expect(
    page.getByRole('progressbar', { name: 'Test reservoir storage used' }),
  ).toHaveAttribute('value', '88');
  await expect(page.getByText(/Not a forecast/)).toBeVisible();

  await page.getByRole('link', { name: 'Landslide & Safety' }).click();
  await expect(page.getByLabel('Landslide TEST ONLY risk preview')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Call 112, Emergency' })).toHaveAttribute(
    'href',
    'tel:112',
  );
  await expect(
    page.getByRole('button', { name: /Directions unavailable for fictional/ }).first(),
  ).toBeDisabled();
  await page.getByRole('checkbox', { name: 'Aadhaar card' }).check();
  await expect(page.getByRole('status')).toContainText('1 of 16 items checked');
});
