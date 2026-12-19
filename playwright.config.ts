import { defineConfig, devices } from '@playwright/test';

// Set WASL_BASE_URL to test a deployed build instead of the local preview server.
const remote = process.env.WASL_BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  reporter: [['list']],
  use: { baseURL: remote ?? 'http://localhost:4173', trace: 'off' },
  webServer: remote ? undefined : { command: 'npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Cross-browser functional checks (v0.3): run with `npm run test:e2e:cross`.
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /(app|demo)\.spec\.ts/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: /(app|demo)\.spec\.ts/ },
  ],
});
