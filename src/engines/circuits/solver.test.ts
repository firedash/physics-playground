import { describe, expect, it } from 'vitest';
import { solve, wireR, RHO, type Branch } from './solver';

const cell = (id: string, a: string, b: string, emf = 1.5, r = 0.5): Branch => ({ id, a, b, emf, r });
const res = (id: string, a: string, b: string, r: number, open = false): Branch => ({ id, a, b, r, open });

describe('circuit solver', () => {
  it('one cell and one resistor: I = E/(R + r)', () => {
    const q = solve([cell('c', '0', '1'), res('r', '1', '0', 2.5)]);
    expect(q.i.c).toBeCloseTo(0.5, 9);
    expect(q.i.r).toBeCloseTo(0.5, 9);
    expect(q.drop.r).toBeCloseTo(1.25, 9);
  });

  it('series adds, parallel combines as 1/R', () => {
    const s = solve([cell('c', '0', '1', 6, 0), res('a', '1', '2', 2), res('b', '2', '0', 4)]);
    expect(s.i.a).toBeCloseTo(1, 5);
    expect(s.drop.a + s.drop.b).toBeCloseTo(6, 5);
    const p = solve([cell('c', '0', '1', 6, 0), res('a', '1', '0', 3), res('b', '1', '0', 6)]);
    expect(p.i.c).toBeCloseTo(3, 5);
    expect(p.i.a).toBeCloseTo(2, 5);
    expect(p.i.b).toBeCloseTo(1, 5);
  });

  it('an unbalanced bridge obeys both of Kirchhoff’s laws', () => {
    const bs = [cell('c', '0', '1', 9, 1), res('a', '1', '2', 3), res('b', '1', '3', 5), res('m', '2', '3', 7), res('d', '2', '0', 11), res('e', '3', '0', 2)];
    const q = solve(bs);
    for (const n of ['0', '1', '2', '3']) {
      const net = bs.reduce((sum, b) => sum + (b.a === n ? -q.i[b.id] : b.b === n ? q.i[b.id] : 0), 0);
      expect(net).toBeCloseTo(0, 9);
    }
    const heat = bs.reduce((sum, b) => sum + q.i[b.id] ** 2 * b.r, 0);
    expect(heat).toBeCloseTo(9 * q.i.c, 8);
  });

  it('opposing cells cancel, an open switch stops everything, loose ends carry nothing', () => {
    expect(solve([cell('c', '0', '1'), cell('d', '2', '1'), res('r', '2', '0', 3)]).i.r).toBe(0);
    const q = solve([cell('c', '0', '1'), res('s', '1', '2', 0, true), res('r', '2', '0', 3)]);
    expect(q.i).toEqual({ c: 0, s: 0, r: 0 });
    expect(q.drop.s).toBeCloseTo(1.5, 9);
    expect(solve([cell('c', '0', '1'), res('r', '1', '2', 3)]).i.r).toBe(0);
    expect(solve([cell('c', '0', '1'), res('x', '5', '6', 3)]).i.x).toBe(0);
    expect(solve([]).i).toEqual({});
  });

  it('a perfect wire shorts out what it bridges', () => {
    const q = solve([cell('c', '0', '1'), res('r', '1', '0', 10), res('w', '1', '0', 0)]);
    expect(q.i.w).toBeCloseTo(3, 4);
    expect(q.i.r).toBeLessThan(1e-5);
  });

  it('an LED conducts one way only, and only past its turn-on voltage', () => {
    const led = (a: string, b: string): Branch => ({ id: 'd', a, b, r: 100, led: 1.8 });
    const two = [cell('c', '0', '1'), cell('e', '1', '2')];
    expect(solve([...two, led('2', '0')]).i.d).toBeCloseTo((3 - 1.8) / 101, 9);
    expect(solve([...two, led('0', '2')]).i.d).toBe(0);
    expect(solve([cell('c', '0', '1'), led('1', '0')]).i.d).toBe(0);
  });

  it('two LEDs facing opposite ways across one battery: only one lights', () => {
    const q = solve([cell('c', '0', '1', 4.5, 1), { id: 'd', a: '1', b: '0', r: 100, led: 1.8 }, { id: 'e', a: '0', b: '1', r: 100, led: 1.8 }]);
    expect(q.i.d).toBeGreaterThan(0.02);
    expect(q.i.e).toBe(0);
  });

  it('R = ρl/A', () => {
    expect(wireR(RHO.nichrome, 3, 0.5e-6)).toBeCloseTo(6, 9);
    expect(wireR(RHO.nichrome, 4, 1e-6)).toBeCloseTo(wireR(RHO.nichrome, 2, 0.5e-6), 9);
  });
});
