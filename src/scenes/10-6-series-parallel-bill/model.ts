import { solve, type Branch, type Solution } from '../../engines/circuits/solver';

export type P = {
  view: string;
  join: string;
  n: string;
  /** Rated power of each bulb, in watts at 220 V. */
  w1: string;
  w2: string;
  w3: string;
  /** Resistors, in ohms. */
  r1: number;
  r2: number;
  r3: number;
  /** Fused bulb, or resistor taken out. */
  out1: boolean;
  out2: boolean;
  out3: boolean;
  /** Hours a day. */
  lamp: string;
  lampH: number;
  fanH: number;
  acH: number;
  geyserH: number;
};

export const MAINS = 220;
export const BATTERY = 6;
export const RATE = 7; // ₹ per unit
const DAYS = 30;

export const count = (p: P) => Number(p.n);
export const volts = (p: P) => (p.view === 'bulbs' ? MAINS : BATTERY);
export const rated = (p: P, k: number) => Number([p.w1, p.w2, p.w3][k]);
export const isOut = (p: P, k: number) => [p.out1, p.out2, p.out3][k];
/** A bulb's resistance is found from its rating, R = V²/P, and kept fixed. */
export const ohms = (p: P, k: number) => (p.view === 'bulbs' ? MAINS ** 2 / rated(p, k) : [p.r1, p.r2, p.r3][k]);

export interface Part {
  R: number;
  V: number;
  I: number;
  P: number;
  /** Heat given out since the circuit last changed, in joules. */
  H: number;
}
export interface S {
  parts: Part[];
  total: number;
  /** Supply voltage ÷ total current. */
  req: number;
  t: number;
  /** Current in each stretch of wire, and how far its charges have moved. */
  flow: Record<string, number>;
  moved: Record<string, number>;
  edits: number;
}

export function network(p: P): Branch[] {
  const last = count(p) - 1;
  const ends = (k: number): [string, string] => {
    if (p.join === 'parallel') return ['t', '0'];
    if (p.join === 'mixed') return k === 0 ? ['t', 'x1'] : ['x1', '0'];
    return [k === 0 ? 't' : `x${k}`, k === last ? '0' : `x${k + 1}`];
  };
  return [
    { id: 'supply', a: '0', b: 't', r: 0, emf: volts(p) },
    ...Array.from({ length: count(p) }, (_, k): Branch => ({ id: String(k), a: ends(k)[0], b: ends(k)[1], r: ohms(p, k), open: isOut(p, k) })),
  ];
}

export function relay(s: S, p: P): void {
  s.t = 0;
  if (p.view === 'bill') return;
  const q: Solution = solve(network(p));
  s.parts = Array.from({ length: count(p) }, (_, k) => {
    const [I, V, R] = [q.i[k], q.drop[k], ohms(p, k)];
    return { R, V, I, P: I * I * R, H: 0 };
  });
  s.total = q.i.supply;
  s.req = volts(p) / s.total;
  const i = s.parts.map((x) => x.I);
  s.flow = { main: s.total, p0: i[0], p1: i[1], p2: i[2] ?? 0, past0: s.total - i[0], past1: i[2] ?? 0 };
}

export function init(p: P): S {
  const s = { parts: [], total: 0, req: 0, t: 0, flow: {}, moved: {}, edits: 0 } as S;
  relay(s, p);
  return s;
}

/** Pixels per second for each ampere. Mains currents are small, so that view uses a larger scale. */
const pace = (p: P) => (p.view === 'bulbs' ? 130 : 22);
export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  for (const [k, i] of Object.entries(s.flow)) s.moved[k] = (s.moved[k] ?? 0) + pace(p) * i * dt;
  for (const x of s.parts) x.H = x.P * s.t;
}

/** Brightness 0 to 1. Follows power, with a 100 W bulb on 220 V as full brightness. */
export const glow = (x: Part) => (x.P < 0.01 ? 0 : Math.min(1, (x.P / 100) ** 0.6));

// ── The bill ──────────────────────────────────────────────────────────────

export interface Appliance {
  id: string;
  n: number;
  watts: number;
  hours: number;
  /** kWh in a month */
  units: number;
}
/** Every appliance is a resistor R = V²/P across the 220 V mains, so its power comes from the solver as V × I. */
export function home(p: P): { list: Appliance[]; units: number; bill: number; amps: number } {
  const list = [
    { id: 'ac', n: 1, watts: 1500, hours: p.acH },
    { id: 'geyser', n: 1, watts: 2000, hours: p.geyserH },
    { id: 'fan', n: 3, watts: 75, hours: p.fanH },
    { id: 'lamp', n: 5, watts: p.lamp === 'led' ? 9 : 60, hours: p.lampH },
    { id: 'fridge', n: 1, watts: 50, hours: 24 },
  ];
  const q = solve([{ id: 'supply', a: '0', b: 't', r: 0, emf: MAINS }, ...list.map((a): Branch => ({ id: a.id, a: 't', b: '0', r: MAINS ** 2 / (a.watts * a.n), open: a.hours === 0 }))]);
  const full = list.map((a) => ({ ...a, units: ((q.drop[a.id] * q.i[a.id]) / 1000) * a.hours * DAYS }));
  const units = full.reduce((sum, a) => sum + a.units, 0);
  return { list: full, units, bill: units * RATE, amps: q.i.supply };
}

export const DEFAULTS: P = {
  view: 'bulbs', join: 'series', n: '3', w1: '60', w2: '60', w3: '60', r1: 6, r2: 6, r3: 6, out1: false, out2: false, out3: false,
  lamp: 'filament', lampH: 6, fanH: 12, acH: 6, geyserH: 1,
};
/** The bill at the starting hours. */
export const BEFORE = home(DEFAULTS).bill;
