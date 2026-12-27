import { siteConfig } from '../../site.config';
import { store } from '../kit/store';
import { appsScriptAdapter } from './apps-script';
import { FeedbackQueue } from './queue';

const { endpoint, key } = siteConfig.feedback;
export const queue = new FeedbackQueue(store, endpoint ? appsScriptAdapter(endpoint, key) : null);

/** Try waiting tickets now and whenever the connection comes back. */
export function startQueue(): void {
  void queue.flush();
  addEventListener('online', () => void queue.flush());
}
export type { Row } from './types';
export { MAX_TEXT } from './types';
