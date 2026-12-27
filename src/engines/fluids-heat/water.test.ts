import { describe, expect, it } from 'vitest';
import { addHeat, dewPoint, evaporation, full, wetTemp, type Batch } from './water';

describe('water', () => {
  it('vapour pressure matches steam tables', () => {
    expect(full(20)).toBeCloseTo(2.34, 1);
    expect(full(30)).toBeCloseTo(4.25, 1);
  });
  it('a wet surface in shade settles near the wet-bulb temperature', () => {
    // Psychrometric chart: 35 °C at 40% has a wet bulb of 24.0 °C. The surroundings add a little warmth.
    expect(wetTemp(35, 0.4, 6)).toBeGreaterThan(23.5);
    expect(wetTemp(35, 0.4, 6)).toBeLessThan(25.5);
    expect(wetTemp(30, 1, 1)).toBeCloseTo(30, 2);
  });
  it('evaporation goes on at any temperature, faster with warmth, wind and dry air', () => {
    const base = evaporation(20, 20, 0.6, 0.5);
    expect(base).toBeGreaterThan(0);
    expect(evaporation(35, 35, 0.6, 0.5)).toBeGreaterThan(base);
    expect(evaporation(20, 20, 0.6, 4)).toBeGreaterThan(base);
    expect(evaporation(20, 20, 0.3, 0.5)).toBeGreaterThan(base);
  });
  it('dew forms only on surfaces below the dew point', () => {
    expect(dewPoint(30, 0.7)).toBeCloseTo(23.9, 0);
    expect(evaporation(dewPoint(30, 0.7), 30, 0.7, 0)).toBeCloseTo(0, 6);
    expect(evaporation(5, 30, 0.7, 0)).toBeLessThan(0);
  });
  it('heating and cooling keep count of every joule and gram', () => {
    const b: Batch = { T: -10, ice: 0.2, water: 0, vapour: 0 };
    for (let i = 0; i < 100; i++) addHeat(b, (0.2 * 2100 * 10) / 100);
    expect(b.T).toBeCloseTo(0, 6);
    expect(b.ice).toBeCloseTo(0.2, 6);
    addHeat(b, 0.1 * 334e3);
    expect(b).toMatchObject({ T: expect.closeTo(0, 6) });
    expect(b.ice).toBeCloseTo(0.1, 6);
    addHeat(b, 0.1 * 334e3 + 0.2 * 4190 * 100 + 0.05 * 2.26e6);
    expect(b.T).toBeCloseTo(100, 6);
    expect(b.vapour).toBeCloseTo(0.05, 6);
    addHeat(b, -(0.15 * 4190 * 100 + 0.15 * 334e3));
    expect(b.T).toBeCloseTo(0, 6);
    expect(b.ice).toBeCloseTo(0.15, 6);
  });
});
