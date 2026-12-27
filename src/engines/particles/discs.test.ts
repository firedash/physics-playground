import { describe, expect, it } from 'vitest';
import { Discs, MAX, packed, scattered, STEP } from './discs';

const run = (d: Discs, tau: number) => {
  for (let i = 0; i < tau / STEP; i++) d.step();
  return d;
};
const box = { w: 30, h: 20, gravity: 0.05 };

describe('discs', () => {
  it.each([0.2, 1, 2.5])('keeps its energy when the thermostat is off (temp %s)', (temp) => {
    const d = run(new Discs(scattered(100, 30, 20), { w: 30, h: 20, temp }), 20);
    d.tau = Infinity;
    d.step();
    const total = () => d.warmth() * d.n + d.potential;
    const e0 = total();
    run(d, 100);
    expect(Math.abs(total() - e0) / (d.n * temp + 0.1 * d.n)).toBeLessThan(0.02);
  });

  it('the thermostat holds the temperature it is given', () => {
    for (const temp of [0.2, 0.4, 1]) {
      const d = run(new Discs(packed(90, 10, 10, 0.6), { ...box, temp }), 30);
      let sum = 0;
      for (let i = 0; i < 2000; i++) {
        d.step();
        sum += d.warmth() / 2000;
      }
      expect(Math.abs(sum / temp - 1)).toBeLessThan(0.06);
    }
  });

  it('a thin gas obeys the gas law, allowing for the size of the particles', () => {
    const d = run(new Discs(scattered(30, 40, 30), { w: 40, h: 30, temp: 1, attract: 0 }), 20);
    let p = 0;
    const n = 60000;
    for (let i = 0; i < n; i++) {
      d.step();
      p += d.wall / n;
    }
    // Centres cannot come within about 0.45 of a wall, and each pair keeps a disc of area π to itself.
    const rho = 30 / (39.1 * 29.1);
    expect(Math.abs(p / (rho * (1 + (Math.PI / 2) * rho)) - 1)).toBeLessThan(0.05);
  });

  it('is a solid when cold, a liquid when warm and a gas when hot', () => {
    const at = (temp: number) => {
      const d = new Discs(packed(90, 10, 10, 0.6), { ...box, temp: 0.2 });
      d.temp = temp;
      return run(d, 80).neighbours();
    };
    expect(at(0.2)).toBeGreaterThan(4.8);
    expect(at(0.42)).toBeGreaterThan(2.8);
    expect(at(0.42)).toBeLessThan(4.6);
    expect(at(0.9)).toBeLessThan(2.2);
  });

  it('nothing escapes and nothing blows up at the largest number and highest temperature', () => {
    const d = run(new Discs(scattered(MAX, 26, 20), { w: 26, h: 20, temp: 2.5 }), 60);
    for (let i = 0; i < d.n; i++) {
      expect(d.x[i]).toBeGreaterThan(0);
      expect(d.x[i]).toBeLessThan(26);
      expect(d.y[i]).toBeGreaterThan(0);
      expect(d.y[i]).toBeLessThan(20);
    }
    expect(() => new Discs(scattered(MAX + 1, 30, 30), { w: 30, h: 30, temp: 1 })).toThrow();
  });
});
