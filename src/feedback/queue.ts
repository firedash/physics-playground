import { MAX_ROWS, type FeedbackAdapter, type Row } from './types';

export interface Storage {
  get<V>(key: string, fallback: V): V;
  set(key: string, value: unknown): boolean;
}
/** Tickets made while no Sheet was set up. Students were told these stay on the device, so they are never sent. */
const KEPT = 'queue';
const OUTBOX = 'outbox';
const LIMIT = 100;

export type SendResult = 'sent' | 'queued' | 'kept' | 'failed';

/** Rows wait on the device until the adapter confirms them, so a ticket sent offline arrives later. */
export class FeedbackQueue {
  private busy: Promise<void> | null = null;
  private key: string;
  constructor(private store: Storage, private adapter: FeedbackAdapter | null) {
    this.key = adapter ? OUTBOX : KEPT;
  }

  get waiting(): Row[] {
    return this.store.get<Row[]>(this.key, []);
  }

  /**
   * 'sent'   the backend confirmed it
   * 'queued' waiting for a connection
   * 'kept'   no backend is set up; the answer stays here
   * 'failed' the device refused to store it and it was not sent
   */
  async add(row: Row): Promise<SendResult> {
    const stored = this.store.set(this.key, [...this.waiting, row].slice(-LIMIT));
    if (!this.adapter) return stored ? 'kept' : 'failed';
    if (!stored) {
      const ok = await this.adapter.send([row]).catch(() => false);
      return ok ? 'sent' : 'failed';
    }
    await this.flush();
    return this.waiting.some((r) => r.response_id === row.response_id) ? 'queued' : 'sent';
  }

  /** Post everything waiting. Safe to call at any time; overlapping calls share one run. */
  async flush(): Promise<void> {
    if (this.busy) await this.busy;
    this.busy = this.run().finally(() => (this.busy = null));
    return this.busy;
  }

  private async run(): Promise<void> {
    if (!this.adapter) return;
    for (;;) {
      const batch = this.waiting.slice(0, MAX_ROWS);
      if (!batch.length) return;
      const ok = await this.adapter.send(batch).catch(() => false);
      if (!ok) return;
      const sent = new Set(batch.map((r) => r.response_id));
      this.store.set(this.key, this.waiting.filter((r) => !sent.has(r.response_id)));
    }
  }
}
