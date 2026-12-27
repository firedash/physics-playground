import { deg, fmt } from '../../kit/format';
import { C } from '../../kit/palette';
import { defineScene, type Handle } from '../../kit/types';
import { amps, APPS, draws, freshFuses, GUESSES, init, loadOf, push, setup, step, total, VOLTS, type P, type S } from './model';
import { appAt, draw, guessAt, H } from './view';

const isPush = (p: P) => p.view === 'push';
const isHouse = (p: P) => p.view === 'house';

export default defineScene<P, S>({
  id: '10-8-force-on-a-wire',
  height: H,
  views: ['push', 'house'],
  defaults: { view: 'push', on: true, current: 3, reverse: false, flip: false, hand: true, field: true, fault: 'none' } as P,
  controls: [
    { type: 'switch', key: 'on', when: isPush },
    { type: 'range', key: 'current', min: 1, max: 5, step: 0.5, unit: 'A', when: isPush },
    { type: 'switch', key: 'reverse', when: isPush },
    { type: 'switch', key: 'flip', when: isPush },
    { type: 'choice', key: 'fault', options: ['none', 'short', 'earth'], when: isHouse },
    { type: 'button', key: 'newFuse', when: isHouse },
    { type: 'switch', key: 'hand', overlay: true, when: isPush },
    { type: 'switch', key: 'field', overlay: true, when: isPush },
  ],
  init,
  step,
  change(s, p, key) {
    if (key === 'on') {
      s.trial = p.on && s.guess ? { guess: s.guess, setup: setup(p) } : null;
      s.guess = s.result = null;
    }
    // Changing the set-up with the current on spoils the test.
    if (p.on && (key === 'reverse' || key === 'flip')) s.trial = s.result = null;
    return key !== 'view';
  },
  actions: { newFuse: (s) => void (s.fuses = freshFuses()) },
  draw,
  handles(s, p, _api, t): Handle[] {
    if (isHouse(p)) {
      return APPS.map((a, i) => ({ id: a.id, ...appAt(i), r: 22, label: t(`app.${a.id}`), value: t(s.plugged[a.id] ? 'plugged' : 'unplugged'), tap: () => void (s.plugged[a.id] = !s.plugged[a.id]) }));
    }
    if (p.on) return [];
    return GUESSES.map((k, i) => ({ id: `guess-${k}`, ...guessAt(i), r: 20, label: t(`h.${k}`), tap: () => void (s.guess = k) }));
  },
  readouts(s, p, t) {
    if (isPush(p)) return [{ label: t('r.push'), value: Math.abs(push(p)[0]) * 1000, unit: 'mN', color: C.force }, { label: t('r.angle'), value: Math.abs(deg(s.rod.th)), unit: '°', digits: 0 }];
    return [{ label: t('r.lighting'), value: total(s, p, 0), unit: 'A' }, { label: t('r.power'), value: total(s, p, 1), unit: 'A' }];
  },
  formulas(s, p) {
    if (isPush(p)) return [];
    const parts = APPS.flatMap((a, i) => (a.circuit === 1 && draws(s, i) ? [fmt(draws(s, i), 1)] : []));
    return [`I = P ÷ V: 2000 W ÷ ${VOLTS} V = ${fmt(2000 / VOLTS, 1)} A`, ...(parts.length > 1 ? [`I = ${parts.join(' + ')} = ${fmt(loadOf(s, 1), 1)} A`] : [])];
  },
  describe(s, p, t) {
    if (isPush(p)) {
      const poles = t(p.flip ? 'say.fieldDown' : 'say.fieldUp');
      if (!amps(p)) return `${poles} ${t('say.noCurrent')}`;
      return `${poles} ${t(p.reverse ? 'say.near' : 'say.away')} ${t(push(p)[0] > 0 ? 'say.right' : 'say.left')}`;
    }
    const list = APPS.filter((_, i) => draws(s, i) > 0).map((a) => t(`app.${a.id}`)).join(', ');
    const f = s.fuses.find((q) => q.blown);
    return `${t('say.running', { list: list || t('say.nothing'), i: fmt(total(s, p, 1), 1) })}${f ? ` ${t(`why.${f.cause}`, { a: f.amps > 60 ? Math.round(f.amps / 10) * 10 : fmt(f.amps, 1) })}` : ''}`;
  },
  presets: {
    push: { run: 3 },
    'reverse-current': { params: { reverse: true }, run: 3 },
    both: { params: { reverse: true, flip: true }, run: 3 },
    parallel: { params: { view: 'house' }, setup: (s) => void Object.assign(s.plugged, { iron: true, tv: true }), run: 1 },
    overload: { params: { view: 'house' }, setup: (s) => void Object.assign(s.plugged, { iron: true, heater: true }), until: (s) => s.fuses[1].blown && s.fuses[1].since > 0.1 },
    short: { params: { view: 'house', fault: 'short' }, until: (s) => s.fuses[1].blown && s.fuses[1].since > 0.1 },
    earth: { params: { view: 'house', fault: 'earth' }, until: (s) => s.fuses[1].blown && s.fuses[1].since > 0.1 },
  },
  challenges: {
    'four-set-ups': (s) => Object.keys(s.right).length === 4,
    'geyser-iron': (s) => s.overloaded,
  },
});
