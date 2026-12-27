import { SoundLine } from '../../engines/particles/line';

export type P = {
  view: string;
  freq: number;
  amp: number;
  medium: string;
  air: number;
  place: string;
  dist: number;
  depth: number;
  tune: number;
  play: string;
  sound: boolean;
  blind: boolean;
};

/** m/s. Air at 22 °C, water and steel as in school tables, sea water as used for sonar. */
export const SPEED: Record<string, number> = { air: 344, water: 1498, steel: 5960, sea: 1500 };
/** Speaker to ear, metres. */
export const LONG = 1.8;
const N = 91;
/** Real seconds that pass in one second on screen. */
export const SLOW = { wave: 0.002, cliff: 0.1, sea: 1 };
/** A clap and an echo closer together than this are heard as one sound. */
export const MERGE = 0.1;
/** Tones to match, Hz. */
export const MYSTERY = [440, 330, 588, 262, 660];
export const TOLERANCE = 0.02;
/** Largest displacement drawn, in units of the shortest wave's natural size. */
const K = 0.55;

export interface S {
  /** Seconds on screen. */
  t: number;
  line: SoundLine;
  phase: number;
  arrived: boolean;
  /** Real seconds the sound took to reach the ear, for every medium tried so far. */
  times: Record<string, number>;
  /** Air left in the jar, following the pump. */
  air: number;
  /** Number of the current clap or ping, and the real time since it was made. */
  clap: number;
  clock: number;
  round: number;
  /** Result of the latest "Check my match". */
  verdict: '' | 'match' | 'low' | 'high';
}

/** Displacement of the cone in metres on the drawing scale. It falls with frequency, so loudness stays the same. */
export const swing = (p: P) => (K * p.amp * SPEED.air) / (2 * Math.PI * p.freq);

export function init(p: P, mem: Record<string, any>): S {
  mem.claps = (mem.claps ?? 0) + 1;
  return {
    t: 0,
    line: new SoundLine(N, LONG / (N - 1), SPEED[p.medium]),
    phase: 0,
    arrived: false,
    times: (mem.times ??= {}),
    air: p.air / 100,
    clap: mem.claps,
    clock: 0,
    round: mem.round ?? 0,
    verdict: '',
  };
}

/** Real seconds from the clap or ping to its echo. */
export const echoTime = (p: P) => (p.place === 'cliff' ? (2 * p.dist) / SPEED.air : (2 * p.depth) / SPEED.sea);

/** Pressure above or below normal along the line, as a share of the loudest tone. */
export const pressure = (s: S, p: P, i: number) => (s.line.squeeze(i) * SPEED[p.medium]) / (K * SPEED.air);

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  s.t += dt;
  if (p.view === 'wave') {
    const real = dt * SLOW.wave;
    const w = 2 * Math.PI * p.freq;
    // The cone starts gently, over its first half swing.
    s.line.step(real, (k) => {
      const a = s.phase + w * real * k;
      return swing(p) * Math.sin(a) * Math.min(1, a / Math.PI);
    });
    s.phase += w * real;
    if (!s.arrived && Math.abs(pressure(s, p, N - 1)) > 0.02 * p.amp) {
      s.arrived = true;
      s.times[p.medium] = s.t * SLOW.wave;
    }
  } else if (p.view === 'jar') {
    s.air += Math.max(-dt * 0.6, Math.min(dt * 0.6, p.air / 100 - s.air));
  } else if (p.view === 'echo') {
    s.clock += dt * (p.place === 'cliff' ? SLOW.cliff : SLOW.sea);
    if (s.clock >= echoTime(p) && p.place === 'sea') mem.sounded = true;
  }
}

export const target = (s: S) => MYSTERY[s.round % MYSTERY.length];

export function check(s: S, p: P): void {
  const k = p.tune / target(s) - 1;
  s.verdict = Math.abs(k) <= TOLERANCE ? 'match' : k < 0 ? 'low' : 'high';
}
