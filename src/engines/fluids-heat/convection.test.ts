import { describe, expect, it } from 'vitest';
import { Flow, GENTLE } from './convection';

const run = (floor: (x: number) => number | null, seconds = 15, nx = 40, ny = 26, more = {}) => {
  const f = new Flow({ nx, ny, floor, ...more });
  for (let t = 0; t < seconds; t += 1 / 60) f.step(1 / 60);
  return f;
};

describe('convection', () => {
  it('stays still when nothing is heated', () => {
    const f = run(() => null);
    expect(Math.hypot(...f.velocity(20, 13))).toBe(0);
  });

  it('rises above the flame, crosses at the top, sinks on the far side and returns along the bottom', () => {
    for (const seconds of [6, 12, 25]) {
      const f = run((x) => (x < 0.15 ? 1 : null), seconds, 36, 28, GENTLE);
      expect(f.velocity(2, 14)[1]).toBeGreaterThan(5);
      expect(f.velocity(18, 25)[0]).toBeGreaterThan(1);
      expect(f.velocity(33, 14)[1]).toBeLessThan(-0.4);
      expect(f.velocity(18, 2)[0]).toBeLessThan(-1);
    }
  });

  it('air near the ground blows from the cool side to the warm side, whichever that is', () => {
    const day = run((x) => (x < 0.5 ? 1 : 0), 15, 60, 24);
    const night = run((x) => (x < 0.5 ? 0 : 0.5), 15, 60, 24);
    expect(day.velocity(30, 2)[0]).toBeLessThan(-1);
    expect(night.velocity(30, 2)[0]).toBeGreaterThan(0.5);
  });

  it('temperatures stay between the hottest and coldest ones put in', () => {
    const f = run((x) => (x < 0.3 ? 1 : null), 60);
    for (const T of f.T) {
      expect(T).toBeGreaterThanOrEqual(-1e-9);
      expect(T).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('what flows in flows out: the flow has no springs or drains', () => {
    const f = run((x) => (x < 0.3 ? 1 : null));
    for (const [x, y] of [[10, 10], [20, 14], [30, 8]]) {
      const div = f.velocity(x + 1, y)[0] - f.velocity(x - 1, y)[0] + f.velocity(x, y + 1)[1] - f.velocity(x, y - 1)[1];
      expect(Math.abs(div)).toBeLessThan(1e-6);
    }
  });
});
