import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { periodOf } from './model';
import { PIVOT_B, release } from './view';
import scene from './scene.config';

/** Period measured from the running scene, averaged over ten swings with the stopwatch. */
function timeTen(length: number, bob: string, angle: number): number {
  const r = headless(scene);
  r.set('length', length);
  r.set('bob', bob);
  r.set('angle', angle);
  r.tap('watch');
  r.run(32);
  expect(r.s.watch.done).toBe(true);
  return r.s.watch.t / 10;
}

describe('pendulum timekeeper', () => {
  it.each([20, 60, 100, 200])('a %s cm string has T = 2π√(L/g) within 1%% up to 20°', (cm) => {
    for (const angle of [5, 20]) expect(Math.abs(timeTen(cm, 'light', angle) / periodOf(cm) - 1)).toBeLessThan(0.01);
    expect(periodOf(cm)).toBeCloseTo(2 * Math.PI * Math.sqrt(cm / 980), 6);
  });

  it('the bob makes no difference at all, and four times the length doubles the period', () => {
    expect(timeTen(80, 'heavy', 12)).toBe(timeTen(80, 'light', 12));
    expect(timeTen(200, 'light', 5) / timeTen(50, 'light', 5)).toBeCloseTo(2, 2);
  });

  it('swapping the bob in mid-swing does not disturb the motion', () => {
    const r = headless(scene).run(1);
    const { th, w } = r.s.a;
    r.set('bob', 'heavy');
    expect([r.s.a.th, r.s.a.w]).toEqual([th, w]);
  });

  it('keeps the last four different timings', () => {
    const r = headless(scene);
    for (const angle of [5, 6, 7, 8, 9, 9]) {
      r.set('angle', angle);
      r.tap('watch');
      r.run(17);
    }
    expect(r.s.log().map((q) => q.angle)).toEqual([6, 7, 8, 9]);
  });

  it('every challenge can be won', () => {
    const ten = headless(scene).tap('watch').run(17);
    expect([...ten.done]).toEqual(['time-ten']);
    expect(ten.s.watch.t / 10).toBeCloseTo(1.55, 1);
    // Stopping the watch early does not count.
    expect(headless(scene).tap('watch').run(5).tap('watch').run(20).done.size).toBe(0);

    const step = headless(scene);
    step.set('view', 'race');
    expect(step.run(20).done.size).toBe(0);
    const to = release(PIVOT_B, 60, 15);
    step.drag('b', to.x, to.y);
    expect([step.p.length2, step.p.angle2]).toEqual([60, 15]);
    expect([...step.run(12).done]).toEqual(['in-step']);

    const shown = headless(scene);
    shown.touched = true;
    for (const name of Object.keys(scene.presets)) shown.preset(name), shown.run(14);
    expect(shown.done.size).toBe(0);

    const two = headless(scene);
    two.set('length', 95);
    expect(two.run(10).done.size).toBe(0);
    two.set('length', 100);
    expect([...two.run(8).done]).toEqual(['two-seconds']);
  });
});
