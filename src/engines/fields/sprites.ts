import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';

/* Small things for magnet scenes. Each is centred on (x, y) and lies along +x. */

export function paperClip(g: Pen, x: number, y: number, len = 30, rot = 0, color: string = C.metalDark): void {
  const k = len / 30;
  g.at(x, y, () => {
    const o = { color, width: 1.9 };
    g.path([[-7, 2.2], [9, 2.2]], o);
    g.arc(9, -0.6, 2.8, -Math.PI / 2, Math.PI / 2, o);
    g.path([[9, -3.4], [-10, -3.4]], o);
    g.arc(-10, 0.8, 4.2, Math.PI / 2, (Math.PI * 3) / 2, o);
    g.path([[-10, 5], [11, 5]], o);
    g.arc(11, -0.6, 5.6, -Math.PI / 2, Math.PI / 2, o);
    g.path([[11, -6.2], [-4, -6.2]], o);
  }, rot, k);
}

/** Iron nail, head at the −x end, point at +x. */
export function nail(g: Pen, x: number, y: number, len = 40, w = 4, rot = 0): void {
  g.at(x, y, () => {
    const h = len / 2;
    g.path([[-h, -w / 2], [h - w * 1.6, -w / 2], [h, 0], [h - w * 1.6, w / 2], [-h, w / 2]], { fill: C.metal, color: C.metalDark, width: 1, closed: true });
    g.rect(-h - w * 0.4, -w * 1.3, w * 0.7, w * 2.6, { fill: C.metalDark, r: 1 });
  }, rot);
}

/** The ten things on the tray of the magnet explorer, drawn about 46 px wide. */
export const THINGS: Record<string, (g: Pen) => void> = {
  nail: (g) => nail(g, 0, 0, 44, 5),
  clip: (g) => paperClip(g, 0, 0, 38),
  foil: (g) => {
    g.path([[-20, -9], [-6, -13], [8, -10], [20, -12], [18, 2], [21, 11], [4, 9], [-9, 12], [-20, 8], [-17, 0]], { fill: '#dfe5ec', color: C.metalDark, width: 1, closed: true });
    g.path([[-17, 0], [-6, -13], [2, 0], [8, -10], [18, 2]], { color: C.metal, width: 1 });
    g.path([[-20, 8], [2, 0], [4, 9]], { color: C.metal, width: 1 });
  },
  copper: (g) => {
    for (let i = 0; i < 4; i++) g.ellipse(-9 + i * 6, 0, 7, 10, { color: C.copper, width: 2.2 });
    g.line(-16, 0, -22, 9, { color: C.copper, width: 2.2 });
    g.line(16, 0, 22, 9, { color: C.copper, width: 2.2 });
  },
  key: (g) => {
    g.circle(-13, 0, 8, { color: C.brass, width: 5 });
    g.rect(-6, -2.5, 27, 5, { fill: C.brass });
    g.rect(10, 0, 4, 9, { fill: C.brass });
    g.rect(17, 0, 4, 7, { fill: C.brass });
  },
  eraser: (g) => {
    g.rect(-18, -9, 36, 18, { fill: '#f4f1ea', color: C.soft, width: 1, r: 4 });
    g.rect(-18, -9, 22, 18, { fill: C.sky, color: C.soft, width: 1, r: 3 });
  },
  pencil: (g) => {
    g.rect(-24, -4, 36, 8, { fill: C.yellow });
    g.rect(-24, -4, 5, 8, { fill: C.purple });
    g.path([[12, -4], [23, 0], [12, 4]], { fill: '#efd2a6', closed: true });
    g.path([[19, -1.5], [23, 0], [19, 1.5]], { fill: C.ink, closed: true });
  },
  scale: (g) => {
    g.rect(-25, -7, 50, 14, { fill: '#f7c9b0', color: C.red, width: 1, r: 1 });
    for (let i = 0; i <= 10; i++) g.line(-22 + i * 4.4, -7, -22 + i * 4.4, i % 5 ? -3 : 0, { width: 0.8 });
  },
  marble: (g) => {
    g.circle(0, 0, 10, { fill: mix(C.glass, C.green, 0.35), color: C.soft, width: 1 });
    g.path([[-6, 4], [-1, -3], [5, 0], [7, -5]], { color: C.blue, width: 3 });
    g.circle(-4, -4, 2, { fill: C.paper });
  },
  needle: (g) => {
    g.path([[-22, -1.4], [22, 0], [-22, 1.4]], { fill: C.metalDark, color: C.metalDark, width: 1, closed: true });
    g.line(-20, 0, -15, 0, { color: C.paper, width: 1.2 });
  },
};
