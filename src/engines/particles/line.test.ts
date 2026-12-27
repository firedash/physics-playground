import { describe, expect, it } from 'vitest';
import { SoundLine } from './line';

const drive = (c: number, f: number, seconds: number, dt = 1e-5) => {
  const l = new SoundLine(90, 0.02, c);
  let t = 0;
  const peak = new Float64Array(90);
  const step = () => {
    l.step(dt, (k) => 0.001 * Math.sin(2 * Math.PI * f * (t + k * dt)));
    t += dt;
  };
  while (t < seconds) step();
  return { l, peak, step, now: () => t };
};

describe('sound line', () => {
  it.each([344, 1498, 5960])('a shake crosses 1.78 m at %s m/s', (c) => {
    const l = new SoundLine(90, 0.02, c);
    const dt = 0.05 / c / 10;
    let t = 0;
    while (Math.abs(l.u[89]) < 0.5 && t < 0.1) {
      t += dt;
      l.step(dt, () => 1); // the cone jumps forward and stays there
    }
    expect(Math.abs((89 * 0.02) / t / c - 1)).toBeLessThan(0.02);
  });

  it('wavelength is speed ÷ frequency and nothing comes back from the far end', () => {
    const { l, peak, step, now } = drive(344, 500, 0.02);
    const end = now() + 0.002;
    while (now() < end) {
      step();
      for (let i = 0; i < 90; i++) peak[i] = Math.max(peak[i], Math.abs(l.u[i]));
    }
    // A reflected wave would make still and lively spots along the line.
    const mid = Array.from(peak.slice(5, 85));
    expect(Math.max(...mid) / Math.min(...mid)).toBeLessThan(1.1);
    const zeros: number[] = [];
    for (let i = 1; i < 90; i++) if (l.u[i - 1] < 0 && l.u[i] >= 0) zeros.push((i - 1 + l.u[i - 1] / (l.u[i - 1] - l.u[i])) * 0.02);
    expect(Math.abs((zeros[1] - zeros[0]) / (344 / 500) - 1)).toBeLessThan(0.02);
  });

  it('no particle wanders off', () => {
    const { l } = drive(344, 500, 0.05);
    for (const u of l.u) expect(Math.abs(u)).toBeLessThan(0.0011);
  });
});
