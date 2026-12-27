import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { BEFORE, glow, home, type P } from './model';

const start = (over: Partial<P> = {}) => {
  const r = headless(scene);
  Object.assign(r.p, over);
  r.restart();
  return r;
};

describe('series, parallel and the bill', () => {
  it('series: same current, voltages add, equal bulbs are equally bright', () => {
    const { s } = start({ w1: '40', w2: '60', w3: '100' });
    expect(s.parts[0].I).toBeCloseTo(s.parts[2].I, 6);
    expect(s.parts.reduce((a, q) => a + q.V, 0)).toBeCloseTo(220, 3);
    const same = start().s.parts.map(glow);
    expect(same[0]).toBeCloseTo(same[1], 6);
    expect(same[1]).toBeCloseTo(same[2], 6);
  });

  it('parallel: full voltage and rated power in each branch, currents add', () => {
    const { s } = start({ join: 'parallel', w1: '40', w2: '60', w3: '100' });
    s.parts.forEach((q, k) => {
      expect(q.V).toBeCloseTo(220, 3);
      expect(q.P).toBeCloseTo([40, 60, 100][k], 2);
    });
    expect(s.total).toBeCloseTo(200 / 220, 4);
  });

  it('fusing one bulb: all dark in series, nothing changes for the rest in parallel', () => {
    const series = start().tap('part2').s;
    expect(series.parts.every((q) => q.I === 0)).toBe(true);
    const before = start({ join: 'parallel' }).s.parts[0].P;
    const after = start({ join: 'parallel' }).tap('part2').s;
    expect(after.parts[0].P).toBeCloseTo(before, 3);
    expect(after.parts[1].P).toBe(0);
  });

  it('mixed: R = R₁ + R₂R₃/(R₂ + R₃)', () => {
    expect(start({ view: 'resistors', join: 'mixed', r1: 4, r2: 3, r3: 6 }).s.req).toBeCloseTo(6, 3);
  });

  it('60 W and 100 W: the 60 W bulb wins in series, the 100 W bulb in parallel', () => {
    const [a, b] = start({ n: '2', w2: '100' }).s.parts;
    expect(a.P).toBeCloseTo(23.4, 1);
    expect(b.P).toBeCloseTo(14.1, 1);
    const [c, d] = start({ n: '2', w2: '100', join: 'parallel' }).s.parts;
    expect(d.P).toBeGreaterThan(c.P);
  });

  it('heat is I²Rt and starts again after a change', () => {
    const r = start({ view: 'resistors', n: '2', r1: 2, r2: 4 }).run(10);
    expect(r.s.parts[1].H).toBeCloseTo(1 ** 2 * 4 * 10, 1);
    r.set('r1', 5);
    expect(r.s.t).toBe(0);
  });

  it('the bill is power × hours × 30 × ₹7', () => {
    const h = home(start().p);
    expect(h.units).toBeCloseTo((1.5 * 6 + 2 * 1 + 0.225 * 12 + 0.3 * 6 + 0.05 * 24) * 30, 2);
    expect(h.bill).toBeCloseTo(h.units * 7, 6);
  });

  it('every challenge can be won', () => {
    const stay = start();
    stay.tap('part2');
    expect(stay.done.size).toBe(0);
    stay.set('join', 'parallel');
    expect(stay.run(0.1).done.size).toBe(0);
    stay.tap('part2');
    expect([...stay.done]).toEqual(['two-stay']);

    const two = start();
    two.set('view', 'resistors');
    two.set('n', '2');
    two.set('r1', 3);
    expect(two.run(0.1).done.size).toBe(0);
    two.set('join', 'parallel');
    expect([...two.run(0.1).done]).toEqual(['two-ohm']);

    const pair = start();
    pair.set('n', '2');
    pair.set('w2', '100');
    expect([...pair.run(0.1).done]).toEqual(['sixty-hundred']);

    const bill = start();
    bill.set('view', 'bill');
    bill.set('acH', 4);
    expect(bill.run(0.1).done.size).toBe(0);
    bill.set('lamp', 'led');
    expect([...bill.run(0.1).done]).toEqual(['cut-bill']);
    expect(home(bill.p).bill).toBeLessThan(0.8 * BEFORE);
  });
});
