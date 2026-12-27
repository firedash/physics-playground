import { solve, type Branch, type Solution } from '../../engines/circuits/solver';

export type P = {
  view: string;
  /** Twelve letters, one per place on the bench. Empty means "as the view starts". */
  bench: string;
  hand: string;
  object: string;
  torch: string;
  count: boolean;
};

/* The bench is 3 × 3 posts. Places 0–5 run across (row by row), 6–11 run down.
   Letters: . empty, w wire, b bulb, g test gap, c/C cell (plus right or down / turned round),
   d/D LED (lets current go right or down / turned round), s/S switch open/closed. */
export interface Place {
  c: number;
  r: number;
  down: boolean;
}
export const PLACES: Place[] = [
  ...[0, 1, 2].flatMap((r) => [0, 1].map((c) => ({ c, r, down: false }))),
  ...[0, 1].flatMap((r) => [0, 1, 2].map((c) => ({ c, r, down: true }))),
];
export const EMPTY = '.'.repeat(12);
const START: Record<string, string> = { build: 'b...C.w..w..', test: 'bw..ccw.gw.w' };
/** Two-cell torches: a cell turned round, a missing wire, both wires on one end of the bulb, a plastic comb in the loop. */
export const TORCHES: Record<string, string> = { '1': 'bS..cCw.ww.w', '2': 'bS..ccw.ww..', '3': 'bww.cc.www.w', '4': 'bS..ccw.gw.w' };
export const layout = (p: P) => p.bench || (p.view === 'repair' ? TORCHES[p.torch] : START[p.view]);

export const OBJECTS = ['key', 'eraser', 'lead', 'comb', 'spoon', 'bangle'];
/** Resistance of each object between the clips, in ohms; the others do not conduct. */
const BRIDGE: Record<string, number> = { key: 0.02, spoon: 0.02, lead: 5 };
export const PARTS = ['wire', 'cell', 'bulb', 'led', 'switch', 'gap', 'remove'];
export const LETTER: Record<string, string> = { wire: 'w', cell: 'c', bulb: 'b', led: 'd', switch: 's', gap: 'g', remove: '.' };
export const partOf = (letter: string) => Object.keys(LETTER).find((k) => LETTER[k] === letter.toLowerCase())!;

export const CELL = { emf: 1.5, r: 0.5 };
export const BULB = 10;
const LED = { led: 1.8, r: 100 };
/** Scene pixels between neighbouring dots. */
export const GAP = 16;

export interface S {
  slots: string;
  sol: Solution;
  /** How far the dots in each place have moved, in pixels, positive right or down. */
  moved: number[];
  /** Changes the student has made since the bench was laid out. */
  edits: number;
  /** Seconds the present object has sat in a loop that would otherwise work. */
  testing: number;
  /** Torches mended so far, kept across restarts. */
  fixed: Record<string, boolean>;
}

export function branches(slots: string, object: string): Branch[] {
  return PLACES.flatMap((q, k): Branch[] => {
    const id = String(k);
    const a = `${q.c}${q.r}`;
    const b = q.down ? `${q.c}${q.r + 1}` : `${q.c + 1}${q.r}`;
    switch (slots[k]) {
      case 'w': return [{ id, a, b, r: 0.01 }];
      case 'c': return [{ id, a, b, ...CELL }];
      case 'C': return [{ id, a: b, b: a, ...CELL }];
      case 'b': return [{ id, a, b, r: BULB }];
      case 'd': return [{ id, a, b, ...LED }];
      case 'D': return [{ id, a: b, b: a, ...LED }];
      case 's': return [{ id, a, b, r: 0.01, open: true }];
      case 'S': return [{ id, a, b, r: 0.01 }];
      case 'g': return [{ id, a, b, r: BRIDGE[object] ?? 0, open: !(object in BRIDGE) }];
      default: return [];
    }
  });
}

/** Current through place k, positive right or down. */
export function current(s: S, k: number): number {
  const i = s.sol.i[k] ?? 0;
  return /[CD]/.test(s.slots[k]) ? -i : i;
}
export const bulbs = (s: S) => [...s.slots].flatMap((c, k) => (c === 'b' ? [k] : []));
/** 0 to 1; the eye notices faint light, so glow follows the square root of power. Three cells give full glow. */
export const glow = (s: S, k: number) => {
  const i = Math.abs(current(s, k));
  if (s.slots[k] === 'b') return i < 0.02 ? 0 : Math.min(1, Math.sqrt((i * i * BULB) / 1.55));
  return i > 0.001 ? Math.min(1, 0.45 + i * 20) : 0;
};
/** Dots speed up with current, but more gently than in proportion, so faint and strong currents can both be seen. */
export const pace = (i: number) => Math.sign(i) * Math.sqrt(Math.abs(i)) * 95;

export type Status = 'flow' | 'led' | 'short' | 'back' | 'weak' | 'dark' | 'empty';
export function status(s: S): Status {
  const has = (re: RegExp) => [...s.slots].flatMap((c, k) => (re.test(c) ? [k] : []));
  if (!has(/c/i).length) return 'empty';
  if (has(/c/i).some((k) => Math.abs(current(s, k)) > 0.9)) return 'short';
  if (bulbs(s).some((k) => glow(s, k) > 0)) return 'flow';
  const leds = has(/d/i);
  if (leds.some((k) => glow(s, k) > 0)) return 'led';
  if (leds.some((k) => s.sol.drop[k] < -0.5)) return 'back';
  if (leds.some((k) => s.sol.drop[k] > 0.5)) return 'weak';
  return 'dark';
}

export function relay(s: S, p: P): void {
  s.slots = layout(p);
  s.sol = solve(branches(s.slots, p.object));
  s.moved = PLACES.map(() => 0);
  s.testing = 0;
}

export function init(p: P, mem: Record<string, any>): S {
  const s = { edits: 0, fixed: (mem.fixed ??= {}) } as S;
  relay(s, p);
  return s;
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  PLACES.forEach((_, k) => (s.moved[k] += pace(current(s, k)) * dt));
  if (p.view === 'repair' && s.edits > 0 && status(s) === 'flow' && bulbs(s).some((k) => Math.abs(current(s, k)) > 0.2)) s.fixed[p.torch] = true;
  if (OBJECTS.includes(p.object) && s.slots.includes('g')) {
    s.testing += dt;
    if (s.testing > 0.5 && !mem.tested?.[p.object]) {
      const bridged = { ...s, sol: solve(branches(s.slots, 'key')) };
      if (status(bridged) === 'flow' && Math.abs(bridged.sol.i[s.slots.indexOf('g')]) > 0.02) (mem.tested ??= {})[p.object] = true;
    }
  }
}

/** Dots that have passed each side of the first bulb since the bench last changed. */
export function counts(s: S): { k: number; first: number; second: number } | null {
  const k = bulbs(s)[0];
  if (k === undefined) return null;
  // The two gates stand a whole number of dot spacings apart, 8 px in from each post.
  const n = Math.floor((Math.abs(s.moved[k]) + GAP / 2) / GAP);
  return { k, first: n, second: n };
}

/** What a tap does to place k with the chosen part in hand. */
export function tapped(p: P, letter: string): { letter?: string; object?: string } {
  if (p.hand === 'remove') return { letter: '.' };
  if (letter === '.' || (letter === 'w' && p.hand !== 'wire')) return { letter: LETTER[p.hand] };
  if (/[cds]/i.test(letter)) return { letter: letter === letter.toLowerCase() ? letter.toUpperCase() : letter.toLowerCase() };
  if (letter === 'g') return { object: OBJECTS[(OBJECTS.indexOf(p.object) + 1) % OBJECTS.length] };
  return {};
}
