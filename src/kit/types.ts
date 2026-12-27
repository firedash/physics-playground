import type { Pen } from './pen';

export type ParamValue = number | string | boolean;
export type Params = Record<string, ParamValue>;
/** Looks up student-facing text. Scene code never contains words itself. */
export type T = (key: string, vars?: Record<string, string | number>) => string;

interface ControlBase<P> {
  /** Hide the control unless this returns true, e.g. for one view only. */
  when?: (p: P) => boolean;
  /** Only offered in teacher mode. */
  teacherOnly?: boolean;
}
export interface RangeControl<P> extends ControlBase<P> {
  type: 'range';
  key: string;
  min: number;
  max: number;
  step: number;
  /** SI symbol shown after the value. */
  unit?: string;
  /** Decimal places in the value; worked out from `step` if left out. */
  digits?: number;
  /** Show the value even when "Show numbers" is off. */
  always?: boolean;
}
export interface ChoiceControl<P> extends ControlBase<P> {
  type: 'choice';
  key: string;
  /** Option values. Their words are the strings `c.<key>.<option>`. */
  options: string[];
}
export interface SwitchControl<P> extends ControlBase<P> {
  type: 'switch';
  key: string;
  /** Overlays are shown as small chips under the scene, not among the main controls. */
  overlay?: boolean;
}
export interface ButtonControl<P> extends ControlBase<P> {
  type: 'button';
  /** Runs `actions[key]`. If the scene is paused it starts playing, so the result shows. */
  key: string;
  /** True for a button that only notes or clears something, and must not start a paused scene. */
  still?: boolean;
}
export type Control<P> = RangeControl<P> | ChoiceControl<P> | SwitchControl<P> | ButtonControl<P>;

export interface Readout {
  label: string;
  value: number | string;
  unit?: string;
  digits?: number;
  /** Show even when "Show numbers" is off. */
  always?: boolean;
  color?: string;
}

/** Something on the canvas that can be dragged, nudged with arrow keys, or tapped. */
export interface Handle {
  id: string;
  /** Centre, in scene pixels. */
  x: number;
  y: number;
  /** Spoken name, from the strings file. */
  label: string;
  /** Spoken value, such as "4 m". */
  value?: string;
  /** Touch radius in scene pixels (never drawn under 44 CSS px across). */
  r?: number;
  drag?: (x: number, y: number) => void;
  /** Called when the drag or key press ends. */
  drop?: () => void;
  /** Scene pixels moved per arrow-key press. Default 6. */
  step?: number;
  tap?: () => void;
  /** Hide the grip ring when the drawing already shows that it can be moved. */
  bare?: boolean;
}

/** What scene callbacks can do to the running scene. */
export interface Api<P> {
  /** Change a control's value exactly as the student would. */
  set: (key: keyof P & string, value: ParamValue) => void;
  /** Free-form memory that survives resets, for challenges that compare runs. */
  mem: Record<string, any>;
}

export interface ViewInfo {
  t: T;
  /** Whether "Show numbers" is on. */
  numbers: boolean;
  teacher: boolean;
  /** Seconds of play time, for purely decorative motion such as light moving along a ray. */
  clock: number;
  playing: boolean;
}

export interface Preset<P, S> {
  params?: Partial<P>;
  /** Run the model this many seconds before showing it. */
  run?: number;
  /** Or run until this is true (at most 60 s of model time). */
  until?: (s: S, p: P) => boolean;
  /** Adjust the state directly after `params` are set and before running. */
  setup?: (s: S, p: P) => void;
  /** Keep playing afterwards. Default false: the scene pauses on the moment described. */
  play?: boolean;
}

export interface Scene<P extends Params = any, S = any> {
  id: string;
  /** Scene size in its own pixels. 360 wide always; the stage scales it to fit. */
  height: number | ((p: P) => number);
  /** Starting value of every parameter. Include `view` if the scene has views. */
  defaults: P;
  /** Tabs above the scene. Their words are `view.<name>`. */
  views?: string[];
  controls: Control<P>[];
  /** Physics step in seconds. Default 1/240. */
  dt?: number;
  init: (p: P, mem: Record<string, any>) => S;
  step?: (s: S, p: P, dt: number, mem: Record<string, any>) => void;
  /** Handle a control change without restarting. Return true if handled; otherwise `init` runs again. */
  change?: (s: S, p: P, key: string, mem: Record<string, any>) => boolean | void;
  draw: (g: Pen, s: S, p: P, v: ViewInfo) => void;
  handles?: (s: S, p: P, api: Api<P>, t: T) => Handle[];
  actions?: Record<string, (s: S, p: P, api: Api<P>) => void>;
  readouts?: (s: S, p: P, t: T) => Readout[];
  /** Live formulas. `_x` or `_{xy}` makes a subscript. Symbols and numbers only. */
  formulas?: (s: S, p: P, t: T) => string[];
  /** One sentence on what the scene shows right now, for screen readers. */
  describe: (s: S, p: P, t: T) => string;
  presets: Record<string, Preset<P, S>>;
  /** True once the goal is met. Checked every frame, only after the student has touched something. */
  challenges: Record<string, (s: S, p: P, mem: Record<string, any>) => boolean>;
  /** Runs once a frame in the browser, for sound. `stop` is true when the scene is paused or hidden. */
  effects?: (s: S, p: P, info: { playing: boolean }) => void;
}

/** Identity function that gives a scene file full type checking. */
export function defineScene<P extends Params, S>(scene: Scene<P, S>): Scene<P, S> {
  return scene;
}
