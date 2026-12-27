import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const str = z.string().trim().min(1);

const ask = z.union([
  z.strictObject({ question: str, options: z.array(str).min(2).max(5), correct: z.int().min(0) }).refine((a) => a.correct < a.options.length, 'correct must point at an option'),
  z.strictObject({ question: str, answer: z.number(), tolerance: z.number().min(0), unit: z.string().optional() }),
]);
const sort = z
  .strictObject({
    prompt: str.optional(),
    bins: z.array(z.strictObject({ id: slug, text: str })).min(2).max(4),
    items: z.array(z.strictObject({ text: str, bin: slug })).min(3).max(12),
    maxMistakes: z.int().min(0).optional(),
  })
  .refine((s) => s.items.every((i) => s.bins.some((b) => b.id === i.bin)), 'every item needs a bin that exists');

/** One concept file. A mistake here stops the build with a message naming the field. */
export const conceptSchema = z.strictObject({
  id: slug,
  /** Raise by one after every tuning change. */
  version: z.int().min(1),
  class: z.int().min(6).max(10),
  strand: slug,
  /** 1 describe, 2 measure, 3 calculate */
  level: z.int().min(1).max(3),
  /** Shown as an extra; the chapter link is not confirmed. */
  optional: z.boolean().default(false),
  ncert: z.strictObject({
    textbook: str,
    chapter: z.int().min(1),
    chapterTitle: str,
    /** For the teacher to fill in. Never guessed. */
    activity: z.string().default(''),
  }),
  title: str,
  bigQuestion: str,
  targetIntuition: str,
  /** What the scene leaves out or simplifies, in one or two sentences. */
  simplified: str,
  phet: z.strictObject({ title: str, slug: slug }).optional(),
  /** Tag → teacher note: how the wrong idea sounds and what in the scene confronts it. */
  misconceptions: z.record(slug, str),
  predict: z.strictObject({
    question: str,
    options: z.array(z.strictObject({ text: str, tag: slug })).min(3).max(4),
  }),
  tryThis: z.array(str).min(2).max(3),
  challenges: z
    .array(z.strictObject({ id: slug, text: str, hint: str, ask: ask.optional(), sort: sort.optional(), order: z.strictObject({ prompt: str.optional(), items: z.array(str).min(3).max(9) }).optional() }))
    .min(2)
    .max(4),
  exitTicket: z.strictObject({
    transfer: z.strictObject({ question: str, options: z.array(str).min(3).max(4), correct: z.int().min(0).max(3), why: str }),
  }),
  discussion: z.array(str).length(3),
  /** Override the strand's neighbours, e.g. at the start of a strand that grows out of another. */
  prev: slug.optional(),
  next: slug.optional(),
  /** Every word the scene itself shows or speaks. */
  strings: z.record(z.string(), z.string()),
});
export type Concept = z.infer<typeof conceptSchema> & { body: string };

export const curriculumSchema = z.strictObject({
  classes: z.array(
    z.strictObject({
      class: z.int(),
      textbook: str,
      chapters: z.array(z.strictObject({ chapter: z.int(), title: str, concepts: z.array(slug).min(1) })),
    }),
  ),
  /** The order of concepts inside a strand sets the "one step back, one step forward" links. */
  strands: z.array(z.strictObject({ id: slug, concepts: z.array(slug) })),
});
export type Curriculum = z.infer<typeof curriculumSchema>;
