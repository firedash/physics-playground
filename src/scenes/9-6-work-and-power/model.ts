import { clamp } from '../../kit/format';
import { stepSliding, type Grip, type Sliding } from '../../engines/mechanics/friction';
import { G, liftWork, power, work } from '../../engines/mechanics/work';

export type P = {
  view: string;
  /** Crate: push in newtons, distance to the foam block in metres. */
  force: number;
  distance: number;
  /** Test cases: which one, push on the wall in newtons, load in kilograms, distance or height in metres. */
  job: string;
  push: number;
  load: number;
  far: number;
  /** Stairs: mass of each climber in kilograms, height in metres, time of each climb in seconds. */
  mass: number;
  height: number;
  ta: number;
  tb: number;
};

export const CRATE = 20;
export const GRIP: Grip = { start: 15, slide: 10 };
/** The wall push, or standing still with a load, goes on for this long, s. */
export const HOLD = 8;
const SPEED: Record<string, number> = { carry: 1.5, lift: 1.25 };

export interface S {
  t: number;
  crate: Sliding;
  /** The crate has reached the foam block. */
  done: boolean;
  /** Set by a “Show me” button, so that watching the answer earns no star. */
  demo: boolean;
}
/** Finished pushes: force and distance. Kept in `mem` to compare runs. */
export type Run = [force: number, distance: number];

export const init = (): S => ({ t: 0, crate: { x: 0, v: 0 }, done: false, demo: false });

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  s.t += dt;
  if (p.view !== 'crate' || s.done) return;
  stepSliding(s.crate, CRATE, p.force, GRIP, dt);
  if (s.crate.x >= p.distance) {
    s.crate = { x: p.distance, v: 0 };
    s.done = true;
    if (!s.demo) mem.runs = [...((mem.runs ?? []) as Run[]).filter((r) => r[0] !== p.force || r[1] !== p.distance), [p.force, p.distance]].slice(-6);
  }
}

export const crateWork = (s: S, p: P) => work(p.force, s.crate.x);

/** What is happening to the load in the test cases. */
export function job(s: S, p: P) {
  const still = p.job === 'wall' || p.far === 0;
  const time = still ? HOLD : p.far / SPEED[p.job];
  const t = Math.min(s.t, time);
  const moved = still ? 0 : p.far * (t / time);
  const force = p.job === 'wall' ? p.push : p.load * G;
  // Carrying: the head pushes the load up while it moves sideways, so the angle is 90°.
  const joules = work(force, moved, p.job === 'carry' ? 90 : 0);
  // Only a picture of tiredness: it grows with force and time, whether or not anything moves.
  const tired = clamp((force * t) / 1800, 0, 1);
  return { force, moved, joules, tired, t, over: s.t >= time };
}

/** Both climbs: fraction done, total work and power. */
export function climbs(s: S, p: P) {
  const joules = liftWork(p.mass, p.height);
  return [p.ta, p.tb].map((time) => ({ k: Math.min(1, s.t / time), t: Math.min(s.t, time), joules, watts: power(joules, time) }));
}

/** The set-up the challenge asks about: its power is left for the student to work out. */
export const asked = (p: P, i: number) => p.mass === 20 && p.height === 5 && (i ? p.tb : p.ta) === 10;

export const twoWays = (runs: Run[]) => runs.filter(([f, d]) => Math.abs(work(f, d) - 200) < 1e-6).length >= 2;
