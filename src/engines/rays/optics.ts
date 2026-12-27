/**
 * 2D ray optics. Pure geometry: no drawing, no words. Works in any units and
 * with y up or down, as long as a scene sticks to one choice.
 */
export type V2 = readonly [number, number];

export const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
export const unit = (a: V2): V2 => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
export const along = (p: V2, d: V2, t: number): V2 => [p[0] + d[0] * t, p[1] + d[1] * t];

/** Mirror a unit direction in a surface with unit normal n. */
export const reflect = (d: V2, n: V2): V2 => along(d, n, -2 * dot(d, n));

/** Snell's law for a unit direction. Null means total internal reflection. */
export function refract(d: V2, n: V2, n1: number, n2: number): V2 | null {
  let c = -dot(d, n);
  let m = n;
  if (c < 0) {
    c = -c;
    m = [-n[0], -n[1]];
  }
  const k = n1 / n2;
  const s2 = k * k * (1 - c * c);
  if (s2 > 1) return null;
  const q = k * c - Math.sqrt(1 - s2);
  return unit([d[0] * k + m[0] * q, d[1] * k + m[1] * q]);
}

/** Angle of refraction in radians, or null for total internal reflection. */
export function snell(i: number, n1: number, n2: number): number | null {
  const s = (n1 / n2) * Math.sin(i);
  return s > 1 ? null : Math.asin(s);
}

interface Base {
  id: string;
  /** What the ray does here. A `glass` surface refracts, or reflects totally. */
  kind: 'mirror' | 'glass' | 'block' | 'pass';
}
export interface Segment extends Base {
  a: V2;
  b: V2;
}
export interface Circle extends Base {
  c: V2;
  r: number;
  /** Limits a mirror to an arc: only points within `half` radians of `mid` exist. */
  mid?: number;
  half?: number;
}
export type Surface = Segment | Circle;

export interface Hit {
  id: string;
  p: V2;
  /** Unit normal, on the side the ray came from. */
  n: V2;
  /** Angles from the normal, in radians. `out` is null if the ray stops here. */
  in: number;
  out: number | null;
  /** True if a `glass` surface sent the ray back. */
  total?: boolean;
  dir: V2;
}
export interface Trace {
  pts: V2[];
  hits: Hit[];
  /** Direction after the last hit. */
  dir: V2;
}

function meet(p: V2, d: V2, s: Surface): { t: number; n: V2 } | null {
  if ('a' in s) {
    const e: V2 = [s.b[0] - s.a[0], s.b[1] - s.a[1]];
    const den = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(den) < 1e-12) return null;
    const w: V2 = [s.a[0] - p[0], s.a[1] - p[1]];
    const t = (w[0] * e[1] - w[1] * e[0]) / den;
    const u = (w[0] * d[1] - w[1] * d[0]) / den;
    return t > 1e-6 && u >= 0 && u <= 1 ? { t, n: unit([-e[1], e[0]]) } : null;
  }
  const w: V2 = [p[0] - s.c[0], p[1] - s.c[1]];
  const b = dot(w, d);
  const q = b * b - dot(w, w) + s.r * s.r;
  if (q < 0) return null;
  for (const t of [-b - Math.sqrt(q), -b + Math.sqrt(q)]) {
    if (t < 1e-6) continue;
    const at = along(w, d, t);
    if (s.half !== undefined) {
      const a = Math.atan2(at[1], at[0]) - (s.mid ?? 0);
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > s.half) continue;
    }
    return { t, n: unit(at) };
  }
  return null;
}

export interface TraceOpt {
  /** Refractive index at a point just past a surface. Needed only for `glass`. */
  index?: (p: V2) => number;
  /** Length of the last stretch, after the final hit. */
  far?: number;
  max?: number;
  /** At these surfaces the ray reflects inside instead of leaving, as in a raindrop: id → which hit. */
  bounce?: (id: string, nth: number) => boolean;
}

/** Follow one ray through mirrors, blocks and glass. */
export function trace(p0: V2, d0: V2, surfaces: Surface[], o: TraceOpt = {}): Trace {
  let p = p0;
  let d = unit(d0);
  const pts: V2[] = [p];
  const hits: Hit[] = [];
  for (let k = 0; k < (o.max ?? 24); k++) {
    let best: { t: number; n: V2; s: Surface } | null = null;
    for (const s of surfaces) {
      const h = meet(p, d, s);
      if (h && (!best || h.t < best.t)) best = { ...h, s };
    }
    if (!best) break;
    const at = along(p, d, best.t);
    const n: V2 = dot(best.n, d) > 0 ? [-best.n[0], -best.n[1]] : best.n;
    const inn = Math.acos(Math.min(1, -dot(d, n)));
    const hit: Hit = { id: best.s.id, p: at, n, in: inn, out: null, dir: d };
    pts.push(at);
    hits.push(hit);
    if (best.s.kind === 'block') return { pts, hits, dir: d };
    if (best.s.kind === 'mirror') d = reflect(d, n);
    else if (best.s.kind === 'glass') {
      const back = o.bounce?.(best.s.id, hits.length);
      const q = back ? null : refract(d, n, o.index!(along(at, d, -1e-4)), o.index!(along(at, d, 1e-4)));
      hit.total = !q && !back;
      d = q ?? reflect(d, n);
    }
    hit.out = Math.acos(Math.min(1, Math.abs(dot(d, n))));
    p = at;
  }
  pts.push(along(p, d, o.far ?? 1000));
  return { pts, hits, dir: d };
}

// ── Images ────────────────────────────────────────────────────────────────

export type Element = 'concave-mirror' | 'convex-mirror' | 'convex-lens' | 'concave-lens';
export const isMirror = (e: Element) => e.endsWith('mirror');
/** NCERT sign of f: the light travels to the right, and distances to the right of the pole are positive. */
export const signedF = (e: Element, f: number) => (e === 'concave-mirror' || e === 'concave-lens' ? -f : f);

export interface Image {
  /** Signed image distance. Infinite when the object is at the focus. */
  v: number;
  /** Signed magnification: h′/h. Negative means inverted. */
  m: number;
  real: boolean;
}
/** Mirror: 1/v + 1/u = 1/f. Lens: 1/v − 1/u = 1/f. Signs as in NCERT (new Cartesian). */
export function image(e: Element, u: number, f: number): Image {
  const mirror = isMirror(e);
  const inv = mirror ? 1 / f - 1 / u : 1 / f + 1 / u;
  if (Math.abs(inv) < 1e-9) return { v: Infinity, m: Infinity, real: true };
  const v = 1 / inv;
  return { v, m: mirror ? -v / u : v / u, real: mirror ? v < 0 : v > 0 };
}

// ── Colour ────────────────────────────────────────────────────────────────

/** The seven colour names NCERT uses, with a typical wavelength in nanometres. */
export const VIBGYOR = [
  { id: 'violet', nm: 410 },
  { id: 'indigo', nm: 440 },
  { id: 'blue', nm: 470 },
  { id: 'green', nm: 530 },
  { id: 'yellow', nm: 580 },
  { id: 'orange', nm: 605 },
  { id: 'red', nm: 660 },
] as const;

/** Cauchy's formula n = A + B/λ² (λ in µm) for crown glass and water. */
export const crown = (nm: number) => 1.5046 + 0.0042 / (nm / 1000) ** 2;
export const water = (nm: number) => 1.324 + 0.0031 / (nm / 1000) ** 2;
/** Widen the spread of colours about yellow light, so it can be seen in a small picture. */
export const spread = (n: (nm: number) => number, nm: number, k: number) => n(580) + (n(nm) - n(580)) * k;

/** Rough screen colour of a single wavelength, each channel 0 to 1. */
export function rgb(nm: number): [number, number, number] {
  const up = (a: number, b: number) => Math.max(0, Math.min(1, (nm - a) / (b - a)));
  const down = (a: number, b: number) => 1 - up(a, b);
  const edge = 0.45 + 0.55 * Math.min(up(390, 425), down(680, 740));
  const r = nm < 490 ? 0.62 * down(395, 455) : up(510, 582);
  const g = nm < 560 ? up(440, 500) : down(582, 640);
  const b = nm < 480 ? 1 : down(490, 512);
  return [r * edge, g * edge, b * edge];
}
export const css = (c: readonly number[], a = 1) => `rgba(${c.map((x) => Math.round(255 * Math.max(0, Math.min(1, x)))).join(',')},${a})`;
