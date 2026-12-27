import { fmt } from '../../kit/format';
import { defineScene, type Handle } from '../../kit/types';
import { check, CM, EDGE, init, lengthOf, moveEye, movePin, RIVER, sight, slideRuler, step, table, THINGS, thread, WHO, Y, type P, type S } from './model';
import { draw, H, PERSON } from './view';

const is = (view: string) => (p: P) => p.view === view;
const demo = (s: S) => void (s.demo = true);
/** Put the pins on the bends of the river, for the “Show me” button. */
const lay = (s: S) => {
  s.demo = true;
  s.pins = s.pins.map((_, i) => [...RIVER[i + 1]]);
};

export default defineScene<P, S>({
  id: '6-3-measure-it-right',
  height: H,
  views: ['table', 'bench', 'map'],
  defaults: { view: 'table', who: 'anu', tool: 'hand', thing: 'pencil', broken: false, reading: 3, along: 10 } as P,
  controls: [
    { type: 'choice', key: 'who', options: WHO, when: is('table') },
    { type: 'choice', key: 'tool', options: ['hand', 'scale'], when: is('table') },
    { type: 'choice', key: 'thing', options: Object.keys(THINGS), when: is('bench') },
    { type: 'switch', key: 'broken', when: is('bench') },
    { type: 'range', key: 'reading', min: 3, max: 15, step: 0.1, unit: 'cm', always: true, when: is('bench') },
    { type: 'range', key: 'along', min: 10, max: 20, step: 0.1, unit: 'cm', always: true, when: is('map') },
    { type: 'button', key: 'write', still: true, when: (p) => p.view !== 'table' },
  ],
  init,
  step,
  change(s, p, key) {
    s.say = '';
    if (key === 'thing') s.demo = false;
    if (key === 'broken') s.zero = p.broken ? THINGS[p.thing].x - 2.4 * CM : THINGS[p.thing].x + EDGE * CM;
    return ['thing', 'broken', 'reading', 'along'].includes(key);
  },
  actions: { write: (s, p) => check(s, p) },
  draw,
  handles(s, p, api, t) {
    if (p.view === 'table') return WHO.map((w, i): Handle => ({ id: w, x: PERSON(i).x, y: 62, r: 36, label: t(`c.who.${w}`), tap: () => api.set('who', w) }));
    if (p.view === 'map') return s.pins.map(([x, y], i): Handle => ({ id: `pin${i + 1}`, x, y, label: t('h.pin', { n: i + 1 }), step: 4, drag: (a, b) => movePin(s, i, a, b) }));
    const o = sight(s, p);
    const grip = s.zero + 7.5 * CM;
    return [
      { id: 'ruler', x: grip, y: Y.rule + 54, r: 20, label: t('h.ruler'), value: t('h.start', { cm: fmt(o.from, 1) }), step: CM / 10, drag: (x) => slideRuler(s, p, s.zero + x - grip) },
      { id: 'eye', x: o.end + s.eye, y: Y.eye, r: 20, label: t('h.eye'), value: t(s.eye === 0 ? 'eye.above' : s.eye < 0 ? 'eye.left' : 'eye.right'), step: 10, drag: (x) => moveEye(s, p, x) },
    ];
  },
  describe(s, p, t) {
    if (p.view === 'table') {
      const q = table(s, p);
      const who = t(`c.who.${p.who}`);
      if (!q.done) return t('talk.busy', { who });
      return p.tool === 'hand' ? t('talk.hand', { who, n: q.result }) : t('talk.scale', { who, n: q.result });
    }
    const said = s.say ? ` ${t(`say.${s.say}`, { cm: fmt(p.view === 'map' ? p.along : p.reading, 1) })}` : '';
    if (p.view === 'map') return t('talk.map', { cm: fmt(lengthOf(thread(s)), 1) }) + said;
    const o = sight(s, p);
    return t('talk.bench', { thing: t(`c.thing.${p.thing}`), from: fmt(o.from, 1), to: fmt(o.seen, 1) }) + said;
  },
  presets: {
    anu: { params: { who: 'anu' }, setup: demo, play: true },
    dada: { params: { who: 'dada' }, setup: demo, play: true },
    scale: { params: { tool: 'scale', who: 'ravi' }, setup: demo, play: true },
    edge: { params: { view: 'bench' }, setup: demo },
    zero: { params: { view: 'bench' }, setup: (s, p) => (demo(s), slideRuler(s, p, THINGS.pencil.x)) },
    eye: { params: { view: 'bench' }, setup: (s, p) => (demo(s), slideRuler(s, p, THINGS.pencil.x), moveEye(s, p, 190)) },
    broken: { params: { view: 'bench', broken: true }, setup: (s, p) => (demo(s), slideRuler(s, p, THINGS.pencil.x - 3 * CM)) },
    thread: { params: { view: 'map' }, setup: lay },
  },
  challenges: {
    'three-hands': (s) => WHO.every((w) => s.log.table[`${w}-hand`]) && WHO.some((w) => s.log.table[`${w}-scale`]),
    five: (s) => Object.keys(s.log.things).length === 5,
    broken: (s) => s.log.brokenPencil,
    river: (s) => s.log.river > 0,
  },
});
