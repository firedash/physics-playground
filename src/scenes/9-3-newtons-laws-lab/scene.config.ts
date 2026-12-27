import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene } from '../../kit/types';
import { G, init, momentum, step, type P, type S } from './model';
import { draw, GUESS_Y, guessOf, guessX, H, START, STICKY_Y } from './view';

const puck = (p: P) => p.view === 'first' && p.demo === 'puck';
const bus = (p: P) => p.view === 'first' && p.demo === 'bus';
const second = (p: P) => p.view === 'second';
const third = (p: P) => p.view === 'third';
const crash = (p: P) => p.view === 'momentum';
const near = (a: number, b: number) => Math.abs(a - b) <= 0.1 + 1e-9;

/** Put everything back to the start, then let it go with the guesses as they stand. */
const launch = (s: S, p: P, mem: Record<string, any>) => Object.assign(s, init(p, mem), { go: true, guess: { a: p.ga, b: p.gb, v: p.gv } });

export default defineScene<P, S>({
  id: '9-3-newtons-laws-lab',
  height: H,
  views: ['first', 'second', 'third', 'momentum'],
  defaults: {
    view: 'first', demo: 'puck', u: 6, mu: 0.2, bu: 10, F: 4, m: 4, ma: 60, mb: 60, push: 120, ga: 0.5, gb: 0.5, gv: 0, m1: 2, u1: 3, m2: 1, u2: 0, kind: 'bouncy',
  } as P,
  controls: [
    { type: 'choice', key: 'demo', options: ['puck', 'bus'], when: (p) => p.view === 'first' },
    { type: 'range', key: 'mu', min: 0, max: 0.3, step: 0.01, when: puck },
    { type: 'range', key: 'u', min: 2, max: 10, step: 0.5, unit: 'm/s', when: puck },
    { type: 'range', key: 'bu', min: 4, max: 12, step: 1, unit: 'm/s', when: bus },
    { type: 'button', key: 'brake', when: bus },
    { type: 'button', key: 'speedup', when: bus },
    { type: 'range', key: 'F', min: 0, max: 10, step: 0.5, unit: 'N', when: second },
    { type: 'range', key: 'm', min: 1, max: 10, step: 1, unit: 'kg', when: second },
    { type: 'button', key: 'again', when: (p) => puck(p) || second(p) },
    { type: 'range', key: 'ma', min: 40, max: 90, step: 5, unit: 'kg', when: third },
    { type: 'range', key: 'mb', min: 40, max: 90, step: 5, unit: 'kg', when: third },
    { type: 'range', key: 'push', min: 60, max: 160, step: 10, unit: 'N', when: third },
    { type: 'button', key: 'off', when: third },
    { type: 'choice', key: 'kind', options: ['bouncy', 'sticky'], when: crash },
    { type: 'range', key: 'm1', min: 1, max: 4, step: 1, unit: 'kg', when: crash },
    { type: 'range', key: 'u1', min: 1, max: 5, step: 0.5, unit: 'm/s', when: crash },
    { type: 'range', key: 'm2', min: 1, max: 4, step: 1, unit: 'kg', when: crash },
    { type: 'range', key: 'u2', min: -5, max: 2, step: 0.5, unit: 'm/s', when: crash },
    { type: 'button', key: 'crash', when: crash },
  ],
  init,
  step,
  change(s, p, key) {
    // Friction and the pulling force can change while things move.
    if (key === 'mu' ? s.car.v === 0 : key === 'F' ? s.over || s.n === 0 : true) return false;
    s.pure = false;
    return p.view === 'first' || p.view === 'second';
  },
  actions: {
    again: (s, p, api) => void Object.assign(s, init(p, api.mem)),
    brake: (s) => void (s.mode = s.car.v > 0 ? 'brake' : s.mode),
    speedup: (s, p) => void (s.mode = s.car.v < p.bu ? 'go' : s.mode),
    off: (s, p, api) => void launch(s, p, api.mem),
    crash: (s, p, api) => void launch(s, p, api.mem),
  },
  draw,
  handles(s, p, api, t) {
    if (!third(p) && !crash(p)) return [];
    const mark = (key: 'ga' | 'gb' | 'gv', at: (v: number) => number, of: (x: number) => number, y: number, lo: number, hi: number, px: number) => ({
      id: key,
      x: at(p[key]),
      y,
      label: t(`h.${key}`),
      value: `${fmt(p[key], 2)} m/s`,
      bare: true,
      r: 18,
      step: px,
      drag: (x: number) => api.set(key, clamp(Math.round(of(x) * 20) / 20, lo, hi)),
    });
    const out = third(p)
      ? [mark('ga', guessX.a, guessOf.a, GUESS_Y, 0, 2, 3.61), mark('gb', guessX.b, guessOf.b, GUESS_Y, 0, 2, 3.61)]
      : p.kind === 'sticky'
        ? [mark('gv', guessX.v, guessOf.v, STICKY_Y, -5, 5, 3.21)]
        : [];
    const start = { id: 'start', ...START, r: 24, label: t(third(p) ? 'c.off' : 'c.crash'), tap: () => void launch(s, p, api.mem) };
    return s.go ? out : [...out, start];
  },
  readouts(s, p, t) {
    if (third(p)) return [];
    if (crash(p)) {
      const q = momentum(s, p);
      return [{ label: t('r.total'), value: q.a + q.b, unit: 'kg m/s', digits: 1 }];
    }
    const v = { label: t(bus(p) ? 'bus.v' : 'arrow.v'), value: s.car.v, unit: 'm/s', color: bus(p) ? C.red : C.velocity };
    if (bus(p)) return [v, { label: t('r.ball'), value: s.ball.v, unit: 'm/s', color: C.velocity }];
    return [v, { label: t('r.time'), value: s.t, unit: 's' }];
  },
  formulas(s, p) {
    if (puck(p)) return p.mu === 0 ? ['a = 0'] : [`a = −μg = −${fmt(p.mu, 2)} × ${G} = ${fmt(-p.mu * G, 2)} m/s²`];
    if (second(p)) return [`a = F ÷ m = ${fmt(p.F, 1)} ÷ ${p.m} = ${fmt(p.F / p.m, 2)} m/s²`];
    if (third(p)) return ['F_{on A} = −F_{on B}', 'v = Ft ÷ m,  t = 0.5 s'];
    if (crash(p)) {
      const b = `m_1u_1 + m_2u_2 = ${p.m1} × ${fmt(p.u1, 1)} + ${p.m2} × ${p.u2 < 0 ? `(${fmt(p.u2, 1)})` : fmt(p.u2, 1)} = ${fmt(p.m1 * p.u1 + p.m2 * p.u2, 1)} kg m/s`;
      return s.hit ? [b, `m_1v_1 + m_2v_2 = ${p.m1} × ${fmt(s.a.v, 2)} + ${p.m2} × ${s.b.v < 0 ? `(${fmt(s.b.v, 2)})` : fmt(s.b.v, 2)} = ${fmt(momentum(s, p).a + momentum(s, p).b, 1)} kg m/s`] : [b];
    }
    return [];
  },
  describe(s, p, t) {
    const v = fmt(s.car.v, 1);
    if (puck(p)) return t(s.car.v === 0 ? 'say.stopped' : p.mu > 0 ? 'say.rub' : 'say.free', { v, d: fmt(s.car.x, 1) });
    if (bus(p)) return t(`say.${s.mode}`, { v, b: fmt(s.ball.v, 1) });
    if (second(p)) return t('say.cart', { F: fmt(p.F, 1), m: p.m, a: fmt(p.F / p.m, 2), v, t: fmt(s.t, 1) });
    if (third(p)) return t(s.go ? 'say.apart' : 'say.ready', { F: p.push, ma: p.ma, mb: p.mb, va: fmt(Math.abs(s.a.v), 2), vb: fmt(s.b.v, 2) });
    const q = momentum(s, p);
    return t(s.hit ? 'say.after' : 'say.before', { v1: fmt(s.a.v, 1), v2: fmt(s.b.v, 1), p: fmt(q.a + q.b, 1) });
  },
  presets: {
    rough: { params: { mu: 0.25 }, until: (s) => s.car.v === 0 },
    smooth: { params: { mu: 0 }, play: true },
    brake: { params: { demo: 'bus' }, run: 0.6, setup: (s) => void (s.mode = 'brake') },
    pull: { params: { view: 'second', F: 6, m: 3 }, run: 3 },
    'let-go': {
      params: { view: 'second', F: 4, m: 2 },
      setup: (s, p) => {
        for (let i = 0; i < 720; i++) step(s, p, 1 / 240, {});
        p.F = 0;
      },
      run: 2.5,
    },
    pair: { params: { view: 'third', ma: 40, mb: 80 }, setup: (s) => void (s.go = true), run: 0.25 },
    glide: { params: { view: 'third', ma: 40, mb: 80 }, setup: (s) => void (s.go = true), run: 1.6 },
    stick: { params: { view: 'momentum', kind: 'sticky' }, setup: (s) => void (s.go = true), until: (s) => s.hit && s.t > s.hitAt + 0.5 },
  },
  challenges: {
    'never-stops': (s, p) => puck(p) && s.pure && p.u === 10 && p.mu === 0 && s.car.x >= 40,
    'six-in-three': (s, p) => second(p) && s.pure && p.m === 2 && s.log.some((q) => Math.abs(q[0] - 3) < 0.03 && Math.abs(q[1] - 6) <= 0.1),
    'two-skaters': (s, p) =>
      third(p) && s.go && s.t > 0.55 && Math.min(p.ma, p.mb) === 40 && Math.max(p.ma, p.mb) === 60 && near(s.guess.a, -s.a.v) && near(s.guess.b, s.b.v),
    'sticky-guess': (s, p) => crash(p) && p.kind === 'sticky' && s.hit && Math.abs(s.a.v) > 0.3 && near(s.guess.v, s.a.v),
  },
});
