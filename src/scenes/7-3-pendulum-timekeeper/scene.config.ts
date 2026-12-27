import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { init, periodOf, step, swings, tapWatch, type P, type S } from './model';
import { draw, fromRelease, H, PIVOT_B, pivotA, release, WATCH } from './view';

const one = (p: P) => p.view === 'one';
const race = (p: P) => p.view === 'race';
const BOBS = ['light', 'heavy'];
// The list of timings lives in `mem`; the state carries a way to read it for drawing.
type Run = S & { log: () => any[] };

export default defineScene<P, Run>({
  id: '7-3-pendulum-timekeeper',
  height: H,
  views: ['one', 'race'],
  defaults: { view: 'one', length: 60, bob: 'light', angle: 10, length2: 120, bob2: 'heavy', angle2: 10 } as P,
  controls: [
    { type: 'range', key: 'length', min: 20, max: 200, step: 1, unit: 'cm', always: true, when: one },
    { type: 'choice', key: 'bob', options: BOBS, when: one },
    { type: 'range', key: 'angle', min: 5, max: 20, step: 1, unit: '°', always: true, when: one },
    { type: 'range', key: 'length2', min: 20, max: 200, step: 1, unit: 'cm', always: true, when: race },
    { type: 'choice', key: 'bob2', options: BOBS, when: race },
    { type: 'range', key: 'angle2', min: 5, max: 20, step: 1, unit: '°', always: true, when: race },
    { type: 'button', key: 'release' },
  ],
  init: (p, mem) => ({ ...init(p), log: () => mem.log ?? [] }),
  step,
  // The bob can be swapped in mid-swing: nothing about the motion changes. A running timing starts again.
  change(s, _p, key) {
    if (key === 'bob') s.watch = { on: false, t: 0, from: 0, done: false };
    return key === 'bob' || key === 'bob2';
  },
  actions: { release: (s, p) => void Object.assign(s, init(p)) },
  draw: (g, s, p, v) => draw(g, s, p, v, s.log()),
  handles(s, p, api, t) {
    const hold = (id: string, px: number, L: 'length' | 'length2', a: 'angle' | 'angle2') => ({
      id,
      ...release(px, p[L], p[a]),
      label: t(`h.${id}`),
      value: `${p[L]} cm, ${p[a]}°`,
      drag: (x: number, y: number) => {
        const q = fromRelease(px, x, y);
        api.set(L, clamp(q.cm, 20, 200));
        api.set(a, clamp(q.deg, 5, 20));
      },
    });
    const a = hold('a', pivotA(p), 'length', 'angle');
    if (race(p)) return [a, hold('b', PIVOT_B, 'length2', 'angle2')];
    return [a, { id: 'watch', x: WATCH.x, y: WATCH.y, r: WATCH.r, label: t('h.watch'), value: `${fmt(s.watch.t, 1)} s`, tap: () => tapWatch(s) }];
  },
  readouts(s, p, t) {
    if (race(p)) {
      return [
        { label: t('r.periodA'), value: periodOf(p.length), unit: 's', digits: 2, color: C.blue },
        { label: t('r.periodB'), value: periodOf(p.length2), unit: 's', digits: 2, color: C.red },
      ];
    }
    return [{ label: t('r.period'), value: periodOf(p.length), unit: 's', digits: 2, color: C.blue }];
  },
  describe(s, p, t) {
    if (race(p)) return t('say.race', { la: p.length, ba: t(`c.bob.${p.bob}`), lb: p.length2, bb: t(`c.bob.${p.bob2}`), na: swings(s.a), nb: swings(s.b) });
    return t(s.watch.on ? 'say.timing' : s.watch.done ? 'say.done' : 'say.one', { cm: p.length, bob: t(`c.bob.${p.bob}`), deg: p.angle, n: swings(s.a), time: fmt(s.watch.t, 1) });
  },
  presets: {
    length: { params: { view: 'race', length: 50, length2: 200, bob2: 'light' }, play: true },
    bob: { params: { view: 'race', length: 120, length2: 120 }, setup: (s) => void (s.demo = true), play: true },
    angle: { params: { view: 'race', length: 120, length2: 120, bob2: 'light', angle: 5, angle2: 20 }, play: true },
    seconds: { params: { view: 'one', length: 99 }, setup: (s) => (tapWatch(s), void (s.demo = true)), play: true },
  },
  challenges: {
    'time-ten': (s, p) => one(p) && s.watch.done && p.length === 60,
    'in-step': (s, p) => race(p) && !s.demo && p.bob !== p.bob2 && Math.min(swings(s.a), swings(s.b)) >= 5 && Math.abs(s.a.phase - s.b.phase) < 0.05 * 2 * Math.PI,
    'two-seconds': (s, p) => one(p) && !s.demo && Math.abs(periodOf(p.length) - 2) <= 0.02 && swings(s.a) >= 3,
  },
});
