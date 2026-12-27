import { C } from './palette';
import { clamp, deg, fmt, rad } from './format';
import type { Pen } from './pen';

/** Ruler lying along +x from (x, y). `scale` is scene pixels per unit (cm unless told otherwise). */
export function ruler(
  g: Pen,
  x: number,
  y: number,
  o: { from?: number; to: number; scale: number; h?: number; every?: number; minor?: number; rot?: number; unit?: string },
): void {
  const from = o.from ?? 0;
  const h = o.h ?? 26;
  const every = o.every ?? 1;
  const minor = o.minor ?? 10;
  g.at(
    x,
    y,
    () => {
      const pad = 5;
      g.rect(from * o.scale - pad, 0, (o.to - from) * o.scale + 2 * pad, h, { fill: '#f6df8e', color: C.woodDark, width: 1, r: 2 });
      const n = Math.round(((o.to - from) / every) * minor);
      for (let i = 0; i <= n; i++) {
        const v = from + (i * every) / minor;
        const px = v * o.scale;
        const big = i % minor === 0;
        const mid = minor === 10 && i % 5 === 0;
        g.line(px, 0, px, big ? h * 0.45 : mid ? h * 0.34 : h * 0.22, { color: C.ink, width: big ? 1.2 : 0.7 });
        if (big) g.text(px, h * 0.72, fmt(v, every < 1 ? 1 : 0), { size: 9, align: 'center' });
      }
      if (o.unit) g.text(o.to * o.scale, h - 5, o.unit, { size: 7, align: 'right', color: C.soft });
    },
    o.rot ?? 0,
  );
}

/** Half-circle protractor centred on (x, y), flat side along direction `rot`. */
export function protractor(g: Pen, x: number, y: number, r: number, rot = 0): void {
  g.at(
    x,
    y,
    () => {
      g.wedge(0, 0, r, Math.PI, 2 * Math.PI, { fill: C.glass, color: C.metalDark, width: 1, alpha: 0.6 });
      for (let a = 0; a <= 180; a += 10) {
        const q = rad(180 + a);
        const long = a % 30 === 0;
        g.line(Math.cos(q) * r, Math.sin(q) * r, Math.cos(q) * (r - (long ? 10 : 5)), Math.sin(q) * (r - (long ? 10 : 5)), { width: long ? 1.1 : 0.7, color: C.soft });
      }
    },
    rot,
  );
}

/** Angle mark between two directions (radians), with the size printed beside it. */
export function angleMark(g: Pen, x: number, y: number, r: number, a0: number, a1: number, label?: string, color: string = C.ink): void {
  const ccw = a1 < a0;
  g.arc(x, y, r, a0, a1, { color, width: 1.6, ccw });
  if (label) {
    const m = (a0 + a1) / 2;
    g.text(x + Math.cos(m) * (r + 13), y + Math.sin(m) * (r + 13), label, { size: 11, align: 'center', color, weight: 'bold' });
  }
}
export const angleText = (r: number) => `${fmt(Math.abs(deg(r)), 0)}°`;

/** Stopwatch face with a hand and a digital reading. */
export function stopwatch(g: Pen, x: number, y: number, r: number, seconds: number, digits = 1): void {
  g.rect(x - 4, y - r - 8, 8, 8, { fill: C.metalDark, r: 2 });
  g.circle(x, y, r, { fill: C.paper, color: C.metalDark, width: 3 });
  for (let i = 0; i < 12; i++) {
    const a = rad(i * 30);
    g.line(x + Math.sin(a) * (r - 4), y - Math.cos(a) * (r - 4), x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8), { width: 1, color: C.faint });
  }
  const a = rad((seconds % 60) * 6);
  g.line(x, y, x + Math.sin(a) * (r - 9), y - Math.cos(a) * (r - 9), { color: C.red, width: 1.6 });
  g.text(x, y + r * 0.45, `${fmt(seconds, digits)} s`, { size: Math.max(10, r * 0.36), align: 'center', weight: 'bold', bg: C.paper });
}

/** Liquid-in-glass thermometer standing upright; (x, y) is the centre of the bulb. */
export function thermometer(
  g: Pen,
  x: number,
  y: number,
  h: number,
  temp: number,
  o: { min?: number; max?: number; w?: number; every?: number; labels?: boolean; color?: string } = {},
): void {
  const min = o.min ?? 0;
  const max = o.max ?? 100;
  const w = o.w ?? 10;
  const every = o.every ?? 20;
  const top = y - h;
  const y0 = y - w * 1.6;
  const Y = (v: number) => y0 - ((v - min) / (max - min)) * (y0 - top - w);
  g.rect(x - w / 2, top, w, h, { fill: C.paper, color: C.metalDark, width: 1.2, r: w / 2 });
  g.circle(x, y, w * 0.85, { fill: o.color ?? C.red, color: C.metalDark, width: 1.2 });
  const yt = Y(clamp(temp, min, max));
  g.rect(x - w * 0.2, yt, w * 0.4, y - yt, { fill: o.color ?? C.red });
  for (let v = min; v <= max + 1e-9; v += every) {
    g.line(x + w / 2, Y(v), x + w / 2 + 4, Y(v), { width: 1, color: C.soft });
    if (o.labels) g.text(x + w / 2 + 6, Y(v), fmt(v, 0), { size: 9, color: C.soft });
  }
}

/** Round magnifier: draws `inside` clipped to the lens, then the rim and handle. */
export function magnifier(g: Pen, x: number, y: number, r: number, inside: () => void, handleAngle = Math.PI / 4): void {
  g.clipCircle(x, y, r, inside);
  g.circle(x, y, r, { color: C.ink, width: 3 });
  const c = Math.cos(handleAngle);
  const s = Math.sin(handleAngle);
  g.line(x + c * (r + 1), y + s * (r + 1), x + c * (r + 18), y + s * (r + 18), { color: C.woodDark, width: 6 });
}

/** Dial meter (ammeter, voltmeter); `k` is the needle position from 0 to 1. */
export function meter(g: Pen, x: number, y: number, r: number, k: number, letter: string, reading?: string): void {
  g.circle(x, y, r, { fill: C.paper, color: C.ink, width: 2 });
  g.arc(x, y + r * 0.25, r * 0.72, rad(205), rad(335), { color: C.faint, width: 1.5 });
  const a = rad(205 + 130 * clamp(k, 0, 1));
  g.line(x, y + r * 0.25, x + Math.cos(a) * r * 0.68, y + r * 0.25 + Math.sin(a) * r * 0.68, { color: C.red, width: 1.6 });
  g.text(x, y + r * 0.58, letter, { size: Math.max(9, r * 0.5), align: 'center', weight: 'bold' });
  if (reading) g.text(x, y + r + 9, reading, { size: 11, align: 'center', weight: 'bold', bg: 'rgba(255,255,255,.85)' });
}
