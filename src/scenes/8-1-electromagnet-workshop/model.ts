import { clamp, rng } from '../../kit/format';
import { poleField, settledAt, stepNeedle, turn, wireField, type Needle, type Pole } from '../../engines/fields/field';

export type P = { view: string; on: boolean; cells: number; reverse: boolean; turns: number; nail: boolean };

const AMPS_PER_CELL = 0.5;
/** Ampere-turns that hold up one paper clip with the nail in place. */
const PER_CLIP = 10;
/** Without iron the coil is this many times weaker. */
const AIR = 1 / 20;
const EARTH = 35e-6; // T, the level part of the Earth's field over India
const WIRE_HEIGHT = 0.01; // m between wire and needle

export const amps = (p: P) => (p.on ? p.cells * AMPS_PER_CELL : 0);
/** Ampere-turns of the workshop coil, allowing for the missing nail. */
export const strength = (p: P) => amps(p) * p.turns * (p.nail ? 1 : AIR);
export const lifts = (p: P) => Math.floor(strength(p) / PER_CLIP + 1e-9);

// Workshop, scene pixels
export const NAIL = { x: 150, head: 50, tip: 204 };
export const FLOOR = 306;
const HEAP = 24;
// Crane
export const RAIL = 22;
export const HEAD = { w: 48, h: 16 };
export const TRUCK = { x0: 236, x1: 350, bed: 268 };

interface Clip { x: number; y: number; v: number; hx: number; hy: number; rot: number; up: boolean }
export interface Load { x: number; y: number; w: number; h: number; need: number; v: number; held: boolean }
export interface S {
  /** Compass under the wire. Screen angles, north at the top. */
  under: Needle;
  comp: { x: number; y: number; n: Needle };
  clips: Clip[];
  crane: { x: number; y: number; tx: number; ty: number };
  loads: Load[];
  /** Index of a load the magnet touches but cannot lift. */
  weak: boolean;
}
export const NORTH = -Math.PI / 2;

export function init(): S {
  const r = rng(4);
  return {
    under: { a: NORTH, w: 0 },
    comp: { x: 52, y: 208, n: { a: NORTH, w: 0 } },
    clips: Array.from({ length: HEAP }, (_, i) => {
      const row = i < 11 ? 0 : i < 19 ? 1 : 2;
      const k = row === 0 ? i - 5 : row === 1 ? i - 14.5 : i - 21;
      const hx = NAIL.x + k * 12 + (r() - 0.5) * 5;
      const hy = FLOOR - 5 - row * 7;
      return { x: hx, y: hy, v: 0, hx, hy, rot: (r() - 0.5) * 1.3, up: false };
    }).reverse(),
    crane: { x: 180, y: 96, tx: 180, ty: 96 },
    loads: [
      { x: 34, y: FLOOR, w: 38, h: 24, need: 1, v: 0, held: false },
      { x: 90, y: FLOOR, w: 46, h: 30, need: 2, v: 0, held: false },
      { x: 158, y: FLOOR, w: 56, h: 34, need: 3, v: 0, held: false },
    ],
    weak: false,
  };
}

/** Field under the wire in the wire view, as a screen vector. With the cells upright the current runs from north to south. */
export function underWire(p: P): [number, number] {
  // Map frame: x east, y north, z up. The needle is below the wire.
  const b = wireField(amps(p), [0, p.reverse ? 1 : -1, 0], [0, 0, -WIRE_HEIGHT]);
  return [b[0], -(b[1] + EARTH)];
}
/** Poles of the nail. Front of the coil: current to the right makes the top end, the head, a north pole. */
export function nailPoles(p: P): Pole[] {
  const q = strength(p) * (p.reverse ? -1 : 1);
  return [{ x: NAIL.x, y: NAIL.head, q }, { x: NAIL.x, y: NAIL.tip, q: -q }];
}
/** Field at the free compass in units of the Earth's: 40 ampere-turns match it about 160 px from one pole. */
export function compassField(s: S, p: P): [number, number] {
  const [x, y] = poleField(nailPoles(p), s.comp.x, s.comp.y, 12);
  return [x * 640, y * 640 - 1];
}
/** Where lifted clip number i hangs: five chains that spread from the tip. */
export function hangs(i: number) {
  const a = ((i % 5) - 2) * 0.42 * (i % 2 ? -1 : 1);
  const d = 12 + Math.floor(i / 5) * 15;
  return { x: NAIL.x + Math.sin(a) * d, y: NAIL.tip + 4 + Math.cos(a) * d, rot: Math.PI / 2 - a };
}

function swing(n: Needle, [x, y]: [number, number], dt: number, k0: number): void {
  const B = Math.hypot(x, y);
  const k = Math.min(1, 6 / B);
  stepNeedle(n, x * k, y * k, k0, 3.2, dt);
}

/** Height of whatever would stop something falling at x: the ground, the truck, or another load. */
function support(s: S, x: number, w: number, self?: Load): number {
  let y = x > TRUCK.x0 && x < TRUCK.x1 ? TRUCK.bed : FLOOR;
  for (const l of s.loads) if (l !== self && !l.held && Math.abs(l.x - x) < (l.w + w) / 2 - 4) y = Math.min(y, l.y - l.h);
  return y;
}

/** Lowest place for the magnet's face at x, on top of whatever is there, allowing for a load it carries. */
export function lowest(s: S, x: number): number {
  const held = s.loads.find((l) => l.held);
  return support(s, x, held?.w ?? HEAD.w - 14, held) - (held?.h ?? 0);
}

function stepCrane(s: S, p: P, dt: number): void {
  const c = s.crane;
  c.x += clamp(c.tx - c.x, -260 * dt, 260 * dt);
  const low = lowest(s, c.x);
  c.y += clamp(Math.min(c.ty, low) - c.y, -260 * dt, 260 * dt);
  c.y = Math.min(c.y, low);
  s.weak = false;
  for (const l of s.loads) {
    if (l.held) {
      if (amps(p) === 0 || p.cells < l.need) {
        l.held = false;
        l.v = 0;
      } else {
        l.x = c.x;
        l.y = c.y + l.h;
        continue;
      }
    }
    const floor = support(s, l.x, l.w, l);
    if (l.y < floor - 0.01) {
      l.v += 900 * dt;
      l.y = Math.min(floor, l.y + l.v * dt);
    } else l.v = 0;
    const touch = Math.abs(l.x - c.x) < 24 && Math.abs(l.y - l.h - c.y) < 8 && l.v === 0;
    if (touch && amps(p) > 0 && !s.loads.some((o) => o.held)) {
      if (p.cells >= l.need) l.held = true;
      else s.weak = true;
    }
  }
}

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'wire') {
    const [x, y] = underWire(p);
    return swing(s.under, [x / EARTH, y / EARTH], dt, 26);
  }
  if (p.view === 'crane') return stepCrane(s, p, dt);
  swing(s.comp.n, compassField(s, p), dt, 14);
  const n = lifts(p);
  s.clips.forEach((c, i) => {
    if (i < n) {
      const h = hangs(i);
      const d = Math.hypot(h.x - c.x, h.y - c.y);
      c.v = Math.min(520, c.v + 1500 * dt);
      const go = Math.min(1, (c.v * dt) / (d || 1));
      c.x += (h.x - c.x) * go;
      c.y += (h.y - c.y) * go;
      c.rot += turn(c.rot, h.rot) * Math.min(1, 12 * dt);
      c.up = d < 2;
      if (c.up) c.v = 0;
    } else if (c.y < c.hy) {
      if (c.up) c.v = 0;
      c.up = false;
      c.v += 900 * dt;
      c.y = Math.min(c.hy, c.y + c.v * dt);
      c.x += (c.hx - c.x) * Math.min(1, 7 * dt);
      if (c.y === c.hy) c.v = 0;
    } else c.up = false;
  });
}
export const lifted = (s: S) => s.clips.filter((c) => c.up).length;
export const loaded = (s: S) => s.loads.filter((l) => !l.held && l.v === 0 && l.x > TRUCK.x0 && l.x < TRUCK.x1 && l.y <= TRUCK.bed + 0.1).length;
/** The free compass is close to the head and its north end points at it, so the head is a south pole. */
export function headIsSouth(s: S, p: P): boolean {
  const [dx, dy] = [NAIL.x - s.comp.x, NAIL.head - s.comp.y];
  return p.view === 'nail' && p.nail && amps(p) > 0 && p.reverse && Math.hypot(dx, dy) < 72 && settledAt(s.comp.n, Math.atan2(dy, dx), 0.4);
}
