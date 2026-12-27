import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { CUT, lands, pinhole, shadow, TALL, times, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  return r;
};

describe('shadow studio', () => {
  it('the shadow is as many times taller as the screen is farther, wherever the lamp hangs', () => {
    for (const ly of [50, 108, 150]) {
      const p = start({ ly, lx: 30, ox: 110, sx: 270 }).p;
      expect(times(p)).toBe(3);
      expect(lands(p, CUT.y + CUT.half) - lands(p, CUT.y - CUT.half)).toBeCloseTo(3 * 2 * CUT.half, 9);
    }
  });

  it('Sun at 45° gives a shadow as long as the person; it flips side at noon and shrinks to nothing', () => {
    expect(shadow(start({ sun: 45 }).p)).toBeCloseTo(TALL.child, 9);
    expect(shadow(start({ sun: 135 }).p)).toBeCloseTo(-TALL.child, 9);
    expect(shadow(start({ sun: 90 }).p)).toBeCloseTo(0, 9);
  });

  it('pinhole: a smaller hole is always sharper and always dimmer', () => {
    let last = pinhole(start({ hole: 0.5 }).p);
    for (let hole = 1; hole <= 8; hole += 0.5) {
      const q = pinhole(start({ hole }).p);
      expect(q.sharp).toBeLessThan(last.sharp);
      expect(q.bright).toBeGreaterThan(last.bright);
      last = q;
    }
    expect(pinhole(start({ len: 110 }).p).size).toBe(60);
  });

  it('every challenge can be won', () => {
    const a = start();
    expect(a.drag('cutout', 150, 0).done.size).toBe(0);
    expect(a.drag('cutout', 165, 0).done.has('double')).toBe(true);

    const b = start();
    b.set('view', 'sun');
    b.set('day', true);
    expect(b.run(12).done.size).toBe(0);
    expect(b.drag('sun', 180 + 100, 176 - 100).done.has('equal')).toBe(true);
    expect(b.p.day).toBe(false);

    const c = start();
    c.set('view', 'pinhole');
    for (const hole of [0.5, 8]) (c.set('hole', hole), c.check());
    expect(c.done.size).toBe(0);
    c.set('hole', 2);
    c.check();
    expect(c.done.has('pinhole')).toBe(true);
  });
});
