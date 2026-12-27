import { blurAt, place, pull, type Bench } from '../../engines/rays/bench';
import { isMirror, signedF, type Element } from '../../engines/rays/optics';

export type P = {
  el: string;
  /** Focal length as a plain length, cm. */
  f: number;
  /** Object distance as a plain length, cm. The sign is added by `reading`. */
  d: number;
  card: string;
  screen: boolean;
  /** Element to screen, cm. */
  sx: number;
  third: boolean;
  many: boolean;
};

export const MYSTERY = 18;
/** Object height, cm. */
export const TALL = 11;
/** Half-opening used for the blur on the screen, cm. */
const OPEN = 9;

export interface Reading {
  u: number;
  v: number;
}
export interface S {
  log: Reading[];
}

export const init = (): S => ({ log: [] });

export const elOf = (p: P): Element => (p.el === 'mystery' ? 'convex-lens' : (p.el as Element));
export const fOf = (p: P) => (p.el === 'mystery' ? MYSTERY : p.f);

export function bench(p: P): Bench {
  const el = elOf(p);
  return { el, f: fOf(p), d: p.d, h: TALL, x: isMirror(el) ? 262 : 172, y: 98, k: 2.6, half: 62, bend: Math.max(0, Math.min(1, (27 - fOf(p)) / 17)) };
}

/** u, v, f and m with NCERT signs. */
export function reading(p: P) {
  const b = bench(p);
  const q = place(b);
  return { u: -p.d, f: signedF(b.el, b.f), v: q.v, m: q.m, real: q.real, w: q.w, mirror: isMirror(b.el) };
}

/** What a screen at p.sx receives. */
export function onScreen(p: P) {
  const b = bench(p);
  const { real } = place(b);
  const blur = blurAt(b, p.sx, OPEN);
  return { blur, sharp: real && blur < 0.35, m: -p.sx / p.d, light: p.card === 'none' ? 1 : 0.5 };
}

export function save(s: S, p: P): void {
  const r = reading(p);
  if (Number.isFinite(r.v) && !s.log.some((q) => q.u === r.u)) s.log.push({ u: r.u, v: r.v });
}

/** Is a ray through height q (cm) stopped by the card? */
export const blocked = (p: P, q: number) => (p.card === 'top' && q > 0.01) || (p.card === 'bottom' && q < -0.01);
export const converges = (p: P) => pull({ el: elOf(p), f: 1 }) > 0;
