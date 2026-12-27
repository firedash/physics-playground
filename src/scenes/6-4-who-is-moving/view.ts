import { clamp, TAU } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { cloud, person, tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { AT, BIN_TOP, BINS, busX, cardAt, CARDS, FAN, GROUND, homeOf, mango, moving, ON_BUS, place, placed, ROAD, sorted, streetX, SWING, WHEEL, type Id, type P, type S } from './model';

export const H = 338;
const HAIR = '#2a1a12';

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'sort') sort(g, s, p, v);
  else street(g, s, p, v);
}

const fruit = (g: Pen, x: number, y: number, r = 6) => {
  g.ellipse(x, y, r * 0.8, r, { fill: '#f0a020', color: '#b86a00', width: 1 }, 0.4);
  g.line(x, y - r, x + 1, y - r - 3, { color: C.woodDark, width: 1.5 });
};

function rider(g: Pen, x: number, y: number, a: number, shirt: string): void {
  // Child on a swing seat; (x, y) is the seat.
  g.at(x, y, () => {
    g.rect(-11, -2, 22, 4, { fill: C.wood, r: 1.5 });
    g.line(-2, -3, -2, -16, { color: shirt, width: 8 });
    g.line(-2, -4, 8, -3, { color: C.ink, width: 4 });
    g.line(8, -3, 10, 7, { color: C.ink, width: 3.5 });
    g.circle(-2, -23, 5.5, { fill: C.skin });
    g.wedge(-2, -23.5, 6, Math.PI, TAU, { fill: HAIR });
  }, a);
}

function street(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const X = (x: number) => streetX(s, p, x);
  g.bg(C.day, C.dayLow);
  cloud(g, 200, 44, 40);
  g.rect(0, GROUND, g.w, 34, { fill: C.grass });
  g.rect(0, 202, g.w, 90, { fill: C.road });
  g.rect(0, 292, g.w, H - 292, { fill: C.wash });
  // Lane marks belong to the street, so they show which observer you are.
  const slide = p.camera === 'bus' ? s.bus % 52 : 0;
  for (let i = -1; i < 9; i++) g.line(i * 52 - slide, 284, i * 52 - slide + 26, 284, { color: C.paper, width: 3 });

  // Tea shop with a ceiling fan
  let x = X(AT.fan);
  g.rect(x - 38, 92, 76, GROUND - 92, { fill: '#f6e7cd', color: C.woodDark, width: 1.4 });
  g.rect(x - 42, 82, 84, 12, { fill: C.blue, r: 2 });
  g.text(x, 88.5, t('shop'), { size: 10, align: 'center', weight: 'bold', color: C.paper });
  g.line(x, 94, x, FAN.y, { color: C.ink, width: 2 });
  for (let i = 0; i < 3; i++) {
    const a = (TAU * s.t) / FAN.T + (i * TAU) / 3;
    g.line(x, FAN.y, x + FAN.rx * Math.cos(a), FAN.y + FAN.ry * Math.sin(a), { color: i ? C.metalDark : C.red, width: 4 });
  }
  g.circle(x, FAN.y, 4, { fill: C.ink });
  g.rect(x - 32, 144, 64, 24, { fill: C.wood, color: C.woodDark, width: 1 });
  g.rect(x - 24, 134, 9, 10, { fill: C.copper, r: 1 });
  g.rect(x + 8, 136, 16, 8, { fill: C.metal, r: 2 });

  // Swing
  x = X(AT.swing);
  for (const k of [-1, 1]) g.line(x + k * 30, SWING.top - 2, x + k * 38, GROUND, { color: C.woodDark, width: 4 });
  g.line(x - 33, SWING.top - 2, x + 33, SWING.top - 2, { color: C.woodDark, width: 5 });
  const seat = place(s, p, 'swing');
  const a = Math.atan2(seat[0] - x, seat[1] - SWING.top);
  g.line(x, SWING.top, seat[0], seat[1], { color: C.ink, width: 1.6 });
  rider(g, seat[0], seat[1], -a, C.purple);

  // Mango tree, and the person standing under it
  x = X(AT.tree);
  tree(g, x, GROUND + 2, 112);
  for (const [dx, dy] of [[-8, 86], [14, 78], [24, 104]]) fruit(g, x + dx, dy, 4.5);
  fruit(g, x - 21, mango(s.t).y);
  person(g, X(AT.watcher), GROUND + 4, 46, { shirt: C.green });

  // Merry-go-round: children at the back first
  x = X(AT.wheel);
  g.ellipse(x, WHEEL.y + 14, WHEEL.rx + 7, WHEEL.ry + 4, { fill: C.metalDark });
  g.ellipse(x, WHEEL.y + 11, WHEEL.rx + 7, WHEEL.ry + 4, { fill: C.yellow, color: C.woodDark, width: 1 });
  const kids = [0, 1, 2].map((i) => {
    const q = (TAU * s.t) / WHEEL.T + (i * TAU) / 3;
    return { x: x + WHEEL.rx * Math.cos(q), y: WHEEL.y + WHEEL.ry * Math.sin(q), c: [C.red, C.blue, C.green][i] };
  });
  const kid = (k: (typeof kids)[0]) => {
    g.line(k.x, k.y + 10, k.x, k.y - 4, { color: k.c, width: 9 });
    g.circle(k.x, k.y - 12, 5.5, { fill: C.skin });
    g.wedge(k.x, k.y - 12.5, 6, Math.PI, TAU, { fill: HAIR });
  };
  kids.filter((k) => k.y < WHEEL.y).forEach(kid);
  g.line(x, WHEEL.y + 10, x, 98, { color: C.metalDark, width: 4 });
  g.path([[x - 42, 104], [x, 84], [x + 42, 104]], { fill: C.red, closed: true });
  kids.filter((k) => k.y >= WHEEL.y).forEach(kid);
  // A house further along, to fill the street
  x = X(430);
  g.rect(x - 32, 118, 64, 50, { fill: '#e7c7bd', color: C.woodDark, width: 1.2 });
  g.path([[x - 38, 119], [x, 92], [x + 38, 119]], { fill: C.woodDark, closed: true });
  g.rect(x - 8, 140, 16, 28, { fill: C.wood });

  bus(g, busX(s, p), s, p);

  // Paths, tags and the eye that says who is looking
  for (const [id, path] of Object.entries(s.traces) as [Id, ([number, number] | null)[]][]) {
    let run: [number, number][] = [];
    const flush = () => {
      g.path(run, { color: C.paper, width: 5, alpha: 0.75 });
      g.path(run, { color: C.purple, width: 2.6 });
      run = [];
    };
    for (const q of path) q ? run.push(q) : flush();
    flush();
    const [px, py] = place(s, p, id);
    const on = moving(s, p, id);
    g.circle(px, py, 5, { fill: on ? C.purple : C.paper, color: C.purple, width: 2 });
    const word = t(on ? 'tag.moving' : 'tag.rest');
    const w = g.measure(word, 11, 'bold') + 12;
    const ty = id === 'bag' ? py - 22 : ON_BUS[id] ? ROAD - 25 : id === 'tree' ? 62 : id === 'fan' ? 128 : 184;
    const tx = clamp(id === 'fan' || id === 'swing' || id === 'wheel' ? X(AT[id]) : px, w / 2 + 2, g.w - w / 2 - 2);
    if (px > -20 && px < g.w + 20) {
      g.rect(tx - w / 2, ty - 9, w, 18, { fill: on ? C.purple : C.paper, color: C.purple, width: 1.4, r: 9 });
      g.text(tx, ty + 0.5, word, { size: 11, align: 'center', weight: 'bold', color: on ? C.paper : C.purple });
    }
  }
  const me = place(s, p, p.camera === 'bus' ? 'passenger' : 'watcher');
  const y = me[1] - (p.camera === 'bus' ? 18 : 27);
  if (!s.traces[p.camera === 'bus' ? 'passenger' : 'watcher']) {
    g.path([[me[0] - 5, y - 2], [me[0] + 5, y - 2], [me[0], y + 5]], { fill: C.ink, closed: true });
    g.text(me[0], y - 9, t('you'), { size: 11, align: 'center', weight: 'bold', bg: '#fff3c4' });
  }
  g.rect(6, 5, 348, 22, { fill: '#fff3c4', color: C.ink, width: 1, r: 11 });
  g.text(180, 16, t(p.camera === 'bus' ? 'cam.bus' : 'cam.road'), { size: 12, align: 'center', weight: 'bold' });
  g.text(180, 311, t(p.speed === 0 ? 'hint.stop' : Object.keys(s.traces).length ? (p.camera === 'bus' ? 'hint.bus' : 'hint.road') : 'hint.tap'), { size: 12, align: 'center', weight: 'bold' });
}

function bus(g: Pen, x: number, s: S, p: P): void {
  const y = ROAD;
  g.rect(x - 34, y - 90, 70, 4, { color: C.metalDark, width: 1.4 });
  g.rect(x - 12, y - 102, 32, 16, { fill: C.copper, color: C.woodDark, width: 1.2, r: 3 });
  g.line(x + 4, y - 102, x + 4, y - 86, { color: C.yellow, width: 3 });
  g.rect(x - 78, y - 84, 156, 74, { fill: C.red, r: 8 });
  g.rect(x - 78, y - 36, 156, 4, { fill: C.paper, alpha: 0.85 });
  for (const w of [-72, -34, 4]) g.rect(x + w, y - 78, 34, 36, { fill: '#eaf4fc', r: 3 });
  g.rect(x + 42, y - 78, 36, 36, { fill: '#eaf4fc', r: 3 });
  const head = (hx: number, shirt: string, cap?: string) => {
    g.path([[x + hx - 9, y - 42], [x + hx - 7, y - 51], [x + hx + 7, y - 51], [x + hx + 9, y - 42]], { fill: shirt, closed: true });
    g.circle(x + hx, y - 58, 7, { fill: C.skin });
    g.wedge(x + hx, y - 59, 7.5, Math.PI, TAU, { fill: cap ?? HAIR });
  };
  head(-50, C.blue);
  head(57, '#b9a26a', '#8c7434');
  g.line(x + 70, y - 42, x + 66, y - 54, { color: C.ink, width: 2.5 });
  for (const w of [-46, 48]) {
    g.circle(x + w, y - 10, 13, { fill: C.ink });
    for (let i = 0; i < 2; i++) {
      const q = s.bus / 13 + (i * Math.PI) / 2;
      g.line(x + w - Math.cos(q) * 8, y - 10 - Math.sin(q) * 8, x + w + Math.cos(q) * 8, y - 10 + Math.sin(q) * 8, { color: C.metal, width: 2.4 });
    }
  }
  if (p.speed === 0) g.circle(x - 75, y - 28, 4, { fill: '#ff5a36', color: C.paper, width: 1 });
}

// ── Sorting ───────────────────────────────────────────────────────────────

/** Small moving picture of each kind of motion, about 46 × 40. */
function icon(g: Pen, id: string, x: number, y: number, t: number): void {
  if (id === 'swing') {
    const a = 0.6 * Math.cos(t * 3);
    g.line(x - 20, y - 20, x + 20, y - 20, { color: C.woodDark, width: 3 });
    const q = [x + Math.sin(a) * 32, y - 20 + Math.cos(a) * 32];
    g.line(x, y - 20, q[0], q[1], { width: 1.5 });
    g.at(q[0], q[1], () => rider(g, 0, 0, 0, C.purple), -a, 0.7);
  } else if (id === 'mango') {
    const q = Math.min(1, (t % 1.6) / 0.9) ** 2;
    g.circle(x - 6, y - 18, 8, { fill: '#6fa35c' });
    g.circle(x + 6, y - 18, 8, { fill: '#5f9150' });
    g.line(x - 20, y + 20, x + 20, y + 20, { color: C.grass, width: 3 });
    fruit(g, x, y - 12 + q * 25, 6);
  } else if (id === 'fan') {
    for (let i = 0; i < 3; i++) g.at(x, y, () => g.rect(0, -4, 21, 8, { fill: i ? C.metalDark : C.red, r: 3 }), t * 4 + (i * TAU) / 3);
    g.circle(x, y, 5, { fill: C.ink });
  } else if (id === 'wheel') {
    g.circle(x, y, 20, { fill: C.yellow, color: C.woodDark, width: 1.4 });
    for (let i = 0; i < 3; i++) {
      const a = t * 1.8 + (i * TAU) / 3;
      g.line(x, y, x + Math.cos(a) * 19, y + Math.sin(a) * 19, { color: C.woodDark, width: 1.4 });
      g.circle(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 4.5, { fill: [C.red, C.blue, C.green][i] });
    }
  } else if (id === 'string') {
    const b = 9 * Math.cos(t * 9);
    g.rect(x - 24, y - 12, 5, 24, { fill: C.woodDark });
    g.rect(x + 19, y - 12, 5, 24, { fill: C.woodDark });
    const pts = (k: number) => Array.from({ length: 13 }, (_, i) => [x - 19 + (i * 38) / 12, y + k * Math.sin((i * Math.PI) / 12)] as const);
    g.path(pts(9), { color: C.faint, width: 1 });
    g.path(pts(-9), { color: C.faint, width: 1 });
    g.path(pts(b), { color: C.brass, width: 2.4 });
  } else {
    const q = ((t * 14) % 50) - 25;
    g.line(x - 24, y + 14, x + 24, y + 14, { color: C.road, width: 5 });
    g.clip(x - 25, y - 20, 50, 40, () => {
      g.rect(x + q - 14, y - 7, 28, 16, { fill: C.red, r: 3 });
      for (let i = 0; i < 3; i++) g.rect(x + q - 11 + i * 8, y - 4, 6, 6, { fill: C.day });
      for (const w of [-8, 8]) g.circle(x + q + w, y + 10, 3.5, { fill: C.ink });
    });
  }
}

function sort(g: Pen, s: S, _p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.wash);
  BINS.forEach((b, i) => {
    g.rect(4 + i * 120, BIN_TOP, 112, H - BIN_TOP - 4, { fill: C.paper, color: C.soft, width: 1.4, dash: [6, 4], r: 8 });
    g.text(60 + i * 120, BIN_TOP + 11, t(`bin.${b}`), { size: 11.5, align: 'center', weight: 'bold' });
    g.text(60 + i * 120, BIN_TOP + 25, t(`name.${b}`), { size: 10.5, align: 'center', color: C.soft });
  });
  const all = placed(s) === CARDS.length;
  g.text(180, 9, all ? t(sorted(s) === CARDS.length ? 'sort.yes' : 'sort.no', { n: sorted(s) }) : t('sort.ask'), { size: 12, align: 'center', weight: 'bold', color: all && sorted(s) === CARDS.length ? '#007a59' : C.ink });
  CARDS.forEach((_, i) => {
    const [x, y] = homeOf(i);
    g.rect(x - 56, y - 32, 112, 68, { color: C.line, width: 1.2, r: 8 });
  });
  const order = CARDS.map((_, i) => i).sort((a, b) => Number(s.cards[a].held) - Number(s.cards[b].held));
  for (const i of order) {
    const c = s.cards[i];
    const [x, y] = cardAt(s, i);
    if (c.bin && !c.held) {
      g.rect(x - 26, y - 23, 52, 46, { fill: '#f7fafe', color: C.faint, width: 1, r: 6 });
      g.at(x, y, () => icon(g, CARDS[i].id, 0, 0, s.t), 0, 0.82);
      if (all) {
        const ok = c.bin === CARDS[i].kind;
        g.circle(x + 20, y - 17, 7, { fill: ok ? C.green : C.red });
        g.text(x + 20, y - 16.5, ok ? '✓' : '✗', { size: 10, align: 'center', weight: 'bold', color: C.paper });
      }
    } else {
      g.rect(x - 56, y - 32, 112, 68, { fill: C.paper, color: c.held ? C.blue : C.faint, width: c.held ? 2.4 : 1.4, r: 8 });
      g.at(x, y - 6, () => icon(g, CARDS[i].id, 0, 0, s.t), 0, 0.88);
      g.text(x, y + 27, t(`card.${CARDS[i].id}`), { size: 10.5, align: 'center', weight: 'bold' });
    }
  }
}
