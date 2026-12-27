import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { init, ODD_ONE, step, table, TRAILS, uniform, USUAL, VMAX, type P, type S } from './model';
import { draw, height, laneY } from './view';

const view = (name: string) => (p: P) => p.view === name;
const road = view('road');

export default defineScene<P, S>({
  id: '7-4-speed-check',
  height,
  views: ['road', 'race', 'trails', 'school'],
  defaults: { view: 'road', who: 'bus', speed: 13, pedal: 'steady', strip: false, meter: false, lead: 40, va: 4, vb: 9, pick: 'none', pace: 4 } as P,
  controls: [
    { type: 'choice', key: 'who', options: ['cycle', 'auto', 'bus', 'train'], when: road },
    { type: 'range', key: 'speed', min: 0, max: VMAX, step: 1, unit: 'm/s', when: road },
    { type: 'choice', key: 'pedal', options: ['slow', 'steady', 'fast'], when: road },
    { type: 'range', key: 'lead', min: 0, max: 60, step: 5, unit: 'm', always: true, when: view('race') },
    { type: 'range', key: 'va', min: 1, max: 12, step: 1, unit: 'm/s', when: view('race') },
    { type: 'range', key: 'vb', min: 1, max: 12, step: 1, unit: 'm/s', when: view('race') },
    { type: 'choice', key: 'pick', options: Object.keys(TRAILS), when: view('trails') },
    { type: 'range', key: 'pace', min: 2, max: 10, step: 0.5, unit: 'm/s', always: true, when: view('school') },
    { type: 'button', key: 'again' },
    { type: 'switch', key: 'strip', overlay: true, when: road },
    { type: 'switch', key: 'meter', overlay: true, when: road },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'strip' || key === 'meter' || key === 'pick') return true;
    if (key === 'who') {
      p.speed = USUAL[p.who];
      p.pedal = 'steady';
      return false;
    }
    if (s.over) return false;
    if (key === 'speed') {
      s.v = p.speed;
      s.even = 0;
      p.pedal = 'steady';
      return true;
    }
    if (key === 'pedal') {
      // Back to steady: the slider takes over from wherever the pedal got to.
      if (p.pedal === 'steady') p.speed = s.v = Math.round(s.v);
      return true;
    }
    return key === 'va' || key === 'vb';
  },
  actions: { again: (s, p) => void Object.assign(s, init(p)) },
  draw,
  handles(_s, p, api, t) {
    if (p.view !== 'trails') return [];
    return Object.keys(TRAILS).map((k, i) => ({ id: `trail-${k}`, x: 20, y: laneY(i) + 9, r: 20, label: t('h.trail', { k: k.toUpperCase() }), tap: () => api.set('pick', k) }));
  },
  readouts(s, p, t) {
    if (p.view === 'road') return [{ label: t('r.time'), value: s.t, unit: 's', always: true }, { label: t('r.dist'), value: s.x, unit: 'm', digits: Number.isInteger(Math.round(s.x * 10) / 10) ? 0 : 1, always: true }, { label: t('r.speed'), value: s.v, unit: 'm/s', color: C.velocity }];
    if (p.view === 'school') return [{ label: t('r.time'), value: s.t, unit: 's', digits: 0, always: true }, { label: t('r.dist'), value: s.x, unit: 'm', digits: 0, always: true }];
    return [{ label: t('r.time'), value: s.t, unit: 's', always: true }];
  },
  formulas(s, p, t) {
    if ((p.view !== 'road' && p.view !== 'school') || s.t < 0.5) return [];
    const word = t(p.view === 'road' && !uniform(table(s, 999).map((r) => r.gap)) ? 'f.average' : 'f.speed');
    return [`${word} = ${t('f.distance')} ÷ ${t('f.time')} = ${fmt(s.x, 1)} m ÷ ${fmt(s.t, 1)} s = ${fmt(s.x / s.t, 1)} m/s`];
  },
  describe(s, p, t) {
    if (p.view === 'road') {
      const rows = table(s, 6);
      const how = rows.length < 2 ? 'say.start' : s.v === 0 ? 'say.still' : uniform(rows.map((r) => r.gap)) ? 'say.even' : 'say.uneven';
      return t(how, { t: fmt(s.t, 0), d: fmt(s.x, 0), step: rows.length ? fmt(rows[rows.length - 1].gap, 1) : '0' });
    }
    if (p.view === 'race') return t('say.race', { t: fmt(s.t, 0), a: fmt(s.x, 0), b: fmt(s.xb, 0), va: p.va, vb: p.vb });
    if (p.view === 'trails') return t(p.pick === 'none' ? 'say.trails' : p.pick === ODD_ONE ? 'pick.yes' : 'pick.no');
    return t(s.over ? 'say.arrived' : 'say.school', { t: fmt(s.t, 0), d: fmt(s.x, 0) });
  },
  presets: {
    even: { params: { strip: true }, run: 7 },
    uneven: { params: { speed: 2, pedal: 'fast', strip: true }, run: 9 },
    race: { params: { view: 'race' }, run: 4 },
    school: { params: { view: 'school', pace: 4 }, run: 8 },
  },
  challenges: {
    school: (s, p) => p.view === 'school' && s.over && Math.abs(s.t - 120) < 0.6,
    'odd-trail': (_s, p) => p.view === 'trails' && p.pick === ODD_ONE,
    convert: (s, p) => road(p) && p.meter && Math.abs(s.v - 10) < 0.01 && s.even >= 4,
  },
});
