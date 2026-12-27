import { bob, DENSITY, floatDepth, type Body } from '../../engines/fluids-heat/float';
import { clamp, rad } from '../../kit/format';

export type P = {
  view: string;
  item: string;
  size: number;
  liquid: string;
  shape: number;
  marbles: number;
  world: string;
  mass: number;
  std: number;
  arrows: boolean;
};

/** N per kg on each world. */
export const G: Record<string, number> = { earth: 9.8, moon: 1.62, mars: 3.71, jupiter: 24.8 };
/** Tanks: width and liquid depth in cm, floor area in cm². */
export const TANKS = { tank: { w: 40, fill: 22, area: 1000 }, clay: { w: 26, fill: 11, area: 600 } };
export const CLAY = { volume: 100, mass: 160 };
export const MARBLE = { d: 2.5, volume: 8.2, mass: 20 };
const EGG = { tall: 4.6, volume: 58 };

export interface S {
  t: number;
  body: Body;
  surface: number;
  share: number;
  /** Water has come over the rim of the boat. */
  flooded: boolean;
  /** Seconds the boat has carried its marbles. */
  held: number;
  /** The egg has rested on the bottom of plain water. */
  eggSank: boolean;
  /** Reading of the spring balance in newtons, still bobbing. */
  pull: number;
  pullV: number;
  tilt: number;
  tiltV: number;
}

/** Outside width, height and wall of the boat that 100 cm³ of clay makes; `s` runs from 0 (lump) to 1 (wide boat). */
export function hull(shape: number) {
  const s = shape / 100;
  const w = Math.cbrt(CLAY.volume) + 7.4 * s;
  const h = Math.cbrt(CLAY.volume) - 0.4 * s;
  let lo = 0;
  let hi = Math.min(w / 2, h);
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    if (w * w * h - (w - 2 * t) ** 2 * (h - t) < CLAY.volume) lo = t;
    else hi = t;
  }
  return { w, h, wall: hi, volume: w * w * h };
}

/** What is in the tank now: mass (g), volume (cm³) and height (cm). */
/** Thin enough walls and a wide enough middle to hold anything: a boat, not a lump. */
export const hollow = (shape: number): boolean => {
  const b = hull(shape);
  return b.w - 2 * b.wall > 0.6;
};

export function thing(p: P, flooded = false) {
  if (p.view === 'clay') {
    const b = hull(p.shape);
    const mass = CLAY.mass + p.marbles * MARBLE.mass;
    return { mass, volume: flooded ? CLAY.volume + p.marbles * MARBLE.volume : b.volume, tall: b.h, round: false };
  }
  if (p.item === 'egg') return { mass: EGG.volume * DENSITY.egg, volume: EGG.volume, tall: EGG.tall, round: true };
  return { mass: p.size ** 3 * DENSITY[p.item], volume: p.size ** 3, tall: p.size, round: false };
}

export function init(p: P): S {
  const { fill } = TANKS[p.view === 'clay' ? 'clay' : 'tank'];
  const b = thing(p);
  // Boats are lowered gently to where they will float; blocks are let go just above the surface.
  const rest = p.view === 'clay' ? floatDepth(b.mass, b.volume, b.tall, DENSITY[p.liquid]) : null;
  const y = rest === null ? fill + (p.view === 'clay' ? 0 : 3) : fill - rest + 0.4;
  return { t: 0, body: { y, v: 0 }, surface: fill, share: 0, flooded: false, held: 0, eggSank: false, pull: 0, pullV: 0, tilt: 0, tiltV: 0 };
}

export const weight = (p: P) => p.mass * G[p.world];
/** The beam's own low centre of gravity brings it to rest, so its angle depends on the masses, not on gravity. */
export const restTilt = (p: P) => clamp(Math.atan(0.35 * (p.mass - p.std)), rad(-15), rad(15));

export function step(s: S, p: P, dt: number, mem: Record<string, any>): void {
  s.t += dt;
  if (p.view === 'worlds') {
    s.pullV += (70 * (weight(p) - s.pull) - 7 * s.pullV) * dt;
    s.pull += s.pullV * dt;
    s.tiltV += (2.2 * G[p.world] * (restTilt(p) - s.tilt) - 3 * s.tiltV) * dt;
    s.tilt += s.tiltV * dt;
    if (steady(s, p)) (mem.worlds ??= {})[p.world] = p.mass;
    return;
  }
  const tank = TANKS[p.view === 'clay' ? 'clay' : 'tank'];
  const b = thing(p, s.flooded);
  const r = bob(s.body, { ...b, liquid: DENSITY[p.liquid], area: tank.area, fill: tank.fill, g: 9.8 }, dt);
  s.surface = r.surface;
  s.share = r.share;
  if (p.view === 'clay') {
    if (!s.flooded && r.surface - s.body.y >= b.tall - 0.02) s.flooded = true;
    s.held = !s.flooded && s.share > 0 && s.t > 0.3 ? s.held + dt : 0;
  } else if (p.item === 'egg' && p.liquid === 'water' && s.body.y === 0) s.eggSank = true;
}

export const steady = (s: S, p: P) => Math.abs(s.pull - weight(p)) < 0.4 && Math.abs(s.pullV) < 0.5;
export const sunk = (s: S) => s.body.y < 0.01 && s.t > 0.3;
/** Weight and upward push on the thing in the tank, in newtons. */
export function forces(s: S, p: P) {
  const b = thing(p, s.flooded);
  return { weight: (b.mass / 1000) * 9.8, push: ((s.share * b.volume * DENSITY[p.liquid]) / 1000) * 9.8 };
}
