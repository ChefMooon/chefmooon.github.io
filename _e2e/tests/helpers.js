const fs = require('node:fs');
const path = require('node:path');

async function prepare(page, { theme = 'dark', consent = true } = {}) {
  await page.route(/https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.googletagmanager\.com)\//, route => route.abort());
  await page.route('https://discord.com/api/guilds/1159501560997498952/widget.json', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ presence_count: 42 })
  }));
  const fusePath = path.resolve(__dirname, '..', 'node_modules', 'fuse.js', 'dist', 'fuse.min.js');
  const fuseBody = fs.readFileSync(fusePath, 'utf8');
  await page.route('https://cdn.jsdelivr.net/npm/fuse.js@7.0.0/dist/fuse.min.js', route => route.fulfill({
    status: 200,
    contentType: 'application/javascript',
    body: fuseBody
  }));
  await page.addInitScript(({ theme, consent }) => {
    if (!sessionStorage.getItem('e2e-theme-initialized')) {
      localStorage.setItem('theme', theme);
      sessionStorage.setItem('e2e-theme-initialized', 'true');
    }
    if (consent) {
      localStorage.setItem('chefmooon-analytics-consent-v1', JSON.stringify({ choice: 'declined', timestamp: 1, version: 'v1' }));
    } else {
      localStorage.removeItem('chefmooon-analytics-consent-v1');
    }
  }, { theme, consent });
}

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  return [page.locator('.discord-pulse')];
}

module.exports = { prepare, settle };
