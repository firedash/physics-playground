/** Whole-page pictures of any addresses, for checking by eye: node scripts/pages.mjs 360 "" class/9/ teachers/ */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';
const [w, ...paths] = process.argv.slice(2);
mkdirSync('.shots', { recursive: true });
const site = await serve();
const browser = await chromium.launch();
await Promise.all(paths.map(async (p) => {
  const page = await browser.newPage({ viewport: { width: +w, height: 800 }, serviceWorkers: 'block' });
  await page.goto(site.url + p);
  await page.evaluate(() => document.querySelectorAll('img').forEach((i) => (i.loading = 'eager')));
  await page.waitForTimeout(400);
  const file = `.shots/page-${p.replace(/\W+/g, '-') || 'home'}-${w}.png`;
  await page.screenshot({ path: file, fullPage: true });
  console.log(file);
}));
await browser.close();
site.close();
