import { describe, expect, it } from 'vitest';
import { barAsCoil, barPoles, coilField, cross, ellipticKE, ironPull, loopField, MU0, poleField, settledAt, stepNeedle, traceLine, wireField, wireForce, type V3 } from './field';

const near = (a: number, b: number, rel = 1e-3) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12);

describe('currents', () => {
  it('right-hand thumb rule: current up, field anticlockwise seen from above', () => {
    // x right, y up, z towards the reader. "Seen from above" the near side moves right.
    const up: V3 = [0, 1, 0];
    expect(wireField(5, up, [0, 0, 0.02])[0]).toBeGreaterThan(0); // near side: to the right
    expect(wireField(5, up, [0.02, 0, 0])[2]).toBeLessThan(0); // right side: away from the reader
    expect(wireField(-5, up, [0, 0, 0.02])[0]).toBeLessThan(0);
    near(Math.hypot(...wireField(5, up, [0.02, 7, 0])), (MU0 * 5) / (2 * Math.PI * 0.02));
  });
  it('current from south to north over a compass: field under the wire points west', () => {
    // Map seen from above: x east, y north, z up to the reader. Wire above the compass.
    const b = wireField(1, [0, 1, 0], [0, 0, -0.01]);
    expect(b[0]).toBeLessThan(0);
    expect(Math.abs(b[1]) + Math.abs(b[2])).toBeLessThan(1e-15);
  });
  it('elliptic integrals', () => {
    expect(ellipticKE(0)[0]).toBeCloseTo(Math.PI / 2, 10);
    expect(ellipticKE(0.5)[0]).toBeCloseTo(1.8540746773, 9);
    expect(ellipticKE(0.5)[1]).toBeCloseTo(1.3506438810, 9);
  });
  it('loop: centre μ₀I/2R, axis formula, dipole far away, matches Biot–Savart off axis', () => {
    near(loopField(3, 0.05, 0, 0)[0], (MU0 * 3) / 0.1);
    near(loopField(3, 0.05, 0.04, 0)[0], (MU0 * 3 * 0.0025) / (2 * (0.0025 + 0.0016) ** 1.5));
    const m = 3 * Math.PI * 0.0025;
    near(loopField(3, 0.05, 0, 2)[0], (-MU0 * m) / (4 * Math.PI * 8), 0.01);
    // Direct sum round the loop; positive current goes x̂ × r̂.
    const [x, y] = [0.03, 0.035];
    const sum: V3 = [0, 0, 0];
    const n = 4000;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const p: V3 = [0, 0.05 * Math.cos(a), 0.05 * Math.sin(a)];
      const dl = cross([1, 0, 0], p).map((q) => (q * 2 * Math.PI) / n) as V3;
      const r: V3 = [x - p[0], y - p[1], -p[2]];
      cross(dl, r).forEach((q, k) => (sum[k] += (MU0 * 3 * q) / (4 * Math.PI * Math.hypot(...r) ** 3)));
    }
    const b = loopField(3, 0.05, x, y);
    near(b[0], sum[0]);
    near(b[1], sum[1]);
    expect(loopField(3, 0.05, x, -y)[1]).toBeCloseTo(-b[1], 12);
  });
  it('solenoid: centre μ₀nI cosine formula, uniform inside, north pole at +x', () => {
    const c = { I: 2, R: 0.02, L: 0.2, turns: 100 };
    const b = coilField(c, 0, 0)[0];
    near(b, (MU0 * 100 * 2) / Math.hypot(0.2, 0.04));
    near(coilField(c, 0.02, 0.008)[0], b, 0.02);
    // Field leaves the +x end and enters the −x end, as at N and S.
    expect(coilField(c, 0.12, 0.01).every((q) => q > 0)).toBe(true);
    expect(coilField(c, -0.12, 0.01)[0]).toBeGreaterThan(0);
    expect(coilField(c, -0.12, 0.01)[1]).toBeLessThan(0);
    // End field is half the middle field.
    near(coilField({ ...c, L: 1, turns: 500 }, 0.5, 0)[0] / coilField({ ...c, L: 1, turns: 500 }, 0, 0)[0], 0.5, 0.01);
  });
});

describe('bar magnet', () => {
  it('poles: field leaves N and enters S; like poles repel', () => {
    const m = barPoles(0, 0, 10);
    expect(poleField(m, 7, 0)[0]).toBeGreaterThan(0);
    expect(poleField(m, -7, 0)[0]).toBeGreaterThan(0);
    expect(poleField(m, 0, 6)[0]).toBeLessThan(0);
  });
  it('soft iron is pulled to either pole, hardest at the ends', () => {
    const m = barPoles(0, 0, 10);
    expect(ironPull(m, 8, 0)[0]).toBeLessThan(0);
    expect(ironPull(m, -8, 0)[0]).toBeGreaterThan(0);
    const flipped = barPoles(0, 0, 10, Math.PI);
    expect(ironPull(flipped, 8, 0)[0]).toBeCloseTo(ironPull(m, 8, 0)[0], 12);
    expect(Math.hypot(...ironPull(m, 5, 3))).toBeGreaterThan(5 * Math.hypot(...ironPull(m, 0, 3)));
  });
  it('N to S outside, S to N inside, and lines close', () => {
    const f = (x: number, y: number) => coilField(barAsCoil(8, 1.2), x, y);
    expect(f(0, 0)[0]).toBeGreaterThan(0); // inside, towards N at +x
    expect(f(0, 3)[0]).toBeLessThan(0); // beside it, from N back to S
    expect(f(5, 0)[0]).toBeGreaterThan(0); // out of N
    expect(f(-5, 0)[0]).toBeGreaterThan(0); // into S
    const line = traceLine(f, 0, 0.8, { step: 0.05, max: 4000 });
    expect(line.closed).toBe(true);
    const xs = line.pts.map((p) => p[0]);
    expect(Math.max(...xs)).toBeGreaterThan(4);
    expect(Math.min(...xs)).toBeLessThan(-4);
  });
});

it("Fleming's left-hand rule: forefinger field, middle finger current, thumb push", () => {
  // Left hand held out: forefinger points away (−z), middle finger to the right (+x), thumb up (+y).
  expect(wireForce([1, 0, 0], [0, 0, -1])).toEqual([0, 1, 0].map((q) => expect.closeTo(q, 12)));
});

it('a compass needle settles along the field from any start', () => {
  // −π/2 is exactly backwards, where sin gives no twist at all.
  for (const a of [-Math.PI / 2, -3, -1, 0.5, 2.9, (3 * Math.PI) / 2 + 1e-9]) {
    const n = { a, w: 0 };
    for (let i = 0; i < 240 * 6; i++) stepNeedle(n, 0, 1, 20, 2, 1 / 240);
    expect(settledAt(n, Math.PI / 2, 0.02)).toBe(true);
  }
});
