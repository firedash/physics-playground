import { rad } from '../../kit/format';
import { snell, trace, type Surface, type V2 } from '../../engines/rays/optics';

export type P = {
  view: string;
  top: string;
  low: string;
  /** Angle of incidence, degrees. */
  i: number;
  fronts: boolean;
  dial: boolean;
  /** Slab thickness, cm. */
  thick: number;
  thing: string;
  /** How full the bucket is, per cent. */
  fill: number;
  ex: number;
  ey: number;
};
export type S = Record<string, never>;

export const N: Record<string, number> = { air: 1, water: 1.33, glass: 1.5, diamond: 2.42, mystery: 1.47 };
/** Speed of light, in 10⁸ m/s. */
export const speed = (m: string) => 3 / N[m];

/** Angle of refraction in radians, or null if all the light is reflected. */
export const bend = (p: P) => snell(rad(p.i), N[p.top], N[p.low]);

// ── Slab in air ───────────────────────────────────────────────────────────
/** Sideways shift of the ray, cm. */
export function shift(p: P): number {
  const i = rad(p.i);
  const r = snell(i, 1, N[p.low])!;
  return (p.thick * Math.sin(i - r)) / Math.cos(r);
}
/** The ray through a slab whose top is at y = 0, `t` thick, entering at the origin. */
export function throughSlab(p: P, t: number, far: number): V2[] {
  const d: V2 = [Math.sin(rad(p.i)), Math.cos(rad(p.i))];
  const faces: Surface[] = [0, t].map((y) => ({ id: String(y), kind: 'glass', a: [-9999, y], b: [9999, y] }));
  return trace([-d[0] * far, -d[1] * far], d, faces, { far, index: (q) => (q[1] > 0 && q[1] < t ? N[p.low] : 1) }).pts;
}

// ── Coin in a bucket. Scene pixels, y down. ────────────────────────────────
export const BUCKET = { left: 62, right: 220, rim: 142, floor: 262 };
export const COIN = { x: 100, r: 13 };
export const EYE = { x: 318, y: 62 };
const DEEP = 112;
export const surfaceY = (p: P) => BUCKET.floor - (DEEP * p.fill) / 100;

/** Where light from an underwater point leaves the water on its way to the eye. */
export function exit(p: P, x: number, y: number): V2 {
  const w = surfaceY(p);
  if (y <= w) return [x, y];
  let a = x;
  let b = p.ex;
  for (let k = 0; k < 50; k++) {
    const m = (a + b) / 2;
    const inWater = (m - x) / Math.hypot(m - x, y - w);
    const inAir = (p.ex - m) / Math.hypot(p.ex - m, w - p.ey);
    if (N.water * inWater < inAir) a = m;
    else b = m;
  }
  return [(a + b) / 2, w];
}
/** Does the light get past the rim? */
export function clears(p: P, x: number, y = BUCKET.floor): boolean {
  const [sx, sy] = exit(p, x, y);
  const yAtRim = sy + ((BUCKET.right - sx) / (p.ex - sx)) * (p.ey - sy);
  return yAtRim < BUCKET.rim;
}
/** Where the point seems to be: straight above it, on the line the eye traces back. */
export function seems(p: P, x: number, y: number): V2 {
  const [sx, sy] = exit(p, x, y);
  return y <= sy || sx - x < 1e-6 ? [x, y] : [x, sy + ((p.ey - sy) / (p.ex - sx)) * (x - sx)];
}
export const coinSeen = (p: P): 'none' | 'part' | 'all' => {
  const near = clears(p, COIN.x + COIN.r);
  const far = clears(p, COIN.x - COIN.r);
  return near ? 'all' : far ? 'part' : 'none';
};
