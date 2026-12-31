import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'line',
  use: {
    baseURL: 'http://127.0.0.1:3001',
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'node e2e/mock-supabase.mjs',
      url: 'http://127.0.0.1:54322/health',
      reuseExistingServer: true,
    },
    {
      command: 'npm run build && npx next start --port 3001',
      url: 'http://127.0.0.1:3001/sign-in',
      reuseExistingServer: true,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54322',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'playwright-placeholder-anon-key',
      },
    },
  ],
  projects: [{ name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } }],
});
