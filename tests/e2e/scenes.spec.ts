import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { guess, ids, open, params, watch } from './helpers';

for (const id of ids) {
  test(`${id}: loads, unlocks, every control works, Reset restores`, async ({ page }) => {
    test.setTimeout(60_000);
    const errors = watch(page);
    await open(page, id);

    // Locked until a guess is made
    await expect(page.locator('.play fieldset.gate')).toHaveJSProperty('disabled', true);
    await expect(page.locator('.part.ticket')).toBeVisible();
    await guess(page);
    await page.locator('[data-do=play]').first().click(); // pause
    const start = await params(page);

    const views = await page.locator('.view').count();
    for (let v = 0; v < Math.max(1, views); v++) {
      if (views) {
        await page.locator('.view').nth(v).click();
        await expect(page.locator('.view').nth(v)).toHaveAttribute('aria-pressed', 'true');
      }
      for (const input of await page.locator('.play :is(.c-range, .c-switch, .chip-switch) input').all()) {
        if (!(await input.isVisible())) continue;
        const key = (await input.getAttribute('data-key'))!;
        const before = (await params(page))[key];
        if ((await input.getAttribute('type')) === 'range') await input.press((await input.inputValue()) === (await input.getAttribute('max')) ? 'ArrowLeft' : 'ArrowRight');
        else await input.press('Space');
        expect((await params(page))[key], `${key} changes`).not.toBe(before);
      }
      for (const group of await page.locator('.play .c-choice').all()) {
        if (!(await group.isVisible())) continue;
        const last = group.locator('input').last();
        await last.check();
        expect((await params(page))[(await last.getAttribute('data-key'))!]).toBe(await last.inputValue());
      }
      for (const button of await page.locator('.play .c-button').all()) if (await button.isVisible()) await button.click();
      // Handles answer to the keyboard
      for (const grip of await page.locator('.grip').all()) {
        if (!(await grip.count())) continue;
        await grip.press((await grip.getAttribute('class'))!.includes('grip-drag') ? 'ArrowRight' : 'Enter', { timeout: 2000 }).catch(() => {});
      }
      await page.locator('[data-do=step]').click();
      await expect(page.locator('.status')).not.toBeEmpty();
      await page.locator('[data-do=reset]').click();
      expect(await params(page)).toEqual(views ? { ...start, view: await page.locator('.view').nth(v).getAttribute('data-view') } : start);
    }

    for (const b of await page.locator('.explain [data-show]').all()) {
      // The scene stays pinned at the top of a phone screen, so bring the button in below it
      await b.evaluate((e) => {
        e.scrollIntoView({ block: 'end', behavior: 'instant' });
        scrollBy({ top: 80, behavior: 'instant' });
      });
      await b.click();
    }

    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(wide, 'sideways scroll').toBeLessThanOrEqual(0);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main button, main .seg, main summary, main .option, main input[type=range]')]
        .filter((e) => e.offsetParent && !e.closest('[hidden]') && (e.offsetHeight < 44 || e.offsetWidth < 44))
        .map((e) => `${e.tagName}.${e.className} ${e.offsetWidth}×${e.offsetHeight} ${e.textContent?.slice(0, 20)}`),
    );
    expect(small, 'touch targets under 44 px').toEqual([]);

    const audit = await new AxeBuilder({ page }).analyze();
    expect(audit.violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
