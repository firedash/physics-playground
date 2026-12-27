import { clamp, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { check, COLD, countRead, CUPS, DEEP, dipped, disagree, fahrenheit, feels, inBowl, init, kelvin, letGo, LIFT, moveHand, settled, step, WARM, type P, type S } from './model';
import { BULB, CUP_X, draw, H } from './view';

const is = (view: string) => (p: P) => p.view === view;

export default defineScene<P, S>({
  id: '6-5-thermometer-lab',
  height: H,
  views: ['hands', 'read', 'scales'],
  defaults: { view: 'hands', mid: 25, thermo: false, cup: 'a', guess: 50, temp: 25, scale: 'celsius' } as P,
  controls: [
    { type: 'range', key: 'mid', min: 15, max: 35, step: 1, unit: '°C', when: is('hands') },
    { type: 'switch', key: 'thermo', when: is('hands') },
    { type: 'button', key: 'dry', when: is('hands') },
    { type: 'choice', key: 'cup', options: CUPS, when: is('read') },
    { type: 'range', key: 'guess', min: 0, max: 100, step: 0.5, unit: '°C', always: true, when: is('read') },
    { type: 'button', key: 'check', when: is('read') },
    { type: 'range', key: 'temp', min: -10, max: 110, step: 1, unit: '°C', always: true, when: is('scales') },
    { type: 'choice', key: 'scale', options: ['celsius', 'fahrenheit', 'kelvin'], when: is('scales') },
  ],
  init,
  step,
  change(s, _p, key) {
    if (key === 'cup') s.lift = LIFT; // the thermometer has to come out to go into the next cup
    if (key === 'cup' || key === 'guess') s.verdict = '';
    return key !== 'view';
  },
  actions: {
    dry: (s, p) => void (s.hands = init(p).hands),
    check,
  },
  draw,
  handles(s, p, api, t) {
    if (p.view === 'hands') {
      return (['left', 'right'] as const).map((side) => {
        const h = s.hands[side];
        return { id: side, x: h.x, y: h.y - 2, r: 24, step: 59, bare: true, label: t(`h.${side}`), value: t(`w.${feels(h, p)}`), drag: (x: number, y: number) => moveHand(h, x, y + 2), drop: () => letGo(h, side) };
      });
    }
    if (p.view !== 'read') return [];
    return [
      { id: 'thermometer', x: 84, y: BULB - s.lift - 70, r: 26, step: 62, label: t('h.thermo'), value: t(dipped(s) ? 'in' : 'out'), drag: (_x: number, y: number) => void (s.lift = clamp(BULB - 70 - y, 0, LIFT)), tap: () => void (s.lift = dipped(s) ? LIFT : 0) },
      ...CUPS.map((c, i) => ({ id: `cup-${c}`, x: CUP_X(i), y: 247, r: 17, bare: true, label: t('h.cup', { c: c.toUpperCase() }), tap: () => api.set('cup', c) })),
    ];
  },
  formulas: (_s, p) => (p.view === 'scales' ? [`°F = 1.8 × ${p.temp} + 32 = ${fmt(fahrenheit(p.temp), 1)}`, `K = ${p.temp} + 273.15 = ${fmt(kelvin(p.temp), 2)}`] : []),
  describe(s, p, t) {
    if (p.view === 'scales') return t('say.scales', { c: fmt(p.temp, 0), f: fmt(fahrenheit(p.temp), 1), k: fmt(kelvin(p.temp), 2) });
    if (p.view === 'read') return t(!dipped(s) ? 'say.out' : settled(s, p) ? 'say.steady' : 'say.moving', { cup: p.cup.toUpperCase(), n: fmt(s.shows, 0), k: countRead(s) });
    const where = (side: 'left' | 'right') => t(inBowl(s.hands[side]) < 0 ? 'say.hand-air' : 'say.hand', { hand: t(side), bowl: t(`bowl.${Math.max(0, inBowl(s.hands[side]))}`), w: t(`w.${feels(s.hands[side], p)}`) });
    return `${where('left')} ${where('right')}`;
  },
  presets: {
    soak: {
      setup(s) {
        Object.assign(s.hands.left, { x: 43, y: DEEP });
        Object.assign(s.hands.right, { x: 317, y: DEEP });
      },
      run: 12,
    },
    same: {
      params: { thermo: true },
      setup(s) {
        Object.assign(s.hands.left, { x: 161, y: DEEP, used: COLD });
        Object.assign(s.hands.right, { x: 199, y: DEEP, used: WARM });
      },
      run: 0.2,
    },
    dipped: { params: { view: 'read' }, setup: (s) => void (s.lift = 0), run: 12 },
    lifted: { params: { view: 'read' }, setup: (s) => void (s.shows = 63), run: 3 },
    fever: { params: { view: 'scales', temp: 37, scale: 'celsius' }, run: 2 },
    kelvin: { params: { view: 'scales', temp: 0, scale: 'kelvin' }, run: 2 },
  },
  challenges: {
    disagree: (s, p) => p.view === 'hands' && disagree(s, p),
    five: (s, p) => p.view === 'read' && countRead(s) === 5,
    body: (s, p) => p.view === 'scales' && p.scale === 'fahrenheit' && Math.abs(s.column - 37) < 0.1,
  },
});
