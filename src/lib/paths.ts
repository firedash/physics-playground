import type { Lang } from '../../site.config';
import { defaultLang, languages } from './content';

/** One entry per language; the default language has no prefix in the address. */
export const langPaths = () => languages.map(({ code }) => ({ params: { lang: code === defaultLang ? undefined : code }, props: { lang: code as Lang } }));
