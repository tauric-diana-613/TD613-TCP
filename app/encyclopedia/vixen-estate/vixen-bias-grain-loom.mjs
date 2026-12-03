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

function fingerprintText(str) {
  const s = String(str || '');
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 2246822519) >>> 0;
  }
  return `${s.length}:${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

/**
 * BG-03: Strict selected-manifestation validation.
 * Never silently substitutes a primary edition when an explicit source_file_id
 * is missing or belongs to a different Work.
 */
export function resolveValidatedManifestation(sourceState, workId, requestedSourceId = '') {
  if (!sourceState || !workId) {
    return {
      ok: false,
      status: 'HELD_WORK_SOURCE_UNAVAILABLE',
      workId: workId || '',
      requestedSourceId: requestedSourceId || '',
      reason: 'Source state or Work identifier unavailable.'
    };
  }
  const reqId = String(requestedSourceId || '').trim();
  if (reqId) {
    const rec = sourceState.bySourceId?.get(reqId) || null;
    if (!rec) {
      return {
        ok: false,
        status: 'HELD_MISSING_MANIFESTATION',
        workId,
        requestedSourceId: reqId,
        reason: `Requested manifestation ${reqId} is not present in the loaded Experiment-A shards (no silent fallback to primary edition).`
      };
    }
    if (rec.work_id !== workId) {
      return {
        ok: false,
        status: 'HELD_MANIFESTATION_WORK_MISMATCH',
        workId,
        requestedSourceId: reqId,
        actualWorkId: rec.work_id,
        reason: `Manifestation ${reqId} belongs to ${rec.work_id}, not requested Work ${workId} (no silent substitution).`
      };
    }
    if (typeof rec.text_body !== 'string' || !rec.text_body.length) {
      return {
        ok: false,
        status: 'HELD_MANIFESTATION_BODY_UNAVAILABLE',
        workId,
        requestedSourceId: reqId,
        reason: `Manifestation ${reqId} has no readable text body.`
      };
    }
    return { ok: true, status: 'EXPLICIT_MANIFESTATION_VERIFIED', rec };
  }
  const primary = sourceState.primaryByWorkId?.get(workId) || null;
  if (!primary || typeof primary.text_body !== 'string' || !primary.text_body.length) {
    return {
      ok: false,
      status: 'HELD_WORK_SOURCE_UNAVAILABLE',
      workId,
      requestedSourceId: '',
      reason: `No verified readable manifestation loaded for Work ${workId}.`
    };
  }
  return { ok: true, status: 'DEFAULT_PRIMARY_EDITION', rec: primary };
}

/**
 * Build a strictly source-attributed passageway object for one selected thread.
 * BG-04: Distinguishes original binary SHA-256 vs extracted derivative SHA-256,
 * verifies exact binding to the text measured by composeBiasGrain, and reports
 * exact character/window/line/token coordinates.
 */
export function buildThreadPassageway({
  grain,
  term,
  leadRecord,
  answerRecord,
  leadIndex = null,
  answerIndex = null,
  leadOccCursor = null,
  answerOccCursor = null,
  measuredLead = null,
  measuredAnswer = null,
  corpusReference = null
}) {
  const thread = grain?.threads?.find((t) => t.term === term);
  if (!thread) return null;

  // BG-04: Bind passageway strictly to the exact text measured.
  if (measuredLead) {
    const leadFp = fingerprintText(leadRecord?.text_body || '');
    if (
      (measuredLead.source_file_id && leadRecord?.source_file_id && measuredLead.source_file_id !== leadRecord.source_file_id) ||
      (measuredLead.text_fingerprint && measuredLead.text_fingerprint !== leadFp)
    ) {
      return {
        held: true,
        status: 'HELD_PASSAGEWAY_TEXT_MISMATCH',
        side: 'LEAD',
        reason: 'Lead passageway text does not match the exact manifestation text measured by the Bias Grain.'
      };
    }
  }
  if (measuredAnswer) {
    const ansFp = fingerprintText(answerRecord?.text_body || '');
    if (
      (measuredAnswer.source_file_id && answerRecord?.source_file_id && measuredAnswer.source_file_id !== answerRecord.source_file_id) ||
      (measuredAnswer.text_fingerprint && measuredAnswer.text_fingerprint !== ansFp)
    ) {
      return {
        held: true,
        status: 'HELD_PASSAGEWAY_TEXT_MISMATCH',
        side: 'ANSWER',
        reason: 'Answering passageway text does not match the exact manifestation text measured by the Bias Grain.'
      };
    }
  }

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

  const leadExcerpt = buildExcerptWindow(leadRecord?.text_body || '', activeLeadOcc);
  const answerExcerpt = buildExcerptWindow(answerRecord?.text_body || '', activeAnswerOcc);

  return {
    schema: BIAS_GRAIN_LOOM_CONTRACT.schema,
    held: false,
    corpusReference: corpusReference || null,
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
      original_binary_sha256: leadRecord?.declared_source_sha256 || leadRecord?.source_sha256 || null,
      extracted_derivative_sha256: leadRecord?.derivative_sha256 || leadRecord?.body_sha256 || null,
      measured_text_fingerprint: fingerprintText(leadRecord?.text_body || ''),
      measured_text_bound: true,
      sha256: leadRecord?.declared_source_sha256 || leadRecord?.derivative_sha256 || '',
      human_gate_required: Boolean(leadRecord?.human_gate_required),
      gate_num: leadRecord?.gate_num ?? null,
      totalTokens: lIdx.totalTokens,
      charLength: lIdx.charLength,
      lineCount: lIdx.lineCount,
      occurrenceCount: leadOccs.length,
      occurrenceCursor: activeLeadCursor,
      charSpan: leadExcerpt ? [leadExcerpt.startChar, leadExcerpt.endChar] : null,
      windowSpan: leadExcerpt ? [leadExcerpt.windowStart, leadExcerpt.windowEnd] : null,
      excerpt: leadExcerpt
    },
    answer: {
      order: grain.answer.order,
      work_id: answerRecord?.work_id || grain.answer.work_id,
      source_file_id: answerRecord?.source_file_id || '',
      title: grain.answer.title,
      original_filename: answerRecord?.original_filename || grain.answer.file,
      edition: formatManifestationEdition(answerRecord),
      original_binary_sha256: answerRecord?.declared_source_sha256 || answerRecord?.source_sha256 || null,
      extracted_derivative_sha256: answerRecord?.derivative_sha256 || answerRecord?.body_sha256 || null,
      measured_text_fingerprint: fingerprintText(answerRecord?.text_body || ''),
      measured_text_bound: true,
      sha256: answerRecord?.declared_source_sha256 || answerRecord?.derivative_sha256 || '',
      human_gate_required: Boolean(answerRecord?.human_gate_required),
      gate_num: answerRecord?.gate_num ?? null,
      totalTokens: aIdx.totalTokens,
      charLength: aIdx.charLength,
      lineCount: aIdx.lineCount,
      occurrenceCount: answerOccs.length,
      occurrenceCursor: activeAnswerCursor,
      charSpan: answerExcerpt ? [answerExcerpt.startChar, answerExcerpt.endChar] : null,
      windowSpan: answerExcerpt ? [answerExcerpt.windowStart, answerExcerpt.windowEnd] : null,
      excerpt: answerExcerpt,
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
 * Second Fitting: Render the Bias Grain SVG with Opus First-Edition material expressivity
 * (translucent diagonal cloth drape gores, subtle reach-and-tension-modulated seam curvature,
 * high-contrast thread state anatomy, generous touch targets) without inventing unsupported
 * mathematical meaning.
 */
export function renderOperableBiasGrainSVG(g, {
  width = 1200,
  height = 420,
  selectedTerm = null,
  compact = false,
  corpusReference = null
} = {}) {
  const W = Math.max(320, Math.round(width));
  const H = Math.max(260, Math.round(height));
  const top = compact ? 30 : 34;
  const bot = H - (compact ? 34 : 38);
  const clothH = bot - top;
  const sx = W / 2;
  const bow = Math.max(-1, Math.min(1, g.reach.asymmetry)) * W * 0.068;

  // Local lexical seam tension: joined threads pull the seam slightly taut while frayed threads relax it
  // (strictly bounded ±3.6px modulation derived solely from measured thread states at height y).
  const localPull = (pNorm) => {
    let acc = 0;
    for (const t of g.threads) {
      const dy = pNorm - t.posLead;
      const w = Math.exp(-(dy * dy) / 0.008);
      if (t.state === 'JOINED') acc += w * 0.65;
      else if (t.state === 'RAW') acc -= w * 0.45;
    }
    return Math.max(-3.6, Math.min(3.6, acc * 0.9));
  };

  const seamX = (y) => {
    const p = Math.max(0, Math.min(1, (y - top) / Math.max(1, clothH)));
    return sx - bow * Math.sin(Math.PI * p) + localPull(p);
  };
  const maxW = Math.max(...g.threads.map((t) => t.weight), 1e-9);
  const yOf = (p) => top + 8 + p * (clothH - 16);
  const uid = 'bgl' + Math.abs((g.lead.work_id.length * 31) ^ (g.lag * 7));

  let seamD = '';
  for (let i = 0; i <= 48; i++) {
    const y = top + (i / 48) * clothH;
    seamD += (i ? ' L' : 'M') + r2(seamX(y)) + ' ' + r2(y);
  }
  const margin = compact ? 8 : 14;
  const leftPoly = `M${margin} ${top} ${seamD.replace(/^M/, 'L')} L${margin} ${bot}Z`;
  const rightPoly = `M${W - margin} ${top} ${seamD.replace(/^M/, 'L')} L${W - margin} ${bot}Z`;

  // Optical cloth drape gores (6 diagonal pleats per panel, purely optical relief mirroring Opus First Edition).
  const buildOpticalGores = (isLeft) => {
    const gores = [];
    const count = 6;
    const M = 16;
    for (let gi = 0; gi < count; gi++) {
      const f0 = (gi + 0.12) / count;
      const f1 = (gi + 0.64) / count;
      const edgeA = [];
      const edgeB = [];
      const arris = [];
      for (let i = 0; i <= M; i++) {
        const y = top + (i / M) * clothH;
        const lim = isLeft ? (seamX(y) - 2) : (seamX(y) + 2);
        const outer = isLeft ? margin : (W - margin);
        const span = lim - outer;
        const skew = ((i / M) - 0.5) * span * 0.24;
        const wave = Math.sin((i / M) * Math.PI * 2 + gi * PHI) * (compact ? 2.2 : 3.8);
        const clampX = (v) => Math.max(Math.min(outer, lim), Math.min(Math.max(outer, lim), v));
        const x0 = clampX(outer + span * f0 + skew + wave);
        const x1 = clampX(outer + span * f1 + skew + wave);
        const xm = (x0 + x1) * 0.5;
        edgeA.push(`${r2(x0)} ${r2(y)}`);
        edgeB.unshift(`${r2(x1)} ${r2(y)}`);
        arris.push(`${i ? 'L' : 'M'}${r2(xm)} ${r2(y)}`);
      }
      const dPoly = `M${edgeA.join(' L')} L${edgeB.join(' L')} Z`;
      const fill = isLeft
        ? (gi % 2 === 0 ? 'rgba(255,253,248,0.42)' : 'rgba(198,188,172,0.18)')
        : (gi % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.22)');
      const arrisStroke = isLeft ? 'rgba(255,255,255,0.52)' : 'rgba(232,215,168,0.11)';
      gores.push(`<path d="${dPoly}" fill="${fill}"/><path d="${arris.join(' ')}" fill="none" stroke="${arrisStroke}" stroke-width="0.7"/>`);
    }
    return gores.join('');
  };

  const parts = [];
  parts.push(`<defs>
    <linearGradient id="${uid}V" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#faf7f0"/><stop offset="0.55" stop-color="#eee8dc"/><stop offset="1" stop-color="#ded6c7"/></linearGradient>
    <linearGradient id="${uid}N" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#20252d"/><stop offset="0.55" stop-color="#111419"/><stop offset="1" stop-color="#07080b"/></linearGradient>
    <linearGradient id="${uid}SM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a9" stop-opacity=".18"/><stop offset="0.5" stop-color="#f5ecd6" stop-opacity=".68"/><stop offset="1" stop-color="#fff2a9" stop-opacity=".18"/></linearGradient>
    <clipPath id="${uid}CL"><path d="${leftPoly}"/></clipPath>
    <clipPath id="${uid}CR"><path d="${rightPoly}"/></clipPath>
  </defs>`);
  parts.push(`<path d="${leftPoly}" fill="url(#${uid}V)" pointer-events="none"/><path d="${rightPoly}" fill="url(#${uid}N)" pointer-events="none"/>`);
  parts.push(`<g clip-path="url(#${uid}CL)" aria-hidden="true" pointer-events="none">${buildOpticalGores(true)}</g>`);
  parts.push(`<g clip-path="url(#${uid}CR)" aria-hidden="true" pointer-events="none">${buildOpticalGores(false)}</g>`);

  // Faint unreached counter-bias grain of the answering Work.
  const own = [];
  for (const o of g.answerOwn) {
    if (o.reached) continue;
    const y = yOf(o.pos), x0 = seamX(y) + 8;
    const reachLen = (compact ? 64 : 128) + (o.weight / maxW) * (compact ? 94 : 210);
    own.push(`<path d="M${r2(x0)} ${r2(y)} L${r2(Math.min(W - margin - 4, x0 + reachLen))} ${r2(y - reachLen)}" stroke="#cfd4da" stroke-opacity=".2" stroke-width=".85"><title>${esc(o.term)} — belongs to ${esc(g.answer.title)} only; never reached by the lead</title></path>`);
  }
  parts.push(`<g clip-path="url(#${uid}CR)" aria-hidden="true" pointer-events="none">${own.join('')}</g>`);
  // Luminous optical seam fold shadow + basted stitch line
  parts.push(`<path d="${seamD}" fill="none" stroke="#000000" stroke-opacity=".35" stroke-width="5" aria-hidden="true" pointer-events="none"/>`);
  parts.push(`<path d="${seamD}" fill="none" stroke="url(#${uid}SM)" stroke-width="1.35" stroke-dasharray="6 4" aria-hidden="true" pointer-events="none"/>`);

  // Sort threads top-to-bottom by posLead for natural keyboard Tab order along the seam.
  const ordered = g.threads.map((t, origIdx) => ({ t, origIdx }))
    .sort((a, b) => a.t.posLead - b.t.posLead || a.t.rank - b.t.rank);

  const hitStrokeW = compact ? 6.5 : 5;
  const pinHitR = compact ? 5.5 : 4.5;

  const threadGroups = [];
  let prevPinY = -100;
  let pinLane = 0;
  for (const { t, origIdx } of ordered) {
    const isSel = selectedTerm === t.term;
    const dimmed = Boolean(selectedTerm && !isSel);
    const yL = yOf(t.posLead), xs = seamX(yL);
    if (Math.abs(yL - prevPinY) < (compact ? 10 : 8.5)) pinLane = (pinLane + 1) % 4;
    else pinLane = 0;
    prevPinY = yL;
    const pinShift = pinLane * (compact ? 11.5 : 9.5);
    const pinX = xs - pinShift;
    const pinY = yL + pinShift;
    const sw = (compact ? 0.95 : 0.8) + (compact ? 2.4 : 2.35) * (t.weight / maxW);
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

    const ink = isSel ? '#b52256' : (t.state === 'RAW' ? '#6d737c' : (t.state === 'LOOSE' ? '#5e451e' : '#1b1f26'));
    const opL = isSel ? 1 : (dimmed ? 0.24 : (t.state === 'RAW' ? 0.62 : 0.92));

    let rightVisual = '';
    let rightHit = '';
    let seamVisual = '';
    let seamHit = '';

    if (t.state === 'RAW') {
      const fringes = [];
      for (let f = 0; f < 3; f++) {
        fringes.push(`<line x1="${r2(xs)}" y1="${r2(yL)}" x2="${r2(xs + 7 + f * 2.5)}" y2="${r2(yL - 4.5 + f * 4.5)}" stroke="${isSel ? '#ff91af' : '#9ca3ad'}" stroke-opacity="${dimmed ? 0.25 : 0.85}" stroke-width="${isSel ? 1.5 : 0.9}" pointer-events="none"/>`);
      }
      seamVisual = fringes.join('')
        + `<circle class="bg-seam-node" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${isSel ? 4.8 : (compact ? 3.2 : 2.6)}" fill="${isSel ? '#ff91af' : '#9ca3ad'}" fill-opacity="${dimmed ? 0.3 : 1}" stroke="#090a0d" stroke-width="1"/>`;
      seamHit = `<circle class="bg-seam-hit" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${pinHitR}" fill="transparent"/>`;
    } else {
      const yR = yOf(t.posAnswer), xr = seamX(yR);
      if (t.state === 'JOINED') {
        const bridgeD = `M${r2(xs)} ${r2(yL)} L${r2(xr)} ${r2(yR)}`;
        seamVisual = `<path d="${bridgeD}" stroke="${isSel ? '#fff2a9' : '#f2dfab'}" stroke-opacity="${dimmed ? 0.28 : 0.95}" stroke-width="${r2(sw + (isSel ? 1.3 : 0.55))}" pointer-events="none"/>`
          + `<circle class="bg-seam-node" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${isSel ? 4.6 : (compact ? 3.3 : 2.7)}" fill="${isSel ? '#fff2a9' : '#f2dfab'}" fill-opacity="${dimmed ? 0.32 : 1}" stroke="#090a0d" stroke-width="1"/>`
          + (isSel ? `<circle cx="${r2(xr)}" cy="${r2(yR)}" r="4.2" fill="#fff2a9" stroke="#090a0d" stroke-width="1.1" pointer-events="none"/>` : '');
        seamHit = `<circle class="bg-seam-hit" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${pinHitR}" fill="transparent"/>`;
        let dR = '';
        for (let s = 0; s <= 18; s++) {
          const u = s / 18;
          const x = xr + u * (W - margin - xr);
          const y = yR - u * (W - margin - xr);
          dR += (s ? ' L' : 'M') + r2(x + drape(x, y, k + 1) * u) + ' ' + r2(y + drape(y, x, k + 1) * u);
        }
        rightVisual = `<path d="${dR}" fill="none" stroke="${isSel ? '#fff2a9' : '#f2dfab'}" stroke-opacity="${isSel ? 1 : (dimmed ? 0.22 : 0.9)}" stroke-width="${r2(sw + (isSel ? 1 : 0.1))}" pointer-events="none"/>`;
        rightHit = `<path d="${dR}" fill="none" stroke="transparent" stroke-width="${hitStrokeW}" pointer-events="stroke"/>`;
      } else {
        const arcOut = (compact ? 18 : 30) + Math.min(22, Math.abs(yR - yL) * 0.14);
        const tailD = `M${r2(xs)} ${r2(yL)} Q${r2(xs + arcOut)} ${r2((yL + yR) / 2)} ${r2(xr + (compact ? 11 : 15))} ${r2(yR)}`;
        seamVisual = `<path d="${tailD}" fill="none" stroke="${isSel ? '#fff2a9' : '#f0b96b'}" stroke-opacity="${isSel ? 1 : (dimmed ? 0.25 : 0.85)}" stroke-width="${isSel ? 1.8 : 1.15}" stroke-dasharray="3 2.8" pointer-events="none"/>`
          + `<circle class="bg-seam-node" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${isSel ? 4.6 : (compact ? 3.3 : 2.7)}" fill="#090a0d" stroke="${isSel ? '#fff2a9' : '#f0b96b'}" stroke-opacity="${dimmed ? 0.35 : 1}" stroke-width="1.35"/>`
          + `<circle cx="${r2(xr + (compact ? 11 : 15))}" cy="${r2(yR)}" r="${isSel ? 3.8 : 2.3}" fill="${isSel ? '#fff2a9' : '#f0b96b'}" fill-opacity="${isSel ? 1 : (dimmed ? 0.28 : 0.9)}" pointer-events="none"/>`;
        seamHit = `<circle class="bg-seam-hit" cx="${r2(pinX)}" cy="${r2(pinY)}" r="${pinHitR}" fill="transparent"/>`;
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
          `<path class="bg-thread-vis" d="${dL}" fill="none" stroke="${ink}" stroke-opacity="${opL}" stroke-width="${r2(sw + (isSel ? 1 : 0))}" pointer-events="none"/>` +
          `<path class="bg-thread-hit" d="${dL}" fill="none" stroke="transparent" stroke-width="${hitStrokeW}" pointer-events="stroke"/>` +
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

  const refTag = corpusReference
    ? ` · ${corpusReference.work_count}-Work ref${corpusReference.coverage !== 'COMPLETE_39_WORKS_60_MANIFESTATIONS' && corpusReference.work_count !== 32 ? ' [HELD PARTIAL]' : ''}`
    : '';
  const footLeft = `${g.tally.JOINED} JOINED · ${g.tally.LOOSE} LOOSE · ${g.tally.RAW} RAW of 39 · τ_lex = ${g.lag} (±${Math.round(g.tolerance * 100)}%)${refTag}`;
  parts.push(`<text x="${margin + 4}" y="${H - 12}" font-family="ui-monospace,monospace" font-size="${compact ? 8 : 10}" fill="#b8bcc2" letter-spacing=".06em">${esc(footLeft)}</text>`);
  if (!compact) {
    parts.push(`<text x="${W - margin - 4}" y="${H - 12}" text-anchor="end" font-family="ui-monospace,monospace" font-size="10" fill="#9aa0a6" letter-spacing=".06em">select any thread for its manuscript passageway · lexical co-occurrence only</text>`);
  }

  return `<svg class="bg-grain-svg bg-grain-svg--operable" viewBox="0 0 ${W} ${H}" width="100%" role="group" xmlns="http://www.w3.org/2000/svg" aria-label="The Bias Grain pattern table: ${esc(g.lead.title)} leading ${esc(g.answer.title)}; ${g.tally.JOINED} joined, ${g.tally.LOOSE} loose, ${g.tally.RAW} frayed of 39 threads. Select any thread to read its source passage.">${parts.join('')}</svg>`;
}

// ── Shared cached Experiment-A source map (BG-02: explicit shard status, zero silent shard-3 drop) ──
let cachedSourceState = null;
let inflightSourceLoad = null;

export function buildCorpusReferenceDescriptor(sourceState) {
  if (sourceState?.corpusReference) return sourceState.corpusReference;
  const workCount = sourceState?.primaryByWorkId?.size || 0;
  const manifestationCount = sourceState?.bySourceId?.size || 0;
  const is39 = workCount === 39 && manifestationCount === 60;
  const is32 = workCount === 32 && manifestationCount === 53;
  return {
    corpus_id: is39
      ? 'td613.vixen.experiment-a.39works-60manifestations/v1'
      : (is32 ? 'td613.vixen.experiment-a.32works-53manifestations/v1' : `td613.vixen.experiment-a.custom-${workCount}works/v1`),
    coverage: is39
      ? 'COMPLETE_39_WORKS_60_MANIFESTATIONS'
      : (is32 ? 'BASELINE_32_WORKS_53_MANIFESTATIONS' : 'HELD_PARTIAL_CORPUS'),
    work_count: workCount,
    manifestation_count: manifestationCount,
    shard_status: sourceState?.shardStatus || { part1: 'VERIFIED', part2: 'VERIFIED', part3: is39 ? 'VERIFIED' : 'NOT_LOADED' },
    shard3_error: sourceState?.shard3Error || null
  };
}

async function ensureExperimentASources() {
  if (cachedSourceState) return cachedSourceState;
  if (!inflightSourceLoad) {
    inflightSourceLoad = (async () => {
      const [s1, s2] = await Promise.all([
        loadExperimentAShard(1),
        loadExperimentAShard(2)
      ]);
      let s3 = null;
      let shard3Error = null;
      try {
        s3 = await loadExperimentAShard(3);
      } catch (err) {
        shard3Error = err?.message || String(err);
      }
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
      const shardStatus = {
        part1: 'VERIFIED',
        part2: 'VERIFIED',
        part3: s3 ? 'VERIFIED' : 'HELD_SHARD3_UNAVAILABLE'
      };
      const corpusReference = {
        corpus_id: s3
          ? 'td613.vixen.experiment-a.39works-60manifestations/v1'
          : 'td613.vixen.experiment-a.32works-53manifestations.held-shard3/v1',
        coverage: s3
          ? 'COMPLETE_39_WORKS_60_MANIFESTATIONS'
          : 'HELD_PARTIAL_32_WORKS_SHARD3_UNAVAILABLE',
        work_count: primaryByWorkId.size,
        manifestation_count: bySourceId.size,
        shard_status: shardStatus,
        shard3_error: shard3Error
      };
      const spanIndexCache = new Map();
      cachedSourceState = { bySourceId, primaryByWorkId, spanIndexCache, shardStatus, shard3Error, corpusReference };
      return cachedSourceState;
    })().catch((err) => {
      inflightSourceLoad = null;
      throw err;
    });
  }
  return inflightSourceLoad;
}

/**
 * Build the Salon-bound Grain corpus using strictly validated manifestations
 * for the two active Salon Works (BG-03) and explicit measured-text fingerprints (BG-04).
 */
function buildSalonBoundCorpus(sourceState, activeValidations) {
  const works = [];
  const measuredByWorkId = new Map();
  for (const [workId, defaultRec] of sourceState.primaryByWorkId.entries()) {
    const rec = activeValidations.get(workId) || defaultRec;
    const text = rec.text_body || '';
    measuredByWorkId.set(workId, {
      work_id: workId,
      source_file_id: rec.source_file_id,
      text_fingerprint: fingerprintText(text),
      original_binary_sha256: rec.declared_source_sha256 || rec.source_sha256 || null,
      extracted_derivative_sha256: rec.derivative_sha256 || rec.body_sha256 || null
    });
    works.push({
      work_id: workId,
      source_file_id: rec.source_file_id,
      file: rec.original_filename,
      title: String(rec.original_filename || workId).replace(/\.(md|pdf)$/i, ''),
      text
    });
  }
  return { corpus: buildGrainCorpus(works), measuredByWorkId };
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
    salonFocusMode: false,
    destroyed: false,
    lastGrain: null,
    lastRenderMs: 0,
    corpusKey: '',
    corpus: null,
    measuredByWorkId: null,
    corpusReference: null,
    heldStatus: null,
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
          <button type="button" class="bgl-plain-btn" id="bglFocusModeBtn" aria-pressed="false" title="Reversible visual alternative: focus on the Bias Grain pattern table alone, or show First-Edition Bias Draft and Diapason alongside">Grain focus</button>
          <a href="#bcBiasDraft">Bias Draft (1st Ed.) ↓</a>
          <a href="#vixenDollhouseDiapason">Diapason ↓</a>
          <a href="./vixen-estate/vixen-bias-grain-edition.html">Standalone Grain &amp; Threshold ↗</a>
        </span>
      </div>
    </div>
  `;

  const tauInput = host.querySelector('#bglTauLexInput');
  const tauOut = host.querySelector('#bglTauLexOut');
  const flipBtn = host.querySelector('#bglFlipBtn');
  const foldBtn = host.querySelector('#bglFoldBtn');
  const focusModeBtn = host.querySelector('#bglFocusModeBtn');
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
    if (state.heldStatus || !state.selectedTerm || !state.lastGrain || !state.sourceState) {
      passageEl.hidden = true;
      passageEl.replaceChildren();
      return;
    }

    const g = state.lastGrain;
    const leadId = g.lead.work_id;
    const ansId = g.answer.work_id;
    const reqLeadSrc = state.route === 'B_A' ? state.sourceIdB : state.sourceIdA;
    const reqAnsSrc = state.route === 'B_A' ? state.sourceIdA : state.sourceIdB;
    const leadVal = resolveValidatedManifestation(state.sourceState, leadId, reqLeadSrc);
    const ansVal = resolveValidatedManifestation(state.sourceState, ansId, reqAnsSrc);
    if (!leadVal.ok || !ansVal.ok) {
      passageEl.hidden = true;
      passageEl.replaceChildren();
      return;
    }
    const leadRec = leadVal.rec;
    const ansRec = ansVal.rec;

    const pw = buildThreadPassageway({
      grain: g,
      term: state.selectedTerm,
      leadRecord: leadRec,
      answerRecord: ansRec,
      leadIndex: getSpanIndex(state.sourceState, leadRec),
      answerIndex: getSpanIndex(state.sourceState, ansRec),
      leadOccCursor: state.leadOccCursor,
      answerOccCursor: state.answerOccCursor,
      measuredLead: state.measuredByWorkId?.get(leadId) || null,
      measuredAnswer: state.measuredByWorkId?.get(ansId) || null,
      corpusReference: state.corpusReference
    });

    if (!pw || pw.held) {
      if (pw?.held) {
        passageEl.innerHTML = `<p class="bgl-loading">${esc(pw.status)}: ${esc(pw.reason)}</p>`;
        passageEl.hidden = false;
        return;
      }
      state.selectedTerm = null;
      passageEl.hidden = true;
      passageEl.replaceChildren();
      return;
    }

    const shortSha = (hex) => (hex ? String(hex).slice(0, 12) : '—');
    const renderDigestMeta = (sideObj) => {
      const orig = sideObj.original_binary_sha256;
      const deriv = sideObj.extracted_derivative_sha256;
      if (orig && deriv && orig !== deriv) {
        return `orig <code>${esc(shortSha(orig))}</code> · text <code>${esc(shortSha(deriv))}</code>`;
      }
      if (deriv || orig) {
        return `sha256 <code>${esc(shortSha(deriv || orig))}</code>`;
      }
      return '';
    };

    const renderExcerpt = (sideObj, sideRole, navPrefix) => {
      const ex = sideObj.excerpt;
      const gateTag = sideObj.human_gate_required
        ? `<span class="bgl-pw-gate">Gate #${sideObj.gate_num} unadjudicated</span>`
        : '';
      const digestStr = renderDigestMeta(sideObj);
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
          <p class="bgl-pw-meta">${esc(sideObj.original_filename)} · ${esc(sideObj.edition)} · <code>${esc(sideObj.source_file_id)}</code>${digestStr ? ' · ' + digestStr : ''}</p>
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
          <code>${esc(sideObj.source_file_id)}</code>${digestStr ? ' · ' + digestStr : ''} ·
          line ${ex.line} · chars [${ex.startChar}..${ex.endChar}] · token ${ex.tokenIndex + 1}/${sideObj.totalTokens} (${Math.round(ex.normPos * 100)}%)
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
      state.heldStatus = { status: 'HELD_CORPUS_LOAD_FAILED', reason: state.loadError };
      host.dataset.biasGrainSeam = 'held';
      stageEl.innerHTML = `<p class="bgl-loading">Bias Grain HELD — Experiment-A corpus shards unavailable (${esc(state.loadError)}).</p>`;
      return;
    }
    if (!state.sourceState || !state.workIdA || !state.workIdB || state.workIdA === state.workIdB) return;

    state.corpusReference = buildCorpusReferenceDescriptor(state.sourceState);

    // BG-03: Strictly validate both active Salon manifestations (no silent substitution).
    const valA = resolveValidatedManifestation(state.sourceState, state.workIdA, state.sourceIdA);
    const valB = resolveValidatedManifestation(state.sourceState, state.workIdB, state.sourceIdB);
    if (!valA.ok || !valB.ok) {
      const fail = !valA.ok ? valA : valB;
      state.heldStatus = { status: fail.status, workId: fail.workId, requestedSourceId: fail.requestedSourceId, reason: fail.reason };
      state.lastGrain = null;
      host.dataset.biasGrainSeam = 'held';
      host.dataset.heldStatus = fail.status;
      stageEl.innerHTML = `<p class="bgl-loading" role="status"><strong>${esc(fail.status)}</strong> — ${esc(fail.reason)}</p>`;
      if (passageEl) {
        passageEl.hidden = true;
        passageEl.replaceChildren();
      }
      return;
    }

    state.heldStatus = null;
    delete host.dataset.heldStatus;
    host.dataset.biasGrainSeam = state.folded ? 'folded' : 'active';
    host.dataset.corpusReference = state.corpusReference.corpus_id;

    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const corpusKey = `${state.workIdA}:${valA.rec.source_file_id}|${state.workIdB}:${valB.rec.source_file_id}|${state.corpusReference.corpus_id}`;
    if (state.corpusKey !== corpusKey || !state.corpus) {
      const activeValidations = new Map([
        [state.workIdA, valA.rec],
        [state.workIdB, valB.rec]
      ]);
      const built = buildSalonBoundCorpus(state.sourceState, activeValidations);
      state.corpus = built.corpus;
      state.measuredByWorkId = built.measuredByWorkId;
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
    const svgH = compact ? 320 : 420;

    stageEl.innerHTML = renderOperableBiasGrainSVG(grain, {
      width: svgW,
      height: svgH,
      selectedTerm: state.selectedTerm,
      compact,
      corpusReference: state.corpusReference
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
      const lRec = state.route === 'B_A' ? valB.rec : valA.rec;
      const aRec = state.route === 'B_A' ? valA.rec : valB.rec;
      const lFmt = lRec?.format === 'pdf' ? 'PDF text' : 'MD';
      const aFmt = aRec?.format === 'pdf' ? 'PDF text' : 'MD';
      const covNote = state.corpusReference.coverage === 'HELD_PARTIAL_32_WORKS_SHARD3_UNAVAILABLE'
        ? ' · [HELD PARTIAL: shard 3 unavailable, 32-Work ref]'
        : ` · ${state.corpusReference.work_count}-Work ref`;
      manifestNoteEl.textContent = `Active editions: ${grain.lead.file} (${lFmt}) ▷ ${grain.answer.file} (${aFmt})${covNote} · lexical co-occurrence ≠ influence or authorship.`;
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
    host.dataset.biasGrainSeam = state.folded ? 'folded' : (state.heldStatus ? 'held' : 'active');
  });

  // Reversible Salon visual alternative: focus on Bias Grain as principal pattern table vs all editions.
  focusModeBtn?.addEventListener('click', () => {
    state.salonFocusMode = !state.salonFocusMode;
    focusModeBtn.setAttribute('aria-pressed', String(state.salonFocusMode));
    focusModeBtn.textContent = state.salonFocusMode ? 'Show all editions' : 'Grain focus';
    const root = typeof document !== 'undefined' ? document.getElementById('view-collection') : null;
    if (root) root.dataset.salonVisualAlternative = state.salonFocusMode ? 'grain-principal' : 'all-editions';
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
        salonFocusMode: state.salonFocusMode,
        heldStatus: state.heldStatus,
        corpusReference: state.corpusReference,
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
