type Attrs = Record<string, string | number | boolean | undefined | ((e: any) => void)>;

/** Tiny element builder. Text is always set as text, never as HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === 'function') e.addEventListener(k.replace(/^on/, ''), v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  e.append(...kids);
  return e;
}

/** `v_x` and `E_{pot}` become subscripts; `x^2` style powers use real superscript characters instead. */
export function formula(src: string): DocumentFragment {
  const f = document.createDocumentFragment();
  const re = /_(?:\{([^}]+)\}|([\p{L}\p{N}]))/gu;
  let at = 0;
  for (const m of src.matchAll(re)) {
    f.append(src.slice(at, m.index));
    f.append(el('sub', {}, m[1] ?? m[2]));
    at = m.index + m[0].length;
  }
  f.append(src.slice(at));
  return f;
}
