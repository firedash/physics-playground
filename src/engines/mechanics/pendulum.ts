/** Simple pendulum. Angle in radians from straight down. */
export interface Pendulum {
  th: number;
  w: number;
  /** Energy lost to damping, per unit of m·L², i.e. ∫ c·ω² dt. */
  lost: number;
}

/**
 * θ″ = −(g/L) sin θ − c θ′. Half kick, drift, half kick: with no damping the
 * energy error stays bounded and tiny instead of growing.
 */
export function stepPendulum(s: Pendulum, L: number, g: number, c: number, dt: number): void {
  const k = g / L;
  const w0 = s.w;
  s.w += (-k * Math.sin(s.th) - c * s.w) * (dt / 2);
  s.th += s.w * dt;
  s.w = (s.w - k * Math.sin(s.th) * (dt / 2)) / (1 + (c * dt) / 2);
  s.lost += ((c * (w0 * w0 + s.w * s.w)) / 2) * dt;
}

/** Small-swing period, T = 2π√(L/g). */
export const period = (L: number, g = 9.8) => 2 * Math.PI * Math.sqrt(L / g);
