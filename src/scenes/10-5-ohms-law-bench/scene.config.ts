import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { init, measure, mine, record, step, wireId, type P, type S } from './model';
import { draw, H, KEY, voltmeter } from './view';

const RHO_TEXT: Record<string, string> = { copper: '1.62 × 10⁻⁸', aluminium: '2.63 × 10⁻⁸', nichrome: '1.0 × 10⁻⁶' };
const known = (p: P) => p.material !== 'x';

export default defineScene<P, S>({
  id: '10-5-ohms-law-bench',
  height: H,
  defaults: { cells: 2, material: 'nichrome', length: 2, area: 0.5, keyOn: true, inLoop: false, water: false } as P,
  controls: [
    { type: 'range', key: 'cells', min: 1, max: 6, step: 1, always: true },
    { type: 'button', key: 'record', still: true },
    { type: 'choice', key: 'material', options: ['copper', 'aluminium', 'nichrome', 'x'] },
    { type: 'range', key: 'length', min: 1, max: 4, step: 0.5, unit: 'm', when: known },
    { type: 'range', key: 'area', min: 0.25, max: 1, step: 0.05, unit: 'mm²', when: known },
    { type: 'switch', key: 'water', overlay: true },
  ],
  init,
  step,
  change(s, p, key) {
    if (key !== 'water') s.edits++;
    s.seen.add(wireId(p));
    measure(s, p);
    return true;
  },
  actions: { record: (s, p) => record(s, p) },
  draw,
  handles(s, p, api, t) {
    const vm = voltmeter(p);
    return [
      { id: 'key', x: KEY.x, y: KEY.y, r: 24, label: t('h.key'), value: t(p.keyOn ? 'key.on' : 'key.off'), tap: () => api.set('keyOn', !p.keyOn) },
      { id: 'voltmeter', x: vm.x, y: vm.y, r: 24, label: t('h.voltmeter'), value: t(p.inLoop ? 'h.inLoop' : 'h.across'), tap: () => api.set('inLoop', !p.inLoop) },
    ];
  },
  readouts: (s, p, t) => [
    { label: t('r.V'), value: s.V, unit: 'V', digits: 2, color: C.purple },
    { label: t('r.I'), value: s.i1, unit: 'A', digits: 2, color: C.current },
    { label: t('r.points'), value: mine(s, p).length, digits: 0, always: true, color: C.blue },
  ],
  formulas(s, p) {
    if (!known(p)) return ['R = V/I'];
    const d = s.R < 1 ? 3 : 1;
    return [
      `R = ρl/A = ${RHO_TEXT[p.material]} × ${fmt(p.length, 1)} ÷ (${fmt(p.area, 2)} × 10⁻⁶) = ${fmt(s.R, d)} Ω`,
      `I = V/R = ${fmt(s.Vwire, 2)} ÷ ${fmt(s.R, d)} = ${fmt(s.i1, 2)} A`,
    ];
  },
  describe: (s, p, t) =>
    t(!p.keyOn ? 'say.open' : p.inLoop ? 'say.inLoop' : known(p) ? 'say.now' : 'say.x', {
      n: p.cells,
      wire: t(`c.material.${p.material}`),
      R: fmt(s.R, s.R < 1 ? 2 : 1),
      V: fmt(s.V, 2),
      I: fmt(s.i1, 2),
    }),
  presets: {
    'one-cell': { params: { cells: 1 }, play: true },
    'four-cells': { params: { cells: 4 }, play: true },
    'long-wire': { params: { length: 4 }, play: true },
    'thick-wire': { params: { area: 1 }, play: true },
    copper: { params: { material: 'copper' }, play: true },
    line: {
      setup(s, p) {
        for (let n = 1; n <= 6; n++) {
          measure(s, { ...p, cells: n });
          record(s, p);
        }
        measure(s, p);
      },
      play: true,
    },
    'in-loop': { params: { inLoop: true }, play: true },
    water: { params: { water: true, cells: 4 }, play: true },
  },
  challenges: {
    'five-points': (s) => s.points.filter((q) => q.wire === 'x').length >= 5,
    'six-ohm': (s, p) => s.edits > 0 && p.material === 'nichrome' && Math.abs(s.R - 6) < 0.05 && s.i1 > 0.01,
    'double-both': (s, p) => known(p) && s.edits > 0 && s.seen.has(wireId(p, 0.5)),
  },
});
