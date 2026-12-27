import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { feel, init, loopAmps, newFuse, noteChange, rewire, step, wireOf, type P, type S } from './model';
import { draw, FUSE, H } from './view';

const heater = (p: P) => p.view === 'heater';
const pair = (p: P) => p.view === 'pair';
const COIL_KEYS = ['cells', 'material', 'length', 'thick'];

export default defineScene<P, S>({
  id: '8-2-hot-wires',
  height: H,
  views: ['heater', 'pair'],
  defaults: { view: 'heater', cells: 5, material: 'nichrome', length: 8, thick: 0.3, fuse: false, thick1: 0.5, thick2: 0.2, colours: true } as P,
  controls: [
    { type: 'range', key: 'cells', min: 1, max: 6, step: 1, always: true },
    { type: 'choice', key: 'material', options: ['nichrome', 'iron', 'copper'], when: heater },
    { type: 'range', key: 'length', min: 4, max: 10, step: 0.5, unit: 'cm', always: true, when: heater },
    { type: 'range', key: 'thick', min: 0.2, max: 0.5, step: 0.05, unit: 'mm', always: true, when: heater },
    { type: 'range', key: 'thick1', min: 0.2, max: 0.5, step: 0.05, unit: 'mm', always: true, when: pair },
    { type: 'range', key: 'thick2', min: 0.2, max: 0.5, step: 0.05, unit: 'mm', always: true, when: pair },
    { type: 'switch', key: 'fuse', when: heater },
    { type: 'switch', key: 'colours', overlay: true },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'view') return false;
    if (key === 'colours') return true;
    s.edits++;
    if (heater(p) && COIL_KEYS.includes(key)) noteChange(s, s.last, key);
    s.last = { ...p };
    rewire(s, p);
    return true;
  },
  draw,
  handles(s, p, _api, t) {
    if (!p.fuse || !heater(p)) return [];
    return [{ id: 'fuse', x: FUSE.x, y: FUSE.y, r: 24, label: t('h.fuse'), value: t(s.blown ? 'fuse.blown' : 'fuse.ok'), tap: () => s.blown && newFuse(s, p) }];
  },
  readouts(s, p, t) {
    const hot = s.wires.filter((w) => w.id !== 'cord');
    return [
      { label: t('r.current'), value: loopAmps(s), unit: 'A', digits: 2, color: C.current },
      ...hot.map((w) => ({ label: t(`r.${w.id}`), value: w.T, unit: '°C', digits: 0, color: C.thermal })),
    ];
  },
  describe(s, p, t) {
    const words = (id: string) => t(`feel.${feel(wireOf(s, id).T)}`);
    if (pair(p)) return t('say.pair', { one: words('one'), two: words('two'), d1: fmt(p.thick1, 2), d2: fmt(p.thick2, 2) });
    return t(s.blown ? 'say.blown' : 'say.heater', { coil: words('coil'), cord: words('cord') });
  },
  presets: {
    glow: { run: 12, play: true },
    pair: { params: { view: 'pair' }, run: 15, play: true },
    copper: { params: { material: 'copper' }, run: 12, play: true },
    'six-cells': { params: { cells: 6 }, run: 12, play: true },
    fuse: { params: { fuse: true }, play: true },
  },
  challenges: {
    'glow-safe': (s, p) => s.edits > 0 && heater(p) && s.held > 2,
    'two-changes': (_s, _p, mem) => Object.keys(mem.hotter ?? {}).length >= 2,
  },
});
