import { fmt, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { barMagnet } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { BOWL, ISLAND, MAG, MOUNTAIN, nearest, NEEDLE, tip, type P, type S } from './model';

export const H = 330;
const LETTERS = ['n', 'e', 's', 'w'];
/** Where the room's four letters stand, for guesses. */
export const wall = (i: number) => {
  const a = rad(i * 90 - 90);
  return { x: BOWL.x + Math.cos(a) * 147, y: BOWL.y + Math.sin(a) * 147 };
};
export const rim = (s: S) => ({ x: BOWL.x + Math.cos(s.table + 0.62) * 103, y: BOWL.y + Math.sin(s.table + 0.62) * 103 });

function bowl(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg('#e9eef5');
  const { x, y, r } = BOWL;
  g.at(x, y, () => {
    g.circle(0, 0, BOWL.table, { fill: '#d6a263', color: C.woodDark, width: 3 });
    g.clipCircle(0, 0, BOWL.table - 2, () => {
      for (let i = -3; i <= 3; i++) g.line(-130, i * 34, 130, i * 34, { color: C.woodDark, width: 1, alpha: 0.35 });
    });
    // A spoon shows that the table turns
    g.at(-103, 6, () => {
      g.line(0, 22, 0, -14, { color: C.metalDark, width: 3.5 });
      g.ellipse(0, -21, 6, 9, { fill: C.metal, color: C.metalDark, width: 1 });
    });
    g.circle(0, 0, r + 8, { fill: '#8f6bb0', color: C.ink, width: 1.2 });
    for (let i = 0; i < 12; i++) g.circle(Math.cos(i * rad(30)) * (r + 4), Math.sin(i * rad(30)) * (r + 4), 1.6, { fill: C.paper });
    g.circle(0, 0, r, { fill: C.water });
    // A painted fish on the bottom turns with the bowl
    g.fade(0.5, () => {
      g.ellipse(36, 30, 17, 8, { fill: C.blue });
      g.path([[52, 30], [63, 22], [63, 38]], { fill: C.blue, closed: true });
      g.circle(26, 28, 1.6, { fill: C.paper });
    });
  }, s.table);
  LETTERS.forEach((k, i) => {
    const w = wall(i);
    const on = s.guess === i;
    if (on) g.circle(w.x, w.y, 14, { fill: C.yellow, color: C.ink, width: 1.5 });
    g.text(w.x, w.y, v.t(`dir.${k}`), { size: 16, weight: 'bold', align: 'center', color: C.ink });
  });
  g.text(8, 12, v.t('room'), { size: 11, color: C.soft });
  // Cork and needle
  g.circle(x, y, 17, { fill: '#cf9d68', color: C.woodDark, width: 1.2 });
  g.at(x, y, () => {
    const L = NEEDLE;
    g.path([[-L, -2.4], [0, -4], [0, 4], [-L, 2.4]], { fill: C.south, closed: true });
    g.path([[0, -4], [L - 8, -3], [L, 0], [L - 8, 3], [0, 4]], { fill: C.north, closed: true });
  }, s.needle.a);
  for (const e of [1, -1] as const) {
    const q = tip(s, e);
    g.circle(q.x, q.y, 8.5, { fill: e > 0 ? C.north : C.south, color: C.paper, width: 1.2 });
    g.text(q.x, q.y + 0.5, e > 0 ? 'N' : 'S', { size: 11.5, weight: 'bold', align: 'center', color: C.paper });
  }
  if (p.magnet) {
    barMagnet(g, s.mag.x, s.mag.y, MAG.len, MAG.w, s.mag.north === 1 ? 0 : Math.PI);
    const n = nearest(s);
    const pull = n.needle !== n.magnet;
    if (n.d < 130) g.text(8, 319, v.t(pull ? 'pull' : 'push', { a: n.magnet > 0 ? 'N' : 'S', b: n.needle > 0 ? 'N' : 'S' }), { size: 11.5, weight: 'bold', bg: C.paper });
  } else if (s.guess !== null && Math.abs(s.turned) < 0.1) g.text(8, 319, v.t('nowTurn'), { size: 12.5, weight: 'bold', bg: C.paper });
}

const SEA = { x: 180, y: 128, k: 0.72, h: 222, see: 92 };

function sea(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const b = s.boat;
  const [cs, sn] = [Math.cos(b.h), Math.sin(b.h)];
  /** Sea to screen, with the front of the boat always up. */
  const at = (x: number, y: number) => {
    const [dx, dy] = [x - b.x, y - b.y];
    return [SEA.x + (dx * cs - dy * sn) * SEA.k, SEA.y - (dx * sn + dy * cs) * SEA.k] as const;
  };
  g.clip(0, 0, 360, SEA.h, () => {
    g.rect(0, 0, 360, SEA.h, { fill: C.waterDeep });
    const step = 46;
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const wx = (Math.round(b.x / step) + i) * step;
      const wy = (Math.round(b.y / step) + j) * step;
      const [px, py] = at(wx + ((wy / step) % 2) * 20, wy);
      g.arc(px, py, 7, rad(200), rad(340), { color: C.paper, width: 1.6, alpha: 0.55 });
    }
    const path = s.path.map(([x, y]) => at(x, y));
    g.path([...path, at(b.x, b.y)], { color: C.paper, width: 3, alpha: 0.5 });
    const [mx, my] = at(MOUNTAIN.x, MOUNTAIN.y);
    const mr = MOUNTAIN.r * SEA.k;
    g.circle(mx, my, mr, { fill: C.ground, color: C.woodDark, width: 1.2 });
    g.path([[mx - mr * 0.8, my + mr * 0.5], [mx - 2, my - mr * 0.8], [mx + mr * 0.8, my + mr * 0.5]], { fill: C.metalDark, closed: true });
    g.path([[mx - 7, my - mr * 0.42], [mx - 2, my - mr * 0.8], [mx + 6, my - mr * 0.38], [mx, my - mr * 0.5]], { fill: C.paper, closed: true });
    g.text(mx, my + mr + 9, t('mountain'), { size: 11, align: 'center', weight: 'bold', color: C.paper });
    const [ix, iy] = at(ISLAND.x, ISLAND.y);
    const ir = ISLAND.r * SEA.k;
    g.circle(ix, iy, ir, { fill: '#f0dca0', color: C.ground, width: 2 });
    g.circle(ix, iy, ir * 0.66, { fill: C.grass });
    for (const [dx, dy] of [[-8, 4], [7, -3]]) {
      g.line(ix + dx, iy + dy + 8, ix + dx + 2, iy + dy - 6, { color: C.woodDark, width: 2.5 });
      for (const a of [200, 250, 300, 345]) g.line(ix + dx + 2, iy + dy - 6, ix + dx + 2 + Math.cos(rad(a)) * 10, iy + dy - 6 + Math.sin(rad(a)) * 7 + 2, { color: '#3f7a35', width: 2.5 });
    }
    // Fog: clear near the boat, thick further out
    if (p.fog && !s.arrived) {
      const c = g.ctx;
      const f = c.createRadialGradient(SEA.x, SEA.y, SEA.see * 0.62, SEA.x, SEA.y, SEA.see);
      f.addColorStop(0, 'rgba(226,233,241,0)');
      f.addColorStop(1, 'rgba(226,233,241,1)');
      c.fillStyle = f;
      c.fillRect(0, 0, 360, SEA.h);
      g.text(352, 14, t('fog'), { size: 11, color: C.soft, align: 'right' });
    }
    // Boat
    const { x, y } = SEA;
    g.path([[x, y - 25], [x + 10, y - 6], [x + 9, y + 20], [x - 9, y + 20], [x - 10, y - 6]], { fill: C.wood, color: C.woodDark, width: 1.8, closed: true });
    g.path([[x, y - 13], [x + 5, y - 3], [x + 5, y + 14], [x - 5, y + 14], [x - 5, y - 3]], { fill: '#e2b77e', closed: true });
    g.path([[x - 15, y - 1], [x + 15, y - 1], [x + 1, y + 7]], { fill: C.paper, color: C.soft, width: 1, closed: true });
    if (s.arrived) g.text(180, 28, t('land'), { size: 15, weight: 'bold', align: 'center', bg: C.paper });
    else if (Math.hypot(b.x, b.y) > 800) g.text(180, 28, t('lost'), { size: 12, weight: 'bold', align: 'center', bg: C.paper });
  });
  g.rect(0, SEA.h, 360, H - SEA.h, { fill: '#f3e6cf' });
  g.line(0, SEA.h, 360, SEA.h, { color: C.woodDark, width: 2 });
  // Compass: the card is fixed to the needle, the mark at the top to the boat
  const [cx, cy, r] = [66, 280, 41];
  g.circle(cx, cy, r + 4, { fill: C.brass, color: C.woodDark, width: 1.2 });
  g.circle(cx, cy, r, { fill: C.paper });
  g.at(cx, cy, () => {
    for (let i = 0; i < 8; i++) {
      const a = rad(i * 45 - 90);
      const label = t(`dir.${['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'][i]}`);
      g.at(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8), () => g.text(0, 0, label, { size: i % 2 ? 9 : 13, weight: 'bold', align: 'center', color: i === 0 ? C.north : i % 2 ? C.soft : C.ink }), rad(i * 45));
    }
    g.path([[0, -23], [5, 0], [-5, 0]], { fill: C.north, closed: true });
    g.path([[0, 23], [5, 0], [-5, 0]], { fill: C.paper, color: C.ink, width: 1, closed: true });
  }, s.ship.a + Math.PI / 2 - b.h);
  g.path([[cx, cy - r + 3], [cx - 6, cy - r - 8], [cx + 6, cy - r - 8]], { fill: C.ink, closed: true });
  g.text(cx + 52, 246, t('frontMark'), { size: 11, wrap: 96, base: 'top', color: C.ink });
  if (v.numbers) g.text(cx + 52, 312, `${fmt((((b.h * 180) / Math.PI) % 360 + 360) % 360, 0)}°`, { size: 14, weight: 'bold' });
  // Chart, north up
  const box = { x: 236, y: 230, w: 116, h: 94 };
  g.rect(box.x, box.y, box.w, box.h, { fill: '#fffaf0', color: C.woodDark, width: 1.2, r: 3 });
  const m = (x: number, y: number) => [box.x + 84 + x * 0.19, box.y + 74 - y * 0.19] as const;
  const [ax, ay] = m(0, 0);
  const [jx, jy] = m(ISLAND.x, ISLAND.y);
  g.line(ax, ay, jx, jy, { color: C.faint, width: 1.2, dash: [4, 3] });
  g.circle(jx, jy, 7, { fill: C.grass, color: C.woodDark, width: 1 });
  g.circle(ax, ay, 3.5, { fill: C.red });
  g.text(jx + 11, jy, t('island'), { size: 10.5, weight: 'bold' });
  g.text(ax - 7, ay + 10, t('start'), { size: 10.5, align: 'center' });
  g.arrow(box.x + 105, box.y + 32, 0, -20, { color: C.ink, width: 1.6 });
  g.text(box.x + 105, box.y + 41, t('dir.n'), { size: 11, weight: 'bold', align: 'center' });
  if (s.arrived || !p.fog) {
    g.clip(box.x, box.y, box.w, box.h, () => {
      g.path([...s.path, [b.x, b.y] as [number, number]].map(([x, y]) => m(x, y)), { color: C.blue, width: 1.8 });
      g.circle(...m(b.x, b.y), 3, { fill: C.blue });
    });
  }
}

export const draw = (g: Pen, s: S, p: P, v: ViewInfo): void => (p.view === 'bowl' ? bowl : sea)(g, s, p, v);
