import { parse } from 'yaml';
import { siteConfig, type Lang } from '../../site.config';
import curriculumJson from '../content/curriculum.json';
import { conceptSchema, curriculumSchema, type Concept } from './schema';

const files = import.meta.glob<string>('../content/*/concepts/*.md', { eager: true, query: '?raw', import: 'default' });
const uiFiles = import.meta.glob<Record<string, string>>('../content/*/ui.json', { eager: true, import: 'default' });

export const defaultLang = siteConfig.languages[0].code as Lang;
export const curriculum = curriculumSchema.parse(curriculumJson);

function split(raw: string, path: string): { head: any; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${path}: needs a header between two --- lines`);
  return { head: parse(m[1]), body: m[2].trim() };
}

/** Text from `over` wins; anything it lacks comes from `base`. Lists are merged item by item. */
export function merge(base: any, over: any): any {
  if (over === undefined || over === null || over === '') return base;
  if (Array.isArray(base) && Array.isArray(over)) return base.map((b, i) => merge(b, over[i]));
  if (base && typeof base === 'object' && typeof over === 'object') {
    return Object.fromEntries(Object.keys(base).map((k) => [k, merge(base[k], over[k])]));
  }
  return over;
}

const cache = new Map<string, Concept>();

export function getConcept(id: string, lang: Lang = defaultLang): Concept {
  const key = `${lang}/${id}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const basePath = `../content/${defaultLang}/concepts/${id}.md`;
  if (!files[basePath]) throw new Error(`No concept file ${basePath}`);
  let { head, body } = split(files[basePath], basePath);
  const path = `../content/${lang}/concepts/${id}.md`;
  if (lang !== defaultLang && files[path]) {
    const own = split(files[path], path);
    head = merge(head, own.head);
    body = own.body || body;
  }
  const parsed = conceptSchema.safeParse(head);
  if (!parsed.success) {
    throw new Error(`${path}\n${parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`);
  }
  if (parsed.data.id !== id) throw new Error(`${path}: id is "${parsed.data.id}" but the file name says "${id}"`);
  const out = { ...parsed.data, body };
  cache.set(key, out);
  return out;
}

export const isTranslated = (id: string, lang: Lang) => lang === defaultLang || `../content/${lang}/concepts/${id}.md` in files;

/** Concepts that have a file, in class order. */
export const conceptIds: string[] = curriculum.classes
  .flatMap((c) => c.chapters.flatMap((ch) => ch.concepts))
  .filter((id) => `../content/${defaultLang}/concepts/${id}.md` in files);

export const allListedIds: string[] = curriculum.classes.flatMap((c) => c.chapters.flatMap((ch) => ch.concepts));

export function uiStrings(lang: Lang): Record<string, string> {
  return { ...uiFiles[`../content/${defaultLang}/ui.json`], ...uiFiles[`../content/${lang}/ui.json`] };
}

export type U = (key: string, vars?: Record<string, string | number>) => string;
export function useUi(lang: Lang): U {
  const table = uiStrings(lang);
  return (key, vars) => {
    const raw = table[key];
    if (raw === undefined) throw new Error(`ui.json has no "${key}"`);
    return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : raw;
  };
}

/** Neighbours along the strand. */
export function neighbours(id: string): { prev?: string; next?: string } {
  const own = getConcept(id);
  const strand = curriculum.strands.find((s) => s.id === own.strand);
  const known = (x?: string) => (x && conceptIds.includes(x) ? x : undefined);
  const list = (strand?.concepts ?? []).filter((x) => conceptIds.includes(x));
  const i = list.indexOf(id);
  return { prev: known(own.prev) ?? list[i - 1], next: known(own.next) ?? list[i + 1] };
}

// ── Addresses ──────────────────────────────────────────────────────────────
const root = import.meta.env.BASE_URL.replace(/\/$/, '');
export const asset = (path: string) => `${root}/${path}`;
/** Page address in a language. The default language has no prefix. */
export const url = (lang: Lang, path = '') => `${root}/${lang === defaultLang ? '' : `${lang}/`}${path ? `${path}/` : ''}`;
export const languages = siteConfig.languages as { code: Lang; name: string }[];
