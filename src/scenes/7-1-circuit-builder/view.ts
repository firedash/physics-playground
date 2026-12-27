import { charges, halo, wire } from '../../engines/circuits/flow';
import { part, symbol, type Kind } from '../../engines/circuits/symbols';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { cell } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { counts, current, GAP, glow, PARTS, partOf, PLACES, status, type P, type S } from './model';

export const H = 338;
const PITCH = 80;
const X0 = 32;
const Y0 = 54;
const post = (c: number, r: number): [number, number] => [X0 + c * PITCH, Y0 + r * PITCH];
export const mid = (k: number): [number, number] => {
  const [x, y] = post(PLACES[k].c, PLACES[k].r);
  return PLACES[k].down ? [x, y + PITCH / 2] : [x + PITCH / 2, y];
};
const turn = (k: number) => (PLACES[k].down ? Math.PI / 2 : 0);
export const TRAY = { x: 6, y: 272, w: 49.7, h: 60 };
export const trayX = (i: number) => TRAY.x + TRAY.w * (i + 0.5);

/** Everyday things for the test gap, about 46 px long, lying along +x. */
function thing(g: Pen, name: string): void {
  if (name === 'key') {
    g.circle(-14, 0, 8, { color: C.brass, width: 4.5 });
    g.line(-6, 0, 20, 0, { color: C.brass, width: 4.5 });
    for (const x of [12, 18]) g.line(x, 1, x, 7, { color: C.brass, width: 3.5 });
  } else if (name === 'eraser') {
    g.rect(-20, -8, 40, 16, { fill: '#f3f0ea', color: C.soft, width: 1, r: 4 });
    g.rect(-6, -8, 26, 16, { fill: '#5a8fd0', r: 2 });
  } else if (name === 'lead') {
    g.rect(-23, -2.2, 46, 4.4, { fill: '#3c3f46', r: 2 });
    g.line(-20, -0.8, 18, -0.8, { color: '#878c98', width: 1 });
  } else if (name === 'comb') {
    g.rect(-22, -9, 44, 6, { fill: '#c2568e', r: 2 });
    for (let x = -20; x <= 20; x += 4) g.line(x, -4, x, 8, { color: '#c2568e', width: 1.8 });
  } else if (name === 'spoon') {
    g.line(-20, 0, 8, 0, { color: C.metalDark, width: 4 });
    g.ellipse(14, 0, 10, 7, { fill: '#c6cedb', color: C.metalDark, width: 1.5 });
  } else if (name === 'bangle') {
    g.circle(0, 0, 14, { color: '#2f9d8a', width: 5 });
    g.circle(0, 0, 14, { color: '#bfeee4', width: 1.4 });
  }
}

function gap(g: Pen, object: string): void {
  for (const s of [-1, 1]) {
    g.line(s * 40, 0, s * 26, 0, { color: '#5b6680', width: 4 });
    if (object === 'none') g.path([[s * 27, -5], [s * 17, -2], [s * 17, 2], [s * 27, 5]], { fill: C.red, closed: true });
  }
  if (object === 'none') g.line(-14, 0, 14, 0, { color: C.faint, width: 1.5, dash: [3, 4] });
  thing(g, object);
  if (object !== 'none') for (const s of [-1, 1]) g.path([[s * 28, -6], [s * 15, -3], [s * 15, 3], [s * 28, 6]], { fill: C.red, closed: true, alpha: 0.92 });
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const now = status(s);
  g.bg('#eaf1fa', '#f8fbff');

  // Bench board and its posts
  g.rect(6, 28, 212, 212, { fill: '#e3cda6', color: '#c5a877', width: 1.5, r: 10 });
  g.text(12, 15, t(`title.${p.view}`), { size: 11, weight: 'bold' });
  PLACES.forEach((_, k) => {
    const [x, y] = mid(k);
    const c = s.slots[k];
    const o = { rot: turn(k), flip: /[CD]/.test(c), closed: c === 'S', glow: glow(s, k) };
    if (c === '.') {
      const aim = p.hand !== 'remove';
      g.at(x, y, () => g.line(-26, 0, 26, 0, { color: '#a98a5a', width: 2, dash: [4, 5], alpha: aim ? 0.8 : 0.35 }), o.rot);
      if (aim) g.text(x, y, '+', { size: 15, align: 'center', color: '#7c5f33', weight: 'bold', bg: '#e3cda6' });
    } else if (c === 'g') g.at(x, y, () => gap(g, p.object), o.rot);
    else part(g, /c/i.test(c) ? 'wire' : (partOf(c) as Kind), x, y, PITCH, o);
  });
  PLACES.forEach((q, k) => {
    const i = current(s, k);
    const [x, y] = post(q.c, q.r);
    if (Math.abs(i) > 1e-4) charges(g, [[x, y], q.down ? [x, y + PITCH] : [x + PITCH, y]], s.moved[k], { gap: GAP });
  });
  PLACES.forEach((_, k) => {
    if (!/c/i.test(s.slots[k])) return;
    const [x, y] = mid(k);
    if (Math.abs(current(s, k)) > 0.9) halo(g, x, y, 44, 0.8 + 0.2 * Math.sin(v.clock * 8), '213,60,0');
    g.at(x, y, () => cell(g, 0, 0, 54), turn(k), s.slots[k] === 'C' ? -1 : 1, 1);
  });
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) g.circle(...post(c, r), 6, { fill: C.brass, color: C.woodDark, width: 1.4 });

  const n = p.count ? counts(s) : null;
  if (n) {
    const [x, y] = mid(n.k);
    const down = PLACES[n.k].down;
    const side = PLACES[n.k].c === 0 ? 1 : -1;
    [-32, 32].forEach((d, e) => {
      const [gx, gy] = down ? [x, y + d] : [x + d, y];
      const [lx, ly] = down ? [gx + side * 22, gy] : [gx, PLACES[n.k].r === 0 ? gy + 20 : gy - 20];
      g.line(gx, gy, lx, ly, { color: C.purple, width: 1.5 });
      g.at(gx, gy, () => g.line(0, -9, 0, 9, { color: C.purple, width: 2.5 }), turn(n.k));
      g.text(lx, ly, String(e ? n.second : n.first), { size: 12, align: 'center', weight: 'bold', color: C.paper, bg: C.purple });
    });
  }

  // The same circuit as a diagram
  g.rect(226, 28, 128, 212, { fill: C.paper, color: C.line, width: 1.5, r: 10 });
  g.text(290, 42, t('diagram'), { size: 11, align: 'center', weight: 'bold', color: C.soft });
  const D = 46;
  const [dx, dy] = [244, 84];
  PLACES.forEach((q, k) => {
    const c = s.slots[k];
    if (c === '.') return;
    const x = dx + q.c * D + (q.down ? 0 : D / 2);
    const y = dy + q.r * D + (q.down ? D / 2 : 0);
    const live = Math.abs(current(s, k)) > 1e-4;
    symbol(g, partOf(c) as Kind, x, y, D, { rot: turn(k), flip: /[CD]/.test(c), closed: c === 'S' || (c === 'g' && live), glow: glow(s, k), color: live ? '#a85f00' : C.ink, width: live ? 2.3 : 1.7 });
  });
  if (p.view === 'repair') {
    g.text(290, 200, t('fixed'), { size: 11, align: 'center', color: C.soft });
    for (let k = 1; k <= 4; k++) {
      const done = !!s.fixed[k];
      g.circle(218 + k * 29, 220, 10, { fill: done ? C.green : C.wash, color: done ? C.green : C.faint, width: 1.3 });
      g.text(218 + k * 29, 220.5, done ? '✓' : String(k), { size: 11, align: 'center', weight: 'bold', color: done ? C.paper : C.soft });
    }
  }

  // What is happening, in words
  const good = now === 'flow' || now === 'led';
  g.rect(6, 245, 348, 21, { fill: now === 'short' ? '#fbe0d2' : good ? '#fff0bd' : '#e4eaf4', r: 6 });
  g.text(180, 256, t(`st.${now}`), { size: 11.5, align: 'center', weight: 'bold' });

  // Tray
  PARTS.forEach((name, i) => {
    const on = p.hand === name;
    const x = trayX(i);
    g.rect(x - 23.5, TRAY.y, 47, TRAY.h, { fill: on ? '#fff0bd' : C.paper, color: on ? C.ink : C.line, width: on ? 2.4 : 1.2, r: 8 });
    g.at(x, TRAY.y + 23, () => {
      if (name === 'remove') {
        g.line(-9, -9, 9, 9, { color: C.red, width: 4 });
        g.line(9, -9, -9, 9, { color: C.red, width: 4 });
      } else if (name === 'gap') gap(g, 'none');
      else part(g, name as Kind, 0, 0, 56, {});
    }, 0, name === 'remove' ? 0.9 : name === 'gap' ? 0.54 : 0.62);
    g.text(x, TRAY.y + TRAY.h - 11, t(`part.${name}`), { size: 10, align: 'center', weight: on ? 'bold' : 'normal' });
  });
}
