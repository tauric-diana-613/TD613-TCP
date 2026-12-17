/**
 * ◆ SUCCESSOR · Safe DOM, Literal Replacement, JSON Serialization & SVG Sanitization (`TSFT-03`, `TSFT-04`)
 *
 * Zero-dependency browser + Node utilities enforcing:
 *   - Safe HTML/text encoding (never raw interpolated HTML strings)
 *   - Literal string replacement immune to JS `String.prototype.replace` `$$` / `$&` special patterns
 *   - Safe inline `<script>` JSON serialization escaping `<`, `>`, `&`, U+2028, U+2029
 *   - Static SVG sanitization stripping `<script>`, `<foreignObject>`, `<iframe>`, event handlers, and remote URIs
 */

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => (
    ch === '&' ? '&amp;' :
    ch === '<' ? '&lt;' :
    ch === '>' ? '&gt;' :
    ch === '"' ? '&quot;' : '&#39;'
  ));
}

export function serializeSafeInlineJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Exact literal replacement of the first `needle` occurrence without JS `$` pattern expansion. */
export function safeLiteralReplace(haystack, needle, replacement) {
  const idx = haystack.indexOf(needle);
  if (idx < 0) throw new Error(`LITERAL_NEEDLE_NOT_FOUND:${needle}`);
  return haystack.slice(0, idx) + replacement + haystack.slice(idx + needle.length);
}

/** Strips active/remote constructs from an SVG markup string before injecting into a container. */
export function sanitizeSvgMarkup(rawSvg) {
  const str = String(rawSvg || '');
  return str
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*(?:"(?:javascript:|https?:|data:text\/html)[^"]*"|'(?:javascript:|https?:|data:text\/html)[^']*')/gi, '');
}

/** Safe DOM element factory: text/attrs/children without innerHTML interpolation. */
export function domEl(tag, attrs = null, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'className') node.className = String(v);
      else if (k === 'textContent') node.textContent = String(v);
      else if (k === 'dataset' && typeof v === 'object') {
        for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
      } else node.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const ch of children) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
  }
  return node;
}

export function clearEl(node) {
  if (!node) return;
  while (node.firstChild) node.removeChild(node.firstChild);
}
