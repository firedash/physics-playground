import { clamp, deg, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { CUT, LOW, pinhole, shadow, step, STOPS, TALL, times, type P, type S } from './model';
import { draw, H, HOLE, PX, SKY } from './view';

const inView = (v: string) => (p: P) => p.view === v;

export default defineScene<P, S>({
  id: '7-5-shadow-studio',
  height: H,
  views: ['lamp', 'sun', 'pinhole'],
  defaults: { view: 'lamp', stuff: 'opaque', lx: 40, ly: 108, ox: 130, sx: 290, rays: true, sun: 40, who: 'child', day: false, hole: 6, len: 100, far: 110 } as P,
  controls: [
    { type: 'choice', key: 'stuff', options: ['opaque', 'translucent', 'transparent'], when: inView('lamp') },
    { type: 'choice', key: 'who', options: ['child', 'adult'], when: inView('sun') },
    { type: 'switch', key: 'day', when: inView('sun') },
    { type: 'range', key: 'hole', min: 0.5, max: 8, step: 0.5, unit: 'mm', when: inView('pinhole') },
    { type: 'range', key: 'len', min: 40, max: 160, step: 5, unit: 'mm', when: inView('pinhole') },
    { type: 'switch', key: 'rays', overlay: true, when: (p) => p.view !== 'pinhole' },
  ],
  init: () => ({}),
  step,
  change: () => true,
  draw,
  handles(_s, p, api, t) {
    if (p.view === 'sun') {
      const a = (p.sun * Math.PI) / 180;
      return [{ id: 'sun', x: SKY.x - Math.cos(a) * SKY.r, y: SKY.y - Math.sin(a) * SKY.r, r: 18, bare: true, label: t('h.sun'), value: `${fmt(p.sun > 90 ? 180 - p.sun : p.sun, 0)}°`, drag: (x, y) => (api.set('day', false), api.set('sun', clamp(Math.round(deg(Math.atan2(Math.max(0, SKY.y - y), SKY.x - x))), LOW, 180 - LOW))) }];
    }
    if (p.view === 'pinhole')
      return [
        { id: 'candle', x: HOLE.x - p.far * PX, y: HOLE.y + 8, label: t('candle'), value: `${p.far} mm`, step: 5 * PX, drag: (x) => api.set('far', clamp(Math.round((HOLE.x - x) / PX / 5) * 5, 50, 145)) },
        { id: 'screen', x: HOLE.x + p.len * PX, y: HOLE.y + 52, label: t('screen'), value: `${p.len} mm`, step: 5 * PX, drag: (x) => api.set('len', clamp(Math.round((x - HOLE.x) / PX / 5) * 5, 40, 160)) },
      ];
    return [
      { id: 'lamp', x: p.lx, y: p.ly, label: t('lamp'), step: 3, bare: true, drag: (x, y) => (api.set('lx', clamp(Math.round(x), 22, p.ox - 36)), api.set('ly', clamp(Math.round(y), 50, 150))) },
      { id: 'cutout', x: p.ox, y: CUT.y, label: t('cutout'), value: t('h.times', { n: fmt(times(p), 1) }), step: 2, drag: (x) => api.set('ox', clamp(Math.round(x), p.lx + 36, p.sx - 24)) },
      { id: 'screen', x: p.sx, y: 160, label: t('screen'), step: 3, drag: (x) => api.set('sx', clamp(Math.round(x), p.ox + 24, 336)) },
    ];
  },
  readouts(_s, p, t) {
    if (p.view === 'sun') return [{ label: t('r.sun'), value: `${fmt(p.sun > 90 ? 180 - p.sun : p.sun, 0)}°` }, { label: t('r.shadow'), value: Math.abs(shadow(p)) / TALL[p.who], digits: 1 }];
    if (p.view === 'pinhole') return [{ label: t('r.size'), value: pinhole(p).size, unit: 'mm', digits: 0 }, { label: t('r.smear'), value: pinhole(p).smear, unit: 'mm' }];
    return [{ label: t('r.times'), value: times(p), digits: 2 }];
  },
  describe(_s, p, t) {
    if (p.view === 'sun') return t('say.sun', { a: fmt(p.sun > 90 ? 180 - p.sun : p.sun, 0), n: fmt(Math.abs(shadow(p)) / TALL[p.who], 1) });
    if (p.view === 'pinhole') {
      const q = pinhole(p);
      return t('say.pinhole', { a: t(q.sharp >= 0.5 ? 'say.sharp' : 'say.blurred'), b: t(q.bright >= 0.5 ? 'say.bright' : 'say.dim') });
    }
    return t('say.lamp', { dark: t(`dark.${p.stuff}`), n: fmt(times(p), 1) });
  },
  presets: {
    lamp: { play: true },
    near: { params: { ox: 118 }, play: true },
    paper: { params: { stuff: 'translucent' }, play: true },
    evening: { params: { view: 'sun', sun: 160 }, play: true },
    noon: { params: { view: 'sun', sun: 85 }, play: true },
    pinhole: { params: { view: 'pinhole', hole: 2.5 }, play: true },
  },
  challenges: {
    double: (_s, p) => p.view === 'lamp' && Math.abs(times(p) - 2) < 0.03 && STOPS[p.stuff] > 0.2,
    equal: (_s, p) => p.view === 'sun' && !p.day && Math.abs(Math.abs(shadow(p)) / TALL[p.who] - 1) < 0.05,
    pinhole: (_s, p) => p.view === 'pinhole' && pinhole(p).sharp >= 0.5 && pinhole(p).bright >= 0.5,
  },
});
