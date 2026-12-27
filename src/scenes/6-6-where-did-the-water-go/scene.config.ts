import { fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { init, phase, step, TUMBLER, type P, type S } from './model';
import { clockText, draw, H } from './view';

const is = (...views: string[]) => (p: P) => views.includes(p.view);

export default defineScene<P, S>({
  id: '6-6-where-did-the-water-go',
  height: H,
  views: ['shirt', 'heat', 'tumbler', 'pots'],
  defaults: { view: 'shirt', sun: 0, wind: 0.5, hum: 75, lay: 'spread', plate: 60, drink: 5, air: 35 } as P,
  controls: [
    { type: 'range', key: 'sun', min: 0, max: 100, step: 5, when: is('shirt') },
    { type: 'range', key: 'wind', min: 0, max: 6, step: 0.5, when: is('shirt', 'pots') },
    { type: 'range', key: 'hum', min: 20, max: 95, step: 5, unit: '%', always: true, when: is('shirt', 'tumbler', 'pots') },
    { type: 'choice', key: 'lay', options: ['spread', 'folded'], when: is('shirt') },
    { type: 'range', key: 'plate', min: -100, max: 100, step: 10, when: is('heat') },
    { type: 'range', key: 'drink', min: 2, max: 35, step: 1, unit: '°C', always: true, when: is('tumbler') },
    { type: 'range', key: 'air', min: 25, max: 42, step: 1, unit: '°C', always: true, when: is('pots') },
    { type: 'button', key: 'again', when: is('shirt', 'tumbler') },
  ],
  init,
  step,
  // Every change to the shirt starts with a fresh wet one, so each drying time is a fair test.
  change: (_s, p, key) => p.view !== 'shirt' && !['view', 'air'].includes(key),
  actions: { again: (s, p) => void Object.assign(s, init(p)) },
  draw,
  describe(s, p, t) {
    if (p.view === 'heat') return t('say.heat', { phase: t(`phase.${phase(s, p)}`), n: fmt(s.batch.T, 0) });
    if (p.view === 'tumbler') return t(s.dew > 0.15 ? 'say.dew' : 'say.no-dew', { n: p.drink, g: fmt(TUMBLER.start + s.dew, 1) });
    if (p.view === 'pots') return t('say.pots', { a: fmt(s.matka, 1), b: fmt(s.steel, 1) });
    return t(s.dry ? 'say.dry' : 'say.shirt', { time: clockText(s.mins), n: fmt(s.wet * 100, 0), c: fmt(s.cloth, 0) });
  },
  presets: {
    shade: { run: 8, play: true },
    fast: { params: { sun: 90, wind: 4, hum: 40 }, run: 2, play: true },
    melting: { params: { view: 'heat' }, until: (s) => s.batch.water > 0.12, play: true },
    boiling: { params: { view: 'heat', plate: 100 }, until: (s) => s.batch.vapour > 0.05, play: true },
    drops: { params: { view: 'tumbler' }, run: 14, play: true },
    warm: { params: { view: 'tumbler', drink: 32 }, run: 14 },
    matka: { params: { view: 'pots', hum: 30, wind: 3 }, run: 12 },
  },
  challenges: {
    monsoon: (s, p) => p.view === 'shirt' && s.dry && p.hum >= 80 && s.mins < 30,
    drops: (s, p) => p.view === 'tumbler' && s.dew >= 1.5,
    matka: (s, p) => p.view === 'pots' && s.steel - s.matka >= 5,
  },
});
