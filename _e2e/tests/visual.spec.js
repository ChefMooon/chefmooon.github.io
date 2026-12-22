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
        if (route === '/') {
          // Recent Updates changes with every published post: pin the text to fixed
          // placeholders (so card heights stay stable) and mask the cards.
          await page.locator('.update-card').evaluateAll(cards => cards.forEach(card => {
            card.querySelector('.update-card-date').textContent = 'Jan 1, 2000';
            let mod = card.querySelector('.update-card-mod');
            if (!mod) {
              mod = document.createElement('div');
              mod.className = 'update-card-mod';
              card.querySelector('.update-card-title').before(mod);
            }
            mod.textContent = 'Mod';
            card.querySelector('.update-card-title').textContent = 'Version - Update';
          }));
          masks.push(page.locator('.update-card'));
        }
        await expect(page).toHaveScreenshot({ fullPage: true, mask: masks });
      });
    }
  }
}
