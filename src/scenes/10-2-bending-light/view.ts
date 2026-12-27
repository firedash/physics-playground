import type { V2 } from '../../engines/rays/optics';
import { clamp, deg, fmt, lerp, rad } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import type { ViewInfo } from '../../kit/types';
import { bend, BUCKET, clears, COIN, coinSeen, exit, N, seems, shift, speed, surfaceY, throughSlab, type P, type S } from './model';

export const H = 340;
export const O = { x: 176, y: 142 };
export const REACH = 118;
const BOTTOM = 286;
const FILL: Record<string, string> = { air: '#eaf4fc', water: '#a9d3ef', glass: '#c3e2d8', diamond: '#d5cfee', mystery: '#eed9b2' };
const tag = { size: 11, weight: 'bold', bg: 'rgba(255,255,255,.8)' } as const;

export function draw(g: Pen, _s: S, p: P, v: ViewInfo): void {
  g.bg(C.paper);
  if (p.view === 'bowl') return bowl(g, p, v);
  if (p.view === 'slab') return slab(g, p, v);
  boundary(g, p, v);
}

/** Name of a material and a bar for how fast light goes in it. */
function card(g: Pen, x: number, y: number, m: string, { t, numbers }: ViewInfo): void {
  g.rect(x - 7, y - 12, 100, numbers ? 62 : 50, { fill: FILL[m], alpha: 0.85, r: 6 });
  g.text(x, y, t(`c.low.${m}`), { size: 13, weight: 'bold' });
  g.text(x, y + 16, t('speed'), { size: 10, color: C.soft });
  g.rect(x, y + 25, 84, 7, { fill: 'rgba(255,255,255,.75)', r: 3 });
  if (m === 'mystery') g.text(x + 42, y + 29, '?', { size: 11, align: 'center', weight: 'bold' });
  else g.rect(x, y + 25, (84 * speed(m)) / 3, 7, { fill: C.velocity, r: 3 });
  if (numbers) g.text(x, y + 42, m === 'mystery' ? 'n = ?' : `n = ${fmt(N[m], m === 'air' ? 0 : 2)}`, { size: 11 });
}

function dial(g: Pen, x: number, y: number, r: number): void {
  g.circle(x, y, r, { fill: 'rgba(255,255,255,.35)', color: C.soft, width: 1 });
  for (let a = 0; a < 360; a += 10) {
    const q = rad(a);
    const long = a % 30 === 0;
    g.line(x + Math.sin(q) * r, y - Math.cos(q) * r, x + Math.sin(q) * (r - (long ? 8 : 4)), y - Math.cos(q) * (r - (long ? 8 : 4)), { color: C.soft, width: long ? 1.2 : 0.7 });
  }
  for (const a of [30, 60]) for (const [sx, sy] of [[-1, -1], [1, 1]]) g.text(x + sx * Math.sin(rad(a)) * (r + 9), y + sy * Math.cos(rad(a)) * (r + 9), String(a), { size: 9, align: 'center', color: C.soft });
}

function mark(g: Pen, x: number, y: number, r: number, from: number, to: number, text: string, color: string): void {
  if (Math.abs(to - from) < 0.02) return;
  g.arc(x, y, r, from, to, { color, width: 2, ccw: to < from });
  // A narrow angle has no room inside, so its label sits on the other side of the normal.
  const small = Math.abs(to - from) < 0.95;
  const m = small ? from - Math.sign(to - from) * 0.6 : (from + to) / 2;
  g.text(x + Math.cos(m) * (r + 13), y + Math.sin(m) * (r + 13), text, { size: 12, weight: 'bold', align: 'center', color, bg: 'rgba(255,255,255,.75)' });
}

function boundary(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const { x, y } = O;
  const i = rad(p.i);
  const r = bend(p);
  g.rect(0, 0, g.w, y, { fill: FILL[p.top] });
  g.rect(0, y, g.w, BOTTOM - y, { fill: FILL[p.low] });
  const din: V2 = [Math.sin(i), Math.cos(i)];
  const dout: V2 = r === null ? [0, 0] : [Math.sin(r), Math.cos(r)];
  const from: V2 = [x - din[0] * 260, y - din[1] * 260];

  if (p.fronts) {
    const wide = 26;
    // The time from one wavefront to the next is the same everywhere, so the gap shrinks as light slows.
    const gap = (m: string) => 22 / N[m];
    const sweep = (d: V2, w: number, m: string, box: [number, number]) =>
      g.clip(0, box[0], g.w, box[1], () => {
        const side = (s: number, e: number): V2 => [x + d[0] * s - d[1] * w * e, y + d[1] * s + d[0] * w * e];
        g.path([side(-300, 1), side(300, 1), side(300, -1), side(-300, -1)], { fill: C.yellow, closed: true, alpha: 0.35 });
        const k0 = (clock * 1.6) % 1;
        for (let k = -34; k < 34; k++) g.line(...side((k + k0) * gap(m), 1), ...side((k + k0) * gap(m), -1), { color: C.ink, width: 1.5, alpha: 0.75 });
      });
    sweep(din, wide, p.top, [0, y]);
    if (r !== null) sweep(dout, (wide * Math.cos(r)) / Math.cos(i), p.low, [y, BOTTOM - y]);
  } else if (p.dial) dial(g, x, y, 74);

  g.line(0, y, g.w, y, { color: C.ink, width: 1.6 });
  g.line(x, 14, x, BOTTOM - 8, { color: C.ink, width: 1.2, dash: [5, 4] });
  g.text(x + 5, 16, t('normal'), { size: 10, color: C.soft });
  g.clip(0, 0, g.w, BOTTOM, () => {
    // A little light is always reflected; all of it if none can get out.
    if (r === null) g.ray([[x, y], [x + din[0] * 260, y - din[1] * 260]], { color: C.ray, width: 3, clock });
    else if (p.i > 0 && !p.fronts) g.line(x, y, x + din[0] * 260, y - din[1] * 260, { color: C.ray, width: 1.3, alpha: 0.4 });
    if (r !== null) {
      g.line(x, y, x + din[0] * 150, y + din[1] * 150, { color: C.soft, width: 1.4, dash: [3, 4] });
      g.ray([from, [x, y], [x + dout[0] * 300, y + dout[1] * 300]], { color: C.ray, width: 3, clock });
    } else g.ray([from, [x, y]], { color: C.ray, width: 3, clock });
  });
  const show = (a: number | null, s: string) => (v.numbers && a !== null ? `${s} = ${fmt(deg(a), s === 'i' ? 0 : 1)}°` : s);
  mark(g, x, y, 40, -Math.PI / 2, -Math.PI / 2 - i, show(i, 'i'), C.blue);
  if (r !== null) mark(g, x, y, 40, Math.PI / 2, Math.PI / 2 - r, show(r, 'r'), C.red);
  card(g, 268, 18, p.top, v);
  card(g, 10, y + 86, p.low, v);

  const how = r === null ? 'turn.none' : p.i === 0 ? 'turn.normal' : Math.abs(r - i) < 1e-6 ? 'turn.same' : r < i ? 'turn.in' : 'turn.out';
  g.text(180, BOTTOM + 15, t(how), { size: 13, weight: 'bold', align: 'center', color: r === null ? C.red : C.ink });
  if (r === null) g.text(180, BOTTOM + 38, t('total'), { size: 11, align: 'center', wrap: 340 });
  else if (p.i > 0) {
    const secret = p.low === 'mystery';
    g.text(180, BOTTOM + 38, `${t('ratio')} = ${v.numbers || secret ? `${fmt(Math.sin(i), 3)} ÷ ${secret ? `sin ${fmt(deg(r), 1)}°` : fmt(Math.sin(r), 3)} = ` : ''}${secret ? '?' : fmt(Math.sin(i) / Math.sin(r), 2)}`, { size: 13, align: 'center', weight: 'bold', color: C.blue });
  }
}

export const TOP = 92;
const CM = 15;
function slab(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const x = 96;
  const h = p.thick * CM;
  g.rect(0, 0, g.w, BOTTOM, { fill: FILL.air });
  g.rect(14, TOP, 332, h, { fill: FILL[p.low], color: C.ink, width: 1.4 });
  const pts = throughSlab(p, h, 330).map(([a, b]) => [a + x, b + TOP] as V2);
  const i = rad(p.i);
  g.clip(0, 0, g.w, BOTTOM, () => {
    const [, a, b] = pts;
    g.line(a[0], a[1], a[0] + Math.sin(i) * 400, a[1] + Math.cos(i) * 400, { color: C.soft, width: 1.5, dash: [5, 4] });
    for (const q of [a, b]) g.line(q[0], q[1] - 36, q[0], q[1] + 36, { color: C.ink, width: 1.1, dash: [4, 4] });
    g.ray(pts, { color: C.ray, width: 3, clock });
    if (shift(p) > 0.12) {
      // Perpendicular from the ray that left the slab to the path it would have taken.
      const q: V2 = [b[0] + Math.sin(i) * 26, b[1] + Math.cos(i) * 26];
      const w = shift(p) * CM;
      const e: V2 = [q[0] + Math.cos(i) * w, q[1] - Math.sin(i) * w];
      g.line(q[0], q[1], e[0], e[1], { color: C.purple, width: 3 });
      const say = v.numbers ? `${t('shift')} ${fmt(shift(p), 1)} cm` : t('shift');
      g.text(clamp(e[0] + 14, 8, 350 - g.measure(say, 11, 'bold')), Math.max(TOP + h + (p.i > 65 ? 34 : 14), e[1] + 6), say, { ...tag, color: C.purple });
    }
  });
  g.text(24, TOP + 14, t(`c.low.${p.low}`), { size: 12, weight: 'bold' });
  g.text(24, 18, t('c.low.air'), { size: 12, weight: 'bold' });
  g.text(24, BOTTOM - 14, t('c.low.air'), { size: 12, weight: 'bold' });
  g.text(180, BOTTOM + 12, t(p.i === 0 ? 'slab.straight' : p.low === 'air' ? 'slab.air' : 'slab.say'), { size: 13, weight: 'bold', align: 'center', base: 'top', wrap: 330 });
}

function eye(g: Pen, x: number, y: number, a: number): void {
  g.at(x, y, () => {
    g.path([[-14, 0], [-5, -8], [6, -8], [12, 0], [6, 8], [-5, 8]], { fill: C.paper, color: C.ink, width: 1.8, closed: true });
    g.circle(-5, 0, 5, { fill: C.blue });
    g.circle(-7, 0, 2.4, { fill: C.ink });
  }, a);
}

function bowl(g: Pen, p: P, v: ViewInfo): void {
  const { t, clock } = v;
  const { left, right, rim, floor } = BUCKET;
  const w = surfaceY(p);
  g.bg(C.day, C.dayLow);
  g.rect(0, floor + 8, g.w, H, { fill: C.woodDark });
  g.rect(left, w, right - left, floor - w, { fill: C.water });
  if (p.fill > 0) g.line(left, w, right, w, { color: C.waterDeep, width: 2 });
  const see = coinSeen(p);
  const coin = (x: number, y: number, ghost: boolean) =>
    g.rect(x - COIN.r, y - 5, COIN.r * 2, 5, ghost ? { color: C.red, width: 1.6, dash: [3, 2], fill: C.brass, alpha: 0.75, r: 2 } : { fill: C.brass, color: C.ink, width: 1, r: 2 });

  if (p.thing === 'coin') {
    coin(COIN.x, floor, false);
    const src: V2 = [COIN.x, floor - 3];
    const [sx, sy] = exit(p, src[0], src[1]);
    const ok = clears(p, src[0], src[1]);
    const run = (k: number): V2 => [sx + (p.ex - sx) * k, sy + (p.ey - sy) * k];
    const stop = (right - 2 - sx) / (p.ex - sx);
    g.ray([src, ...(p.fill > 0 ? [[sx, sy] as V2] : []), ok ? run(0.94) : run(stop)], { color: C.ray, width: 2.4, clock });
    if (ok && p.fill > 0) {
      const q = seems(p, src[0], src[1]);
      g.path([[sx, sy], q], { color: C.red, width: 1.5, dash: [5, 4] });
      coin(q[0], q[1] + 3, true);
      g.line(left - 12, q[1], COIN.x - COIN.r - 3, q[1], { color: C.red, width: 1 });
      g.text(left - 14, q[1], t('coin.seems'), { size: 11, weight: 'bold', color: C.red, align: 'right', wrap: 46 });
    } else if (!ok) g.text(right + 14, run(stop)[1], t('blocked'), { ...tag, color: C.red });
  } else {
    const a: V2 = [92, floor - 2];
    const b: V2 = [178, 92];
    const at = (k: number): V2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const cut = Math.max(0, (floor - 2 - w) / (a[1] - b[1]));
    g.line(...at(cut), ...b, { color: C.orange, width: 6 });
    if (cut > 0) {
      g.line(...a, ...at(cut), { color: C.woodDark, width: 6, alpha: 0.3 });
      const ghost = Array.from({ length: 9 }, (_, j) => seems(p, ...at((cut * j) / 8)));
      g.path(ghost, { color: C.red, width: 5, dash: [5, 3] });
      const from = at(cut * 0.25);
      const e = exit(p, ...from);
      g.ray([from, e, [lerp(e[0], p.ex, 0.94), lerp(e[1], p.ey, 0.94)]], { color: C.ray, width: 1.8, clock });
      g.path([e, ghost[2]], { color: C.red, width: 1.2, dash: [4, 4] });
    }
  }
  g.path([[left - 4, rim], [left - 4, floor + 4], [right + 4, floor + 4], [right + 4, rim]], { color: C.metalDark, width: 8 });
  eye(g, p.ex, p.ey, -0.55);
  g.text(p.ex + 4, p.ey - 20, t('eye'), { size: 11, weight: 'bold', align: 'center' });

  // What the eye sees
  const c = { x: 72, y: 76, r: 52 };
  g.text(12, 12, t('sees'), { size: 11, weight: 'bold' });
  if (p.thing === 'coin') {
    const down = (x: number, y: number) => Math.atan2(y - p.ey, p.ex - x);
    const top = down(left, rim);
    const near = down(right, rim);
    // The bucket's mouth is an oval from the far rim to the near rim; angles of sight map onto it.
    const Y = (a: number) => c.y - 34 + ((a - top) / (near - top)) * 68;
    g.clip(c.x - 60, c.y - 52, 122, 100, () => {
      g.rect(c.x - 60, c.y - 52, 122, 100, { fill: C.wash });
      g.path([[c.x - 52, c.y], [c.x - 40, c.y + 80], [c.x + 40, c.y + 80], [c.x + 52, c.y]], { fill: C.metal, closed: true });
      g.ctx.save();
      g.ctx.beginPath();
      g.ctx.ellipse(c.x, c.y, 52, 34, 0, 0, Math.PI * 2);
      g.ctx.clip();
      g.rect(c.x - 60, c.y - 52, 122, 104, { fill: '#7b8496' });
      if (p.fill > 0) g.ellipse(c.x, Y(down(left, w)) + 34, 50, 34, { fill: C.waterDeep, alpha: 0.8 });
      const [fx, fy] = exit(p, COIN.x - COIN.r, floor - 3);
      const [nx, ny] = exit(p, COIN.x + COIN.r, floor - 3);
      const y1 = Y(down(fx, fy));
      const y2 = Y(down(nx, ny));
      g.ellipse(c.x, (y1 + y2) / 2, 13, Math.max(3, (y2 - y1) / 2), { fill: C.brass, color: C.ink, width: 1.2 });
      g.ctx.restore();
      g.ellipse(c.x, c.y, 52, 34, { color: C.metalDark, width: 4 });
    }, 8);
    g.text(180, 283, t(p.fill === 0 && see !== 'none' ? 'coin.direct' : `coin.${see}`), { size: 13, weight: 'bold', align: 'center', color: C.paper, base: 'top', wrap: 336 });
  } else {
    // From the front: a pencil leaning sideways in the same depth of water
    const k = p.fill / 100;
    const lift = k > 0 ? (seems(p, 135, floor)[1] - w) / (floor - w) : 1;
    g.rect(c.x - 60, c.y - 52, 122, 104, { fill: C.paper, r: 8 });
    const y0 = c.y + 45 - 66 * k;
    g.rect(c.x - 38, y0, 76, 66 * k, { fill: C.water });
    const px = (y: number) => c.x + 34 - ((y - (c.y - 46)) / 91) * 62;
    g.line(px(c.y - 46), c.y - 46, px(y0), y0, { color: C.orange, width: 6 });
    if (k > 0) g.line(px(y0), y0, px(c.y + 43), y0 + (c.y + 43 - y0) * lift, { color: C.orange, width: 6 });
    g.path([[c.x - 40, c.y - 30], [c.x - 38, c.y + 47], [c.x + 38, c.y + 47], [c.x + 40, c.y - 30]], { color: C.metalDark, width: 2 });
    g.text(180, 283, t(k > 0 ? 'pencil.bent' : 'pencil.dry'), { size: 13, weight: 'bold', align: 'center', color: C.paper, base: 'top', wrap: 336 });
  }
}
