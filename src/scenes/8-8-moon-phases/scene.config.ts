import { litFraction, LUNAR_YEAR, moonRise, moonSet, paksha, phaseName, SYNODIC, mod } from '../../engines/sky/astro';
import { clamp, deg, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { festivalDays, HOURS, init, step, terrace, type P, type S } from './model';
import { clock, dayX, draw, EARTH, H, MARK_Y, moonAt, PER_DAY, xDay } from './view';

const moon = (p: P) => p.view === 'moon';
const calendar = (p: P) => p.view === 'calendar';

export default defineScene<P, S>({
  id: '8-8-moon-phases',
  height: H,
  dt: 1 / 60,
  views: ['moon', 'calendar'],
  defaults: { view: 'moon', day: 4, time: 'evening', shadow: false, festival: 'eid', years: 2, mark: 180 } as P,
  controls: [
    { type: 'range', key: 'day', min: 0, max: 29.5, step: 0.5, always: true, when: moon },
    { type: 'choice', key: 'time', options: ['evening', 'midnight', 'dawn'], when: moon },
    { type: 'button', key: 'month', when: moon },
    { type: 'switch', key: 'shadow', overlay: true, when: moon },
    { type: 'range', key: 'years', min: 0, max: 5, step: 1, always: true, when: calendar },
    { type: 'choice', key: 'festival', options: ['eid', 'diwali'], when: calendar },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'day') {
      s.day = p.day;
      s.run = 0;
    }
    return key !== 'view';
  },
  actions: {
    month: (s) => void (s.run = SYNODIC),
  },
  draw,
  handles(s, p, api, t) {
    if (p.view === 'calendar') {
      return [{ id: 'mark', x: dayX(p.mark), y: MARK_Y, label: t('h.mark'), value: t('markDay', { n: p.mark }), step: PER_DAY, bare: true, drag: (x) => api.set('mark', clamp(Math.round(xDay(x)), 0, 365)) }];
    }
    const E = terrace(s, p).elong;
    const [x, y] = moonAt(E);
    return [
      {
        id: 'moon',
        x,
        y,
        r: 20,
        label: t('h.moon'),
        value: t(`ph.${phaseName(E)}`),
        step: 9,
        drag(px, py) {
          const a = mod(deg(Math.atan2(EARTH.y - py, px - EARTH.x)), 360);
          api.set('day', Math.min(29.5, Math.round((a / 360) * SYNODIC * 2) / 2));
        },
      },
    ];
  },
  readouts(s, p, t) {
    if (p.view === 'calendar') return [{ label: t('r.lunar'), value: fmt(LUNAR_YEAR, 1), unit: t('days') }, { label: t('r.month'), value: fmt(SYNODIC, 2), unit: t('days') }];
    const E = terrace(s, p).elong;
    return [
      { label: t('r.lit'), value: litFraction(E) * 100, unit: '%', digits: 0 },
      { label: t('r.rise'), value: clock(t, moonRise(E)) },
      { label: t('r.set'), value: clock(t, moonSet(E)) },
    ];
  },
  describe(s, p, t) {
    if (p.view === 'calendar') {
      const rows = festivalDays(p.festival, p.years);
      return t('say.calendar', { mark: p.mark, name: t(`c.festival.${p.festival}`), years: p.years, shift: fmt(Math.abs(rows[rows.length - 1].day - rows[0].day), 0) });
    }
    const m = terrace(s, p);
    const ph = phaseName(m.elong);
    const name = ph === 'new' || ph === 'full' ? t(`ph.${ph}`) : `${t(`ph.${ph}`)}, ${t(`pk.${paksha(m.elong)}`)}`;
    const time = clock(t, HOURS[p.time]);
    return t(m.up ? 'say.up' : 'say.down', { day: fmt(s.day, 1), name, time, side: t(m.az < 150 ? 'dir.E' : m.az > 210 ? 'dir.W' : 'dir.S') });
  },
  presets: {
    crescent: { play: true },
    'half-moon': { params: { day: 7.5 }, play: true },
    full: { params: { day: 15 }, play: true },
    dark: { params: { day: 0 }, play: true },
    'shadow-away': { params: { day: 4, shadow: true }, play: true },
    'dawn-crescent': { params: { day: 26, time: 'dawn' }, play: true },
    month: { setup: (s) => void (s.run = SYNODIC), play: true },
    calendar: { params: { view: 'calendar', years: 5 }, play: true },
    'extra-month': { params: { view: 'calendar', years: 5, festival: 'diwali' }, play: true },
  },
  challenges: {
    'half-evening': (s, p) => p.view === 'moon' && p.time === 'evening' && s.run === 0 && phaseName(terrace(s, p).elong) === 'firstHalf',
    'after-purnima': (s, p) => p.view === 'moon' && s.run === 0 && phaseName(terrace(s, p).elong) === 'full',
    'short-year': (_s, p) => p.view === 'calendar' && Math.abs(p.mark - LUNAR_YEAR) <= 1.5,
  },
});
