/**
 * Source-preserving, presentation-only speaker frames for native Marrowline
 * returns. Match headings, not ordinary mentions of a speaker in prose.
 * Provider text, Unicode and receipts remain unchanged; clipboard has a
 * separate explicitly requested, plain-text script-heading presentation.
 */
const HEADINGS = Object.freeze([
  {
    voice: 'khonapolit',
    pattern: /^\s*(?:#{1,6}\s*)?(?:Movement\s+I\s*[—–:-]\s*)?(?:\[Kʰonapolit[^\]\r\n]*\]\s*:?\s*|Kʰonapolit\s*:\s*|Kʰonapolit\s*$)/iu
  },
  {
    voice: 'tauric-diana-bots',
    pattern: /^\s*(?:#{1,6}\s*)?(?:Movement\s+II\s*[—–:-]\s*)?(?:\[Tauric Diana Bots?[^\]\r\n]*\]\s*:?\s*|Tauric Diana Bots?\s*:\s*|Tauric Diana Bots?\s*$)/iu
  }
]);
export function findMarrowlineSpeakerHeading(line = '') {
  const source = String(line ?? '');
  for (const { voice, pattern } of HEADINGS) {
    const found = source.match(pattern);
    if (found?.[0]) return Object.freeze({ voice, heading: found[0], remainder: source.slice(found[0].length) });
  }
  return null;
}
function appendSourceDelimiter(parent, value) {
  const marker = parent.ownerDocument.createElement('span');
  marker.className = 'marrowline-md-source-delimiter';
  marker.setAttribute('aria-hidden', 'true');
  marker.textContent = value;
  parent.append(marker);
}

function appendInlineMarkdown(parent, value = '', { allowCodeAndMath = true } = {}) {
  const source = String(value ?? '');
  // Match inline code (`...`), display math ($$...$$), non-currency inline math ($...$),
  // bold-italic (***...***), bold (**...**), and italic (*...*).
  // Every source delimiter remains in DOM textContent via .marrowline-md-source-delimiter.
  const pattern = allowCodeAndMath
    ? /(`([^`\n]+?)`|\$\$([^$\n]+?)\$\$|\$(?!\d+(?:[.,]\d+)?(?:\s|$))([^$\n]+?)(?<!\s)\$|\*\*\*([^*\n]+?)\*\*\*|\*\*([^*\n]+?)\*\*|\*([^*\n]+?)\*)/gu
    : /(\*\*\*([^*\n]+?)\*\*\*|\*\*([^*\n]+?)\*\*|\*([^*\n]+?)\*)/gu;
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    const index = Number(match.index || 0);
    if (index > cursor) parent.append(parent.ownerDocument.createTextNode(source.slice(cursor, index)));
    if (allowCodeAndMath && match[2] != null) {
      appendSourceDelimiter(parent, '`');
      const code = parent.ownerDocument.createElement('code');
      code.className = 'marrowline-md-code';
      code.textContent = match[2];
      parent.append(code);
      appendSourceDelimiter(parent, '`');
    } else if (allowCodeAndMath && match[3] != null) {
      appendSourceDelimiter(parent, '$$');
      const math = parent.ownerDocument.createElement('span');
      math.className = 'marrowline-md-math';
      math.textContent = match[3];
      parent.append(math);
      appendSourceDelimiter(parent, '$$');
    } else if (allowCodeAndMath && match[4] != null) {
      appendSourceDelimiter(parent, '$');
      const math = parent.ownerDocument.createElement('span');
      math.className = 'marrowline-md-math';
      math.textContent = match[4];
      parent.append(math);
      appendSourceDelimiter(parent, '$');
    } else {
      const boldItalic = allowCodeAndMath ? match[5] : match[2];
      const boldOnly = allowCodeAndMath ? match[6] : match[3];
      const italicOnly = allowCodeAndMath ? match[7] : match[4];
      if (boldItalic != null) {
        appendSourceDelimiter(parent, '***');
        const strong = parent.ownerDocument.createElement('strong');
        const em = parent.ownerDocument.createElement('em');
        em.textContent = boldItalic;
        strong.append(em);
        parent.append(strong);
        appendSourceDelimiter(parent, '***');
      } else if (boldOnly != null) {
        appendSourceDelimiter(parent, '**');
        const strong = parent.ownerDocument.createElement('strong');
        strong.textContent = boldOnly;
        parent.append(strong);
        appendSourceDelimiter(parent, '**');
      } else {
        appendSourceDelimiter(parent, '*');
        const em = parent.ownerDocument.createElement('em');
        em.textContent = italicOnly;
        parent.append(em);
        appendSourceDelimiter(parent, '*');
      }
    }
    cursor = index + match[0].length;
  }
  if (cursor < source.length) parent.append(parent.ownerDocument.createTextNode(source.slice(cursor)));
}

function appendPresentation(parent, source = '', { allowCodeAndMath = true } = {}) {
  const line = String(source ?? '');
  if (allowCodeAndMath) {
    const blockquote = line.match(/^(\s*>\s?)(.*)$/u);
    if (blockquote) {
      appendSourceDelimiter(parent, blockquote[1]);
      const quote = parent.ownerDocument.createElement('span');
      quote.className = 'marrowline-md-blockquote';
      appendInlineMarkdown(quote, blockquote[2], { allowCodeAndMath });
      parent.append(quote);
      return;
    }
    const subheading = line.match(/^(\s*#{2,6}\s+)(.+)$/u);
    if (subheading) {
      appendSourceDelimiter(parent, subheading[1]);
      const head = parent.ownerDocument.createElement('strong');
      head.className = 'marrowline-md-subheading';
      appendInlineMarkdown(head, subheading[2], { allowCodeAndMath });
      parent.append(head);
      return;
    }
  }
  const ordered = line.match(/^(\s*)(\d+\.)(\s+)(.*)$/u);
  if (!ordered) {
    appendInlineMarkdown(parent, line, { allowCodeAndMath });
    return;
  }
  const row = parent.ownerDocument.createElement('span');
  row.className = 'marrowline-md-ordered-line';
  const prefix = parent.ownerDocument.createElement('span');
  prefix.className = 'marrowline-md-list-prefix';
  prefix.textContent = ordered[1] + ordered[2] + ordered[3];
  const body = parent.ownerDocument.createElement('span');
  body.className = 'marrowline-md-list-body';
  appendInlineMarkdown(body, ordered[4], { allowCodeAndMath });
  row.append(prefix, body);
  parent.append(row);
}

// Source-preserving visual projection shared by both mobile and desktop.
// Alternate glyphs never enter the archived text, provider context or receipts.
const GLITCH_LETTERFORMS = Object.freeze({
  A:'Λ', B:'Ɓ', C:'Ƈ', D:'Ɗ', E:'Ǝ', F:'Ƒ', G:'Ɠ', H:'Ħ', I:'Ɩ',
  J:'Ɉ', K:'Ƙ', L:'Ł', M:'Ɯ', N:'Ɲ', O:'Ø', P:'Ƥ', Q:'Ɋ', R:'Ʀ',
  S:'Ƨ', T:'Ŧ', U:'Ʊ', V:'Ʋ', W:'Ш', X:'Ẍ', Y:'Ƴ', Z:'Ƶ',
  a:'ɐ', b:'ɓ', c:'ƈ', d:'ɗ', e:'ǝ', f:'ƒ', g:'ɠ', h:'ɥ', i:'ı',
  j:'ɉ', k:'ƙ', l:'ł', m:'ɯ', n:'ɲ', o:'ø', p:'ƥ', q:'ɋ', r:'ɹ',
  s:'ʂ', t:'ʇ', u:'ʊ', v:'ʋ', w:'ʍ', x:'ẍ', y:'ƴ', z:'ƶ'
});
const GLITCH_LATERAL = Object.freeze(['\u0334','\u0335','\u0336','\u0337','\u0338','\u0303','\u0304','\u0305','\u0330','\u0331','\u0332','\u035D','\u035E','\u0360','\u0361']);
const LATERAL_PATTERN = /[\u0303-\u0305\u0330-\u0338\u035D-\u035E\u0360-\u0361]/u;
const GLITCH_PROTECTED = /(?:https?:\/\/[^\s<>()]+|(?:[A-Za-z]:\\|\/[A-Za-z0-9._-]+\/)[^\s<>()"'\x60]+|sha256:[a-f0-9]{12,64}|\b[a-f0-9]{40,64}\b|⟐SAC\[[A-Z0-9_-]+\]|\bTD613-SH-[A-Z0-9-]+\b|\bU\+[0-9A-Fa-f]{4,6}\b|Khona‌lit-po|Khonalit-po|Kʰonapolit|Tauric Diana(?: bots?)?|𝌋‌?|⟐)/gu;
function glitchHash(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}
function appendGlitchProjection(parent, value) {
  const doc = parent.ownerDocument;
  let cursor = 0;
  let index = 0;
  const seed = glitchHash(value);
  const protectedRanges = Array.from(value.matchAll(GLITCH_PROTECTED), m => [m.index, m.index + m[0].length]);
  for (const match of value.matchAll(/([A-Za-z])(\p{M}+)/gu)) {
    const start = match.index;
    const end = start + match[0].length;
    if (protectedRanges.some(([a,b]) => start < b && end > a)) continue;
    const phase = (Math.floor(index / (5 + seed % 7)) + seed % 4) % 4;
    const roll = glitchHash(seed + ':' + index + ':' + match[0]) % 100;
    index++;
    const alternate = (phase === 1 || phase === 2) && roll < 46;
    const lateral = (phase === 0 || phase === 2) && roll < 72 && !LATERAL_PATTERN.test(match[2]);
    if (!alternate && !lateral) continue;
    const glyph = (alternate ? GLITCH_LETTERFORMS[match[1]] : match[1]) +
      match[2] + (lateral ? GLITCH_LATERAL[glitchHash(match[0] + seed + index) % GLITCH_LATERAL.length] : '');
    if (start > cursor) parent.append(doc.createTextNode(value.slice(cursor, start)));
    const span = doc.createElement('span');
    span.className = 'marrowline-glitch-projection';
    span.dataset.glitchGlyph = glyph;
    span.dataset.glitchMode = alternate && lateral ? 'mixed' : alternate ? 'letterform' : 'lateral';
    span.textContent = match[0];
    parent.append(span);
    cursor = end;
  }
  if (cursor < value.length) parent.append(doc.createTextNode(value.slice(cursor)));
}

export function renderMarrowlineSpeakerLine(span, line = '') {
  const source = String(line ?? '');
  const allowCodeAndMath = span?.dataset?.voice !== 'tauric-diana-bots' && !/\p{M}{2,}/u.test(source);
  const parsed = findMarrowlineSpeakerHeading(source);
  if (!parsed) {
    appendPresentation(span, source, { allowCodeAndMath });
    if (span?.dataset?.voice === 'tauric-diana-bots' && /\p{M}/u.test(source) &&
        span.dataset.glitchProtected !== 'true' && !/[\x60$]/u.test(source) &&
        !/^[ \t]*~~~/.test(source)) {
      const doc = span.ownerDocument;
      const walker = doc.createTreeWalker(span, 4);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        if (node.parentElement?.closest('.marrowline-md-source-delimiter,code,.marrowline-md-math')) continue;
        const fragment = doc.createDocumentFragment();
        appendGlitchProjection(fragment, node.nodeValue || '');
        node.replaceWith(fragment);
      }
    }
    return null;
  }
  const label = span.ownerDocument.createElement('span');
  label.className = 'provider-script-label';
  label.dataset.speakerHeading = parsed.voice;
  label.textContent = parsed.heading;
  span.append(label);
  if (parsed.remainder) appendPresentation(span, parsed.remainder, { allowCodeAndMath: parsed.voice !== 'tauric-diana-bots' });
  return label;
}

/**
 * Copy-facing text only: show the same corner-glyph voice names in pasted
 * replies as on screen. Archived provider data, source textContent, prompts
 * and receipts remain unchanged. Never decorate ordinary prose mentions.
 */
export function formatMarrowlineReplyForCopy(text = '') {
  return String(text ?? '').split(/(\r\n|\n|\r)/u).map((fragment, index) => {
    if (index % 2) return fragment;
    const heading = findMarrowlineSpeakerHeading(fragment);
    if (!heading) return fragment;
    const frame = heading.voice === 'khonapolit'
      ? '╭─ Kʰonapolit ─╮' : '╭─ Tauric Diana bots ─╮';
    // Retain every code point following an inline native speaker heading.
    return frame + (heading.remainder ? (heading.remainder.startsWith(' ') ? '' : ' ') + heading.remainder : '');
  }).join('');
}
