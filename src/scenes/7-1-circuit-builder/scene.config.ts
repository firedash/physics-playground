import { defineScene } from '../../kit/types';
import { bulbs, current, EMPTY, glow, init, layout, OBJECTS, PARTS, partOf, PLACES, relay, status, step, tapped, type P, type S } from './model';
import { draw, H, mid, TRAY, trayX } from './view';

const LOOP = 'bw..wCw.ww.w';
const hasGap = (p: P) => layout(p).includes('g');

export default defineScene<P, S>({
  id: '7-1-circuit-builder',
  height: H,
  views: ['build', 'repair', 'test'],
  defaults: { view: 'build', bench: '', hand: 'wire', object: 'none', torch: '1', count: false } as P,
  controls: [
    { type: 'choice', key: 'torch', options: ['1', '2', '3', '4'], when: (p) => p.view === 'repair' },
    { type: 'choice', key: 'object', options: ['none', ...OBJECTS], when: hasGap },
    { type: 'button', key: 'clear', still: true, when: (p) => p.view === 'build' },
    { type: 'switch', key: 'count', overlay: true },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'hand' || key === 'count') return true;
    if (key === 'object' || key === 'bench') {
      s.edits++;
      relay(s, p);
      return true;
    }
    // A new torch or view lays out a new bench.
    p.bench = '';
    p.object = p.view === 'repair' && p.torch === '4' ? 'comb' : 'none';
    return false;
  },
  actions: { clear: (_s, _p, api) => api.set('bench', EMPTY) },
  draw,
  handles(s, p, api, t) {
    return [
      ...PLACES.map((q, k) => {
        const c = s.slots[k];
        const [x, y] = mid(k);
        const side = /[CD]/.test(c) ? (q.down ? 'up' : 'left') : q.down ? 'down' : 'right';
        const what =
          c === '.' ? t('is.empty')
          : /[cd]/i.test(c) ? t(/c/i.test(c) ? 'is.cell' : 'is.led', { side: t(`side.${side}`) })
          : /s/i.test(c) ? t(c === 'S' ? 'is.closed' : 'is.open')
          : c === 'g' ? `${t('part.gap')}, ${t(`c.object.${p.object}`)}`
          : `${t(`part.${partOf(c)}`)}${c === 'b' ? `, ${t(glow(s, k) ? 'is.lit' : 'is.dark')}` : ''}`;
        return {
          id: `place${k}`,
          x,
          y,
          r: 22,
          label: t(q.down ? 'h.down' : 'h.across', { row: q.r + 1, col: q.c + 1 }),
          value: what,
          tap: () => {
            const does = tapped(p, s.slots[k]);
            if (does.object) api.set('object', does.object);
            if (does.letter) api.set('bench', s.slots.slice(0, k) + does.letter + s.slots.slice(k + 1));
          },
        };
      }),
      ...PARTS.map((name, i) => ({
        id: name,
        x: trayX(i),
        y: TRAY.y + TRAY.h / 2,
        r: 22,
        label: t('h.take', { part: t(`part.${name}`) }),
        value: p.hand === name ? t('h.inHand') : undefined,
        tap: () => api.set('hand', name),
      })),
    ];
  },
  readouts(s, p, t) {
    const k = bulbs(s)[0];
    return k === undefined ? [] : [{ label: t('r.current'), value: Math.abs(current(s, k)), unit: 'A', digits: 2 }];
  },
  describe: (s, p, t) => t(`say.${status(s)}`),
  presets: {
    'one-wire': { run: 1, play: true },
    loop: { params: { bench: LOOP }, play: true },
    count: { params: { bench: LOOP, count: true }, run: 6, play: true },
    'led-back': { params: { bench: 'dw..ccw.ww.w' }, play: true },
    comb: { params: { view: 'test', object: 'comb' }, play: true },
    spoon: { params: { view: 'test', object: 'spoon' }, play: true },
    'same-end': { params: { view: 'repair', torch: '3' }, play: true },
  },
  challenges: {
    repair: (s) => ['1', '2', '3', '4'].every((k) => s.fixed[k]),
    'light-led': (s) => s.edits > 0 && [...s.slots].some((c, k) => /d/i.test(c) && glow(s, k) > 0),
    'sort-six': (_s, _p, mem) => OBJECTS.every((o) => mem.tested?.[o]),
  },
});
