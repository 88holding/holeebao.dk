/**
 * Post-build prerender: snapshots each SPA route into static HTML so crawlers
 * see real body content in dist/. Uses the repo's existing Playwright dep and
 * the real production bundle in a headless browser, so the WebGL/GSAP/Framer
 * animation stack runs against a real window (a Node SSG would crash).
 *
 * Best-effort by design: any failure (e.g. Chromium not installed on a remote
 * build host) logs a warning and exits 0, leaving dist/ exactly as vite built
 * it. It can never break a deploy.
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = 4173;
const BASE = `http://localhost:${PORT}`;
const ROUTES = ['/', '/menu', '/about', '/catering', '/location', '/privacy'];

// The app shows a ~1.2s loading screen before mounting the router, so wait
// for an element that only exists once a real page has mounted (every page
// renders a <footer>; the loading screen does not), then let the mount
// animations finish before touching the page.

function startPreview() {
  const child = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('vite preview did not start in 20s')), 20000);
    child.stdout.on('data', (d) => {
      if (d.toString().includes(String(PORT))) {
        clearTimeout(timer);
        resolve(child);
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`vite preview exited early (code ${code})`));
    });
  });
}

async function snapshotRoute(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 30000 });
    await page.locator('footer').first().waitFor({ state: 'attached', timeout: 15000 });
    await page.waitForTimeout(1500); // let page mount animations finish

    // Scroll through the page so whileInView sections (viewport: once) reveal
    // themselves; otherwise below-fold content is captured at opacity 0.
    // Note: the <body> is the scroll container here (window.scrollTo is a
    // no-op), so scroll with the mouse wheel like a real user would.
    const scrollHeight = await page.evaluate(() => document.body.scrollHeight);
    const step = 450;
    for (let y = 0; y <= scrollHeight; y += step) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(250);
    }
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
    await page.waitForTimeout(1500); // let reveal animations settle

    // Strip runtime-injected analytics scripts so the real bundle doesn't
    // double-inject them when it boots on top of the snapshot.
    await page.evaluate(() => {
      document
        .querySelectorAll('script[src*="va.vercel-scripts.com"], script[src*="/_vercel/insights"]')
        .forEach((el) => el.remove());
    });

    const html = '<!doctype html>\n' + (await page.evaluate(() => document.documentElement.outerHTML));

    const outDir = route === '/' ? DIST : path.join(DIST, route.slice(1));
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, 'index.html'), html, 'utf8');
    console.log(`prerendered ${route} -> ${path.relative(ROOT, path.join(outDir, 'index.html'))} (${html.length} bytes)`);
  } finally {
    await page.close();
  }
}

async function main() {
  if (!existsSync(path.join(DIST, 'index.html'))) {
    throw new Error('dist/index.html not found; run vite build first');
  }
  const { chromium } = await import('playwright');
  let preview;
  let browser;
  try {
    preview = await startPreview();
    browser = await chromium.launch();
    for (const route of ROUTES) {
      await snapshotRoute(browser, route);
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (preview) preview.kill('SIGTERM');
  }
}

main()
  .then(() => console.log('prerender complete'))
  .catch((err) => {
    console.warn(`prerender skipped (non-fatal): ${err.message.split('\n')[0]}`);
    process.exit(0); // never fail the build over prerendering
  });
