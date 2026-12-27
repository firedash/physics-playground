import { siteConfig } from '../../site.config';
import { MAX_TEXT, queue, startQueue, type Row } from '../feedback';
import { buildControls, type ControlPanel } from './controls';
import { el } from './dom';
import { goalWidget, type AskChoice, type GoalContent } from './goals';
import { Recorder } from './recorder';
import { Runner, makeT } from './runner';
import { Stage } from './stage';
import { deviceSession, randomId, store } from './store';
import type { Scene } from './types';

/** Everything the page needs at run time, embedded in the HTML as JSON. */
export interface LabData {
  id: string;
  version: number;
  klass: number;
  lang: string;
  strings: Record<string, string>;
  ui: Record<string, string>;
  predict: { question: string; options: { text: string; tag: string }[] };
  goals: GoalContent[];
  transfer: AskChoice & { why: string };
}

const scenes = import.meta.glob<{ default: Scene }>('../scenes/*/scene.config.ts');

/** Runs one concept page: guess, play, challenges and exit ticket. */
export class PhysicsLab extends HTMLElement {
  runner!: Runner;
  stage!: Stage;
  private data!: LabData;
  private ui!: ReturnType<typeof makeT>;
  private rec = new Recorder();
  private panel!: ControlPanel;
  private guess = '';
  private ticketSent = false;
  private won = new Set<string>();
  readonly teacher = new URLSearchParams(location.search).get('teacher') === '1';

  private $<E extends HTMLElement = HTMLElement>(sel: string): E {
    return this.querySelector<E>(sel)!;
  }

  connectedCallback(): void {
    this.start().catch((err) => {
      console.error(err);
      this.$('.lock').textContent = this.ui?.('stage.error') ?? '';
    });
  }

  private async start(): Promise<void> {
    this.data = JSON.parse(document.getElementById('lab-data')!.textContent!);
    const missing = (key: string) => console.error(`Missing text: ${key}`);
    this.ui = makeT(this.data.ui, missing);
    const { default: scene } = await scenes[`../scenes/${this.data.id}/scene.config.ts`]();
    const t = makeT(this.data.strings, missing);
    this.runner = new Runner(scene, t);

    this.stage = new Stage({
      runner: this.runner,
      host: this.$('.stage'),
      readouts: this.$('.readouts'),
      formulas: this.$('.formulas'),
      status: this.$('.status'),
      live: this.$('.live'),
      t,
      onHandle: (id) => this.rec.control(id),
      onChallenge: (id) => this.sceneMet(id),
      onFrame: () => {},
      onPlayState: (on) => {
        this.$('[data-do=play]').setAttribute('aria-pressed', String(on));
        this.$('[data-do=play] .word').textContent = this.ui(on ? 'stage.pause' : 'stage.play');
        const f = this.$('[data-do=freeze]');
        f.textContent = this.ui(on ? 'teacher.freeze' : 'teacher.unfreeze');
      },
    });
    this.stage.teacher = this.teacher;
    this.stage.numbers = this.data.klass >= 9;

    this.buildViews(scene, t);
    this.panel = buildControls(scene.controls, { main: this.$('.controls'), chips: this.$('.chips') }, t, this.teacher, {
      set: (k, v) => {
        this.runner.set(k, v);
        this.redraw(true);
      },
      action: (k) => {
        this.runner.action(k);
        const still = scene.controls.some((c) => c.type === 'button' && c.key === k && c.still);
        if (!still && !this.stage.playing) this.stage.play(true);
        this.redraw(true);
      },
      used: (k) => this.rec.control(k),
    });
    this.runner.onSet = () => this.panel.sync(this.runner.p, this.stage.numbers);
    this.wireBar();
    this.wirePredict();
    this.wireShow(scene);
    this.wireGoals();
    if (!this.teacher) this.wireTicket();
    this.wireSticky();
    this.redraw(false);
    startQueue();
    this.wireTelemetry();
    this.dataset.ready = '1';
  }

  private redraw(announce: boolean): void {
    this.panel.sync(this.runner.p, this.stage.numbers);
    this.syncViews();
    this.stage.refresh(announce);
  }

  // ── Views, bar and stage ────────────────────────────────────────────────

  private syncViews = (): void => {};
  private buildViews(scene: Scene, t: ReturnType<typeof makeT>): void {
    const host = this.$('.views');
    if (!scene.views) return void host.remove();
    const tabs = scene.views.map((v) =>
      el('button', { type: 'button', class: 'view', 'data-view': v, onclick: () => {
        this.runner.set('view', v);
        this.rec.control('view');
        this.redraw(true);
      } }, t(`view.${v}`)),
    );
    host.append(...tabs);
    this.syncViews = () => tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === this.runner.p.view)));
  }

  private wireBar(): void {
    const on = (name: string, fn: () => void) => this.querySelectorAll(`[data-do=${name}]`).forEach((b) => b.addEventListener('click', fn));
    on('play', () => this.stage.play(!this.stage.playing));
    on('freeze', () => this.stage.play(!this.stage.playing));
    on('step', () => this.stage.stepOnce());
    on('reset', () => {
      this.runner.reset();
      this.rec.resets++;
      this.redraw(true);
    });
    const slow = this.$<HTMLInputElement>('[data-do=slow]');
    slow.addEventListener('change', () => (this.stage.slow = slow.checked));
    const nums = this.$<HTMLInputElement>('[data-do=numbers]');
    nums.checked = this.stage.numbers;
    nums.addEventListener('change', () => {
      this.stage.numbers = nums.checked;
      this.rec.control('numbers');
      this.redraw(false);
    });
  }

  /** On phones, keep the scene in sight above the controls when there is room for both. */
  private wireSticky(): void {
    const fit = () => {
      const h = this.$('.stage').offsetHeight;
      const on = innerHeight > h * 1.8;
      this.classList.toggle('stick', on);
      // Keeps whatever has the keyboard focus from hiding under the scene.
      document.documentElement.style.scrollPaddingTop = on && innerWidth < 900 ? `${h + 8}px` : '';
    };
    addEventListener('resize', fit);
    new ResizeObserver(fit).observe(this.$('.stage'));
    fit();
  }

  private unlock(): void {
    if (!this.stage.locked) return;
    this.stage.locked = false;
    this.classList.add('open');
    this.$('.lock').remove();
    this.querySelectorAll<HTMLFieldSetElement>('fieldset.gate').forEach((f) => (f.disabled = false));
    this.redraw(false);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.stage.play(true);
  }

  // ── Predict ─────────────────────────────────────────────────────────────

  private wirePredict(): void {
    if (this.teacher) {
      this.querySelectorAll<HTMLElement>('.tally').forEach((row) => {
        const n = row.querySelector('output')!;
        row.querySelectorAll('button').forEach((b) =>
          b.addEventListener('click', () => (n.textContent = String(Math.max(0, Number(n.textContent) + Number(b.dataset.add))))),
        );
      });
      this.$('[data-do=start]').addEventListener('click', () => this.unlock());
      return;
    }
    this.querySelectorAll<HTMLInputElement>('.predict input[name=guess]').forEach((r) =>
      r.addEventListener('change', () => {
        // The first tap counts. It cannot be changed once the scene has run.
        if (this.guess) return;
        this.guess = r.value;
        this.querySelectorAll<HTMLInputElement>('.predict input[name=guess]').forEach((x) => (x.disabled = !x.checked));
        this.$('.predict .say').textContent = this.ui('predict.saved');
        this.unlock();
      }),
    );
  }

  // ── Show me ─────────────────────────────────────────────────────────────

  private showFrom = 0;
  private wireShow(scene: Scene): void {
    const back = this.$('.back');
    const wide = matchMedia('(min-width: 900px)');
    this.querySelectorAll<HTMLElement>('[data-show]').forEach((b) => {
      const name = b.dataset.show!;
      if (!scene.presets[name]) console.error(`Missing preset: ${name}`);
      b.addEventListener('click', () => {
        if (this.stage.locked) return;
        const keep = this.runner.preset(name);
        this.rec.presets++;
        this.redraw(true);
        this.stage.play(keep && !matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (!wide.matches) {
          this.showFrom = scrollY;
          this.toStage();
          back.hidden = false;
        }
      });
    });
    back.addEventListener('click', () => {
      back.hidden = true;
      scrollTo({ top: this.showFrom });
    });
  }

  private toStage(): void {
    scrollTo({ top: this.$('.stage').getBoundingClientRect().top + scrollY - 8 });
  }

  // ── Challenges ──────────────────────────────────────────────────────────

  private wireGoals(): void {
    const strip = this.$('.goal');
    for (const goal of this.data.goals) {
      const li = this.$(`[data-goal="${goal.id}"]`);
      const needsScene = goal.id in this.runner.scene.challenges;
      const widget = goalWidget(goal, this.ui, () => this.win(goal.id));
      if (!needsScene && !widget) console.error(`Challenge ${goal.id} has no check`);
      if (widget) {
        const gate = el('fieldset', { class: 'gate-inner' }, widget);
        gate.disabled = needsScene;
        li.querySelector('.slot')!.append(...(needsScene ? [el('p', { class: 'first' }, this.ui('goal.sceneFirst'))] : []), gate);
      }
      li.querySelector('[data-do=try]')!.addEventListener('click', () => {
        strip.hidden = false;
        strip.textContent = goal.text;
        this.toStage();
      });
    }
  }

  private sceneMet(id: string): void {
    const goal = this.data.goals.find((g) => g.id === id);
    if (!goal) return;
    const li = this.$(`[data-goal="${id}"]`);
    const gate = li.querySelector<HTMLFieldSetElement>('.gate-inner');
    if (!gate) return this.win(id);
    gate.disabled = false;
    li.querySelector('.first')?.remove();
    this.toast(this.ui('goal.nowAnswer', { text: goal.text }));
  }

  private win(id: string): void {
    if (this.won.has(id)) return;
    this.won.add(id);
    const li = this.$(`[data-goal="${id}"]`);
    li.classList.add('won');
    li.querySelector('.star .vh')!.textContent = this.ui('goal.star');
    this.$('.goal').hidden = true;
    this.toast(`★ ${this.data.goals.find((g) => g.id === id)!.text}`);
    const best = store.get<Record<string, string[]>>('stars', {});
    best[this.data.id] = [...new Set([...(best[this.data.id] ?? []), id])];
    store.set('stars', best);
  }

  private toastTimer = 0;
  private toast(text: string): void {
    const box = this.$('.toast');
    box.textContent = text;
    box.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => box.classList.remove('on'), 4000);
  }

  // ── Exit ticket ─────────────────────────────────────────────────────────

  private row(form?: FormData): Row {
    const pick = (k: string) => String(form?.get(k) ?? '').trim();
    const transfer = pick('transfer');
    const goals = this.data.goals.length;
    const min = Math.min(screen.width, screen.height);
    return {
      response_id: randomId(),
      concept_id: this.data.id,
      concept_version: this.data.version,
      class_code: pick('class_code') || store.get('class', ''),
      session_id: deviceSession(),
      predict_before: this.guess,
      predict_after: pick('after'),
      transfer_answer: transfer === '' ? '' : this.data.transfer.options[Number(transfer)],
      transfer_correct: transfer === '' ? '' : Number(transfer) === this.data.transfer.correct,
      confidence: pick('confidence') === '' ? '' : Number(pick('confidence')),
      learned: pick('learned').slice(0, MAX_TEXT),
      confused: pick('confused').slice(0, MAX_TEXT),
      ...this.rec.summary(),
      challenges_done: `${this.won.size} of ${goals}${this.won.size ? `: ${[...this.won].join(', ')}` : ''}`,
      device: min < 600 ? 'phone' : min < 1000 && navigator.maxTouchPoints > 0 ? 'tablet' : 'computer',
      lang: this.data.lang,
    };
  }

  private wireTicket(): void {
    const form = this.$<HTMLFormElement>('.ticket form');
    const code = form.elements.namedItem('class_code') as HTMLInputElement;
    code.value = store.get('class', '');
    form.querySelectorAll('textarea').forEach((a) => {
      const left = form.querySelector(`[data-left=${a.name}]`)!;
      a.addEventListener('input', () => (left.textContent = this.ui('ticket.left', { n: MAX_TEXT - a.value.length })));
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.ticketSent) return;
      this.ticketSent = true;
      const data = new FormData(form);
      store.set('class', String(data.get('class_code') ?? '').trim().toUpperCase().slice(0, 12));
      data.set('class_code', store.get('class', ''));
      const row = this.row(data);
      const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
      button.disabled = true;
      const result = await queue.add(row);
      const say = this.$('.ticket .result');
      say.replaceChildren(el('p', { class: 'sent' }, this.ui(`ticket.${result}`)), ...this.feedback(row));
      if (result === 'failed') {
        this.ticketSent = false;
        button.disabled = false;
      } else form.hidden = true;
      say.focus();
    });
  }

  /** What the student sees after sending: how their idea moved, and the answer explained. */
  private feedback(row: Row): HTMLElement[] {
    const text = (tag: string) => this.data.predict.options.find((o) => o.tag === tag)?.text ?? '';
    const right = text('correct');
    const out: HTMLElement[] = [];
    if (row.predict_after) {
      const key = row.predict_after === 'correct' ? (row.predict_before === 'correct' ? 'result.kept' : 'result.changed') : 'result.not';
      out.push(el('p', {}, this.ui(key)), el('p', { class: 'answer' }, right));
    }
    if (row.transfer_answer) {
      out.push(el('p', {}, this.ui(row.transfer_correct ? 'result.transferRight' : 'result.transferWrong', { answer: this.data.transfer.options[this.data.transfer.correct] })), el('p', { class: 'answer' }, this.data.transfer.why));
    }
    return out;
  }

  /** Only when the site is set to 'class-code', and only on a device that has one. */
  private wireTelemetry(): void {
    if (siteConfig.feedback.telemetry !== 'class-code' || this.teacher) return;
    let done = false;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden || done || this.ticketSent || !this.guess || !store.get('class', '')) return;
      done = true;
      void queue.add(this.row());
    });
  }
}
customElements.define('physics-lab', PhysicsLab);
