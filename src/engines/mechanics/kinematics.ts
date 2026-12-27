/** Motion along a straight line, with a record that can be played back. */
export interface Mover {
  x: number;
  v: number;
}
export interface Sample {
  t: number;
  x: number;
  v: number;
  a: number;
}

/**
 * One exact step of a forward-moving vehicle at constant pedal acceleration `a`.
 * Brakes stop it at v = 0 and never push it backwards; the engine cannot take it
 * past `vmax`. Returns the acceleration the vehicle really had.
 */
export function drive(m: Mover, a: number, dt: number, vmax = Infinity): number {
  const v0 = m.v;
  const v1 = v0 + a * dt;
  if (v1 < 0) {
    m.x += a < 0 ? (v0 * v0) / (-2 * a) : 0;
    m.v = 0;
    return v0 > 1e-9 ? a : 0;
  }
  if (a > 0 && v1 > vmax) {
    const tc = Math.max(0, (vmax - v0) / a);
    m.x += v0 * tc + 0.5 * a * tc * tc + vmax * (dt - tc);
    m.v = vmax;
    return v0 < vmax - 1e-9 ? a : 0;
  }
  m.x += v0 * dt + 0.5 * a * dt * dt;
  m.v = v1;
  return v0 === 0 && a <= 0 ? 0 : a;
}

/** The record at time t, straight lines between samples. */
export function sampleAt(log: readonly Sample[], t: number): Sample {
  let i = log.length - 1;
  while (i > 0 && log[i - 1].t >= t) i--;
  const b = log[i];
  const a = log[Math.max(0, i - 1)];
  const k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1;
  return { t, x: a.x + (b.x - a.x) * k, v: a.v + (b.v - a.v) * k, a: b.a };
}

/** Area under the velocity–time record from the start up to t: measured strip by strip, not read from x. */
export function areaTo(log: readonly Sample[], t: number): number {
  let sum = 0;
  for (let i = 1; i < log.length && log[i - 1].t < t; i++) {
    const end = log[i].t <= t ? log[i] : sampleAt(log, t);
    sum += ((log[i - 1].v + end.v) / 2) * (end.t - log[i - 1].t);
  }
  return sum;
}
