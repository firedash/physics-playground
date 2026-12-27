import { stepPendulum, type Pendulum } from '../../engines/mechanics/pendulum';
import { wireForce, type V3 } from '../../engines/fields/field';

export type P = { view: string; on: boolean; current: number; reverse: boolean; flip: boolean; hand: boolean; field: boolean; fault: string };

/* ---- Rod between the poles. x right, y up, z towards the reader; the rod lies along z. ---- */
const B0 = 0.1; // T between the poles
const ROD = 0.05; // m of rod in the field
const MASS = 0.008; // kg
export const HANG = 0.1; // m from support to rod
const G = 9.8;

export const amps = (p: P) => (p.on ? p.current : 0);
/** Unit vectors: the current runs away from the reader unless reversed; the lower pole is north unless flipped. */
export const currentDir = (p: P): V3 => [0, 0, p.reverse ? 1 : -1];
export const fieldDir = (p: P): V3 => [0, p.flip ? -1 : 1, 0];
/** Push in newtons, F = I L × B. */
export const push = (p: P): V3 => wireForce(currentDir(p).map((q) => q * amps(p) * ROD) as V3, fieldDir(p).map((q) => q * B0) as V3);
/** Angle at which weight and push balance. */
export const restAngle = (p: P) => Math.atan2(push(p)[0], MASS * G);

export const GUESSES = ['left', 'right', 'up', 'along'] as const;
export const answer = (p: P): string => (push({ ...p, on: true })[0] > 0 ? 'right' : 'left');
export const setup = (p: P) => `${p.reverse ? 'r' : 'f'}${p.flip ? 'f' : 'n'}`;

/* ---- House wiring ---- */
export const VOLTS = 220;
export const APPS = [
  { id: 'lamp', watts: 40, circuit: 0 },
  { id: 'fan', watts: 75, circuit: 0 },
  { id: 'tv', watts: 150, circuit: 0 },
  { id: 'geyser', watts: 2000, circuit: 1 },
  { id: 'iron', watts: 1000, circuit: 1 },
  { id: 'heater', watts: 1000, circuit: 1 },
] as const;
export const RATING = [5, 15];
/** Resistance left in the path when live touches neutral, or live touches an earthed metal body. */
const FAULT_OHMS: Record<string, number> = { short: 0.5, earth: 1 };
/** The fuse wire warms towards (I / rating)² with this time constant and melts at MELT. */
const TAU = 2.5;
const MELT = 1.2;

interface Fuse { heat: number; blown: boolean; cause: string; amps: number; since: number }
export interface S {
  rod: Pendulum;
  guess: string | null;
  /** The guess being tested since the current was switched on. */
  trial: { guess: string; setup: string } | null;
  result: boolean | null;
  /** Set-ups predicted correctly so far; kept through Reset. */
  right: Record<string, boolean>;
  onFor: number;
  plugged: Record<string, boolean>;
  fuses: Fuse[];
  safe: number;
  overloaded: boolean;
}
const newFuse = (): Fuse => ({ heat: 0, blown: false, cause: '', amps: 0, since: 0 });
export const freshFuses = () => [newFuse(), newFuse()];

export const init = (_p: P, mem: Record<string, any>): S => ({
  rod: { th: 0, w: 0, lost: 0 },
  guess: null, trial: null, result: null,
  right: (mem.right ??= {}),
  onFor: 0,
  plugged: { lamp: true, fan: true, tv: false, geyser: true, iron: false, heater: false },
  fuses: freshFuses(),
  safe: 0,
  overloaded: false,
});

/** Current each appliance takes. It depends only on that appliance and the 220 V across it. */
export const draws = (s: S, i: number) => (s.plugged[APPS[i].id] && !s.fuses[APPS[i].circuit].blown ? APPS[i].watts / VOLTS : 0);
export const loadOf = (s: S, circuit: number) => APPS.reduce((sum, a, i) => sum + (a.circuit === circuit ? draws(s, i) : 0), 0);
/** Everything passing through a circuit's fuse, faults included. Faults happen on the power circuit. */
export function total(s: S, p: P, circuit: number): number {
  const extra = circuit === 1 && p.fault !== 'none' && !s.fuses[1].blown ? VOLTS / FAULT_OHMS[p.fault] : 0;
  return loadOf(s, circuit) + extra;
}

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'push') {
    // Weight and push together act like a stronger gravity along a tilted line, so the rod is a pendulum about that line.
    const a = restAngle(p);
    s.rod.th -= a;
    stepPendulum(s.rod, HANG, Math.hypot(G, push(p)[0] / MASS), 2.2, dt);
    s.rod.th += a;
    s.onFor = amps(p) ? s.onFor + dt : 0;
    if (s.trial && s.result === null && s.onFor > 0.5) {
      s.result = s.trial.guess === (s.rod.th > 0 ? 'right' : 'left');
      if (s.result) s.right[s.trial.setup] = true;
    }
    return;
  }
  s.fuses.forEach((f, c) => {
    if (f.blown) {
      f.since += dt;
      return;
    }
    const I = total(s, p, c);
    f.heat += (((I / RATING[c]) ** 2 - f.heat) * dt) / TAU;
    if (f.heat >= MELT) Object.assign(f, { blown: true, cause: c === 1 && p.fault !== 'none' ? p.fault : 'load', amps: I, since: 0 });
  });
  const { geyser, iron, heater } = s.plugged;
  if (geyser && iron && !heater && p.fault === 'none' && !s.fuses[1].blown) s.safe += dt;
  if (s.safe > 2 && geyser && iron && heater && s.fuses[1].blown && s.fuses[1].cause === 'load') s.overloaded = true;
}
