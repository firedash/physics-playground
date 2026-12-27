import { clamp } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { cardAt, CARDS, drop, init, moving, ON_BUS, place, placed, sorted, step, type Id, type P, type S } from './model';
import { draw, H } from './view';

const street = (p: P) => p.view === 'street';
const THINGS: Id[] = ['fan', 'swing', 'mango', 'tree', 'watcher', 'wheel', 'passenger', 'driver', 'bag', 'bus'];
const traced = (s: S) => Object.keys(s.traces) as Id[];

export default defineScene<P, S>({
  id: '6-4-who-is-moving',
  height: H,
  views: ['street', 'sort'],
  defaults: { view: 'street', camera: 'road', speed: 3 } as P,
  controls: [
    { type: 'choice', key: 'camera', options: ['road', 'bus'], when: street },
    { type: 'range', key: 'speed', min: 0, max: 8, step: 0.5, unit: 'm/s', when: street },
    { type: 'button', key: 'wipe', still: true, when: street },
    { type: 'button', key: 'back', still: true, when: (p) => p.view === 'sort' },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'view') return false;
    s.demo = false;
    // A path belongs to one observer: start it afresh when the observer changes.
    if (key === 'camera') for (const id of traced(s)) s.traces[id] = [place(s, p, id)];
    return true;
  },
  actions: {
    wipe: (s) => void (s.traces = {}),
    back: (s) => void (s.cards = init().cards),
  },
  draw,
  handles(s, p, _api, t) {
    if (!street(p)) {
      return CARDS.map((q, i) => {
        const [x, y] = cardAt(s, i);
        const c = s.cards[i];
        return {
          id: `card-${q.id}`, x, y, r: c.bin ? 23 : 30, bare: true, step: 120, label: t(`card.${q.id}`), value: c.bin ? t(`bin.${c.bin}`) : t('unsorted'),
          drag: (nx: number, ny: number) => Object.assign(c, { held: true, x: clamp(nx, 30, 330), y: clamp(ny, 30, H - 30) }),
          drop: () => drop(s, i),
        };
      });
    }
    return THINGS.filter((id) => {
      const [x] = place(s, p, id);
      return x > 0 && x < 360;
    }).map((id) => {
      const [x, y] = place(s, p, id);
      return {
        id, x, y, r: 16, label: t(`thing.${id}`), value: s.traces[id] ? t(moving(s, p, id) ? 'tag.moving' : 'tag.rest') : undefined,
        tap: () => {
          s.demo = false;
          if (s.traces[id]) delete s.traces[id];
          else s.traces[id] = [[x, y]];
        },
      };
    });
  },
  describe(s, p, t) {
    if (!street(p)) return t('say.sort', { n: placed(s), k: sorted(s) });
    const list = traced(s);
    const who = t(p.camera === 'bus' ? 'cam.bus' : 'cam.road');
    if (!list.length) return `${who}. ${t(p.speed > 0 ? 'say.goes' : 'say.stands')}`;
    return `${who}. ${list.map((id) => `${t(`thing.${id}`)}: ${t(moving(s, p, id) ? 'tag.moving' : 'tag.rest')}`).join('. ')}.`;
  },
  presets: {
    roadside: { setup: (s) => void (s.traces = { tree: [], passenger: [] }), run: 2, play: true },
    'bus-seat': { params: { camera: 'bus' }, setup: (s) => void Object.assign(s, { demo: true, traces: { tree: [], passenger: [] } }), run: 2, play: true },
    paths: { params: { speed: 0 }, setup: (s) => void (s.traces = { mango: [], wheel: [], swing: [], fan: [] }), run: 5.5, play: true },
  },
  challenges: {
    'two-things': (s, p) => street(p) && p.speed > 0 && traced(s).length === 2 && traced(s).every((id) => ON_BUS[id] && id !== 'passenger'),
    'moving-tree': (s, p) => street(p) && !s.demo && p.speed > 0 && p.camera === 'bus' && (s.traces.tree?.length ?? 0) > 30,
    'sort-six': (s) => sorted(s) === CARDS.length,
  },
});
