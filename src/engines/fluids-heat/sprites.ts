import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';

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
