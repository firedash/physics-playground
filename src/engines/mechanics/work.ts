import { rad } from '../../kit/format';

export const G = 9.8;
/** Work in joules: force × distance moved along the force. `angle` is between the two, in degrees. */
export const work = (force: number, distance: number, angle = 0) => (angle === 90 ? 0 : force * distance * Math.cos(rad(angle)));
/** Work needed to raise a mass at steady speed, in joules. */
export const liftWork = (mass: number, height: number) => work(mass * G, height);
/** Power in watts. */
export const power = (joules: number, seconds: number) => joules / seconds;
