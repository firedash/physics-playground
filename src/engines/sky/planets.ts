/** Average distance from the Sun (million km), diameter (km) and time for one round (Earth years). */
export const PLANETS = [
  { id: 'mercury', dist: 57.9, size: 4879, years: 0.2408, color: '#a39a90' },
  { id: 'venus', dist: 108.2, size: 12104, years: 0.6152, color: '#e6c989' },
  { id: 'earth', dist: 149.6, size: 12756, years: 1, color: '#4f9fe0' },
  { id: 'mars', dist: 227.9, size: 6792, years: 1.881, color: '#d0633a' },
  { id: 'jupiter', dist: 778.6, size: 142984, years: 11.86, color: '#d9a877' },
  { id: 'saturn', dist: 1433.5, size: 120536, years: 29.45, color: '#e3cb8f' },
  { id: 'uranus', dist: 2872.5, size: 51118, years: 84.02, color: '#8fd3d8' },
  { id: 'neptune', dist: 4495.1, size: 49528, years: 164.8, color: '#4f74d9' },
] as const;
export const SUN_KM = 1392700;
/** The Sun as a cricket ball 7.2 cm across. */
export const BALL_M = 0.072;
const SHRINK = BALL_M / SUN_KM; // model metres per real km
export const modelDistance = (millionKm: number) => millionKm * 1e6 * SHRINK;
export const modelSizeMm = (km: number) => km * SHRINK * 1000;
/** Turn since the start, in radians, for a planet on a circular orbit. */
export const planetAngle = (i: number, years: number) => 0.7 + i * 2.4 + (2 * Math.PI * years) / PLANETS[i].years;
