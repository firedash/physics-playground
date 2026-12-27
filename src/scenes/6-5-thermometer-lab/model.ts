import { clamp } from '../../kit/format';

export type P = {
  view: string;
  mid: number;
  thermo: boolean;
  cup: string;
  guess: number;
  temp: number;
  scale: string;
};

export const BOWLS = [62, 180, 298];
export const COLD = 10;
export const WARM = 40;
export const SKIN = 33;
/** Below this line a hand is in the water. */
export const SURFACE = 195;
export const DEEP = 246;
export const bowlTemp = (p: P, i: number) => [COLD, p.mid, WARM][i];

export const CUPS = ['a', 'b', 'c', 'd', 'e'];
/** What is really in the cups, °C. */
export const HIDDEN: Record<string, number> = { a: 63, b: 18, c: 41, d: 87, e: 6 };
export const ROOM = 28;
/** Pixels the thermometer can be lifted, and how far up its bulb leaves the water. */
export const LIFT = 125;
export const OUT = 96;

export interface Hand {
  x: number;
  y: number;
  /** Temperature the skin has got used to. */
  used: number;
}
export type Side = 'left' | 'right';

export interface S {
  hands: Record<Side, Hand>;
  /** How far the thermometer is lifted, in pixels. */
  lift: number;
  /** What the thermometer shows. */
  shows: number;
  read: Record<string, boolean>;
  verdict: '' | 'right' | 'high' | 'low';
  column: number;
}

export function init(p: P): S {
  return {
    hands: { left: { x: BOWLS[0], y: 140, used: SKIN }, right: { x: BOWLS[2], y: 140, used: SKIN } },
    lift: LIFT,
    shows: ROOM,
    read: {},
    verdict: '',
    column: p.temp,
  };
}

/** Index of the bowl a hand is in, or −1. */
export const inBowl = (h: Hand) => (h.y < SURFACE ? -1 : BOWLS.reduce((best, x, i) => (Math.abs(x - h.x) < Math.abs(BOWLS[best] - h.x) ? i : best), 0));

export type Word = 'cold' | 'cool' | 'neither' | 'warm' | 'hot' | 'air';
/** Skin mostly notices the change from what it was used to, and only a little how hot the water really is. */
export function feels(h: Hand, p: P): Word {
  const i = inBowl(h);
  if (i < 0) return 'air';
  const T = bowlTemp(p, i);
  const d = T - h.used + 0.25 * (T - SKIN);
  return d < -13 ? 'cold' : d < -3 ? 'cool' : d <= 3 ? 'neither' : d <= 13 ? 'warm' : 'hot';
}
const isWarm = (w: Word) => w === 'warm' || w === 'hot';
const isCool = (w: Word) => w === 'cool' || w === 'cold';
/** Both hands in one bowl, one saying warm and the other cool. */
export function disagree(s: S, p: P): boolean {
  const { left, right } = s.hands;
  if (inBowl(left) < 0 || inBowl(left) !== inBowl(right)) return false;
  const [a, b] = [feels(left, p), feels(right, p)];
  return (isWarm(a) && isCool(b)) || (isCool(a) && isWarm(b));
}

export const dipped = (s: S) => s.lift < OUT;
export const settled = (s: S, p: P) => dipped(s) && Math.abs(s.shows - HIDDEN[p.cup]) < 0.4;

export function step(s: S, p: P, dt: number): void {
  if (p.view === 'hands') {
    for (const h of [s.hands.left, s.hands.right]) {
      const i = inBowl(h);
      // Skin gets used to water within seconds here, and forgets more slowly in air.
      h.used += ((i < 0 ? SKIN : bowlTemp(p, i)) - h.used) * (dt / (i < 0 ? 15 : 5));
    }
  } else if (p.view === 'read') {
    s.shows += ((dipped(s) ? HIDDEN[p.cup] : ROOM) - s.shows) * (dt / (dipped(s) ? 1.6 : 4));
  } else s.column += (p.temp - s.column) * Math.min(1, dt * 6);
}

export function moveHand(h: Hand, x: number, y: number): void {
  h.x = clamp(x, 34, 326);
  h.y = clamp(y, 130, DEEP);
}
/** Let go of a hand: in the water it settles into the nearest bowl. */
export function letGo(h: Hand, side: Side): void {
  const i = inBowl(h);
  if (i < 0) return;
  h.x = BOWLS[i] + (side === 'left' ? -19 : 19);
  h.y = DEEP;
}

export function check(s: S, p: P): void {
  const d = p.guess - HIDDEN[p.cup];
  s.verdict = Math.abs(d) <= 1 ? 'right' : d > 0 ? 'high' : 'low';
  if (s.verdict === 'right') s.read[p.cup] = true;
}
export const countRead = (s: S) => CUPS.filter((c) => s.read[c]).length;

export const fahrenheit = (c: number) => c * 1.8 + 32;
export const kelvin = (c: number) => c + 273.15;
