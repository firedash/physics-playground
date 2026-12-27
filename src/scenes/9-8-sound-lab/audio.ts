import type { P, S } from './model';
import { MYSTERY, SPEED } from './model';

/** Loudest gain ever sent to the speaker. */
export const CAP = 0.08;

let ctx: AudioContext | null = null;
let osc: OscillatorNode;
let gain: GainNode;
let lastClap = -1;

/** One short click or ping, at a real delay from now. */
function blip(freq: number, level: number, delay: number): void {
  const at = ctx!.currentTime + delay;
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(level * CAP, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
  o.connect(g).connect(ctx!.destination);
  o.start(at);
  o.stop(at + 0.06);
}

/** What should be heard now: a frequency and a level from 0 to 1. */
export function toneFor(s: S, p: P): { freq: number; level: number } {
  if (p.view === 'wave') return { freq: p.freq, level: p.amp };
  if (p.view === 'jar') return { freq: 900, level: s.air * Math.max(0, 1 - (s.t % 0.5) * 2.2) };
  if (p.view === 'tone') return { freq: p.play === 'mine' ? p.tune : MYSTERY[s.round % MYSTERY.length], level: 0.7 };
  return { freq: 440, level: 0 };
}

/**
 * Called once a frame. Nothing is created until the student switches the sound on,
 * and the device is put to sleep whenever the scene is paused, hidden or switched off.
 */
export function effects(s: S, p: P, { playing }: { playing: boolean }): void {
  if (!playing || !p.sound) {
    if (ctx?.state === 'running') {
      gain.gain.value = 0;
      void ctx.suspend();
    }
    return;
  }
  if (!ctx) {
    ctx = new AudioContext();
    osc = ctx.createOscillator();
    gain = ctx.createGain();
    gain.gain.value = 0;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  const { freq, level } = toneFor(s, p);
  osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.01);
  gain.gain.setTargetAtTime(CAP * Math.min(1, Math.max(0, level)), ctx.currentTime, 0.02);
  // The clap and its echo are heard at their real spacing, though the picture is slowed down.
  if (p.view === 'echo' && s.clap !== lastClap && s.t > 0.15) {
    lastClap = s.clap;
    const cliff = p.place === 'cliff';
    const wait = cliff ? (2 * p.dist) / SPEED.air : (2 * p.depth) / SPEED.sea;
    blip(cliff ? 1400 : 1000, 1, 0);
    blip(cliff ? 1400 : 1000, 0.5, wait);
  }
}
