import { expect, test } from '@playwright/test';
import { guess, open } from './helpers';

test.use({ serviceWorkers: 'allow' });
const PILOT = '9-5-energy-park';
const ready = (page: any) => page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((ok) => setTimeout(ok, 800))));

test('a visited page works without internet; an unvisited one explains', async ({ page, context }) => {
  await open(page, PILOT);
  await ready(page);
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('physics-lab[data-ready]');
  await guess(page);
  await expect(page.locator('.stage canvas')).toBeVisible();
  await page.goto('strand/light/');
  await expect(page.locator('h1').first()).toHaveText('This page is not saved yet');
});

test('"Save this class" makes every page of the class work offline', async ({ page, context }) => {
  await page.goto('class/9/');
  await ready(page);
  await page.locator('.offline button').click();
  await expect(page.locator('.offline p')).toContainText('Saved.', { timeout: 20_000 });
  const pages = await page.$$eval('.card a', (a) => a.map((x) => (x as HTMLAnchorElement).href));
  await context.setOffline(true);
  for (const url of pages) {
    await page.goto(url);
    await page.waitForSelector('physics-lab[data-ready]');
  }
  expect(pages.length).toBeGreaterThan(0);
});
