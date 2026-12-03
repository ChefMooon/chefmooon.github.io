/**
 * Captures ChefMooon's Hub home page in light and dark modes, using public site content.
 * Run: npm --prefix _e2e run capture:readme-screenshots
 * Output: docs/images/home-light.png and home-dark.png (1440x900, viewport only).
 * Edit SHOWCASE below to change what is shown. Requires bundled gems and Edge;
 * uses _e2e's Playwright, downloads no browser, and blocks external requests.
 * The header's Discord online-count pill is hidden because its value is live data.
 * PNG buffers are written only after the browser and Jekyll have stopped.
 */
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, '_e2e/package.json'));
const { chromium } = require('@playwright/test');
const runFile = promisify(execFile);
const SHOWCASE = {
  route: '/',
  viewport: { width: 1440, height: 900 },
  time: '2026-12-01T12:00:00Z',
  headings: ['ChefMooon', 'Minecraft Mods'],
};

async function reservePort(port = 0) {
  const probe = createServer();
  await new Promise((resolve, reject) => {
    probe.once('error', reject);
    probe.listen(port, '127.0.0.1', resolve);
  });
  const selected = probe.address().port;
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
  return selected;
}

async function waitForServer(url, child, getLog) {
  const deadline = Date.now() + 240_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Jekyll exited before readiness:\n${getLog()}`);
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
      await response.body?.cancel();
      if (response.ok) return;
    } catch { /* The initial Jekyll build can take over a minute. */ }
    await delay(300);
  }
  throw new Error(`Jekyll readiness timed out:\n${getLog()}`);
}

async function stopServer(child, port) {
  if (child?.pid && child.exitCode === null && child.signalCode === null) {
    if (process.platform === 'win32') {
      // Kill cmd/bundle AND its Ruby descendants; killing only the shell leaks Ruby.
      await runFile('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true });
    } else {
      process.kill(-child.pid, 'SIGTERM');
    }
    if (child.exitCode === null && child.signalCode === null) {
      await new Promise(resolve => child.once('exit', resolve));
    }
  }
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      await reservePort(port);
      console.log(`Jekyll process tree stopped; port ${port} is free.`);
      return;
    } catch (error) {
      if (error.code !== 'EADDRINUSE' || attempt === 49) throw error;
      await delay(100);
    }
  }
}

async function main() {
  const started = Date.now();
  const port = await reservePort();
  const origin = `http://127.0.0.1:${port}`;
  const captures = {};
  const texts = {};
  let server;
  let browser;
  let log = '';
  try {
      const args = ['exec', 'jekyll', 'serve', '--no-watch', '--host', '127.0.0.1', '--port', String(port)];
      server = process.platform === 'win32'
        ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `bundle ${args.join(' ')}`], {
          cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
        })
        : spawn('bundle', args, { cwd: root, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
      let spawnError;
      server.on('error', error => { spawnError = error; });
      for (const stream of [server.stdout, server.stderr]) {
        stream.on('data', chunk => { log = (log + chunk).slice(-40_000); });
      }
      console.log(`Starting Jekyll tree PID ${server.pid} at ${origin}`);
      await waitForServer(origin, server, () => spawnError?.message || log);
      browser = await chromium.launch({ channel: 'msedge', headless: true });
      console.log(`Browser launched with a fresh context; capture PID ${process.pid}.`);
      for (const themeName of ['light', 'dark']) {
      const context = await browser.newContext({
        viewport: SHOWCASE.viewport, deviceScaleFactor: 1, colorScheme: themeName, reducedMotion: 'reduce',
        locale: 'en-US', timezoneId: 'UTC', serviceWorkers: 'block',
      });
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.origin === origin || ['data:', 'blob:'].includes(url.protocol)
          ? route.continue() : route.abort();
      });
      await context.addInitScript(theme => {
        localStorage.setItem('theme', theme);
      }, themeName);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.clock.setFixedTime(new Date(SHOWCASE.time));
      await page.goto(origin + SHOWCASE.route, { waitUntil: 'domcontentloaded' });
      for (const name of SHOWCASE.headings) await page.getByRole('heading', { name, exact: true }).waitFor();
      // The site's rejection action is labelled "Decline analytics".
      await page.getByRole('button', { name: 'Decline analytics', exact: true }).click();
      await page.locator('#analytics-consent-modal').waitFor({ state: 'hidden' });
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(image => image.decode()));
      });
      // Hide only the header's live-data pill; keep the Discord social button.
      await page.addStyleTag({ content: '.nav-actions .discord-badge { display: none !important; }' });
      const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      if (theme !== themeName) throw new Error(`Expected ${themeName} theme; got ${theme}`);
      for (const name of ['Discord', 'Bluesky', 'GitHub', 'Modrinth', 'CurseForge', 'Roadmap']) {
        await page.getByRole('link', { name, exact: true }).first().waitFor();
      }
      if (errors.length) throw new Error(`Page errors: ${errors.join('; ')}`);
      await page.mouse.move(0, 0);
      texts[themeName] = await page.locator('main').innerText();
      captures[themeName] = await page.screenshot({ fullPage: false, animations: 'disabled' });
      await context.close();
      }
      if (texts.light !== texts.dark) throw new Error('Visible main text differs between themes');
      console.log('Visible main text matches between themes.');
      for (const offset of [16, 20]) {
        if (captures.light.readUInt32BE(offset) !== captures.dark.readUInt32BE(offset)) throw new Error('PNG dimensions differ');
      }
    } finally {
      try { await browser?.close(); }
      finally { await stopServer(server, port); }
    }
  for (const theme of ['light', 'dark']) {
    await writeFile(path.join(root, `docs/images/home-${theme}.png`), captures[theme]);
    console.log(`Saved home-${theme}.png: ${captures[theme].readUInt32BE(16)}x${captures[theme].readUInt32BE(20)}; ${((Date.now() - started) / 1000).toFixed(1)}s.`);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
