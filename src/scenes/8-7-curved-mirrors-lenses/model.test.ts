import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { bench, flipped, fOf, look, seen, spot, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  return r;
};

describe('curved mirrors and lenses', () => {
  it('concave mirror and convex lens: the image flips exactly at the focus', () => {
    for (const el of ['concave-mirror', 'convex-lens'])
      for (const depth of [1, 5, 10]) {
        const f = fOf(start({ depth }).p);
        expect(look(start({ el, depth, d: f + 0.2 }).p).m).toBeLessThan(-1);
        expect(look(start({ el, depth, d: f - 0.2 }).p).m).toBeGreaterThan(1);
      }
  });

  it('convex mirror and concave lens: always upright, smaller and not on a screen', () => {
    for (const el of ['convex-mirror', 'concave-lens'])
      for (let d = 4; d <= 60; d += 4) {
        const q = look(start({ el, d }).p);
        expect(q.m).toBeGreaterThan(0);
        expect(q.m).toBeLessThan(1);
        expect(q.sharp).toBe(false);
      }
  });

  it('a deeper convex mirror always shows at least as much, and more than a plane one', () => {
    const plane = seen(start({ glass: 'plane' }).p).length;
    let last = plane;
    for (let depth = 1; depth <= 10; depth++) {
      const n = seen(start({ glass: 'convex', depth }).p).length;
      expect(n).toBeGreaterThanOrEqual(last);
      last = n;
    }
    expect(plane).toBeLessThan(4);
    expect(last).toBe(5);
    expect(flipped(start({ glass: 'concave', depth: 10 }).p)).toBe(true);
  });

  it('every challenge can be won', () => {
    const a = start();
    const b = bench(a.p);
    expect(a.drag('candle', b.x - 30 * b.k, 80).done.size).toBe(0);
    expect(a.drag('candle', b.x - 8 * b.k, 80).done.has('dentist')).toBe(true);

    const c = start();
    c.set('view', 'road');
    c.set('glass', 'concave');
    for (let q = 1; q <= 10; q++) (c.set('depth', q), c.check());
    c.set('depth', 3);
    c.set('glass', 'convex');
    c.check();
    expect(c.done.size).toBe(0);
    c.set('depth', 9);
    c.check();
    expect(c.done.has('scooter')).toBe(true);

    for (let depth = 1; depth <= 10; depth++) {
      const e = start();
      e.set('view', 'sunlight');
      e.set('depth', depth);
      e.set('el', 'convex-lens');
      e.check();
      expect(e.done.size).toBe(0);
      e.drag('screen', 172 + fOf(e.p) * 2.6, 0);
      expect(spot(e.p)).toBeLessThan(1);
      expect(e.done.has('burn')).toBe(true);
    }
  });
});
