import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { init, live, step, type P, type S } from './model';
import { draw, fulcrumX, H, LEVER } from './view';

const is = (view: string) => (p: P) => p.view === view;
const demo = (s: S) => void (s.demo = true);

export default defineScene<P, S>({
  id: '9-7-simple-machines',
  height: H,
  views: ['lever', 'pulley', 'ramp'],
  defaults: { view: 'lever', mass: 60, friction: false, arm: 2, rig: 'fixed', ropes: 4, length: 1.5 } as P,
  controls: [
    { type: 'range', key: 'arm', min: 0.8, max: 3.2, step: 0.1, unit: 'm', when: is('lever') },
    { type: 'choice', key: 'rig', options: ['fixed', 'movable', 'tackle'], when: is('pulley') },
    { type: 'range', key: 'ropes', min: 2, max: 6, step: 1, when: (p) => p.view === 'pulley' && p.rig === 'tackle' },
    { type: 'range', key: 'length', min: 1.2, max: 5, step: 0.1, unit: 'm', when: is('ramp') },
    { type: 'range', key: 'mass', min: 20, max: 120, step: 5, unit: 'kg' },
    { type: 'switch', key: 'friction' },
    { type: 'button', key: 'again' },
  ],
  init: () => init(),
  step,
  actions: { again: (s) => void Object.assign(s, init()) },
  draw,
  handles(_s, p, api, t) {
    if (p.view !== 'lever') return [];
    return [{ id: 'fulcrum', x: fulcrumX(p), y: 186, r: 20, step: LEVER.m / 10, label: t('h.fulcrum'), value: `${fmt(p.arm, 1)} m`, drag: (x) => api.set('arm', clamp(Math.round(((x - LEVER.x) / LEVER.m) * 10) / 10, 0.8, 3.2)) }];
  },
  readouts(s, p, t) {
    const q = live(s, p);
    return [
      { label: t('r.effort'), value: q.effort, unit: 'N', digits: 0, color: C.red },
      { label: t('r.load'), value: q.load, unit: 'N', digits: 0, color: C.blue },
      { label: t('r.ma'), value: q.load / q.effort, digits: 2 },
    ];
  },
  formulas(s, p) {
    const q = live(s, p);
    const first = `MA = L/E = ${fmt(q.load, 0)}/${fmt(q.effort, 0)} = ${fmt(q.load / q.effort, 2)}`;
    if (!q.can) return [first];
    return [first, `W_{in} = ${fmt(q.effort, 0)} × ${fmt(s.pulled, 2)} = ${fmt(q.work.in, 0)} J`, `W_{out} = ${fmt(q.load, 0)} × ${fmt(q.raised, 2)} = ${fmt(q.work.out, 0)} J`];
  },
  describe(s, p, t) {
    const q = live(s, p);
    return t(q.can ? 'say.lift' : 'say.cannot', { m: p.mass, load: fmt(q.load, 0), effort: fmt(q.effort, 0), pulled: fmt(s.pulled, 1), raised: fmt(q.raised, 1), win: fmt(q.work.in, 0), wout: fmt(q.work.out, 0) });
  },
  presets: {
    middle: { params: { arm: 2 }, run: 0.5 },
    near: { params: { arm: 0.8 }, setup: demo, play: true },
    wrong: { params: { arm: 2.8, mass: 20 }, setup: demo, play: true },
    fixed: { params: { view: 'pulley', mass: 40 }, setup: demo, play: true },
    tackle: { params: { view: 'pulley', rig: 'tackle', ropes: 4 }, setup: demo, play: true },
    steep: { params: { view: 'ramp', length: 1.3 }, setup: demo, play: true },
    long: { params: { view: 'ramp', length: 4 }, setup: demo, play: true },
    friction: { params: { view: 'ramp', length: 4, friction: true }, setup: demo, play: true },
  },
  challenges: {
    'two-hundred': (s, p) => s.done && !s.demo && p.mass === 60 && Math.abs(live(s, p).effort - 200) <= 6,
    'half-ramp': (s, p) => s.done && !s.demo && p.view === 'ramp' && !p.friction && Math.abs(live(s, p).effort / live(s, p).load - 0.5) < 0.01,
    'work-same': (s, _p, mem) => s.done && !s.demo && (mem.ratios ?? []).length >= 2,
  },
});
