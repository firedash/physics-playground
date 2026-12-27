import { describe, expect, it } from 'vitest';
import { headless } from '../../../tests/unit/headless';
import scene from './scene.config';
import { phase, type P } from './model';

const open = (over: Partial<P>) => {
  const r = headless(scene);
  for (const [k, v] of Object.entries(over)) r.set(k, v);
  return r;
};
const minutes = (over: Partial<P>) => {
  const r = open(over);
  for (let i = 0; i < 400 && !r.s.dry; i++) r.run(1);
  return r.s.mins;
};

describe('where did the water go', () => {
  it('sun, wind, dry air and spreading out each make the shirt dry sooner', () => {
    const base = minutes({});
    for (const over of [{ sun: 80 }, { wind: 4 }, { hum: 30 }]) expect(minutes(over)).toBeLessThan(0.7 * base);
    expect(minutes({ hum: 40, lay: 'folded' })).toBeGreaterThan(2.5 * minutes({ hum: 40 }));
    expect(base).toBeLessThan(400); // it does dry, in the shade, in damp air
  });

  it('the wet shirt in the shade is cooler than the air, and warms up to it when dry', () => {
    const r = open({ hum: 40, wind: 3 }).run(3);
    expect(r.s.cloth).toBeLessThan(25);
    expect(r.run(30).s.dry).toBe(true);
    expect(r.s.cloth).toBeCloseTo(30, 0);
  });

  it('ice melts at 0 °C, water boils at 100 °C, and cooling freezes it again', () => {
    const r = open({ view: 'heat', plate: 100 });
    const flat = { melting: 0, boiling: 0 };
    for (let i = 0; i < 60 * 60 && phase(r.s, r.p) !== 'gone'; i++) {
      r.advance(1 / 60);
      const q = phase(r.s, r.p);
      if (q === 'melting') { flat.melting++; expect(r.s.batch.T).toBeCloseTo(0, 6); }
      if (q === 'boiling') { flat.boiling++; expect(r.s.batch.T).toBeCloseTo(100, 1); }
      expect(r.s.batch.ice + r.s.batch.water + r.s.batch.vapour).toBeCloseTo(0.3, 9);
    }
    // Boiling away takes 2260 ÷ 334 times as long as melting.
    expect(flat.boiling / flat.melting).toBeCloseTo(6.77, 0);
    const back = open({ view: 'heat', plate: 100 }).run(10);
    back.set('plate', -100);
    expect(phase(back.run(20).s, back.p)).toBe('frozen');
  });

  it('dew forms on a cold tumbler in damp air, not on a warm one or in dry air', () => {
    const dew = (over: Partial<P>) => open({ view: 'tumbler', ...over }).run(20).s.dew;
    expect(dew({})).toBeGreaterThan(1);
    expect(dew({ drink: 30 })).toBe(0);
    expect(dew({ drink: 8, hum: 20 })).toBe(0);
  });

  it('every challenge can be won', () => {
    const shirt = open({ hum: 80, sun: 100, wind: 6 });
    expect(shirt.run(12).done.has('monsoon')).toBe(true);
    // The same sun and wind in drier air, or damp air with no wind, does not count.
    expect(open({ sun: 100, wind: 6, hum: 75 }).run(12).done.size).toBe(0);
    expect(open({ sun: 100, hum: 80 }).run(12).done.size).toBe(0);

    const cup = open({ view: 'tumbler', drink: 2, hum: 90 });
    expect(cup.run(20).done.has('drops')).toBe(true);

    const pot = open({ view: 'pots' }).run(30);
    expect(pot.done.size).toBe(0);
    pot.set('hum', 30);
    pot.set('wind', 3);
    expect(pot.run(15).done.has('matka')).toBe(true);
  });
});
