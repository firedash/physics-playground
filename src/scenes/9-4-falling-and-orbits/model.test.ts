import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import { circularSpeed, EARTH_R, escapeSpeed, gAt, stepOrbit } from '../../engines/sky/gravity';
import scene from './scene.config';
import { force, landing, R0, type P } from './model';
import { PULL } from './view';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v!);
  return r;
};

describe('falling and orbits', () => {
  it.each([['earth', 9.8], ['moon', 1.62]])('without air everything on the %s lands after √(2h/g)', (place, g) => {
    for (const pair of ['stones', 'coin']) {
      const r = start({ place, pair, air: false, height: 20 }).run(8);
      expect(r.s.a.landed).toBeCloseTo(Math.sqrt(40 / g), 2);
      expect(r.s.b.landed).toBe(r.s.a.landed);
    }
  });
  it('with air: stones still land almost together, the feather settles at its steady speed', () => {
    const stones = start({ height: 10 }).run(4);
    expect(Math.abs(stones.s.a.landed! - stones.s.b.landed!)).toBeLessThan(0.01);
    const high = start({ height: 40 }).run(5);
    expect(high.s.a.landed!).toBeLessThan(high.s.b.landed!);
    expect(high.s.b.landed! / high.s.a.landed! - 1).toBeLessThan(0.02);
    const f = start({ pair: 'coin' }).run(4);
    expect(f.s.b.v).toBeCloseTo(1.5, 2);
    expect(f.s.a.landed).toBeLessThan(1.7);
  });
  it('orbit speeds and gravity match the formulas', () => {
    expect(circularSpeed(R0)).toBeCloseTo(7.9, 2);
    expect(escapeSpeed(R0)).toBeCloseTo(11.2, 1);
    expect(gAt(EARTH_R)).toBeCloseTo(9.82, 2);
    expect(gAt(EARTH_R + 400)).toBeCloseTo(8.7, 1);
    // Energy and distance hold over ten orbits
    const b = { x: 0, y: R0, vx: circularSpeed(R0), vy: 0 };
    for (let i = 0; i < 20000; i++) stepOrbit(b, 2.5);
    expect(Math.abs(Math.hypot(b.x, b.y) / R0 - 1)).toBeLessThan(1e-5);
  });
  it('faster shots land farther away until one never lands', () => {
    let last = 0;
    for (let v = 1; v < 7.85; v += 0.1) {
      const q = landing(Math.round(v * 10) / 10).angle;
      expect(q).toBeGreaterThan(last);
      last = q;
    }
    expect(landing(7.9).angle).toBe(Infinity);
    // Slow shot against flat-ground maths: 16 km drop takes √(2h/g) ≈ 57 s, so 1 km/s goes about 57 km
    expect(landing(1).angle * EARTH_R).toBeGreaterThan(55);
    expect(landing(1).angle * EARTH_R).toBeLessThan(59);
  });
  it('force: equal and opposite, inverse square', () => {
    const p = { m1: 2000, m2: 3000, r: 2 };
    expect(force(p)).toBeCloseTo(100.1, 1);
    expect(force({ ...p, r: 4 }) / force(p)).toBeCloseTo(0.25, 9);
  });
  it('every challenge can be won', () => {
    const d = start({ pair: 'coin' });
    expect(d.run(9).done.size).toBe(0);
    d.set('air', false);
    expect(d.run(4).done.has('together')).toBe(true);

    const c = start({ view: 'cannon', v: 7.8 });
    expect(c.run(12).s.state).toBe('down');
    c.set('v', 8);
    c.run(14);
    expect(c.s.state).toBe('round');
    expect(c.done.has('orbit')).toBe(false);
    c.set('v', 7.9);
    expect(c.run(12).done.has('orbit')).toBe(true);
    expect(c.mem.shots.map((q: { v: number }) => q.v)).toEqual([7.8]);

    const f = start({ view: 'pull' });
    f.drag('ball', PULL.x + 2 * PULL.k, PULL.y);
    expect(f.done.size).toBe(0);
    f.action('mark');
    f.drag('ball', PULL.x + 4 * PULL.k, PULL.y);
    expect(f.done.has('quarter')).toBe(true);
  });
});
