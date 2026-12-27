import { describe, expect, it } from 'vitest';
import { bob, DENSITY, floatDepth, under } from './float';

const settle = (liquid: string, solid: string, side = 10, round = false) => {
  const volume = side ** 3;
  const b = { y: 25, v: 0 };
  let r = { surface: 0, share: 0 };
  for (let i = 0; i < 240 * 20; i++) r = bob(b, { mass: volume * DENSITY[solid], volume, tall: side, round, liquid: DENSITY[liquid], area: 1000, fill: 22, g: 9.8 }, 1 / 240);
  return { b, ...r };
};

describe('floating', () => {
  it('a block floats with density ÷ liquid density of it under the surface', () => {
    for (const [l, s] of [['water', 'wood'], ['water', 'ice'], ['salt', 'ice'], ['oil', 'wood']]) {
      expect(settle(l, s).share).toBeCloseTo(DENSITY[s] / DENSITY[l], 2);
      expect(floatDepth(DENSITY[s] * 1000, 1000, 10, DENSITY[l])).toBeCloseTo((10 * DENSITY[s]) / DENSITY[l], 4);
    }
  });
  it('anything denser than the liquid goes to the bottom', () => {
    for (const [l, s] of [['water', 'steel'], ['water', 'brick'], ['oil', 'ice'], ['water', 'egg']]) {
      expect(settle(l, s).b.y).toBe(0);
      expect(floatDepth(DENSITY[s] * 1000, 1000, 10, DENSITY[l])).toBeNull();
    }
    expect(settle('salt', 'egg', 5, true).b.y).toBeGreaterThan(5);
  });
  it('the surface rises by the volume pushed aside', () => {
    expect(settle('water', 'steel').surface).toBeCloseTo(23, 6);
  });
  it('a ball is half under when its middle is at the surface', () => {
    expect(under(2, 4, true)).toBeCloseTo(0.5, 9);
    expect(under(1, 4, true)).toBeCloseTo(5 / 32, 9);
  });
});
