/** Pressure as force over area, in liquids, in storms and over roofs. SI units unless a name says otherwise. */
export const g = 9.8;
export const AIR = 1.2; // kg/m³

export const pressure = (force: number, area: number) => force / area;
/** Pressure of a liquid at a depth, above that at its surface. */
export const depthPressure = (depth: number, density = 1000) => density * g * depth;

/** Speed of the jet from a hole at depth h below the surface (Torricelli). */
export const jetSpeed = (h: number) => Math.sqrt(2 * g * Math.max(0, h));
/** How far out a level jet has got after dropping by `fall`: 2√(h × fall). */
export const jetReach = (h: number, fall: number) => 2 * Math.sqrt(Math.max(0, h) * Math.max(0, fall));

/**
 * Holland's model of a cyclone, used by weather services. `drop` is how far the pressure at
 * the centre falls below normal (Pa); the strongest wind blows at radius `rm`.
 */
export const B = 1.9;
export function cyclone(r: number, rm: number, drop: number): { fall: number; wind: number } {
  if (r <= 0) return { fall: drop, wind: 0 };
  const q = (rm / r) ** B;
  const e = Math.exp(-q);
  return { fall: drop * (1 - e), wind: Math.sqrt(((B * drop) / AIR) * q * e) };
}

/** Upward force on a roof when air moves over it at v and is still underneath (Bernoulli). */
export const roofLift = (v: number, area: number) => 0.5 * AIR * v * v * area;
export const KMH = 1 / 3.6;

/** Fall in ground-level pressure under a column of air `height` tall that is `warmer` degrees warmer than the air around it. */
export const warmColumn = (warmer: number, height: number) => (AIR * g * height * warmer) / 300;
