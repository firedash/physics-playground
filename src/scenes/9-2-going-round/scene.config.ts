import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { inward, lapTime } from '../../engines/mechanics/circular';
import { init, radius, step, type P, type S } from './model';
import { angleAt, draw, H, label, paths, scissors } from './view';

const round = (p: P) => p.view === 'circle';
const release = (p: P) => p.view === 'release';

export default defineScene<P, S>({
  id: '9-2-going-round',
  height: H,
  views: ['circle', 'release'],
  defaults: { view: 'circle', who: 'stone', v: 2.5, rs: 1.4, rt: 14, cut: 200, guess: 'none', trail: true, pull: false } as P,
  controls: [
    { type: 'choice', key: 'who', options: ['stone', 'runner'], when: round },
    { type: 'choice', key: 'guess', options: ['a', 'b', 'c'], when: release },
    { type: 'button', key: 'cut', when: release },
    { type: 'range', key: 'v', min: 1, max: 4, step: 0.1, unit: 'm/s' },
    { type: 'range', key: 'rs', min: 1, max: 2, step: 0.1, unit: 'm', when: (p) => release(p) || p.who === 'stone' },
    { type: 'range', key: 'rt', min: 8, max: 20, step: 1, unit: 'm', when: (p) => round(p) && p.who === 'runner' },
    { type: 'switch', key: 'trail', overlay: true, when: round },
    { type: 'switch', key: 'pull', overlay: true, when: round },
  ],
  init,
  step,
  /** Everything can change while the stone goes round. Once it has been let go, a change starts again. */
  change: (s, _p, key) => key !== 'view' && key !== 'who' && !s.free,
  actions: {
    cut(s) {
      if (s.free) Object.assign(s, init());
      s.armed = true;
    },
  },
  draw,
  handles(_s, p, api, t) {
    if (!release(p)) return [];
    const all = paths(p);
    const c = scissors(p);
    return [
      ...(['a', 'b', 'c'] as const).map((k) => ({ id: `path-${k}`, ...label(all[k]), r: 15, label: t(`h.path.${k}`), tap: () => api.set('guess', k) })),
      { id: 'scissors', x: c.x, y: c.y, label: t('h.scissors'), value: `${fmt(p.cut, 0)}°`, step: 3, drag: (x: number, y: number) => api.set('cut', Math.round(angleAt(x, y) * 2) / 2 % 360) },
    ];
  },
  readouts(_s, p, t) {
    const r = radius(p);
    return [
      { label: t('r.speed'), value: p.v, unit: 'm/s', color: C.velocity },
      ...(round(p)
        ? [
            { label: t('r.lap'), value: lapTime(p.v, r), unit: 's', digits: 2 },
            { label: t('r.a'), value: inward(p.v, r), unit: 'm/s²', digits: 2, color: C.accel },
          ]
        : []),
    ];
  },
  formulas(_s, p) {
    const r = radius(p);
    return round(p) ? [`v = 2πr ÷ T = 2π × ${fmt(r, 1)} ÷ ${fmt(lapTime(p.v, r), 2)} = ${fmt(p.v, 1)} m/s`, `a = v² ÷ r = ${fmt(p.v, 1)}² ÷ ${fmt(r, 1)} = ${fmt(inward(p.v, r), 2)} m/s²`] : [];
  },
  describe(s, p, t) {
    if (round(p)) return t(p.who === 'runner' ? 'say.runner' : 'say.stone', { v: fmt(p.v, 1), r: fmt(radius(p), 1), T: fmt(lapTime(p.v, radius(p)), 1) });
    return t(s.hit ? 'say.hit' : s.free ? 'say.free' : 'say.whirl', { v: fmt(p.v, 1), cut: fmt(p.cut, 0) });
  },
  presets: {
    turning: { params: { v: 3 }, run: 3.1 },
    pull: { params: { v: 3.5, pull: true }, run: 2 },
    runner: { params: { who: 'runner', v: 4, pull: true }, play: true },
    cut: { params: { view: 'release', cut: 250 }, setup: (s) => void (s.armed = true), until: (s) => s.flown > 2.4 },
  },
  challenges: {
    'which-path': (s, p) => release(p) && s.guess === 'b' && s.flown > 1,
    'hit-target': (s, p) => release(p) && s.hit,
    'two-seconds': (_s, p) => round(p) && p.who === 'stone' && p.rs === 1 && Math.abs(lapTime(p.v, 1) - 2) <= 0.03,
  },
});
