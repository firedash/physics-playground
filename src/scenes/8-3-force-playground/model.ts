import { clamp } from '../../kit/format';
import { frictionOn, stepSliding, type Grip, type Sliding } from '../../engines/mechanics/friction';

export type P = {
  view: string;
  /** Push on the crate in newtons, to the right if positive. */
  push: number;
  surface: string;
  updown: boolean;
  /** Tug of war: people in each team, and the pull of each person in newtons. */
  nl: number;
  fl: number;
  nr: number;
  fr: number;
  what: string;
  rubbed: boolean;
};

export const MASS = 20;
export const G = 9.8;
export const WEIGHT = MASS * G;
/** Friction on the 20 kg crate. */
export const GRIP: Record<string, Grip> = {
  ice: { start: 10, slide: 5 },
  tile: { start: 80, slide: 60 },
  mud: { start: 120, slide: 100 },
  sand: { start: 150, slide: 120 },
};
/** The person pushing cannot run faster than this, m/s. */
export const RUN = 6;
const PERSON = 40;
/** The ribbon must move this far for a win, m. */
export const WIN = 1;

// The third view is measured in scene pixels.
/** Table top: high for the magnet, to leave room for its graph. */
export const DESK = 150;
export const TABLE = 268;
export const PIN = { len: 40, reach: 80, x: 262 };
export const BALLOON = { r: 40, reach: 84 };
export const MANGO = { x: 214, y: 106, floor: 290, perM: 46 };
const BITS = [-46, -30, -15, 0, 14, 31, 47];

export interface S {
  t: number;
  crate: Sliding;
  /** The crate got away from the person; they catch up a moment after it stops. */
  away: boolean;
  wait: number;
  /** Seconds of steady motion while being pushed. */
  steady: number;
  /** Set by a “Show me” button, so that watching the answer earns no star. */
  demo: boolean;
  trace: [number, number][];
  rope: Sliding;
  won: -1 | 0 | 1;
  magnet: { x: number };
  pin: { x: number; v: number; stuck: boolean };
  balloon: { x: number; y: number };
  bits: { x: number; y: number; vx: number; vy: number; stuck: number | null }[];
  mango: { y: number; v: number; state: 'hang' | 'fall' | 'ground' };
}

export function init(): S {
  return {
    t: 0,
    crate: { x: 0, v: 0 },
    away: false,
    wait: 0,
    steady: 0,
    demo: false,
    trace: [[0, 0]],
    rope: { x: 0, v: 0 },
    won: 0,
    magnet: { x: 62 },
    pin: { x: PIN.x, v: 0, stuck: false },
    balloon: { x: 180, y: 112 },
    bits: BITS.map((dx) => ({ x: 180 + dx, y: TABLE - 2, vx: 0, vy: 0, stuck: null })),
    mango: { y: MANGO.y, v: 0, state: 'hang' },
  };
}

export function crateForces(s: S, p: P) {
  const push = s.away ? 0 : p.push;
  const friction = frictionOn(s.crate.v, push, GRIP[p.surface]);
  return { push, friction, net: push + friction };
}
export const pulls = (p: P) => ({ left: p.nl * p.fl, right: p.nr * p.fr, net: p.nr * p.fr - p.nl * p.fl });

/** Magnet's pull on the pin, as a multiple of what is needed to make it slide. Falls off as 1/d⁴. */
export const pullAt = (gap: number) => (PIN.reach / Math.max(12, gap)) ** 4;
export const gapOf = (s: S) => Math.max(0, s.pin.x - PIN.len / 2 - s.magnet.x - 50);
export const magnetPull = (s: S) => pullAt(gapOf(s));
/** Balloon's pull on one paper bit, as a multiple of its weight. Falls off as 1/r⁵ from the centre. */
export function balloonPull(s: S, p: P, b: { x: number; y: number }) {
  const dx = s.balloon.x - b.x;
  const dy = s.balloon.y - b.y;
  const r = Math.max(BALLOON.r, Math.hypot(dx, dy));
  const f = p.rubbed ? (BALLOON.reach / r) ** 5 : 0;
  return { f, x: (f * dx) / r, y: (f * dy) / r };
}

export function step(s: S, p: P, dt: number): void {
  s.t += dt;
  if (p.view === 'crate') {
    const { push, net } = crateForces(s, p);
    stepSliding(s.crate, MASS, push, GRIP[p.surface], dt);
    if (!s.away && p.push * s.crate.v > 0 && Math.abs(s.crate.v) > RUN) s.away = true;
    s.wait = s.away && s.crate.v === 0 ? s.wait + dt : 0;
    if (s.wait > 1) s.away = false;
    s.steady = Math.abs(net) < 0.01 && Math.abs(s.crate.v) > 0.3 && push !== 0 ? s.steady + dt : 0;
    if (s.t - s.trace[s.trace.length - 1][0] >= 0.05) {
      s.trace.push([s.t, Math.abs(s.crate.v)]);
      if (s.trace.length > 260) s.trace.shift();
    }
  } else if (p.view === 'tug') {
    if (s.won) return;
    stepSliding(s.rope, (p.nl + p.nr) * PERSON, pulls(p).net, { start: 0, slide: 0 }, dt);
    if (Math.abs(s.rope.x) >= WIN) s.won = s.rope.x > 0 ? 1 : -1;
  } else if (p.what === 'magnet') {
    const end = s.magnet.x + 50 + PIN.len / 2;
    if (s.pin.stuck) s.pin.x = end;
    else {
      // Friction limit 0.3 mg, sliding friction a little less; 1 cm is 20 px.
      const f = magnetPull(s);
      const go = s.pin.v < 0 || f > 1;
      if (go) s.pin.v -= 0.3 * 980 * 20 * (Math.min(f, 30) - 0.8) * dt;
      if (s.pin.v > 0) s.pin.v = 0;
      s.pin.x += s.pin.v * dt;
      if (s.pin.x <= end) Object.assign(s.pin, { x: end, v: 0, stuck: true });
    }
  } else if (p.what === 'balloon') {
    for (const b of s.bits) {
      const hold = BALLOON.r + 3;
      if (b.stuck !== null) {
        if (p.rubbed) {
          b.x = s.balloon.x + Math.cos(b.stuck) * hold;
          b.y = s.balloon.y + Math.sin(b.stuck) * hold;
          continue;
        }
        b.stuck = null;
      }
      const f = balloonPull(s, p, b);
      // 4 px is 1 cm. Paper flutters: air holds it to about 1 m/s.
      const g = 3920;
      b.vx += (g * f.x - 9.8 * b.vx) * dt;
      b.vy += (g * (f.y + 1) - 9.8 * b.vy) * dt;
      if (b.y >= TABLE - 2 && b.vy > 0) b.vx = b.vy = 0;
      b.x += b.vx * dt;
      b.y = Math.min(TABLE - 2, b.y + b.vy * dt);
      if (p.rubbed && Math.hypot(b.x - s.balloon.x, b.y - s.balloon.y) <= hold) b.stuck = Math.atan2(b.y - s.balloon.y, b.x - s.balloon.x);
    }
  } else if (s.mango.state === 'fall') {
    s.mango.v += G * dt;
    s.mango.y += s.mango.v * MANGO.perM * dt;
    if (s.mango.y >= MANGO.floor - 11) Object.assign(s.mango, { y: MANGO.floor - 11, v: 0, state: 'ground' });
  }
}

export const moveMagnet = (s: S, x: number) => void (s.magnet.x = clamp(x, 52, s.pin.stuck ? 250 : Math.min(250, s.pin.x - PIN.len / 2 - 50)));
export const moveBalloon = (s: S, x: number, y: number) => void (s.balloon = { x: clamp(x, 60, 300), y: clamp(y, 104, TABLE - BALLOON.r - 4) });
export const dropMango = (s: S) => {
  if (s.mango.state === 'ground') s.mango = { y: MANGO.y, v: 0, state: 'hang' };
  else s.mango.state = 'fall';
};
