import { cm } from '../../engines/rays/bench';
import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { bench, init, onScreen, reading, save, type P, type S } from './model';
import { draw, H } from './view';

const half = (x: number) => Math.round(x * 2) / 2;
const sg = (v: number) => (v < 0 ? `(${fmt(v, 1)})` : fmt(v, 1));
const isLens = (p: P) => !reading(p).mirror;

export default defineScene<P, S>({
  id: '10-1-ray-optics-bench',
  height: H,
  defaults: { el: 'convex-lens', f: 15, d: 40, card: 'none', screen: false, sx: 40, third: false, many: false } as P,
  controls: [
    { type: 'choice', key: 'el', options: ['concave-mirror', 'convex-mirror', 'convex-lens', 'concave-lens', 'mystery'] },
    { type: 'range', key: 'f', min: 10, max: 25, step: 1, unit: 'cm', when: (p) => p.el !== 'mystery' },
    { type: 'choice', key: 'card', options: ['none', 'top', 'bottom'], when: isLens },
    { type: 'switch', key: 'screen' },
    { type: 'button', key: 'save', still: true },
    { type: 'switch', key: 'third', overlay: true },
    { type: 'switch', key: 'many', overlay: true },
  ],
  init,
  // A new mirror or lens starts a new table; everything else changes live.
  change(_s, p, key) {
    if (key === 'el' && reading(p).mirror) p.card = 'none';
    return key !== 'el' && key !== 'f';
  },
  draw,
  handles(_s, p, api, t) {
    const b = bench(p);
    const dir = reading(p).mirror ? -1 : 1;
    return [
      { id: 'object', x: b.x - p.d * b.k, y: b.y - b.h * b.k, label: t('object'), value: `u = ${cm(-p.d)}`, step: b.k, drag: (x: number) => api.set('d', clamp(half((b.x - x) / b.k), 4, 62)) },
      ...(p.screen
        ? [{ id: 'screen', x: b.x + dir * p.sx * b.k, y: b.y + 48, label: t('c.screen'), value: `${fmt(p.sx, 1)} cm`, step: b.k, drag: (x: number) => api.set('sx', clamp(half((dir * (x - b.x)) / b.k), 6, dir < 0 ? 96 : 68)) }]
        : []),
    ];
  },
  actions: { save },
  readouts(_s, p, t) {
    const r = reading(p);
    return [
      { label: t('r.u'), value: cm(r.u), color: C.green },
      { label: t('r.v'), value: cm(r.v), color: C.red },
      { label: t('r.m'), value: r.m, digits: 2 },
      ...(r.mirror ? [] : [{ label: t('r.p'), value: p.el === 'mystery' ? '?' : `${r.f > 0 ? '+' : ''}${fmt(100 / r.f, 1)}`, unit: 'D' }]),
    ];
  },
  formulas(_s, p) {
    const r = reading(p);
    const f = p.el === 'mystery' ? '?' : fmt(r.f, 1);
    if (!Number.isFinite(r.v)) return [r.mirror ? '1/v + 1/u = 1/f' : '1/v − 1/u = 1/f', `1/v = 0`];
    return r.mirror
      ? ['1/v + 1/u = 1/f', `1/${sg(r.v)} + 1/${sg(r.u)} = 1/${sg(r.f)}`, `m = −v/u = −${sg(r.v)}/${sg(r.u)} = ${fmt(r.m, 2)}`]
      : ['1/v − 1/u = 1/f', `1/${sg(r.v)} − 1/${sg(r.u)} = 1/${f === '?' ? f : sg(r.f)}`, `m = v/u = ${fmt(r.v, 1)}/${sg(r.u)} = ${fmt(r.m, 2)}`];
  },
  describe(_s, p, t) {
    const r = reading(p);
    const el = t(`c.el.${p.el}`);
    if (!Number.isFinite(r.v)) return t('say.never', { el, d: fmt(p.d, 1) });
    return t(r.real ? 'say.real' : 'say.virtual', { el, d: fmt(p.d, 1), v: fmt(Math.abs(r.v), 1), m: fmt(Math.abs(r.m), 2) }) + (p.screen ? ` ${t(onScreen(p).sharp ? 'say.sharp' : 'say.nosharp')}` : '');
  },
  presets: {
    meet: { play: true },
    spread: { params: { d: 9 }, play: true },
    'no-catch': { params: { d: 9, screen: true, sx: 30 }, play: true },
    signs: { params: { el: 'concave-mirror', d: 40 }, play: true },
    'half-card': { params: { d: 35, card: 'top' }, play: true },
  },
  challenges: {
    double: (_s, p) => p.el === 'convex-lens' && Math.abs(reading(p).m + 2) < 0.06,
    'find-f': (s, p) => p.el === 'mystery' && s.log.length >= 3,
    dentist: (_s, p) => p.el === 'concave-mirror' && reading(p).m > 1.2 && Number.isFinite(reading(p).m),
    'half-lens': (_s, p) => p.card !== 'none' && p.screen && onScreen(p).sharp,
  },
});
