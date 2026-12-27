/** Three-dimensional drawing helpers: a camera and two modelled hands, so left and right can never be mixed up. */
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { cross, type V3 } from './field';

/** Turns a point (x right, y up, z towards the reader) into scene pixels and a depth (larger is nearer). */
export type Camera = (p: V3) => [x: number, y: number, depth: number];
/** Parallel view from `yaw` to the side and `pitch` above, in radians. */
export function camera(cx: number, cy: number, scale: number, yaw: number, pitch: number): Camera {
  const [cs, sn, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return ([x, y, z]) => {
    const u = x * cs + z * sn;
    const w = -x * sn + z * cs;
    return [cx + scale * u, cy - scale * (y * cp - w * sp), y * sp + w * cp];
  };
}

/** Something to draw at a depth; sort by depth to get the overlaps right. */
export interface Part {
  depth: number;
  draw: (g: Pen) => void;
}
export const drawParts = (g: Pen, parts: Part[]) => [...parts].sort((a, b) => a.depth - b.depth).forEach((p) => p.draw(g));

const EDGE = mix(C.skin, C.ink, 0.55);
/** Rounded limbs that share one outline. Coordinates are in hand units, about 1 cm. */
function limbs(cam: Camera, scale: number, lines: { pts: V3[]; w: number }[], fill: string = C.skin): Part {
  const seen = lines.map((l) => ({ w: l.w * scale, pts: l.pts.map(cam) }));
  const all = seen.flatMap((l) => l.pts);
  return {
    depth: all.reduce((s, p) => s + p[2], 0) / all.length,
    draw(g) {
      for (const pass of [0, 1]) {
        for (const l of seen) g.path(l.pts.map((p) => [p[0], p[1]] as const), { color: pass ? fill : EDGE, width: l.w + (pass ? 0 : 2.4) });
      }
    },
  };
}
const sum = (o: V3, ...vs: [V3, number][]): V3 => vs.reduce<V3>((a, [v, k]) => [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k], o);

/**
 * Left hand in Fleming's pose: forefinger along the field, middle finger along the current. The thumb is worked
 * out as current × field, and the palm faces the middle finger, which is only true of a left hand.
 * Returns the parts and the three fingertips, for labels.
 */
export function flemingHand(cam: Camera, scale: number, at: V3, field: V3, current: V3): { parts: Part[]; tips: { field: V3; current: V3; push: V3 } } {
  const [f, m] = [field, current];
  const t = cross(m, f);
  const P = (a: number, b: number, c: number): V3 => sum(at, [f, a * scale], [m, b * scale], [t, c * scale]);
  const tips = { field: P(7.6, 0, 0), current: P(1.6, 6.4, -1.9), push: P(-3.2, 0.9, 6.2) };
  const L = (w: number, ...pts: V3[]) => limbs(cam, scale, [{ pts, w }]);
  const palm = limbs(cam, scale, [
    { pts: [P(0, 0, 0), P(-6.5, 0, -1.4)], w: 2 },
    { pts: [P(0, 0, -1.9), P(-6.5, 0, -2.2)], w: 2.1 },
    { pts: [P(0, 0, -3.7), P(-6.5, 0, -3)], w: 2.1 },
    { pts: [P(-0.3, 0, -5.3), P(-6.5, 0, -3.8)], w: 2 },
    { pts: [P(-3.6, 0, -1.6), P(-10, 0, -2.6)], w: 3.4 },
  ]);
  const sleeve = limbs(cam, scale, [{ pts: [P(-9.6, 0, -2.6), P(-12.5, 0, -2.8)], w: 4.2 }], C.blue);
  return {
    parts: [
      sleeve,
      palm,
      L(1.8, P(0, 0, 0), tips.field),
      L(1.8, P(0, 0, -1.9), P(1.6, 0.7, -1.9), tips.current),
      L(1.7, P(0, 0, -3.7), P(1.5, 0.9, -3.7), P(1, 2.9, -3.7), P(-1.2, 2.6, -3.7)),
      L(1.6, P(-0.3, 0, -5.3), P(1, 0.9, -5.3), P(0.5, 2.5, -5.3), P(-1.3, 2.2, -5.3)),
      L(2, P(-6, 0.4, -1.2), P(-4.2, 0.9, 1.6), tips.push),
    ],
    tips,
  };
}

/**
 * Right hand gripping a rod through `at` with the thumb along `thumb`. `palm` is the side the palm is on.
 * Fingers turn from the palm by the right-hand rule about the thumb. `r` is the grip radius in hand units.
 */
export function gripHand(cam: Camera, scale: number, at: V3, thumb: V3, palm: V3, arm: V3, r = 1.9): Part[] {
  const side = cross(thumb, palm);
  const P = (deg: number, rr: number, h: number): V3 => {
    const a = (deg * Math.PI) / 180;
    return sum(at, [palm, Math.cos(a) * rr * scale], [side, Math.sin(a) * rr * scale], [thumb, h * scale]);
  };
  const parts: Part[] = [];
  const axis = cam(at)[2];
  for (let i = 0; i < 4; i++) {
    const h = 2.9 - i * 1.9;
    const last = [205, 215, 210, 195][i];
    // Split where the finger passes behind the rod, so the rod can be drawn in between.
    let run: V3[] = [];
    let near: boolean | null = null;
    const flush = () => run.length > 1 && parts.push({ ...limbs(cam, scale, [{ pts: run, w: 1.75 }]), depth: axis + (near ? 1 : -1) * (r + 0.1 * i) * scale });
    for (let a = 0; a <= last; a += 5) {
      const q = P(a, r, h);
      const n = cam(q)[2] >= cam(sum(at, [thumb, h * scale]))[2];
      if (near !== null && n !== near) {
        flush();
        run = run.slice(-1);
      }
      near = n;
      run.push(q);
    }
    flush();
  }
  const wrist = sum(at, [palm, r * scale], [arm, 6 * scale]);
  const back = limbs(cam, scale, [0, 1, 2, 3].map((i) => ({ pts: [P(0, r, 2.9 - i * 1.9), sum(wrist, [thumb, (0.9 - i * 0.6) * scale])], w: 2.1 })));
  const sleeve = limbs(cam, scale, [{ pts: [sum(wrist, [arm, 1.5 * scale]), sum(wrist, [arm, 4 * scale])], w: 4 }], C.blue);
  const thumbPart = limbs(cam, scale, [{ pts: [sum(P(0, r, 1.5), [arm, 2 * scale]), P(25, r * 1.05, 4.4), P(40, r * 0.95, 8)], w: 1.9 }]);
  return [
    { ...sleeve, depth: axis - 0.02 },
    { ...back, depth: axis - 0.01 },
    ...parts,
    { ...thumbPart, depth: axis + (r + 1) * scale },
  ];
}
