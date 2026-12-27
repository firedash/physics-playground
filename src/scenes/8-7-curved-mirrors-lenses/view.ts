import { aim, bendRay, blurred, drawAxis, drawElement, drawRay, drawScreen, names, RAY } from '../../engines/rays/bench';
import type { V2 } from '../../engines/rays/optics';
import { clamp } from '../../kit/format';
import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { candle, sun } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { bench, EYE, flipped, gathers, look, MIRROR, seen, sight, spot, surface, TRAFFIC, type P, type S } from './model';

export const H = 322;
const FLOOR = 170;
const label = { size: 11, weight: 'bold', align: 'center', bg: 'rgba(255,255,255,.85)' } as const;

/** Candle whose height may be negative (upside down). A virtual one is pale with a dashed outline. */
function flame(g: Pen, x: number, y: number, h: number, real = true): void {
  const a = Math.abs(h);
  if (a < 1) return;
  g.fade(real ? 1 : 0.5, () => candle(g, x, y, a, h > 0 ? 1 : -1));
  if (!real) g.rect(x - a * 0.13, h > 0 ? y - a : y, a * 0.26, a, { color: C.red, width: 1.3, dash: [4, 3], r: 3 });
}

export function draw(g: Pen, _s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.paper);
  g.rect(0, FLOOR, g.w, H - FLOOR, { fill: C.paper });
  if (p.view === 'road') return road(g, p, v);
  if (p.view === 'sunlight') return sunlight(g, p, v);
  const { t, clock } = v;
  const b = bench(p);
  const q = look(p);
  const dir = q.mirror ? -1 : 1;
  const ix = b.x + dir * q.w * b.k;
  const ox = b.x - b.d * b.k;
  const h = q.m * b.h * b.k;
  g.clip(0, 0, g.w, FLOOR, () => {
    drawAxis(g, b, { marks: false, w: g.w });
    drawElement(g, b);
    if (p.screen) drawScreen(g, b.x + dir * p.sx * b.k, b.y, 58);
    if (p.rays) {
      drawRay(g, b, aim(b, 'parallel'), { color: RAY.parallel, clock, tag: '1' });
      drawRay(g, b, aim(b, 'centre'), { color: RAY.centre, clock, tag: '2' });
    }
    if (Number.isFinite(h)) flame(g, ix, b.y, h, q.real);
    flame(g, ox, b.y, b.h * b.k);
  });
  const at = names(b, FLOOR);
  g.text(clamp(at.object[0], 26, 334), at.object[1], t('candle'), { ...label, color: C.green });
  const inside = ix > 8 && ix < g.w - 8 && b.y - h > -6 && b.y - h < FLOOR + 8;
  if (inside) g.text(clamp(at.image[0], 24, 336), at.image[1], t('image'), { ...label, color: C.red });
  else {
    const right = q.mirror !== q.real;
    g.text(right ? g.w - 8 : 8, 16, t(!Number.isFinite(h) ? 'off.never' : right ? 'off.right' : 'off.left'), { ...label, align: right ? 'right' : 'left', color: C.red });
  }

  g.line(0, FLOOR, g.w, FLOOR, { color: C.line, width: 1 });
  // Three plain words for the image
  const tags = !Number.isFinite(h)
    ? [t('tag.none')]
    : [t(q.size > 1.03 ? 'tag.bigger' : q.size < 0.97 ? 'tag.smaller' : 'tag.same'), t(h < 0 ? 'tag.inverted' : 'tag.upright'), t(q.real ? 'tag.catch' : 'tag.nocatch')];
  g.text(12, FLOOR + 15, t('image.title'), { size: 12, weight: 'bold' });
  tags.forEach((s, i) => {
    const y = FLOOR + 27 + i * 39;
    g.rect(12, y, 158, 34, { fill: C.wash, color: i === 2 ? (q.real ? C.green : C.red) : C.line, width: 1.4, r: 7 });
    if (tags.length === 1) g.text(28, y + 17, '✗', { size: 15, align: 'center', weight: 'bold', color: C.red });
    else if (i === 0) {
      g.circle(28, y + 17, 5, { color: C.soft, width: 1.5 });
      g.circle(28, y + 17, clamp(5 * q.size, 2, 11), { color: C.red, width: 1.5 });
    } else if (i === 1) g.arrow(28, y + 17 + (h < 0 ? -9 : 9), 0, h < 0 ? 18 : -18, { color: C.red, width: 2.5 });
    else g.text(28, y + 17, q.real ? '✓' : '✗', { size: 15, align: 'center', weight: 'bold', color: q.real ? C.green : C.red });
    g.text(46, y + 17, s, { size: 11.5, weight: 'bold', wrap: 122 });
  });

  // Right: what the screen catches, or the two candles side by side
  const box = { x: 184, y: FLOOR + 27, w: 164, h: 100 };
  g.text(box.x, FLOOR + 15, t(p.screen ? 'screen.title' : 'compare'), { size: 12, weight: 'bold' });
  if (p.screen) {
    g.rect(box.x, box.y, box.w, box.h, { fill: '#59667f', r: 3 });
    g.clip(box.x + 4, box.y + 4, box.w - 8, box.h - 8, () => {
      g.rect(box.x, box.y, box.w, box.h, { fill: '#f4efe0' });
      g.at(box.x + box.w / 2, box.y + 14, () => blurred(g, q.blur * 2.4, () => candle(g, 0, 0, clamp((p.sx / p.d) * 44, 2, 220), -1), q.real ? 1 : 0.6));
    });
    g.text(box.x + box.w / 2, box.y + box.h + 13, t(q.sharp ? 'screen.sharp' : q.real ? 'screen.blur' : 'screen.none'), { size: 11, align: 'center', weight: 'bold', color: q.sharp ? C.green : C.red });
  } else {
    const top = Number.isFinite(q.size) ? Math.min(46, 88 / Math.max(1, q.size)) : 46;
    const y = box.y + box.h - 8;
    g.rect(box.x, box.y, box.w, box.h, { fill: C.wash, r: 6 });
    g.line(box.x + 10, y, box.x + box.w - 10, y, { color: C.soft, width: 1.2 });
    flame(g, box.x + 44, y, top);
    if (Number.isFinite(h)) flame(g, box.x + 118, h < 0 ? y - top * q.size : y, Math.sign(h) * top * q.size, q.real);
    g.text(box.x + 44, y + 17, t('candle'), { size: 11, align: 'center', color: C.green, weight: 'bold' });
    g.text(box.x + 118, y + 17, t('image'), { size: 11, align: 'center', color: C.red, weight: 'bold' });
  }
}

function sunlight(g: Pen, p: P, { t, clock }: ViewInfo): void {
  const b = bench(p);
  const q = look(p);
  const dir = q.mirror ? -1 : 1;
  const px = b.x + dir * p.sx * b.k;
  const s = spot(p);
  g.clip(0, 0, g.w, FLOOR, () => {
    drawAxis(g, b, { marks: false, w: g.w });
    const half = q.mirror ? 11 : 52; // a small paper in front of a mirror, so it shades little
    for (let i = -4; i <= 4; i++) {
      if (q.mirror && i === 0) continue;
      const r = bendRay(b, (i / 4) * 21);
      const start: V2 = [-20, r.into[1][1]];
      // Light that lands on the paper stops there.
      const [a, z] = r.out;
      const k = (px - a[0]) / (z[0] - a[0]);
      const py = a[1] + (z[1] - a[1]) * k;
      const end: V2 = k > 0 && k < 1 && Math.abs(py - b.y) < half ? [px, py] : z;
      g.ray([start, a, end], { color: C.ray, width: 1.5, clock });
      if (r.back) g.path(r.back, { color: C.ray, width: 1.1, dash: [4, 4] });
    }
    drawElement(g, b);
    g.rect(px - 2.5, b.y - half, 5, half * 2, { fill: C.paper, color: C.ink, width: 1.4 });
    g.line(px - dir * 3, b.y - Math.min(half - 1, s * b.k), px - dir * 3, b.y + Math.min(half - 1, s * b.k), { color: C.yellow, width: 4 });
    const fx = b.x + dir * q.w * b.k;
    if (fx > 4 && fx < 356) {
      g.circle(fx, b.y, 3.5, { fill: C.red });
      const say = t(q.real ? 'focus' : 'focus.seem');
      const w = g.measure(say, 11, 'bold') / 2 + 6;
      g.text(clamp(fx, w, g.w - w), b.y + 64, say, { ...label, color: C.red });
      g.line(fx, b.y + 5, fx, b.y + 56, { color: C.red, width: 1, dash: [2, 3] });
    }
    g.rect(4, 3, g.measure(t('sunlight'), 11, 'bold') + 42, 27, { fill: '#eef5fc', r: 8 });
    sun(g, 19, 16.5, 7.5);
    g.text(38, 17, t('sunlight'), { size: 11, weight: 'bold' });
  });
  g.line(0, FLOOR, g.w, FLOOR, { color: C.line, width: 1 });
  const hot = s < 1 && gathers(p);
  g.text(12, FLOOR + 15, t('paper.title'), { size: 12, weight: 'bold' });
  g.rect(12, FLOOR + 27, 150, 112, { fill: '#b9b39f', color: C.ink, width: 1.2, r: 2 });
  g.clip(12, FLOOR + 27, 150, 112, () => {
    const c: V2 = [87, FLOOR + 83];
    const bright = clamp((21 / s) ** 2 / 60, 0.12, 1);
    g.circle(c[0], c[1], s * 3.2, { fill: '#fff6cf', alpha: bright });
    if (hot) {
      g.circle(c[0], c[1], 7, { fill: '#7a4a1e' });
      g.circle(c[0], c[1], 3.2, { fill: '#fffbe6' });
      for (let i = 0; i < 6; i++) {
        const k = (clock * 0.35 + i / 6) % 1;
        g.circle(c[0] + Math.sin(k * 7 + i) * 7 * k, c[1] - 8 - k * 46, 3 + k * 7, { fill: C.soft, alpha: 0.35 * (1 - k) });
      }
    }
  });
  const say = hot ? 'paper.hot' : gathers(p) ? (Math.abs(p.sx - b.f) < 6 ? 'paper.near' : 'paper.patch') : 'paper.spread';
  g.text(176, FLOOR + 50, t(say), { size: 13, weight: 'bold', wrap: 172, color: hot ? C.red : C.ink });
  g.text(176, FLOOR + 110, t('paper.safe'), { size: 11, wrap: 172, color: C.soft });
}

const PAINT = [C.green, C.red, C.purple, C.blue, C.woodDark];
/** Front of a road user, w pixels wide, standing on y. */
function front(g: Pen, i: number, x: number, y: number, w: number, up: number): void {
  g.at(x, y, () => {
    const c = PAINT[i];
    if (i === 3 || i === 4) {
      g.circle(0, -1.5, 0.28, { fill: C.skin });
      g.rect(-0.35, -1.2, 0.7, 1.2, { fill: c, r: 0.2 });
    } else {
      const h = i === 1 ? 1.35 : i === 0 ? 1.15 : 0.8;
      g.rect(-0.4, -0.12, 0.2, 0.12, { fill: C.ink });
      g.rect(0.2, -0.12, 0.2, 0.12, { fill: C.ink });
      g.rect(-0.5, -h, 1, h - 0.08, { fill: c, r: 0.12 });
      g.rect(-0.38, -h + 0.12, 0.76, h * 0.38, { fill: '#e8f4fb', r: 0.05 });
      g.circle(-0.32, -0.25, 0.08, { fill: C.yellow });
      g.circle(0.32, -0.25, 0.08, { fill: C.yellow });
    }
  }, 0, w, w * up);
  g.text(x, y - w * up * (i > 2 ? 0.62 : 0.26), String(i + 1), { size: clamp(w * 0.42, 10, 14), align: 'center', weight: 'bold', color: C.paper });
}

function road(g: Pen, p: P, { t }: ViewInfo): void {
  g.rect(0, 0, g.w, FLOOR, { fill: '#cfe0c0' });
  g.rect(0, 10, g.w, 128, { fill: '#aab3c0' });
  for (const y of [53, 96]) for (let x = 6; x < 360; x += 34) g.line(x, y, x + 16, y, { color: C.paper, width: 2 });
  const n = 24;
  const lines = Array.from({ length: n + 1 }, (_, j) => sight(p, ((j / n) * 2 - 1) * 0.99));
  g.clip(0, 0, g.w, FLOOR, () => {
    // Everything the mirror shows lies in the yellow region.
    const whole = lines.filter((l) => l.length > 2);
    g.path([...whole.map((l) => l[1]), ...whole.map((l) => l[2]).reverse()], { fill: C.yellow, closed: true, alpha: 0.45 });
    for (const j of [0, n]) g.path(lines[j], { color: C.ray, width: 1.6 });
    TRAFFIC.forEach((c, i) => {
      if (i > 2) g.circle(c.p[0], c.p[1], c.r, { fill: PAINT[i], color: C.paper, width: 1.5 });
      else g.rect(c.p[0] - c.r * 1.3, c.p[1] - c.r * 0.85, c.r * 2.6, c.r * 1.7, { fill: PAINT[i], color: C.paper, width: 1.5, r: 4 });
      g.text(c.p[0], c.p[1], String(i + 1), { size: 12, align: 'center', weight: 'bold', color: C.paper });
    });
    // Scooter from above, driving left
    g.rect(EYE[0] - 40, EYE[1] - 5, 66, 10, { fill: C.blue, r: 5 });
    g.line(EYE[0] - 30, EYE[1] - 17, EYE[0] - 30, EYE[1] + 17, { width: 3 });
    g.circle(EYE[0], EYE[1], 9, { fill: C.orange, color: C.ink, width: 1.2 });
    g.path([[EYE[0] - 9, EYE[1] - 3], [EYE[0] - 13, EYE[1]], [EYE[0] - 9, EYE[1] + 3]], { fill: C.ink, closed: true });
    const s = surface(p);
    const pts = 'c' in s ? Array.from({ length: 9 }, (_, i): V2 => { const a = s.mid! + s.half! * (i / 4 - 1); return [s.c[0] + Math.cos(a) * s.r, s.c[1] + Math.sin(a) * s.r]; }) : [s.a, s.b];
    g.path(pts, { color: C.ink, width: 5 });
    g.path(pts, { color: '#dff1fa', width: 2 });
  });
  g.text(MIRROR[0] - 8, 122, t('mirror'), { ...label });
  g.text(8, 154, t('ahead'), { size: 11, weight: 'bold' });
  g.text(352, 154, t('behind'), { size: 11, weight: 'bold', align: 'right' });
  g.line(0, FLOOR, g.w, FLOOR, { color: C.line, width: 1 });

  // The picture in the mirror
  const see = seen(p);
  const down = flipped(p);
  const box = { x: 12, y: FLOOR + 28, w: 210, h: 104 };
  g.text(12, FLOOR + 15, t('mirror.title'), { size: 12, weight: 'bold' });
  g.rect(box.x - 3, box.y - 3, box.w + 6, box.h + 6, { fill: C.ink, r: 20 });
  g.clip(box.x, box.y, box.w, box.h, () => {
    const mid = box.y + box.h * (down ? 0.42 : 0.6);
    g.rect(box.x, box.y, box.w, box.h, { fill: down ? '#aab3c0' : C.day });
    g.rect(box.x, down ? mid : mid, box.w, box.h, { fill: down ? C.day : '#aab3c0' });
    for (const q of [...see].sort((a, b) => a.wide - b.wide)) {
      const w = clamp(q.wide * box.w, 5, 170);
      front(g, q.i, box.x + box.w / 2 - (q.at * box.w) / 2, down ? mid - w * 0.5 : mid + w * 0.5, w, down ? -1 : 1);
    }
  }, 18);
  g.text(292, FLOOR + 54, `${see.length} / ${TRAFFIC.length}`, { size: 26, align: 'center', weight: 'bold', color: see.length === TRAFFIC.length ? C.green : C.ink });
  g.text(292, FLOOR + 80, t('seen'), { size: 11, align: 'center', wrap: 110 });
  g.text(292, FLOOR + 116, t(down ? 'look.down' : p.glass === 'convex' ? 'look.small' : p.glass === 'concave' ? 'look.big' : 'look.same'), { size: 11.5, align: 'center', weight: 'bold', wrap: 116, color: down ? C.red : C.ink });
}
