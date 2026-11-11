const { test, expect } = require('@playwright/test');
const { prepare, settle } = require('./helpers');

const pages = ['/', '/frightsdelight/', '/frightsdelight/wiki/1.21.1/home.html', '/frightsdelight/changelog.html'];
const themes = ['dark', 'light'];
const viewports = [{ width: 1280, height: 800 }, { width: 375, height: 812 }];

for (const route of pages) {
  for (const theme of themes) {
    for (const viewport of viewports) {
      test(`visual ${route} ${theme} ${viewport.width}x${viewport.height}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await prepare(page, { theme });
        await page.goto(route);
        const masks = await settle(page);
        await expect(page).toHaveScreenshot({ fullPage: true, mask: masks });
      });
    }
  }
}
