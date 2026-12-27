import { EARTH_R, gAt } from '../../engines/sky/gravity';
import { clamp, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { airOn, force, g, init, step, THINGS, type P, type Point, type S } from './model';
import { draw, H, PULL, shotText } from './view';

const drop = (p: P) => p.view === 'drop';
const cannon = (p: P) => p.view === 'cannon';
const pull = (p: P) => p.view === 'pull';
// Earlier shots stay on show, as in Newton's drawing. They live in `mem`; this points at it for drawing.
const shotsOf = new WeakMap<S, () => { v: number; path: Point[] }[]>();
const track = (s: S, mem: Record<string, any>) => {
  shotsOf.set(s, () => mem.shots ?? []);
  return s;
};

export default defineScene<P, S>({
  id: '9-4-falling-and-orbits',
  height: H,
  views: ['drop', 'cannon', 'pull'],
  defaults: { view: 'drop', pair: 'stones', place: 'earth', air: true, height: 10, arrows: true, v: 5, m1: 2000, m2: 2000, r: 3 } as P,
  controls: [
    { type: 'choice', key: 'pair', options: ['stones', 'coin'], when: drop },
    { type: 'choice', key: 'place', options: ['earth', 'moon'], when: drop },
    { type: 'switch', key: 'air', when: (p) => drop(p) && p.place === 'earth' },
    { type: 'range', key: 'height', min: 5, max: 40, step: 1, unit: 'm', when: drop },
    { type: 'button', key: 'again', when: drop },
    { type: 'range', key: 'v', min: 1, max: 12, step: 0.1, unit: 'km/s', always: true, when: cannon },
    { type: 'button', key: 'fire', when: cannon },
    { type: 'range', key: 'm1', min: 1000, max: 3000, step: 500, unit: 'kg', when: pull },
    { type: 'range', key: 'm2', min: 1000, max: 3000, step: 500, unit: 'kg', when: pull },
    { type: 'range', key: 'r', min: 2, max: 6, step: 0.5, unit: 'm', always: true, when: pull },
    { type: 'button', key: 'mark', still: true, when: pull },
    { type: 'switch', key: 'arrows', overlay: true, when: (p) => !pull(p) },
  ],
  init: (p, mem) => track(init(p), mem),
  step,
  change(s, p, key) {
    // New masses, new curve: start the comparison again from here.
    if (key === 'm1' || key === 'm2') s.ref = { r: p.r, m1: p.m1, m2: p.m2 };
    return key === 'arrows' || key === 'm1' || key === 'm2' || key === 'r';
  },
  actions: {
    again: (s, p) => void Object.assign(s, init(p)),
    fire: (s, p) => void Object.assign(s, init(p)),
    mark: (s, p) => void (s.ref = { r: p.r, m1: p.m1, m2: p.m2 }),
  },
  draw: (pen, s, p, v) => draw(pen, s, p, v, shotsOf.get(s)?.() ?? []),
  handles(_s, p, api, t) {
    if (!pull(p)) return [];
    return [{ id: 'ball', x: PULL.x + p.r * PULL.k, y: PULL.y, r: 24, label: t('h.ball'), value: `${fmt(p.r, 1)} m`, step: PULL.k / 2, drag: (x) => api.set('r', clamp(Math.round(((x - PULL.x) / PULL.k) * 2) / 2, 2, 6)) }];
  },
  readouts(s, p, t) {
    if (drop(p)) return [{ label: t('r.g'), value: g(p), unit: 'm/s²', digits: 1 }, { label: t('r.t'), value: s.t, unit: 's', digits: 2 }];
    if (cannon(p)) {
      const r = Math.hypot(s.ball.x, s.ball.y);
      return [
        { label: t('r.speed'), value: Math.hypot(s.ball.vx, s.ball.vy), unit: 'km/s', digits: 2 },
        { label: t('r.high'), value: Math.max(0, r - EARTH_R), unit: 'km', digits: 0 },
        { label: t('r.here'), value: gAt(r), unit: 'm/s²', digits: 2 },
      ];
    }
    return [];
  },
  formulas(s, p) {
    if (drop(p)) return airOn(p) ? [] : [`t = √(2h/g) = √(2 × ${p.height} / ${fmt(g(p), p.place === 'moon' ? 2 : 1)}) = ${fmt(Math.sqrt((2 * p.height) / g(p)), 2)} s`];
    if (pull(p)) return ['F = G m_1 m_2 / r²', `F = 6.67 × 10⁻¹¹ × ${p.m1} × ${p.m2} / ${fmt(p.r, 1)}² N = ${fmt(force(p), 1)} μN`];
    return ['g = GM / r²', `g = ${fmt(gAt(Math.hypot(s.ball.x, s.ball.y)), 2)} m/s²`];
  },
  describe(s, p, t) {
    if (drop(p)) {
      const [a, b] = THINGS[p.pair];
      return t('say.drop', { a: t(a.id), b: t(b.id), ha: fmt(s.a.y, 1), hb: fmt(s.b.y, 1), air: t(airOn(p) ? 'withAir' : 'noAir') });
    }
    if (cannon(p)) return t('say.cannon', { v: fmt(p.v, 1), state: shotText(t, s, p), h: fmt(Math.max(0, Math.hypot(s.ball.x, s.ball.y) - EARTH_R), 0) });
    return t('say.pull', { r: fmt(p.r, 1), F: fmt(force(p), 1) });
  },
  presets: {
    stones: { until: (s) => s.b.landed !== null, play: true },
    feather: { params: { pair: 'coin' }, until: (s) => s.a.landed !== null, play: true },
    'no-air': { params: { pair: 'coin', air: false }, play: true },
    moon: { params: { pair: 'coin', place: 'moon' }, play: true },
    short: { params: { view: 'cannon', v: 6 }, play: true },
    orbit: { params: { view: 'cannon', v: 7.9 }, play: true },
    pull: { params: { view: 'pull', r: 3 }, play: true },
    far: { params: { view: 'pull', r: 6 }, setup: (s) => void (s.ref.r = 3), play: true },
  },
  challenges: {
    together: (s, p) => drop(p) && p.pair === 'coin' && s.a.landed !== null && s.b.landed !== null && Math.abs(s.a.landed - s.b.landed) < 0.03,
    orbit: (s, p) => cannon(p) && s.state === 'round' && p.v < 7.95,
    quarter: (s, p) => pull(p) && p.r === 2 * s.ref.r && p.m1 === s.ref.m1 && p.m2 === s.ref.m2,
  },
});
