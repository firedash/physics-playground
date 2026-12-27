/** Makes public/stills/<id>.webp, the picture on each card, from the built site. Run after changing how a scene looks. */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { serve } from './serve.mjs';

const only = process.argv.slice(2);
mkdirSync('public/stills', { recursive: true });
const site = await serve();
const browser = await chromium.launch();
const ids = readdirSync('dist/c').filter((id) => !only.length || only.includes(id));
const next = async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  for (let id; (id = ids.shift()); ) {
    await page.goto(`${site.url}c/${id}/`);
    await page.waitForSelector('physics-lab[data-ready]');
    const url = await page.evaluate(() => {
      const { runner, stage } = document.querySelector('physics-lab');
      runner.run(1.2);
      stage.refresh();
      const from = document.querySelector('.stage canvas');
      const to = Object.assign(document.createElement('canvas'), { width: 480, height: 300 });
      // The top of the scene, in the shape of the card.
      to.getContext('2d').drawImage(from, 0, 0, from.width, (from.width * 300) / 480, 0, 0, 480, 300);
      return to.toDataURL('image/webp', 0.72);
    });
    writeFileSync(`public/stills/${id}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
};
await Promise.all([next(), next(), next(), next()]);
if (!only.length) {
  const page = await browser.newPage();
  for (const n of [192, 512]) {
    await page.setViewportSize({ width: n, height: n });
    await page.setContent(`<body style="margin:0;background:#16254a"><img src="${site.url}icon.svg" width=${n} height=${n} style="display:block">`, { waitUntil: 'load' });
    await page.screenshot({ path: `public/icon-${n}.png` });
  }
}
await browser.close();
site.close();
