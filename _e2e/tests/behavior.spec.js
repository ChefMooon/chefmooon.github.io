const { test, expect } = require('@playwright/test');
const { prepare } = require('./helpers');

test('desktop nav dropdown hover, click, accordion, Escape and outside click', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await prepare(page);
  await page.goto('/');
  const dropdown = page.locator('.nav-dropdown');
  const menu = page.locator('.nav-dropdown-menu');
  const trigger = page.locator('.nav-dropdown-trigger');
  await dropdown.hover();
  await expect(menu).toHaveClass(/open/);
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const toggles = page.locator('.dropdown-mod-toggle');
  const firstSubmenu = toggles.nth(0).locator('..').locator('.dropdown-submenu');
  const secondSubmenu = toggles.nth(1).locator('..').locator('.dropdown-submenu');
  await toggles.nth(0).click();
  await expect(firstSubmenu).toHaveClass(/open/);
  await expect(toggles.nth(0)).toHaveAttribute('aria-expanded', 'true');
  await toggles.nth(1).click();
  await expect(secondSubmenu).toHaveClass(/open/);
  await expect(firstSubmenu).not.toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveClass(/open/);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.locator('main').click({ position: { x: 5, y: 5 } });
  await expect(menu).not.toHaveClass(/open/);
});

test('mobile menu toggles sections and closes on Escape and link click', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await prepare(page);
  await page.goto('/');
  const hamburger = page.locator('#mobile-menu-trigger');
  const menu = page.locator('#mobile-menu');
  await hamburger.click();
  await expect(menu).toHaveClass(/open/);
  await expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  const modsToggle = page.locator('#mobile-mods-toggle');
  const modsList = page.locator('#mobile-mods-list');
  await modsToggle.click();
  await expect(modsList).toBeVisible();
  const toggles = page.locator('.mobile-mod-toggle');
  const firstSubmenu = toggles.nth(0).locator('..').locator('.mobile-mod-submenu');
  const secondSubmenu = toggles.nth(1).locator('..').locator('.mobile-mod-submenu');
  await toggles.nth(0).click();
  await expect(firstSubmenu).toBeVisible();
  await toggles.nth(1).click();
  await expect(secondSubmenu).toBeVisible();
  await expect(firstSubmenu).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveClass(/open/);
  await hamburger.click();
  await page.locator('.mobile-menu-link').first().click();
  await expect(menu).not.toHaveClass(/open/);
});

test('theme toggle persists after reload', async ({ page }) => {
  await prepare(page);
  await page.goto('/');
  const initial = await page.locator('html').getAttribute('data-theme');
  await page.locator('#theme-toggle').click();
  const next = initial === 'dark' ? 'light' : 'dark';
  await expect(page.locator('html')).toHaveAttribute('data-theme', next);
  expect(await page.evaluate(() => localStorage.theme)).toBe(next);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', next);
});

test('consent modal choices, preference reopen and Escape', async ({ page }) => {
  await prepare(page, { consent: false });
  await page.goto('/');
  const modal = page.locator('#analytics-consent-modal');
  await expect(modal).toBeVisible();
  await page.locator('[data-consent-decline]').click();
  await expect(modal).toBeHidden();
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('chefmooon-analytics-consent-v1')));
  expect(saved.choice).toBe('declined');
  if (await page.locator('[data-open-consent-modal]').count()) {
    await page.locator('[data-open-consent-modal]').first().click();
    await expect(modal).toBeVisible();
    await page.locator('[data-consent-accept]').click();
    saved = await page.evaluate(() => JSON.parse(localStorage.getItem('chefmooon-analytics-consent-v1')));
    expect(saved.choice).toBe('accepted');
  }
  await page.evaluate(() => localStorage.removeItem('chefmooon-analytics-consent-v1'));
  await page.reload();
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});

test('Discord count uses the mocked presence count', async ({ page }) => {
  await prepare(page);
  await page.goto('/');
  await expect(page.locator('#discord-count')).toHaveText('42');
});

test('wiki recipe search, clear and section visibility controls', async ({ page }) => {
  await prepare(page);
  await page.goto('/frightsdelight/wiki/1.21.1/recipes.html');
  const firstName = (await page.locator('.recipe-name').first().innerText()).trim();
  await page.locator('#recipe-search').fill(firstName.slice(0, 4));
  await expect(page.locator('#search-count')).not.toBeEmpty();
  await expect(page.locator('#clear-search-btn')).toBeVisible();
  await page.locator('#clear-search-btn').click();
  await expect(page.locator('#recipe-search')).toHaveValue('');
  const sections = page.locator('.recipe-section');
  await page.locator('.toolbar-actions .btn').first().click();
  await expect(sections.first()).toHaveClass(/hidden/);
  await page.locator('.toolbar-actions .btn').nth(1).click();
  await expect(sections.first()).not.toHaveClass(/hidden/);
});

test('wiki version selector navigates to selected version', async ({ page }) => {
  await prepare(page);
  await page.goto('/frightsdelight/wiki/1.21.1/home.html');
  const selector = page.locator('#wiki-version-selector');
  const destination = await selector.locator('option').first().getAttribute('value');
  await selector.selectOption(destination);
  await expect(page).toHaveURL(new RegExp(destination.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
});


for (const theme of ['dark', 'light']) {
  for (const width of [1280, 375]) {
    test(`recipe category jumps restore and navigate sections in ${theme} theme at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await prepare(page, { theme });
      await page.goto('/frightsdelight/wiki/1.21.1/recipes.html');
      const chips = page.locator('.chip');
      const jumps = page.locator('.chip-jump');
      expect(await jumps.count()).toBe(await chips.count());
      expect(await jumps.count()).toBeGreaterThan(1);
      for (const label of await jumps.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')))) {
        expect(label).toMatch(/^Jump to .+/);
      }
      const jump = jumps.last();
      const slug = await jump.getAttribute('data-jump-section');
      const chip = jump.locator('xpath=preceding-sibling::button');
      const section = page.locator(`[id="section-${slug}"]`);
      const heading = section.locator('h2');
      const expectHeadingBelowNav = async target => {
        await expect.poll(async () => {
          const box = await target.boundingBox();
          const nav = await page.locator('.site-nav-new').boundingBox();
          return !!box && !!nav && box.y >= nav.y + nav.height && box.y < 800;
        }).toBe(true);
      };
      await jump.click();
      await expectHeadingBelowNav(heading);
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      await chip.click();
      await expect(section).toHaveClass(/hidden/);
      await expect(chip).toHaveAttribute('aria-pressed', 'false');
      await jump.click();
      await expect(section).not.toHaveClass(/hidden/);
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      await expectHeadingBelowNav(heading);
      await jump.focus();
      await page.keyboard.press('Enter');
      await expectHeadingBelowNav(heading);
      for (const platform of ['fabric', 'forge']) {
        const loaderJump = page.locator(`.chip-jump[data-platform="${platform}"]`).first();
        await expect(loaderJump).toHaveCount(1);
        const loaderSlug = await loaderJump.getAttribute('data-jump-section');
        await loaderJump.click();
        const loaderHeading = page.locator(`[id="section-${loaderSlug}"] h2`);
        await expectHeadingBelowNav(loaderHeading);
      }
    });
  }
}

test('playful planes potion recipe components render readably without raw hashes', async ({ page }) => {
  await prepare(page, { theme: 'dark' });
  await page.goto('/playfulplanes/wiki/1.21.8/recipes.html');
  const components = page.locator('.recipe-component-list');
  expect(await components.count()).toBeGreaterThanOrEqual(37);
  const allText = await components.allTextContents();
  for (const text of allText) {
    expect(text).not.toMatch(/\{["']/);
    expect(text).not.toContain('=>');
  }
  const joined = allText.join('\n');
  expect(joined).toContain('Fire Resistance (8:00)');
  expect(joined).toContain('Instant Health II');
  expect(joined).toContain('Slowness IV (0:20)');
  expect(joined).toContain('Regeneration II (0:22)');
  expect(joined).toContain('Poison II (0:21)');
});
