import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

// Tests the production build, which `bun run test:e2e` makes first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}` },
  // Firefox and WebKit join with the code runner in task 006.
  projects: [
    { name: 'chromium', testIgnore: '**/dev/**', use: devices['Desktop Chrome'] },
    // The development pages are not in the production build.
    { name: 'dev', testMatch: '**/dev/**', use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3000' } },
  ],
  webServer: [
    { command: `bun run start --port ${PORT}`, port: PORT, reuseExistingServer: false },
    // Next.js allows one development server per folder, so use yours if it is running.
    { command: 'bun run dev', url: 'http://localhost:3000/dev/styles', reuseExistingServer: !process.env.CI },
  ],
});
