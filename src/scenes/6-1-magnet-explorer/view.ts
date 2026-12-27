import { C } from '../../kit/palette';
import type { Pen } from '../../kit/pen';
import { barMagnet, compass } from '../../kit/sprites';
import type { ViewInfo } from '../../kit/types';
import { paperClip, THINGS } from '../../engines/fields/sprites';
import { BAR, CUT_W, CUT_Y, HOME, IRON, LEN, lowest, TABLE, THICK, UNDER, WID, type P, type S } from './model';

export const H = 320;

function tray(g: Pen, s: S, v: ViewInfo): void {
  g.bg('#e7d9c2');
  g.rect(4, 88, 352, 226, { fill: '#f6efe2', color: C.woodDark, width: 3, r: 10 });
  s.items.forEach((it, i) => {
    const h = HOME(i);
    const col = it.tested ? (IRON.has(it.id) ? C.green : C.soft) : C.ink;
    g.text(h.x, h.y + 29, v.t(`item.${it.id}`), { size: 11, align: 'center', color: C.ink, wrap: 58 });
    if (it.tested) g.text(h.x, h.y + 54, v.t(IRON.has(it.id) ? 'pulled' : 'notPulled'), { size: 10, align: 'center', weight: 'bold', color: C.paper, bg: col });
    if (it.slot !== null) g.ellipse(h.x, h.y, 24, 11, { color: C.faint, width: 1, dash: [3, 3] });
  });
  for (const it of s.items) if (it.slot === null) g.at(it.x, it.y, () => THINGS[it.id](g), it.rot);
  g.rect(s.mag.x - LEN / 2 + 3, s.mag.y - WID / 2 + 5, LEN, WID, { fill: C.ink, alpha: Math.abs(Math.sin(s.mag.rot)) < 0.05 ? 0.14 : 0, r: 3 });
  for (const it of s.items) if (it.slot !== null) g.at(it.x, it.y, () => THINGS[it.id](g), it.rot);
  barMagnet(g, s.mag.x, s.mag.y, LEN, WID, s.mag.rot);
}

function through(g: Pen, s: S, p: P, v: ViewInfo): void {
  const t = v.t;
  g.bg(C.day, C.dayLow);
  g.rect(0, TABLE, 360, H - TABLE, { fill: C.wood });
  g.line(0, TABLE, 360, TABLE, { color: C.woodDark, width: 2 });
  const [x0, x1] = [112, 346];
  for (const x of [x0 + 7, x1 - 7]) g.rect(x - 8, UNDER, 16, TABLE - UNDER, { fill: '#d9a767', color: C.woodDark, width: 1.5 });
  const th = THICK[p.layer];
  const top = UNDER - th;
  if (p.layer === 'paper') g.rect(x0, top, x1 - x0, th, { fill: C.paper, color: C.soft, width: 0.8 });
  if (p.layer === 'glass') g.rect(x0, top, x1 - x0, th, { fill: '#b9dbe2', color: C.metalDark, width: 1 });
  if (p.layer === 'water') {
    g.rect(x0, top + 2, x1 - x0, th - 2, { fill: C.water });
    g.path([[x0, top - 3], [x0, UNDER], [x1, UNDER], [x1, top - 3]], { color: C.metalDark, width: 1.6 });
  }
  if (p.layer !== 'air') g.text(x1 + 4, top - 10, t(`c.layer.${p.layer}`), { size: 11, align: 'right', weight: 'bold' });
  const o = s.over;
  const c = s.clip;
  paperClip(g, c.x, c.y, 34);
  if (p.arrow && c.pull > 0.04) {
    const len = Math.min(46, 26 * c.pull);
    g.arrow(c.x + 24, c.y + 2, 0, -len, { width: 3.5, color: C.force });
    if (len > 12) g.text(c.x + 31, c.y - len / 2 + 14, t('pull'), { size: 12, color: C.force, weight: 'bold', bg: 'rgba(255,255,255,.75)' });
  }
  barMagnet(g, o.x, o.y - BAR / 2, BAR, 26, o.northDown ? Math.PI / 2 : -Math.PI / 2);
  // How far the pull reached through each material
  g.rect(6, 8, 124, 112, { fill: C.paper, color: C.line, width: 1, r: 6 });
  g.text(68, 14, t('jumpTitle'), { size: 11, align: 'center', base: 'top', wrap: 112, weight: 'bold' });
  ['air', 'paper', 'glass', 'water'].forEach((k, i) => {
    const y = 54 + i * 17;
    g.text(44, y, t(`c.layer.${k}`), { size: 10.5, align: 'right', weight: k === p.layer ? 'bold' : 'normal' });
    g.rect(50, y - 5, 74, 10, { fill: C.wash, r: 2 });
    if (s.jumps[k]) g.rect(50, y - 5, s.jumps[k] * 0.7, 10, { fill: k === p.layer ? C.force : C.blue, r: 2 });
  });
  if (o.y > lowest(p) - 1 && !c.held && Math.abs(o.x - c.x) > 40) g.text(230, 20, t('tooFar'), { size: 11, align: 'center', wrap: 220 });
}

function cut(g: Pen, s: S, p: P, v: ViewInfo): void {
  g.bg('#fbf7ee');
  if (p.filings) for (const d of s.dust) {
    const [c, n] = [Math.cos(d.a) * 3.4, Math.sin(d.a) * 3.4];
    g.line(d.x - c, d.y - n, d.x + c, d.y + n, { color: '#3a4152', width: 1.15, alpha: 0.4 + 0.6 * d.k });
  }
  for (const q of s.pieces) {
    const small = q.len < 50;
    barMagnet(g, q.x, CUT_Y, q.len, CUT_W, s.flipped ? Math.PI : 0, small ? { n: '', s: '' } : {});
    if (small) for (const e of [1, -1]) g.text(q.x + e * q.len * 0.25, CUT_Y, (e > 0) !== s.flipped ? 'N' : 'S', { size: Math.min(12, q.len * 0.38), align: 'center', weight: 'bold', color: C.paper });
  }
  g.rect(0, 222, 360, H - 222, { fill: '#e7d9c2' });
  g.line(0, 222, 360, 222, { color: C.woodDark, width: 1.5 });
  g.text(348, 270, v.t(s.cuts === 0 ? 'cutHint' : s.cuts < 4 ? 'cutMore' : 'cutEnd'), { size: 12.5, align: 'right', wrap: 224 });
  compass(g, s.comp.x, s.comp.y, 23, s.comp.n.a);
}

export function draw(g: Pen, s: S, p: P, v: ViewInfo): void {
  if (p.view === 'tray') tray(g, s, v);
  else if (p.view === 'through') through(g, s, p, v);
  else cut(g, s, p, v);
}
