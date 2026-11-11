const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 0,
      animations: 'disabled'
    }
  },
  use: {
    baseURL: 'http://127.0.0.1:4000',
    ...devices['Desktop Chrome'],
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'bundle exec jekyll serve --port 4000 --no-watch',
    cwd: '..',
    url: 'http://127.0.0.1:4000/',
    reuseExistingServer: true,
    timeout: 180000
  }
});
