import { clamp } from '../../kit/format';

export type P = {
  eye: string;
  look: string;
  /** Object distance, cm. */
  dist: number;
  /** Spectacle power, dioptres. */
  spec: number;
  auto: boolean;
  /** How hard the eye muscle works when set by hand, per cent. */
  squeeze: number;
};
export interface S {
  /** Extra power the eye lens is giving right now, D. */
  acc: number;
  /** Spectacles with which the presbyopic eye read the book, if it has. */
  read: number | null;
}

/**
 * Each eye by two numbers, in dioptres: the error of the relaxed eye (+ is too strong)
 * and the most its lens can add. Far point = 1/err m; near point = 1/(err + amp) m.
 */
export const EYES: Record<string, { err: number; amp: number }> = {
  normal: { err: 0, amp: 4 }, // far point at infinity, near point 25 cm
  myopic: { err: 1.25, amp: 4 }, // far point 80 cm
  hyper: { err: -3, amp: 4 }, // near point 1 m
  presby: { err: 0, amp: 1 }, // near point 1 m, far vision good
};
export const SPOTS: Record<string, number> = { book: 25, screen: 60, board: 300, tree: 10000 };
export const FAR = 10000;

/** How strongly the light from the object spreads when it arrives, D. */
export const need = (p: P) => 100 / p.dist;
export function target(p: P): number {
  const e = EYES[p.eye];
  return p.auto ? clamp(need(p) - e.err - p.spec, 0, e.amp) : (e.amp * p.squeeze) / 100;
}
export const init = (p: P): S => ({ acc: target(p), read: null });

export function step(s: S, p: P, dt: number): void {
  s.acc += (target(p) - s.acc) * (1 - Math.exp(-dt / 0.35));
  if (Math.abs(target(p) - s.acc) < 0.002) s.acc = target(p);
  if (p.eye !== 'presby') s.read = null;
  else if (p.dist === SPOTS.book && isSharp(s, p)) s.read = p.spec;
}

/** Power left over: + means the image falls in front of the retina, − behind it. */
export const off = (s: S, p: P) => EYES[p.eye].err + s.acc + p.spec - need(p);
export const isSharp = (s: S, p: P) => Math.abs(off(s, p)) <= 0.1;

/** Nearest and farthest clear distances in cm with these spectacles on, or null if nothing is clear. */
export function range(p: P): [number, number] | null {
  const e = EYES[p.eye];
  const strong = e.err + e.amp + p.spec;
  const weak = e.err + p.spec;
  return strong <= 0 ? null : [100 / strong, weak <= 0.01 ? Infinity : 100 / weak];
}
