import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { crateForces, DESK, dropMango, gapOf, init, MANGO, moveBalloon, moveMagnet, pulls, step, type P, type S } from './model';
import { draw, H } from './view';

const crate = (p: P) => p.view === 'crate';
const tug = (p: P) => p.view === 'tug';
const touch = (p: P) => p.view === 'touch';
const glide = (v: number) => (s: S) => void ((s.crate.v = v), (s.trace = [[0, v]]), (s.demo = true));

export default defineScene<P, S>({
  id: '8-3-force-playground',
  height: H,
  views: ['crate', 'tug', 'touch'],
  defaults: { view: 'crate', push: 100, surface: 'mud', updown: false, nl: 3, fl: 100, nr: 3, fr: 100, what: 'magnet', rubbed: true } as P,
  controls: [
    { type: 'range', key: 'push', min: -200, max: 200, step: 5, unit: 'N', when: crate },
    { type: 'choice', key: 'surface', options: ['ice', 'tile', 'mud', 'sand'], when: crate },
    { type: 'button', key: 'letgo', when: crate },
    { type: 'switch', key: 'updown', overlay: true, when: crate },
    { type: 'range', key: 'nl', min: 1, max: 5, step: 1, always: true, when: tug },
    { type: 'range', key: 'fl', min: 50, max: 150, step: 10, unit: 'N', always: true, when: tug },
    { type: 'range', key: 'nr', min: 1, max: 5, step: 1, always: true, when: tug },
    { type: 'range', key: 'fr', min: 50, max: 150, step: 10, unit: 'N', always: true, when: tug },
    { type: 'choice', key: 'what', options: ['magnet', 'balloon', 'mango'], when: touch },
    { type: 'switch', key: 'rubbed', when: (p) => touch(p) && p.what === 'balloon' },
    { type: 'button', key: 'again', when: touch },
  ],
  init: () => init(),
  step,
  change(s, _p, key) {
    s.demo = false;
    if (key === 'push') s.away = false;
    // The crate keeps its speed when the push or the floor changes.
    return ['push', 'surface', 'updown', 'rubbed'].includes(key);
  },
  actions: {
    letgo: (_s, _p, api) => api.set('push', 0),
    again: (s, p) => (p.what === 'mango' && s.mango.state === 'hang' ? dropMango(s) : void Object.assign(s, init())),
  },
  draw,
  handles(s, p, _api, t) {
    if (!touch(p)) return [];
    if (p.what === 'magnet') return [{ id: 'magnet', x: s.magnet.x, y: DESK - 14, r: 30, bare: true, label: t('h.magnet'), value: t('h.gap', { n: fmt(gapOf(s) / 20, 1) }), step: 10, drag: (x) => moveMagnet(s, x) }];
    if (p.what === 'balloon') return [{ id: 'balloon', x: s.balloon.x, y: s.balloon.y, r: 40, bare: true, label: t('h.balloon'), step: 10, drag: (x, y) => moveBalloon(s, x, y) }];
    return [{ id: 'mango', x: MANGO.x, y: s.mango.y, r: 24, label: t('h.mango'), tap: () => dropMango(s) }];
  },
  readouts(s, p, t) {
    if (crate(p)) {
      const f = crateForces(s, p);
      return [
        { label: t('push'), value: Math.abs(f.push), unit: 'N', digits: 0, color: C.force },
        { label: t('friction'), value: Math.abs(f.friction), unit: 'N', digits: 0, color: C.friction },
        { label: t('net'), value: Math.abs(f.net), unit: 'N', digits: 0, color: C.ink },
        { label: t('speed'), value: Math.abs(s.crate.v), unit: 'm/s', color: C.velocity },
      ];
    }
    if (!tug(p)) return [];
    const f = pulls(p);
    return [
      { label: t('left'), value: f.left, unit: 'N', digits: 0, color: C.blue },
      { label: t('right'), value: f.right, unit: 'N', digits: 0, color: C.orange },
      { label: t('net'), value: Math.abs(f.net), unit: 'N', digits: 0, color: C.ink },
    ];
  },
  describe(s, p, t) {
    if (crate(p)) {
      const f = crateForces(s, p);
      return t(s.crate.v === 0 ? 'say.still' : 'say.crate', { floor: t(`c.surface.${p.surface}`), push: fmt(Math.abs(f.push), 0), friction: fmt(Math.abs(f.friction), 0), v: fmt(Math.abs(s.crate.v), 1) });
    }
    if (tug(p)) {
      const f = pulls(p);
      return `${t('say.tug', { l: f.left, r: f.right, n: Math.abs(f.net) })}${s.won ? ` ${t(s.won < 0 ? 'win.left' : 'win.right')}` : ''}`;
    }
    if (p.what === 'mango') return t(`mango.${s.mango.state}`);
    if (p.what === 'magnet') return t(s.pin.stuck ? 'magnet.stuck' : 'magnet.far');
    return t(!p.rubbed ? 'balloon.plain' : s.bits.some((b) => b.stuck !== null) ? 'balloon.stuck' : 'balloon.far');
  },
  presets: {
    ice: { params: { surface: 'ice', push: 0 }, setup: glide(4), play: true },
    mud: { params: { surface: 'mud', push: 0 }, setup: glide(5), play: true },
    still: { params: { updown: true }, run: 0.5 },
    steady: { params: { surface: 'tile', push: 60 }, setup: glide(2), play: true },
    tug: { params: { view: 'tug' }, play: true },
    sand: { params: { surface: 'sand', push: 0 }, setup: glide(5), play: true },
    'tug-win': { params: { view: 'tug', nl: 4 }, play: true },
    magnet: { params: { view: 'touch' }, setup: (s) => moveMagnet(s, 100), play: true },
    mango: { params: { view: 'touch', what: 'mango' }, setup: (s) => dropMango(s), run: 0.45 },
  },
  challenges: {
    steady: (s) => !s.demo && s.steady >= 3,
    'fifty-newtons': (s, p) => tug(p) && s.won !== 0 && Math.abs(pulls(p).net) === 50,
  },
});
