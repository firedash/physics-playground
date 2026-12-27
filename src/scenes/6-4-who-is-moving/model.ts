import { clamp, rad, TAU } from '../../kit/format';

export type P = { view: string; camera: string; speed: number };

/** Scene pixels per metre. The street repeats after LOOP pixels, longer than the picture, so nothing pops in or out. */
export const PX = 15;
export const LOOP = 520;
const MARGIN = 80;
export const GROUND = 168;
export const ROAD = 272;

export type Id = 'fan' | 'swing' | 'mango' | 'tree' | 'watcher' | 'wheel' | 'passenger' | 'driver' | 'bag' | 'bus';
/** Things fixed to the bus, and where they are from its middle. */
export const ON_BUS: Partial<Record<Id, [number, number]>> = { passenger: [-50, -52], driver: [57, -52], bag: [4, -92], bus: [4, -22] };
/** Where things stand along the street. */
export const AT = { fan: 46, swing: 132, tree: 228, watcher: 262, wheel: 326 };
export const SWING = { top: 98, len: 52, swing: rad(34), T: TAU * Math.sqrt(52 / PX / 9.8) };
export const FAN = { y: 108, rx: 27, ry: 7, T: 0.9 };
export const WHEEL = { y: 146, rx: 32, ry: 9, T: 5 };
const BRANCH = 104;
const FALL = GROUND - 6 - BRANCH;

/** Mango: hangs for a second, falls (y = ½gt²), then lies on the ground. */
export function mango(t: number): { y: number; falling: boolean } {
  const q = (t % 4) - 1;
  const d = q > 0 ? 0.5 * 9.8 * PX * q * q : 0;
  return { y: BRANCH + Math.min(d, FALL), falling: q > 0 && d < FALL };
}

export type Motion = 'line' | 'circle' | 'swing';
export const BINS: Motion[] = ['line', 'circle', 'swing'];
export const CARDS: { id: string; kind: Motion }[] = [
  { id: 'swing', kind: 'swing' },
  { id: 'mango', kind: 'line' },
  { id: 'fan', kind: 'circle' },
  { id: 'string', kind: 'swing' },
  { id: 'wheel', kind: 'circle' },
  { id: 'bus', kind: 'line' },
];
export const BIN_TOP = 166;

export interface S {
  n: number;
  t: number;
  /** Road covered by the bus, in scene pixels. */
  bus: number;
  /** Set up by a "Show me" button, so it does not count as the student's own find. */
  demo: boolean;
  /** Paths of the things that were tapped, as this observer sees them. null = lift the pen. */
  traces: Partial<Record<Id, ([number, number] | null)[]>>;
  cards: { bin: Motion | null; held: boolean; x: number; y: number }[];
}

export const init = (): S => ({ n: 0, t: 0, bus: 100, demo: false, traces: {}, cards: CARDS.map(() => ({ bin: null, held: false, x: 0, y: 0 })) });

const wrap = (x: number) => ((((x + MARGIN) % LOOP) + LOOP) % LOOP) - MARGIN;
/** Screen position of a spot on the street, or of the middle of the bus, for the chosen observer. */
export const streetX = (s: S, p: P, x: number) => (p.camera === 'bus' ? wrap(x - s.bus + 180) : x);
export const busX = (s: S, p: P) => (p.camera === 'bus' ? 180 : wrap(s.bus));

/** Where a thing is on the screen right now. */
export function place(s: S, p: P, id: Id): [number, number] {
  const on = ON_BUS[id];
  if (on) return [busX(s, p) + on[0], ROAD + on[1]];
  const turn = (T: number) => (TAU * s.t) / T;
  if (id === 'fan') return [streetX(s, p, AT.fan) + FAN.rx * Math.cos(turn(FAN.T)), FAN.y + FAN.ry * Math.sin(turn(FAN.T))];
  if (id === 'wheel') return [streetX(s, p, AT.wheel) + WHEEL.rx * Math.cos(turn(WHEEL.T)), WHEEL.y + WHEEL.ry * Math.sin(turn(WHEEL.T))];
  if (id === 'swing') {
    const a = SWING.swing * Math.cos(turn(SWING.T));
    return [streetX(s, p, AT.swing) + SWING.len * Math.sin(a), SWING.top + SWING.len * Math.cos(a)];
  }
  if (id === 'mango') return [streetX(s, p, AT.tree) - 21, mango(s.t).y];
  return [streetX(s, p, AT[id as 'tree' | 'watcher']), id === 'tree' ? 92 : GROUND - 30];
}

/** Is it changing its position for this observer? */
export function moving(s: S, p: P, id: Id): boolean {
  if (id === 'fan' || id === 'swing' || id === 'wheel') return true;
  if (id === 'mango' && mango(s.t).falling) return true;
  return p.speed > 0 && !!ON_BUS[id] !== (p.camera === 'bus');
}

export function step(s: S, p: P, dt: number): void {
  s.n++;
  s.t = s.n * dt;
  if (p.view !== 'street') return;
  s.bus += p.speed * PX * dt;
  if (s.n % 10) return;
  for (const [id, path] of Object.entries(s.traces) as [Id, ([number, number] | null)[]][]) {
    const q = place(s, p, id);
    const last = path[path.length - 1];
    if (last && Math.abs(last[0] - q[0]) > 200) path.push(null);
    path.push(q);
    if (path.length > 200) path.shift();
  }
}

export const homeOf = (i: number): [number, number] => [60 + (i % 3) * 120, 49 + Math.floor(i / 3) * 74];
/** Centre of card i: under the finger, in its bin, or at home. */
export function cardAt(s: S, i: number): [number, number] {
  const c = s.cards[i];
  if (c.held) return [c.x, c.y];
  if (!c.bin) return homeOf(i);
  const slot = s.cards.slice(0, i).filter((q) => q.bin === c.bin && !q.held).length;
  return [60 + BINS.indexOf(c.bin) * 120 + (slot % 2 ? 27 : -27), BIN_TOP + 56 + Math.floor(slot / 2) * 45];
}
export function drop(s: S, i: number): void {
  const c = s.cards[i];
  c.held = false;
  c.bin = c.y > BIN_TOP - 8 ? BINS[clamp(Math.floor(c.x / 120), 0, 2)] : null;
}
export const sorted = (s: S) => s.cards.filter((c, i) => c.bin === CARDS[i].kind).length;
export const placed = (s: S) => s.cards.filter((c) => c.bin).length;
