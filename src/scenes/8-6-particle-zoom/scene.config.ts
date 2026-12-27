import { fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { init, pushOf, spacing, stateOf, step, type P, type S } from './model';
import { draw, H } from './view';

const is = (view: string) => (p: P) => p.view === view;

export default defineScene<P, S>({
  id: '8-6-particle-zoom',
  height: H,
  views: ['squeeze', 'states', 'ink'],
  defaults: { view: 'squeeze', heat: 18, push: 1, medium: 'water', warm: 40, trail: false, gaps: false } as P,
  controls: [
    { type: 'range', key: 'push', min: 1, max: 8, step: 0.5, when: is('squeeze') },
    { type: 'range', key: 'heat', min: 5, max: 110, step: 1, when: is('states') },
    { type: 'choice', key: 'medium', options: ['water', 'air'], when: is('ink') },
    { type: 'range', key: 'warm', min: 20, max: 300, step: 5, when: is('ink') },
    { type: 'button', key: 'again', when: is('ink') },
    { type: 'switch', key: 'trail', overlay: true },
    { type: 'switch', key: 'gaps', overlay: true },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'heat') s.a.temp = p.heat / 100;
    else if (key === 'warm') s.a.temp = p.warm / 100;
    else if (key === 'push') s.a.push = s.b.push = pushOf(p);
    else if (key === 'trail') s.trail = [];
    else if (key !== 'gaps') return false;
    return true;
  },
  actions: {
    again: (s, p) => void Object.assign(s, init(p)),
  },
  draw,
  readouts(s, p, t) {
    if (p.view === 'squeeze') return [{ label: t('r.air'), value: s.vGas * 100, unit: '%', digits: 0 }, { label: t('r.water'), value: s.vWater * 100, unit: '%', digits: 0 }];
    if (p.view === 'ink') return [{ label: t('r.time'), value: s.done ?? s.t, unit: 's', always: true }];
    return [{ label: t('r.speed'), value: s.speed, digits: 2 }, { label: t('r.gap'), value: spacing(s.a), digits: 2 }];
  },
  describe(s, p, t) {
    if (p.view === 'squeeze') return t('say.squeeze', { air: fmt(s.vGas * 100, 0), water: fmt(s.vWater * 100, 0) });
    if (p.view === 'ink') return t(p.medium === 'water' ? 'say.ink' : 'say.smoke', { k: fmt(s.spread * 100, 0), s: fmt(s.done ?? s.t, 0) });
    return t(`say.${stateOf(s)}`);
  },
  presets: {
    solid: { params: { view: 'states', trail: true }, run: 4 },
    liquid: { params: { view: 'states', heat: 40, trail: true }, run: 12 },
    gas: { params: { view: 'states', heat: 100, trail: true }, run: 12 },
    squeeze: { params: { view: 'squeeze', push: 7 }, run: 8 },
    empty: { params: { view: 'squeeze', gaps: true }, run: 1 },
    ink: { params: { view: 'ink' }, play: true },
  },
  challenges: {
    ink: (s, p) => p.view === 'ink' && p.medium === 'water' && s.done !== null && s.done < 20,
    halve: (s, p) => p.view === 'squeeze' && s.held > 1,
    'same-size': (s, p) => p.view === 'states' && s.seen.has('solid') && s.seen.has('liquid') && s.seen.has('gas'),
  },
});
