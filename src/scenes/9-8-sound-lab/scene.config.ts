import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { effects } from './audio';
import { check, echoTime, init, MERGE, SPEED, step, type P, type S } from './model';
import { BED, CLIFF, deep, draw, H, metres } from './view';

const is = (view: string) => (p: P) => p.view === view;
const at = (place: string) => (p: P) => p.view === 'echo' && p.place === place;

export default defineScene<P, S>({
  id: '9-8-sound-lab',
  height: H,
  views: ['wave', 'jar', 'echo', 'tone'],
  defaults: { view: 'wave', freq: 400, amp: 0.7, medium: 'air', air: 100, place: 'cliff', dist: 40, depth: 1500, tune: 300, play: 'mystery', sound: false, blind: false } as P,
  controls: [
    { type: 'range', key: 'freq', min: 200, max: 800, step: 10, unit: 'Hz', when: is('wave') },
    { type: 'range', key: 'amp', min: 0.2, max: 1, step: 0.05, when: is('wave') },
    { type: 'choice', key: 'medium', options: ['air', 'water', 'steel'], when: is('wave') },
    { type: 'range', key: 'air', min: 0, max: 100, step: 5, unit: '%', when: is('jar') },
    { type: 'choice', key: 'place', options: ['cliff', 'sea'], when: is('echo') },
    { type: 'range', key: 'dist', min: 5, max: 60, step: 0.5, unit: 'm', when: at('cliff') },
    { type: 'range', key: 'depth', min: 500, max: 4500, step: 50, unit: 'm', when: at('sea') },
    { type: 'button', key: 'clap', when: is('echo') },
    { type: 'range', key: 'tune', min: 200, max: 800, step: 2, unit: 'Hz', when: is('tone') },
    { type: 'choice', key: 'play', options: ['mystery', 'mine'], when: is('tone') },
    { type: 'button', key: 'check', when: is('tone') },
    { type: 'button', key: 'next', when: is('tone') },
    { type: 'switch', key: 'sound' },
    { type: 'switch', key: 'blind', overlay: true, when: is('tone') },
  ],
  init,
  step,
  change(s, _p, key) {
    if (key === 'tune') s.verdict = '';
    return ['tune', 'freq', 'amp', 'air', 'play', 'sound', 'blind'].includes(key);
  },
  actions: {
    clap: (s, p, api) => void Object.assign(s, init(p, api.mem)),
    check: (s, p) => check(s, p),
    next(s, p, api) {
      api.mem.round = s.round + 1;
      Object.assign(s, init(p, api.mem));
    },
  },
  draw,
  effects,
  handles(_s, p, api, t) {
    if (p.view !== 'echo') return [];
    if (p.place === 'cliff') {
      return [{ id: 'cliff', x: CLIFF(p.dist) + 8, y: 100, label: t('h.cliff'), value: `${fmt(p.dist, 1)} m`, step: 2.35, drag: (x) => api.set('dist', clamp(Math.round(metres(x - 8) * 2) / 2, 5, 60)) }];
    }
    return [{ id: 'bed', x: 60, y: BED(p.depth) + 10, label: t('h.bed'), value: `${fmt(p.depth, 0)} m`, step: 1.9, drag: (_x, y) => api.set('depth', clamp(Math.round(deep(y - 10) / 50) * 50, 500, 4500)) }];
  },
  readouts(s, p, t) {
    if (p.view === 'wave') return [{ label: t('r.speed'), value: SPEED[p.medium], unit: 'm/s', digits: 0, color: C.velocity }, { label: t('r.period'), value: 1000 / p.freq, unit: 'ms', digits: 2 }];
    if (p.view === 'echo') return [{ label: t('r.echo'), value: s.clock >= echoTime(p) ? fmt(echoTime(p), 3) : '…', unit: 's', always: true }];
    return [];
  },
  formulas(_s, p) {
    if (p.view === 'wave') return [`v = fλ = ${fmt(p.freq, 0)} × ${fmt(SPEED[p.medium] / p.freq, 2)} = ${SPEED[p.medium]} m/s`];
    if (p.view !== 'echo') return [];
    const [v, d] = p.place === 'cliff' ? [SPEED.air, p.dist] : [SPEED.sea, p.depth];
    return [`t = 2d ÷ v = 2 × ${fmt(d, d > 100 ? 0 : 1)} ÷ ${v} = ${fmt(echoTime(p), 3)} s`];
  },
  describe(s, p, t) {
    if (p.view === 'jar') return t(s.air < 0.02 ? 'say.vacuum' : 'say.jar', { n: fmt(s.air * 100, 0) });
    if (p.view === 'tone') return t(s.verdict ? `verdict.${s.verdict}` : 'say.tone', { f: fmt(p.tune, 0) });
    if (p.view === 'echo') {
      const te = echoTime(p);
      const d = fmt(p.place === 'cliff' ? p.dist : p.depth, p.place === 'cliff' ? 1 : 0);
      if (s.clock < te) return t('say.waiting', { d });
      return t(p.place === 'sea' ? 'say.sea' : te >= MERGE ? 'say.clear' : 'say.merged', { d, s: fmt(te, 2) });
    }
    return t(s.arrived ? 'say.wave' : 'say.start', { m: t(`c.medium.${p.medium}`), f: fmt(p.freq, 0), v: SPEED[p.medium] });
  },
  presets: {
    stay: { until: (s) => s.arrived, play: true },
    loud: { params: { amp: 1, freq: 250 }, run: 6, play: true },
    high: { params: { amp: 0.3, freq: 800 }, run: 6, play: true },
    steel: { params: { medium: 'steel' }, play: true },
    vacuum: { params: { view: 'jar', air: 0 }, run: 3, play: true },
    near: { params: { view: 'echo', dist: 9 }, run: 1.5 },
    echo: { params: { view: 'echo', dist: 40 }, play: true },
    sonar: { params: { view: 'echo', place: 'sea' }, play: true },
  },
  challenges: {
    'nearest-echo': (s, p) => p.view === 'echo' && p.place === 'cliff' && s.clock > echoTime(p) + 0.02 && echoTime(p) >= MERGE && p.dist < 17.8,
    sonar: (s, p, mem) => p.view === 'echo' && p.place === 'sea' && !!mem.sounded && s.clock >= echoTime(p),
    match: (s, p) => p.view === 'tone' && s.verdict === 'match',
  },
});
