import { el } from './dom';
import { rng } from './format';
import type { T } from './types';

export interface AskChoice { question: string; options: string[]; correct: number }
export interface AskNumber { question: string; answer: number; tolerance: number; unit?: string }
export interface SortTask { prompt?: string; bins: { id: string; text: string }[]; items: { text: string; bin: string }[]; maxMistakes?: number }
export interface OrderTask { prompt?: string; items: string[] }
export interface GoalContent {
  id: string;
  text: string;
  hint: string;
  ask?: AskChoice | AskNumber;
  sort?: SortTask;
  order?: OrderTask;
}

/** Shuffle that is the same on every visit. */
export function shuffled<V>(items: V[], seed: number): V[] {
  const r = rng(seed);
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // Never hand back the original order.
  if (a.length > 1 && a.every((x, i) => x === items[i])) a.push(a.shift()!);
  return a;
}

export function parseNumber(s: string): number {
  const clean = s.trim().replace(/[−–]/g, '-').replace(',', '.');
  return clean === '' ? NaN : Number(clean);
}

/** The question, sorting or ordering part of a challenge. Calls `win` once when it is right. */
export function goalWidget(goal: GoalContent, ui: T, win: () => void): HTMLElement | null {
  const say = el('p', { class: 'say', role: 'status' });
  const uid = `goal-${goal.id}`;

  if (goal.ask && 'options' in goal.ask) {
    const ask = goal.ask;
    const buttons = ask.options.map((text, i) =>
      el('button', { type: 'button', class: 'pick', onclick: () => {
        const right = i === ask.correct;
        buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
        say.textContent = ui(right ? 'goal.right' : 'goal.wrong');
        if (right) win();
      } }, text),
    );
    return el('div', { class: 'ask' }, el('p', { class: 'ask-q' }, ask.question), el('div', { class: 'picks' }, ...buttons), say);
  }

  if (goal.ask) {
    const ask = goal.ask as AskNumber;
    const input = el('input', { type: 'text', inputmode: 'decimal', id: uid, autocomplete: 'off' });
    const form = el('form', { class: 'ask ask-number', onsubmit: (e: Event) => {
      e.preventDefault();
      const v = parseNumber(input.value);
      const right = Math.abs(v - ask.answer) <= ask.tolerance + 1e-9;
      say.textContent = ui(right ? 'goal.right' : Number.isNaN(v) ? 'goal.number' : 'goal.wrong');
      if (right) win();
    } }, el('label', { for: uid }, ask.question), el('span', { class: 'num' }, input, ask.unit ?? '', el('button', { type: 'submit', class: 'btn' }, ui('goal.check'))), say);
    return form;
  }

  if (goal.sort) {
    const task = goal.sort;
    const items = shuffled(task.items, 7);
    const rows = items.map((it, i) => {
      const radios = task.bins.map((b) => el('input', { type: 'radio', name: `${uid}-${i}`, value: b.id }));
      const row = el('fieldset', { class: 'sort-row' }, el('legend', {}, it.text), el('div', { class: 'segs' }, ...task.bins.map((b, j) => el('label', { class: 'seg' }, radios[j], el('span', {}, b.text)))));
      return { it, radios, row };
    });
    const check = el('button', { type: 'button', class: 'btn', onclick: () => {
      const picked = rows.map((r) => r.radios.find((x) => x.checked)?.value);
      if (picked.some((x) => x === undefined)) {
        say.textContent = ui('goal.all');
        return;
      }
      const wrong = rows.filter((r, i) => {
        const bad = picked[i] !== r.it.bin;
        r.row.classList.toggle('bad', bad);
        return bad;
      }).length;
      const ok = wrong <= (task.maxMistakes ?? 0);
      say.textContent = wrong === 0 ? ui('goal.right') : ui('goal.mistakes', { n: wrong });
      if (ok) win();
    } }, ui('goal.check'));
    return el('div', { class: 'ask' }, ...(task.prompt ? [el('p', { class: 'ask-q' }, task.prompt)] : []), ...rows.map((r) => r.row), check, say);
  }

  if (goal.order) {
    const task = goal.order;
    let next = 0;
    const buttons = shuffled(task.items, 5).map((text) => {
      const b = el('button', { type: 'button', class: 'pick', onclick: () => {
        if (b.getAttribute('aria-pressed') === 'true') return;
        if (text === task.items[next]) {
          next++;
          b.setAttribute('aria-pressed', 'true');
          b.textContent = `${next}. ${text}`;
          say.textContent = next === task.items.length ? ui('goal.right') : ui('goal.next');
          if (next === task.items.length) win();
        } else {
          next = 0;
          buttons.forEach((q) => {
            q.setAttribute('aria-pressed', 'false');
            q.textContent = q.dataset.text!;
          });
          say.textContent = ui('goal.restart');
        }
      } }, text);
      b.dataset.text = text;
      return b;
    });
    return el('div', { class: 'ask' }, ...(task.prompt ? [el('p', { class: 'ask-q' }, task.prompt)] : []), el('div', { class: 'picks' }, ...buttons), say);
  }
  return null;
}
