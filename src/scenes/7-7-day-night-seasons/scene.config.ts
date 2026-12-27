import { calendar, eclipse, mod } from '../../engines/sky/astro';
import { clamp, deg, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { change, init, step, sunNow, type P, type S } from './model';
import { dateText, DAY_GLOBE, draw, H, moonSide, moonTop, pinAt, SIDE, timeText, TOPV } from './view';

const seasons = (p: P) => p.view === 'seasons';
const day = (p: P) => p.view === 'day';
const ecl = (p: P) => p.view === 'eclipse';

export default defineScene<P, S>({
  id: '7-7-day-night-seasons',
  height: H,
  dt: 1 / 60,
  views: ['seasons', 'day', 'eclipse'],
  defaults: { view: 'seasons', day: 4, tilt: 23.5, city: 'delhi', patch: true, speed: 2, look: 'side', angle: 60, lift: 3 } as P,
  controls: [
    { type: 'range', key: 'day', min: 1, max: 365, step: 1, when: seasons },
    { type: 'range', key: 'tilt', min: 0, max: 40, step: 0.5, unit: '°', when: seasons },
    { type: 'choice', key: 'city', options: ['delhi', 'chennai', 'sydney'], when: (p) => !ecl(p) },
    { type: 'button', key: 'year', when: seasons },
    { type: 'switch', key: 'patch', overlay: true, when: seasons },
    { type: 'range', key: 'speed', min: 0, max: 6, step: 0.5, when: day },
    { type: 'choice', key: 'look', options: ['side', 'top'], when: day },
    { type: 'range', key: 'angle', min: 0, max: 350, step: 10, unit: '°', when: ecl },
    { type: 'range', key: 'lift', min: -5, max: 5, step: 0.5, unit: '°', when: ecl },
  ],
  init,
  step,
  change,
  actions: { year: (s) => void (s.run = 365) },
  draw,
  handles(s, p, api, t) {
    if (ecl(p)) {
      const [x, y] = moonTop(p);
      const [sx, sy] = moonSide(p);
      return [
        { id: 'moon', x, y, r: 18, label: t('h.moon'), value: `${p.angle}°`, step: 11, drag: (px, py) => api.set('angle', mod(Math.round(deg(Math.atan2(TOPV.y - py, px - TOPV.x)) / 10) * 10, 360)) },
        { id: 'lift', x: sx, y: sy, r: 18, label: t('h.lift'), value: `${fmt(p.lift, 1)}°`, step: SIDE.k / 2, drag: (_x, py) => api.set('lift', clamp(Math.round(((SIDE.y - py) / SIDE.k) * 2) / 2, -5, 5)) },
      ];
    }
    if (!day(p)) return [];
    const [x, y, z] = pinAt(s, p);
    return [
      {
        id: 'pin',
        x,
        y,
        r: 18,
        label: t('h.pin'),
        value: timeText(t, s.hour),
        step: 10,
        drag(px, py) {
          s.held = true;
          if (p.look === 'top') s.hour = mod(12 + deg(Math.atan2(DAY_GLOBE.y - py, px - DAY_GLOBE.x)) / 15, 24);
          else s.hour = mod(s.hour + (clamp(px - x, -40, 40) * (z >= 0 ? 12 : -12)) / (2 * DAY_GLOBE.r), 24);
        },
        drop: () => void (s.held = false),
      },
    ];
  },
  readouts(s, p, t) {
    if (!seasons(p)) return [];
    const n = sunNow(s, p);
    return [
      { label: t('g.day'), value: n.hours, unit: t('h') },
      { label: t('r.alt'), value: n.alt, unit: '°', digits: 0 },
      { label: t('g.distance'), value: t('mkm', { d: fmt(n.distance, 1) }) },
    ];
  },
  describe(s, p, t) {
    if (ecl(p)) {
      const e = eclipse(p.angle, p.lift);
      return t('say.eclipse', { result: t(e.kind !== 'none' ? `e.${e.kind}` : Math.abs(e.dx) < 5 ? `e.${e.near ? 'solar' : 'lunar'}Miss` : 'e.notInLine') });
    }
    const n = sunNow(s, p);
    const city = t(`city.${p.city}`);
    if (day(p)) return t('say.day', { city, time: timeText(t, s.hour) });
    return t('say.season', { date: dateText(t, s.day), season: t(`season.${n.season}`, { city }), hours: fmt(n.hours, 1), alt: fmt(n.alt, 0), dist: fmt(n.distance, 0) });
  },
  presets: {
    january: { play: true },
    june: { params: { day: 172 }, play: true },
    sydney: { params: { city: 'sydney' }, play: true },
    'no-tilt': { params: { tilt: 0 }, setup: (s) => void (s.run = 365), play: true },
    spin: { params: { view: 'day', look: 'top' }, play: true },
    sunrise: { params: { view: 'day', speed: 1 }, setup: (s) => void (s.hour = 5.5), play: true },
    solar: { params: { view: 'eclipse', angle: 0, lift: 0 }, play: true },
    lunar: { params: { view: 'eclipse', angle: 180, lift: 0 }, play: true },
    miss: { params: { view: 'eclipse', angle: 0, lift: 3 }, play: true },
  },
  challenges: {
    'no-tilt': (s) => !!s.flat && s.flat[1] - s.flat[0] >= 150,
    'longest-day': (s, p) => seasons(p) && p.city === 'delhi' && p.tilt >= 10 && s.run === 0 && calendar(s.day).month === 5,
    'line-up': (_s, _p, mem) => !!mem.both,
  },
});
