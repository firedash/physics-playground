import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import type { Box } from '../../kit/plot';

/** Low graph for stacking several on one time axis: title above, tick numbers in the margins. `b` is the plot area itself. */
export function strip(
  g: Pen,
  b: Box,
  o: { t: [number, number]; y: [number, number]; tTick: number; yTicks: number[]; title: string; color?: string; tLabels?: boolean; note?: string },
) {
  const X = (t: number) => b.x + ((t - o.t[0]) / (o.t[1] - o.t[0])) * b.w;
  const Y = (y: number) => b.y + b.h - ((y - o.y[0]) / (o.y[1] - o.y[0])) * b.h;
  g.rect(b.x, b.y, b.w, b.h, { fill: C.paper });
  for (let t = Math.ceil(o.t[0] / o.tTick - 1e-9) * o.tTick; t <= o.t[1] + 1e-6; t += o.tTick) {
    g.line(X(t), b.y, X(t), b.y + b.h, { color: C.line, width: 0.75 });
    if (o.tLabels) g.text(X(t), b.y + b.h + 4, t + o.tTick > o.t[1] + 1e-6 ? `${fmt(t, 0)} s` : fmt(t, 0), { size: 10, align: 'center', base: 'top', color: C.soft });
  }
  for (const y of o.yTicks) {
    if (y > o.y[1] + 1e-6 || y < o.y[0] - 1e-6) continue;
    g.line(b.x, Y(y), b.x + b.w, Y(y), { color: C.line, width: 0.75 });
    g.text(b.x - 4, Y(y), fmt(y, 0), { size: 10, align: 'right', color: C.soft });
  }
  const zero = Math.min(b.y + b.h, Y(0));
  g.line(b.x, zero, b.x + b.w, zero, { color: C.soft, width: 1.2 });
  g.line(b.x, b.y, b.x, b.y + b.h, { color: C.soft, width: 1.2 });
  g.text(b.x, b.y - 4, o.title, { size: 10.5, base: 'bottom', weight: 'bold', color: o.color });
  if (o.note) g.text(b.x + b.w, b.y - 4, o.note, { size: 10.5, base: 'bottom', align: 'right', weight: 'bold', color: o.color });
  return {
    X,
    Y,
    /** Draw inside the plot area only. */
    inside: (fn: () => void) => g.clip(b.x - 2, b.y - 2, b.w + 4, b.h + 4, fn),
  };
}
