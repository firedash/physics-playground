import { describe, expect, it } from 'vitest';
import { clothRest, MATERIALS, Rod, steady, touch } from './rod';

describe('rod', () => {
  it.each(Object.keys(MATERIALS))('settles to the exact steady curve: %s', (name) => {
    const r = new Rod(MATERIALS[name]);
    for (let i = 0; i < 4000; i++) r.step(20, 200);
    for (const x of [0.02, 0.08, 0.2]) expect(Math.abs(r.at(x) - steady(MATERIALS[name], x, 200))).toBeLessThan(0.6);
  });
  it('early on, heat has spread a distance of about √(αt)', () => {
    const m = MATERIALS.copper;
    const r = new Rod(m);
    const t = 10;
    for (let i = 0; i < t * 100; i++) r.step(0.01, 125);
    // Exact answer for a long rod: 100 × erfc(½) = 48.0 degrees above the air at x = √(αt)
    expect(Math.abs(r.at(Math.sqrt((m.k / m.rc) * t)) - 25 - 48)).toBeLessThan(1.5);
  });
  it('better conductors warm sooner at the far end', () => {
    const at = (name: string) => {
      const r = new Rod(MATERIALS[name]);
      for (let i = 0; i < 300; i++) r.step(1, 200);
      return r.at(0.175);
    };
    const T = ['copper', 'aluminium', 'iron', 'glass', 'wood'].map(at);
    for (let i = 1; i < 5; i++) expect(T[i]).toBeLessThanOrEqual(T[i - 1]);
  });
  it('metal and wood at the same temperature do not feel the same', () => {
    expect(touch(MATERIALS.copper, 25)).toBeLessThan(25.6);
    expect(touch(MATERIALS.wood, 25)).toBeGreaterThan(30);
    expect(touch(MATERIALS.wood, 34)).toBeCloseTo(34, 9);
  });
  it('dark cloth settles hotter than white', () => {
    expect(clothRest(800, 0.92, 22)).toBeCloseTo(63.5, 1);
    expect(clothRest(800, 0.28, 22)).toBeCloseTo(40.2, 1);
  });
});
