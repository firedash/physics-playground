import { fmt } from '../../kit/format';
import { defineScene } from '../../kit/types';
import { breeze, init, NAMES, pinsDown, setFloor, step, type P, type S } from './model';
import { draw, H, ROD_END, rowY } from './view';

const is = (view: string) => (p: P) => p.view === view;
const at = (where: string) => (p: P) => p.view === 'convection' && p.where === where;

export default defineScene<P, S>({
  id: '7-2-heat-on-the-move',
  height: H,
  views: ['conduction', 'convection', 'radiation'],
  defaults: { view: 'conduction', burner: true, hot: 200, colours: false, flow: false, where: 'beaker', flame: 70, corner: 'left', time: 'day', sun: 80, shade: true, space: false } as P,
  controls: [
    { type: 'switch', key: 'burner', when: is('conduction') },
    { type: 'range', key: 'hot', min: 100, max: 250, step: 10, unit: '°C', when: (p) => p.view === 'conduction' && p.burner },
    { type: 'choice', key: 'where', options: ['beaker', 'coast'], when: is('convection') },
    { type: 'range', key: 'flame', min: 0, max: 100, step: 5, when: at('beaker') },
    { type: 'choice', key: 'corner', options: ['left', 'right'], when: at('beaker') },
    { type: 'choice', key: 'time', options: ['day', 'night'], when: at('coast') },
    { type: 'range', key: 'sun', min: 0, max: 100, step: 5, when: is('radiation') },
    { type: 'switch', key: 'shade', when: is('radiation') },
    { type: 'switch', key: 'space', when: is('radiation') },
    { type: 'switch', key: 'colours', overlay: true, when: (p) => p.view !== 'radiation' },
    { type: 'switch', key: 'flow', overlay: true, when: is('conduction') },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'flame') setFloor(s, p);
    // These start again, with every pin stuck on or fresh colour in the water.
    return !['view', 'where', 'burner', 'corner'].includes(key);
  },
  draw,
  handles(s, p, _api, t) {
    if (p.view !== 'conduction') return [];
    return NAMES.map((n, i) => ({ id: n, x: ROD_END - 8, y: rowY(i), r: 20, label: t('h.touch', { m: t(`m.${n}`) }), tap: () => void (s.touching = s.touching === i ? -1 : i) }));
  },
  readouts: (_s, p, t) => (p.view === 'conduction' && p.burner ? [{ label: t('block.hot'), value: p.hot, unit: '°C', digits: 0 }] : []),
  describe(s, p, t) {
    if (p.view === 'radiation') return t(p.shade ? 'say.shade' : 'say.cloth', { b: fmt(s.cloth.black, 0), w: fmt(s.cloth.white, 0) });
    if (p.view === 'convection') {
      if (p.where === 'beaker') return t(p.flame ? 'say.beaker' : 'say.cold-beaker');
      const u = breeze(s);
      return t(u < -0.6 ? 'say.sea' : u > 0.6 ? 'say.land' : 'say.turning');
    }
    return t(p.burner ? 'say.rods' : 'say.room', Object.fromEntries(NAMES.map((n, i) => [n, pinsDown(s, i)])));
  },
  presets: {
    pins: { params: { colours: true }, run: 20, play: true },
    room: { params: { burner: false }, setup: (s) => void (s.touching = 0), run: 1 },
    'room-wood': { params: { burner: false }, setup: (s) => void (s.touching = 4), run: 1 },
    beaker: { params: { view: 'convection', colours: true }, run: 8, play: true },
    day: { params: { view: 'convection', where: 'coast' }, run: 5, play: true },
    night: { params: { view: 'convection', where: 'coast', time: 'night' }, run: 5, play: true },
    cloth: { params: { view: 'radiation', shade: false }, run: 9 },
    space: { params: { view: 'radiation', shade: false, space: true }, run: 9 },
  },
  challenges: {
    'land-to-sea': (s, p) => at('coast')(p) && p.time === 'night' && breeze(s) > 0.8,
    'cooler-cloth': (s, p) => p.view === 'radiation' && s.cloth.black - s.cloth.white > 12,
  },
});
