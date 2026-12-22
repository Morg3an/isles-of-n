import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
// Points the runner tests at a deployed site instead. Steps are in docs/testing.md.
const preview = process.env.PREVIEW_URL;

// Tests the production build, which `bun run test:e2e` makes first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: preview ?? `http://localhost:${PORT}` },
  projects: [
    { name: 'chromium', testIgnore: '**/dev/**', use: devices['Desktop Chrome'] },
    // Sandboxed frames differ between browsers, so the runner is tested in all three.
    { name: 'firefox', testMatch: '**/runner.spec.ts', testIgnore: '**/dev/**', use: devices['Desktop Firefox'] },
    { name: 'webkit', testMatch: '**/runner.spec.ts', testIgnore: '**/dev/**', use: devices['Desktop Safari'] },
    // The development pages are not in the production build.
    { name: 'warm-up', testMatch: '**/dev/warm-up.ts', use: { baseURL: 'http://localhost:3000' } },
    { name: 'dev', testMatch: '**/dev/*.spec.ts', dependencies: ['warm-up'], use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3000' } },
  ],
  webServer: preview ? [] : [
    { command: `bun run start --port ${PORT}`, port: PORT, reuseExistingServer: false },
    // Next.js allows one development server per folder, so use yours if it is running.
    { command: 'bun run dev', url: 'http://localhost:3000/dev/styles', reuseExistingServer: !process.env.CI },
  ],
});
