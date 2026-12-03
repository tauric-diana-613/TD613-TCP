/**
 * 𝌋 Vixen · THE BIAS GRAIN — Operative Seam Mount & Thread Passageway (v1).
 *
 * Consumes Opus's preserved second-edition engine (`vixen-bias-grain.mjs`)
 * without altering its earned mathematics, and makes every thread an operable
 * passageway into the exact original manuscript occurrences from which it was woven.
 *
 * Governance & authority invariants:
 *   - Binds strictly to Salon's authoritative Work selections, manifestation
 *     selections (`source_file_id`), and encounter order (`A_B` / `B_A`).
 *   - Keeps its own lexical positional tolerance control (`τ_lex`, 4..72),
 *     never borrowing or mutating the Salon's Five-Clock Vernier lag (`vs-slider`).
 *   - Verbatim provenance only: zero invented quotations, zero semantic similarity
 *     substitution, zero corpus mutation.
 *   - Reversible mount: detaches cleanly without affecting Salon custody or clocks.
 *   - empirical_credit: 0 · release_authority: false · human_closure: RESERVED.
 */

import {
  BIAS_GRAIN_CONTRACT,
  buildGrainCorpus,
  composeBiasGrain
} from './vixen-bias-grain.mjs';
import {
  loadExperimentAShard,
  slicePassageUtf8Safe
} from './corpus-experiment-a.mjs';

export const BIAS_GRAIN_LOOM_CONTRACT = Object.freeze({
  schema: 'td613.vixen.bias-grain-loom/v1',
  predecessor_engine: BIAS_GRAIN_CONTRACT.schema,
  reversibility: 'DETACHABLE_SEAM_MOUNT_ZERO_SOURCE_MUTATION',
  tolerance_authority: 'LEXICAL_POSITIONAL_TOLERANCE_TAU_LEX_DISTINCT_FROM_FIVE_CLOCKS',
  passage_provenance: 'EXACT_LEXICAL_OCCURRENCE_NO_SYNTHETIC_QUOTES_NO_SEMANTIC_SUBSTITUTION',
  clock_owner: 'NONE_RENDER_ON_CHANGE',
  mutates_source_corpus: false,
  empirical_credit: 0,
  release_authority: false,
  human_closure: 'RESERVED'
});

const PHI = (1 + Math.sqrt(5)) / 2;

// Exact stopword mirror of vixen-bias-grain.mjs v1 so retained-token indices stay 1:1.
const STOP_V1 = new Set((
  'about above after again against also among another because been before being below between both cannot could does doing down during each either every from further have having here hers herself himself however into itself just like more most much must neither once only other ought ours ourselves over same should since some such than that their theirs them themselves then there these they this those through thus under until upon very what when where whether which while whom whose will with within without would your yours yourself also using used use uses based example examples figure table section page pages chapter thus therefore within may might can one two three first second third new well many way ways make makes made need needs provide provides provided allow allows given include includes including following https http www com org html'
).split(/\s+/));

const r2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * Mask stripped regions with equal-length spaces so every retained token's
 * UTF-16 character span [startChar, endChar) points directly into the unmodified
 * original `text_body`, while yielding the exact same retained-token stream as
 * `vixen-bias-grain.mjs` v1.
 */
export function indexRetainedTokenSpans(rawText) {
  const raw = String(rawText || '');
  const masked = raw
    .replace(/```[\s\S]*?```/g, (m) => ' '.repeat(m.length))
    .replace(/https?:\/\/\S+/gi, (m) => ' '.repeat(m.length))
    .replace(/[#*_`>\[\]()\\|]/g, ' ');

  // Precompute newline offsets for O(log L) 1-based line lookup.
  const lineStarts = [0];
  for (let i = 0; i < raw.length; i++) {
    if (raw.charCodeAt(i) === 10) lineStarts.push(i + 1);
  }
  const lineOf = (offset) => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lineStarts[mid] <= offset) lo = mid + 1;
      else hi = mid - 1;
    }
    return hi + 1;
  };

  const re = /[A-Za-z][A-Za-z-]{3,}[A-Za-z]/g;
  const spans = [];
  let m;
  while ((m = re.exec(masked))) {
    const term = m[0].toLowerCase();
    if (STOP_V1.has(term)) continue;
    spans.push({
      term,
      startChar: m.index,
      endChar: m.index + m[0].length,
      surface: raw.slice(m.index, m.index + m[0].length),
      line: lineOf(m.index)
    });
  }

  const totalTokens = Math.max(1, spans.length);
  const byTerm = new Map();
  for (let i = 0; i < spans.length; i++) {
    const sp = spans[i];
    sp.tokenIndex = i;
    sp.normPos = i / totalTokens;
    sp.charRatio = raw.length ? sp.startChar / raw.length : 0;
    let arr = byTerm.get(sp.term);
    if (!arr) byTerm.set(sp.term, (arr = []));
    arr.push(sp);
  }

  return {
    totalTokens: spans.length,
    charLength: raw.length,
    lineCount: lineStarts.length,
    byTerm
  };
}

function formatManifestationEdition(rec) {
  const isPdf = String(rec?.format || rec?.media_type || rec?.original_filename || '').toLowerCase().includes('pdf');
  return isPdf
    ? 'Extracted PDF text derivative (original binary .pdf held)'
    : 'Authentic Markdown (.md)';
}

function buildExcerptWindow(rawText, occ, contextChars = 115) {
  if (!occ || typeof rawText !== 'string') return null;
  let winStart = Math.max(0, occ.startChar - contextChars);
  let winEnd = Math.min(rawText.length, occ.endChar + contextChars);
  if (winStart > 0) {
    const sp = rawText.indexOf(' ', winStart);
    if (sp !== -1 && sp < occ.startChar) winStart = sp + 1;
  }
  if (winEnd < rawText.length) {
    const sp = rawText.lastIndexOf(' ', winEnd);
    if (sp > occ.endChar) winEnd = sp;
  }
  // Keep UTF-16 surrogate boundaries intact.
  if (winStart > 0 && (rawText.charCodeAt(winStart) & 0xFC00) === 0xDC00) winStart++;
  if (winEnd < rawText.length && (rawText.charCodeAt(winEnd - 1) & 0xFC00) === 0xD800) winEnd--;
  const before = rawText.slice(winStart, occ.startChar).replace(/\s+/g, ' ');
  const hit = rawText.slice(occ.startChar, occ.endChar);
  const after = rawText.slice(occ.endChar, winEnd).replace(/\s+/g, ' ');
  return {
    before: (winStart > 0 ? '…' : '') + before,
    hit,
    after: after + (winEnd < rawText.length ? '…' : ''),
    windowStart: winStart,
    windowEnd: winEnd,
    startChar: occ.startChar,
    endChar: occ.endChar,
    line: occ.line,
    tokenIndex: occ.tokenIndex,
    normPos: occ.normPos,
    charRatio: occ.charRatio
  };
}

function pickNearestOccurrence(occurrences, targetNormPos) {
  if (!occurrences?.length) return { index: -1, occ: null };
  let bestIdx = 0;
  let bestDist = Math.abs(occurrences[0].normPos - targetNormPos);
  for (let i = 1; i < occurrences.length; i++) {
    const d = Math.abs(occurrences[i].normPos - targetNormPos);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return { index: bestIdx, occ: occurrences[bestIdx] };
}

/**
 * Build a strictly source-attributed passageway object for one selected thread.
 */
export function buildThreadPassageway({
  grain,
  term,
  leadRecord,
  answerRecord,
  leadIndex = null,
  answerIndex = null,
  leadOccCursor = null,
  answerOccCursor = null
}) {
  const thread = grain?.threads?.find((t) => t.term === term);
  if (!thread) return null;

  const lIdx = leadIndex || indexRetainedTokenSpans(leadRecord?.text_body || '');
  const aIdx = answerIndex || indexRetainedTokenSpans(answerRecord?.text_body || '');

  const leadOccs = lIdx.byTerm.get(term) || [];
  const answerOccs = aIdx.byTerm.get(term) || [];

  const defaultLead = pickNearestOccurrence(leadOccs, thread.posLead);
  const activeLeadCursor = Number.isInteger(leadOccCursor) && leadOccs.length
    ? ((leadOccCursor % leadOccs.length) + leadOccs.length) % leadOccs.length
    : defaultLead.index;
  const activeLeadOcc = activeLeadCursor >= 0 ? leadOccs[activeLeadCursor] : null;

  const targetAnswerPos = thread.posAnswer != null ? thread.posAnswer : thread.posLead;
  const defaultAnswer = pickNearestOccurrence(answerOccs, targetAnswerPos);
  const activeAnswerCursor = Number.isInteger(answerOccCursor) && answerOccs.length
    ? ((answerOccCursor % answerOccs.length) + answerOccs.length) % answerOccs.length
    : defaultAnswer.index;
  const activeAnswerOcc = activeAnswerCursor >= 0 ? answerOccs[activeAnswerCursor] : null;

  // Also locate the nearest occurrence to posLead for LOOSE threads (explicit displacement witness).
  const nearestAnswerToLead = pickNearestOccurrence(answerOccs, thread.posLead).occ;

  const medianMatchesOccurrence = activeLeadOcc
    ? Math.abs(activeLeadOcc.normPos - thread.posLead) < 1e-6
    : false;

  const minTauToJoin = thread.delta != null
    ? Math.min(72, Math.max(4, Math.ceil((thread.delta * 72) / 2) * 2))
    : null;

  return {
    schema: BIAS_GRAIN_LOOM_CONTRACT.schema,
    term,
    state: thread.state,
    rank: thread.rank + 1,
    weight: thread.weight,
    tauLex: grain.lag,
    tolerance: grain.tolerance,
    posLeadMedian: thread.posLead,
    posAnswerRef: thread.posAnswer,
    delta: thread.delta,
    minTauToJoin,
    medianMatchesOccurrence,
    lead: {
      order: grain.lead.order,
      work_id: leadRecord?.work_id || grain.lead.work_id,
      source_file_id: leadRecord?.source_file_id || '',
      title: grain.lead.title,
      original_filename: leadRecord?.original_filename || grain.lead.file,
      edition: formatManifestationEdition(leadRecord),
      sha256: leadRecord?.declared_source_sha256 || leadRecord?.derivative_sha256 || '',
      human_gate_required: Boolean(leadRecord?.human_gate_required),
      gate_num: leadRecord?.gate_num ?? null,
      totalTokens: lIdx.totalTokens,
      charLength: lIdx.charLength,
      lineCount: lIdx.lineCount,
      occurrenceCount: leadOccs.length,
      occurrenceCursor: activeLeadCursor,
      excerpt: buildExcerptWindow(leadRecord?.text_body || '', activeLeadOcc)
    },
    answer: {
      order: grain.answer.order,
      work_id: answerRecord?.work_id || grain.answer.work_id,
      source_file_id: answerRecord?.source_file_id || '',
      title: grain.answer.title,
      original_filename: answerRecord?.original_filename || grain.answer.file,
      edition: formatManifestationEdition(answerRecord),
      sha256: answerRecord?.declared_source_sha256 || answerRecord?.derivative_sha256 || '',
      human_gate_required: Boolean(answerRecord?.human_gate_required),
      gate_num: answerRecord?.gate_num ?? null,
      totalTokens: aIdx.totalTokens,
      charLength: aIdx.charLength,
      lineCount: aIdx.lineCount,
      occurrenceCount: answerOccs.length,
      occurrenceCursor: activeAnswerCursor,
      excerpt: buildExcerptWindow(answerRecord?.text_body || '', activeAnswerOcc),
      nearestOccurrencePos: nearestAnswerToLead ? nearestAnswerToLead.normPos : null,
      absenceScope: thread.state === 'RAW'
        ? `0 exact occurrences of "${term}" across ${aIdx.totalTokens.toLocaleString('en-US')} retained tokens (${aIdx.charLength.toLocaleString('en-US')} chars, ${aIdx.lineCount.toLocaleString('en-US')} lines) of ${answerRecord?.original_filename || grain.answer.file} (${formatManifestationEdition(answerRecord)}; source ${answerRecord?.source_file_id || 'unknown'}). Checked under v1 ASCII [a-z-] length ≥ 5 rules (code blocks & URLs excluded).`
        : null
    }
  };
}

/** Formal drape only — identical φ-quasiperiodic ripple to vixen-bias-grain.mjs v1. */
function drape(x, y, k) {
  return 2.2 * (Math.cos(0.021 * x + 0.013 * y + k) + Math.cos(0.021 * PHI * y - 0.009 * x + k * PHI));
}

/**
 * Render the Bias Grain SVG with operable, keyboard-focusable thread passageways.
 * Geometry and visual grammar remain faithful to Opus's v1 Bias Grain.
 */
export function renderOperableBiasGrainSVG(g, {
  width = 1200,
  height = 420,
  selectedTerm = null,
  compact = false
} = {}) {
  const W = Math.max(320, Math.round(width));
  const H = Math.max(260, Math.round(height));
  const top = compact ? 30 : 34;
  const bot = H - (compact ? 34 : 38);
  const clothH = bot - top;
  const sx = W / 2;
  const bow = Math.max(-1, Math.min(1, g.reach.asymmetry)) * W * 0.06;
  const seamX = (y) => sx - bow * Math.sin(Math.PI * (y - top) / clothH);
  const maxW = Math.max(...g.threads.map((t) => t.weight), 1e-9);
  const yOf = (p) => top + 8 + p * (clothH - 16);
  const uid = 'bgl' + Math.abs((g.lead.work_id.length * 31) ^ (g.lag * 7));

  let seamD = '';
  for (let i = 0; i <= 40; i++) {
    const y = top + (i / 40) * clothH;
    seamD += (i ? ' L' : 'M') + r2(seamX(y)) + ' ' + r2(y);
  }
  const margin = compact ? 8 : 14;
  const leftPoly = `M${margin} ${top} ${seamD.replace(/^M/, 'L')} L${margin} ${bot}Z`;
  const rightPoly = `M${W - margin} ${top} ${seamD.replace(/^M/, 'L')} L${W - margin} ${bot}Z`;

  const parts = [];
  parts.push(`<defs>
    <linearGradient id="${uid}V" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f5ef"/><stop offset="1" stop-color="#e5dfd4"/></linearGradient>
    <linearGradient id="${uid}N" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22262c"/><stop offset="1" stop-color="#090a0d"/></linearGradient>
    <clipPath id="${uid}CL"><path d="${leftPoly}"/></clipPath>
    <clipPath id="${uid}CR"><path d="${rightPoly}"/></clipPath>
  </defs>`);
  parts.push(`<path d="${leftPoly}" fill="url(#${uid}V)" pointer-events="none"/><path d="${rightPoly}" fill="url(#${uid}N)" pointer-events="none"/>`);

  // Faint unreached grain of the answering Work.
  const own = [];
  for (const o of g.answerOwn) {
    if (o.reached) continue;
    const y = yOf(o.pos), x0 = seamX(y) + 8;
    const reachLen = (compact ? 64 : 120) + (o.weight / maxW) * (compact ? 90 : 200);
    own.push(`<path d="M${r2(x0)} ${r2(y)} L${r2(Math.min(W - margin - 4, x0 + reachLen))} ${r2(y - reachLen)}" stroke="#cfd4da" stroke-opacity=".16" stroke-width=".8"><title>${esc(o.term)} — belongs to ${esc(g.answer.title)} only; never reached by the lead</title></path>`);
  }
  parts.push(`<g clip-path="url(#${uid}CR)" aria-hidden="true" pointer-events="none">${own.join('')}</g>`);
  parts.push(`<path d="${seamD}" fill="none" stroke="#f1efe9" stroke-opacity=".55" stroke-width="1" stroke-dasharray="6 4" aria-hidden="true" pointer-events="none"/>`);

  // Sort threads top-to-bottom by posLead for natural keyboard Tab order along the seam.
  const ordered = g.threads.map((t, origIdx) => ({ t, origIdx }))
    .sort((a, b) => a.t.posLead - b.t.posLead || a.t.rank - b.t.rank);

  const threadGroups = [];
  let prevPinY = -100;
  let pinLane = 0;
  for (const { t, origIdx } of ordered) {
    const isSel = selectedTerm === t.term;
    const yL = yOf(t.posLead), xs = seamX(yL);
    if (Math.abs(yL - prevPinY) < 6.5) pinLane = (pinLane + 1) % 3;
    else pinLane = 0;
    prevPinY = yL;
    // Slight stagger along the lead's own +45° thread when two terms share nearly identical yL,
    // preserving exact seam arrival while keeping every pinhead unobstructed for pointer & touch.
    const pinShift = pinLane * 7.5;
    const pinX = xs - pinShift;
    const pinY = yL + pinShift;
    const sw = 0.65 + 2.2 * (t.weight / maxW);
    const k = origIdx * 0.37;
    let dL = '';
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      const x = xs - u * (xs - margin);
      const y = yL + u * (xs - margin);
      dL += (s ? ' L' : 'M') + r2(x + drape(x, y, k) * u) + ' ' + r2(y + drape(y, x, k) * u);
    }

    const stateWord = t.state === 'JOINED' ? 'joined' : t.state === 'LOOSE' ? 'loose' : 'frayed';
    const label = t.state === 'RAW'
      ? `${t.term} (${stateWord}) · ${Math.round(t.posLead * 100)}% through ${g.lead.title} · absent from ${g.answer.title}. Activate to open manuscript passageway.`
      : `${t.term} (${stateWord}) · ${Math.round(t.posLead * 100)}% through ${g.lead.title} · ${Math.round(t.posAnswer * 100)}% through ${g.answer.title}. Activate to open manuscript passageway.`;

    const ink = isSel ? '#b52256' : (t.state === 'RAW' ? '#8a8f96' : '#22262c');
    const opL = isSel ? 1 : (t.state === 'RAW' ? 0.56 : 0.9);

    let rightVisual = '';
    let rightHit = '';
    let seamVisual = '';
    let seamHit = '';

    if (t.state === 'RAW') {
      const fringes = [];
      for (let f = 0; f < 3; f++) {
        fringes.push(`<line x1="${r2(xs)}" y1="${r2(yL)}" x2="${r2(xs + 6 + f * 2.2)}" y2="${r2(yL - 4 + f * 4)}" stroke="${isSel ? '#ff91af' : '#8a8f96'}" stroke-width="${isSel ? 1.4 : 0.75}" pointer-events="none"/>`);
      }
      seamVisual = fringes.join('')
        + `<circle class="bg-seam-node" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${isSel ? 4.2 : 2.2}" fill="${isSel ? '#ff91af' : '#8a8f96'}" stroke="#090a0d" stroke-width="0.9"/>`;
      seamHit = `<circle class="bg-seam-hit" cx="${r2(pinX)}" cy="${r2(pinY)}" r="3.4" fill="transparent"/>`;
    } else {
      const yR = yOf(t.posAnswer), xr = seamX(yR);
      if (t.state === 'JOINED') {
        const bridgeD = `M${r2(xs)} ${r2(yL)} L${r2(xr)} ${r2(yR)}`;
        seamVisual = `<path d="${bridgeD}" stroke="${isSel ? '#fff2a9' : '#e8d7a8'}" stroke-width="${r2(sw + (isSel ? 1.2 : 0.45))}" pointer-events="none"/>`
          + `<circle class="bg-seam-node" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${isSel ? 4 : 2.3}" fill="${isSel ? '#fff2a9' : '#e8d7a8'}" stroke="#090a0d" stroke-width="0.9"/>`
          + (isSel ? `<circle cx="${r2(xr)}" cy="${r2(yR)}" r="3.6" fill="#fff2a9" stroke="#090a0d" stroke-width="1" pointer-events="none"/>` : '');
        seamHit = `<circle class="bg-seam-hit" cx="${r2(pinX)}" cy="${r2(pinY)}" r="3.4" fill="transparent"/>`;
        let dR = '';
        for (let s = 0; s <= 18; s++) {
          const u = s / 18;
          const x = xr + u * (W - margin - xr);
          const y = yR - u * (W - margin - xr);
          dR += (s ? ' L' : 'M') + r2(x + drape(x, y, k + 1) * u) + ' ' + r2(y + drape(y, x, k + 1) * u);
        }
        rightVisual = `<path d="${dR}" fill="none" stroke="${isSel ? '#fff2a9' : '#e8d7a8'}" stroke-opacity="${isSel ? 1 : 0.86}" stroke-width="${r2(sw + (isSel ? 0.9 : 0))}" pointer-events="none"/>`;
        rightHit = `<path d="${dR}" fill="none" stroke="transparent" stroke-width="5" pointer-events="stroke"/>`;
      } else {
        const tailD = `M${r2(xs)} ${r2(yL)} Q${r2(xs + (compact ? 18 : 28))} ${r2((yL + yR) / 2)} ${r2(xr + (compact ? 10 : 14))} ${r2(yR)}`;
        seamVisual = `<path d="${tailD}" fill="none" stroke="${isSel ? '#fff2a9' : '#e8d7a8'}" stroke-opacity="${isSel ? 1 : 0.72}" stroke-width="${isSel ? 1.6 : 0.95}" stroke-dasharray="2.5 3" pointer-events="none"/>`
          + `<circle class="bg-seam-node" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${isSel ? 4 : 2.3}" fill="#090a0d" stroke="${isSel ? '#fff2a9' : '#e8d7a8'}" stroke-width="1.2"/>`
          + `<circle cx="${r2(xr + (compact ? 10 : 14))}" cy="${r2(yR)}" r="${isSel ? 3.5 : 2}" fill="${isSel ? '#fff2a9' : '#e8d7a8'}" fill-opacity="${isSel ? 1 : 0.84}" pointer-events="none"/>`;
        seamHit = `<circle class="bg-seam-hit" cx="${r2(pinX)}" cy="${r2(pinY)}" r="3.4" fill="transparent"/>`;
      }
    }

    const callout = isSel
      ? `<g class="bg-thread-callout" pointer-events="none">
          <rect x="${r2(Math.max(margin + 4, Math.min(W - 150, xs - 68)))}" y="${r2(Math.max(top + 4, yL - 22))}" width="136" height="18" rx="1" fill="#0d1116" stroke="${t.state === 'RAW' ? '#ff91af' : '#fff2a9'}" stroke-width="1"/>
          <text x="${r2(Math.max(margin + 72, Math.min(W - 82, xs)))}" y="${r2(Math.max(top + 16, yL - 10))}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" fill="#f7f4ee">${esc(t.term)}</text>
        </g>`
      : '';

    threadGroups.push(
      `<g class="bg-thread-group${isSel ? ' is-selected' : ''}" data-grain-thread="${esc(t.term)}" data-grain-state="${t.state}" role="button" tabindex="0" aria-pressed="${isSel}" aria-label="${esc(label)}">` +
        `<title>${esc(label)}</title>` +
        `<g clip-path="url(#${uid}CL)">` +
          `<path class="bg-thread-vis" d="${dL}" fill="none" stroke="${ink}" stroke-opacity="${opL}" stroke-width="${r2(sw + (isSel ? 0.9 : 0))}" pointer-events="none"/>` +
          `<path class="bg-thread-hit" d="${dL}" fill="none" stroke="transparent" stroke-width="5" pointer-events="stroke"/>` +
        `</g>` +
        (rightVisual ? `<g clip-path="url(#${uid}CR)">${rightVisual}${rightHit}</g>` : '') +
        `<g class="bg-thread-seam">${seamVisual}${seamHit}</g>` +
        callout +
      `</g>`
    );
  }
  parts.push(`<g class="bg-threads-layer${selectedTerm ? ' has-selection' : ''}">${threadGroups.join('')}</g>`);

  // Selvedge provenance & footer
  const trimFile = (f, max) => (f.length > max ? f.slice(0, max - 1) + '…' : f);
  const leadLabel = compact ? trimFile(g.lead.file, 16) : trimFile(g.lead.file, 52);
  const ansLabel = compact ? trimFile(g.answer.file, 16) : trimFile(g.answer.file, 52);
  parts.push(`<text x="${margin + 4}" y="${top - 10}" font-family="ui-monospace,monospace" font-size="${compact ? 7.5 : 10}" fill="#e8d7a8" letter-spacing=".06em">LEAD ${g.lead.order} · ${esc(leadLabel)}</text>`);
  parts.push(`<text x="${W - margin - 4}" y="${top - 10}" text-anchor="end" font-family="ui-monospace,monospace" font-size="${compact ? 7.5 : 10}" fill="#cfd4da" letter-spacing=".06em">ANS ${g.answer.order} · ${esc(ansLabel)}</text>`);

  const footLeft = `${g.tally.JOINED} JOINED · ${g.tally.LOOSE} LOOSE · ${g.tally.RAW} RAW of 39 · τ_lex = ${g.lag} (±${Math.round(g.tolerance * 100)}%)`;
  parts.push(`<text x="${margin + 4}" y="${H - 12}" font-family="ui-monospace,monospace" font-size="${compact ? 8.5 : 10}" fill="#b8bcc2" letter-spacing=".06em">${esc(footLeft)}</text>`);
  if (!compact) {
    parts.push(`<text x="${W - margin - 4}" y="${H - 12}" text-anchor="end" font-family="ui-monospace,monospace" font-size="10" fill="#9aa0a6" letter-spacing=".06em">select any thread to open its manuscript passageway · lexical co-occurrence only</text>`);
  }

  return `<svg class="bg-grain-svg bg-grain-svg--operable" viewBox="0 0 ${W} ${H}" width="100%" role="group" xmlns="http://www.w3.org/2000/svg" aria-label="The Bias Grain pattern table: ${esc(g.lead.title)} leading ${esc(g.answer.title)}; ${g.tally.JOINED} joined, ${g.tally.LOOSE} loose, ${g.tally.RAW} frayed of 39 threads. Select any thread to read its source passage.">${parts.join('')}</svg>`;
}

// ── Shared cached Experiment-A source map (60 manifestations across 39 Works) ──
let cachedSourceState = null;
let inflightSourceLoad = null;

async function ensureExperimentASources() {
  if (cachedSourceState) return cachedSourceState;
  if (!inflightSourceLoad) {
    inflightSourceLoad = Promise.all([
      loadExperimentAShard(1),
      loadExperimentAShard(2),
      loadExperimentAShard(3).catch(() => null)
    ])
      .then(([s1, s2, s3]) => {
        const bySourceId = new Map();
        const primaryByWorkId = new Map();
        for (const sh of [s1, s2, s3]) {
          for (const rec of Object.values(sh?.sources || {})) {
            if (!rec?.source_file_id || !rec?.work_id) continue;
            bySourceId.set(rec.source_file_id, rec);
            const cur = primaryByWorkId.get(rec.work_id);
            // Match Opus's .md-preferred baseline for background works with both formats.
            if (!cur || (cur.format !== 'md' && rec.format === 'md')) {
              primaryByWorkId.set(rec.work_id, rec);
            }
          }
        }
        const spanIndexCache = new Map();
        cachedSourceState = { bySourceId, primaryByWorkId, spanIndexCache };
        return cachedSourceState;
      })
      .catch((err) => {
        inflightSourceLoad = null;
        throw err;
      });
  }
  return inflightSourceLoad;
}

/**
 * Build a 32-Work Grain corpus using the exact authoritative selected manifestations
 * for the two active Salon Works and Opus's `.md`-preferred baseline for the remaining 30.
 */
function buildSalonBoundCorpus(sourceState, selectedSourcesByWork) {
  const works = [];
  for (const [workId, defaultRec] of sourceState.primaryByWorkId.entries()) {
    const chosenId = selectedSourcesByWork.get(workId);
    const rec = (chosenId && sourceState.bySourceId.get(chosenId)) || defaultRec;
    works.push({
      work_id: workId,
      source_file_id: rec.source_file_id,
      file: rec.original_filename,
      title: String(rec.original_filename || workId).replace(/\.(md|pdf)$/i, ''),
      text: rec.text_body || ''
    });
  }
  return buildGrainCorpus(works);
}

const PASSAGE_STATE_STORAGE_KEY = 'vixen.biasGrainSeam.v1';

function readPersistedGrainState() {
  try {
    const raw = window.sessionStorage?.getItem(PASSAGE_STATE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePersistedGrainState(payload) {
  try {
    window.sessionStorage?.setItem(PASSAGE_STATE_STORAGE_KEY, JSON.stringify(payload));
  } catch { /* storage restricted */ }
}

/**
 * Mount the reversible, operative Bias Grain pattern table inside a Salon seam host.
 *
 * `options`:
 *   - `onFlipOrder`: callback invoking Salon's authoritative encounter flip (`.vs-seam`)
 *   - `onOpenPassageInWorks`: optional callback `(workId, sourceFileId, returnCtx)`
 *   - `initialTauLex`: default 24 (normalized lexical positional tolerance, 4..72)
 *   - `sourcesPromise`: optional test injection returning `{ bySourceId, primaryByWorkId, spanIndexCache }`
 */
export function mountBiasGrainSeam(host, options = {}) {
  if (!host) return { sync() {}, destroy() {}, getState() { return null; } };

  const persisted = typeof window !== 'undefined' ? readPersistedGrainState() : null;
  const state = {
    workIdA: '',
    workIdB: '',
    sourceIdA: '',
    sourceIdB: '',
    route: 'A_B',
    tauLex: Number.isFinite(persisted?.tauLex) ? persisted.tauLex : (options.initialTauLex ?? 24),
    selectedTerm: persisted?.selectedTerm || null,
    leadOccCursor: null,
    answerOccCursor: null,
    folded: false,
    destroyed: false,
    lastGrain: null,
    lastRenderMs: 0,
    corpusKey: '',
    corpus: null,
    sourceState: null,
    loadError: null
  };

  host.classList.add('vs-bias-grain-seam');
  host.dataset.biasGrainSeam = 'active';
  host.dataset.contract = BIAS_GRAIN_LOOM_CONTRACT.schema;

  // Build stable outer chrome once so state survives Salon re-renders smoothly.
  host.innerHTML = `
    <div class="bgl-header">
      <div class="bgl-title-block">
        <p class="bgl-eyebrow">PATTERN TABLE · THE BIAS GRAIN (SECOND EDITION) · MANUSCRIPT-BEARING SEAM</p>
        <p class="bgl-dek">Threads carry the leading Work’s 39 most distinctive retained terms; select any thread to open its verbatim manuscript passageway.</p>
      </div>
      <div class="bgl-controls" role="group" aria-label="Bias Grain lexical tolerance and fold controls">
        <label class="bgl-tau-control" for="bglTauLexInput" title="Normalized retained-token positional tolerance (independent of the Five Clocks)">
          <span class="bgl-tau-name">Lexical tolerance <code>τ_lex</code></span>
          <input id="bglTauLexInput" type="range" min="4" max="72" step="2" value="${state.tauLex}" aria-label="Bias Grain lexical positional tolerance tau lex" />
          <output id="bglTauLexOut" for="bglTauLexInput">${state.tauLex} (±${Math.round((state.tauLex / 72) * 100)}%)</output>
        </label>
        <button type="button" class="bgl-plain-btn" id="bglFlipBtn" title="Reverse Salon encounter order (I ▷ II ⇄ II ▷ I)">Reverse I ▷ II ⇄</button>
        <button type="button" class="bgl-plain-btn" id="bglFoldBtn" aria-expanded="true" title="Fold or unfold the operative pattern table without affecting Salon state">Fold table ▴</button>
      </div>
    </div>
    <div class="bgl-body" id="bglBody">
      <div class="bgl-stage" id="bglStage" aria-live="polite">
        <p class="bgl-loading">Weaving 39 lexical carriers from the selected Experiment-A manuscripts…</p>
      </div>
      <div class="bgl-legend" aria-hidden="true">
        <span><i class="bgl-sw-lead"></i>lead thread</span>
        <span><i class="bgl-sw-join"></i>joined (|Δ| ≤ τ_lex)</span>
        <span><i class="bgl-sw-loose"></i>loose (|Δ| &gt; τ_lex)</span>
        <span><i class="bgl-sw-raw"></i>frayed (absent)</span>
        <span class="bgl-clock-boundary">τ_lex measures lexical position only · separate from Five Clocks</span>
      </div>
      <section class="bgl-passageway" id="bglPassageway" aria-label="Selected thread manuscript passageway" hidden></section>
      <div class="bgl-editions-bar">
        <span id="bglEditionManifestNote">Manifestation custody bound to active Salon selections · lexical co-occurrence ≠ influence or authorship.</span>
        <span class="bgl-editions-links">
          <a href="#bcBiasDraft">First Edition (Bias Draft) ↓</a>
          <a href="./vixen-estate/vixen-bias-grain-edition.html">Standalone Grain &amp; Threshold ↗</a>
        </span>
      </div>
    </div>
  `;

  const tauInput = host.querySelector('#bglTauLexInput');
  const tauOut = host.querySelector('#bglTauLexOut');
  const flipBtn = host.querySelector('#bglFlipBtn');
  const foldBtn = host.querySelector('#bglFoldBtn');
  const bodyEl = host.querySelector('#bglBody');
  const stageEl = host.querySelector('#bglStage');
  const passageEl = host.querySelector('#bglPassageway');
  const manifestNoteEl = host.querySelector('#bglEditionManifestNote');

  function getSpanIndex(sourceState, rec) {
    if (!rec?.source_file_id) return indexRetainedTokenSpans(rec?.text_body || '');
    let cached = sourceState.spanIndexCache.get(rec.source_file_id);
    if (!cached) {
      cached = indexRetainedTokenSpans(rec.text_body || '');
      sourceState.spanIndexCache.set(rec.source_file_id, cached);
    }
    return cached;
  }

  function renderPassageway() {
    if (!passageEl) return;
    if (!state.selectedTerm || !state.lastGrain || !state.sourceState) {
      passageEl.hidden = true;
      passageEl.replaceChildren();
      return;
    }

    const g = state.lastGrain;
    const leadId = g.lead.work_id;
    const ansId = g.answer.work_id;
    const leadSrcId = (state.route === 'B_A' ? state.sourceIdB : state.sourceIdA)
      || state.sourceState.primaryByWorkId.get(leadId)?.source_file_id;
    const ansSrcId = (state.route === 'B_A' ? state.sourceIdA : state.sourceIdB)
      || state.sourceState.primaryByWorkId.get(ansId)?.source_file_id;
    const leadRec = state.sourceState.bySourceId.get(leadSrcId) || state.sourceState.primaryByWorkId.get(leadId);
    const ansRec = state.sourceState.bySourceId.get(ansSrcId) || state.sourceState.primaryByWorkId.get(ansId);

    const pw = buildThreadPassageway({
      grain: g,
      term: state.selectedTerm,
      leadRecord: leadRec,
      answerRecord: ansRec,
      leadIndex: getSpanIndex(state.sourceState, leadRec),
      answerIndex: getSpanIndex(state.sourceState, ansRec),
      leadOccCursor: state.leadOccCursor,
      answerOccCursor: state.answerOccCursor
    });

    if (!pw) {
      state.selectedTerm = null;
      passageEl.hidden = true;
      passageEl.replaceChildren();
      return;
    }

    const renderExcerpt = (sideObj, sideRole, navPrefix) => {
      const ex = sideObj.excerpt;
      const gateTag = sideObj.human_gate_required
        ? `<span class="bgl-pw-gate">Gate #${sideObj.gate_num} unadjudicated</span>`
        : '';
      const occNav = sideObj.occurrenceCount > 1
        ? `<span class="bgl-pw-occ-nav">
            <button type="button" class="bgl-plain-btn" data-pw-occ="${navPrefix}:prev" aria-label="Previous occurrence in ${esc(sideObj.title)}">‹</button>
            <span>${sideObj.occurrenceCursor + 1} / ${sideObj.occurrenceCount}</span>
            <button type="button" class="bgl-plain-btn" data-pw-occ="${navPrefix}:next" aria-label="Next occurrence in ${esc(sideObj.title)}">›</button>
          </span>`
        : `<span class="bgl-pw-occ-count">${sideObj.occurrenceCount} occurrence${sideObj.occurrenceCount === 1 ? '' : 's'}</span>`;

      if (!ex) {
        return `<article class="bgl-pw-col bgl-pw-col--absent">
          <div class="bgl-pw-col-head">
            <strong>${sideRole} ${sideObj.order} · ${esc(sideObj.title)}</strong>
            ${gateTag}
          </div>
          <p class="bgl-pw-meta">${esc(sideObj.original_filename)} · ${esc(sideObj.edition)} · <code>${esc(sideObj.source_file_id)}</code></p>
          <p class="bgl-pw-absence">${esc(sideObj.absenceScope)}</p>
          <div class="bgl-pw-col-foot">
            <button type="button" class="bgl-plain-btn" data-pw-open-work="${esc(sideObj.work_id)}" data-pw-open-src="${esc(sideObj.source_file_id)}">Inspect full manuscript in Works ↗</button>
          </div>
        </article>`;
      }

      return `<article class="bgl-pw-col">
        <div class="bgl-pw-col-head">
          <strong>${sideRole} ${sideObj.order} · ${esc(sideObj.title)}</strong>
          ${occNav}
          ${gateTag}
        </div>
        <p class="bgl-pw-meta">
          ${esc(sideObj.original_filename)} · ${esc(sideObj.edition)} ·
          <code>${esc(sideObj.source_file_id)}</code> ·
          line ${ex.line} · token ${ex.tokenIndex + 1}/${sideObj.totalTokens} (${Math.round(ex.normPos * 100)}%) · char ${Math.round(ex.charRatio * 100)}%
        </p>
        <blockquote class="bgl-pw-quote">${esc(ex.before)}<mark>${esc(ex.hit)}</mark>${esc(ex.after)}</blockquote>
        <div class="bgl-pw-col-foot">
          <button type="button" class="bgl-plain-btn" data-pw-open-work="${esc(sideObj.work_id)}" data-pw-open-src="${esc(sideObj.source_file_id)}">Open manuscript in Works ↗</button>
        </div>
      </article>`;
    };

    let stateExplain = '';
    if (pw.state === 'JOINED') {
      stateExplain = `JOINED · median lead ${Math.round(pw.posLeadMedian * 100)}% vs nearest answer ${Math.round(pw.posAnswerRef * 100)}% (|Δ| = ${Math.round(pw.delta * 100)}% ≤ τ_lex ±${Math.round(pw.tolerance * 100)}%)`;
    } else if (pw.state === 'LOOSE') {
      stateExplain = `LOOSE · median lead ${Math.round(pw.posLeadMedian * 100)}% vs answer median ${Math.round(pw.posAnswerRef * 100)}% · nearest answer occurrence differs by |Δ| = ${Math.round(pw.delta * 100)}% > τ_lex ±${Math.round(pw.tolerance * 100)}%`
        + (pw.minTauToJoin ? ` (joins at τ_lex ≥ ${pw.minTauToJoin})` : '');
    } else {
      stateExplain = `FRAYED (RAW) · present at ${Math.round(pw.posLeadMedian * 100)}% in Lead (${pw.lead.occurrenceCount}×), absent across the checked Answering manuscript.`;
    }
    const medianNote = !pw.medianMatchesOccurrence
      ? ` · shown lead passage is the nearest actual occurrence (${Math.round((pw.lead.excerpt?.normPos ?? pw.posLeadMedian) * 100)}%) to the median`
      : '';

    passageEl.innerHTML = `
      <div class="bgl-pw-head">
        <div>
          <span class="bgl-pw-badge bgl-pw-badge--${pw.state.toLowerCase()}">${pw.state}</span>
          <strong class="bgl-pw-term">“${esc(pw.term)}”</strong>
          <span class="bgl-pw-rank">carrier #${pw.rank} of 39</span>
        </div>
        <button type="button" class="bgl-plain-btn" data-pw-close>Return to cloth (Esc)</button>
      </div>
      <p class="bgl-pw-summary">${esc(stateExplain + medianNote)}</p>
      <div class="bgl-pw-grid">
        ${renderExcerpt(pw.lead, 'LEAD', 'lead')}
        ${renderExcerpt(pw.answer, 'ANSWER', 'answer')}
      </div>
    `;
    passageEl.hidden = false;

    passageEl.querySelector('[data-pw-close]')?.addEventListener('click', () => closePassageway(true));
    passageEl.querySelectorAll('[data-pw-occ]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [side, dir] = String(btn.getAttribute('data-pw-occ') || '').split(':');
        const delta = dir === 'prev' ? -1 : 1;
        if (side === 'lead') {
          const cur = pw.lead.occurrenceCursor >= 0 ? pw.lead.occurrenceCursor : 0;
          state.leadOccCursor = cur + delta;
        } else {
          const cur = pw.answer.occurrenceCursor >= 0 ? pw.answer.occurrenceCursor : 0;
          state.answerOccCursor = cur + delta;
        }
        renderPassageway();
      });
    });
    passageEl.querySelectorAll('[data-pw-open-work]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wid = btn.getAttribute('data-pw-open-work');
        const sid = btn.getAttribute('data-pw-open-src');
        writePersistedGrainState({
          tauLex: state.tauLex,
          selectedTerm: state.selectedTerm,
          workIdA: state.workIdA,
          workIdB: state.workIdB,
          route: state.route
        });
        if (typeof options.onOpenPassageInWorks === 'function') {
          options.onOpenPassageInWorks(wid, sid, { term: state.selectedTerm, tauLex: state.tauLex });
        } else if (typeof window !== 'undefined' && window.VixenResearchUI?.openWork) {
          window.VixenResearchUI.openWork(wid, sid);
        } else if (typeof window !== 'undefined') {
          window.location.hash = '#works/' + encodeURIComponent(wid || '');
        }
      });
    });
  }

  function selectThread(term, { focusBack = false } = {}) {
    if (!term) {
      closePassageway(focusBack);
      return;
    }
    if (state.selectedTerm === term) {
      closePassageway(true);
      return;
    }
    state.selectedTerm = term;
    state.leadOccCursor = null;
    state.answerOccCursor = null;
    writePersistedGrainState({ tauLex: state.tauLex, selectedTerm: state.selectedTerm });
    drawCloth();
    renderPassageway();
  }

  function closePassageway(restoreFocus = false) {
    const prevTerm = state.selectedTerm;
    state.selectedTerm = null;
    state.leadOccCursor = null;
    state.answerOccCursor = null;
    writePersistedGrainState({ tauLex: state.tauLex, selectedTerm: null });
    drawCloth();
    renderPassageway();
    if (restoreFocus && prevTerm) {
      const safeTerm = (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
        ? CSS.escape(prevTerm)
        : prevTerm.replace(/["\\]/g, '\\$&');
      const target = stageEl?.querySelector(`[data-grain-thread="${safeTerm}"]`);
      target?.focus?.({ preventScroll: true });
    }
  }

  function drawCloth() {
    if (state.destroyed || !stageEl) return;
    if (state.loadError) {
      stageEl.innerHTML = `<p class="bgl-loading">Bias Grain pattern table awaiting Experiment-A corpus shards (${esc(state.loadError)}).</p>`;
      return;
    }
    if (!state.sourceState || !state.workIdA || !state.workIdB || state.workIdA === state.workIdB) return;

    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const corpusKey = `${state.workIdA}:${state.sourceIdA}|${state.workIdB}:${state.sourceIdB}`;
    if (state.corpusKey !== corpusKey || !state.corpus) {
      const chosen = new Map();
      if (state.sourceIdA) chosen.set(state.workIdA, state.sourceIdA);
      if (state.sourceIdB) chosen.set(state.workIdB, state.sourceIdB);
      state.corpus = buildSalonBoundCorpus(state.sourceState, chosen);
      state.corpusKey = corpusKey;
    }

    const grain = composeBiasGrain(state.corpus, {
      workIdA: state.workIdA,
      workIdB: state.workIdB,
      reversed: state.route === 'B_A',
      lag: state.tauLex
    });
    state.lastGrain = grain;

    // Keep selectedTerm if it still exists on this cloth; otherwise clear cleanly.
    if (state.selectedTerm && !grain.threads.some((t) => t.term === state.selectedTerm)) {
      state.selectedTerm = null;
      state.leadOccCursor = null;
      state.answerOccCursor = null;
    }

    const measuredW = stageEl.clientWidth || (typeof window !== 'undefined' ? Math.min(1180, window.innerWidth - 48) : 1120);
    const compact = measuredW < 640;
    const svgW = Math.max(340, Math.min(1200, measuredW));
    const svgH = compact ? 310 : 410;

    stageEl.innerHTML = renderOperableBiasGrainSVG(grain, {
      width: svgW,
      height: svgH,
      selectedTerm: state.selectedTerm,
      compact
    });

    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    state.lastRenderMs = r2(t1 - t0);
    host.dataset.lastRenderMs = String(state.lastRenderMs);
    host.dataset.joinedCount = String(grain.tally.JOINED);
    host.dataset.looseCount = String(grain.tally.LOOSE);
    host.dataset.rawCount = String(grain.tally.RAW);
    host.dataset.route = state.route;

    if (flipBtn) {
      flipBtn.textContent = state.route === 'B_A' ? 'Reverse II ▷ I ⇄' : 'Reverse I ▷ II ⇄';
    }
    if (manifestNoteEl) {
      const lRec = state.sourceState.bySourceId.get(state.route === 'B_A' ? state.sourceIdB : state.sourceIdA);
      const aRec = state.sourceState.bySourceId.get(state.route === 'B_A' ? state.sourceIdA : state.sourceIdB);
      const lFmt = lRec?.format === 'pdf' ? 'PDF text' : 'MD';
      const aFmt = aRec?.format === 'pdf' ? 'PDF text' : 'MD';
      manifestNoteEl.textContent = `Active editions: ${grain.lead.file} (${lFmt}) ▷ ${grain.answer.file} (${aFmt}) · lexical co-occurrence ≠ influence or authorship.`;
    }

    // Bind pointer & keyboard passageway handlers on the rendered thread groups.
    const groups = [...stageEl.querySelectorAll('.bg-thread-group')];
    groups.forEach((grp, idx) => {
      const term = grp.getAttribute('data-grain-thread');
      grp.addEventListener('click', (ev) => {
        ev.preventDefault();
        selectThread(term);
      });
      grp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectThread(term);
        } else if (ev.key === 'Escape' && state.selectedTerm) {
          ev.preventDefault();
          closePassageway(true);
        } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') {
          ev.preventDefault();
          groups[(idx + 1) % groups.length]?.focus();
        } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') {
          ev.preventDefault();
          groups[(idx - 1 + groups.length) % groups.length]?.focus();
        }
      });
    });
  }

  tauInput?.addEventListener('input', () => {
    state.tauLex = Number(tauInput.value || 24);
    if (tauOut) tauOut.textContent = `${state.tauLex} (±${Math.round((state.tauLex / 72) * 100)}%)`;
    writePersistedGrainState({ tauLex: state.tauLex, selectedTerm: state.selectedTerm });
    drawCloth();
    renderPassageway();
  });

  flipBtn?.addEventListener('click', () => {
    if (typeof options.onFlipOrder === 'function') options.onFlipOrder();
  });

  foldBtn?.addEventListener('click', () => {
    state.folded = !state.folded;
    if (bodyEl) bodyEl.hidden = state.folded;
    foldBtn.setAttribute('aria-expanded', String(!state.folded));
    foldBtn.textContent = state.folded ? 'Unfold table ▾' : 'Fold table ▴';
    host.dataset.biasGrainSeam = state.folded ? 'folded' : 'active';
  });

  const onDocKeyDown = (ev) => {
    if (ev.key === 'Escape' && state.selectedTerm && !state.destroyed && !host.closest('[hidden]')) {
      ev.preventDefault();
      closePassageway(true);
    }
  };
  if (typeof document !== 'undefined') document.addEventListener('keydown', onDocKeyDown);
  host.addEventListener('keydown', onDocKeyDown);

  let resizeTimer = null;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!state.destroyed && !state.folded) drawCloth();
    }, 110);
  };
  if (typeof window !== 'undefined') window.addEventListener('resize', onResize);

  // Kick off Experiment-A shard loading once.
  const loader = options.sourcesPromise || ensureExperimentASources();
  Promise.resolve(loader)
    .then((srcState) => {
      if (state.destroyed) return;
      state.sourceState = srcState;
      state.loadError = null;
      drawCloth();
      renderPassageway();
    })
    .catch((err) => {
      if (state.destroyed) return;
      state.loadError = err?.message || 'unavailable';
      drawCloth();
    });

  return {
    sync({ workIdA, workIdB, sourceIdA = '', sourceIdB = '', route = 'A_B' } = {}) {
      const changed = state.workIdA !== workIdA
        || state.workIdB !== workIdB
        || state.sourceIdA !== sourceIdA
        || state.sourceIdB !== sourceIdB
        || state.route !== route;
      state.workIdA = workIdA || state.workIdA;
      state.workIdB = workIdB || state.workIdB;
      state.sourceIdA = sourceIdA || '';
      state.sourceIdB = sourceIdB || '';
      state.route = route === 'B_A' ? 'B_A' : 'A_B';
      if (changed && state.sourceState) {
        drawCloth();
        renderPassageway();
      }
    },
    selectThread,
    closePassageway,
    setTauLex(val) {
      const clamped = Math.max(4, Math.min(72, Math.round(Number(val) / 2) * 2));
      state.tauLex = clamped;
      if (tauInput) tauInput.value = String(clamped);
      if (tauOut) tauOut.textContent = `${clamped} (±${Math.round((clamped / 72) * 100)}%)`;
      drawCloth();
      renderPassageway();
    },
    getState() {
      return {
        workIdA: state.workIdA,
        workIdB: state.workIdB,
        sourceIdA: state.sourceIdA,
        sourceIdB: state.sourceIdB,
        route: state.route,
        tauLex: state.tauLex,
        selectedTerm: state.selectedTerm,
        folded: state.folded,
        lastRenderMs: state.lastRenderMs,
        tally: state.lastGrain?.tally || null
      };
    },
    destroy() {
      state.destroyed = true;
      clearTimeout(resizeTimer);
      if (typeof document !== 'undefined') document.removeEventListener('keydown', onDocKeyDown);
      host.removeEventListener('keydown', onDocKeyDown);
      if (typeof window !== 'undefined') window.removeEventListener('resize', onResize);
      delete host.dataset.biasGrainSeam;
      host.replaceChildren();
    }
  };
}
