import { clamp } from '../../kit/format';

export type P = {
  view: string;
  who: string;
  /** Speed set by the slider, m/s. */
  speed: number;
  pedal: string;
  strip: boolean;
  meter: boolean;
  lead: number;
  va: number;
  vb: number;
  pick: string;
  pace: number;
};

export const USUAL: Record<string, number> = { cycle: 5, auto: 9, bus: 13, train: 20 };
export const VMAX = 25;
const PEDAL: Record<string, number> = { slow: -1, steady: 0, fast: 1 };
export const SCHOOL = 600;
/** The school run is shown this many times faster than real life. */
export const SPEEDUP = 10;
export const FINISH = 125;
/** The four trails to compare: starting speed and speed gained each second. Only one is non-uniform. */
export const TRAILS: Record<string, { who: string; u: number; a: number }> = {
  a: { who: 'auto', u: 8, a: 0 },
  b: { who: 'train', u: 12, a: 0 },
  c: { who: 'bus', u: 2, a: 2 },
  d: { who: 'cycle', u: 4, a: 0 },
};
export const ODD_ONE = 'c';
const TRAIL_TIME = 9;

export interface S {
  t: number;
  n: number;
  /** Distances covered: one vehicle, or the two in the race. */
  x: number;
  v: number;
  xb: number;
  /** Distance at each whole second (each 10 s on the way to school). */
  dots: number[];
  dotsB: number[];
  /** Seconds in a row at one speed. */
  even: number;
  over: boolean;
}

export const init = (p: P): S => ({ t: 0, n: 0, x: p.view === 'race' ? p.lead : 0, v: p.speed, xb: 0, dots: [p.view === 'race' ? p.lead : 0], dotsB: [0], even: 0, over: false });

export const trailAt = (k: string, t: number) => TRAILS[k].u * t + 0.5 * TRAILS[k].a * t * t;

export function step(s: S, p: P, dt: number): void {
  if (s.over) return;
  s.n++;
  s.t = s.n * dt * (p.view === 'school' ? SPEEDUP : 1);
  const second = s.n % Math.round(1 / dt) === 0;
  if (p.view === 'road') {
    const v = clamp(s.v + PEDAL[p.pedal] * dt, 0, VMAX);
    s.x += ((s.v + v) / 2) * dt;
    s.even = v === s.v ? s.even + dt : 0;
    s.v = v;
    s.over = s.t >= 60 - 1e-9;
  } else if (p.view === 'race') {
    s.x += p.va * dt;
    s.xb += p.vb * dt;
    s.over = Math.max(s.x, s.xb) >= FINISH;
  } else if (p.view === 'trails') s.over = s.t >= TRAIL_TIME - 1e-9;
  else {
    s.x = p.pace * s.t;
    if (s.x >= SCHOOL - 1e-9) {
      s.x = SCHOOL;
      s.t = SCHOOL / p.pace;
      s.over = true;
    }
  }
  if (second) {
    s.dots.push(s.x);
    s.dotsB.push(s.xb);
  }
}

/** Distance covered in each of the last `n` seconds, oldest first, with the time and total distance. */
export function table(s: S, n: number) {
  const from = Math.max(1, s.dots.length - n);
  return s.dots.slice(from).map((d, i) => ({ t: from + i, d, gap: d - s.dots[from + i - 1] }));
}
export const uniform = (gaps: number[]) => gaps.every((q) => Math.abs(q - gaps[0]) < 0.01);
