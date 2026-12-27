import { TAU } from '../../kit/format';

/** Motion round a circle centred on the origin. Metres, y up, angles in radians anticlockwise from +x. */
export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Position and velocity at angle `phi`; the velocity is always at right angles to the radius. */
export const onCircle = (phi: number, r: number, v: number): Body => ({
  x: r * Math.cos(phi),
  y: r * Math.sin(phi),
  vx: -v * Math.sin(phi),
  vy: v * Math.cos(phi),
});

/** Acceleration towards the centre, a = v²/r. */
export const inward = (v: number, r: number) => (v * v) / r;
export const lapTime = (v: number, r: number) => (TAU * r) / v;

/** Angle at which a stone on a circle must be let go to fly through (x, y), moving anticlockwise. */
export function releaseAngle(x: number, y: number, r: number): number {
  return Math.atan2(y, x) - Math.acos(r / Math.hypot(x, y));
}
