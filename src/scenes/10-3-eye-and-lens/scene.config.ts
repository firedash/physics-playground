import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { EYES, FAR, init, isSharp, need, off, range, SPOTS, step, type P, type S } from './model';
import { draw, H, invX, posX } from './view';

const len = (cm: number) => (cm >= 100 ? `${fmt(cm / 100, 2)} m` : `${fmt(cm, 0)} cm`);
/** Tidy distances the object snaps to when dragged. */
const NICE = [10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 600];

export default defineScene<P, S>({
  id: '10-3-eye-and-lens',
  height: H,
  defaults: { eye: 'normal', look: 'tree', dist: FAR, spec: 0, auto: true, squeeze: 0 } as P,
  dt: 1 / 120,
  controls: [
    { type: 'choice', key: 'eye', options: ['normal', 'myopic', 'hyper', 'presby'] },
    { type: 'choice', key: 'look', options: ['book', 'screen', 'board', 'tree'] },
    { type: 'range', key: 'spec', min: -6, max: 6, step: 0.25, unit: 'D', digits: 2, always: true },
    { type: 'switch', key: 'auto' },
    { type: 'range', key: 'squeeze', min: 0, max: 100, step: 5, unit: '%', when: (p) => !p.auto },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'look' && SPOTS[p.look]) p.dist = SPOTS[p.look];
    if (key === 'auto' && !p.auto) p.squeeze = Math.round((s.acc / EYES[p.eye].amp) * 20) * 5;
    if (key === 'eye') s.acc = Math.min(s.acc, EYES[p.eye].amp);
    return true;
  },
  draw,
  handles(_s, p, api, t) {
    return [{
      id: 'object', x: clamp(posX(p.dist), 22, 124), y: 98, r: 20, label: t('h.object'), value: p.dist >= FAR ? t('veryfar') : len(p.dist), step: 11,
      drag: (x) => {
        const cm = invX(x);
        const to = cm > 780 ? FAR : NICE.reduce((a, b) => (Math.abs(Math.log(b / cm)) < Math.abs(Math.log(a / cm)) ? b : a));
        api.set('look', Object.keys(SPOTS).find((k) => SPOTS[k] === to) ?? 'own');
        api.set('dist', to);
      },
    }];
  },
  readouts(s, p, t) {
    const r = range(p);
    return [
      { label: t('r.add'), value: `+${fmt(s.acc, 1)}`, unit: 'D', color: C.blue },
      { label: t('r.near'), value: r ? len(r[0]) : '–' },
      { label: t('r.far'), value: r ? (Number.isFinite(r[1]) ? len(r[1]) : '∞') : '–' },
    ];
  },
  formulas(_s, p) {
    if (p.spec === 0) return ['P = 1 / f'];
    return [`P = 1 / f = 1 / ${p.spec < 0 ? '(' : ''}${fmt(1 / p.spec, 2)} m${p.spec < 0 ? ')' : ''} = ${p.spec > 0 ? '+' : ''}${fmt(p.spec, 2)} D`];
  },
  describe(s, p, t) {
    return t('say', { eye: t(`c.eye.${p.eye}`), d: p.dist >= FAR ? t('veryfar') : len(p.dist), spec: fmt(p.spec, 2), where: t(isSharp(s, p) ? 'on' : off(s, p) > 0 ? 'front' : 'behind') });
  },
  presets: {
    far: { play: true },
    near: { params: { look: 'book', dist: 25 }, setup: (s) => void (s.acc = 0), play: true },
    myopic: { params: { eye: 'myopic' }, play: true },
    'myopic-help': { params: { eye: 'myopic', look: 'board', dist: 300, spec: -1 }, play: true },
    hyper: { params: { eye: 'hyper', look: 'book', dist: 25 }, play: true },
    'wrong-lens': { params: { eye: 'myopic', spec: 1.25 }, play: true },
    presby: { params: { eye: 'presby', look: 'book', dist: 25 }, play: true },
  },
  challenges: {
    // The weakest lens that works leaves the eye muscle relaxed for far objects, or fully used for near ones.
    myopic: (s, p) => p.eye === 'myopic' && p.dist === FAR && isSharp(s, p) && p.spec === -1.25,
    hyper: (s, p) => p.eye === 'hyper' && p.dist === 25 && isSharp(s, p) && p.spec === need(p) - EYES.hyper.err - EYES.hyper.amp,
    presby: (s, p) => p.eye === 'presby' && s.read === p.spec && p.dist === FAR && !isSharp(s, p) && Math.abs(s.acc) < 0.05,
  },
});
