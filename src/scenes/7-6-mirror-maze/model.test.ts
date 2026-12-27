import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { light, STAGES, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};
type R = ReturnType<typeof start>;
const put = (r: R, n: number, x: number, y: number, a: number) => {
  r.drag(`m${n}`, x, y);
  r.set(`a${n}`, a);
  r.check();
};

describe('mirror maze', () => {
  it('arrives and leaves at equal angles for every turn', () => {
    const r = start();
    r.drag('m1', 150, 225);
    for (let a = 5; a < 180; a += 5) {
      r.set('a1', a);
      const h = light(r.s, r.p).hits[0];
      expect(h.id).toBe('m0');
      expect(h.out).toBeCloseTo(h.in, 9);
    }
  });

  it('no maze can be solved with fewer mirrors than it offers', () => {
    // One mirror anywhere in the beam, at any angle, never reaches the target of maze 2 or 3.
    for (const level of ['two', 'three']) {
      const r = start({ level });
      r.s.mirrors.length = 1;
      for (let x = 40; x <= 340; x += 10)
        for (let a = 0; a < 180; a += 1) {
          Object.assign(r.s.mirrors[0], { x, y: STAGES[level].from[1] });
          r.p.a1 = a;
          expect(light(r.s, r.p).hit).toBe(false);
        }
    }
  });

  it('maze 3 resists two mirrors as well', () => {
    const r = start({ level: 'three' });
    r.s.mirrors.length = 2;
    for (let x = 60; x <= 340; x += 20)
      for (let a = 4; a < 180; a += 4) {
        Object.assign(r.s.mirrors[0], { x, y: 255 });
        r.p.a1 = a;
        Object.assign(r.s.mirrors[1], { x: -500, y: 0 });
        const l = light(r.s, r.p);
        const [p, q] = [l.pts[1], l.pts[2]];
        if (!q) continue;
        for (const k of [0.25, 0.5, 0.75, 0.95])
          for (let b = 0; b < 180; b += 6) {
            Object.assign(r.s.mirrors[1], { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k });
            r.p.a2 = b;
            expect(light(r.s, r.p).hit).toBe(false);
          }
      }
  });

  it('every challenge can be won', () => {
    const r = start();
    put(r, 1, 110, 225, 21);
    expect(light(r.s, r.p).hit).toBe(true);
    r.set('level', 'two');
    expect(r.p.a1).toBe(0);
    put(r, 1, 325, 255, 45);
    put(r, 2, 325, 75, 135);
    expect(r.done.has('mazes')).toBe(false);
    r.reset();
    r.set('level', 'three');
    put(r, 1, 320, 255, 45);
    put(r, 2, 320, 150, 135);
    put(r, 3, 40, 150, 135);
    expect(r.done.has('mazes')).toBe(true);

    const m = start();
    m.set('view', 'me');
    m.check();
    expect(m.done.size).toBe(0);
    expect(m.drag('child', 180 - 1.5 * 48, 0).done.has('three')).toBe(true);

    const s = start();
    s.set('view', 'scope');
    s.drag('m1', 110, 62);
    for (let k = 0; k < 3; k++) s.tap('m1');
    expect(s.done.size).toBe(0);
    s.drag('m2', 110, 232);
    for (let k = 0; k < 3; k++) s.tap('m2');
    expect(s.done.has('scope')).toBe(true);
  });
});
