import { C } from './palette';
import { clamp, fmt } from './format';
import type { Pen, Stroke } from './pen';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Bar {
  label: string;
  value: number;
  color: string;
  hatch?: string;
  /** Printed above the bar. */
  text?: string;
}

/** Vertical bar chart. Every bar has its label under it. */
export function bars(g: Pen, b: Box, items: Bar[], max: number, o: { size?: number } = {}): void {
  const size = o.size ?? 10;
  const n = items.length;
  const slot = b.w / n;
  const bw = Math.min(26, slot * 0.62);
  const h = b.h - size - 6;
  g.line(b.x, b.y + h, b.x + b.w, b.y + h, { color: C.faint, width: 1 });
  items.forEach((it, i) => {
    const x = b.x + slot * (i + 0.5);
    const bh = clamp(it.value / (max || 1), 0, 1) * h;
    g.rect(x - bw / 2, b.y, bw, h, { fill: C.wash, r: 2 });
    if (bh > 0.3) g.rect(x - bw / 2, b.y + h - bh, bw, bh, { fill: it.color, hatch: it.hatch, r: 2 });
    g.text(x, b.y + b.h, it.label, { size, align: 'center', base: 'bottom', color: C.ink });
    if (it.text) {
      g.text(x, Math.max(b.y + size, b.y + h - bh - 3), it.text, { size: size - 1, align: 'center', base: 'bottom', bg: 'rgba(255,255,255,.75)' });
    }
  });
}

export interface Series extends Stroke {
  pts: readonly (readonly [number, number])[];
  /** Draw as separate dots instead of a line. */
  dots?: boolean;
}
export interface PlotOpt {
  x: [number, number];
  y: [number, number];
  xLabel?: string;
  yLabel?: string;
  /** Tick spacing in data units; a sensible one is picked if left out. */
  xTick?: number;
  yTick?: number;
  series: Series[];
  /** Hide tick numbers, for graphs in the lower classes. */
  bare?: boolean;
  bg?: string;
}

function niceTick(span: number, target: number): number {
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const k = raw / mag;
  return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * mag;
}

/**
 * Line graph with axes and light grid. Returns functions that turn data values
 * into scene pixels (and back), for drawing tools on top.
 */
export function plot(g: Pen, b: Box, o: PlotOpt) {
  const left = o.bare ? 14 : 30;
  const bottom = o.xLabel || !o.bare ? 22 : 6;
  const top = o.yLabel ? 14 : 4;
  const ix = b.x + left;
  const iy = b.y + top;
  const iw = b.w - left - 6;
  const ih = b.h - top - bottom;
  const [x0, x1] = o.x;
  const [y0, y1] = o.y;
  const X = (v: number) => ix + ((v - x0) / (x1 - x0)) * iw;
  const Y = (v: number) => iy + ih - ((v - y0) / (y1 - y0)) * ih;
  g.rect(ix, iy, iw, ih, { fill: o.bg ?? C.paper });
  const xt = o.xTick ?? niceTick(x1 - x0, iw / 42);
  const yt = o.yTick ?? niceTick(y1 - y0, ih / 24);
  const dx = xt < 1 ? (xt < 0.1 ? 2 : 1) : 0;
  const dy = yt < 1 ? (yt < 0.1 ? 2 : 1) : 0;
  for (let v = Math.ceil(x0 / xt - 1e-9) * xt; v <= x1 + xt * 1e-6; v += xt) {
    g.line(X(v), iy, X(v), iy + ih, { color: C.line, width: 0.75 });
    if (!o.bare) g.text(X(v), iy + ih + 3, fmt(v, dx), { size: 9, align: 'center', base: 'top', color: C.soft });
  }
  for (let v = Math.ceil(y0 / yt - 1e-9) * yt; v <= y1 + yt * 1e-6; v += yt) {
    g.line(ix, Y(v), ix + iw, Y(v), { color: C.line, width: 0.75 });
    if (!o.bare) g.text(ix - 4, Y(v), fmt(v, dy), { size: 9, align: 'right', color: C.soft });
  }
  const zero = y0 < 0 && y1 > 0 ? Y(0) : iy + ih;
  g.line(ix, zero, ix + iw, zero, { color: C.soft, width: 1.2 });
  g.line(ix, iy, ix, iy + ih, { color: C.soft, width: 1.2 });
  if (o.yLabel) g.text(b.x + 2, b.y + 6, o.yLabel, { size: 10, color: C.ink, weight: 'bold' });
  if (o.xLabel) g.text(ix + iw, b.y + b.h, o.xLabel, { size: 10, align: 'right', base: 'bottom', color: C.ink, weight: 'bold' });
  g.clip(ix - 2, iy - 2, iw + 4, ih + 4, () => {
    for (const s of o.series) {
      if (s.dots) for (const [x, y] of s.pts) g.circle(X(x), Y(y), 3, { fill: s.color ?? C.blue, alpha: s.alpha });
      else if (s.pts.length > 1) {
        g.path(
          s.pts.map(([x, y]) => [X(x), Y(y)] as const),
          { width: 2.2, ...s, color: s.color ?? C.blue },
        );
      }
    }
  });
  return {
    X,
    Y,
    invX: (px: number) => x0 + ((px - ix) / iw) * (x1 - x0),
    invY: (py: number) => y0 + ((iy + ih - py) / ih) * (y1 - y0),
    inner: { x: ix, y: iy, w: iw, h: ih } as Box,
  };
}
