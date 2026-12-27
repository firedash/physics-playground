import { clamp, fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { init, light, mazes, solved, turns, type P, type S } from './model';
import { draw, GLASS, H, M } from './view';

const COUNT: Record<string, number> = { one: 1, two: 2, three: 3 };
const count = (p: P) => (p.view === 'me' ? 0 : p.view === 'scope' ? 2 : COUNT[p.level]);
const turn = (n: number) => ({ type: 'range' as const, key: `a${n}`, min: 0, max: 179, step: 1, unit: '°', always: true, when: (p: P) => count(p) >= n });

export default defineScene<P, S>({
  id: '7-6-mirror-maze',
  height: H,
  views: ['maze', 'me', 'scope'],
  defaults: { view: 'maze', level: 'one', a1: 0, a2: 0, a3: 0, dial: true, d: 2, hand: 'right', card: 'none' } as P,
  controls: [
    { type: 'choice', key: 'level', options: ['one', 'two', 'three'], when: (p) => p.view === 'maze' },
    turn(1),
    turn(2),
    turn(3),
    { type: 'range', key: 'd', min: 0.8, max: 3.2, step: 0.1, unit: 'm', when: (p) => p.view === 'me' },
    { type: 'choice', key: 'hand', options: ['none', 'left', 'right'], when: (p) => p.view === 'me' },
    { type: 'choice', key: 'card', options: ['none', 'word', 'flipped'], when: (p) => p.view === 'me' },
    { type: 'switch', key: 'dial', overlay: true },
  ],
  init,
  change(_s, p, key) {
    if (key !== 'view' && key !== 'level') return true;
    p.a1 = p.a2 = p.a3 = 0;
    return false;
  },
  draw,
  handles(s, p, api, t) {
    if (p.view === 'me') return [{ id: 'child', x: GLASS - p.d * M, y: 118, r: 24, label: t('child'), value: `${fmt(p.d, 1)} m`, step: M / 10, drag: (x) => api.set('d', clamp(Math.round(((GLASS - x) / M) * 10) / 10, 0.8, 3.2)) }];
    return s.mirrors.map((m, i) => ({
      id: `m${i + 1}`,
      x: m.x,
      y: m.y,
      r: 24,
      step: 5,
      label: t('h.mirror', { n: i + 1 }),
      value: `${turns(p)[i]}°`,
      drag: (x: number, y: number) => {
        m.x = clamp(Math.round(x / 5) * 5, 20, 340);
        m.y = clamp(Math.round(y / 5) * 5, 20, 275);
      },
      tap: () => api.set(`a${i + 1}` as keyof P & string, (Math.floor(turns(p)[i] / 15) * 15 + 15) % 180),
    }));
  },
  readouts(s, p, t) {
    if (p.view === 'me') return [{ label: t('r.child'), value: p.d, unit: 'm' }, { label: t('r.image'), value: p.d, unit: 'm' }];
    return [{ label: t('r.bounces'), value: light(s, p).bounces, digits: 0, always: true }];
  },
  describe(s, p, t) {
    if (p.view === 'me') return t('say.me', { d: fmt(p.d, 1), card: p.card === 'none' ? '' : t(p.card === 'word' ? 'say.reversed' : 'say.reads') });
    const ok = solved(s, p);
    if (p.view === 'scope') return t(ok ? 'scope.hit' : 'scope.miss');
    const l = light(s, p);
    return t(ok ? 'say.hit' : 'say.miss', { n: l.bounces });
  },
  presets: {
    bounce: { params: { a1: 50 }, setup: (s) => void Object.assign(s.mirrors[0], { x: 150, y: 225 }), play: true },
    image: { params: { view: 'me' }, play: true },
    close: { params: { view: 'me', d: 1 }, play: true },
    word: { params: { view: 'me', card: 'word', hand: 'none' }, play: true },
    scope: { params: { view: 'scope', a1: 45 }, setup: (s) => void Object.assign(s.mirrors[0], { x: 110, y: 62 }), play: true },
  },
  challenges: {
    mazes: (s, p) => mazes(s, p),
    three: (_s, p) => p.view === 'me' && Math.abs(p.d - 1.5) < 0.01,
    scope: (s, p) => p.view === 'scope' && solved(s, p),
  },
});
