import { clamp } from '../../kit/format';

/**
 * Smooth curve through points, made of cubic pieces (monotone cubic, Fritsch–Carlson).
 * It never overshoots, so hills and dips sit exactly at the points the student drags.
 */
export class Track {
  private m: number[] = [];
  constructor(readonly xs: number[], readonly ys: number[]) {
    const n = xs.length;
    const d: number[] = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    for (let i = 0; i < n; i++) {
      if (i === 0 || i === n - 1) {
        const a = i === 0 ? d[0] : d[n - 2];
        const b = i === 0 ? d[1] : d[n - 3];
        const end = 1.5 * a - 0.5 * b;
        this.m.push(end * a <= 0 ? 0 : clamp(end, -3 * Math.abs(a), 3 * Math.abs(a)));
      } else {
        this.m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
      }
    }
  }
  get start() {
    return this.xs[0];
  }
  get end() {
    return this.xs[this.xs.length - 1];
  }
  private seg(x: number): [number, number, number] {
    let i = 0;
    while (i < this.xs.length - 2 && x > this.xs[i + 1]) i++;
    const h = this.xs[i + 1] - this.xs[i];
    return [i, h, (x - this.xs[i]) / h];
  }
  y(x: number): number {
    const [i, h, t] = this.seg(x);
    const u = 1 - t;
    return this.ys[i] * (1 + 2 * t) * u * u + this.m[i] * h * t * u * u + this.ys[i + 1] * t * t * (3 - 2 * t) - this.m[i + 1] * h * t * t * u;
  }
  slope(x: number): number {
    const [i, h, t] = this.seg(x);
    return ((this.ys[i + 1] - this.ys[i]) * 6 * t * (1 - t)) / h + this.m[i] * (1 - t) * (1 - 3 * t) + this.m[i + 1] * t * (3 * t - 2);
  }
  /** Signed curvature: positive in a dip. */
  curvature(x: number): number {
    const [i, h, t] = this.seg(x);
    const y2 = ((this.ys[i + 1] - this.ys[i]) * 6 * (1 - 2 * t)) / (h * h) + (this.m[i] * (6 * t - 4) + this.m[i + 1] * (6 * t - 2)) / h;
    const s = this.slope(x);
    return y2 / (1 + s * s) ** 1.5;
  }
}

/** A bead on a wire: position x on the track, speed v along it (positive to the right). */
export interface Bead {
  x: number;
  v: number;
  /** Heat made by friction per kilogram, J/kg. */
  heat: number;
  /** Mechanical plus heat energy per kilogram at release, J/kg. */
  e0: number;
  rest: boolean;
}

/** One semi-implicit Euler step. Springs at both ends send the bead back without loss. */
export function stepBead(b: Bead, tr: Track, g: number, mu: number, dt: number): void {
  if (b.rest) return;
  const slope = tr.slope(b.x);
  const cos = 1 / Math.sqrt(1 + slope * slope);
  const sin = slope * cos;
  const pull = -g * sin;
  if (mu === 0) {
    b.v += pull * dt;
  } else {
    const n = Math.abs(g * cos + b.v * b.v * tr.curvature(b.x));
    const slow = mu * n * dt;
    const free = b.v + pull * dt;
    if (Math.abs(free) <= slow) {
      // Friction can hold the bead still but never push it backwards.
      if (Math.abs(b.v) <= slow && Math.abs(pull) <= mu * g * cos) b.rest = true;
      b.heat += 0.5 * b.v * b.v;
      b.v = 0;
      return;
    }
    const v = free - Math.sign(free) * slow;
    b.heat += mu * n * Math.abs((b.v + v) / 2) * dt;
    b.v = v;
  }
  b.x += b.v * cos * dt;
  if (b.x < tr.start || b.x > tr.end) {
    b.x = clamp(b.x, tr.start, tr.end);
    b.v = -b.v;
  }
  if (mu === 0) {
    // Speed comes from the energy left over, so the total cannot drift.
    const ek = b.e0 - b.heat - g * tr.y(b.x);
    if (ek >= 0) b.v = (b.v < 0 ? -1 : 1) * Math.sqrt(2 * ek);
    else {
      const s = tr.slope(b.x);
      if (Math.abs(s) > 1e-6) b.x = clamp(b.x + ek / (g * s), tr.start, tr.end);
      b.v = 0;
    }
  }
}
