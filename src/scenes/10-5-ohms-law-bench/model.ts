import { RHO, solve, wireR, type Branch, type Solution } from '../../engines/circuits/solver';

export type P = {
  cells: number;
  material: string;
  /** m */
  length: number;
  /** mm² */
  area: number;
  keyOn: boolean;
  /** Voltmeter wrongly put in the loop instead of across the wire. */
  inLoop: boolean;
  water: boolean;
};

export const CELL = { emf: 1.5, r: 0.5 };
export const MAX = { V: 9, I: 3, R: 16 };
/** Resistance of the mystery wire, found by the student from a graph. */
export const MYSTERY = 4.5;
const VOLTMETER = 10_000;
const AMMETER = 0.001;

export interface Point {
  i: number;
  v: number;
  wire: string;
}
export interface S {
  sol: Solution;
  R: number;
  /** Current in the ammeters before and after the wire, in amperes. */
  i1: number;
  i2: number;
  /** Voltmeter reading, and the voltage really across the wire. */
  V: number;
  Vwire: number;
  /** Distance the charges have moved, in scene pixels. */
  moved: number;
  points: Point[];
  /** Wires tried since the last reset, as "material|length|area". */
  seen: Set<string>;
  edits: number;
}

export const wireId = (p: P, k = 1) => (p.material === 'x' ? 'x' : `${p.material}|${(p.length * k).toFixed(2)}|${(p.area * k).toFixed(3)}`);
export const resistance = (p: P) => (p.material === 'x' ? MYSTERY : wireR(RHO[p.material as keyof typeof RHO], p.length, p.area * 1e-6));

export function measure(s: S, p: P): void {
  s.R = resistance(p);
  const bs: Branch[] = [];
  for (let k = 0; k < p.cells; k++) bs.push({ id: `c${k}`, a: `n${k}`, b: `n${k + 1}`, ...CELL });
  bs.push(
    { id: 'A1', a: `n${p.cells}`, b: 'p', r: AMMETER },
    { id: 'wire', a: 'p', b: 'q', r: s.R },
    { id: 'A2', a: p.inLoop ? 'm' : 'q', b: 'k', r: AMMETER },
    { id: 'V', a: p.inLoop ? 'q' : 'p', b: p.inLoop ? 'm' : 'q', r: VOLTMETER },
    { id: 'key', a: 'k', b: 'n0', r: 0, open: !p.keyOn },
  );
  s.sol = solve(bs);
  s.i1 = s.sol.i.A1;
  s.i2 = s.sol.i.A2;
  s.V = s.sol.i.V * VOLTMETER;
  s.Vwire = s.sol.i.wire * s.R;
}

export function init(p: P): S {
  const s = { moved: 0, points: [], seen: new Set([wireId(p)]), edits: 0 } as unknown as S;
  measure(s, p);
  return s;
}

/** Charges keep the same spacing, so their speed is in proportion to the current. */
export const PACE = 60;
export function step(s: S, _p: P, dt: number): void {
  s.moved += PACE * s.i1 * dt;
}

export function record(s: S, p: P): void {
  if (s.i1 < 0.001 || p.inLoop) return;
  const wire = wireId(p);
  s.points = [...s.points.filter((q) => q.wire !== wire || Math.abs(q.v - s.V) > 1e-6), { i: s.i1, v: s.V, wire }];
}
export const mine = (s: S, p: P) => s.points.filter((q) => q.wire === wireId(p));

/** Slope of the best straight line through the origin, in ohms. */
export function slope(pts: Point[]): number {
  return pts.reduce((a, q) => a + q.i * q.v, 0) / pts.reduce((a, q) => a + q.i * q.i, 0);
}
