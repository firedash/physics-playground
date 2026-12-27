import { clamp, deg, fmt } from '../../kit/format';
import { defineScene, type Handle } from '../../kit/types';
import { turn } from '../../engines/fields/field';
import { amps, HEAD, headIsSouth, init, lifted, loaded, lowest, NAIL, NORTH, RAIL, step, strength, type P, type S } from './model';
import { draw, H, SWITCH } from './view';

const inView = (...names: string[]) => (p: P) => names.includes(p.view);

export default defineScene<P, S>({
  id: '8-1-electromagnet-workshop',
  height: H,
  views: ['wire', 'nail', 'crane'],
  dt: 1 / 120,
  defaults: { view: 'wire', on: true, cells: 2, reverse: false, turns: 40, nail: true } as P,
  controls: [
    { type: 'switch', key: 'on' },
    { type: 'range', key: 'turns', min: 10, max: 100, step: 5, when: inView('nail'), always: true },
    { type: 'range', key: 'cells', min: 1, max: 4, step: 1, always: true },
    { type: 'switch', key: 'reverse', when: inView('wire', 'nail') },
    { type: 'switch', key: 'nail', when: inView('nail') },
  ],
  init,
  step,
  change: (_s, _p, key) => key !== 'view',
  draw,
  handles(s, p, api, t): Handle[] {
    if (p.view === 'crane') {
      return [{
        id: 'crane', x: s.crane.tx, y: s.crane.ty - HEAD.h / 2, r: 28, step: 14, label: t('h.crane'),
        drag(x, y) {
          const tx = clamp(x, 34, 330);
          Object.assign(s.crane, { tx, ty: clamp(y + HEAD.h / 2, RAIL + 34, lowest(s, tx)) });
        },
      }];
    }
    const q = SWITCH[p.view as 'wire' | 'nail'];
    const sw: Handle = { id: 'switch', x: q.x, y: q.y, r: 24, label: t('h.switch'), value: t(p.on ? 'closed' : 'open'), tap: () => api.set('on', !p.on) };
    if (p.view === 'wire') return [sw];
    return [sw, {
      id: 'compass', x: s.comp.x, y: s.comp.y, r: 24, step: 10, label: t('h.compass'),
      drag(x, y) {
        // The compass stays on this side of the nail, clear of the coil.
        s.comp.x = clamp(x, 26, y < 34 ? 300 : NAIL.x - 48);
        s.comp.y = clamp(y, 26, 282);
      },
    }];
  },
  readouts(s, p, t) {
    if (p.view === 'wire') return [{ label: t('r.current'), value: amps(p), unit: 'A' }, { label: t('r.swing'), value: Math.abs(deg(turn(NORTH, s.under.a))), unit: '°', digits: 0 }];
    if (p.view === 'crane') return [{ label: t('r.loads'), value: loaded(s), digits: 0, always: true }];
    return [{ label: t('r.current'), value: amps(p), unit: 'A' }, { label: t('r.product'), value: `${p.turns} × ${fmt(amps(p), 1)} = ${fmt(amps(p) * p.turns, 0)}` }];
  },
  describe(s, p, t) {
    if (p.view === 'crane') return t(s.loads.some((l) => l.held) ? 'say.carry' : amps(p) ? 'say.craneOn' : 'say.craneOff', { n: loaded(s) });
    if (p.view === 'wire') return t(!amps(p) ? 'say.wireOff' : p.reverse ? 'say.west' : 'say.east', { deg: fmt(Math.abs(deg(turn(NORTH, s.under.a))), 0) });
    return t(!strength(p) ? 'say.nailOff' : !p.nail ? 'say.nailOut' : p.reverse ? 'say.headS' : 'say.headN', { n: lifted(s) });
  },
  presets: {
    'wire-on': { run: 4 },
    'wire-back': { params: { reverse: true }, run: 4 },
    lift: { params: { view: 'nail' }, run: 2 },
    strong: { params: { view: 'nail', turns: 100, cells: 4 }, run: 2 },
    off: { params: { view: 'nail', turns: 100, cells: 4 }, setup(s, p) {
      for (let i = 0; i < 240; i++) step(s, p, 1 / 120);
      p.on = false;
    }, run: 0.18 },
    poles: { params: { view: 'nail', reverse: true }, setup: (s) => void Object.assign(s.comp, { x: 70, y: 26 }), run: 4 },
    crane: { params: { view: 'crane', cells: 3 }, setup(s, p) {
      Object.assign(s.crane, { x: 158, y: 272, tx: 158, ty: 272 });
      step(s, p, 1 / 120);
      Object.assign(s.crane, { tx: 208, ty: 150 });
    }, run: 1.2 },
  },
  challenges: {
    'twelve-clips': (s, p) => p.view === 'nail' && lifted(s) === 12 && s.clips.filter((c) => c.v !== 0).length === 0,
    'three-loads': (s, p) => p.view === 'crane' && loaded(s) === 3,
    'south-head': headIsSouth,
  },
});
