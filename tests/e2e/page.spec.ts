import { siteConfig } from '../../site.config';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { guess, open, params, watch } from './helpers';

const PILOT = '9-5-energy-park';

test('a guess cannot be changed once the scene has run', async ({ page }) => {
  await open(page, PILOT);
  await guess(page, 'energy-used-up');
  await expect(page.locator('.predict input[value=correct]')).toBeDisabled();
  await expect(page.locator('.predict .say')).not.toBeEmpty();
});

test('"Show me" sets the scene to the state it describes', async ({ page }) => {
  await open(page, PILOT);
  await guess(page);
  await page.locator('[data-show=friction-stop]').click();
  expect((await params(page)).friction).toBeGreaterThan(0);
  await expect(page.locator('[data-do=play] .word')).toHaveText('Play');
  await expect(page.locator('.stage')).toBeInViewport();
});

test('a challenge is won in the scene and the star is kept', async ({ page }) => {
  await open(page, PILOT);
  await guess(page);
  await page.evaluate(() => {
    const lab = document.querySelector('physics-lab') as any;
    lab.runner.set('height', 5.1);
  });
  await expect(page.locator('[data-goal=ten-club]')).toHaveClass(/won/, { timeout: 8000 });
  await page.goto('./');
  await expect(page.locator(`[data-stars="${PILOT}"]`)).toHaveText('★☆☆☆');
});

test('a two-step challenge opens its question only after the scene part', async ({ page }) => {
  await open(page, PILOT);
  await guess(page);
  const goal = page.locator('[data-goal=heavier]');
  await expect(goal.locator('.gate-inner')).toHaveJSProperty('disabled', true);
  await page.evaluate(() => {
    const r = (document.querySelector('physics-lab') as any).runner;
    for (const m of [20, 80]) {
      r.set('mass', m);
      r.restart();
      r.advance(3);
    }
  });
  await expect(goal.locator('.gate-inner')).toHaveJSProperty('disabled', false);
  await goal.getByRole('button', { name: 'The heavier rider was faster' }).click();
  await expect(goal).not.toHaveClass(/won/);
  await goal.getByRole('button', { name: 'No change' }).click();
  await expect(goal).toHaveClass(/won/);
});

test('the exit ticket makes one anonymous row and shows what changed', async ({ page }) => {
  const errors = watch(page);
  const { endpoint, key } = siteConfig.feedback;
  const posts: any[] = [];
  // A stand-in for the Sheet: tests must never write to the real one.
  if (endpoint)
    await page.route(endpoint, (r) => {
      posts.push(r.request().postDataJSON());
      return r.fulfill({ json: { ok: true, saved: 1 }, headers: { 'access-control-allow-origin': '*' } });
    });
  await open(page, PILOT);
  await guess(page, 'energy-used-up');
  await page.locator('#c-mass').press('ArrowRight');
  await page.locator('input[name=after][value=correct]').check();
  await page.locator('input[name=transfer][value="2"]').check();
  await page.locator('input[name=confidence][value="3"]').check();
  await page.locator('#learned').fill('Energy moves between forms.');
  await expect(page.locator('[data-left=learned]')).toContainText('253');
  await page.locator('#class_code').fill('9b');
  await page.locator('.ticket button[type=submit]').click();
  await expect(page.locator('.ticket .result')).toContainText(endpoint ? 'Sent to your teacher' : 'Saved on this device');
  await expect(page.locator('.ticket .result')).toContainText('changed your mind');
  if (endpoint) expect(posts).toMatchObject([{ key, schema: 1 }]);
  const rows = endpoint ? posts[0].rows : await page.evaluate(() => JSON.parse(localStorage.getItem('pil:queue')!));
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ concept_id: PILOT, concept_version: 1, class_code: '9B', predict_before: 'energy-used-up', predict_after: 'correct', transfer_answer: '196 J', transfer_correct: true, confidence: 3, learned: 'Energy moves between forms.', controls_used: 'mass:1', lang: 'en' });
  expect(errors).toEqual([]);
});

test('teacher mode: tally, notes, freeze, g = 10 and no exit ticket', async ({ page }) => {
  const errors = watch(page);
  await open(page, PILOT, '?teacher=1');
  await expect(page.locator('.part.ticket')).toBeHidden();
  await expect(page.locator('#p-notes')).toBeVisible();
  await page.locator('.tally [data-add="1"]').first().click();
  await page.locator('.tally [data-add="1"]').first().click();
  await expect(page.locator('.tally output').first()).toHaveText('2');
  await page.locator('[data-do=start]').click();
  await expect(page.locator('[data-do=freeze]')).toHaveText('Freeze');
  await page.locator('[data-do=freeze]').click();
  await expect(page.locator('[data-do=freeze]')).toHaveText('Run');
  await page.locator('#c-g10').check();
  expect((await params(page)).g10).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(errors).toEqual([]);
});

test('starts paused when the device asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, PILOT);
  await guess(page);
  await expect(page.locator('[data-do=play]').first()).toHaveAttribute('aria-pressed', 'false');
});

test('dragging a track point reshapes the track', async ({ page }) => {
  await open(page, PILOT);
  await guess(page);
  const box = (await page.locator('[data-handle=y2]').boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 40, { steps: 4 });
  await page.mouse.up();
  expect((await params(page)).y2).toBeGreaterThan(1);
});

for (const path of ['', 'class/9/', 'strand/light/', 'teachers/', 'nothing-here/']) {
  test(`/${path} is accessible and fits`, async ({ page }) => {
    const errors = watch(page);
    await page.goto(path || './');
    expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors.filter((e) => !(path === 'nothing-here/' && /404/.test(e)))).toEqual([]);
  });
}

test('the home page asks for a guess and shows the answer', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-pick=higher]').click();
  await expect(page.locator('.hero-say')).toContainText('stops at the dashed line', { timeout: 8000 });
  await expect(page.locator('.hero-go')).toBeVisible();
});

test('only the languages in site.config.ts are on the site', async ({ page, request }) => {
  await page.goto('./');
  await expect(page.locator('link[hreflang], a[hreflang]')).toHaveCount(siteConfig.languages.length > 1 ? 2 * siteConfig.languages.length - 1 : 0);
  if (!siteConfig.languages.some((l) => (l.code as string) === 'hi')) expect((await request.get('hi/')).status()).toBe(404);
});

test('every internal link leads somewhere', async ({ page, request }) => {
  const seen = new Set<string>();
  const queue = [''];
  while (queue.length) {
    const path = queue.pop()!;
    await page.goto(path || './');
    const links = await page.$$eval('a[href]', (a) => a.map((x) => (x as HTMLAnchorElement).href.split('#')[0]));
    const root = new URL('./', page.url()).origin;
    for (const l of new Set(links)) {
      if (!l.startsWith(root) || seen.has(l)) continue;
      seen.add(l);
      expect((await request.get(l)).status(), l).toBe(200);
      if (/\/(class|strand)\/[^/]+\/$/.test(l)) queue.push(l);
    }
  }
  expect(seen.size).toBeGreaterThan(10);
});
