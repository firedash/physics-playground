import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { image, isMirror, signedF, type Element, type V2 } from './optics';

/**
 * The optics bench shared by 8-7 and 10-1. Distances are in cm along the bench,
 * measured as plain lengths: `d` object to element, `s` element to screen.
 * Light starts towards the right. After a mirror it comes back to the left.
 */
export interface Bench {
  el: Element;
  /** Focal length as a plain length, cm. */
  f: number;
  d: number;
  /** Object height, cm. */
  h: number;
  /** Pole or optical centre, and the axis, in scene pixels. */
  x: number;
  y: number;
  /** Scene pixels per cm, both ways. */
  k: number;
  /** Half height of the element, scene pixels. */
  half: number;
  /** How strongly the element is drawn curved, 0 to 1. */
  bend: number;
}

/** Positive focal length if the element brings light together, negative if it spreads it. */
export const pull = (b: Pick<Bench, 'el' | 'f'>) => (b.el === 'concave-mirror' || b.el === 'convex-lens' ? b.f : -b.f);
/** Which way light travels after the element: on, or back. */
export const way = (b: Pick<Bench, 'el'>) => (isMirror(b.el) ? -1 : 1);

/** Where the image is, as a length along the light's path after the element (negative = behind), and its size. */
export function place(b: Pick<Bench, 'el' | 'f' | 'd'>) {
  const q = image(b.el, -b.d, signedF(b.el, b.f));
  return { ...q, w: q.v * way(b) };
}

export type Kind = 'parallel' | 'centre' | 'focus';
/** Height (cm) at which a guide ray from the object's tip meets the element. */
export function aim(b: Bench, kind: Kind): number {
  if (kind === 'parallel') return b.h;
  if (kind === 'centre') return 0;
  return Math.abs(pull(b) - b.d) < 1e-6 ? Infinity : (b.h * pull(b)) / (pull(b) - b.d);
}

/** x of the drawn surface at a height above the axis, in pixels. Mirrors are drawn as a gentle arc. */
export function face(b: Bench, py: number): number {
  const sag = (3 + 13 * b.bend) * (py / b.half) ** 2;
  return b.x + (b.el === 'concave-mirror' ? -sag : b.el === 'convex-mirror' ? sag : 0);
}

/** One ray from the tip through height q (cm): the way in, the way out, and the dashed line back to a virtual image. */
export function bendRay(b: Bench, q: number, far = 420) {
  const { w, m, real } = place(b);
  const x0 = face(b, q * b.k);
  const y0 = b.y - q * b.k;
  // Pixels down per pixel along: straight for the image point, or away from it if the image is virtual.
  const run = way(b) * (b.x + way(b) * w * b.k - x0);
  const slope = Number.isFinite(w) ? (b.y - m * b.h * b.k - y0) / run : (b.h - q) / b.d + q / pull(b);
  const at = (s: number): V2 => [x0 + way(b) * s, y0 + slope * s];
  return {
    into: [[b.x - b.d * b.k, b.y - b.h * b.k], [x0, b.y - q * b.k]] as V2[],
    out: [at(0), at(far)] as V2[],
    back: real ? null : ([at(0), at(Math.max(-far, run))] as V2[]),
  };
}

/** Blur radius (cm) of a point on a screen `s` cm after the element, for an opening of half-width `a` cm. */
export const blurAt = (b: Bench, s: number, a: number) => a * Math.abs(1 - s / place(b).w);
/** Magnification of the patch on a screen at `s`: set by the straight ray through the centre. */
export const sizeAt = (b: Bench, s: number) => -s / b.d;

export function drawElement(g: Pen, b: Bench): void {
  const { x, y, half: H } = b;
  const side = (dir: number, sag: number, off: number): V2[] => {
    const pts: V2[] = [];
    for (let i = -10; i <= 10; i++) pts.push([x + dir * (off - sag * (i / 10) ** 2), y + (H * i) / 10]);
    return pts;
  };
  if (isMirror(b.el)) {
    const pts: V2[] = [];
    for (let i = -12; i <= 12; i++) pts.push([face(b, (H * i) / 12), y + (H * i) / 12]);
    for (const [px, py] of pts.slice(0, -1)) g.line(px + 2, py + 5, px + 9, py - 1, { color: C.faint, width: 1.2 });
    g.path(pts, { color: C.metalDark, width: 4 });
    g.path(pts.map(([px, py]) => [px - 1.5, py] as V2), { color: '#dff1fa', width: 1.4 });
    return;
  }
  const t = 4 + 11 * b.bend;
  const [r, l] = b.el === 'convex-lens' ? [side(1, t, t), side(-1, t, t)] : [side(1, -t, 2.5), side(-1, -t, 2.5)];
  g.path([...r, ...l.reverse()], { fill: C.glass, color: C.blue, width: 1.6, closed: true, alpha: 0.9 });
}

/** Principal axis with F and C (or 2F) marks. */
export function drawAxis(g: Pen, b: Bench, o: { marks: boolean; w: number }): void {
  g.line(0, b.y, o.w, b.y, { color: C.soft, width: 1 });
  if (!o.marks) return;
  const both = !isMirror(b.el);
  for (const n of [1, 2]) {
    for (const dir of both ? [-1, 1] : [b.el === 'concave-mirror' ? -1 : 1]) {
      const x = b.x + dir * n * b.f * b.k;
      if (x < 8 || x > o.w - 8) continue;
      g.circle(x, b.y, 3, { fill: C.ink });
      g.text(x, b.y + 11, n === 1 ? 'F' : both ? '2F' : 'C', { size: 11, align: 'center', weight: 'bold' });
    }
  }
}

export const RAY = { parallel: C.ray, centre: C.blue, focus: C.purple } as const;
/** Draw a ray with light flowing along it. A card stops it before the element if `stop` is set. */
export function drawRay(g: Pen, b: Bench, q: number, o: { color: string; clock: number; width?: number; stop?: boolean; tag?: string; alpha?: number }): void {
  if (!Number.isFinite(q) || Math.abs(q * b.k) > b.half) return;
  const r = bendRay(b, q);
  const style = { color: o.color, width: o.width ?? 2, alpha: o.alpha };
  if (o.stop) {
    const [a, z] = r.into;
    const k = 1 - 9 / Math.max(10, z[0] - a[0]);
    g.ray([a, [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k]], { ...style, clock: o.clock });
    return;
  }
  g.ray([...r.into, r.out[1]], { ...style, clock: o.clock });
  if (r.back) g.path(r.back, { ...style, width: 1.4, dash: [5, 4] });
  if (o.tag) {
    const [a, z] = r.into;
    const k = o.tag === '1' ? 0.52 : o.tag === '2' ? 0.66 : 0.4;
    const px = a[0] + (z[0] - a[0]) * k;
    const py = a[1] + (z[1] - a[1]) * k;
    g.circle(px, py, 7, { fill: C.paper, color: o.color, width: 1.5 });
    g.text(px, py + 0.5, o.tag, { size: 10, align: 'center', weight: 'bold', color: o.color });
  }
}

/** Paper screen standing on the bench, seen from the side. */
export function drawScreen(g: Pen, x: number, y: number, half: number): void {
  g.rect(x - 2.5, y - half, 5, half * 2, { fill: C.paper, color: C.ink, width: 1.4, r: 1 });
  g.rect(x - 9, y + half, 18, 4, { fill: C.metalDark, r: 2 });
}

/** Arrow used as object and image in 10-1. Dashed and pale when it is only virtual. */
export function arrowThing(g: Pen, x: number, y: number, h: number, color: string, solid = true): void {
  const s = Math.sign(h);
  const tip = Math.min(9, Math.abs(h) * 0.6);
  g.line(x, y, x, y - h + s * tip * 0.8, { color, width: 3.4, dash: solid ? undefined : [4, 3] });
  g.path([[x, y - h], [x - tip * 0.6, y - h + s * tip], [x + tip * 0.6, y - h + s * tip]], solid ? { fill: color, closed: true } : { fill: C.paper, color, width: 1.6, closed: true });
}

/**
 * Draw something out of focus: many copies spread over a disc of radius r, which
 * is what a lens does to each point of a picture.
 */
export function blurred(g: Pen, r: number, fn: () => void, strength = 1): void {
  if (r < 0.4) return g.fade(strength, fn);
  const n = 26;
  const a = clamp(0.34 / (1 + r * 0.32), 0.035, 0.3) * strength;
  for (let i = 0; i < n; i++) {
    const q = r * Math.sqrt((i + 0.5) / n);
    const th = i * 2.39996;
    g.at(Math.cos(th) * q, Math.sin(th) * q, () => g.fade(a, fn));
  }
}

/** A signed length drawn from the pole as NCERT does: right is +, left is −. */
export function signArrow(g: Pen, x: number, y: number, to: number, label: string, color: string, w: number): void {
  const end = clamp(to, 4, w - 4);
  g.arrow(x, y, end - x, 0, { color, width: 2, head: 7 });
  const tw = g.measure(label, 11, 'bold') / 2 + 6;
  const mid = (x + end) / 2;
  const px = Math.abs(end - x) > tw * 2 + 14 ? mid : end + Math.sign(end - x) * (tw + 2);
  g.text(clamp(px, tw, w - tw), y, label, { size: 11, align: 'center', color, weight: 'bold', bg: C.paper });
}
export const cm = (v: number) => (Number.isFinite(v) ? `${v > 0 ? '+' : ''}${fmt(v, 1)} cm` : '∞');

/**
 * Where to name the object and its image so that neither name sits on a ray or on the other.
 * A real image hangs below the axis: its name goes beside the tip, on the side the rays have left.
 * A virtual one stands on the axis: its name goes under its foot.
 */
export function names(b: Bench, floor: number): { object: V2; image: V2 } {
  const { w, m, real } = place(b);
  const ox = b.x - b.d * b.k;
  const ix = b.x + way(b) * w * b.k;
  const over = b.y - b.h * b.k - 21;
  if (real) return { object: [ox, over], image: [ix - way(b) * 28, Math.min(floor - 9, b.y - m * b.h * b.k + 12)] };
  if (b.el === 'convex-mirror') return { object: [ox - 20, b.y + 27], image: [ix + 10, b.y + 27] };
  return { object: [ox + (b.el === 'convex-lens' ? 18 : -18), over], image: [ix, b.y + 27] };
}
