/** localStorage that never throws (private mode, full disk, blocked storage). */
export const store = {
  get<V>(key: string, fallback: V): V {
    try {
      const raw = localStorage.getItem(`pil:${key}`);
      return raw === null ? fallback : (JSON.parse(raw) as V);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): boolean {
    try {
      localStorage.setItem(`pil:${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};

export function randomId(): string {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

/** Random per-device id. It says nothing about who the student is. */
export function deviceSession(): string {
  let id = store.get('session', '');
  if (!id) {
    id = randomId();
    store.set('session', id);
  }
  return id;
}
