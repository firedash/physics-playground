import { METALS, ROOM, SOLDER_MELTS, steady, warm, type Metal } from '../../engines/circuits/heating';
import { solve, wireR } from '../../engines/circuits/solver';

export type P = {
  view: string;
  cells: number;
  material: string;
  /** cm */
  length: number;
  /** Diameter, mm */
  thick: number;
  fuse: boolean;
  /** Diameters of the two wires in the second view, mm */
  thick1: number;
  thick2: number;
  colours: boolean;
};

export const CELL = { emf: 1.5, r: 0.4 };
export const CORD = { length: 1, d: 1 };
const FUSE = { length: 0.03, d: 0.32 };
const PAIR_LENGTH = 8;
/** Below about 525 °C hot metal gives out no light the eye can see. */
export const GLOWS = 525;

export interface Wire {
  id: string;
  metal: Metal;
  /** mm */
  d: number;
  R: number;
  /** °C */
  T: number;
}
export interface S {
  /** Same current everywhere in the loop, in amperes; one value for each wire, from the solver. */
  amps: Record<string, number>;
  wires: Wire[];
  fuseT: number;
  blown: boolean;
  /** Seconds the coil has glowed with the fuse in place and whole. */
  held: number;
  moved: number;
  edits: number;
  /** The last thing changed, and where the coil would have settled before that. */
  tried: { key: string; from: number } | null;
  /** Settings before the change now being made. */
  last: P;
}

const make = (id: string, material: string, cm: number, d: number, T = ROOM): Wire => {
  const metal = METALS[material];
  return { id, metal, d, R: wireR(metal.rho, cm / 100, (Math.PI * (d / 1000) ** 2) / 4), T };
};
export const wiresFor = (p: P): Wire[] =>
  p.view === 'pair'
    ? [make('one', 'nichrome', PAIR_LENGTH, p.thick1), make('two', 'nichrome', PAIR_LENGTH, p.thick2), make('cord', 'copper', CORD.length * 100, CORD.d)]
    : [make('cord', 'copper', CORD.length * 100, CORD.d), make('coil', p.material, p.length, p.thick)];
const fused = (p: P) => p.fuse && p.view === 'heater';

function currents(p: P, wires: Wire[], blown: boolean): Record<string, number> {
  const f = make('fuse', 'solder', FUSE.length * 100, FUSE.d);
  const chain = [...wires, { ...f, R: fused(p) ? f.R : 0 }];
  return solve([
    { id: 'supply', a: 'n0', b: 'n1', emf: p.cells * CELL.emf, r: p.cells * CELL.r },
    ...chain.map((w, k) => ({ id: w.id, a: `n${k + 1}`, b: k === chain.length - 1 ? 'n0' : `n${k + 2}`, r: w.R, open: w.id === 'fuse' && blown })),
  ]).i;
}

/** Temperature a wire settles at if the fuse never melts. */
export function settles(p: P, id: string): number {
  const wires = wiresFor(p);
  const w = wires.find((x) => x.id === id)!;
  return steady(w.metal, w.d / 1000, currents(p, wires, false)[id]);
}

export function init(p: P): S {
  const wires = wiresFor(p);
  return { amps: currents(p, wires, false), wires, fuseT: ROOM, blown: false, held: 0, moved: 0, edits: 0, tried: null, last: { ...p } };
}

/** New settings mid-run: each wire keeps the temperature it had. */
export function rewire(s: S, p: P): void {
  if (!fused(p)) {
    s.blown = false;
    s.fuseT = ROOM;
  }
  const old = s.wires;
  s.wires = wiresFor(p).map((w, k) => ({ ...w, T: old[k].T }));
  s.amps = currents(p, s.wires, s.blown);
  s.held = 0;
}
export function newFuse(s: S, p: P): void {
  s.blown = false;
  s.fuseT = ROOM;
  rewire(s, p);
}

export const wireOf = (s: S, id: string) => s.wires.find((w) => w.id === id)!;
export const loopAmps = (s: S) => s.amps.cord;

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  for (const w of s.wires) w.T = warm(w.metal, w.d / 1000, s.amps[w.id], w.T, dt);
  s.moved += 34 * loopAmps(s) * dt;
  if (p.view !== 'heater') return;
  const coil = wireOf(s, 'coil');
  if (fused(p) && !s.blown) {
    s.fuseT = warm(METALS.solder, FUSE.d / 1000, s.amps.fuse, s.fuseT, dt);
    if (s.fuseT >= SOLDER_MELTS) {
      s.blown = true;
      s.amps = currents(p, s.wires, true);
    }
  }
  s.held = fused(p) && !s.blown && coil.T > GLOWS + 25 && steady(METALS.solder, FUSE.d / 1000, s.amps.fuse) < SOLDER_MELTS ? s.held + dt : 0;
  if (s.tried && coil.T > s.tried.from + 15) (mem.hotter ??= {})[s.tried.key] = true;
}

/** Note what is being changed, so that the coil can be compared with how it was. */
export function noteChange(s: S, before: P, key: string): void {
  if (s.tried?.key !== key) s.tried = { key, from: Math.max(settles(before, 'coil'), wireOf(s, 'coil').T) };
}

export type Feel = 'cool' | 'warm' | 'hot' | 'glow' | 'bright';
export const feel = (T: number): Feel => (T >= 900 ? 'bright' : T >= GLOWS ? 'glow' : T >= 100 ? 'hot' : T >= 40 ? 'warm' : 'cool');
