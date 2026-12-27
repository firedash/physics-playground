import { apogee, circularSpeed, EARTH_R, escapeSpeed, pull, stepFall, stepOrbit, stoneTerminal, type Body, type Faller } from '../../engines/sky/gravity';

export type P = {
  view: string;
  pair: string;
  place: string;
  air: boolean;
  height: number;
  arrows: boolean;
  /** Launch speed in km/s. */
  v: number;
  /** Masses in kg and the distance between their centres in m. */
  m1: number;
  m2: number;
  r: number;
};
export type Point = [number, number];
export interface S {
  t: number;
  /** Seconds left before the drop or the shot. */
  wait: number;
  a: Faller;
  b: Faller;
  /** Positions at equal time gaps, and speeds for the graph. */
  flashes: Point[];
  trace: [number, number, number][];
  ball: Body;
  path: Point[];
  /** Angle travelled round the Earth, radians. */
  turned: number;
  state: 'ready' | 'flying' | 'down' | 'round' | 'gone';
  /** Marked point in the pull view. */
  ref: { r: number; m1: number; m2: number };
}

export const g = (p: P) => (p.place === 'moon' ? 1.62 : 9.8);
export const airOn = (p: P) => p.air && p.place === 'earth';
/** Mass in kg and steady falling speed in air (m/s) of the two things dropped. */
export const THINGS: Record<string, [{ id: string; m: number; vt: number }, { id: string; m: number; vt: number }]> = {
  stones: [{ id: 'heavy', m: 10, vt: stoneTerminal(10) }, { id: 'light', m: 1, vt: stoneTerminal(1) }],
  coin: [{ id: 'coin', m: 0.006, vt: 14 }, { id: 'feather', m: 0.001, vt: 1.5 }],
};
export const FLASH = (p: P) => (p.place === 'moon' ? 0.5 : 0.2);

/** The cannon stands on an imaginary mountain 16 km high, above nearly all the air. */
export const R0 = EARTH_R + 16;
export const RATE = 600;
/** Orbits that go far out are played faster and drawn smaller. */
export const farOut = (v: number) => Math.min(11, apogee(R0, v) / EARTH_R);

const known = new Map<number, { angle: number; time: number }>();
/** Where and when a shot lands: angle round the Earth and seconds. Infinity if it never does. */
export function landing(v: number): { angle: number; time: number } {
  let out = known.get(v);
  if (!out) {
    const b: Body = { x: 0, y: R0, vx: v, vy: 0 };
    let t = 0;
    // Lowest point of the orbit is on the far side: if that clears the ground, it never lands.
    const clears = apogee(R0, v) > R0 + 1 || v >= circularSpeed(R0) - 0.005;
    while (!clears && Math.hypot(b.x, b.y) > EARTH_R) {
      stepOrbit(b, 1);
      t++;
    }
    const a = Math.atan2(b.x, b.y);
    out = clears ? { angle: Infinity, time: Infinity } : { angle: a < 0 ? a + 2 * Math.PI : a, time: t };
    known.set(v, out);
  }
  return out;
}
/** Seconds of flight shown per second: short shots are slowed down so that they last about two and a half seconds. */
const rate = (v: number) => Math.min(RATE * Math.max(1, (1 + farOut(v)) / 3.2), landing(v).time / 2.5);

export function init(p: P): S {
  return {
    t: 0,
    wait: 0.7,
    a: { y: p.height, v: 0, landed: null },
    b: { y: p.height, v: 0, landed: null },
    flashes: [],
    trace: [[0, 0, 0]],
    ball: { x: 0, y: R0, vx: p.v, vy: 0 },
    path: [[0, R0]],
    turned: 0,
    state: 'ready',
    ref: { r: p.r, m1: p.m1, m2: p.m2 },
  };
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  if (p.view === 'pull') return;
  if (s.wait > 0) {
    s.wait -= dt;
    return;
  }
  if (p.view === 'drop') return stepDrop(s, p, dt);
  if (s.state === 'down' || s.state === 'gone') return;
  if (s.state === 'ready') s.state = 'flying';
  const h = dt * rate(p.v);
  const a0 = Math.atan2(s.ball.x, s.ball.y);
  stepOrbit(s.ball, h);
  s.t += h;
  let da = Math.atan2(s.ball.x, s.ball.y) - a0;
  if (da < -Math.PI) da += 2 * Math.PI;
  s.turned += da;
  const r = Math.hypot(s.ball.x, s.ball.y);
  const last = s.path[s.path.length - 1];
  if (s.turned < 2 * Math.PI + 0.02 && Math.hypot(last[0] - s.ball.x, last[1] - s.ball.y) > Math.min(120, (landing(p.v).angle * EARTH_R) / 50)) s.path.push([s.ball.x, s.ball.y]);
  if (r <= EARTH_R) {
    s.state = 'down';
    s.path.push([s.ball.x, s.ball.y]);
    const shots = (mem.shots ??= []) as { v: number; path: Point[] }[];
    mem.shots = [...shots.filter((q) => q.v !== p.v), { v: p.v, path: s.path }].slice(-5);
  } else if (r > 11.5 * EARTH_R) s.state = 'gone';
  else if (s.turned >= 2 * Math.PI) s.state = 'round';
}

function stepDrop(s: S, p: P, dt: number): void {
  if (s.a.landed !== null && s.b.landed !== null) return;
  const things = THINGS[p.pair];
  const air = airOn(p);
  stepFall(s.a, g(p), air ? things[0].vt : Infinity, s.t, dt);
  stepFall(s.b, g(p), air ? things[1].vt : Infinity, s.t, dt);
  const n = Math.floor(s.t / FLASH(p) + 1e-9);
  s.t += dt;
  if (Math.floor(s.t / FLASH(p) + 1e-9) > n && s.flashes.length < 60) s.flashes.push([s.a.y, s.b.y]);
  if (s.t - s.trace[s.trace.length - 1][0] > 0.03) s.trace.push([s.t, s.a.landed === null ? s.a.v : 0, s.b.landed === null ? s.b.v : 0]);
}

/** Pull between the two balls, in micronewtons. */
export const force = (p: { m1: number; m2: number; r: number }) => pull(p.m1, p.m2, p.r) * 1e6;
export const escapes = (v: number) => v >= escapeSpeed(R0);
