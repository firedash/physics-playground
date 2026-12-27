import { barAsCoil, coilField, settledAt, stepNeedle, traceLine, wireField, type Coil, type Needle, type V2 } from '../../engines/fields/field';

export type P = {
  view: string; current: number; on: boolean; reverse: boolean; turns: number; coils: number; core: boolean; flip: boolean;
  inside: boolean; lines: boolean; map: boolean; hand: boolean; poles: boolean;
};
export const CX = 180;
export const CY = 142;
/** Scene pixels per metre: 20 px to a centimetre. */
export const PPM = 2000;
export const BAR = { L: 0.08, R: 0.013 };
export const LOOP_R = 0.03;
export const SOL = { L: 0.08, R: 0.02 };
/**
 * How many times stronger a soft-iron rod makes this coil. A long rod is limited by its own ends to about 1/N,
 * where N ≈ 0.13 is the demagnetising factor of a rod twice as long as it is wide.
 */
export const CORE_GAIN = 8;
/** Stands in for the Earth: far too weak to matter when a current flows, but it lines the needles up when none does. */
const REST = 1e-9;

export interface Probe { x: number; y: number; n: Needle }
export interface S {
  grid: (Probe & { u: V2 })[];
  /** Free compass. In the wire view x is centimetres to the right and y centimetres away from the reader. */
  probe: Probe;
  /** Field line through the probe, for the bar magnet. */
  trace: V2[];
  kept: V2[][];
  /** Ready-made map of field lines, running the way the field does for positive current. */
  map: V2[][];
  marks: Probe[];
  guess: number[];
  /** The guesses as they stood when the current was switched on. */
  checked: number[] | null;
  spots: { x: number; y: number; change: number }[];
}

/** Four marked points round the wire: near, right, far, left. Centimetres. */
export const MARKS: V2[] = [[0, -4], [4, 0], [0, 4], [-4, 0]];
export const sign = (p: P) => (p.reverse ? -1 : 1);
export const amps = (p: P) => (p.on || p.view !== 'wire' ? p.current * sign(p) : 0);

export function coilOf(p: P): Coil {
  if (p.view === 'magnet') return barAsCoil(BAR.L, BAR.R, 6400 * (p.flip ? -1 : 1));
  if (p.view === 'loop') return { I: amps(p), R: LOOP_R, L: 0, turns: p.turns };
  return { I: amps(p) * (p.core ? CORE_GAIN : 1), R: SOL.R, L: SOL.L, turns: p.coils };
}
/** Field in teslas at a scene point, as a scene vector (y down). */
export function fieldAt(p: P, x: number, y: number, coil = coilOf(p)): V2 {
  const [u, v] = coilField(coil, (x - CX) / PPM, (CY - y) / PPM);
  return [u, -v];
}
/** Wire view: field on the card, x right and y away, at a point given in centimetres. */
export function cardField(p: P, x: number, y: number): V2 {
  const b = wireField(amps(p), [0, 1, 0], [x / 100, 0, -y / 100]);
  return [b[0], -b[2]];
}
export const probeField = (s: S, p: P) => Math.hypot(...(p.view === 'wire' ? cardField(p, s.probe.x, s.probe.y) : fieldAt(p, s.probe.x, s.probe.y)));

/** Half height and half length of the solid thing in the middle, in pixels. */
export const body = (p: P) => (p.view === 'magnet' ? { a: (BAR.L / 2) * PPM, b: BAR.R * PPM } : p.view === 'loop' ? { a: 18, b: LOOP_R * PPM } : { a: (SOL.L / 2) * PPM, b: SOL.R * PPM });

/**
 * Field line through a point. The coil looks the same from left and right, so only the half from the middle plane
 * to where the line meets that plane again (or leaves the scene) is followed; the other half is its mirror image.
 */
export function lineThrough(p: P, x: number, y: number): V2[] {
  const coil = coilOf(p);
  const f = (a: number, b: number) => fieldAt(p, a, b, coil);
  const start = Math.abs(x - CX) < 2;
  const x0 = start ? CX : x;
  const follow = (dir: 1 | -1) => {
    let side = Math.sign(x0 - CX);
    let met = false;
    const { pts } = traceLine(f, x0, y, {
      step: 4, max: 500, dir,
      stop(a, b) {
        side ||= Math.sign(a - CX);
        met = (a - CX) * side <= 0;
        return met || a < -260 || a > 620 || b < -300 || b > 620;
      },
    });
    if (met) pts[pts.length - 1] = [CX, pts[pts.length - 1][1]];
    return { pts, met };
  };
  const fwd = follow(1);
  const back = start ? { pts: [], met: true } : follow(-1);
  const half = [...back.pts.reverse(), ...fwd.pts];
  const mirror = half.map(([a, b]) => [2 * CX - a, b] as V2).reverse();
  return back.met ? [...mirror, ...half] : fwd.met ? [...half, ...mirror] : half;
}
export function traceProbe(s: S, p: P): void {
  if (p.view === 'magnet') s.trace = lineThrough(p, s.probe.x, s.probe.y);
}

/** Work out everything that depends on the shape of the coil but not on the size of the current. */
export function shape(s: S, p: P): void {
  if (p.view === 'wire') return;
  const unit = { ...p, reverse: false, flip: false, current: 1, on: true, core: false };
  const coil = coilOf(unit);
  for (const q of s.grid) q.u = fieldAt(unit, q.x, q.y, coil);
  const { b } = body(p);
  const seeds = p.view === 'magnet' ? [0.15, 0.48, 0.8] : p.view === 'loop' ? [0.14, 0.36, 0.58, 0.78] : [0.2, 0.48, 0.74];
  const top = seeds.map((k) => lineThrough(unit, CX, CY - b * k));
  s.map = [...top, ...top.map((l) => l.map(([x, y]) => [x, 2 * CY - y] as V2)), [[-20, CY], [380, CY]]];
}

export function init(p: P): S {
  const s: S = {
    grid: [],
    probe: p.view === 'wire' ? { x: 4.6, y: -3.2, n: { a: Math.PI / 2, w: 0 } } : { x: p.view === 'magnet' ? 246 : 318, y: p.view === 'magnet' ? 64 : 62, n: { a: -Math.PI / 2, w: 0 } },
    trace: [], kept: [], map: [], spots: [], checked: null,
    marks: MARKS.map(([x, y]) => ({ x, y, n: { a: Math.PI / 2, w: 0 } })),
    guess: [1, 1, 1, 1],
  };
  if (p.view !== 'wire') {
    const { a, b } = body(p);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) {
      const x = 15 + i * 30;
      const y = CY + (j - 4) * 32;
      if (p.view === 'magnet' && Math.abs(x - CX) < a + 10 && Math.abs(y - CY) < b + 10) continue;
      s.grid.push({ x, y, u: [0, 0], n: { a: -Math.PI / 2, w: 0 } });
    }
  }
  shape(s, p);
  traceProbe(s, p);
  return s;
}

const swing = (n: Needle, [u, v]: V2, rest: number, dt: number) => {
  const y = v + rest;
  const B = Math.hypot(u, y);
  stepNeedle(n, u / B, y / B, 90, 9, dt);
};
export function step(s: S, p: P, dt: number): void {
  if (p.view === 'wire') {
    for (const q of [...s.marks, s.probe]) swing(q.n, cardField(p, q.x, q.y), REST, dt);
    return;
  }
  const k = p.view === 'magnet' ? (p.flip ? -1 : 1) : amps(p);
  for (const q of s.grid) swing(q.n, [q.u[0] * k, q.u[1] * k], -REST, dt);
  swing(s.probe.n, fieldAt(p, s.probe.x, s.probe.y), -REST, dt);
}

/** Direction of the field at each marked point in quarter turns: 0 right, 1 away, 2 left, 3 towards the reader. */
export const answers = (p: P) => MARKS.map(([x, y]) => {
  const [u, v] = cardField({ ...p, on: true }, x, y);
  return ((Math.round(Math.atan2(v, u) / (Math.PI / 2)) % 4) + 4) % 4;
});
export const allRight = (s: S, p: P) =>
  !!s.checked && p.on && p.current > 0 && answers(p).every((a, i) => a === s.checked![i] && settledAt(s.marks[i].n, (a * Math.PI) / 2, 0.15));

/** Largest change in the field, as a fraction, on moving 0.75 cm in any direction. */
export function unevenness(p: P, x: number, y: number): number {
  const q = { ...p, current: 1, core: false };
  const b = fieldAt(q, x, y);
  let worst = 0;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const c = fieldAt(q, x + 15 * Math.cos(a), y + 15 * Math.sin(a));
    worst = Math.max(worst, Math.hypot(c[0] - b[0], c[1] - b[1]) / Math.hypot(...b));
  }
  return worst;
}
/** The free compass stands just outside the left end and its north end points away from the coil. */
export const leftIsNorth = (s: S, p: P) => {
  const { a, b } = body(p);
  return p.view === 'solenoid' && p.current > 0 && s.probe.x < CX - a && s.probe.x > CX - a - 70 && Math.abs(s.probe.y - CY) < b && Math.cos(s.probe.n.a) < -0.8 && Math.abs(s.probe.n.w) < 0.3;
};
