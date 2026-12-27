import { clamp, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene, type Handle } from '../../kit/types';
import { allRight, amps, body, CX, CY, init, leftIsNorth, lineThrough, probeField, shape, step, traceProbe, unevenness, type P, type S } from './model';
import { draw, H, offCard, onCard } from './view';

const inView = (...names: string[]) => (p: P) => names.includes(p.view);

/** A few lines as a student would leave them. */
function keepLines(s: S, p: P): void {
  s.kept = [-0.5, -0.12, 0.25, 0.6, 0.9].map((k) => lineThrough(p, CX, CY + k * body(p).b));
}

export default defineScene<P, S>({
  id: '10-7-magnetic-field-explorer',
  height: H,
  views: ['magnet', 'wire', 'loop', 'solenoid'],
  dt: 1 / 120,
  defaults: { view: 'magnet', current: 3, on: true, reverse: false, turns: 1, coils: 10, core: false, flip: false, inside: false, lines: true, map: true, hand: true, poles: false } as P,
  controls: [
    { type: 'switch', key: 'inside', when: inView('magnet') },
    { type: 'switch', key: 'flip', when: inView('magnet') },
    { type: 'button', key: 'clear', still: true, when: inView('magnet') },
    { type: 'switch', key: 'on', when: inView('wire') },
    { type: 'range', key: 'current', min: 0, max: 5, step: 0.5, unit: 'A', when: inView('wire', 'loop', 'solenoid') },
    { type: 'range', key: 'turns', min: 1, max: 10, step: 1, when: inView('loop') },
    { type: 'range', key: 'coils', min: 5, max: 20, step: 1, when: inView('solenoid') },
    { type: 'switch', key: 'reverse', when: inView('wire', 'loop', 'solenoid') },
    { type: 'switch', key: 'core', when: inView('solenoid') },
    { type: 'button', key: 'spot', when: inView('solenoid') },
    { type: 'switch', key: 'lines', overlay: true },
    { type: 'switch', key: 'map', overlay: true, when: inView('magnet', 'loop', 'solenoid') },
    { type: 'switch', key: 'hand', overlay: true, when: inView('wire', 'loop', 'solenoid') },
    { type: 'switch', key: 'poles', overlay: true, when: inView('loop', 'solenoid') },
  ],
  init(p) {
    return init(p);
  },
  step,
  change(s, p, key) {
    if (key === 'view') return false;
    if (key === 'on') s.checked = p.on ? [...s.guess] : null;
    if (key === 'reverse') s.checked = null;
    if (key === 'coils') {
      shape(s, p);
      s.spots = [];
    }
    if (key === 'flip') {
      s.kept = [];
      traceProbe(s, p);
    }
    return true;
  },
  actions: {
    clear: (s) => void (s.kept = []),
    spot(s, p) {
      s.spots = [...s.spots.filter((q) => Math.hypot(q.x - s.probe.x, q.y - s.probe.y) > 24), { x: s.probe.x, y: s.probe.y, change: unevenness(p, s.probe.x, s.probe.y) }].slice(-3);
    },
  },
  draw,
  handles(s, p, _api, t): Handle[] {
    if (p.view === 'wire') {
      const [x, y] = onCard(s.probe.x, s.probe.y);
      return [
        ...(p.on ? [] : s.marks.map((q, i) => {
          const [mx, my] = onCard(q.x, q.y);
          return { id: `mark${i}`, x: mx, y: my, r: 24, label: t('h.mark', { n: 'ABCD'[i] }), value: t(`dir.${s.guess[i]}`), tap: () => void (s.guess[i] = (s.guess[i] + 3) % 4) };
        })),
        {
          id: 'probe', x, y, r: 22, step: 10, label: t('h.probe'), value: t('h.away', { r: fmt(Math.hypot(s.probe.x, s.probe.y), 1) }),
          drag(px, py) {
            let [cx, cy] = offCard(px, py);
            cx = clamp(cx, -7.6, 7.6);
            cy = clamp(cy, -6.4, 5.4);
            const r = Math.hypot(cx, cy) || 1;
            const k = Math.max(1, 1.2 / r);
            Object.assign(s.probe, { x: r > 0.05 ? cx * k : 1.2, y: cy * k });
          },
        },
      ];
    }
    return [{
      id: 'probe', x: s.probe.x, y: s.probe.y, r: 22, step: 8, label: t('h.probe'),
      drag(px, py) {
        let x = clamp(px, 12, 348);
        let y = clamp(py, 12, 300);
        const { a, b } = body(p);
        if (p.view === 'magnet' && !p.inside && Math.abs(x - CX) < a + 10 && Math.abs(y - CY) < b + 10) {
          if (Math.abs(x - CX) / (a + 10) > Math.abs(y - CY) / (b + 10)) x = CX + Math.sign(x - CX) * (a + 10);
          else y = CY + (y < CY ? -1 : 1) * (b + 10);
        }
        Object.assign(s.probe, { x, y });
        traceProbe(s, p);
      },
      drop: () => void (p.view === 'magnet' && (s.kept = [...s.kept, s.trace].slice(-8))),
    }];
  },
  readouts(s, p, t) {
    const B = probeField(s, p);
    const small = p.view === 'wire' || p.view === 'loop';
    return [{ label: t('r.field'), value: B * (small ? 1e6 : 1e3), unit: small ? 'µT' : 'mT', digits: small ? 0 : p.view === 'magnet' ? 1 : 3, color: C.purple }];
  },
  formulas(s, p) {
    if (p.view === 'wire') return [`B ∝ I ÷ r: I = ${fmt(Math.abs(amps(p)), 1)} A, r = ${fmt(Math.hypot(s.probe.x, s.probe.y), 1)} cm`];
    if (p.view === 'loop') return [`B ∝ n × I = ${p.turns} × ${fmt(p.current, 1)} A = ${fmt(p.turns * p.current, 1)} A`];
    if (p.view === 'solenoid') return [`B ∝ n × I = ${p.coils} × ${fmt(p.current, 1)} A = ${fmt(p.coils * p.current, 1)} A`];
    return [];
  },
  describe(s, p, t) {
    if (p.view === 'magnet') return t(p.inside ? 'say.inside' : 'say.magnet', { end: t(p.flip ? 'say.left' : 'say.right') });
    if (!amps(p)) return t('say.off');
    if (p.view === 'wire') return t(p.reverse ? 'say.down' : 'say.up', { i: fmt(p.current, 1), b: fmt(probeField(s, p) * 1e6, 0) });
    return t(p.view === 'loop' ? 'say.loop' : 'say.solenoid', { end: t(p.reverse ? 'say.left' : 'say.right'), i: fmt(p.current, 1), b: fmt(probeField(s, p) * (p.view === 'loop' ? 1e6 : 1e3), p.view === 'loop' ? 0 : 3) });
  },
  presets: {
    trace: { run: 1.5 },
    inside: { params: { inside: true, lines: false }, setup: keepLines, run: 1.5 },
    'wire-up': { params: { view: 'wire' }, run: 1.5 },
    'wire-down': { params: { view: 'wire', reverse: true }, run: 1.5 },
    loop: { params: { view: 'loop', poles: true }, run: 1.5 },
    solenoid: { params: { view: 'solenoid', poles: true }, run: 1.5 },
    core: { params: { view: 'solenoid', poles: true, core: true }, run: 1.5 },
  },
  challenges: {
    'four-points': (s, p) => p.view === 'wire' && allRight(s, p),
    'left-north': leftIsNorth,
    'most-uniform': (s, p) => p.view === 'solenoid' && s.spots.some((q) => q.change < 0.05),
  },
});
