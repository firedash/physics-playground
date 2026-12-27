import { clamp, fmt } from '../../kit/format';
import { C, mix } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { plot } from '../../kit/plot';
import { barMagnet, crate, person, tree } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { BALLOON, balloonPull, crateForces, DESK, gapOf, magnetPull, pullAt, MANGO, PIN, pulls, RUN, TABLE, WEIGHT, WIN, type P, type S } from './model';

export const H = 350;
const FLOOR = 184;
const PX = 42; // scene pixels per metre in the crate view
const N = 0.36; // scene pixels per newton in the crate view
const PANEL = 240;
const LABEL = { size: 12, weight: 'bold' as const, bg: 'rgba(255,255,255,.75)' };
const SURFACE: Record<string, [string, string]> = { ice: ['#cfe8f5', '#ffffff'], tile: ['#d9c9b4', '#b39d80'], mud: ['#c9a074', '#a57a4e'], sand: ['#e8cf96', '#bf9d55'] };

/** Arrow length in scene pixels; very small forces still get a visible arrow. */
const drawn = (n: number) => (n ? Math.sign(n) * Math.max(6, Math.abs(n) * N) : 0);
const newtons = (v: ViewInfo, word: string, n: number) => (v.numbers ? `${word} ${fmt(Math.abs(n), 0)} N` : word);

function floor(g: Pen, kind: string, cam: number): void {
  const [fill, mark] = SURFACE[kind];
  g.rect(0, FLOOR, g.w, PANEL - FLOOR, { fill });
  g.line(0, FLOOR, g.w, FLOOR, { color: mix(fill, C.ink, 0.45), width: 1.5 });
  g.clip(0, FLOOR, g.w, PANEL - FLOOR, () => {
    const gap = 42;
    const off = ((cam % gap) + gap) % gap;
    const first = Math.floor(cam / gap);
    for (let i = -1; i < 11; i++) {
      const x = i * gap - off;
      const k = (((first + i) * 7919) % 97) / 97; // steady per-tile variety
      if (kind === 'tile') g.line(x, FLOOR, x - 16, PANEL, { color: mark, width: 1.5 });
      else if (kind === 'ice') g.line(x + 8, FLOOR + 14 + Math.abs(k) * 28, x + 30, FLOOR + 10 + Math.abs(k) * 28, { color: mark, width: 2 });
      else if (kind === 'mud') g.ellipse(x + 20, FLOOR + 14 + Math.abs(k) * 30, 11, 3.5, { fill: mark, alpha: 0.6 });
      else for (let j = 0; j < 5; j++) g.circle(x + j * 9, FLOOR + 8 + ((j * 23 + Math.abs(k) * 40) % 44), 1.4, { fill: mark });
    }
  });
}

function crateView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const f = crateForces(s, p);
  const cam = s.crate.x * PX;
  // Trees behind move more slowly, for depth.
  for (let i = -1; i < 4; i++) {
    const off = (((cam * 0.4) % 130) + 130) % 130;
    g.fade(0.45, () => tree(g, i * 130 - off + 60, FLOOR, 74));
  }
  floor(g, p.surface, cam);
  // Marks every 2 m
  for (let m = Math.floor((cam - 200) / PX / 2) * 2; m * PX - cam < 190; m += 2) {
    const x = 180 + m * PX - cam;
    g.line(x, PANEL - 9, x, PANEL, { color: C.ink, width: 1.2 });
  }
  const w = 56;
  const shake = f.push !== 0 && s.crate.v === 0 && v.playing ? Math.sin(v.clock * 38) * 0.6 : 0;
  crate(g, 180, FLOOR, w);
  const side = p.push < 0 ? 1 : -1;
  const lag = s.away ? 44 : 0;
  person(g, 180 + side * (w / 2 + 25 + lag) + shake, FLOOR, 80, { dir: side < 0 ? 1 : -1, arms: p.push && !s.away ? 'push' : 'down', shirt: C.purple });
  if (s.away) g.text(180, 20, t('away'), { ...LABEL, align: 'center' });

  if (p.updown) {
    g.arrow(168, FLOOR - w / 2, 0, WEIGHT * N, { color: C.blue, width: 3 });
    g.arrow(192, FLOOR, 0, -WEIGHT * N, { color: C.blue, width: 3 });
    g.text(177, FLOOR + 46, newtons(v, t('weight'), WEIGHT), { ...LABEL, size: 11, color: C.blue });
    g.text(192 + side * 6, FLOOR - WEIGHT * N - 10, newtons(v, t('ground'), WEIGHT), { ...LABEL, size: 11, align: side < 0 ? 'left' : 'right', color: C.blue });
  }
  if (Math.abs(s.crate.v) > 0.02) {
    const d = Math.sign(s.crate.v);
    g.arrow(180 - d * 24, 62, s.crate.v * 14, 0, { color: C.velocity, width: 4 });
    g.text(180, 46, v.numbers ? `${t('speed')} ${fmt(Math.abs(s.crate.v), 1)} m/s` : t('speed'), { ...LABEL, align: 'center', color: C.velocity });
  } else g.text(180, 50, t('still'), { ...LABEL, align: 'center', color: C.soft });
  // Push acts on the crate; its arrow starts at the far face so it is not hidden. Friction acts where crate and floor touch.
  if (f.push) {
    const d = Math.sign(f.push);
    g.arrow(180 + d * (w / 2 + 2), FLOOR - 30, f.push * N, 0, { color: C.force, width: 5 });
    g.text(180 + d * (w / 2 + 4), FLOOR - 47, newtons(v, t('push'), f.push), { ...LABEL, align: d > 0 ? 'left' : 'right', color: C.force });
  }
  if (Math.abs(f.friction) > 0.5) {
    const d = Math.sign(f.friction);
    g.arrow(180 + d * (w / 2 - 6), FLOOR + 7, drawn(f.friction), 0, { color: C.friction, width: 5 });
    g.text(180 + d * (w / 2 + 48), FLOOR + 20, newtons(v, t('friction'), f.friction), { ...LABEL, align: 'center', color: C.friction });
  }

  // Panel: forces added up, then the speed graph.
  g.rect(0, PANEL, g.w, g.h - PANEL, { fill: C.paper });
  g.line(0, PANEL, g.w, PANEL, { color: C.line, width: 1 });
  const cx = 82;
  g.text(8, PANEL + 13, t('sum'), { size: 12, weight: 'bold' });
  g.line(cx, PANEL + 24, cx, PANEL + 78, { color: C.faint, width: 1, dash: [3, 3] });
  g.arrow(cx, PANEL + 32, f.push * N, 0, { color: C.force, width: 5 });
  g.arrow(cx, PANEL + 46, drawn(f.friction), 0, { color: C.friction, width: 5 });
  g.line(10, PANEL + 56, 154, PANEL + 56, { color: C.line });
  const calm = Math.abs(f.net) < 0.5;
  if (calm) g.circle(cx, PANEL + 68, 4, { fill: C.ink });
  g.arrow(cx, PANEL + 68, calm ? 0 : drawn(f.net), 0, { color: C.ink, width: 6 });
  g.text(cx, PANEL + 90, calm ? t('balanced') : t(f.net * (s.crate.v || f.net) > 0 ? 'faster' : 'slower'), { size: 12, align: 'center', weight: 'bold', color: calm ? C.green : C.ink });
  g.text(cx, PANEL + 103, newtons(v, t('net'), f.net), { size: 10, align: 'center', color: C.soft });
  const t0 = Math.max(0, s.t - 10);
  plot(g, { x: 164, y: PANEL + 6, w: 192, h: 100 }, { x: [t0, t0 + 10.4], y: [0, RUN + 0.5], xTick: 2, yTick: 2, bare: true, xLabel: t('graph.x'), yLabel: t('graph.y'), series: [{ pts: s.trace, color: C.velocity, width: 2.6 }] });
}

function tugView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const f = pulls(p);
  const y = 200;
  const M = 24;
  const K = 0.19;
  g.rect(0, y, g.w, PANEL - y, { fill: '#d8b98a' });
  g.line(0, y, g.w, y, { color: C.woodDark, width: 1.5 });
  const x = 180 + s.rope.x * M;
  for (const d of [-1, 1]) {
    g.line(180 + d * WIN * M, y + 4, 180 + d * WIN * M, y + 30, { color: C.paper, width: 4 });
    const n = d < 0 ? p.nl : p.nr;
    const each = d < 0 ? p.fl : p.fr;
    const lean = (d * (0.08 + each / 700));
    for (let i = n - 1; i >= 0; i--) {
      g.at(x + d * (42 + i * 21), y, () => person(g, 0, 0, 60, { dir: d < 0 ? 1 : -1, arms: 'push', shirt: d < 0 ? C.blue : C.orange }), lean);
    }
    g.line(x, y - 34, x + d * (44 + (n - 1) * 21), y - 34, { color: C.woodDark, width: 3 });
  }
  g.line(180, y + 2, 180, y + 34, { color: C.ink, width: 1.5, dash: [4, 3] });
  g.path([[x - 5, y - 36], [x + 5, y - 36], [x + 5, y - 14], [x, y - 19], [x - 5, y - 14]], { fill: C.red, closed: true });
  g.text(12, 24, t('left'), { ...LABEL, color: C.blue });
  g.text(348, 24, t('right'), { ...LABEL, color: '#a86f00', align: 'right' });
  g.arrow(176, 52, -f.left * K, 0, { color: C.blue, width: 9 });
  g.arrow(184, 52, f.right * K, 0, { color: C.orange, width: 9 });
  if (v.numbers) {
    g.text(172, 74, `${f.left} N`, { ...LABEL, align: 'right', color: C.blue });
    g.text(188, 74, `${f.right} N`, { ...LABEL, color: '#a86f00' });
  }
  const say = s.won ? t(s.won < 0 ? 'win.left' : 'win.right') : f.net === 0 ? t('tug.even') : '';
  if (say) g.text(180, 100, say, { ...LABEL, size: 14, align: 'center', color: s.won ? C.green : C.ink });

  g.rect(0, PANEL, g.w, g.h - PANEL, { fill: C.paper });
  g.line(0, PANEL, g.w, PANEL, { color: C.line, width: 1 });
  g.text(180, PANEL + 14, t('net'), { size: 13, align: 'center', weight: 'bold' });
  const k = 0.5;
  const gy = PANEL + 62;
  g.line(20, gy, 340, gy, { color: C.soft, width: 1.5 });
  for (let n = -300; n <= 300; n += 50) {
    const big = n % 100 === 0;
    g.line(180 + n * k, gy, 180 + n * k, gy + (big ? 9 : 5), { color: C.soft, width: 1.2 });
    if (big) g.text(180 + n * k, gy + 18, fmt(Math.abs(n), 0), { size: 11, align: 'center' });
  }
  g.text(180, gy + 34, t('scale'), { size: 10, align: 'center', color: C.soft });
  const shown = clamp(f.net, -310, 310);
  if (f.net === 0) g.circle(180, gy - 14, 6, { fill: C.ink });
  g.arrow(180, gy - 14, shown * k, 0, { color: C.ink, width: 9 });
  if (shown !== f.net) g.text(180 - Math.sign(shown) * 14, gy - 14, `${fmt(Math.abs(f.net), 0)} N`, { size: 13, weight: 'bold', align: shown > 0 ? 'right' : 'left' });
}

function touchView(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  const say = (key: string) => g.text(180, 22, t(key), { ...LABEL, size: 13, align: 'center', wrap: 330 });
  if (p.what === 'mango') {
    g.rect(0, MANGO.floor, g.w, g.h - MANGO.floor, { fill: C.grass });
    tree(g, 118, MANGO.floor + 4, 250);
    g.line(150, 82, MANGO.x, 82, { color: C.woodDark, width: 7 });
    const m = s.mango;
    if (m.state === 'hang') g.line(MANGO.x, 82, MANGO.x, m.y - 10, { color: '#4c7a3f', width: 2.5 });
    g.ellipse(MANGO.x, m.y, 9, 12, { fill: '#f2b233', color: '#c47d12', width: 1.5 }, 0.3);
    // The pull of the Earth is the same all the way down.
    g.arrow(MANGO.x + 1, m.y + 4, 0, 46, { color: C.force, width: 4 });
    g.text(MANGO.x + 12, m.y + 34, t('pull.earth'), { ...LABEL, color: C.force });
    if (m.state !== 'fall') {
      g.arrow(MANGO.x - 3, m.state === 'hang' ? m.y - 6 : m.y + 9, 0, -46, { color: C.blue, width: 4 });
      if (m.state === 'hang') g.text(MANGO.x + 12, m.y - 38, t('pull.stalk'), { ...LABEL, color: C.blue });
      else g.text(MANGO.x + 12, m.y - 26, t('pull.ground'), { ...LABEL, color: C.blue });
    }
    say(`mango.${m.state}`);
    return;
  }
  const top = p.what === 'magnet' ? DESK : TABLE;
  g.rect(0, top, g.w, 12, { fill: C.wood });
  g.rect(24, top + 12, 14, g.h - top, { fill: C.woodDark });
  g.rect(322, top + 12, 14, g.h - top, { fill: C.woodDark });
  if (p.what === 'magnet') {
    const y = DESK - 14;
    barMagnet(g, s.magnet.x, y, 100, 28);
    const px = s.pin.x;
    g.line(px - PIN.len / 2, DESK - 5, px + PIN.len / 2, DESK - 5, { color: C.metalDark, width: 3 });
    g.circle(px + PIN.len / 2, DESK - 5, 5, { fill: C.metal, color: C.metalDark });
    const f = magnetPull(s);
    if (!s.pin.stuck) {
      const a = s.magnet.x + 52;
      const b = px - PIN.len / 2 - 2;
      if (b - a > 14) {
        g.line(a, y - 42, b, y - 42, { color: C.soft, width: 1.2 });
        for (const x of [a, b]) g.line(x, y - 47, x, y - 37, { color: C.soft, width: 1.2 });
        g.text((a + b) / 2, y - 55, t('gap'), { ...LABEL, size: 11, align: 'center', color: C.soft });
      }
      // The arrow grows with the pull, up to the pull that starts the pin sliding and a little beyond.
      const len = clamp(f * 44, 4, 74);
      g.arrow(px - 4, DESK - 5, -len, 0, { color: C.force, width: 4 });
      g.text(px, DESK - 28, t('pull.magnet'), { ...LABEL, align: 'center', color: C.force });
    }
    // Pull against gap: the pin goes when the dot reaches the dashed friction line.
    g.rect(0, 184, g.w, g.h - 184, { fill: C.paper });
    const pts: [number, number][] = [];
    for (let d = 1; d <= 10; d += 0.1) pts.push([d, pullAt(d * 20)]);
    const pl = plot(g, { x: 8, y: 190, w: 344, h: 154 }, { x: [0, 10], y: [0, 2], xTick: 1, yTick: 0.5, bare: true, yLabel: t('pull.magnet'), xLabel: t('gap.axis'), series: [{ pts, color: C.force, width: 2.6 }] });
    g.line(pl.X(0), pl.Y(1), pl.X(10), pl.Y(1), { color: C.friction, width: 2, dash: [6, 4] });
    g.text(pl.X(10) - 4, pl.Y(1) - 10, t('limit'), { size: 11, align: 'right', color: C.friction, weight: 'bold' });
    if (!s.pin.stuck) g.circle(pl.X(gapOf(s) / 20), pl.Y(Math.min(2, f)), 6, { fill: C.force, color: C.paper, width: 2 });
    say(s.pin.stuck ? 'magnet.stuck' : f > 0.3 ? 'magnet.near' : 'magnet.far');
    return;
  }
  const b = s.balloon;
  g.path([[b.x, b.y - BALLOON.r], [b.x + 5, b.y - BALLOON.r - 14], [b.x - 3, b.y - BALLOON.r - 24], [b.x + 2, b.y - BALLOON.r - 30]], { color: C.soft, width: 1.3 });
  g.path([[b.x - 5, b.y - BALLOON.r - 5], [b.x + 5, b.y - BALLOON.r - 5], [b.x, b.y - BALLOON.r + 2]], { fill: '#c2503c', closed: true });
  g.ellipse(b.x, b.y, BALLOON.r - 2, BALLOON.r, { fill: '#e0745f', color: '#c2503c', width: 1.5 });
  g.ellipse(b.x - 14, b.y - 16, 6, 10, { fill: C.paper, alpha: 0.5 }, 0.5);
  if (p.rubbed) for (let i = 0; i < 7; i++) g.text(b.x - 27 + i * 9, b.y + 15 + (i % 2) * 9 - Math.abs(i - 3) * 2, '−', { size: 13, align: 'center', weight: 'bold', color: C.paper });
  let near = 0;
  s.bits.forEach((q, i) => {
    g.at(q.x, q.y, () => g.rect(-5, -3, 10, 5, { fill: C.paper, color: C.ink, width: 1 }), i * 0.7);
    const f = balloonPull(s, p, q);
    if (q.stuck === null) {
      near = Math.max(near, f.f);
      if (f.f > 0.04) g.arrow(q.x, q.y - 4, clamp(f.x, -1.4, 1.4) * 30, clamp(f.y, -1.4, 0) * 30 - 2, { color: C.force, width: 2.5 });
    }
  });
  const stuck = s.bits.filter((q) => q.stuck !== null).length;
  if (near > 0.04 && !stuck) g.text(b.x + (b.x > 200 ? -62 : 62), TABLE - 24, t('pull.balloon'), { ...LABEL, align: b.x > 200 ? 'right' : 'left', color: C.force });
  say(!p.rubbed ? 'balloon.plain' : stuck ? 'balloon.stuck' : near > 0.12 ? 'balloon.near' : 'balloon.far');
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg(C.day, C.dayLow);
  (p.view === 'crate' ? crateView : p.view === 'tug' ? tugView : touchView)(g, s, p, v);
}
