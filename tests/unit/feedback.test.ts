import { afterEach, describe, expect, it, vi } from 'vitest';
import { appsScriptAdapter } from '../../src/feedback/apps-script';
import { FeedbackQueue } from '../../src/feedback/queue';
import type { Row } from '../../src/feedback/types';

const memory = (full = false) => {
  const m = new Map<string, string>();
  return { get: <V,>(k: string, d: V): V => (m.has(k) ? JSON.parse(m.get(k)!) : d), set: (k: string, v: unknown) => !full && !!m.set(k, JSON.stringify(v)) };
};
const row = (id: string) => ({ response_id: id }) as Row;

describe('ticket queue', () => {
  it('sends at once when online', async () => {
    const send = vi.fn(async () => true);
    const q = new FeedbackQueue(memory(), { send });
    expect(await q.add(row('a'))).toBe('sent');
    expect(q.waiting).toEqual([]);
  });

  it('keeps a ticket made offline and sends it later', async () => {
    let online = false;
    const got: string[] = [];
    const q = new FeedbackQueue(memory(), {
      send: async (rows) => {
        if (!online) throw new TypeError('offline');
        got.push(...rows.map((r) => r.response_id));
        return true;
      },
    });
    expect(await q.add(row('a'))).toBe('queued');
    expect(await q.add(row('b'))).toBe('queued');
    online = true;
    await q.flush();
    expect(got).toEqual(['a', 'b']);
    expect(q.waiting).toEqual([]);
  });

  it('sends in batches of 20 and never twice when calls overlap', async () => {
    const store = memory();
    store.set('outbox', Array.from({ length: 45 }, (_, i) => row(`r${i}`)));
    const sizes: number[] = [];
    const q = new FeedbackQueue(store, { send: async (r) => (await new Promise((ok) => setTimeout(ok, 2)), sizes.push(r.length), true) });
    await Promise.all([q.flush(), q.flush(), q.flush()]);
    expect(sizes).toEqual([20, 20, 5]);
  });

  it('never sends tickets that were promised to stay on the device', async () => {
    const store = memory();
    expect(await new FeedbackQueue(store, null).add(row('private'))).toBe('kept');
    const got: string[] = [];
    const q = new FeedbackQueue(store, { send: async (rows) => (got.push(...rows.map((r) => r.response_id)), true) });
    await q.flush();
    expect(await q.add(row('later'))).toBe('sent');
    expect(got).toEqual(['later']);
  });

  it('keeps answers on the device when no backend is set, and says so when it cannot', async () => {
    expect(await new FeedbackQueue(memory(), null).add(row('a'))).toBe('kept');
    expect(await new FeedbackQueue(memory(true), null).add(row('a'))).toBe('failed');
    expect(await new FeedbackQueue(memory(true), { send: async () => true }).add(row('a'))).toBe('sent');
  });
});

describe('Apps Script adapter', () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (body: unknown, status = 200) => vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify(body), { status }));

  it('posts text/plain with the key and schema, and trusts the body, not the status', async () => {
    const ok = reply({ ok: true, saved: 1 });
    vi.stubGlobal('fetch', ok);
    expect(await appsScriptAdapter('https://x', 'k').send([row('a')])).toBe(true);
    const init = ok.mock.calls[0][1];
    expect((init.headers as any)['Content-Type']).toMatch(/^text\/plain/);
    expect(JSON.parse(init.body as string)).toEqual({ key: 'k', schema: 1, rows: [{ response_id: 'a' }] });
    vi.stubGlobal('fetch', reply({ ok: false }));
    expect(await appsScriptAdapter('https://x', 'k').send([row('a')])).toBe(false);
  });

  it('falls back to a blind send if the reply cannot be read, but not when offline', async () => {
    const f = vi.fn(async (_u: string, init: RequestInit) => {
      if (init.mode === 'no-cors') return new Response(null);
      throw new TypeError('CORS');
    });
    vi.stubGlobal('fetch', f);
    vi.stubGlobal('navigator', { onLine: true });
    expect(await appsScriptAdapter('https://x', 'k').send([row('a')])).toBe(true);
    expect(f).toHaveBeenCalledTimes(2);
    vi.stubGlobal('navigator', { onLine: false });
    await expect(appsScriptAdapter('https://x', 'k').send([row('a')])).rejects.toThrow();
  });
});
