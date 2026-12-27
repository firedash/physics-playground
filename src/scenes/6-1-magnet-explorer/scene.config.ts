import { clamp } from '../../kit/format';
import { defineScene, type Handle } from '../../kit/types';
import { BAR, cutPiece, CUT_Y, HOME, init, IRON, lowest, sprinkle, step, type P, type S } from './model';
import { draw, H } from './view';

const inView = (name: string) => (p: P) => p.view === name;
/** Hold the magnet over the tray. */
const hold = (x: number, y: number) => (s: S) => void Object.assign(s.mag, { x, y });

export default defineScene<P, S>({
  id: '6-1-magnet-explorer',
  height: H,
  views: ['tray', 'through', 'cut'],
  defaults: { view: 'tray', layer: 'glass', arrow: true, filings: true } as P,
  controls: [
    { type: 'choice', key: 'layer', options: ['air', 'paper', 'glass', 'water'], when: inView('through') },
    { type: 'button', key: 'cut', when: inView('cut') },
    { type: 'button', key: 'sprinkle', when: inView('cut') },
    { type: 'button', key: 'flip' },
    { type: 'button', key: 'putBack', when: inView('tray') },
    { type: 'switch', key: 'arrow', overlay: true, when: inView('through') },
    { type: 'switch', key: 'filings', overlay: true, when: inView('cut') },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'layer') {
      // Lift the magnet away while the sheet is swapped, so every material gets the same test.
      Object.assign(s.over, { y: 108, ty: 108 });
      Object.assign(s.clip, init().clip, { x: s.clip.x });
      return true;
    }
    return key !== 'view';
  },
  actions: {
    flip(s, p) {
      if (p.view === 'tray') s.mag.to += Math.PI;
      else if (p.view === 'through') s.over.northDown = !s.over.northDown;
      else {
        s.flipped = !s.flipped;
        s.shake = 1.2;
      }
    },
    putBack(s) {
      s.items.forEach((it, i) => Object.assign(it, HOME(i), { rot: 0, slot: null }));
      Object.assign(s.mag, { x: 180, y: 44 });
    },
    cut(s) {
      cutPiece(s, s.pieces.reduce((a, q, i) => (q.len > s.pieces[a].len + 0.1 ? i : a), 0));
    },
    sprinkle,
  },
  draw,
  handles(s, p, _api, t): Handle[] {
    if (p.view === 'tray') {
      return [{ id: 'magnet', x: s.mag.x, y: s.mag.y, r: 30, step: 12, label: t('h.magnet'), drag: (x, y) => void Object.assign(s.mag, { x: clamp(x, 20, 340), y: clamp(y, 20, 300) }) }];
    }
    if (p.view === 'through') {
      return [{
        id: 'over', x: s.over.tx, y: Math.min(s.over.ty, lowest(p)) - BAR / 2, r: 30, step: 8, label: t('h.magnet'),
        drag: (x, y) => void Object.assign(s.over, { tx: clamp(x, 140, 320), ty: clamp(y + BAR / 2, 96, lowest(p)) }),
      }];
    }
    return [
      ...(s.cuts < 4 ? s.pieces.map((q, i) => ({ id: `piece${i}`, x: q.x, y: CUT_Y, r: Math.min(30, q.len / 2), label: t('h.piece', { n: i + 1 }), tap: () => cutPiece(s, i) })) : []),
      { id: 'compass', x: s.comp.x, y: s.comp.y, r: 24, step: 10, label: t('h.compass'), drag: (x: number, y: number) => void Object.assign(s.comp, { x: clamp(x, 14, 346), y: clamp(y, 14, 304) }) },
    ];
  },
  readouts(s, p, t) {
    if (p.view === 'tray') return [{ label: t('r.tested'), value: t('r.ofTen', { n: s.items.filter((i) => i.tested).length }), always: true }];
    if (p.view === 'cut') return [{ label: t('r.cuts'), value: s.cuts, digits: 0, always: true }];
    return [];
  },
  describe(s, p, t) {
    if (p.view === 'through') return t(s.clip.held ? 'say.held' : 'say.lies', { layer: t(`c.layer.${p.layer}`) });
    if (p.view === 'cut') return t(s.cuts ? 'say.cut' : 'say.whole', { n: s.pieces.length });
    const on = s.items.filter((i) => i.slot !== null).map((i) => t(`item.${i.id}`));
    const no = s.items.filter((i) => i.tested && !IRON.has(i.id)).map((i) => t(`item.${i.id}`));
    return `${on.length ? t('say.on', { list: on.join(', ') }) : t('say.none')}${no.length ? ` ${t('say.no', { list: no.join(', ') })}` : ''}`;
  },
  presets: {
    iron: { setup: hold(98, 108), run: 1.5 },
    metals: { setup: hold(146, 116), run: 1.5 },
    glass: { params: { view: 'through' }, setup: (s) => (s.over.ty = 200), until: (s) => s.clip.t > 0.2 },
    ends: { params: { view: 'cut' }, run: 2 },
    halves: { params: { view: 'cut' }, setup: (s) => cutPiece(s, 0), run: 2.2 },
  },
  challenges: {
    'sort-ten': (s) => s.items.every((i) => i.tested),
    'through-glass': (s, p) => p.view === 'through' && p.layer === 'glass' && s.clip.t > 0.5,
    'cut-three': (s) => s.cuts === 3,
  },
});
