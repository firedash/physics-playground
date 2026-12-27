import { expect, test } from '@playwright/test';
import { guess, ids, open } from './helpers';

test.describe.configure({ mode: 'default' });
/** Every scene, on a processor slowed four times, as on a low-end phone. */
for (const id of ids) {
  test(`${id} holds 30 frames a second with the processor slowed 4×`, async ({ page }) => {
    await open(page, id);
    await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await guess(page);
    // Cost of advancing and drawing one frame. Measured directly, so a busy test machine's
    // screen refresh does not count against the scene.
    const ms = await page.evaluate(async () => {
      const { stage, runner } = (document.querySelector('physics-lab') as any);
      stage.play(false);
      const times: number[] = [];
      for (let i = 0; i < 60; i++) {
        const t = performance.now();
        runner.advance(1 / 30);
        stage.refresh();
        times.push(performance.now() - t);
        await new Promise(requestAnimationFrame);
      }
      return times.sort((a, b) => a - b)[30];
    });
    console.log(`${id} ${ms.toFixed(1)} ms a frame`);
    expect(ms).toBeLessThan(33);
  });
}
