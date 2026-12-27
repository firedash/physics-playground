import { drive, sampleAt, type Mover, type Sample } from '../../engines/mechanics/kinematics';

export type P = {
  view: string;
  a: number;
  u: number;
  target: string;
  out: number;
  back: number;
  pace: number;
  slope: boolean;
  area: boolean;
};

/** Top speed of the autorickshaw, m/s. */
export const VMAX = 20;
export const SIGNAL = 100;
/** Length of a run in seconds. */
export const runTime = (p: P) => (p.view === 'match' ? 10 : 20);

export interface Target {
  /** Which graph is given to the student. */
  graph: 'x' | 'v';
  v: (t: number) => number;
  x: (t: number) => number;
}
const steady = (u: number, a: number, end = Infinity): Pick<Target, 'v' | 'x'> => ({
  v: (t) => u + a * Math.min(t, end),
  x: (t) => u * Math.min(t, end) + 0.5 * a * Math.min(t, end) ** 2,
});
export const TARGETS: Record<string, Target> = {
  one: { graph: 'x', ...steady(10, 0) },
  two: { graph: 'v', ...steady(0, 1.5) },
  three: { graph: 'x', ...steady(16, -2, 8) },
  four: { graph: 'v', v: (t) => (t < 5 ? 6 : 6 + 2 * (t - 5)), x: (t) => (t < 5 ? 6 * t : 30 + 6 * (t - 5) + (t - 5) ** 2) },
};
/** Largest typical (rms) gap that still counts as a match. */
const NEAR = { x: 4, v: 1 };

export interface S {
  n: number;
  t: number;
  car: Mover;
  log: Sample[];
  /** Time being looked back at, or null when live. */
  look: number | null;
  over: boolean;
  /** One pedal position since the start, and neither stopped nor at top speed. */
  pure: boolean;
  /** Right-hand end of the position scale, eased. */
  xMax: number;
  /** Set at the end of a match run. */
  matched: boolean | null;
  matchedAll: Record<string, boolean>;
}

export function init(p: P, mem: Record<string, any>): S {
  return {
    n: 0,
    t: 0,
    car: { x: 0, v: p.u },
    log: [{ t: 0, x: 0, v: p.u, a: drive({ x: 0, v: p.u }, p.a, 1e-6, VMAX) }],
    look: null,
    over: false,
    pure: true,
    xMax: 100,
    matched: null,
    matchedAll: (mem.matched ??= {}),
  };
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  if (s.over || s.look !== null) return;
  s.n++;
  s.t = s.n * dt;
  if (p.view === 'walk') {
    s.over = walk(p, s.t).done;
    return;
  }
  const a = drive(s.car, p.a, dt, VMAX);
  if (a !== p.a) s.pure = false;
  if (s.n % 12 === 0) s.log.push({ t: s.t, x: s.car.x, v: s.car.v, a });
  const want = s.car.x > 194 ? 400 : s.car.x > 97 ? 200 : 100;
  s.xMax += (want - s.xMax) * Math.min(1, 5 * dt);
  if (s.t >= runTime(p) - 1e-9) {
    s.over = true;
    if (p.view === 'match') {
      const q = TARGETS[p.target];
      const sq = s.log.reduce((sum, r) => sum + (r[q.graph] - q[q.graph](r.t)) ** 2, 0);
      s.matched = Math.sqrt(sq / s.log.length) <= NEAR[q.graph];
      if (s.matched) (mem.matched ??= {})[p.target] = true;
    }
  }
}

/** What the graphs and the road show: the live moment, or the one looked back at. */
export const now = (s: S): Sample => (s.look === null ? { ...s.log[s.log.length - 1], t: s.t, ...s.car } : sampleAt(s.log, s.look));

/** The walker goes `out` metres from the start, turns, and comes `back`. */
export function walk(p: P, t: number) {
  const t1 = p.out / p.pace;
  const t2 = (p.out + p.back) / p.pace;
  const q = Math.min(t, t2);
  const distance = p.pace * q;
  return {
    t: q,
    t1,
    t2,
    distance,
    displacement: q <= t1 ? distance : p.out - (distance - p.out),
    velocity: q < t1 ? p.pace : q < t2 ? -p.pace : 0,
    done: t >= t2 - 1e-9,
  };
}
