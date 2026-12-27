import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { energy, hill, init, SHAPES, step, TOP, XS, type P, type S } from './model';
import { draw, H, HANDLE_X, HEAT, invY, Y } from './view';

const YS = ['y0', 'y1', 'y2', 'y3', 'y4'] as const;
const shape = (name: string) => {
  const y = SHAPES[name];
  return { shape: name, y0: y[0], y1: y[1], y2: y[2], y3: y[3], y4: y[4] };
};
const onTrack = (p: P) => p.view === 'track';
const onSwing = (p: P) => p.view === 'swing';

export default defineScene<P, S>({
  id: '9-5-energy-park',
  height: H,
  views: ['track', 'swing'],
  defaults: { view: 'track', height: 5, mass: 50, friction: 0, gravity: 'earth', ...shape('u'), length: 3, angle: 50, graph: false, g10: false } as P,
  controls: [
    { type: 'range', key: 'height', min: 0.5, max: 8, step: 0.1, unit: 'm', when: onTrack },
    { type: 'range', key: 'angle', min: 5, max: 80, step: 1, unit: '°', when: onSwing },
    { type: 'range', key: 'length', min: 1, max: 4, step: 0.1, unit: 'm', when: onSwing },
    { type: 'range', key: 'mass', min: 20, max: 100, step: 5, unit: 'kg' },
    { type: 'range', key: 'friction', min: 0, max: 0.3, step: 0.01 },
    { type: 'choice', key: 'gravity', options: ['earth', 'moon', 'jupiter'] },
    { type: 'choice', key: 'shape', options: ['u', 'w', 'ramp'], when: onTrack },
    { type: 'switch', key: 'graph', overlay: true, when: onTrack },
    { type: 'switch', key: 'g10', teacherOnly: true },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'shape' && SHAPES[p.shape]) Object.assign(p, shape(p.shape));
    // Mass and friction can change mid-ride: the rider keeps its speed.
    if (key === 'friction') {
      s.bead.rest = false;
      if (p.view === 'swing') return false;
      s.bead.e0 = energy(s, p).total / p.mass;
      return true;
    }
    return key === 'mass' || key === 'graph';
  },
  draw,
  handles(s, p, api, t) {
    const heat = { id: 'heat', x: HEAT.x, y: HEAT.y, r: 22, label: t('h.heat'), tap: () => void (s.tappedHeat = s.bead.rest) };
    if (p.view === 'swing') return [heat];
    return [
      ...YS.map((k, i) => ({
        id: k,
        x: HANDLE_X[i],
        y: Y(p[k]),
        label: t('h.point', { n: i + 1 }),
        value: `${fmt(p[k], 1)} m`,
        step: 8.05,
        drag: (_x: number, y: number) => {
          api.set('shape', 'own');
          api.set(k, clamp(Math.round(invY(y) * 10) / 10, 0, TOP));
        },
      })),
      heat,
    ];
  },
  readouts(s, p, t) {
    const e = energy(s, p);
    return [
      { label: t('r.speed'), value: e.v, unit: 'm/s', color: C.velocity },
      { label: t('r.height'), value: e.h, unit: 'm', digits: 2, color: C.potential },
      ...(s.vLow !== null ? [{ label: t('r.low'), value: s.vLow, unit: 'm/s', digits: 2, always: true }] : []),
    ];
  },
  formulas(s, p) {
    const e = energy(s, p);
    return [
      `E_p = mgh = ${p.mass} × ${fmt(e.g, e.g === 1.62 ? 2 : 1)} × ${fmt(e.h, 2)} = ${fmt(e.ep, 0)} J`,
      `E_k = ½mv² = ½ × ${p.mass} × ${fmt(e.v, 2)}² = ${fmt(e.ek, 0)} J`,
    ];
  },
  describe(s, p, t) {
    const e = energy(s, p);
    return t(s.bead.rest ? 'say.rest' : 'say.moving', {
      h: fmt(e.h, 1),
      v: fmt(e.v, 1),
      ep: fmt(e.ep, 0),
      ek: fmt(e.ek, 0),
      heat: fmt(e.heat, 0),
    });
  },
  presets: {
    top: { run: 0 },
    bottom: { until: (s) => s.bead.x >= s.xLow },
    'equal-height': { until: (s) => s.bead.x > 10 && s.vLow !== null && s.bead.v <= 0.05 },
    'friction-stop': { params: { friction: 0.12 }, until: (s) => s.bead.rest },
    'two-hills': { params: { ...shape('w'), height: 3.5 }, play: true },
    swing: { params: { view: 'swing' }, play: true },
  },
  challenges: {
    'just-over': (s, p) => {
      const i = hill(p);
      return p.view === 'track' && s.crossedHill && p.friction === 0 && i !== null && [p.y0, p.y1, p.y2, p.y3, p.y4][i] >= 4 && s.h0 >= 3.99 && s.h0 <= 4.301 && XS[i] < 20;
    },
    'ten-club': (s) => s.vLow !== null && Math.abs(s.vLow - 10) <= 0.08,
    heavier: (_s, _p, mem) => {
      const runs = (mem.runs ?? []) as { m: number; h: number; mu: number; g: number; track: string }[];
      return runs.some((a) => runs.some((b) => a.h === b.h && a.g === b.g && a.mu === b.mu && a.track === b.track && Math.abs(a.m - b.m) >= 30));
    },
    'missing-energy': (s, p) => p.friction > 0 && s.bead.rest && s.tappedHeat,
  },
});
