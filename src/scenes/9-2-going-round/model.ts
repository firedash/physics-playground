import { TAU } from '../../kit/format';
import { onCircle, type Body } from '../../engines/mechanics/circular';

export type P = {
  view: string;
  who: string;
  v: number;
  /** String length (stone) and track radius (runner), m. */
  rs: number;
  rt: number;
  /** Where the string is cut, degrees anticlockwise from the right. */
  cut: number;
  guess: string;
  trail: boolean;
  pull: boolean;
};

/** Target in the release view, metres from the hand. */
export const TARGET = { x: 3.45, y: 3.1, r: 0.36 };
export const radius = (p: P) => (p.view === 'circle' && p.who === 'runner' ? p.rt : p.rs);

export interface S {
  t: number;
  /** Total angle turned since the start of the run plus the starting angle. */
  phi: number;
  armed: boolean;
  /** The stone after the string is cut, or null while it goes round. */
  free: Body | null;
  /** Guess standing at the moment of the cut. */
  guess: string;
  flown: number;
  hit: boolean;
  over: boolean;
}

export const init = (): S => ({ t: 0, phi: 0, armed: false, free: null, guess: '', flown: 0, hit: false, over: false });

export function step(s: S, p: P, dt: number): void {
  if (s.over) return;
  s.t += dt;
  const r = radius(p);
  if (!s.free) {
    const next = s.phi + (p.v / r) * dt;
    if (s.armed) {
      // The cut happens exactly at the scissors, part of the way through this step.
      const at = s.phi + ((((p.cut * TAU) / 360 - s.phi) % TAU) + TAU) % TAU;
      if (at <= next) {
        s.phi = at;
        s.free = onCircle(at, r, p.v);
        s.guess = p.guess;
        s.armed = false;
        return;
      }
    }
    s.phi = next;
    return;
  }
  // No string, so no sideways force: a straight line at a steady speed.
  s.free.x += s.free.vx * dt;
  s.free.y += s.free.vy * dt;
  s.flown += p.v * dt;
  if (Math.hypot(s.free.x - TARGET.x, s.free.y - TARGET.y) <= TARGET.r) s.hit = true;
  if (s.hit || Math.abs(s.free.x) > 4.7 || Math.abs(s.free.y) > 4.5) s.over = true;
}

export const body = (s: S, p: P): Body => s.free ?? onCircle(s.phi, radius(p), p.v);
