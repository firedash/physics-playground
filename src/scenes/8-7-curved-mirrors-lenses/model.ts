import { blurAt, place, pull, type Bench } from '../../engines/rays/bench';
import { isMirror, trace, type Element, type Surface, type V2 } from '../../engines/rays/optics';
import { lerp } from '../../kit/format';

export type P = {
  view: string;
  el: string;
  /** How deeply curved, 1 to 10. */
  depth: number;
  /** Candle to mirror or lens, cm. */
  d: number;
  screen: boolean;
  /** Mirror or lens to screen (or paper), cm. */
  sx: number;
  rays: boolean;
  /** Scooter mirror: plane, concave or convex. */
  glass: string;
};
export type S = Record<string, never>;

/** A deeper curve brings light together closer by: 24.4 cm down to 10 cm. */
export const fOf = (p: P) => 26 - 1.6 * p.depth;
export const TALL = 13;

export function bench(p: P): Bench {
  const el = p.el as Element;
  const sun = p.view === 'sunlight';
  return { el, f: fOf(p), d: sun ? 1e9 : p.d, h: sun ? 0 : TALL, x: isMirror(el) ? 256 : 172, y: 98, k: 2.6, half: 62, bend: (p.depth - 1) / 9 };
}
export function look(p: P) {
  const b = bench(p);
  const q = place(b);
  const blur = blurAt(b, p.sx, 9);
  return { ...q, sharp: q.real && blur < 0.35, blur, size: Math.abs(q.m), mirror: isMirror(b.el) };
}

// ── Sunlight ──────────────────────────────────────────────────────────────

/** Half-width of the patch of light on the paper, cm. The Sun's own width keeps it from being a perfect point. */
export const spot = (p: P) => blurAt(bench(p), p.sx, 21) + 0.35;
export const gathers = (p: P) => pull(bench(p)) > 0;

// ── Scooter mirror, seen from above. Units are scene pixels. ───────────────

export const MIRROR: V2 = [66, 74];
export const EYE: V2 = [124, 74];
const HALF = 9;
/** Road users behind the scooter: place and radius. */
export const TRAFFIC: { p: V2; r: number }[] = [
  { p: [252, 76], r: 12 },
  { p: [306, 44], r: 13 },
  { p: [208, 112], r: 10 },
  { p: [196, 24], r: 9 },
  { p: [262, 134], r: 9 },
];
/** Radius of the ball the mirror is a slice of. */
export const ballOf = (p: P) => lerp(250, 40, (p.depth - 1) / 9);

export function surface(p: P): Surface {
  const [x, y] = MIRROR;
  if (p.glass === 'plane') return { id: 'm', kind: 'mirror', a: [x, y - HALF], b: [x, y + HALF] };
  const r = ballOf(p);
  const convex = p.glass === 'convex';
  return { id: 'm', kind: 'mirror', c: [convex ? x - r : x + r, y], r, mid: convex ? 0 : Math.PI, half: Math.asin(HALF / r) };
}
/** Trace sight backwards, from the eye to the mirror and out over the road. */
export function sight(p: P, k: number): V2[] {
  const s = surface(p);
  const edge: V2 = [MIRROR[0] + ('c' in s ? (p.glass === 'convex' ? -1 : 1) * (s.r - Math.sqrt(s.r ** 2 - (HALF * k) ** 2)) : 0), MIRROR[1] + HALF * k];
  return trace(EYE, [edge[0] - EYE[0], edge[1] - EYE[1]], [s], { far: 420 }).pts;
}
export interface Seen {
  i: number;
  /** Middle of its picture in the mirror, −1 to 1, and its width as a share of the mirror. */
  at: number;
  wide: number;
}
/** Which road users appear in the mirror, where, and how large. */
export function seen(p: P): Seen[] {
  const n = 160;
  const hits = TRAFFIC.map(() => [] as number[]);
  for (let j = 0; j <= n; j++) {
    const k = ((j / n) * 2 - 1) * 0.995;
    const [, a, z] = sight(p, k);
    if (!z) continue;
    const L = Math.hypot(z[0] - a[0], z[1] - a[1]);
    TRAFFIC.forEach((c, i) => {
      const off = Math.abs((c.p[0] - a[0]) * (z[1] - a[1]) - (c.p[1] - a[1]) * (z[0] - a[0])) / L;
      if (off < c.r) hits[i].push(k);
    });
  }
  return hits
    .map((h, i) => ({ i, at: (h[0] + h[h.length - 1]) / 2, wide: h.length / n }))
    .filter((q) => q.wide > 0.05);
}
/** The hollow mirror shows things upside down once the eye is beyond the point where the light meets. */
export const flipped = (p: P) => p.glass === 'concave' && EYE[0] - MIRROR[0] > ballOf(p) / 2;
