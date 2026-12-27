import { el } from './dom';
import { digitsFor, fmt } from './format';
import type { Control, ParamValue, Params, T } from './types';

export interface ControlPanel {
  /** Copy current values and visibility into the inputs. */
  sync: (p: Params, numbers: boolean) => void;
}

/**
 * Builds real form controls, so keyboard and screen-reader support come from
 * the browser. Main controls go in `main`, overlay switches in `chips`.
 */
export function buildControls(
  defs: Control<any>[],
  hosts: { main: HTMLElement; chips: HTMLElement },
  t: T,
  teacher: boolean,
  on: { set: (key: string, v: ParamValue) => void; action: (key: string) => void; used: (key: string) => void },
): ControlPanel {
  const syncs: ((p: Params, numbers: boolean) => void)[] = [];

  for (const d of defs) {
    if (d.teacherOnly && !teacher) continue;
    const name = `c-${d.key}`;
    let root: HTMLElement;

    if (d.type === 'range') {
      const out = el('output', { class: 'c-value', for: name });
      const input = el('input', { type: 'range', id: name, min: d.min, max: d.max, step: d.step, 'data-key': d.key });
      const digits = d.digits ?? digitsFor(d.step);
      input.addEventListener('input', () => on.set(d.key, Number(input.value)));
      input.addEventListener('change', () => on.used(d.key));
      root = el('div', { class: 'c c-range' }, el('label', { for: name }, t(`c.${d.key}`)), out, input);
      syncs.push((p, numbers) => {
        const v = p[d.key] as number;
        if (Number(input.value) !== v) input.value = String(v);
        const text = `${fmt(v, digits)}${d.unit ? ` ${d.unit}` : ''}`;
        const show = numbers || d.always;
        const next = show ? text : '';
        if (out.textContent !== next) out.textContent = next;
        input.style.setProperty('--k', String((v - d.min) / (d.max - d.min)));
        if (input.getAttribute('aria-valuetext') !== text) input.setAttribute('aria-valuetext', text);
      });
    } else if (d.type === 'choice') {
      const radios = d.options.map((o) => {
        const input = el('input', { type: 'radio', name, value: o, 'data-key': d.key });
        input.addEventListener('change', () => {
          on.set(d.key, o);
          on.used(d.key);
        });
        return { o, input, label: el('label', { class: 'seg' }, input, el('span', {}, t(`c.${d.key}.${o}`))) };
      });
      root = el('fieldset', { class: 'c c-choice' }, el('legend', {}, t(`c.${d.key}`)), el('div', { class: 'segs' }, ...radios.map((r) => r.label)));
      syncs.push((p) => {
        for (const r of radios) if (r.input.checked !== (p[d.key] === r.o)) r.input.checked = p[d.key] === r.o;
      });
    } else if (d.type === 'switch') {
      const input = el('input', { type: 'checkbox', role: 'switch', id: name, 'data-key': d.key });
      input.addEventListener('change', () => {
        on.set(d.key, input.checked);
        on.used(d.key);
      });
      root = el('label', { class: d.overlay ? 'chip-switch' : 'c c-switch' }, input, el('span', {}, t(`c.${d.key}`)));
      syncs.push((p) => {
        if (input.checked !== p[d.key]) input.checked = p[d.key] as boolean;
      });
    } else {
      root = el('button', { type: 'button', class: 'c c-button', 'data-action': d.key }, t(`c.${d.key}`));
      root.addEventListener('click', () => {
        on.action(d.key);
        on.used(d.key);
      });
    }

    if (d.when) syncs.push((p) => void (root.hidden = !d.when!(p)));
    (d.type === 'switch' && d.overlay ? hosts.chips : hosts.main).append(root);
  }
  return { sync: (p, n) => syncs.forEach((f) => f(p, n)) };
}
