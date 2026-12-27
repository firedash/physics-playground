import { clamp, deg, fmt } from '../../kit/format';
import { defineScene, type Handle } from '../../kit/types';
import { settledAt } from '../../engines/fields/field';
import { BOWL, guessedRight, init, MAG, nearest, NORTH, point, step, type P, type S } from './model';
import { draw, H, rim, wall } from './view';

const inBowl = (p: P) => p.view === 'bowl';
const POINTS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

export default defineScene<P, S>({
  id: '6-2-find-north',
  height: H,
  views: ['bowl', 'boat'],
  dt: 1 / 120,
  defaults: { view: 'bowl', magnet: false, rudder: 'straight', fog: true } as P,
  controls: [
    { type: 'button', key: 'quarter', when: inBowl },
    { type: 'switch', key: 'magnet', when: inBowl },
    { type: 'button', key: 'flip', when: (p) => inBowl(p) && p.magnet },
    { type: 'choice', key: 'rudder', options: ['left', 'straight', 'right'], when: (p) => !inBowl(p) },
    { type: 'switch', key: 'fog', overlay: true, when: (p) => !inBowl(p) },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'fog' && !p.fog) s.peeked = true;
    return key !== 'view';
  },
  actions: {
    quarter: (s) => void (s.tableTo += Math.PI / 2),
    flip: (s) => void (s.mag.north = -s.mag.north as 1 | -1),
  },
  draw,
  handles(s, p, _api, t): Handle[] {
    if (!inBowl(p)) return [];
    const q = rim(s);
    return [
      {
        id: 'table', x: q.x, y: q.y, r: 20, step: 14, label: t('h.table'),
        drag(x, y) {
          const now = Math.atan2(y - BOWL.y, x - BOWL.x) - 0.62;
          s.tableTo = s.table + Math.atan2(Math.sin(now - s.table), Math.cos(now - s.table));
        },
      },
      ...(p.magnet ? [] : POINTS.filter((_, i) => i % 2 === 0).map((k, i) => ({
        id: `guess-${k}`, x: wall(i).x, y: wall(i).y, r: 20, label: t('h.guess', { dir: t(`say.${k}`) }),
        tap: () => void Object.assign(s, { guess: i, turned: 0, still: 0 }),
      }))),
      ...(p.magnet ? [{
        id: 'magnet', x: s.mag.x, y: s.mag.y, r: 26, step: 10, label: t('h.magnet'),
        drag(x: number, y: number) {
          // The magnet stays outside the bowl.
          const dx = clamp(x, 44, 316) - BOWL.x;
          const dy = clamp(y, 16, 288) - BOWL.y;
          const need = BOWL.r + 12;
          const gap = Math.hypot(Math.max(0, Math.abs(dx) - MAG.len / 2), Math.max(0, Math.abs(dy) - MAG.w / 2));
          if (gap < need) {
            const side = Math.abs(dx) * 0.7 > Math.abs(dy);
            if (side) Object.assign(s.mag, { x: BOWL.x + Math.sign(dx) * 136, y: BOWL.y + clamp(dy, -110, 110) });
            else Object.assign(s.mag, { x: BOWL.x + dx, y: BOWL.y + (dy < 0 ? -1 : 1) * (need + MAG.w / 2) });
          } else Object.assign(s.mag, { x: BOWL.x + dx, y: BOWL.y + dy });
        },
      }] : []),
    ];
  },
  readouts(s, p, t) {
    if (inBowl(p)) return [{ label: t('r.table'), value: Math.round(deg(s.table)), unit: '°', digits: 0 }];
    return [{ label: t('r.ahead'), value: t(`say.${POINTS[point(s.boat.h)]}`) }];
  },
  describe(s, p, t) {
    if (!inBowl(p)) return t(s.arrived ? 'say.arrived' : 'say.sailing', { dir: t(`say.${POINTS[point(s.boat.h)]}`) });
    if (p.magnet) {
      const n = nearest(s);
      return t(n.needle === n.magnet ? 'say.push' : 'say.pull', { a: n.magnet > 0 ? 'N' : 'S', b: n.needle > 0 ? 'N' : 'S' });
    }
    return t(settledAt(s.needle, NORTH) ? 'say.settled' : 'say.swinging', { dir: t(`say.${POINTS[point(s.needle.a + Math.PI / 2)]}`), turn: fmt(deg(s.table), 0) });
  },
  presets: {
    rest: { run: 6 },
    turned: { setup: (s) => void Object.assign(s, { needle: { a: NORTH, w: 0 }, tableTo: Math.PI / 2 }), run: 6 },
    like: { params: { magnet: true }, setup: (s) => void Object.assign(s, { needle: { a: NORTH, w: 0 }, mag: { x: 226, y: 58, north: -1 } }), run: 0.35 },
    unlike: { params: { magnet: true }, setup: (s) => void Object.assign(s, { needle: { a: NORTH, w: 0 }, mag: { x: 314, y: 122, north: 1 } }), run: 6 },
    boat: { params: { view: 'boat', rudder: 'left' }, run: 4.4 },
  },
  challenges: {
    'quarter-turn': guessedRight,
    'to-the-island': (s, p) => p.view === 'boat' && s.arrived && !s.peeked,
  },
});
