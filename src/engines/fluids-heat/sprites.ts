import { C, heat } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import type { Box } from '../../kit/plot';
import type { Flow } from './convection';

/* Pictures shared by the heat and matter scenes. */

/** Flame standing on (x, y), h tall. Nothing is drawn under 2 px. */
export function flame(g: Pen, x: number, y: number, h: number): void {
  if (h < 2) return;
  const drop = (k: number, fill: string) => {
    const w = h * 0.34 * k;
    const c = g.ctx;
    c.beginPath();
    c.moveTo(x, y - h * k);
    c.bezierCurveTo(x + w * 0.5, y - h * k * 0.6, x + w, y - h * k * 0.45, x + w * 0.75, y - h * k * 0.12);
    c.quadraticCurveTo(x, y + h * k * 0.06, x - w * 0.75, y - h * k * 0.12);
    c.bezierCurveTo(x - w, y - h * k * 0.45, x - w * 0.5, y - h * k * 0.6, x, y - h * k);
    c.fillStyle = fill;
    c.fill();
  };
  drop(1, C.orange);
  drop(0.6, C.yellow);
}

/** Warmth of a fluid as a tint: patches between whole pixels, so that no seams show. */
export function warmth(g: Pen, f: Flow, b: Box, cols: number, rows: number, strength = 1.6): void {
  const X = (i: number) => Math.round(b.x + (i / cols) * b.w);
  const Y = (j: number) => Math.round(b.y + b.h - (j / rows) * b.h);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const T = f.temp(((i + 0.5) / cols) * (f.nx - 1), ((j + 0.5) / rows) * (f.ny - 1));
      if (T > 0.02) g.rect(X(i), Y(j + 1), X(i + 1) - X(i), Y(j) - Y(j + 1), { fill: heat(0.5 + T * 0.5), alpha: Math.min(0.7, T * strength) });
    }
  }
}
