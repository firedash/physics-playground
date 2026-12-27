import { defineConfig, devices } from '@playwright/test';
import { siteConfig } from './site.config';

const port = Number(process.env.PORT ?? 4323);
/** Tests run on the built site: `npm run build` first. They can never reach the real Google Sheet: its address does not resolve. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'line',
  use: { baseURL: `http://127.0.0.1:${port}${siteConfig.base}/`, serviceWorkers: 'block', launchOptions: { args: ['--host-resolver-rules=MAP script.google.com ~NOTFOUND'] }, trace: 'retain-on-failure' },
  webServer: { command: `node scripts/serve.mjs ${port}`, port, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 700 } } },
    { name: 'computer', testMatch: /page\.spec/, use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 760 } } },
  ],
});
