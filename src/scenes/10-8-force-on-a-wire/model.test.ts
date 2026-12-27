import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { answer, APPS, draws, loadOf, push, restAngle, type P } from './model';

const start = (view: string, over: Partial<P> = {}) => {
  const r = headless(scene);
  r.set('view', view);
  for (const [k, v] of Object.entries(over)) r.set(k, v!);
  return r;
};

describe('force on a wire', () => {
  it("Fleming's left hand: north below and current away from you pushes right; each reversal flips it", () => {
    const side = (reverse: boolean, flip: boolean) => Math.sign(push({ ...scene.defaults, reverse, flip })[0]);
    expect([side(false, false), side(true, false), side(false, true), side(true, true)]).toEqual([1, -1, -1, 1]);
    for (const reverse of [false, true]) for (const flip of [false, true]) {
      const F = push({ ...scene.defaults, reverse, flip });
      expect(Math.abs(F[1]) + Math.abs(F[2])).toBe(0); // at right angles to the field and to the rod
    }
  });

  it('push is BIL and the rod comes to rest where it balances the weight', () => {
    expect(push({ ...scene.defaults, current: 4 })[0]).toBeCloseTo(0.1 * 4 * 0.05, 10);
    const r = start('push', { current: 5 }).run(12);
    expect(r.s.rod.th).toBeCloseTo(restAngle(r.p), 3);
    expect(Math.tan(r.s.rod.th)).toBeCloseTo(0.025 / (0.008 * 9.8), 3);
    r.set('on', false);
    r.run(12);
    expect(Math.abs(r.s.rod.th)).toBeLessThan(0.001);
  });

  it('each appliance draws P ÷ V whatever else is on', () => {
    const r = start('house');
    const alone = draws(r.s, 3);
    expect(alone).toBeCloseTo(9.09, 2);
    r.tap('iron');
    expect(draws(r.s, 3)).toBe(alone);
    expect(loadOf(r.s, 1)).toBeCloseTo(13.64, 2);
    r.tap('heater');
    expect(loadOf(r.s, 1)).toBeCloseTo(18.18, 2);
  });

  it('the fuse holds at 13.6 A, melts in seconds at 18.2 A and at once on a fault', () => {
    const r = start('house');
    r.tap('iron').run(60);
    expect(r.s.fuses[1].blown).toBe(false);
    r.tap('heater').run(1);
    expect(r.s.fuses[1].blown).toBe(false);
    r.run(6);
    expect(r.s.fuses[1]).toMatchObject({ blown: true, cause: 'load' });
    expect(r.s.fuses[0].blown).toBe(false);
    expect(APPS.every((a, i) => a.circuit === 0 || draws(r.s, i) === 0)).toBe(true);
    for (const fault of ['short', 'earth']) {
      const q = start('house', { fault }).run(0.1);
      expect(q.s.fuses[1]).toMatchObject({ blown: true, cause: fault });
      q.action('newFuse');
      expect(q.run(0.1).s.fuses[1].blown).toBe(true); // a new fuse does not mend the fault
      q.set('fault', 'none');
      q.action('newFuse');
      expect(q.run(5).s.fuses[1].blown).toBe(false);
    }
  });

  it('every challenge can be won', () => {
    const r = start('push', { on: false });
    let n = 0;
    for (const reverse of [false, true]) for (const flip of [false, true]) {
      r.set('on', false);
      r.set('reverse', reverse);
      r.set('flip', flip);
      r.run(3);
      r.tap('guess-up');
      r.set('on', true);
      r.run(1);
      expect(Object.keys(r.s.right)).toHaveLength(n); // wrong guess, no star
      r.set('on', false);
      r.run(3).tap(`guess-${answer(r.p)}`);
      r.set('on', true);
      r.run(1);
      expect(Object.keys(r.s.right)).toHaveLength(++n);
    }
    expect(r.done.has('four-set-ups')).toBe(true);

    const h = start('house').tap('iron').run(3);
    expect(h.done.size).toBe(0);
    expect(h.tap('heater').run(6).done.has('geyser-iron')).toBe(true);
    const all = start('house').tap('iron').tap('heater').run(6);
    expect(all.done.size).toBe(0);
  });
});
