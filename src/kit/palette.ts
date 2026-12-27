/**
 * Scene colours. The strong hues are the Okabe–Ito set, which stays distinct
 * for the common kinds of colour blindness. Pair every colour with a label,
 * a shape or a pattern: colour is never the only signal.
 */
export const C = {
  ink: '#16254a',
  soft: '#52607d',
  faint: '#9aa7bf',
  line: '#d5deec',
  paper: '#ffffff',
  wash: '#f1f5fb',

  blue: '#0072b2',
  sky: '#56b4e9',
  green: '#009e73',
  yellow: '#f0c832',
  orange: '#e69f00',
  red: '#d55e00',
  purple: '#a8488a',

  // things
  day: '#dcecfa',
  dayLow: '#f4f9fe',
  night: '#0f1a36',
  nightLow: '#24355f',
  ground: '#c9b08a',
  grass: '#8fb573',
  road: '#7d8798',
  water: '#a9d3ef',
  waterDeep: '#5fa6d6',
  glass: '#cfe6ee',
  metal: '#9aa5b5',
  metalDark: '#66728a',
  wood: '#c08a4f',
  woodDark: '#8a5c2c',
  copper: '#c8743a',
  brass: '#d1a93c',
  skin: '#b97a4e',
  sun: '#ffc331',

  // fixed meanings, the same in every scene
  potential: '#0072b2',
  kinetic: '#e69f00',
  thermal: '#d55e00',
  total: '#16254a',
  force: '#d55e00',
  velocity: '#009e73',
  accel: '#a8488a',
  friction: '#8a5c2c',
  north: '#d55e00',
  south: '#0072b2',
  current: '#e69f00',
  ray: '#d98200',
  hot: '#d55e00',
  cold: '#0072b2',
} as const;

/** Mix two #rrggbb colours; k = 0 gives a, k = 1 gives b. */
export function mix(a: string, b: string, k: number): string {
  const t = Math.max(0, Math.min(1, k));
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** Temperature overlay, 0 = cold to 1 = hot. */
export function heat(k: number): string {
  const stops = ['#3b6fb6', '#8fb7de', '#f0e2c0', '#f0a04b', '#d5400a'];
  const x = Math.max(0, Math.min(0.9999, k)) * (stops.length - 1);
  const i = Math.floor(x);
  return mix(stops[i], stops[i + 1], x - i);
}
