/**
 * Transferable Inquiry-Lens & Counterfactual Stress-Test Kernel (v1)
 *
 * Opera-agnostic, browser/Node isomorphic presentation-and-probe kernel.
 * Contains zero host-infrastructure jargon and zero domain-specific ontology:
 * each host Opera injects its own `OperaLensManifest` and 4-method `HostBusAdapter`.
 *
 * Invariants:
 *   - Render-on-change only (zero autonomous RAF loops)
 *   - Fail-closed manifest validation (rejects getters, cycles, NaN, authority keys)
 *   - Honest abstention when overlap or comparison telemetry is below floor
 *   - Consequence-before-ontology (inline NOW / WHY / EXACT + plain delta before metrics)
 *   - Unpenalized Neutral (No Lens) and Fold Tool rest/exit controls
 *   - mutates_source_corpus = false · empirical_replication_credit = 0 · release_authority = false
 */

export const INQUIRY_LENS_KERNEL_SCHEMA = 'opera.inquiry-lens-kernel/v1';
export const FRAMING_RECEIPT_SCHEMA = 'opera.inquiry-lens.framing-receipt/v1';

const FORBIDDEN_AUTHORITY_KEYS = new Set([
  'release_authority',
  'scientific_promotion_authority',
  'auto_admit',
  'mutate_corpus',
  'bypass_human_closure'
]);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const clamp = (v, lo, hi) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
};

function assertPlainSafeGraph(value, seen = new Set(), depth = 0) {
  if (depth > 16) throw new TypeError('MANIFEST_DEPTH_EXCEEDED');
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new TypeError('MANIFEST_NON_FINITE_NUMBER');
    }
    return;
  }
  if (seen.has(value)) throw new TypeError('MANIFEST_CYCLE_DETECTED');
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (!(i in value)) throw new TypeError('MANIFEST_SPARSE_ARRAY');
      assertPlainSafeGraph(value[i], seen, depth + 1);
    }
  } else {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      throw new TypeError('MANIFEST_NON_PLAIN_OBJECT');
    }
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_AUTHORITY_KEYS.has(key)) {
        throw new TypeError(`MANIFEST_FORBIDDEN_AUTHORITY_KEY:${key}`);
      }
      const desc = Object.getOwnPropertyDescriptor(value, key);
      if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) {
        throw new TypeError(`MANIFEST_ACCESSOR_REJECTED:${key}`);
      }
      assertPlainSafeGraph(value[key], seen, depth + 1);
    }
  }
  seen.delete(value);
}

export function validateOperaLensManifest(manifest) {
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new TypeError('OPERA_LENS_MANIFEST_OBJECT_REQUIRED');
  }
  assertPlainSafeGraph(manifest);

  const reqStr = (v, name) => {
    if (typeof v !== 'string' || !v.trim()) throw new TypeError(`MANIFEST_MISSING_${name}`);
    return v.trim();
  };

  reqStr(manifest.opera_id, 'OPERA_ID');
  reqStr(manifest.instrument_title, 'INSTRUMENT_TITLE');
  reqStr(manifest.instrument_eyebrow, 'INSTRUMENT_EYEBROW');
  reqStr(manifest.claim_ceiling, 'CLAIM_CEILING');

  if (!manifest.now_why_exact || typeof manifest.now_why_exact !== 'object') {
    throw new TypeError('MANIFEST_MISSING_NOW_WHY_EXACT');
  }
  reqStr(manifest.now_why_exact.now, 'NOW');
  reqStr(manifest.now_why_exact.why, 'WHY');
  reqStr(manifest.now_why_exact.exact, 'EXACT');

  if (!Array.isArray(manifest.lenses) || manifest.lenses.length < 1 || manifest.lenses.length > 12) {
    throw new TypeError('MANIFEST_LENSES_BOUNDS');
  }
  const seenIds = new Set();
  for (const lens of manifest.lenses) {
    const id = reqStr(lens.id, 'LENS_ID');
    if (id === 'NEUTRAL') throw new TypeError('MANIFEST_RESERVED_LENS_ID_NEUTRAL');
    if (seenIds.has(id)) throw new TypeError(`MANIFEST_DUPLICATE_LENS_ID:${id}`);
    seenIds.add(id);
    reqStr(lens.label, 'LENS_LABEL');
    reqStr(lens.summary, 'LENS_SUMMARY');
    if (!Array.isArray(lens.focus_terms)) throw new TypeError(`MANIFEST_LENS_FOCUS_TERMS:${id}`);
    const min = Number(lens.weight_min ?? 0);
    const max = Number(lens.weight_max ?? 1);
    const def = Number(lens.default_weight ?? 0.6);
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min || def < min || def > max) {
      throw new TypeError(`MANIFEST_LENS_WEIGHT_BOUNDS:${id}`);
    }
  }
  return Object.freeze({ valid: true, opera_id: manifest.opera_id, lens_count: manifest.lenses.length });
}

/**
 * Computes real directional asymmetry between forward (I ▷ II) and reversed (II ▷ I)
 * encounters from a host comparison snapshot. Fails closed when data is unavailable.
 */
export function computeOrderAsymmetry(snapshot = null) {
  const fwd = snapshot?.tally;
  const rev = snapshot?.reverseTally;
  const totalFwd = Number(fwd?.total ?? ((fwd?.joined || 0) + (fwd?.loose || 0) + (fwd?.raw || 0)));
  if (!fwd || !Number.isFinite(totalFwd) || totalFwd < 3) {
    return Object.freeze({
      has_data: false,
      status: 'ABSTAIN_INSUFFICIENT_DATA',
      delta_joined: null,
      delta_loose: null,
      delta_raw: null,
      order_sensitive: null,
      clock_inversions: Number.isFinite(Number(snapshot?.clockInversions)) ? Number(snapshot.clockInversions) : null,
      summary: 'Abstained — load two manuscripts with retained shared terms to measure order sensitivity.'
    });
  }

  const hasReverse = Boolean(rev && Number.isFinite(Number(rev.joined)));
  const deltaJoined = hasReverse ? Number(fwd.joined || 0) - Number(rev.joined || 0) : 0;
  const deltaLoose = hasReverse ? Number(fwd.loose || 0) - Number(rev.loose || 0) : 0;
  const deltaRaw = hasReverse ? Number(fwd.raw || 0) - Number(rev.raw || 0) : 0;
  const clockInv = Number.isFinite(Number(snapshot?.clockInversions)) ? Number(snapshot.clockInversions) : 0;
  const orderSensitive = Boolean((hasReverse && (deltaJoined !== 0 || deltaLoose !== 0)) || clockInv > 0);

  let summary;
  if (!hasReverse) {
    summary = `Forward pass tracks ${fwd.joined} joined, ${fwd.loose} loose, and ${fwd.raw} absent terms (reverse pass unavailable).`;
  } else if (deltaJoined === 0 && deltaLoose === 0) {
    summary = clockInv > 0
      ? `Lexical counts stay balanced under reversal (${fwd.joined} joined), while ${clockInv} clock arrival inversion(s) distinguish I ▷ II from II ▷ I.`
      : `Forward and reversed readings yield identical joined/loose counts (${fwd.joined} joined, ${fwd.loose} loose) at current tolerance.`;
  } else {
    const sign = deltaJoined > 0 ? `+${deltaJoined}` : String(deltaJoined);
    summary = `Reversing encounter order shifts aligned threads by ${sign} joined (${fwd.joined} forward vs ${rev.joined} reversed) and ${deltaLoose >= 0 ? `+${deltaLoose}` : deltaLoose} loose.`;
  }

  return Object.freeze({
    has_data: true,
    status: orderSensitive ? 'ORDER_SENSITIVE' : 'SYMMETRIC_AT_TOLERANCE',
    delta_joined: deltaJoined,
    delta_loose: deltaLoose,
    delta_raw: deltaRaw,
    order_sensitive: orderSensitive,
    clock_inversions: clockInv,
    summary
  });
}

/**
 * Real Aperture-grade null-collapse & bridge fragility probe over actual host threads.
 * Sweeps tolerance to a strict baseline floor (nullThreshold) to test which cross-work
 * connections survive tight alignment versus collapse as tolerance artifacts.
 */
export function computeNullCollapseProbe(snapshot = null, {
  weight = 0.62,
  nullCheckActive = false,
  neutral = false,
  focusTerms = []
} = {}) {
  const threads = Array.isArray(snapshot?.threads) ? snapshot.threads : [];
  const tauLex = Number.isFinite(Number(snapshot?.tauLex)) ? Number(snapshot.tauLex) : 24;
  if (!threads.length) {
    return Object.freeze({
      has_data: false,
      status: 'ABSTAIN_INSUFFICIENT_OVERLAP',
      total_threads: 0,
      active_joined: 0,
      active_loose: 0,
      active_raw: 0,
      effective_tau: tauLex,
      null_threshold: Math.max(4, Math.round(tauLex * 0.35)),
      null_survivors: 0,
      preview_joined: 0,
      collapsed_links: 0,
      survival_ratio: null,
      lens_matched_terms: Object.freeze([]),
      lens_unshared_lead_terms: Object.freeze([]),
      fragility_status: 'ABSTAIN_NO_THREADS',
      summary: 'Abstained — waiting for active comparison thread telemetry before reporting stability.'
    });
  }

  const w = clamp(weight, 0, 1.2);
  // Strict null floor tightens alignment tolerance down to 35% of active window (min 4).
  const nullThreshold = Math.max(4, Math.round(tauLex * 0.35));
  // In Neutral (No Lens) mode, effective_tau remains the full baseline tauLex (unframed).
  // Under an active lens, effective_tau scales smoothly with Lens Weight from nullThreshold to tauLex.
  const effectiveTau = nullCheckActive
    ? nullThreshold
    : (neutral
      ? tauLex
      : Math.max(nullThreshold, Math.round(nullThreshold + (tauLex - nullThreshold) * clamp(w / 0.85, 0, 1))));

  let activeJoined = 0;
  let activeLoose = 0;
  let activeRaw = 0;
  let nullSurvivors = 0;
  let previewJoined = 0;

  const normalizedFocus = focusTerms
    .map((t) => String(t || '').toLowerCase().trim())
    .filter((t) => t.length >= 3);
  const matchedSharedTerms = [];
  const unsharedLeadTerms = [];

  for (const th of threads) {
    const state = String(th?.state || 'raw').toLowerCase();
    const absDelta = Number.isFinite(Number(th?.delta)) ? Math.abs(Number(th.delta)) : Infinity;
    const termLow = String(th?.term || '').toLowerCase();
    const isShared = state === 'joined' || state === 'loose';

    if (state === 'joined' || (state !== 'raw' && absDelta <= tauLex)) {
      activeJoined += 1;
      if (absDelta <= nullThreshold) nullSurvivors += 1;
      if (absDelta <= effectiveTau) previewJoined += 1;
    } else if (state === 'loose') {
      activeLoose += 1;
    } else {
      activeRaw += 1;
    }

    // Match exact token, prefix stem, or compound containing a >=5-char focus term
    // (avoids reverse substring false positives like "water" matching "breakwater").
    const matchesFocus = Boolean(
      termLow &&
      normalizedFocus.some((f) => termLow === f || termLow.startsWith(f) || (f.length >= 5 && termLow.includes(f)))
    );
    if (matchesFocus) {
      if (isShared) matchedSharedTerms.push(String(th.term));
      else unsharedLeadTerms.push(String(th.term));
    }
  }

  const collapsedLinks = Math.max(0, activeJoined - nullSurvivors);
  const survivalRatio = activeJoined > 0 ? +(nullSurvivors / activeJoined).toFixed(3) : null;

  let fragilityStatus;
  let summary;
  if (activeJoined === 0) {
    fragilityStatus = 'ABSTAIN_INSUFFICIENT_OVERLAP';
    summary = `Abstained — 0 joined retained-word bridges at τ=${tauLex} (${activeLoose} loose, ${activeRaw} absent). Lexical overlap cannot evaluate paraphrases or disjoint-vocabulary analogies.`;
  } else if (nullSurvivors === 0) {
    fragilityStatus = 'COLLAPSES_UNDER_NULL_TIGHTENING';
    summary = `Fragile lexical overlap: all ${activeJoined} aligned term(s) collapse at strict baseline (τ₀=${nullThreshold}; ${previewJoined}/${activeJoined} inside active window τ_eff=${effectiveTau}). Treat proximity as window-dependent (note: even-count term midpoints can also raise Δ).`;
  } else if (nullSurvivors <= 2) {
    fragilityStatus = 'SINGLE_BRIDGE_FRAGILE';
    summary = `Thin bridge: ${nullSurvivors} of ${activeJoined} aligned term(s) survive strict baseline (τ₀=${nullThreshold}; ${previewJoined}/${activeJoined} in τ_eff=${effectiveTau}); ${collapsedLinks} collapse. Inspect verbatim passages before framing a claim (lexical proximity ≠ agreement).`;
  } else {
    fragilityStatus = 'MULTI_BRIDGE_SURVIVORS';
    summary = `${nullSurvivors} of ${activeJoined} aligned terms survive strict baseline (τ₀=${nullThreshold}); ${previewJoined}/${activeJoined} remain inside active window τ_eff=${effectiveTau}${nullCheckActive ? ' (Null Collapse Check active)' : ''}. Lexical proximity only — verify polarity/negation in verbatim passages.`;
  }

  return Object.freeze({
    has_data: true,
    status: fragilityStatus,
    total_threads: threads.length,
    active_joined: activeJoined,
    active_loose: activeLoose,
    active_raw: activeRaw,
    effective_tau: effectiveTau,
    null_threshold: nullThreshold,
    null_survivors: nullSurvivors,
    preview_joined: previewJoined,
    collapsed_links: collapsedLinks,
    survival_ratio: survivalRatio,
    lens_matched_terms: Object.freeze([...new Set(matchedSharedTerms)].slice(0, 12)),
    lens_unshared_lead_terms: Object.freeze([...new Set(unsharedLeadTerms)].slice(0, 12)),
    fragility_status: fragilityStatus,
    summary
  });
}

/**
 * Renders a compact, data-bound structural distribution SVG directly from real
 * comparison counts: strict baseline survivors (<= τ₀), active-weight window
 * additions (τ₀ < Δ <= τ_eff), relaxed beyond active weight (τ_eff < Δ <= τ_lex),
 * loose, and absent.
 */
export function renderSensitivityDistributionSVG({
  width = 520,
  height = 58,
  probe = null,
  asymmetry = null,
  nullCheckActive = false
} = {}) {
  const W = Math.max(220, Math.round(width));
  const H = Math.max(44, Math.round(height));
  const padX = 10;
  const trackW = W - padX * 2;
  const barY = 18;
  const barH = 12;

  if (!probe || !probe.has_data || probe.total_threads <= 0) {
    return `<svg class="il-dist-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Awaiting active pair telemetry">
      <rect x="${padX}" y="${barY}" width="${trackW}" height="${barH}" fill="#12161c" stroke="rgba(201,204,209,.28)" stroke-width="1"/>
      <text x="${W / 2}" y="${barY + 26}" text-anchor="middle" fill="#aeb3b9" font-family="monospace" font-size="9.5">ABSTAINED · LOAD TWO TEXTS TO MEASURE LEXICAL BRIDGE SURVIVAL</text>
    </svg>`;
  }

  const total = Math.max(1, probe.total_threads);
  const strictCount = probe.null_survivors;
  const inWeightExtra = Math.max(0, (probe.preview_joined ?? strictCount) - strictCount);
  const droppedByWeight = Math.max(0, probe.active_joined - (probe.preview_joined ?? probe.active_joined));

  const wSurv = (strictCount / total) * trackW;
  const wInWeight = (inWeightExtra / total) * trackW;
  const wDropped = (droppedByWeight / total) * trackW;
  const wLoose = (probe.active_loose / total) * trackW;
  const wRaw = Math.max(0, trackW - wSurv - wInWeight - wDropped - wLoose);

  const x0 = padX;
  const x1 = x0 + wSurv;
  const x2 = x1 + wInWeight;
  const x3 = x2 + wDropped;
  const x4 = x3 + wLoose;

  const deltaLabel = asymmetry?.has_data
    ? `ORDER Δ: ${asymmetry.delta_joined >= 0 ? '+' : ''}${asymmetry.delta_joined} JOINED`
    : 'ORDER Δ: PENDING';

  return `<svg class="il-dist-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Lexical bridge survival across ${total} terms: ${strictCount} strict survivors, ${probe.preview_joined} in active window, ${droppedByWeight} relaxed beyond weight, ${probe.active_loose} loose, ${probe.active_raw} absent">
    <text x="${padX}" y="11" fill="#e8d7a8" font-family="monospace" font-size="8.6" letter-spacing="0.8">STRICT τ₀ (${strictCount}) · ACTIVE τ_eff (${probe.preview_joined}/${probe.active_joined}) · LOOSE (${probe.active_loose}) · ABSENT (${probe.active_raw})</text>
    <rect x="${x0.toFixed(1)}" y="${barY}" width="${Math.max(0, wSurv).toFixed(1)}" height="${barH}" fill="#e8d7a8"/>
    <rect x="${x1.toFixed(1)}" y="${barY}" width="${Math.max(0, wInWeight).toFixed(1)}" height="${barH}" fill="#ff91af"/>
    <rect x="${x2.toFixed(1)}" y="${barY}" width="${Math.max(0, wDropped).toFixed(1)}" height="${barH}" fill="rgba(255,145,175,.18)" stroke="#ff91af" stroke-dasharray="3 2" stroke-width="0.9"/>
    <rect x="${x3.toFixed(1)}" y="${barY}" width="${Math.max(0, wLoose).toFixed(1)}" height="${barH}" fill="#5b626e"/>
    <rect x="${x4.toFixed(1)}" y="${barY}" width="${Math.max(0, wRaw).toFixed(1)}" height="${barH}" fill="#171b22"/>
    <rect x="${padX}" y="${barY}" width="${trackW}" height="${barH}" fill="none" stroke="rgba(201,204,209,.36)" stroke-width="1"/>
    <line x1="${x1.toFixed(1)}" y1="${barY - 3}" x2="${x1.toFixed(1)}" y2="${barY + barH + 3}" stroke="#fff2a9" stroke-width="1.2"/>
    ${!nullCheckActive && wInWeight > 0.5 ? `<line x1="${x2.toFixed(1)}" y1="${barY - 2}" x2="${x2.toFixed(1)}" y2="${barY + barH + 2}" stroke="#ff91af" stroke-width="1.2"/>` : ''}
    <text x="${padX}" y="${H - 5}" fill="#aeb3b9" font-family="monospace" font-size="8.5">FLOOR τ₀=${probe.null_threshold} · WEIGHT τ_eff=${probe.effective_tau} · LEXICAL MODEL ONLY</text>
    <text x="${W - padX}" y="${H - 5}" text-anchor="end" fill="#e8d7a8" font-family="monospace" font-size="8.5" letter-spacing="0.8">${esc(deltaLabel)}</text>
  </svg>`;
}

export function createInquiryLensController(manifest, hostAdapter = {}) {
  validateOperaLensManifest(manifest);
  const byId = new Map(manifest.lenses.map((l) => [l.id, l]));
  const firstLens = manifest.lenses[0];

  const state = {
    activeLensId: firstLens.id,
    weight: Number(firstLens.default_weight ?? 0.62),
    nullCheckActive: false,
    folded: false,
    lastSnapshot: null,
    lastAsymmetry: null,
    lastProbe: null,
    lastReceipt: null
  };

  function currentLens() {
    return state.activeLensId === 'NEUTRAL' ? null : (byId.get(state.activeLensId) || firstLens);
  }

  function buildReceipt() {
    const lens = currentLens();
    return Object.freeze({
      schema: FRAMING_RECEIPT_SCHEMA,
      opera_id: manifest.opera_id,
      lens_id: lens ? lens.id : 'NEUTRAL',
      lens_label: lens ? lens.label : 'Neutral (No Lens)',
      weight: state.nullCheckActive ? 0 : +state.weight.toFixed(3),
      null_check_active: state.nullCheckActive,
      ordered_pair: state.lastSnapshot?.workIdA && state.lastSnapshot?.workIdB
        ? [state.lastSnapshot.workIdA, state.lastSnapshot.workIdB]
        : null,
      route: state.lastSnapshot?.route || 'A_B',
      asymmetry_status: state.lastAsymmetry?.status || 'ABSTAIN_INSUFFICIENT_DATA',
      fragility_status: state.lastProbe?.fragility_status || 'ABSTAIN_NO_THREADS',
      null_survivors: state.lastProbe?.null_survivors ?? null,
      collapsed_links: state.lastProbe?.collapsed_links ?? null,
      mutates_source_corpus: false,
      empirical_replication_credit: 0,
      scientific_promotion_authority: false,
      release_authority: false,
      human_closure_required: true
    });
  }

  function recompute(snapshot = state.lastSnapshot) {
    state.lastSnapshot = snapshot || state.lastSnapshot;
    const lens = currentLens();
    state.lastAsymmetry = computeOrderAsymmetry(state.lastSnapshot);
    state.lastProbe = computeNullCollapseProbe(state.lastSnapshot, {
      weight: lens ? state.weight : 1,
      nullCheckActive: lens ? state.nullCheckActive : false,
      neutral: !lens,
      focusTerms: lens ? lens.focus_terms : []
    });
    state.lastReceipt = buildReceipt();

    if (typeof hostAdapter.applyView === 'function') {
      hostAdapter.applyView({
        lens,
        weight: state.weight,
        nullCheckActive: state.nullCheckActive,
        asymmetry: state.lastAsymmetry,
        probe: state.lastProbe,
        snapshot: state.lastSnapshot
      });
    }
    if (typeof hostAdapter.attachReceipt === 'function') {
      hostAdapter.attachReceipt(state.lastReceipt);
    }
    return getState();
  }

  function selectLens(lensId) {
    if (lensId === 'NEUTRAL') {
      state.activeLensId = 'NEUTRAL';
      state.nullCheckActive = false;
      return recompute();
    }
    if (!byId.has(lensId)) return getState();
    const target = byId.get(lensId);
    state.activeLensId = target.id;
    state.weight = Number(target.default_weight ?? 0.62);
    state.nullCheckActive = false;
    return recompute();
  }

  function setWeight(value) {
    const lens = currentLens();
    const lo = Number(lens?.weight_min ?? 0);
    const hi = Number(lens?.weight_max ?? 1.2);
    state.weight = clamp(value, lo, hi);
    state.nullCheckActive = state.weight <= lo;
    return recompute();
  }

  function toggleNullCheck(force = null) {
    state.nullCheckActive = force === null ? !state.nullCheckActive : Boolean(force);
    if (state.nullCheckActive) state.weight = 0;
    else {
      const lens = currentLens();
      state.weight = Number(lens?.default_weight ?? 0.62);
    }
    return recompute();
  }

  function resetLens() {
    const lens = currentLens() || firstLens;
    state.activeLensId = lens.id;
    state.weight = Number(lens.default_weight ?? 0.62);
    state.nullCheckActive = false;
    return recompute();
  }

  function toggleFold(force = null) {
    state.folded = force === null ? !state.folded : Boolean(force);
    return getState();
  }

  function applyPromptDraft() {
    const lens = currentLens();
    if (!lens || typeof hostAdapter.suggestQuery !== 'function') return { applied: false };
    return hostAdapter.suggestQuery({
      lens_id: lens.id,
      lens_label: lens.label,
      question: lens.question_template || '',
      falsifier: lens.falsifier_template || '',
      snapshot: state.lastSnapshot,
      probe: state.lastProbe
    });
  }

  function getState() {
    return Object.freeze({
      schema: INQUIRY_LENS_KERNEL_SCHEMA,
      opera_id: manifest.opera_id,
      active_lens_id: state.activeLensId,
      weight: state.weight,
      null_check_active: state.nullCheckActive,
      folded: state.folded,
      asymmetry: state.lastAsymmetry,
      probe: state.lastProbe,
      receipt: state.lastReceipt
    });
  }

  return Object.freeze({
    selectLens,
    setWeight,
    toggleNullCheck,
    resetLens,
    toggleFold,
    applyPromptDraft,
    recompute,
    getState
  });
}

export function mountInquiryLensPanel(hostEl, {
  manifest,
  hostAdapter = {},
  panelId = 'inquiryLensPanel'
} = {}) {
  if (!hostEl) return Object.freeze({ mounted: false, reason: 'NO_HOST_ELEMENT' });
  validateOperaLensManifest(manifest);
  const ctrl = createInquiryLensController(manifest, hostAdapter);
  const c = manifest.controls || {};

  hostEl.id = panelId;
  hostEl.className = 'vx-phx-diapason il-panel';
  hostEl.setAttribute('aria-label', `${manifest.instrument_title} — exploratory comparison tool`);

  const lensButtonsHtml = manifest.lenses.map((lens, idx) =>
    `<button type="button" class="vx-phx-inst-btn il-lens-btn" data-il-lens="${esc(lens.id)}" aria-pressed="${idx === 0}">${esc(lens.label)}</button>`
  ).join('') +
    `<button type="button" class="vx-phx-inst-btn il-lens-btn il-lens-neutral" data-il-lens="NEUTRAL" aria-pressed="false">${esc(c.neutral_label || 'Neutral (No Lens)')}</button>`;

  hostEl.innerHTML = `
    <div class="vx-phx-diapason-head il-head">
      <div>
        <p class="vx-phx-eyebrow">${esc(manifest.instrument_eyebrow)}</p>
        <h3 class="vx-phx-diapason-title">${esc(manifest.instrument_title)} — <em>${esc(manifest.instrument_subtitle || 'test what survives strict alignment')}</em></h3>
      </div>
      <div class="il-head-actions">
        <span class="vx-phx-ceiling-pill">${esc(manifest.claim_ceiling)}</span>
        <button type="button" class="il-fold-btn" id="ilFoldBtn" aria-expanded="true">${esc(c.fold_label || 'Fold tool')} ▴</button>
      </div>
    </div>
    <div class="il-body" id="ilBody">
      <div class="il-nwe-strip" role="note" aria-label="Immediate action, rationale, and claim boundary">
        <div><strong>NOW</strong><span>${esc(manifest.now_why_exact.now)}</span></div>
        <div><strong>WHY</strong><span>${esc(manifest.now_why_exact.why)}</span></div>
        <div><strong>EXACT</strong><span>${esc(manifest.now_why_exact.exact)}</span></div>
      </div>
      <div class="vx-phx-inst-bar il-lens-bar" role="group" aria-label="Analytical lenses">
        ${lensButtonsHtml}
      </div>
      <div class="il-delta-banner" id="ilDeltaBanner" aria-live="polite"></div>
      <div class="vx-phx-diapason-grid il-grid">
        <div class="vx-phx-wave-card il-visual-card">
          <div class="vx-phx-wave-canvas" id="ilDistHost"></div>
          <div class="vx-phx-law-line" id="ilSummaryLine"></div>
        </div>
        <div class="vx-phx-controls-card il-controls-card">
          <label class="vx-phx-slider-row" for="ilWeightSlider">
            <span id="ilWeightLabel">${esc(c.weight_label || 'Lens Weight')}</span>
            <output id="ilWeightOut">0.62</output>
          </label>
          <input id="ilWeightSlider" type="range" min="0" max="100" step="2" value="62" aria-label="${esc(c.weight_label || 'Lens Weight')}">
          <div class="vx-phx-probe-actions">
            <button type="button" class="ci-btn" id="ilNullCheckBtn" aria-pressed="false">${esc(c.null_check_label || 'Null Collapse Check')}</button>
            <button type="button" class="ci-btn" id="ilResetBtn">${esc(c.reset_label || 'Reset Lens')}</button>
          </div>
          <div class="il-draft-row">
            <button type="button" class="ci-btn primary" id="ilApplyDraftBtn">${esc(c.apply_prompt_label || 'Draft Question & Falsifier from Lens →')}</button>
            <span class="il-draft-status" id="ilDraftStatus" role="status" aria-live="polite"></span>
          </div>
          <div class="vx-phx-cadence-metrics il-metrics" id="ilMetrics" aria-live="polite"></div>
        </div>
      </div>
    </div>`;

  const bodyEl = hostEl.querySelector('#ilBody');
  const foldBtn = hostEl.querySelector('#ilFoldBtn');
  const slider = hostEl.querySelector('#ilWeightSlider');
  const weightOut = hostEl.querySelector('#ilWeightOut');
  const nullBtn = hostEl.querySelector('#ilNullCheckBtn');
  const resetBtn = hostEl.querySelector('#ilResetBtn');
  const applyDraftBtn = hostEl.querySelector('#ilApplyDraftBtn');
  const draftStatus = hostEl.querySelector('#ilDraftStatus');
  const deltaBanner = hostEl.querySelector('#ilDeltaBanner');
  const distHost = hostEl.querySelector('#ilDistHost');
  const summaryLine = hostEl.querySelector('#ilSummaryLine');
  const metricsEl = hostEl.querySelector('#ilMetrics');

  const lensById = new Map(manifest.lenses.map((l) => [l.id, l]));

  function paint() {
    const st = ctrl.getState();
    const lens = st.active_lens_id === 'NEUTRAL' ? null : lensById.get(st.active_lens_id);
    hostEl.dataset.activeLens = st.active_lens_id;
    hostEl.dataset.nullCheck = String(st.null_check_active);

    if (bodyEl) bodyEl.hidden = st.folded;
    if (foldBtn) {
      foldBtn.setAttribute('aria-expanded', String(!st.folded));
      foldBtn.textContent = st.folded ? `${c.expand_label || 'Expand tool'} ▾` : `${c.fold_label || 'Fold tool'} ▴`;
    }

    hostEl.querySelectorAll('[data-il-lens]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-il-lens') === st.active_lens_id));
    });

    if (slider) slider.value = String(Math.round(clamp(st.weight, 0, 1) * 100));
    if (weightOut) weightOut.textContent = st.null_check_active ? '0.00 (NULL)' : st.weight.toFixed(2);
    if (nullBtn) nullBtn.setAttribute('aria-pressed', String(st.null_check_active));
    if (applyDraftBtn) applyDraftBtn.disabled = !lens;

    const probe = st.probe;
    const asym = st.asymmetry;

    // Feedback before metrics (Pedagogue law)
    if (deltaBanner) {
      const leadMsg = lens
        ? `<strong>${esc(lens.label)}</strong>: ${esc(lens.summary)}`
        : '<strong>Neutral (No Lens)</strong>: Baseline pair ordering and full tolerance window displayed without lens emphasis.';
      const probeMsg = probe?.summary || 'Waiting for active host comparison.';
      const matchedHtml = probe?.lens_matched_terms?.length
        ? `<span class="il-matched-terms">Matched shared terms: ${probe.lens_matched_terms.slice(0, 6).map((t) => `<code>${esc(t)}</code>`).join(' ')}</span>`
        : '';
      deltaBanner.innerHTML = `<p>${leadMsg}</p><p class="il-delta-sub">${esc(probeMsg)} ${matchedHtml}</p>`;
    }

    if (distHost) {
      distHost.innerHTML = renderSensitivityDistributionSVG({
        width: 540,
        height: 58,
        probe,
        asymmetry: asym,
        nullCheckActive: st.null_check_active
      });
    }

    if (summaryLine) {
      summaryLine.textContent = asym?.summary || 'Load two texts to evaluate directional order sensitivity.';
    }

    if (metricsEl) {
      if (!probe?.has_data) {
        metricsEl.innerHTML = `<span><strong>Status</strong> ABSTAINED (awaiting pair)</span><span><strong>Boundary</strong> Exploratory only · Credit 0</span>`;
      } else {
        const ratioTxt = probe.survival_ratio === null ? 'ABSTAIN' : `${Math.round(probe.survival_ratio * 100)}%`;
        const deltaTxt = asym?.has_data ? `${asym.delta_joined >= 0 ? '+' : ''}${asym.delta_joined}` : '—';
        metricsEl.innerHTML =
          `<span><strong>Strict τ₀</strong> ${probe.null_survivors}/${probe.active_joined} (${ratioTxt})</span>` +
          `<span><strong>Window τ_eff</strong> ${probe.preview_joined}/${probe.active_joined} (τ=${probe.effective_tau})</span>` +
          `<span><strong>Order Δ (I▷II)</strong> ${esc(deltaTxt)}</span>` +
          `<span><strong>Fragility</strong> ${esc(probe.fragility_status.replaceAll('_', ' '))}</span>`;
      }
    }
  }

  hostEl.querySelectorAll('[data-il-lens]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctrl.selectLens(btn.getAttribute('data-il-lens'));
      paint();
    });
  });

  slider?.addEventListener('input', () => {
    ctrl.setWeight(Number(slider.value || 0) / 100);
    paint();
  });

  nullBtn?.addEventListener('click', () => {
    ctrl.toggleNullCheck();
    paint();
  });

  resetBtn?.addEventListener('click', () => {
    ctrl.resetLens();
    paint();
  });

  foldBtn?.addEventListener('click', () => {
    ctrl.toggleFold();
    paint();
  });

  applyDraftBtn?.addEventListener('click', () => {
    const res = ctrl.applyPromptDraft();
    const targetName = c.draft_target_label || 'host workspace';
    if (draftStatus) {
      draftStatus.textContent = res?.applied
        ? `Drafted ${res.lens_label} prompt into ${targetName}.`
        : `Open ${targetName} to draft from this lens.`;
    }
  });

  let unsubscribe = null;
  if (typeof hostAdapter.subscribeHost === 'function') {
    unsubscribe = hostAdapter.subscribeHost((snapshot) => {
      ctrl.recompute(snapshot);
      paint();
    });
  }

  const initialSnap = typeof hostAdapter.readSnapshot === 'function' ? hostAdapter.readSnapshot() : null;
  ctrl.recompute(initialSnap);
  paint();

  return Object.freeze({
    mounted: true,
    schema: INQUIRY_LENS_KERNEL_SCHEMA,
    controller: ctrl,
    refresh: () => {
      const snap = typeof hostAdapter.readSnapshot === 'function' ? hostAdapter.readSnapshot() : null;
      ctrl.recompute(snap);
      paint();
    },
    destroy: () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    }
  });
}
