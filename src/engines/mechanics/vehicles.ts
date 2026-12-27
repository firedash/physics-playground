import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { auto, bus } from '../../kit/sprites';

/** Bicycle with a rider, facing right. (x, y) is on the ground, midway between the wheels. */
export function cycle(g: Pen, x: number, y: number, h: number, roll = 0, shirt: string = C.blue): void {
  const s = h / 44;
  g.at(x, y, () => {
    for (const wx of [-13, 13]) {
      g.circle(wx, -8, 8, { color: C.ink, width: 2 });
      for (let i = 0; i < 3; i++) {
        const a = roll / 8 / s + (i * Math.PI) / 3;
        g.line(wx - Math.cos(a) * 7, -8 - Math.sin(a) * 7, wx + Math.cos(a) * 7, -8 + Math.sin(a) * 7, { color: C.metal, width: 0.8 });
      }
    }
    g.path([[-13, -8], [-6, -20], [8, -20], [0, -8], [-13, -8]], { color: C.red, width: 2 });
    g.path([[0, -8], [-6, -20], [-7, -23]], { color: C.red, width: 2 });
    g.path([[13, -8], [8, -20], [7, -25], [11, -26]], { color: C.red, width: 2 });
    const a = roll / 14 / s;
    g.path([[-6, -24], [3, -15], [Math.cos(a) * 3.5, -7 + Math.sin(a) * 3.5]], { color: C.ink, width: 3 });
    g.line(-6, -24, 0, -36, { color: shirt, width: 7 });
    g.line(0, -34, 9, -27, { color: C.skin, width: 2.6 });
    g.circle(3, -42, 4.6, { fill: C.skin });
    g.wedge(3, -42.6, 5, Math.PI, 2 * Math.PI, { fill: '#2a1a12' });
  }, 0, s);
}

/** Local train facing right: a driving coach and one more behind it. */
export function train(g: Pen, x: number, y: number, h: number, roll = 0): void {
  const s = h / 44;
  g.at(x, y, () => {
    for (const cx of [-32, 32]) {
      g.rect(cx - 30, -42, 60, 34, { fill: C.purple, r: 4 });
      g.rect(cx - 30, -22, 60, 4, { fill: C.yellow });
      for (let i = 0; i < 4; i++) g.rect(cx - 26 + i * 14, -37, 10, 11, { fill: C.day, r: 1.5 });
      for (const wx of [-20, -10, 10, 20]) {
        g.circle(cx + wx, -5, 5, { fill: C.ink });
        const a = roll / 5 / s;
        g.line(cx + wx, -5, cx + wx + Math.cos(a) * 4, -5 + Math.sin(a) * 4, { color: C.metal, width: 1.2 });
      }
    }
  }, 0, s);
}

/** Draw any of the four by name, at a height that suits a side view. */
export function vehicle(g: Pen, who: string, x: number, y: number, h: number, roll: number): void {
  if (who === 'cycle') cycle(g, x, y, h * 0.95, roll);
  else if (who === 'auto') auto(g, x, y, h * 0.9, roll);
  else if (who === 'bus') bus(g, x, y, h, roll);
  else train(g, x, y, h, roll);
}
