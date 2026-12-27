import { rad } from '../../kit/format';
import { stepPendulum, type Pendulum } from '../../engines/mechanics/pendulum';
import { stepBead, Track, type Bead } from '../../engines/mechanics/track';

export type P = {
  view: string;
  height: number;
  mass: number;
  friction: number;
  gravity: string;
  shape: string;
  y0: number;
  y1: number;
  y2: number;
  y3: number;
  y4: number;
  length: number;
  angle: number;
  graph: boolean;
  g10: boolean;
};

export const XS = [0, 5, 10, 15, 20];
export const SHAPES: Record<string, number[]> = {
  u: [8, 2, 0, 2, 8],
  w: [8, 0, 4, 0, 8],
  ramp: [8, 3.5, 0, 0, 0],
};
export const TOP = 8;
const G: Record<string, number> = { earth: 9.8, moon: 1.62, jupiter: 24.8 };
export const gOf = (p: P) => (p.gravity === 'earth' && p.g10 ? 10 : G[p.gravity]);

export interface S {
  track: Track;
  bead: Bead;
  /** Release point on the track. */
  x0: number;
  h0: number;
  /** Lowest point of the track. */
  xLow: number;
  swing: Pendulum;
  e0: number;
  t: number;
  /** Speed on the latest pass through the lowest point, or null before the first pass. */
  vLow: number | null;
  /** Highest point reached since the last pass through the lowest point. */
  crossedHill: boolean;
  tappedHeat: boolean;
  /** (x, Ep, Ek) per kilogram, for the graph. */
  trail: [number, number, number][];
}

export function init(p: P): S {
  const track = new Track(XS, [p.y0, p.y1, p.y2, p.y3, p.y4]);
  const g = gOf(p);
  // Release on the left-hand slope, at the chosen height or the top of the slope if that is lower.
  let x0 = 0;
  const h0 = Math.min(p.height, track.y(0));
  while (x0 < 20 && track.y(x0) > h0 + 1e-9) x0 += 0.0005;
  let xLow = 0;
  for (let x = 0; x <= 20; x += 0.01) if (track.y(x) < track.y(xLow) - 1e-9) xLow = x;
  const th = -rad(p.angle);
  return {
    track,
    bead: { x: x0, v: 0, heat: 0, e0: g * track.y(x0), rest: false },
    x0,
    h0: track.y(x0),
    xLow,
    swing: { th, w: 0, lost: 0 },
    e0: (g / p.length) * (1 - Math.cos(th)),
    t: 0,
    vLow: null,
    crossedHill: false,
    tappedHeat: false,
    trail: [],
  };
}

/** Index of the tallest hill between the two ends, if there is one. */
export function hill(p: P): number | null {
  const y = [p.y0, p.y1, p.y2, p.y3, p.y4];
  const peaks = [1, 2, 3].filter((i) => y[i] > y[i - 1] && y[i] > y[i + 1]);
  return peaks.length ? peaks.reduce((a, b) => (y[b] > y[a] ? b : a)) : null;
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  const g = gOf(p);
  s.t += dt;
  if (p.view === 'swing') {
    const before = s.swing.th;
    stepPendulum(s.swing, p.length, g, p.friction, dt);
    if (before * s.swing.th <= 0 && before !== 0) s.vLow = Math.abs(s.swing.w) * p.length;
    if (p.friction > 0 && Math.abs(s.swing.th) < 0.004 && Math.abs(s.swing.w) < 0.004) {
      s.swing.lost = s.e0;
      s.swing.th = s.swing.w = 0;
      s.bead.rest = true;
    }
    return;
  }
  const x = s.bead.x;
  stepBead(s.bead, s.track, g, p.friction, dt);
  if ((x - s.xLow) * (s.bead.x - s.xLow) <= 0 && x !== s.bead.x) {
    if (s.vLow === null) (mem.runs ??= []).push({ m: p.mass, h: p.height, mu: p.friction, g, track: s.track.ys.join() });
    s.vLow = Math.abs(s.bead.v);
  }
  const top = hill(p);
  if (top !== null && s.x0 < XS[top] && s.bead.x > XS[top]) s.crossedHill = true;
  const last = s.trail[s.trail.length - 1];
  if (!last || Math.abs(last[0] - s.bead.x) > 0.12) {
    s.trail.push([s.bead.x, g * s.track.y(s.bead.x), 0.5 * s.bead.v ** 2]);
    if (s.trail.length > 400) s.trail.shift();
  }
}

/** Energies in joules, height in metres and speed in m/s, for either view. */
export function energy(s: S, p: P) {
  const g = gOf(p);
  if (p.view === 'swing') {
    const k = p.mass * p.length * p.length;
    const h = p.length * (1 - Math.cos(s.swing.th));
    const ep = p.mass * g * h;
    const ek = 0.5 * k * s.swing.w ** 2;
    const heat = k * s.swing.lost;
    return { ep, ek, heat, total: ep + ek + heat, h, v: Math.abs(s.swing.w) * p.length, start: k * s.e0, g };
  }
  const h = s.track.y(s.bead.x);
  const ep = p.mass * g * h;
  const ek = 0.5 * p.mass * s.bead.v ** 2;
  const heat = p.mass * s.bead.heat;
  return { ep, ek, heat, total: ep + ek + heat, h, v: Math.abs(s.bead.v), start: p.mass * s.bead.e0, g };
}
