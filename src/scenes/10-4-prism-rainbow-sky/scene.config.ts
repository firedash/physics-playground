import { water } from '../../engines/rays/optics';
import { clamp, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { bands, DROP, fan, init, rainbowAngle, recombined, secondX, sky, starPath, step, type P, type S } from './model';
import { draw, H } from './view';

const inView = (v: string) => (p: P) => p.view === v;
const skyWord = (p: P) => (sky(p)[0] < 0.45 ? 'sky.blue' : sky(p)[0] < 0.9 ? 'sky.pale' : 'sky.white');

export default defineScene<P, S>({
  id: '10-4-prism-rainbow-sky',
  height: H,
  dt: 1 / 60,
  views: ['prism', 'drop', 'sky', 'star'],
  defaults: { view: 'prism', second: 'none', filter: 'all', px: 250, real: false, b: 86, many: false, size: -2, land: 'sea', what: 'star', alt: 45, stir: 50 } as P,
  controls: [
    { type: 'choice', key: 'second', options: ['none', 'over', 'again'], when: inView('prism') },
    { type: 'choice', key: 'filter', options: ['all', 'red', 'green', 'violet'], when: inView('prism') },
    { type: 'range', key: 'b', min: 30, max: 98, step: 1, unit: '%', when: inView('drop') },
    { type: 'range', key: 'size', min: -2, max: 1, step: 0.1, when: inView('sky') },
    { type: 'choice', key: 'land', options: ['sea', 'desert', 'forest'], when: inView('sky') },
    { type: 'choice', key: 'what', options: ['star', 'planet'], when: inView('star') },
    { type: 'range', key: 'stir', min: 0, max: 100, step: 5, unit: '%', when: inView('star') },
    { type: 'range', key: 'alt', min: 35, max: 70, step: 1, unit: '°', when: inView('star') },
    { type: 'switch', key: 'real', overlay: true, when: (p) => p.view === 'prism' || p.view === 'drop' },
    { type: 'switch', key: 'many', overlay: true, when: inView('drop') },
  ],
  init,
  step,
  change: (_s, _p, key) => key !== 'view',
  draw,
  handles(_s, p, api, t) {
    if (p.view === 'prism' && p.second !== 'none') {
      const x = secondX(p);
      return [{ id: 'prism', x, y: 88 + (x - 116) * 0.365 + (p.second === 'over' ? -9 : 16), r: 22, label: t('h.prism'), step: 4, drag: (nx) => api.set('px', clamp(Math.round(nx), 164, 290)) }];
    }
    if (p.view === 'drop') return [{ id: 'ray', x: 40, y: DROP.y - (DROP.r * p.b) / 100, label: t('c.b'), value: `${p.b}%`, step: 1, drag: (_x, y) => api.set('b', clamp(Math.round(((DROP.y - y) / DROP.r) * 100), 30, 98)) }];
    return [];
  },
  readouts(s, p, t) {
    if (p.view === 'drop') return [{ label: t('r.red'), value: `${fmt(rainbowAngle(p.b, water(655)), 1)}°` }, { label: t('r.violet'), value: `${fmt(rainbowAngle(p.b, water(415)), 1)}°` }];
    if (p.view === 'sky') return [{ label: t('r.size'), value: 10 ** p.size, unit: 'µm', digits: 2 }];
    if (p.view === 'star') return [{ label: t('r.alt'), value: `${p.alt}°` }, { label: t('r.shift'), value: `${fmt(((starPath(p, s.t, 1).real - starPath(p, s.t, 1).seems) * 180) / Math.PI, 1)}°` }];
    return [];
  },
  describe(_s, p, t) {
    if (p.view === 'drop') return t('say.drop', { a: fmt(rainbowAngle(p.b, water(655)), 0) });
    if (p.view === 'sky') return t('say.sky', { size: fmt(10 ** p.size, 2), sky: t(skyWord(p)) });
    if (p.view === 'star') return t(p.what === 'star' ? 'say.star' : 'say.planet');
    if (p.filter !== 'all') return t(p.second === 'none' ? 'say.one' : 'say.still');
    return t(recombined(p) ? 'say.white' : p.second === 'over' ? 'say.closer' : fan(bands(p)) < 1 ? 'say.edges' : p.second === 'again' ? 'say.more' : 'say.split');
  },
  presets: {
    split: { play: true },
    join: { params: { second: 'over', px: 205 }, play: true },
    filter: { params: { filter: 'red' }, play: true },
    drop: { params: { view: 'drop' }, play: true },
    blue: { params: { view: 'sky' }, run: 2, play: true },
    desert: { params: { view: 'sky', land: 'desert' }, run: 2, play: true },
    cloud: { params: { view: 'sky', size: 1 }, run: 2, play: true },
    star: { params: { view: 'star' }, run: 3, play: true },
  },
  challenges: {
    white: (_s, p) => p.view === 'prism' && recombined(p),
    'red-only': (_s, p) => p.view === 'prism' && p.filter === 'red' && p.second !== 'none' && bands(p).some((q) => q.at),
    'white-sky': (s, p) => p.view === 'sky' && s.wasBlue && sky(p)[0] > 0.95,
  },
});
