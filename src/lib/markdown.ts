import katex from 'katex';
import { Marked } from 'marked';

/**
 * Markdown for explainers, with two extras:
 *   $E_k = \frac12 mv^2$          a formula, turned into MathML at build time
 *   [See the top](#show:top)      a "Show me" button that runs the preset `top`
 */
const md = new Marked({
  extensions: [
    {
      name: 'math',
      level: 'inline',
      start: (src: string) => src.indexOf('$'),
      tokenizer(src: string) {
        const m = /^\$([^$\n]+)\$/.exec(src);
        return m ? { type: 'math', raw: m[0], tex: m[1] } : undefined;
      },
      renderer: (tok) => katex.renderToString(tok.tex as string, { output: 'mathml', throwOnError: true }),
    },
  ],
  renderer: {
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const show = /^#show:([a-z0-9-]+)$/.exec(href);
      if (show) return `<button type="button" class="show" data-show="${show[1]}">${text}</button>`;
      return `<a href="${href.replace(/"/g, '&quot;')}">${text}</a>`;
    },
  },
});

/** "Show me" buttons at the end of a paragraph go on a line of their own. */
export const renderBody = (body: string): string =>
  md.parse(body, { async: false }).replace(/((?:\s*<button type="button" class="show"[^>]*>[^<]*<\/button>)+)\s*<\/p>/g, '</p>\n<p class="shows">$1</p>');
/** For short strings: same syntax, no paragraph wrapper. */
export const renderInline = (s: string): string => md.parseInline(s, { async: false });

/** Preset names used by the "Show me" buttons of an explainer. */
export const showNames = (body: string): string[] => [...body.matchAll(/\]\(#show:([a-z0-9-]+)\)/g)].map((m) => m[1]);

/** Words a student reads: button labels and formulas are not counted. */
export function wordCount(body: string): number {
  const text = body
    .replace(/\[[^\]]*\]\(#show:[^)]*\)/g, ' ')
    .replace(/\$[^$]+\$/g, ' ')
    .replace(/[*_#>]/g, '');
  return (text.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}’'.-]*/gu) ?? []).length;
}
