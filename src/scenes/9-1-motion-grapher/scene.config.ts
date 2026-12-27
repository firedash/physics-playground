import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { init, now, SIGNAL, step, TARGETS, walk, type P, type S } from './model';
import { CHIP, draw, H, KNOB, timeOf, timeX } from './view';

const driving = (p: P) => p.view !== 'walk';
const walking = (p: P) => p.view === 'walk';

export default defineScene<P, S>({
  id: '9-1-motion-grapher',
  height: H,
  views: ['drive', 'match', 'walk'],
  defaults: { view: 'drive', a: 0, u: 8, target: 'one', out: 12, back: 8, pace: 2, slope: false, area: false } as P,
  controls: [
    { type: 'choice', key: 'target', options: Object.keys(TARGETS), when: (p) => p.view === 'match' },
    { type: 'range', key: 'a', min: -3, max: 3, step: 0.1, unit: 'm/s²', when: driving },
    { type: 'range', key: 'u', min: 0, max: 20, step: 0.5, unit: 'm/s', when: driving },
    { type: 'range', key: 'out', min: 4, max: 20, step: 1, unit: 'm', when: walking },
    { type: 'range', key: 'back', min: 0, max: 20, step: 1, unit: 'm', when: walking },
    { type: 'range', key: 'pace', min: 1, max: 4, step: 0.5, unit: 'm/s', when: walking },
    { type: 'button', key: 'again' },
    { type: 'switch', key: 'slope', overlay: true, when: driving },
    { type: 'switch', key: 'area', overlay: true, when: driving },
  ],
  init,
  step,
  change(s, _p, key) {
    if (key === 'slope' || key === 'area') return true;
    if (key !== 'a' || s.over || s.n === 0) return false;
    // The pedal works while the auto moves.
    s.look = null;
    s.pure = false;
    return true;
  },
  actions: {
    again(s, p, api) {
      Object.assign(s, init(p, api.mem));
    },
  },
  draw,
  handles(s, p, _api, t) {
    if (walking(p)) return [];
    const q = now(s);
    const live = s.look !== null && !s.over;
    return [
      {
        id: 'time',
        x: timeX(p, q.t),
        y: KNOB,
        label: t('h.time'),
        value: `${fmt(q.t, 1)} s`,
        bare: true,
        r: 20,
        step: timeX(p, 0.5) - timeX(p, 0),
        drag: (x: number) => {
          const at = clamp(timeOf(p, x), 0, s.t);
          s.look = !s.over && at > s.t - 0.1 ? null : at;
        },
      },
      ...(live ? [{ id: 'live', x: CHIP.x, y: CHIP.y, label: t('look'), r: 24, tap: () => void (s.look = null) }] : []),
    ];
  },
  readouts(s, p, t) {
    if (walking(p)) {
      const w = walk(p, s.t);
      return [
        { label: t('r.speed'), value: w.t > 0 ? w.distance / w.t : p.pace, unit: 'm/s', digits: 2, color: C.red },
        { label: t('r.velocity'), value: w.t > 0 ? w.displacement / w.t : p.pace, unit: 'm/s', digits: 2, color: C.blue },
      ];
    }
    const q = now(s);
    return [
      { label: t('r.x'), value: q.x, unit: 'm', color: C.blue },
      { label: t('r.v'), value: q.v, unit: 'm/s', color: C.velocity },
      { label: t('r.a'), value: q.a, unit: 'm/s²', color: C.accel },
    ];
  },
  formulas(s, p, t) {
    if (walking(p)) {
      const w = walk(p, s.t);
      if (w.t === 0) return [];
      return [`${t('r.speed')} = ${fmt(w.distance, 1)} m ÷ ${fmt(w.t, 1)} s`, `${t('r.velocity')} = ${fmt(w.displacement, 1)} m ÷ ${fmt(w.t, 1)} s`];
    }
    const q = now(s);
    if (!s.pure) return [];
    return [`v = u + at = ${fmt(p.u, 1)} + (${fmt(p.a, 1)} × ${fmt(q.t, 1)}) = ${fmt(q.v, 1)} m/s`, 's = ut + ½at²'];
  },
  describe(s, p, t) {
    if (walking(p)) {
      const w = walk(p, s.t);
      return t(w.done ? 'say.walked' : w.velocity > 0 ? 'say.out' : 'say.back', { d: fmt(w.distance, 1), s: fmt(w.displacement, 1) });
    }
    const q = now(s);
    const how = q.v === 0 ? 'say.rest' : q.a > 0.05 ? 'say.faster' : q.a < -0.05 ? 'say.slower' : 'say.steady';
    const run = t(how, { t: fmt(q.t, 1), x: fmt(q.x, 1), v: fmt(q.v, 1), a: fmt(Math.abs(q.a), 1) });
    return p.view === 'match' && s.over ? `${run} ${t(s.matched ? 'match.yes' : 'match.no')}` : run;
  },
  presets: {
    steady: { params: { slope: true }, run: 9 },
    slowing: { params: { u: 18, a: -2, slope: true }, run: 6 },
    speeding: { params: { u: 2, a: 1.5, slope: true }, run: 8 },
    area: { params: { u: 5, a: 1, area: true }, run: 10 },
    'there-and-back': { params: { view: 'walk', out: 10, back: 10 }, until: (s) => s.over },
  },
  challenges: {
    'match-four': (s) => Object.keys(TARGETS).every((k) => s.matchedAll[k]),
    signal: (s, p) => p.view === 'drive' && p.u === 20 && s.car.v === 0 && Math.abs(s.car.x - SIGNAL) <= 1.5,
    'check-area': (s, p) => p.view === 'drive' && p.area && p.u === 4 && p.a === 2 && s.t >= 6 && Math.abs(now(s).t - 6) <= 0.1 && s.log.every((r) => r.t > 6 || Math.abs(r.a - 2) < 1e-9),
    'round-trip': (s, p) => p.view === 'walk' && s.over && p.out + p.back === 24 && p.out === p.back,
  },
});
