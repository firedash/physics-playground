import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { aim, bendRay, sizeAt, type Kind } from '../../engines/rays/bench';
import scene from './scene.config';
import { bench, onScreen, reading, TALL, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};
const slide = (r: ReturnType<typeof start>, d: number) => {
  const b = bench(r.p);
  return r.drag('object', b.x - d * b.k, 0);
};

describe('ray optics bench', () => {
  it('the drawn guide rays obey the paraxial ray law: parallel in, through F out; and the reverse', () => {
    for (const el of ['concave-mirror', 'convex-mirror', 'convex-lens', 'concave-lens'])
      for (const d of [7, 22, 40, 60])
        for (const f of [10, 16, 25]) {
          const { p } = start({ el, d, f });
          const b = { ...bench(p), k: 1 };
          const q = reading(p);
          const crossing = (kind: Kind, x: number) => {
            const [a, z] = bendRay(b, aim(b, kind), 100).out;
            return b.y - (a[1] + ((x - a[0]) / (z[0] - a[0])) * (z[1] - a[1]));
          };
          // Ray 1 crosses the axis at F (the far one for a lens). Ray 3 leaves parallel to the axis.
          expect(Math.abs(crossing('parallel', b.x + q.f))).toBeLessThan(1.2);
          expect(Math.abs(crossing('focus', b.x + 5) - crossing('focus', b.x - 60)) / TALL).toBeLessThan(q.mirror ? 0.12 : 1e-9);
          for (const kind of ['parallel', 'centre', 'focus'] as Kind[]) expect(crossing(kind, b.x + q.v)).toBeCloseTo(q.m * TALL, 6);
        }
  });

  it('only a real image is ever sharp on the screen', () => {
    for (let sx = 6; sx <= 68; sx += 0.5) expect(onScreen(start({ d: 9, screen: true, sx }).p).sharp).toBe(false);
    const p = start({ d: 30, sx: 30 }).p;
    expect(onScreen(p).sharp).toBe(true);
    expect(sizeAt(bench(p), 30)).toBeCloseTo(reading(p).m, 9);
  });

  it('a card changes the brightness, not the size or place', () => {
    const a = onScreen(start({ d: 30, sx: 30 }).p);
    const b = onScreen(start({ d: 30, sx: 30, card: 'top' }).p);
    expect(b).toEqual({ ...a, light: 0.5 });
  });

  it('every challenge can be won', () => {
    const a = start();
    expect(slide(a, 30).done.size).toBe(0);
    expect(slide(a, 22.5).done.has('double')).toBe(true);
    expect(reading(a.p).v).toBeCloseTo(45, 6);

    const b = start();
    b.set('el', 'mystery');
    for (const d of [30, 40, 54]) {
      expect(b.done.has('find-f')).toBe(false);
      slide(b, d);
      b.action('save');
      b.action('save');
      b.check();
    }
    expect(b.done.has('find-f')).toBe(true);
    for (const q of b.s.log) expect(1 / (1 / q.v - 1 / q.u)).toBeCloseTo(18, 6);

    const c = start();
    c.set('el', 'concave-mirror');
    expect(slide(c, 8).done.has('dentist')).toBe(true);

    const e = start();
    e.set('card', 'bottom');
    e.set('screen', true);
    expect(e.run(0.1).done.size).toBe(0);
    const k = bench(e.p);
    expect(e.drag('screen', k.x + 24 * k.k, 0).done.has('half-lens')).toBe(true);
  });
});
