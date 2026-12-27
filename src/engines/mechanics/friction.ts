/** Largest friction before a thing starts to slide, and friction while it slides, in newtons. */
export interface Grip {
  start: number;
  slide: number;
}
export interface Sliding {
  x: number;
  v: number;
}

/**
 * Friction on a body, with sign. At rest it matches the applied force up to
 * `start`; while sliding it is `slide`, against the motion.
 */
export function frictionOn(v: number, applied: number, grip: Grip): number {
  if (v !== 0) return -Math.sign(v) * grip.slide;
  return Math.abs(applied) <= grip.start ? -applied : -Math.sign(applied) * grip.slide;
}

/** One step along a line. Friction can stop a body but never push it backwards. */
export function stepSliding(b: Sliding, mass: number, applied: number, grip: Grip, dt: number): void {
  const v0 = b.v;
  b.v += ((applied + frictionOn(v0, applied, grip)) / mass) * dt;
  if (v0 * b.v < 0) b.v = 0;
  b.x += ((v0 + b.v) / 2) * dt;
}
