import { rad } from '../../kit/format';
import { period, stepPendulum, type Pendulum } from '../../engines/mechanics/pendulum';

export type P = {
  view: string;
  /** Pendulum A: string length in cm, bob, release angle in degrees. */
  length: number;
  bob: string;
  angle: number;
  /** Pendulum B, in the race. */
  length2: number;
  bob2: string;
  angle2: number;
};

export const G = 9.8;
export const SWINGS = 10;
/** Bob masses in kilograms. They are shown, but they cancel out of the motion. */
export const MASS: Record<string, number> = { light: 0.05, heavy: 0.5 };

export interface Bob extends Pendulum {
  /** How far through its swings it is, in radians: one full to-and-fro adds 2π. */
  phase: number;
}
export interface S {
  t: number;
  a: Bob;
  b: Bob;
  /** Stopwatch: running or not, time shown, and phase of A when it was started. */
  watch: { on: boolean; t: number; from: number; done: boolean };
  /** (time, angle A, angle B) in s and degrees, for the race graph. */
  trace: [number, number, number][];
  /** Set by a “Show me” button, so that watching the answer earns no star. */
  demo: boolean;
}
/** One finished timing of 10 swings. Kept in `mem`, so the list survives a new release. */
export interface Timing {
  length: number;
  bob: string;
  angle: number;
  time: number;
}

const bob = (angle: number): Bob => ({ th: rad(angle), w: 0, lost: 0, phase: 0 });

export function init(p: P): S {
  return { t: 0, a: bob(p.angle), b: bob(p.angle2), watch: { on: false, t: 0, from: 0, done: false }, trace: [[0, p.angle, p.angle2]], demo: false };
}

function swing(b: Bob, cm: number, dt: number): void {
  const L = cm / 100;
  stepPendulum(b, L, G, 0, dt);
  const now = Math.atan2(-b.w / Math.sqrt(G / L), b.th);
  const turn = now - b.phase;
  b.phase += turn - 2 * Math.PI * Math.round(turn / (2 * Math.PI));
}

/** Complete to-and-fro swings since release. */
export const swings = (b: Bob) => Math.floor(b.phase / (2 * Math.PI) + 1e-6);
/** Swings since the stopwatch was started, from 0 to 10. */
export const counted = (s: S) => Math.min(SWINGS, Math.floor((s.a.phase - s.watch.from) / (2 * Math.PI) + 1e-6));
export const periodOf = (cm: number) => period(cm / 100, G);

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  s.t += dt;
  swing(s.a, p.length, dt);
  if (p.view === 'race') {
    swing(s.b, p.length2, dt);
    if (s.t - s.trace[s.trace.length - 1][0] >= 1 / 30) {
      s.trace.push([s.t, (s.a.th * 180) / Math.PI, (s.b.th * 180) / Math.PI]);
      if (s.trace.length > 320) s.trace.shift();
    }
    return;
  }
  if (!s.watch.on) return;
  s.watch.t += dt;
  if (s.a.phase - s.watch.from >= SWINGS * 2 * Math.PI) {
    s.watch.on = false;
    s.watch.done = true;
    const row: Timing = { length: p.length, bob: p.bob, angle: p.angle, time: s.watch.t };
    const same = (r: Timing) => r.length === row.length && r.bob === row.bob && r.angle === row.angle;
    mem.log = [...((mem.log ?? []) as Timing[]).filter((r) => !same(r)), row].slice(-4);
  }
}

/** Tap on the stopwatch: start from zero, or stop early without writing anything down. */
export function tapWatch(s: S): void {
  s.watch = s.watch.on ? { ...s.watch, on: false } : { on: true, t: 0, from: s.a.phase, done: false };
}
