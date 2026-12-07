const { test, expect } = require('@playwright/test');
const { prepare } = require('./helpers');

test('social pills use neutral colors except for brand links', async ({ page }) => {
  await prepare(page);
  await page.goto('/frightsdelight/');
  for (const pill of await page.locator('.social-pill').all()) {
    const borderColor = await pill.evaluate((element) => getComputedStyle(element).borderTopColor);
    expect(borderColor).not.toBe('rgb(45, 212, 191)');
    expect(borderColor).not.toBe('rgb(248, 113, 113)');
  }
  await expect(page.locator('.social-pill[href*="modrinth.com"]')).toHaveCSS('color', 'rgb(27, 217, 106)');
  await expect(page.locator('.social-pill[href*="curseforge.com"]')).toHaveCSS('color', 'rgb(255, 120, 77)');
});

test('home Discord brand pill keeps its color', async ({ page }) => {
  await prepare(page);
  await page.goto('/');
  await expect(page.locator('.social-pill[href*="discord.gg"]')).toHaveCSS('color', 'rgb(88, 101, 242)');
});

for (const theme of ['dark', 'light']) {
  test(`current mod tab uses the mod accent in ${theme} theme`, async ({ page }) => {
    await prepare(page, { theme });
    await page.goto('/frightsdelight/changelog.html');
    const currentTabs = page.locator('.mod-tab[aria-current="page"]');
    await expect(currentTabs).toHaveCount(1);
    await expect(currentTabs).toHaveCSS('border-bottom-color', 'rgb(55, 153, 146)');
  });
}

test('Mods nav trigger marks mod pages as the current section', async ({ page }) => {
  await prepare(page);
  await page.goto('/frightsdelight/');
  await expect(page.locator('.nav-dropdown-trigger')).toHaveClass(/active/);
});

for (const theme of ['dark', 'light']) {
  test(`mobile mod tabs stay on one row in ${theme} theme`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await prepare(page, { theme });
    await page.goto('/frightsdelight/');
    const tabs = page.locator('.mod-tab');
    await expect(tabs).toHaveCount(4);
    const positions = await tabs.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().top));
    expect(new Set(positions).size).toBe(1);
  });
}
