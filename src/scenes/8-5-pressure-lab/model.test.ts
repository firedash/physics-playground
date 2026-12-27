import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { dent, EYE, hold, HOLES, landing, lift, lowBy, press, weather, type P } from './model';

const open = (over: Partial<P>) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v);
  return r;
};

describe('pressure lab', () => {
  it('pressure is force ÷ area, and the dent follows it', () => {
    expect(press('wide', 40)).toBeCloseTo(2000, 9);
    expect(press('end', 40)).toBeCloseTo(8000, 9);
    const r = open({ face: 'end', force: 60 }).run(3);
    expect(r.s.depth).toBeCloseTo(dent('end', 60), 3);
  });

  it('the deeper hole always throws its jet farther from this table', () => {
    for (const level of [26, 28, 30]) {
      const x = HOLES.map((h) => landing(level, h));
      expect(x[2]).toBeGreaterThan(x[1]);
      expect(x[1]).toBeGreaterThan(x[0]);
    }
  });

  it('the bottle drains down to its lowest hole and stops', () => {
    const r = open({ view: 'bottle', tap: false }).run(60);
    expect(r.s.level).toBeGreaterThanOrEqual(HOLES[2] - 0.05);
    expect(r.s.level).toBeLessThan(HOLES[2] + 0.5);
  });

  it('wind blows towards the warm field, harder when it is warmer, and not at all when it is not', () => {
    const wind = (warm: number) => {
      const r = open({ warm, view: 'wind' }).run(12);
      return [-r.s.flow.velocity(27, 1.5)[0], lowBy(r.s)];
    };
    const [none, noDrop] = wind(0);
    const [some, drop] = wind(6);
    const [more, bigDrop] = wind(18);
    expect(none + noDrop).toBeCloseTo(0, 9);
    expect(some).toBeGreaterThan(0.5);
    expect(more).toBeGreaterThan(some);
    expect(bigDrop).toBeGreaterThan(drop);
  });

  it('the cyclone has a calm eye and violent winds round it', () => {
    const p = { ...scene.defaults, drop: 60 } as P;
    expect(weather(10, p).wind).toBeLessThan(5);
    expect(weather(EYE, p).wind).toBeGreaterThan(180);
    expect(weather(300, p).wind).toBeLessThan(0.5 * weather(EYE, p).wind);
  });

  it('the roof goes when lift beats what holds it down', () => {
    const p = { ...scene.defaults, view: 'roof' } as P;
    expect(lift({ ...p, wind: 65 })).toBeLessThan(hold(p));
    expect(lift({ ...p, wind: 75 })).toBeGreaterThan(hold(p));
    expect(open({ view: 'roof', wind: 65 }).run(5).s.roof.off).toBe(false);
    expect(open({ view: 'roof', wind: 75 }).run(5).s.roof.off).toBe(true);
  });

  it('every challenge can be won', () => {
    const d = open({ force: 60 }).run(2);
    d.set('force', 30);
    expect(d.run(2).done.size).toBe(0);
    d.set('face', 'side');
    expect(d.run(2).done.has('same-dent')).toBe(true);

    const jet = open({ view: 'bottle' }).run(2);
    jet.drag('cup', 66 + 65 * 3.05, 296);
    expect(jet.run(2).done.has('jet-cup')).toBe(true);

    for (const fix of [{ bags: 7 }, { hooks: true }]) {
      const roof = open({ view: 'roof', wind: 100 }).run(3);
      expect(roof.done.size).toBe(0);
      for (const [k, v] of Object.entries(fix)) roof.set(k, v);
      expect(roof.run(4).done.has('hold-roof')).toBe(true);
    }
  });
});
