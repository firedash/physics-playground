/**
 * A line of particles joined by springs, for sound. Each particle feels only its
 * neighbours, so a shake at one end is handed along at speed c while every
 * particle stays near its own place. The far end soaks up the sound without an echo.
 *
 *   u″ᵢ = (c/dx)² (uᵢ₊₁ − 2uᵢ + uᵢ₋₁)
 *
 * Substeps keep c·dt/dx at or below 0.5. With 15 or more particles to a wavelength
 * the wave speed is right to within 1%.
 */
export class SoundLine {
  /** Displacement of each particle from home, metres. Particle 0 is the speaker cone. */
  readonly u: Float64Array;
  private readonly v: Float64Array;

  constructor(readonly n: number, readonly dx: number, readonly c: number) {
    this.u = new Float64Array(n);
    this.v = new Float64Array(n);
  }

  /** Move on by dt seconds; `cone(k)` is the cone's displacement a share k of the way through. */
  step(dt: number, cone: (k: number) => number): void {
    const { u, v, n, c, dx } = this;
    const m = Math.max(1, Math.ceil((c * dt) / dx / 0.5));
    const h = dt / m;
    const k = (c / dx) ** 2 * h;
    const r = (c * h) / dx;
    for (let q = 1; q <= m; q++) {
      const before = u[n - 2];
      for (let i = 1; i < n - 1; i++) v[i] += k * (u[i + 1] - 2 * u[i] + u[i - 1]);
      u[0] = cone(q / m);
      for (let i = 1; i < n - 1; i++) u[i] += v[i] * h;
      // Mur's boundary: the wave leaves as if the line went on for ever.
      u[n - 1] = before + ((r - 1) / (r + 1)) * (u[n - 2] - u[n - 1]);
    }
  }

  /** Displacement at any distance from the cone. */
  at(x: number): number {
    const q = Math.max(0, Math.min(this.n - 1.0001, x / this.dx));
    const i = Math.floor(q);
    return this.u[i] + (this.u[i + 1] - this.u[i]) * (q - i);
  }

  /** How much the particles are squeezed together at particle i: −du/dx. */
  squeeze(i: number): number {
    const a = Math.max(0, i - 1);
    const b = Math.min(this.n - 1, i + 1);
    return (this.u[a] - this.u[b]) / ((b - a) * this.dx);
  }
}
