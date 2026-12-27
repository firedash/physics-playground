import { clamp, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { bench, flipped, fOf, gathers, look, seen, spot, TRAFFIC, type P, type S } from './model';
import { draw, H } from './view';

const isRoad = (p: P) => p.view === 'road';

export default defineScene<P, S>({
  id: '8-7-curved-mirrors-lenses',
  height: H,
  views: ['bench', 'sunlight', 'road'],
  defaults: { view: 'bench', el: 'concave-mirror', depth: 5, d: 45, screen: false, sx: 36, rays: true, glass: 'plane' } as P,
  controls: [
    { type: 'choice', key: 'el', options: ['concave-mirror', 'convex-mirror', 'convex-lens', 'concave-lens'], when: (p) => !isRoad(p) },
    { type: 'choice', key: 'glass', options: ['plane', 'concave', 'convex'], when: isRoad },
    { type: 'range', key: 'depth', min: 1, max: 10, step: 1 },
    { type: 'switch', key: 'screen', when: (p) => p.view === 'bench' },
    { type: 'switch', key: 'rays', overlay: true, when: (p) => p.view === 'bench' },
  ],
  init: () => ({}),
  change: () => true,
  draw,
  handles(_s, p, api, t) {
    if (isRoad(p)) return [];
    const b = bench(p);
    const dir = look(p).mirror ? -1 : 1;
    const paper = { id: 'screen', x: b.x + dir * p.sx * b.k, y: b.y + (p.view === 'bench' ? 50 : look(p).mirror ? 27 : 40), label: t(p.view === 'sunlight' ? 'paper' : 'c.screen'), value: `${fmt(p.sx, 0)} cm`, step: b.k, drag: (x: number) => api.set('sx', clamp(Math.round((dir * (x - b.x)) / b.k / 0.4) * 0.4, 6, dir < 0 ? 92 : 68)) };
    if (p.view === 'sunlight') return [paper];
    return [
      { id: 'candle', x: b.x - p.d * b.k, y: b.y - 17, label: t('candle'), value: `${fmt(p.d, 0)} cm`, step: b.k, drag: (x: number) => api.set('d', clamp(Math.round((b.x - x) / b.k), 4, 60)) },
      ...(p.screen ? [paper] : []),
    ];
  },
  readouts(_s, p, t) {
    if (isRoad(p)) return [];
    const q = look(p);
    if (p.view === 'sunlight') return [{ label: t('r.paper'), value: p.sx, unit: 'cm', digits: 0 }, { label: t('r.focus'), value: fOf(p), unit: 'cm' }];
    return [
      { label: t('r.candle'), value: p.d, unit: 'cm', digits: 0 },
      { label: t('r.image'), value: Math.abs(q.v), unit: 'cm', digits: 0 },
      { label: t('r.times'), value: q.size, digits: 2 },
    ];
  },
  describe(_s, p, t) {
    if (isRoad(p)) return t(flipped(p) ? 'say.road.down' : 'say.road', { glass: t(`c.glass.${p.glass}`), n: seen(p).length, all: TRAFFIC.length });
    const el = t(`c.el.${p.el}`);
    if (p.view === 'sunlight') return t(!gathers(p) ? 'say.sun.spread' : spot(p) < 1 ? 'say.sun.point' : 'say.sun.patch', { el });
    const q = look(p);
    if (!Number.isFinite(q.m)) return t('say.none', { el, d: fmt(p.d, 0) });
    return t('say.bench', { el, d: fmt(p.d, 0), size: t(q.size > 1.03 ? 'tag.bigger' : q.size < 0.97 ? 'tag.smaller' : 'tag.same'), way: t(q.m < 0 ? 'tag.inverted' : 'tag.upright'), catch: t(q.real ? 'tag.catch' : 'tag.nocatch') });
  },
  presets: {
    bowl: { play: true },
    back: { params: { el: 'convex-mirror', d: 30 }, play: true },
    catch: { params: { screen: true, sx: 30 }, play: true },
    lens: { params: { el: 'convex-lens', d: 9 }, play: true },
    sun: { params: { view: 'sunlight', el: 'convex-lens' }, play: true },
    road: { params: { view: 'road', glass: 'convex', depth: 3 }, play: true },
  },
  challenges: {
    dentist: (_s, p) => p.view === 'bench' && p.el === 'concave-mirror' && look(p).m > 1.2 && Number.isFinite(look(p).m),
    scooter: (_s, p) => isRoad(p) && p.glass === 'convex' && seen(p).length === TRAFFIC.length,
    burn: (_s, p) => p.view === 'sunlight' && p.el === 'convex-lens' && spot(p) < 1,
  },
});
