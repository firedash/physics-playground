import { collide } from '../../engines/mechanics/collision';
import { drive, type Mover } from '../../engines/mechanics/kinematics';

export type P = {
  view: string;
  demo: string;
  u: number;
  mu: number;
  bu: number;
  F: number;
  m: number;
  ma: number;
  mb: number;
  push: number;
  /** The student's guesses, set with markers on the canvas (m/s). */
  ga: number;
  gb: number;
  gv: number;
  m1: number;
  u1: number;
  m2: number;
  u2: number;
  kind: string;
};

export const G = 9.8;
export const BRAKE = -4;
export const GO = 2.5;
/** How far the loose ball can roll from the middle of the bus, m. */
export const ROOM = 2.7;
export const PUSH_TIME = 0.5;
/** Length of a second-law run, s. */
export const RUN = 8;
export const CART = 0.9;
/** Half the width of the ice and of the collision track, m. */
export const EDGE = 4.1;

export interface S {
  n: number;
  t: number;
  over: boolean;
  /** t, first line, second line of the velocity–time graph. */
  log: [number, number, number][];
  car: Mover;
  /** Same push and friction from the start of this run. */
  pure: boolean;
  slides: { mu: number; d: number }[];
  mode: 'cruise' | 'brake' | 'go';
  ball: { r: number; v: number };
  lean: { th: number; w: number };
  /** Third law and momentum wait for the button, so that a guess can come first. */
  go: boolean;
  a: Mover;
  b: Mover;
  guess: { a: number; b: number; v: number };
  hit: boolean;
  hitAt: number;
}

const COLLIDE = { a: -3, b: 1 };
export function init(p: P, mem: Record<string, any>): S {
  const bus = p.view === 'first' && p.demo === 'bus';
  const v = p.view === 'second' ? 0 : bus ? p.bu : p.u;
  const m = p.view === 'momentum';
  return {
    n: 0,
    t: 0,
    over: false,
    log: [[0, v, v]],
    car: { x: 0, v },
    pure: true,
    slides: (mem.slides ??= []),
    mode: 'cruise',
    ball: { r: 0, v },
    lean: { th: 0, w: 0 },
    go: false,
    a: m ? { x: COLLIDE.a, v: p.u1 } : { x: -0.5, v: 0 },
    b: m ? { x: COLLIDE.b, v: p.u2 } : { x: 0.5, v: 0 },
    guess: { a: 0, b: 0, v: 0 },
    hit: false,
    hitAt: 0,
  };
}

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  if (s.over || ((p.view === 'third' || p.view === 'momentum') && !s.go)) return;
  s.n++;
  s.t = s.n * dt;
  if (p.view === 'first' && p.demo === 'puck') {
    // Friction μmg against the motion, so a = −μg whatever the mass.
    const moving = s.car.v > 0;
    drive(s.car, -p.mu * G, dt);
    if (moving && s.car.v === 0 && s.pure) {
      const all = (mem.slides as S['slides']).filter((q) => q.mu !== p.mu);
      mem.slides = s.slides = [...all, { mu: p.mu, d: s.car.x }].slice(-4);
    }
  } else if (p.view === 'first') {
    const v0 = s.car.v;
    if (s.mode !== 'cruise') {
      drive(s.car, s.mode === 'brake' ? BRAKE : GO, dt, p.bu);
      if (s.car.v === (s.mode === 'brake' ? 0 : p.bu)) s.mode = 'cruise';
    } else s.car.x += s.car.v * dt;
    const a = (s.car.v - v0) / dt;
    // The ball rolls freely: no push on it until it meets a wall.
    s.ball.r += (s.ball.v - s.car.v) * dt;
    if (Math.abs(s.ball.r) >= ROOM && s.ball.r * (s.ball.v - s.car.v) > 0) {
      s.ball.r = Math.sign(s.ball.r) * ROOM;
      s.ball.v = s.car.v;
    }
    // Feet go with the bus, the body does not: an upright rod held by springy legs.
    s.lean.w += (-a - 16 * s.lean.th - 3.2 * s.lean.w) * dt;
    s.lean.th += s.lean.w * dt;
  } else if (p.view === 'second') {
    drive(s.car, p.F / p.m, dt);
    if (s.t >= RUN - 1e-9) s.over = true;
  } else if (p.view === 'third') {
    const on = s.t <= PUSH_TIME + 1e-9;
    const f = on ? p.push : 0;
    const go = (q: Mover, a: number) => {
      q.x += q.v * dt + 0.5 * a * dt * dt;
      q.v += a * dt;
    };
    go(s.a, -f / p.ma);
    go(s.b, f / p.mb);
    if (Math.max(-s.a.x, s.b.x) >= EDGE) s.over = true;
  } else {
    s.a.x += s.a.v * dt;
    s.b.x += s.b.v * dt;
    if (!s.hit && s.b.x - s.a.x <= CART && s.a.v > s.b.v) {
      s.hit = true;
      s.hitAt = s.t;
      [s.a.v, s.b.v] = collide(p.m1, s.a.v, p.m2, s.b.v, p.kind === 'sticky' ? 0 : 1);
      if (p.kind === 'sticky') s.b.x = s.a.x + CART;
    }
    const out = (x: number) => Math.abs(x) >= EDGE;
    if ((s.hit && s.t - s.hitAt > 4) || (!s.hit && s.t > 6) || out(s.a.x) || out(s.b.x)) s.over = true;
  }
  if (p.view !== 'third' && s.n % 12 === 0) {
    s.log.push([s.t, s.car.v, p.view === 'first' ? s.ball.v : 0]);
    if (s.log.length > 220) s.log.shift();
  }
}

export const momentum = (s: S, p: P) => ({ a: p.m1 * s.a.v, b: p.m2 * s.b.v, a0: p.m1 * p.u1, b0: p.m2 * p.u2 });
