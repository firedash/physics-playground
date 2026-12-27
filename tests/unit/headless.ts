import { getConcept } from '../../src/lib/content';
import { Runner, makeT } from '../../src/kit/runner';
import type { Params, Scene } from '../../src/kit/types';

/** A running scene with its real English text and no browser. Throws if a text key is missing. */
export function headless<P extends Params, S>(scene: Scene<P, S>): Runner<P, S> {
  return new Runner(
    scene,
    makeT(getConcept(scene.id).strings, (key) => {
      throw new Error(`${scene.id}: no text for "${key}"`);
    }),
  );
}

/** Canvas stand-in that accepts any call, and complains about coordinates that are not numbers. */
export function fakeCanvas(): CanvasRenderingContext2D {
  const gradient = { addColorStop() {} };
  const store: Record<string, unknown> = { globalAlpha: 1 };
  return new Proxy(store, {
    get(_, key: string) {
      if (key in store) return store[key];
      if (key === 'measureText') return (s: string) => ({ width: s.length * 6 });
      if (key.startsWith('create')) return () => gradient;
      return (...args: unknown[]) => {
        for (const a of args) if (typeof a === 'number' && !Number.isFinite(a)) throw new Error(`${key}(${args.join(', ')})`);
      };
    },
    set(_, key: string, value) {
      store[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}
