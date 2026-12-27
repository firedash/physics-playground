import { clamp } from '../../kit/format';
import { barPoles, poleField, settledAt, stepNeedle, turn, type Needle } from '../../engines/fields/field';

export type P = { view: string; magnet: boolean; rudder: string; fog: boolean };

// Bowl view: scene pixels, seen from above with north at the top of the screen.
export const BOWL = { x: 180, y: 164, r: 82, table: 122 };
export const NEEDLE = 54; // half length of the floating needle
export const NORTH = -Math.PI / 2;
export const MAG = { len: 78, w: 22 };
/** Earth's field is the unit. The bar magnet's poles match it about 245 px away. */
const POLE = 6e4;

// Sea view: metres, x east, y north. Headings are clockwise from north.
export const SPEED = 24;
const TURN = 0.55;
export const ISLAND = { x: -300, y: 300, r: 46 };
export const MOUNTAIN = { x: 74, y: -66, r: 34 };

export interface S {
  needle: Needle;
  table: number;
  tableTo: number;
  water: number;
  mag: { x: number; y: number; north: 1 | -1 };
  /** Direction guessed: 0 north, 1 east, 2 south, 3 west. */
  guess: number | null;
  turned: number;
  still: number;
  boat: { x: number; y: number; h: number; w: number };
  /** Needle in the boat's compass, measured against the sea, not the boat. */
  ship: Needle;
  path: [number, number][];
  arrived: boolean;
  peeked: boolean;
}

export const init = (p: P): S => ({
  needle: { a: NORTH + 1.1, w: 0 },
  table: 0, tableTo: 0, water: 0,
  mag: { x: 312, y: 88, north: -1 },
  guess: null, turned: 0, still: 0,
  boat: { x: 0, y: 0, h: Math.PI / 2, w: 0 },
  ship: { a: NORTH + 0.6, w: 0 },
  path: [[0, 0]],
  arrived: false,
  peeked: !p.fog,
});

export const magPoles = (s: S) => barPoles(s.mag.x, s.mag.y, MAG.len, s.mag.north === 1 ? 0 : Math.PI, POLE, 4);
export const tip = (s: S, end: 1 | -1) => ({ x: BOWL.x + end * NEEDLE * Math.cos(s.needle.a), y: BOWL.y + end * NEEDLE * Math.sin(s.needle.a) });

/** Field where the needle floats: the Earth's plus the bar magnet's. */
export function bowlField(s: S, p: P): [number, number] {
  if (!p.magnet) return [0, -1];
  const [x, y] = poleField(magPoles(s), BOWL.x, BOWL.y, 14);
  return [x, y - 1];
}

/** The two poles nearest each other, one on the magnet and one on the needle. */
export function nearest(s: S): { needle: 1 | -1; magnet: 1 | -1; d: number } {
  const all = magPoles(s).flatMap((m) => ([1, -1] as const).map((e) => {
    const q = tip(s, e);
    return { needle: e, magnet: (m.q > 0 ? 1 : -1) as 1 | -1, d: Math.hypot(m.x - q.x, m.y - q.y) };
  }));
  return all.reduce((a, b) => (b.d < a.d ? b : a));
}

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'bowl') {
    const go = clamp(turn(0, s.tableTo - s.table) || s.tableTo - s.table, -1.8 * dt, 1.8 * dt);
    s.table += go;
    s.turned += go;
    s.still = Math.abs(go) < 1e-6 ? s.still + dt : 0;
    // The bowl drags the water round, and the water gives the cork a small push.
    s.water += (go / dt - s.water) * 1.6 * dt;
    const [bx, by] = bowlField(s, p);
    const k = Math.min(1, 6 / Math.hypot(bx, by));
    stepNeedle(s.needle, bx * k, by * k, 7, 1.9, dt, s.water);
    return;
  }
  const b = s.boat;
  if (!s.arrived) {
    const want = p.rudder === 'left' ? -TURN : p.rudder === 'right' ? TURN : 0;
    b.w += (want - b.w) * 4 * dt;
    b.h += b.w * dt;
    b.x += Math.sin(b.h) * SPEED * dt;
    b.y += Math.cos(b.h) * SPEED * dt;
    const last = s.path[s.path.length - 1];
    if (Math.hypot(b.x - last[0], b.y - last[1]) > 8) s.path.push([b.x, b.y]);
    if (Math.hypot(b.x - ISLAND.x, b.y - ISLAND.y) < ISLAND.r) {
      s.arrived = true;
      b.w = 0;
    }
  }
  stepNeedle(s.ship, 0, -1, 14, 3.4, dt, b.w);
}

export const guessedRight = (s: S, p: P) => p.view === 'bowl' && !p.magnet && s.guess === 0 && Math.abs(s.turned) > 1.5 && s.still > 0.6 && settledAt(s.needle, NORTH);
/** Compass point ahead of the boat, 0 to 7 clockwise from north. */
export const point = (h: number) => ((Math.round(h / (Math.PI / 4)) % 8) + 8) % 8;
