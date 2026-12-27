import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { turn } from '../../engines/fields/field';
import scene from './scene.config';
import { amps, answers, BAR, cardField, CX, CY, fieldAt, LOOP_R, SOL, unevenness, type P, type S } from './model';
import { onCard } from './view';

const start = (view: string, over: Partial<P> = {}) => {
  const r = headless(scene);
  r.set('view', view);
  for (const [k, v] of Object.entries(over)) r.set(k, v!);
  return r;
};
/** Largest angle between any compass on the screen and the field where it stands, in degrees. */
function worst(s: S, p: P): number {
  const angle = (n: { a: number }, [u, v]: [number, number]) => Math.abs((turn(n.a, Math.atan2(v, u)) * 180) / Math.PI);
  if (p.view === 'wire') return Math.max(...[...s.marks, s.probe].map((q) => angle(q.n, cardField(p, q.x, q.y))));
  return Math.max(...[...s.grid, s.probe].map((q) => angle(q.n, fieldAt(p, q.x, q.y))));
}

describe('magnetic field explorer', () => {
  it('every compass ends along the field: current up, down, each coil, each preset', () => {
    for (const view of ['magnet', 'wire', 'loop', 'solenoid']) {
      const r = start(view).run(2);
      expect(worst(r.s, r.p), view).toBeLessThan(3);
      r.set(view === 'magnet' ? 'flip' : 'reverse', true);
      r.run(2);
      expect(worst(r.s, r.p), `${view} reversed`).toBeLessThan(3);
    }
    for (const name of Object.keys(scene.presets)) {
      const r = headless(scene);
      r.preset(name);
      expect(worst(r.s, r.p), name).toBeLessThan(5);
    }
  });

  it('right-hand rule on the card: up is anticlockwise from above, down is clockwise', () => {
    // Near, right, far, left. 0 right, 1 away, 2 left, 3 towards the reader.
    expect(answers({ ...scene.defaults, view: 'wire' })).toEqual([0, 1, 2, 3]);
    expect(answers({ ...scene.defaults, view: 'wire', reverse: true })).toEqual([2, 3, 0, 1]);
    const b = Math.hypot(...cardField({ ...scene.defaults, view: 'wire' }, 3, 4));
    expect(b).toBeCloseTo((2e-7 * 3) / 0.05, 9);
  });

  it('bar magnet: N to S outside, S to N inside', () => {
    const p = scene.defaults;
    expect(fieldAt(p, CX, CY)[0]).toBeGreaterThan(0);
    expect(fieldAt(p, CX, CY - BAR.R * 2000 - 20)[0]).toBeLessThan(0);
    expect(fieldAt({ ...p, flip: true }, CX, CY)[0]).toBeLessThan(0);
  });

  it('field lines are single clean curves that never wind round', () => {
    for (const view of ['magnet', 'loop', 'solenoid']) {
      const r = start(view);
      for (const l of [...r.s.map, r.s.trace].filter((q) => q.length > 2)) {
        let total = 0;
        for (let i = 2; i < l.length; i++) {
          const a = Math.atan2(l[i - 1][1] - l[i - 2][1], l[i - 1][0] - l[i - 2][0]);
          const b = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]);
          if (l[i][0] !== l[i - 1][0] || l[i][1] !== l[i - 1][1]) total += turn(a, b);
        }
        expect(Math.abs(total), view).toBeLessThan(2 * Math.PI * 1.1);
      }
    }
  });

  it('sizes: loop μ₀nI/2R, solenoid μ₀nI/√(L² + 4R²), iron rod eight times', () => {
    const loop = fieldAt({ ...scene.defaults, view: 'loop', turns: 4 }, CX, CY)[0];
    expect(loop / ((4e-7 * Math.PI * 4 * 3) / (2 * LOOP_R))).toBeCloseTo(1, 6);
    const p = { ...scene.defaults, view: 'solenoid', coils: 20 };
    const sol = fieldAt(p, CX, CY)[0];
    expect(sol / ((4e-7 * Math.PI * 20 * 3) / Math.hypot(SOL.L, 2 * SOL.R))).toBeCloseTo(1, 1);
    expect(fieldAt({ ...p, core: true }, CX, CY)[0] / sol).toBeCloseTo(8, 9);
    expect(unevenness(p, CX, CY)).toBeLessThan(0.04);
    expect(unevenness(p, CX + 80, CY)).toBeGreaterThan(0.2);
    expect(amps({ ...p, view: 'wire', on: false })).toBe(0);
  });

  it('every challenge can be won', () => {
    const four = start('wire', { on: false });
    const want = answers(four.p);
    const [w] = [four.s.guess];
    want.forEach((a, i) => {
      for (let n = 0; n < 4 && w[i] !== a; n++) four.tap(`mark${i}`);
    });
    four.run(1);
    expect(four.done.size).toBe(0);
    four.set('on', true);
    expect(four.run(3).done.has('four-points')).toBe(true);

    const wrong = start('wire', { on: false });
    wrong.set('on', true);
    expect(wrong.run(3).done.size).toBe(0);

    const left = start('solenoid').drag('probe', CX - 110, CY).run(2);
    expect(left.done.size).toBe(0);
    left.set('reverse', true);
    expect(left.run(2).done.has('left-north')).toBe(true);

    const mid = start('solenoid');
    mid.drag('probe', CX + 85, CY).action('spot');
    expect(mid.run(0.1).done.size).toBe(0);
    mid.drag('probe', CX + 6, CY - 4).action('spot');
    expect(mid.run(0.1).done.has('most-uniform')).toBe(true);
    expect(onCard(0, 0)[0]).toBe(CX);
  });
});
