import type { FeedbackAdapter, Row } from './types';

export function appsScriptAdapter(endpoint: string, key: string): FeedbackAdapter {
  return {
    async send(rows: Row[]): Promise<boolean> {
      const request: RequestInit = {
        method: 'POST',
        // text/plain keeps this a simple request, so the browser sends no CORS preflight.
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ key, schema: 1, rows }),
      };
      let res: Response;
      try {
        res = await fetch(endpoint, request);
      } catch (err) {
        if (!navigator.onLine) throw err;
        // The reply could not be read across origins. Send blind: if the first try did
        // arrive, the summary tab drops the repeat by its response_id.
        await fetch(endpoint, { ...request, mode: 'no-cors' });
        return true;
      }
      if (!res.ok) return false;
      // The script answers 200 even when it refuses a write, so read the body.
      const reply = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      return reply?.ok === true;
    },
  };
}
