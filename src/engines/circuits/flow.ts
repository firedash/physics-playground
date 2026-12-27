import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';

type Pts = readonly (readonly [number, number])[];

export function wire(g: Pen, pts: Pts, o: { color?: string; width?: number } = {}): void {
  g.path(pts, { color: o.color ?? '#5b6680', width: o.width ?? 4 });
}

export const pathLength = (pts: Pts) => pts.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/** Evenly spaced charges along a path, moved on by `shift` pixels (either sign). */
export function charges(g: Pen, pts: Pts, shift: number, o: { gap?: number; r?: number; color?: string } = {}): void {
  const gap = o.gap ?? 14;
  let at = ((shift % gap) + gap) % gap;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1e-6) continue;
    for (; at < len; at += gap) {
      const k = at / len;
      g.circle(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, o.r ?? 2.7, { fill: o.color ?? '#ffd34d', color: '#6b4700', width: 0.9 });
    }
    at -= len;
  }
}

/** Soft round light, `k` from 0 to 1. */
export function halo(g: Pen, x: number, y: number, r: number, k: number, rgb = '255,190,50'): void {
  if (k <= 0.01) return;
  const grad = g.ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
  grad.addColorStop(0, `rgba(${rgb},${0.85 * Math.min(1, k)})`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.ctx.fillStyle = grad;
  g.ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** Small dark arrowhead beside a wire: the direction of the current. */
export function flowArrow(g: Pen, x: number, y: number, rot: number, color: string = C.ink): void {
  g.at(x, y, () => g.path([[6, 0], [-4, -4.5], [-4, 4.5]], { fill: color, closed: true }), rot);
}
