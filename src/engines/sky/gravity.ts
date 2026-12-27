/** Falls and orbits. SI units, except that orbits use km and seconds. */

export const G = 6.674e-11;
export const EARTH_R = 6371; // km
export const MU = 398600; // km³/s², G × mass of the Earth

/** Force in newtons between two masses (kg) a distance `r` apart (m, centre to centre). */
export const pull = (m1: number, m2: number, r: number) => (G * m1 * m2) / (r * r);
/** Gravity in m/s² at `r` km from the centre of the Earth. */
export const gAt = (r: number) => (MU / (r * r)) * 1000;
export const circularSpeed = (r: number) => Math.sqrt(MU / r);
export const escapeSpeed = (r: number) => Math.sqrt((2 * MU) / r);

/** Something falling straight down through air. `vt` is its steady (terminal) speed; Infinity means no air. */
export interface Faller {
  y: number;
  v: number;
  landed: number | null;
}
/** dv/dt = g(1 − v²/vt²), solved exactly over the step, so the speed can never overshoot vt. */
export function stepFall(f: Faller, g: number, vt: number, t: number, dt: number): void {
  if (f.landed !== null) return;
  const v0 = f.v;
  const y0 = f.y;
  if (vt === Infinity) f.v += g * dt;
  else f.v = vt * Math.tanh(Math.atanh(Math.min(v0 / vt, 1 - 1e-12)) + (g * dt) / vt);
  f.y = y0 - ((v0 + f.v) / 2) * dt;
  if (f.y <= 0) {
    f.landed = t + (dt * y0) / (y0 - f.y);
    f.y = 0;
  }
}
/** Terminal speed of a stone ball of mass `m` kg (density 2700, drag coefficient 0.47, air 1.2 kg/m³). */
export function stoneTerminal(m: number, g = 9.8): number {
  const r = Math.cbrt((3 * m) / (4 * Math.PI * 2700));
  return Math.sqrt((2 * m * g) / (1.2 * 0.47 * Math.PI * r * r));
}

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
/** Point mass pulled toward the origin, velocity Verlet. */
export function stepOrbit(b: Body, dt: number): void {
  const kick = () => {
    const r = Math.hypot(b.x, b.y);
    const k = (-MU / (r * r * r)) * (dt / 2);
    b.vx += k * b.x;
    b.vy += k * b.y;
  };
  kick();
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  kick();
}
/** Farthest distance from the Earth's centre for a sideways launch at speed `v` from `r`; Infinity if it escapes. */
export function apogee(r: number, v: number): number {
  const a = 1 / (2 / r - (v * v) / MU);
  return a <= 0 ? Infinity : Math.max(r, 2 * a - r);
}
