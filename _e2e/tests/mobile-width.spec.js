const { test, expect } = require('@playwright/test');
const { prepare } = require('./helpers');

for (const theme of ['dark', 'light']) {
  for (const route of ['/frightsdelight/wiki/1.21.1/home.html', '/frightsdelight/changelog.html']) {
    test(`mobile content fits ${theme} ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await prepare(page, { theme });
      await page.goto(route);
      const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: Math.floor(document.documentElement.getBoundingClientRect().width) }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.viewport);
      if (route.includes('/wiki/')) {
        const table = page.locator('.post-content table').first();
        await expect(table).toHaveCSS('overflow-x', 'auto');
        expect(await table.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
        await expect(table).toHaveAttribute('tabindex', '0');
        await expect(table).toHaveCSS('overflow-wrap', 'normal');
        await table.focus();
        await expect(table).toBeFocused();
        await expect(table).toHaveCSS('outline-style', 'solid');
        await expect(table).toHaveCSS('outline-width', '2px');
        await page.keyboard.press('ArrowRight');
        await expect.poll(() => table.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      }
    });
  }
}
