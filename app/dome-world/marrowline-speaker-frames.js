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

export function renderMarrowlineSpeakerLine(span, line = '') {
  const source = String(line ?? '');
  const allowCodeAndMath = span?.dataset?.voice !== 'tauric-diana-bots' && !/\p{M}{2,}/u.test(source);
  const parsed = findMarrowlineSpeakerHeading(source);
  if (!parsed) {
    appendPresentation(span, source, { allowCodeAndMath });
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
