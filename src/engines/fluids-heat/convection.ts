import { clamp } from '../../kit/format';

/**
 * Warm fluid rising and cool fluid sinking in a closed box, seen from the side.
 * The real equations of slow flow (Boussinesq), solved on a small grid:
 *
 *   ∂ω/∂t + u·∇ω = ν∇²ω − drag·ω + b ∂T/∂x   spin is made where warm and cool sit side by side
 *   ∇²ψ = −ω,  u = ∂ψ/∂y,  v = −∂ψ/∂x   the flow that goes with that spin
 *   ∂T/∂t + u·∇T = κ∇²T − cooling·T      the flow carries the heat along
 *
 * Lengths in grid cells, T relative to the surroundings, y up. Walls let fluid slip along them.
 * Advection looks back along the flow, so it is stable at any step; DT keeps the spreading terms stable too.
 */
export const DT = 1 / 60;

/** Settings for a slow, syrupy flow that settles into one steady loop, as in a beaker. */
export const GENTLE = { b: 40, nu: 6, kappa: 1.5, cooling: 0.15, drag: 0 };

export interface FlowOptions {
  nx: number;
  ny: number;
  /** Strength of buoyancy. */
  b?: number;
  nu?: number;
  kappa?: number;
  cooling?: number;
  /** Share of the spin lost to rubbing each second. */
  drag?: number;
  /** Temperature the bottom is held at, for a position from 0 to 1 along it; null where it is left alone. */
  floor: (x: number) => number | null;
}

export class Flow {
  readonly nx: number;
  readonly ny: number;
  T: Float64Array;
  private w: Float64Array;
  private psi: Float64Array;
  private u: Float64Array;
  private v: Float64Array;
  private tmp: Float64Array;
  private carry = 0;
  o: Required<FlowOptions>;

  constructor(o: FlowOptions) {
    this.o = { b: 60, nu: 1.6, kappa: 0.5, cooling: 0.06, drag: 0.1, ...o };
    this.nx = o.nx;
    this.ny = o.ny;
    const make = () => new Float64Array(o.nx * o.ny);
    [this.T, this.w, this.psi, this.u, this.v, this.tmp] = Array.from({ length: 6 }, make);
  }

  private sample(f: Float64Array, x: number, y: number): number {
    const { nx, ny } = this;
    const cx = clamp(x, 0, nx - 1.001);
    const cy = clamp(y, 0, ny - 1.001);
    const i = Math.floor(cx);
    const j = Math.floor(cy);
    const a = cx - i;
    const b = cy - j;
    const k = j * nx + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + nx] * (1 - a) + f[k + nx + 1] * a) * b;
  }

  /** Flow in cells per second at a point in cells. */
  velocity(x: number, y: number): [number, number] {
    return [this.sample(this.u, x, y), this.sample(this.v, x, y)];
  }
  temp(x: number, y: number): number {
    return this.sample(this.T, x, y);
  }

  private carryAlong(f: Float64Array, spread: number, fade: number): void {
    const { nx, ny, u, v, tmp } = this;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        tmp[k] = this.sample(f, i - u[k] * DT, j - v[k] * DT);
      }
    }
    const s = spread * DT;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const c = tmp[k];
        const l = i ? tmp[k - 1] : c;
        const r = i < nx - 1 ? tmp[k + 1] : c;
        const d = j ? tmp[k - nx] : c;
        const t = j < ny - 1 ? tmp[k + nx] : c;
        f[k] = (c + s * (l + r + d + t - 4 * c)) * (1 - fade * DT);
      }
    }
  }

  private tick(): void {
    const { nx, ny, T, w, psi, u, v, o } = this;
    for (let i = 0; i < nx; i++) {
      const hold = o.floor(i / (nx - 1));
      if (hold !== null) T[i] = T[i + nx] = hold;
    }
    this.carryAlong(T, o.kappa, o.cooling);
    this.carryAlong(w, o.nu, o.drag);
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) w[j * nx + i] += o.b * DT * (T[j * nx + i + 1] - T[j * nx + i - 1]) * 0.5;
    for (let i = 0; i < nx; i++) w[i] = w[(ny - 1) * nx + i] = 0;
    for (let j = 0; j < ny; j++) w[j * nx] = w[j * nx + nx - 1] = 0;
    // Successive over-relaxation, starting from the last answer, so a few sweeps are enough.
    for (let q = 0; q < 10; q++) {
      for (let j = 1; j < ny - 1; j++) {
        for (let i = 1; i < nx - 1; i++) {
          const k = j * nx + i;
          psi[k] += 1.75 * ((psi[k - 1] + psi[k + 1] + psi[k - nx] + psi[k + nx] + w[k]) / 4 - psi[k]);
        }
      }
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        u[k] = j === 0 ? psi[k + nx] - psi[k] : j === ny - 1 ? psi[k] - psi[k - nx] : (psi[k + nx] - psi[k - nx]) / 2;
        v[k] = i === 0 ? psi[k] - psi[k + 1] : i === nx - 1 ? psi[k - 1] - psi[k] : (psi[k - 1] - psi[k + 1]) / 2;
      }
    }
  }

  step(dt: number): void {
    this.carry += dt;
    while (this.carry >= DT - 1e-9) {
      this.carry -= DT;
      this.tick();
    }
  }

  /** Carry a speck of colour or smoke along for dt seconds, keeping it inside the box. */
  drift(p: { x: number; y: number }, dt: number): void {
    const [u, v] = this.velocity(p.x, p.y);
    const [u2, v2] = this.velocity(p.x + (u * dt) / 2, p.y + (v * dt) / 2);
    p.x = clamp(p.x + u2 * dt, 0.1, this.nx - 1.1);
    p.y = clamp(p.y + v2 * dt, 0.1, this.ny - 1.1);
  }
}
