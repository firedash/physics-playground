import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

const cur = JSON.parse(readFileSync('src/content/curriculum.json', 'utf8'));
export const ids: string[] = cur.classes.flatMap((c: any) => c.chapters.flatMap((h: any) => h.concepts));

/** Fails the test on any console error or uncaught exception. */
export function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}
export async function open(page: Page, id: string, query = ''): Promise<void> {
  await page.goto(`c/${id}/${query}`);
  await page.waitForSelector('physics-lab[data-ready]');
}
export async function guess(page: Page, tag = 'correct'): Promise<void> {
  await page.locator(`.predict input[value="${tag}"]`).check();
  await expect(page.locator('physics-lab')).toHaveClass(/open/);
}
export const params = (page: Page) => page.evaluate(() => ({ ...(document.querySelector('physics-lab') as any).runner.p }));
