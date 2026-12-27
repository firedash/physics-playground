/** One row in the Sheet. Nothing here identifies the student. */
export interface Row {
  response_id: string;
  concept_id: string;
  concept_version: number;
  class_code: string;
  session_id: string;
  predict_before: string;
  predict_after: string;
  transfer_answer: string;
  transfer_correct: boolean | '';
  confidence: number | '';
  learned: string;
  confused: string;
  seconds_active: number;
  controls_used: string;
  presets_used: number;
  resets: number;
  challenges_done: string;
  device: 'phone' | 'tablet' | 'computer';
  lang: string;
}

/**
 * The only thing the rest of the site knows about the backend. To move to
 * another service, write one new file with this method and change index.ts.
 */
export interface FeedbackAdapter {
  /** Resolves true once the rows are safely stored; false or a throw means "try again later". */
  send(rows: Row[]): Promise<boolean>;
}
export const MAX_ROWS = 20;
export const MAX_TEXT = 280;
