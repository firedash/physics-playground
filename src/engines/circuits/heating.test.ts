import { describe, expect, it } from 'vitest';
import { gain, loss, METALS, ROOM, steady, warm } from './heating';

describe('wire heating', () => {
  it('settles where heat gained equals heat lost, and gets there from either side', () => {
    const m = METALS.nichrome;
    const T = steady(m, 0.0003, 2);
    expect(loss(m, 0.0003, T) / gain(m, 0.0003, 2)).toBeCloseTo(1, 4);
    for (let now of [ROOM, 1200]) {
      for (let k = 0; k < 240 * 60; k++) now = warm(m, 0.0003, 2, now, 1 / 240);
      expect(Math.abs(now - T)).toBeLessThan(1);
    }
  });

  it('at one current, thinner wire and higher resistivity are hotter; no current means room temperature', () => {
    const at = (name: string, d: number) => steady(METALS[name], d, 1.5);
    expect(at('nichrome', 0.0002)).toBeGreaterThan(at('nichrome', 0.0004));
    expect(at('nichrome', 0.0003)).toBeGreaterThan(at('iron', 0.0003));
    expect(at('iron', 0.0003)).toBeGreaterThan(at('copper', 0.0003));
    expect(steady(METALS.copper, 0.001, 0)).toBeCloseTo(ROOM, 3);
  });
});
