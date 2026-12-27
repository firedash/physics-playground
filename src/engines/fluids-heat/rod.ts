/**
 * Heat creeping along a thin round rod held hot at one end and losing heat to the air:
 *
 *   ρc ∂T/∂t = k ∂²T/∂x² − (4h/d)(T − air)
 *
 * Solved with an implicit step, so it is stable for any time step.
 */
export interface Material {
  /** Conductivity, W/(m K) */
  k: number;
  /** Density × specific heat, J/(m³ K) */
  rc: number;
}
export const MATERIALS: Record<string, Material> = {
  copper: { k: 400, rc: 3.45e6 },
  aluminium: { k: 237, rc: 2.42e6 },
  iron: { k: 80, rc: 3.54e6 },
  glass: { k: 1, rc: 2.1e6 },
  wood: { k: 0.15, rc: 1.2e6 },
};
export const ROD = { length: 0.2, d: 0.01, h: 10 };
const N = 81;
const DX = ROD.length / (N - 1);

export class Rod {
  readonly T: Float64Array;
  private c = new Float64Array(N);
  private r = new Float64Array(N);
  constructor(readonly m: Material, readonly air = 25) {
    this.T = new Float64Array(N).fill(air);
  }

  step(dt: number, hot: number): void {
    const { T, c, r, m, air } = this;
    const a = (m.k / m.rc) * (dt / DX ** 2);
    const s = ((4 * ROD.h) / (ROD.d * m.rc)) * dt;
    T[0] = hot;
    c[0] = 0;
    r[0] = hot;
    for (let i = 1; i < N; i++) {
      const last = i === N - 1;
      const lower = last ? -2 * a : -a; // no heat leaves through the tip
      const den = 1 + 2 * a + s - lower * c[i - 1];
      c[i] = last ? 0 : -a / den;
      r[i] = (T[i] + s * air - lower * r[i - 1]) / den;
    }
    for (let i = N - 1; i > 0; i--) T[i] = r[i] - (i < N - 1 ? c[i] * T[i + 1] : 0);
  }

  /** Temperature at x metres from the hot end. */
  at(x: number): number {
    const q = Math.max(0, Math.min(N - 1.0001, x / DX));
    const i = Math.floor(q);
    return this.T[i] + (this.T[i + 1] - this.T[i]) * (q - i);
  }
  /** Heat flowing past x, in watts. */
  flow(x: number): number {
    const i = Math.max(0, Math.min(N - 2, Math.floor(x / DX)));
    return ((this.m.k * (this.T[i] - this.T[i + 1])) / DX) * Math.PI * (ROD.d / 2) ** 2;
  }
}

/** Steady temperature of such a rod, for checking. */
export function steady(m: Material, x: number, hot: number, air = 25): number {
  const q = Math.sqrt((4 * ROD.h) / (m.k * ROD.d));
  return air + ((hot - air) * Math.cosh(q * (ROD.length - x))) / Math.cosh(q * ROD.length);
}

/**
 * Temperature of the skin the moment it touches something. Each side counts in proportion to
 * √(k ρ c), so a metal pulls the skin to its own temperature and wood hardly does.
 */
export function touch(m: Material, T: number, skin = 34): number {
  const e = Math.sqrt(m.k * m.rc);
  const s = 1250;
  return (s * skin + e * T) / (s + e);
}

/** Cloth in sunshine warming the thermometer under it. `soak` is the share of sunlight the cloth takes in, `loss` in W/(m² K). */
export const clothRest = (sun: number, soak: number, loss: number, air = 30) => air + (soak * sun) / loss;
