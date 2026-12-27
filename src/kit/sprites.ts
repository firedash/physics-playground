import { C, mix } from './palette';
import { TAU, rad } from './format';
import type { Pen } from './pen';

/* Shared pictures, so a person, a cell or a magnet looks the same in every scene.
   Unless noted, (x, y) is the middle of the bottom edge: the point that touches the ground. */

export function person(g: Pen, x: number, y: number, h: number, o: { shirt?: string; dir?: 1 | -1; arms?: 'down' | 'push' | 'up' | 'carry'; hair?: boolean } = {}): void {
  const s = h / 60;
  const shirt = o.shirt ?? C.blue;
  g.at(
    x,
    y,
    () => {
      const limb = { width: 5, color: C.ink };
      g.line(-2, -24, -6, -2, limb);
      g.line(2, -24, 6, -2, limb);
      g.line(-6, -1, -2, -1, limb);
      g.line(6, -1, 10, -1, limb);
      g.rect(-7, -46, 14, 24, { fill: shirt, r: 5 });
      const arm = { width: 4, color: mix(shirt, C.ink, 0.35) };
      const a = o.arms ?? 'down';
      if (a === 'down') {
        g.line(-6, -42, -9, -27, arm);
        g.line(6, -42, 9, -27, arm);
      } else if (a === 'push') {
        g.line(4, -41, 18, -36, arm);
        g.line(4, -37, 18, -31, arm);
      } else {
        g.line(-6, -42, -8, -58, arm);
        g.line(6, -42, 8, -58, arm);
      }
      g.circle(0, -52, 7, { fill: C.skin });
      g.wedge(0, -53, 7.4, Math.PI, TAU, { fill: '#2a1a12' });
      if (o.hair) g.line(-7, -52, -9, -40, { color: '#2a1a12', width: 3 });
    },
    0,
    s * (o.dir ?? 1),
    s,
  );
}

export function tree(g: Pen, x: number, y: number, h: number): void {
  g.rect(x - h * 0.05, y - h * 0.45, h * 0.1, h * 0.45, { fill: C.woodDark });
  g.circle(x - h * 0.17, y - h * 0.55, h * 0.2, { fill: '#5f9150' });
  g.circle(x + h * 0.17, y - h * 0.55, h * 0.2, { fill: '#5f9150' });
  g.circle(x, y - h * 0.75, h * 0.25, { fill: '#6fa35c' });
}

export function crate(g: Pen, x: number, y: number, w: number, h = w, label?: string): void {
  g.rect(x - w / 2, y - h, w, h, { fill: '#d9a767', color: C.woodDark, width: 2, r: 2 });
  g.line(x - w / 2 + 3, y - h + 3, x + w / 2 - 3, y - 3, { color: C.woodDark, width: 1.5, alpha: 0.6 });
  g.line(x + w / 2 - 3, y - h + 3, x - w / 2 + 3, y - 3, { color: C.woodDark, width: 1.5, alpha: 0.6 });
  if (label) g.text(x, y - h / 2, label, { size: 11, align: 'center', weight: 'bold', bg: '#f3dcb8' });
}

function wheel(g: Pen, x: number, y: number, r: number, spin: number): void {
  g.circle(x, y, r, { fill: '#2b3448' });
  g.circle(x, y, r * 0.5, { fill: C.metal });
  g.line(x - Math.cos(spin) * r * 0.5, y - Math.sin(spin) * r * 0.5, x + Math.cos(spin) * r * 0.5, y + Math.sin(spin) * r * 0.5, { color: C.ink, width: 1.4 });
}

/** Autorickshaw facing right. `roll` is the distance travelled in scene pixels, to turn the wheels. */
export function auto(g: Pen, x: number, y: number, h: number, roll = 0): void {
  const s = h / 40;
  g.at(x, y, () => {
    g.path([[-26, -8], [-26, -34], [-20, -39], [10, -39], [20, -20], [26, -16], [26, -8]], { fill: '#2f8f5b', closed: true });
    g.path([[-26, -24], [-26, -34], [-20, -39], [10, -39], [16, -28]], { fill: C.yellow, closed: true });
    g.rect(-18, -33, 13, 11, { fill: C.day, r: 1 });
    g.path([[1, -33], [8, -33], [14, -22], [1, -22]], { fill: C.day, closed: true });
    wheel(g, -16, -6, 6, roll / 6 / s);
    wheel(g, 19, -6, 6, roll / 6 / s);
  }, 0, s);
}

/** Bus facing right. */
export function bus(g: Pen, x: number, y: number, h: number, roll = 0, body: string = C.red): void {
  const s = h / 44;
  g.at(x, y, () => {
    g.rect(-48, -43, 96, 36, { fill: body, r: 5 });
    g.rect(-48, -20, 96, 3, { fill: C.paper, alpha: 0.8 });
    for (let i = 0; i < 5; i++) g.rect(-43 + i * 16, -38, 12, 14, { fill: C.day, r: 2 });
    g.rect(38, -38, 10, 17, { fill: C.day, r: 2 });
    wheel(g, -28, -7, 7, roll / 7 / s);
    wheel(g, 28, -7, 7, roll / 7 / s);
  }, 0, s);
}

/** Centre at (x, y). */
export function sun(g: Pen, x: number, y: number, r: number): void {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    g.line(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, { color: C.sun, width: Math.max(1.5, r * 0.13) });
  }
  g.circle(x, y, r, { fill: C.sun, color: '#e8a200', width: 1.2 });
}

export function cloud(g: Pen, x: number, y: number, w: number, fill: string = C.paper): void {
  const r = w / 5;
  g.circle(x - r * 1.2, y, r, { fill });
  g.circle(x, y - r * 0.6, r * 1.25, { fill });
  g.circle(x + r * 1.3, y, r * 1.05, { fill });
  g.rect(x - r * 1.9, y, r * 3.9, r, { fill, r: r * 0.5 });
}

/** Candle; (x, y) is the foot. The flame tip is at y − h. */
export function candle(g: Pen, x: number, y: number, h: number, up: 1 | -1 = 1): void {
  g.at(x, y, () => {
    const w = h * 0.16;
    g.rect(-w / 2, -h * 0.68, w, h * 0.68, { fill: '#f3ead6', color: C.soft, width: 1 });
    g.line(0, -h * 0.68, 0, -h * 0.75, { width: 1.2 });
    g.ellipse(0, -h * 0.85, w * 0.5, h * 0.15, { fill: C.orange });
    g.ellipse(0, -h * 0.81, w * 0.25, h * 0.08, { fill: C.yellow });
  }, 0, 1, up);
}

/** Bar magnet centred at (x, y); `rot` is the direction its north pole points, in radians. */
export function barMagnet(g: Pen, x: number, y: number, len: number, w: number, rot = 0, o: { n?: string; s?: string } = {}): void {
  g.at(x, y, () => {
    g.rect(-len / 2, -w / 2, len / 2, w, { fill: C.south, r: 3 });
    g.rect(0, -w / 2, len / 2, w, { fill: C.north, r: 3 });
    g.rect(-len / 2, -w / 2, len, w, { color: C.ink, width: 1.2, r: 3 });
    const size = Math.min(16, w * 0.7);
    g.at(len / 2 - size * 0.8, 0, () => g.text(0, 0, o.n ?? 'N', { size, color: C.paper, align: 'center', weight: 'bold' }), -rot);
    g.at(-len / 2 + size * 0.8, 0, () => g.text(0, 0, o.s ?? 'S', { size, color: C.paper, align: 'center', weight: 'bold' }), -rot);
  }, rot);
}

/** Compass centred at (x, y); `rot` is the direction the north end of the needle points. */
export function compass(g: Pen, x: number, y: number, r: number, rot: number, o: { face?: string } = {}): void {
  g.circle(x, y, r, { fill: o.face ?? C.paper, color: C.metalDark, width: Math.max(1, r * 0.1) });
  g.at(x, y, () => {
    const l = r * 0.8;
    const w = r * 0.24;
    g.path([[l, 0], [0, w], [0, -w]], { fill: C.north, closed: true });
    g.path([[-l, 0], [0, w], [0, -w]], { fill: C.paper, color: C.ink, width: Math.max(0.6, r * 0.05), closed: true });
  }, rot);
}

/** Dry cell lying along +x, centred at (x, y), positive cap on the right. */
export function cell(g: Pen, x: number, y: number, len = 44, rot = 0): void {
  const w = len * 0.36;
  g.at(x, y, () => {
    g.rect(-len / 2, -w / 2, len * 0.92, w, { fill: '#33415f', r: 2 });
    g.rect(len * 0.18, -w / 2, len * 0.24, w, { fill: C.brass });
    g.rect(len * 0.42, -w * 0.18, len * 0.08, w * 0.36, { fill: C.metal });
    g.text(len * 0.3, 0, '+', { size: w * 0.8, align: 'center', weight: 'bold' });
    g.text(-len * 0.36, 0, '−', { size: w * 0.8, align: 'center', weight: 'bold', color: C.paper });
  }, rot);
}

/** Filament bulb centred at (x, y); `glow` runs from 0 (off) to 1 (full). */
export function bulb(g: Pen, x: number, y: number, r: number, glow: number): void {
  const k = Math.max(0, Math.min(1, glow));
  if (k > 0.01) {
    const c = g.ctx;
    const grad = c.createRadialGradient(x, y, r * 0.4, x, y, r * (1.4 + 1.6 * k));
    grad.addColorStop(0, `rgba(255,205,70,${0.75 * k})`);
    grad.addColorStop(1, 'rgba(255,205,70,0)');
    c.fillStyle = grad;
    c.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  }
  g.rect(x - r * 0.42, y + r * 0.75, r * 0.84, r * 0.7, { fill: C.metalDark, r: 2 });
  g.circle(x, y, r, { fill: mix('#e9eef5', '#ffe27a', k), color: C.soft, width: 1.5 });
  g.path([[x - r * 0.35, y + r * 0.8], [x - r * 0.35, y], [x - r * 0.12, y - r * 0.25], [x + r * 0.12, y], [x + r * 0.35, y - r * 0.25], [x + r * 0.35, y + r * 0.8]], { color: mix('#7b8598', '#d06a00', k), width: 1.4 });
}

/** Hand pointing right, palm down; (x, y) is the fingertip. */
export function pointer(g: Pen, x: number, y: number, s = 1, rot = 0): void {
  g.at(x, y, () => {
    g.rect(-26, -4, 26, 7, { fill: C.skin, r: 3.5 });
    g.rect(-42, -7, 22, 18, { fill: C.skin, r: 6 });
    g.rect(-58, -5, 18, 14, { fill: C.blue, r: 2 });
  }, rot, s);
}

/** Straight ground with a little texture, from y to the bottom of the scene. */
export function ground(g: Pen, y: number, fill: string = C.grass): void {
  g.rect(0, y, g.w, g.h - y, { fill });
  g.line(0, y, g.w, y, { color: mix(fill.startsWith('#') ? fill : C.grass, C.ink, 0.35), width: 1.5 });
}

/** Coil spring between two points. */
export function spring(g: Pen, x1: number, y1: number, x2: number, y2: number, turns = 8, w = 7): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.at(x1, y1, () => {
    const pts: [number, number][] = [[0, 0], [len * 0.08, 0]];
    for (let i = 0; i < turns * 2; i++) pts.push([len * (0.08 + (0.84 * (i + 0.5)) / (turns * 2)), i % 2 ? -w : w]);
    pts.push([len * 0.92, 0], [len, 0]);
    g.path(pts, { color: C.metalDark, width: 1.8 });
  }, a);
}
export { rad };
