import { DENSITY } from '../../engines/fluids-heat/float';
import { fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { forces, G, hollow, init, steady, step, sunk, weight, type P, type S } from './model';
import { draw, H } from './view';

const is = (view: string) => (p: P) => p.view === view;

export default defineScene<P, S>({
  id: '8-4-weight-mass-floating',
  height: H,
  views: ['tank', 'clay', 'worlds'],
  defaults: { view: 'tank', item: 'wood', size: 10, liquid: 'water', shape: 0, marbles: 0, world: 'earth', mass: 4, std: 4, arrows: true } as P,
  controls: [
    { type: 'choice', key: 'item', options: ['wood', 'ice', 'egg', 'brick', 'steel'], when: is('tank') },
    { type: 'range', key: 'size', min: 4, max: 14, step: 1, unit: 'cm', when: (p) => p.view === 'tank' && p.item !== 'egg' },
    { type: 'range', key: 'shape', min: 0, max: 100, step: 5, when: is('clay') },
    { type: 'range', key: 'marbles', min: 0, max: 8, step: 1, always: true, when: is('clay') },
    { type: 'choice', key: 'liquid', options: ['water', 'salt', 'oil'], when: (p) => p.view !== 'worlds' },
    { type: 'choice', key: 'world', options: ['earth', 'moon', 'mars', 'jupiter'], when: is('worlds') },
    { type: 'range', key: 'mass', min: 1, max: 5, step: 1, unit: 'kg', always: true, when: is('worlds') },
    { type: 'range', key: 'std', min: 0, max: 6, step: 1, unit: 'kg', always: true, when: is('worlds') },
    { type: 'switch', key: 'arrows', overlay: true, when: (p) => p.view !== 'worlds' },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'marbles') return !s.flooded && !sunk(s);
    return ['liquid', 'arrows', 'world', 'mass', 'std'].includes(key) && p.view !== '';
  },
  draw,
  readouts(s, p, t) {
    if (p.view === 'worlds') return [{ label: t('r.weight'), value: s.pull, unit: 'N', always: true, color: C.force }, { label: t('r.mass'), value: p.mass, unit: 'kg', digits: 0, always: true }];
    const f = forces(s, p);
    const digits = f.weight < 1 ? 2 : 1;
    return [{ label: t('weight'), value: f.weight, unit: 'N', digits, always: true, color: C.force }, { label: t('push'), value: f.push, unit: 'N', digits, always: true, color: C.blue }];
  },
  formulas(_s, p) {
    return p.view === 'worlds' ? [`W = mg = ${p.mass} × ${G[p.world]} = ${fmt(weight(p), 1)} N`] : [];
  },
  describe(s, p, t) {
    if (p.view === 'worlds') return t('say.worlds', { world: t(`c.world.${p.world}`), n: fmt(s.pull, 0), m: p.mass });
    const f = forces(s, p);
    const v = { what: t(p.view === 'clay' ? (p.marbles ? 'carrying' : 'boat') : `c.item.${p.item}`, { n: p.marbles }), liquid: t(`c.liquid.${p.liquid}`), w: fmt(f.weight, 2), u: fmt(f.push, 2) };
    return t(s.flooded && hollow(p.shape) ? 'say.flooded' : sunk(s) || s.flooded ? 'say.sunk' : Math.abs(s.body.v) < 0.5 && s.t > 1 ? 'say.floats' : 'say.moving', v);
  },
  presets: {
    'heavy-floats': { params: { size: 14 }, run: 5 },
    'light-sinks': { params: { item: 'steel', size: 4 }, run: 3 },
    lump: { params: { view: 'clay' }, run: 3 },
    boat: { params: { view: 'clay', shape: 70, marbles: 3 }, run: 3 },
    'egg-salt': { params: { item: 'egg', liquid: 'salt' }, run: 5 },
    moon: { params: { view: 'worlds', world: 'moon' }, run: 3 },
  },
  challenges: {
    'five-marbles': (s, p) => p.view === 'clay' && p.marbles >= 5 && s.held > 2 && Math.abs(s.body.v) < 0.5,
    egg: (s, p) => p.view === 'tank' && p.item === 'egg' && s.eggSank && DENSITY[p.liquid] > DENSITY.egg && s.body.y > 2,
    sixth: (s, p) => p.view === 'worlds' && p.world === 'moon' && steady(s, p),
  },
});
