import { lever, pulleys, ramp, type Machine } from '../../engines/mechanics/machines';

export type P = {
  view: string;
  /** Load in kilograms. */
  mass: number;
  friction: boolean;
  /** Lever: distance from the load to the fulcrum, m. */
  arm: number;
  rig: string;
  /** Strands holding the load in the block and tackle. */
  ropes: number;
  /** Ramp length, m. */
  length: number;
};

export const G = 9.8;
/** The most force the 50 kg person can give: their own weight. */
export const LIMIT = 50 * G;
export const BEAM = 4;
export const PIVOT = 0.5;
export const RISE = 2;
export const BED = 1;
/** Hand speed, m/s. */
const PACE: Record<string, number> = { lever: 0.6, pulley: 1, ramp: 1 };

export interface S {
  t: number;
  /** Distance moved by the effort so far, m. */
  pulled: number;
  done: boolean;
  /** Set by a “Show me” button, so that watching the answer earns no star. */
  demo: boolean;
}

export const init = (): S => ({ t: 0, pulled: 0, done: false, demo: false });
export const strands = (p: P) => (p.rig === 'fixed' ? 1 : p.rig === 'movable' ? 2 : p.ropes);

export function machine(p: P): Machine {
  const w = p.mass * G;
  if (p.view === 'lever') return lever(w, p.arm, BEAM - p.arm, p.friction ? 0.05 : 0);
  if (p.view === 'ramp') return ramp(w, p.length, BED, p.friction ? 0.2 : 0);
  return pulleys(w, strands(p), p.friction ? 0.9 : 1, p.rig === 'movable' ? 0 : 1);
}
/** How far the load rises in one full go. The lever swings from one end on the ground to the other. */
export const rise = (p: P) => (p.view === 'lever' ? PIVOT * (1 + p.arm / (BEAM - p.arm)) : p.view === 'ramp' ? BED : RISE);

export function live(s: S, p: P) {
  const m = machine(p);
  const load = p.mass * G;
  const raised = s.pulled / m.ratio;
  const work = { in: m.effort * s.pulled, out: load * raised };
  return { ...m, load, raised, work, heat: Math.max(0, work.in - work.out), can: m.effort <= LIMIT + 1e-9, total: rise(p) };
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  s.t += dt;
  const m = live(s, p);
  if (s.done || !m.can || s.t < 0.4) return;
  const all = m.total * m.ratio;
  s.pulled = Math.min(all, s.pulled + PACE[p.view] * dt);
  if (s.pulled < all) return;
  s.done = true;
  if (!s.demo && !p.friction) mem.ratios = [...new Set([...(mem.ratios ?? []), Math.round(m.ratio * 100)])];
}
