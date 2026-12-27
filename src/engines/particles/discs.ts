import { rng } from '../../kit/format';

/**
 * Up to 200 round particles in a box, in reduced units: diameter 1, mass 1,
 * energy of one bond 1. Each pair pushes apart when it overlaps (1/r¹²) and pulls
 * together a little further out (1/r⁶ × `attract`), the Lennard-Jones force.
 * A gentle thermostat steers the mean kinetic energy to `temp`. Velocity Verlet.
 *
 * Step 0.0105 is stable up to temp 2.5: energy without the thermostat holds to 1%.
 * A neighbour list keeps the cost near 10 pairs per particle.
 */
export const MAX = 200;
export const STEP = 0.0105;
const SKIN = 0.4;

export interface BoxOptions {
  w: number;
  h: number;
  temp: number;
  /** Strength of the pull between particles: 1 for a liquid or solid, near 0 for a gas. */
  attract?: number;
  gravity?: number;
  seed?: number;
}

export class Discs {
  readonly n: number;
  x: Float64Array;
  y: Float64Array;
  vx: Float64Array;
  vy: Float64Array;
  private fx: Float64Array;
  private fy: Float64Array;
  private lx: Float64Array;
  private ly: Float64Array;
  private pairs = new Int16Array(MAX * 40);
  private count = 0;
  w: number;
  h: number;
  temp: number;
  attract: number;
  gravity: number;
  /** Thermostat time; Infinity switches it off. */
  tau = 0.8;
  /** Push of the particles on the right-hand wall, per unit length, this step. */
  wall = 0;
  /** Outside push on a sliding right-hand wall, per unit length; null locks the wall. */
  push: number | null = null;
  /** Friction of the sliding wall. */
  drag = 1.6;
  private slide = 0;
  /** Potential energy, for the energy test. */
  potential = 0;

  constructor(start: readonly (readonly [number, number])[], o: BoxOptions) {
    if (start.length > MAX) throw new Error(`at most ${MAX} particles`);
    const n = (this.n = start.length);
    const make = () => new Float64Array(n);
    [this.x, this.y, this.vx, this.vy, this.fx, this.fy, this.lx, this.ly] = Array.from({ length: 8 }, make);
    this.w = o.w;
    this.h = o.h;
    this.temp = o.temp;
    this.attract = o.attract ?? 1;
    this.gravity = o.gravity ?? 0;
    const r = rng(o.seed ?? 1);
    let mx = 0;
    let my = 0;
    for (let i = 0; i < n; i++) {
      [this.x[i], this.y[i]] = start[i];
      const a = r() * 2 * Math.PI;
      const v = Math.sqrt(-2 * o.temp * Math.log(1 - r()));
      mx += this.vx[i] = v * Math.cos(a);
      my += this.vy[i] = v * Math.sin(a);
    }
    for (let i = 0; i < n; i++) {
      this.vx[i] -= mx / n;
      this.vy[i] -= my / n;
    }
    this.list();
    this.forces();
  }

  private get cut(): number {
    return this.attract > 0.2 ? 2.5 : 1.6;
  }

  private list(): void {
    const { x, y, n } = this;
    const r2 = (this.cut + SKIN) ** 2;
    this.count = 0;
    for (let i = 0; i < n; i++) {
      this.lx[i] = x[i];
      this.ly[i] = y[i];
      for (let j = i + 1; j < n; j++) {
        const dx = x[i] - x[j];
        const dy = y[i] - y[j];
        if (dx * dx + dy * dy < r2 && this.count < this.pairs.length - 2) {
          this.pairs[this.count++] = i;
          this.pairs[this.count++] = j;
        }
      }
    }
  }

  private forces(): void {
    const { x, y, fx, fy, n, w, h, attract, pairs } = this;
    const cut2 = this.cut ** 2;
    const shift = 4 * (1 / cut2 ** 6 - attract / cut2 ** 3);
    let u = 0;
    let wall = 0;
    // A particle's edge touches a wall when its centre is half a diameter away.
    const push = (gap: number) => {
      const d = Math.max(gap + 0.5, 0.75);
      if (d > 1.5) return 0;
      const q = 1 / d ** 12;
      u += 4 * q;
      return (48 * q) / d;
    };
    for (let i = 0; i < n; i++) {
      const right = push(w - x[i]);
      wall += right;
      fx[i] = push(x[i]) - right;
      fy[i] = push(y[i]) - push(h - y[i]) - this.gravity;
      u += this.gravity * y[i];
    }
    for (let k = 0; k < this.count; k += 2) {
      const i = pairs[k];
      const j = pairs[k + 1];
      const dx = x[i] - x[j];
      const dy = y[i] - y[j];
      const r2 = Math.max(dx * dx + dy * dy, 0.55);
      if (r2 >= cut2) continue;
      const s6 = 1 / (r2 * r2 * r2);
      const f = (24 * s6 * (2 * s6 - attract)) / r2;
      u += 4 * s6 * (s6 - attract) - shift;
      fx[i] += f * dx;
      fy[i] += f * dy;
      fx[j] -= f * dx;
      fy[j] -= f * dy;
    }
    this.wall = wall / h;
    this.potential = u;
  }

  /** y points up. */
  step(dt = STEP): void {
    const { x, y, vx, vy, fx, fy, n } = this;
    const half = dt / 2;
    let far = 0;
    for (let i = 0; i < n; i++) {
      vx[i] += fx[i] * half;
      vy[i] += fy[i] * half;
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      far = Math.max(far, (x[i] - this.lx[i]) ** 2 + (y[i] - this.ly[i]) ** 2);
    }
    if (far > (SKIN / 2) ** 2) this.list();
    this.forces();
    for (let i = 0; i < n; i++) {
      vx[i] += fx[i] * half;
      vy[i] += fy[i] * half;
    }
    if (this.push !== null) {
      this.slide += ((this.wall - this.push) * this.h - this.drag * this.slide) * (dt / 6);
      this.w = Math.max(3, this.w + this.slide * dt);
    }
    if (this.tau === Infinity) return;
    // Heat is random motion, so any drift of the sample as a whole is damped, not fed.
    let mx = 0;
    let my = 0;
    for (let i = 0; i < n; i++) {
      mx += vx[i] / n;
      my += vy[i] / n;
    }
    const now = this.warmth() - (mx * mx + my * my) / 2;
    const k = now > 1e-9 ? Math.sqrt(Math.max(0, 1 + (dt / this.tau) * (this.temp / now - 1))) : 1;
    const still = 1 - dt / 2;
    for (let i = 0; i < n; i++) {
      vx[i] = mx * still + (vx[i] - mx) * k;
      vy[i] = my * still + (vy[i] - my) * k;
    }
  }

  /** Mean kinetic energy per particle, which is the temperature in two dimensions. */
  warmth(): number {
    let e = 0;
    for (let i = 0; i < this.n; i++) e += this.vx[i] ** 2 + this.vy[i] ** 2;
    return e / 2 / this.n;
  }

  speed(): number {
    let v = 0;
    for (let i = 0; i < this.n; i++) v += Math.hypot(this.vx[i], this.vy[i]);
    return v / this.n;
  }

  /** Average number of close neighbours: about 5 in a block of solid, near 0 in a gas. */
  neighbours(): number {
    let c = 0;
    for (let k = 0; k < this.count; k += 2) {
      const i = this.pairs[k];
      const j = this.pairs[k + 1];
      if ((this.x[i] - this.x[j]) ** 2 + (this.y[i] - this.y[j]) ** 2 < 2.1) c += 2;
    }
    return c / this.n;
  }
}

/** Close-packed rows of particles, bottom row first; `gap` is the distance between neighbours. */
export function packed(n: number, perRow: number, x0: number, y0: number, gap = 1.12): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / perRow);
    return [x0 + (i % perRow) * gap + (row % 2 ? gap / 2 : 0), y0 + row * gap * 0.866];
  });
}

/** Evenly scattered start with no overlaps, filling a box. */
export function scattered(n: number, w: number, h: number, seed = 3): [number, number][] {
  const r = rng(seed);
  const cols = Math.ceil(Math.sqrt((n * w) / h));
  const rows = Math.ceil(n / cols);
  const wob = 0.12;
  return Array.from({ length: n }, (_, i) => [
    ((i % cols) + 0.5 + (r() - 0.5) * wob) * (w / cols),
    (Math.floor(i / cols) + 0.5 + (r() - 0.5) * wob) * (h / rows),
  ]);
}
