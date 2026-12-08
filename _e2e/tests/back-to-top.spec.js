const { test, expect } = require('@playwright/test');
const { prepare } = require('./helpers');

const recipesPath = '/frightsdelight/wiki/1.21.1/recipes.html';

test.describe('back-to-top theme and viewport matrix', () => {
  for (const theme of ['dark', 'light']) {
    for (const width of [1280, 375]) {
      test(`${theme} theme at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await prepare(page, { theme });
        await page.goto(recipesPath);

        const button = page.locator('#back-to-top');
        await expect(button).toBeHidden();
        await expect(button).toHaveCSS('visibility', 'hidden');
        await button.focus();
        expect(await button.evaluate(el => document.activeElement === el)).toBe(false);

        await page.evaluate(() => window.scrollTo(0, 1200));
        await expect(button).toBeVisible();
        await expect(button).toHaveCSS('opacity', '1');
        await expect(page.getByRole('button', { name: 'Back to Top' })).toBeVisible();

        const box = await button.boundingBox();
        expect(box).not.toBeNull();
        const contentRight = await page.evaluate(() => document.documentElement.getBoundingClientRect().right);
        const rightGap = contentRight - (box.x + box.width);
        const bottomGap = 800 - (box.y + box.height);
        expect(rightGap).toBeCloseTo(width === 1280 ? 24 : 16, 0);
        expect(bottomGap).toBeCloseTo(width === 1280 ? 24 : 16, 0);
        await expect(button).toHaveCSS('border-top-color', theme === 'dark' ? 'rgb(42, 51, 48)' : 'rgb(211, 221, 215)');

        await button.click();
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
        await expect(button).toBeHidden();
      });
    }
  }
});

test('appears and returns to top on each page type', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await prepare(page);
  const paths = [
    '/',
    '/frightsdelight/',
    '/frightsdelight/wiki/1.21.1/home.html',
    recipesPath,
    '/frightsdelight/changelog.html',
    '/recent-updates/'
  ];

  for (const path of paths) {
    await page.goto(path);
    const button = page.locator('#back-to-top');
    await expect(button).toHaveCount(1);
    const scrollable = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(scrollable, `${path} should be long enough to scroll`).toBeGreaterThan(300);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(button).toBeVisible();
    await button.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }

  await page.goto('/frightsdelight/changelog.html');
  const firstPost = page.locator('.mod-changelog-title a').first();
  await expect(firstPost).toBeVisible();
  await firstPost.click();
  // Changelog posts can be shorter than a desktop viewport; use a compact
  // viewport so this page type still exercises the scroll interaction.
  await page.setViewportSize({ width: 1280, height: 300 });
  const button = page.locator('#back-to-top');
  await expect(button).toHaveCount(1);
  const scrollable = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(scrollable, 'changelog post should be long enough to scroll').toBeGreaterThan(300);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(button).toBeVisible({ timeout: 10000 });
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('keyboard can reach, activate, and retain focus after scrolling to top', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['dark', 'light']) {
    await prepare(page, { theme });
    await page.goto(recipesPath);
    await page.evaluate(() => window.scrollTo(0, 1200));
    const button = page.locator('#back-to-top');
    await expect(button).toBeVisible();
    await page.locator('.site-footer a').last().focus();
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
    await expect(button).toHaveCSS('outline-width', '2px');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('.nav-logo')).toBeFocused();
  }
});

test('hides while the consent modal is open on mobile and desktop', async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await prepare(page, { consent: false });
    await page.goto(recipesPath);
    await expect(page.locator('#analytics-consent-modal')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 1200));
    const button = page.locator('#back-to-top');
    await expect(button).toBeHidden();
    await page.locator('[data-consent-decline]').click();
    await expect(button).toBeVisible();
  }
});

test('smoothly scrolls to top when reduced motion is not requested', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await prepare(page);
  await page.goto(recipesPath);
  await page.evaluate(() => window.scrollTo(0, 1200));
  const button = page.locator('#back-to-top');
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBe(0);
});
