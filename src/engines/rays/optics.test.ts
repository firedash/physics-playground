import { describe, expect, it } from 'vitest';
import { deg, rad } from '../../kit/format';
import { crown, image, refract, signedF, snell, trace, water, type Surface, type V2 } from './optics';

describe('ray tracer', () => {
  it('reflects at equal angles, on the other side of the normal', () => {
    const t = trace([0, 10], [Math.sin(rad(35)), -Math.cos(rad(35))], [{ id: 'm', kind: 'mirror', a: [-50, 0], b: [50, 0] }]);
    expect(deg(t.hits[0].in)).toBeCloseTo(35, 8);
    expect(deg(t.hits[0].out!)).toBeCloseTo(35, 8);
    expect(t.dir[0]).toBeCloseTo(Math.sin(rad(35)), 10);
    expect(t.dir[1]).toBeCloseTo(Math.cos(rad(35)), 10);
  });

  it('turns a ray by twice the angle between two mirrors', () => {
    const at = (x: number, y: number, a: number): Surface => ({ id: `${x}`, kind: 'mirror', a: [x - 9 * Math.cos(a), y - 9 * Math.sin(a)], b: [x + 9 * Math.cos(a), y + 9 * Math.sin(a)] });
    const t = trace([0, 0], [1, 0], [at(50, 0, rad(45)), at(50, 60, rad(45))]);
    expect(t.hits).toHaveLength(2);
    expect(t.dir[0]).toBeCloseTo(1, 9);
  });

  it('follows Snell, bends back out of a slab, and reflects totally past the critical angle', () => {
    expect(deg(snell(rad(45), 1, 1.5)!)).toBeCloseTo(28.13, 2);
    expect(snell(rad(42), 1.5, 1)).toBeNull();
    expect(snell(rad(41.7), 1.5, 1)).not.toBeNull();
    const d: V2 = [Math.sin(rad(45)), Math.cos(rad(45))];
    expect(deg(Math.asin(refract(d, [0, -1], 1, 1.5)![0]))).toBeCloseTo(28.13, 2);
    const slab: Surface[] = [{ id: 'top', kind: 'glass', a: [-99, 0], b: [99, 0] }, { id: 'low', kind: 'glass', a: [-99, 10], b: [99, 10] }];
    const t = trace([0, -10], d, slab, { index: (p) => (p[1] > 0 && p[1] < 10 ? 1.5 : 1) });
    expect(t.dir[0]).toBeCloseTo(d[0], 9);
    expect(t.pts[2][0] - t.pts[1][0]).toBeCloseTo(10 * Math.tan(rad(28.1255)), 3);
  });

  it('gives the 42° red and 40° violet rainbow angles for a drop of water', () => {
    const turn = (nm: number) => {
      const n = water(nm);
      let best = 180;
      for (let b = 0.7; b < 0.99; b += 0.001) {
        const t = trace([-10, b], [1, 0], [{ id: 'd', kind: 'glass', c: [0, 0], r: 1 }], { index: (p) => (Math.hypot(...p) < 1 ? n : 1), bounce: (_, k) => k === 2 });
        best = Math.min(best, Math.abs(deg(Math.atan2(t.dir[1], t.dir[0]))));
      }
      return 180 - best;
    };
    expect(turn(660)).toBeCloseTo(42.4, 0);
    expect(turn(410)).toBeCloseTo(40.6, 0);
  });

  it('bends violet more than red', () => expect(crown(410)).toBeGreaterThan(crown(660)));
});

describe('images, NCERT signs', () => {
  it.each([
    // element, u, |f|, v, m
    ['concave-mirror', -25, 15, -37.5, -1.5],
    ['concave-mirror', -10, 15, 30, 3],
    ['convex-mirror', -5, 1.5, 1.1538, 0.2308],
    ['convex-lens', -15, 10, 30, -2],
    ['convex-lens', -5, 10, -10, 2],
    ['concave-lens', -30, 15, -10, 1 / 3],
  ] as const)('%s with u = %s and f = %s', (e, u, f, v, m) => {
    const q = image(e, u, signedF(e, f));
    expect(q.v).toBeCloseTo(v, 3);
    expect(q.m).toBeCloseTo(m, 3);
    expect(q.real).toBe(m < 0);
  });
  it('sends the image to infinity from the focus', () => expect(image('convex-lens', -10, 10).v).toBe(Infinity));
});
