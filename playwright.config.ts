import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

// Tests the production build, which `bun run test:e2e` makes first.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}` },
  // Firefox and WebKit join with the code runner in task 006.
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: { command: `bun run start --port ${PORT}`, port: PORT, reuseExistingServer: false },
});
