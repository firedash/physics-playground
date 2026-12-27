import { altitude } from '../../engines/sky/astro';
import { PLANETS } from '../../engines/sky/planets';
import { fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { FLAGS, init, nextFlag, starAt, step, WALK_MAX, type P, type S } from './model';
import { clock, draw, H, tappable } from './view';

const planets = (p: P) => p.view === 'planets';
const walk = (p: P) => planets(p) && p.scale;
const sky = (p: P) => p.view === 'sky';

export default defineScene<P, S>({
  id: '6-7-night-sky',
  height: H,
  dt: 1 / 60,
  views: ['planets', 'sky'],
  defaults: { view: 'planets', speed: 0.5, scale: false, walk: 0, hours: 2, facing: 'north', dark: false, lines: true, pointers: false, trails: false } as P,
  controls: [
    { type: 'switch', key: 'scale', when: planets },
    { type: 'range', key: 'speed', min: 0.1, max: 2, step: 0.1, when: (p) => planets(p) && !p.scale },
    { type: 'range', key: 'walk', min: 0, max: WALK_MAX, step: 0.1, unit: 'm', digits: 0, always: true, when: walk },
    { type: 'button', key: 'next', when: walk },
    { type: 'range', key: 'hours', min: 0, max: 24, step: 0.25, when: sky },
    { type: 'choice', key: 'facing', options: ['north', 'east', 'south', 'west'], when: sky },
    { type: 'switch', key: 'dark', when: sky },
    { type: 'button', key: 'night', when: sky },
    { type: 'switch', key: 'lines', overlay: true, when: sky },
    { type: 'switch', key: 'pointers', overlay: true, when: sky },
    { type: 'switch', key: 'trails', overlay: true, when: sky },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'walk') s.walk = p.walk;
    if (key === 'hours') {
      s.hours = p.hours;
      s.run = 0;
    }
    if (key === 'facing') s.tapped = '';
    return key !== 'view';
  },
  actions: {
    next(s, p, api) {
      const from = s.walk;
      api.set('walk', Math.round(nextFlag(p.walk) * 10) / 10);
      s.walk = from; // walk there instead of jumping
    },
    night: (s) => void (s.run = 12),
  },
  draw,
  handles(s, p, _api, t) {
    if (!sky(p)) return [];
    return tappable(s, p).map((q) => ({ id: q.id, x: q.x, y: q.y, r: 18, label: t('h.star', { n: fmt(altitude(starAt(q.id, s.hours)), 0) }), tap: () => void (s.tapped = q.id) }));
  },
  readouts(s, p, t) {
    if (sky(p)) return [{ label: t('r.pole'), value: altitude(starAt('polaris', s.hours)), unit: '°', digits: 0 }];
    if (p.scale) return [];
    return [{ label: t('r.years'), value: s.years, always: true }];
  },
  describe(s, p, t) {
    if (sky(p)) return `${t('say.sky', { time: clock(t, s.hours), dir: t(`c.facing.${p.facing}`) })} ${s.tapped ? t(`star.${s.tapped}`) : ''}`.trim();
    if (!p.scale) return t('say.book', { n: fmt(s.years, 0) });
    const i = FLAGS.findIndex((d) => Math.abs(d - s.walk) < 0.8);
    return t('say.walk', { n: fmt(s.walk, 0), what: s.walk < 0.8 ? t('sun') : i < 0 ? t('empty') : t(PLANETS[i].id) });
  },
  presets: {
    book: { play: true },
    true: { params: { scale: true, walk: 7.7 }, play: true },
    gap: { params: { scale: true, walk: 55 }, play: true },
    turning: { params: { view: 'sky', trails: true, hours: 11 }, setup: (s) => void (s.run = 9), play: true },
    rising: { params: { view: 'sky', facing: 'east', hours: 6 }, setup: (s) => void (s.run = 5), play: true },
    pole: { params: { view: 'sky', pointers: true, hours: 4 }, play: true },
    noon: { params: { view: 'sky', facing: 'east', hours: 18, dark: true }, play: true },
  },
  challenges: {
    'pole-star': (s, p) => sky(p) && p.pointers && s.tapped === 'polaris',
    'noon-stars': (s, p) => sky(p) && p.dark && s.run === 0 && Math.abs(s.hours - 18) <= 1,
    'far-planet': (s, p) => walk(p) && Math.abs(s.walk - FLAGS[7]) < 0.8,
  },
});
