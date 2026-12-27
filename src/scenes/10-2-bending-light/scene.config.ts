import { clamp, deg, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { bend, BUCKET, COIN, coinSeen, EYE, N, seems, shift, speed, surfaceY, type P, type S } from './model';
import { draw, H, O, REACH, TOP } from './view';

const isTop = (p: P) => p.view === 'boundary';
const isBowl = (p: P) => p.view === 'bowl';

export default defineScene<P, S>({
  id: '10-2-bending-light',
  height: H,
  views: ['boundary', 'slab', 'bowl'],
  defaults: { view: 'boundary', top: 'air', low: 'glass', i: 50, fronts: false, dial: true, thick: 6, thing: 'coin', fill: 0, ex: EYE.x, ey: EYE.y } as P,
  controls: [
    { type: 'choice', key: 'top', options: ['air', 'water', 'glass', 'diamond'], when: isTop },
    { type: 'choice', key: 'low', options: ['air', 'water', 'glass', 'diamond', 'mystery'], when: (p) => !isBowl(p) },
    { type: 'range', key: 'i', min: 0, max: 85, step: 1, unit: '°', always: true, when: (p) => !isBowl(p) },
    { type: 'switch', key: 'fronts', when: isTop },
    { type: 'range', key: 'thick', min: 2, max: 10, step: 0.5, unit: 'cm', when: (p) => p.view === 'slab' },
    { type: 'choice', key: 'thing', options: ['coin', 'pencil'], when: isBowl },
    { type: 'range', key: 'fill', min: 0, max: 100, step: 1, unit: '%', when: isBowl },
    { type: 'switch', key: 'dial', overlay: true, when: isTop },
  ],
  init: () => ({}),
  change: () => true,
  draw,
  handles(_s, p, api, t) {
    if (isBowl(p)) {
      if (p.thing !== 'coin') return [];
      return [{ id: 'eye', x: p.ex, y: p.ey, r: 20, label: t('eye'), bare: true, drag: (x, y) => (api.set('ex', clamp(Math.round(x), 262, 334)), api.set('ey', clamp(Math.round(y), 32, 118))) }];
    }
    const o = isTop(p) ? { ...O, d: REACH } : { x: 96, y: TOP, d: 80 };
    const a = (p.i * Math.PI) / 180;
    return [{ id: 'ray', x: o.x - Math.sin(a) * o.d, y: o.y - Math.cos(a) * o.d, label: t('h.ray'), value: `${p.i}°`, step: 3, drag: (x, y) => api.set('i', clamp(Math.round(deg(Math.atan2(o.x - x, Math.max(1, o.y - y)))), 0, 85)) }];
  },
  readouts(_s, p, t) {
    if (isBowl(p)) {
      if (p.fill === 0 || p.thing !== 'coin') return [];
      const w = surfaceY(p);
      return [
        { label: t('r.real'), value: (BUCKET.floor - w) / 4, unit: 'cm' },
        { label: t('r.seems'), value: (seems(p, COIN.x, BUCKET.floor)[1] - w) / 4, unit: 'cm', color: C.red },
      ];
    }
    if (p.view === 'slab') return [{ label: t('r.out'), value: `${p.i}°` }, { label: t('r.shift'), value: shift(p), unit: 'cm', digits: 2, color: C.purple }];
    const r = bend(p);
    return [
      { label: t('r.i'), value: `${p.i}°`, color: C.blue },
      { label: t('r.r'), value: r === null ? '–' : `${fmt(deg(r), 1)}°`, color: C.red },
      { label: t('r.speed', { m: t(`c.top.${p.top}`) }), value: speed(p.top), unit: '× 10⁸ m/s', digits: 2 },
      { label: t('r.speed', { m: t(`c.low.${p.low}`) }), value: p.low === 'mystery' ? '?' : speed(p.low), unit: '× 10⁸ m/s', digits: 2 },
    ];
  },
  formulas(_s, p) {
    if (!isTop(p)) return [];
    const r = bend(p);
    if (r === null || p.i === 0 || p.low === 'mystery') return ['sin i / sin r = n₂ / n₁'];
    return ['sin i / sin r = n₂ / n₁', `${fmt(Math.sin((p.i * Math.PI) / 180) / Math.sin(r), 2)} = ${fmt(N[p.low], 2)} / ${fmt(N[p.top], 2)}`];
  },
  describe(_s, p, t) {
    if (isBowl(p)) return p.thing === 'coin' ? t(p.fill === 0 && coinSeen(p) !== 'none' ? 'coin.direct' : `coin.${coinSeen(p)}`) : t(p.fill > 0 ? 'pencil.bent' : 'pencil.dry');
    const m = { a: t(`c.low.${isTop(p) ? p.top : 'air'}`), b: t(`c.low.${p.low}`), i: p.i };
    if (p.view === 'slab') return t('say.slab', { ...m, d: fmt(shift(p), 1) });
    const r = bend(p);
    return r === null ? t('say.total', m) : t('say.bend', { ...m, r: fmt(deg(r), 1) });
  },
  presets: {
    slow: { play: true },
    fast: { params: { top: 'glass', low: 'air', i: 30 }, play: true },
    fronts: { params: { fronts: true, i: 45 }, play: true },
    slab: { params: { view: 'slab' }, play: true },
    hidden: { params: { view: 'bowl' }, play: true },
    raised: { params: { view: 'bowl', fill: 62 }, play: true },
    pencil: { params: { view: 'bowl', thing: 'pencil', fill: 80 }, play: true },
  },
  challenges: {
    mystery: (_s, p) => isTop(p) && p.top === 'air' && p.low === 'mystery' && p.i >= 20,
    coin: (_s, p) => isBowl(p) && p.thing === 'coin' && p.ex === EYE.x && p.ey === EYE.y && coinSeen(p) === 'all',
  },
});
