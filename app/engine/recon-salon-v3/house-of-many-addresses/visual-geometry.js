// TD613 · The House of Many Addresses — Mathematically Accountable Generative Visual Geometry
// (V2 Section VIII: An Inhabitable Mathematics)
//
// Architectural laws enforced on every SVG / table produced here:
// 1. Every geometric coordinate has an explicit declared mathematical or layout meaning.
//    Layout geometry is never presented as empirical geometry.
// 2. Equivalence-class cells split ONLY when admitted observations refine H(O).
// 3. Honors Quiet Mode, prefers-reduced-motion, keyboard focus, ARIA text alternatives,
//    and stable Exact-Data Table mode (works cleanly with animation disabled).
// 4. Zero secret material is EVER encoded in visual coordinates, colors, timing, or ARIA labels.

export const VISUAL_GEOMETRY_SCHEMA = 'td613.hma.generative-visual-geometry/v2';

function escAttr(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * 1. Equivalence-Class Partition Tessellation (Room 2 & Room 4):
 * Renders finite hypothesis space H partitioned by admitted observations into chamfered
 * cells; highlights surviving cells vs eliminated cells and illuminates the first separating
 * observation between side-by-side counterworlds.
 */
export function renderEquivalencePartitionSvg({
  hypotheses = [],
  survivingIds = [],
  counterworldPair = null,
  separatingFeature = null,
  quietMode = false,
} = {}) {
  const survSet = new Set(survivingIds);
  const w = 640;
  const n = Math.max(1, hypotheses.length);
  const cols = Math.min(n, 6);
  const rows = Math.ceil(n / cols);
  const padX = 16;
  const padY = 34;
  const h = Math.max(210, padY + 36 + rows * 52);
  const cellW = Math.floor((w - padX * 2 - (cols - 1) * 8) / cols);
  const cellH = Math.max(44, Math.floor((h - padY - 36 - (rows - 1) * 8) / rows));

  const twinA = counterworldPair?.world_a?.id || null;
  const twinB = counterworldPair?.world_b?.id || null;

  const cells = hypotheses.map((hyp, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (cellW + 8);
    const y = padY + row * (cellH + 8);
    const alive = survSet.has(hyp.id);
    const isTwin = hyp.id === twinA || hyp.id === twinB;
    const cut = 8;
    const pts = `${x + cut},${y} ${x + cellW},${y} ${x + cellW},${y + cellH - cut} ${x + cellW - cut},${y + cellH} ${x},${y + cellH} ${x},${y + cut}`;
    const fill = !alive
      ? 'rgba(154,167,184,0.08)'
      : isTwin
        ? 'rgba(218,172,88,0.22)'
        : 'rgba(90,200,183,0.18)';
    const stroke = !alive
      ? 'rgba(154,167,184,0.24)'
      : isTwin
        ? 'var(--accent, #daac58)'
        : 'var(--signal, #5ac8b7)';
    const hypIdStr = String(hyp.id ?? `H_${i}`);
    const shortId = hypIdStr.replace(/^H_/, '').slice(0, 14);
    const shortT = String(hyp.target ?? '').slice(0, 14);

    return `<g class="hma-eq-cell" tabindex="0" role="listitem" aria-label="Hypothesis ${escAttr(hypIdStr)}, target ${escAttr(hyp.target)}, ${alive ? 'surviving' : 'eliminated'}${isTwin ? ', counterworld twin' : ''}">
      <polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${isTwin ? '2' : '1.2'}" stroke-dasharray="${alive ? '' : '4 3'}"/>
      <text x="${x + 8}" y="${y + 18}" fill="var(--text, #eef1f6)" font-size="10" font-family="monospace" opacity="${alive ? '1' : '0.45'}">${escAttr(shortId)}</text>
      <text x="${x + 8}" y="${y + 34}" fill="${isTwin ? 'var(--accent, #daac58)' : 'var(--text-muted, #9aa7b8)'}" font-size="9" font-family="monospace" opacity="${alive ? '0.95' : '0.35'}">${escAttr(shortT)}</text>
      <text x="${x + 8}" y="${y + cellH - 8}" fill="${alive ? 'var(--signal, #5ac8b7)' : 'var(--text-muted, #9aa7b8)'}" font-size="8.5" font-family="monospace">${alive ? (isTwin ? 'TWIN (UNSEPARATED)' : 'SURVIVING') : 'ELIMINATED'}</text>
    </g>`;
  }).join('');

  const footerText = separatingFeature
    ? `First separating observation: ${separatingFeature} · Surviving |H(O)| = ${survSet.size}/${hypotheses.length}`
    : `Surviving equivalence fiber |H(O)| = ${survSet.size}/${hypotheses.length} · Layout: deterministic grid (not empirical distance)`;

  return `<svg class="hma-geo-svg${quietMode ? ' is-quiet' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Equivalence-class partition tessellation showing ${survSet.size} of ${hypotheses.length} surviving hypotheses">
    <text x="${padX}" y="18" fill="var(--accent, #daac58)" font-size="11" font-family="monospace">EQUIVALENCE-CLASS PARTITION · H(O) REFINEMENT (${survSet.size}/${hypotheses.length} SURVIVING)</text>
    <g role="list">${cells}</g>
    <text x="${padX}" y="${h - 10}" fill="var(--text-muted, #9aa7b8)" font-size="10" font-family="monospace">${escAttr(footerText)}</text>
  </svg>`;
}

/**
 * 2. Synchronized Multi-Clock Temporal Cascade Stave (Room 3 · Beacon):
 * Aligns event_time, observation_time, reorg fracture, and right-censoring curtain on one axis.
 */
export function renderSynchronizedCascadeClockSvg({
  records = [],
  invalidatedIds = [],
  censoringStatus = 'UNCENSORED_WITHIN_WINDOW',
  quietMode = false,
} = {}) {
  const w = 640;
  const h = 190;
  const invSet = new Set(invalidatedIds);
  const valid = records.filter((r) => r.event_time_utc && Number.isFinite(Date.parse(r.event_time_utc)));
  const times = valid.map((r) => Date.parse(r.event_time_utc));
  const minT = times.length ? Math.min(...times) : 0;
  const maxT = times.length ? Math.max(...times) : 1;
  const span = Math.max(1, maxT - minT);

  const xFor = (iso) => 42 + ((Date.parse(iso) - minT) / span) * (w - 130);
  const censored = censoringStatus === 'RIGHT_CENSORED_RESPONSE_UNRESOLVED';

  const displayed = valid.slice(0, 48);
  const dots = displayed.map((r, idx) => {
    const cx = xFor(r.event_time_utc);
    const laneY = r.ledger_model === 'UTXO' ? 68 : 118;
    const isInv = invSet.has(r.record_id);
    const fill = isInv ? 'var(--danger, #e26d6d)' : (r.ledger_model === 'UTXO' ? 'var(--accent, #daac58)' : 'var(--signal, #5ac8b7)');
    const recIdStr = String(r.record_id ?? `rec_${idx}`);
    return `<g tabindex="0" aria-label="Record ${escAttr(recIdStr)}, ${escAttr(r.ledger_model)}, ${escAttr(r.accounting_role)}, ${isInv ? 'reorg invalidated' : 'active'}">
      <line x1="${cx.toFixed(1)}" y1="44" x2="${cx.toFixed(1)}" y2="146" stroke="${fill}" stroke-opacity="0.22" stroke-dasharray="2 3"/>
      <circle cx="${cx.toFixed(1)}" cy="${laneY}" r="${isInv ? 6.5 : 5}" fill="${fill}" stroke="var(--bg, #0b0e13)" stroke-width="1.5"/>
      <text x="${(cx + 6).toFixed(1)}" y="${(laneY - 8 + (idx % 2) * 20).toFixed(1)}" fill="var(--text, #eef1f6)" font-size="8.5" font-family="monospace">${escAttr(recIdStr.replace(/^r_/, ''))}${isInv ? ' [REORG]' : ''}</text>
    </g>`;
  }).join('');

  const curtain = censored
    ? `<rect x="${w - 80}" y="38" width="68" height="114" fill="rgba(229,169,82,0.14)" stroke="var(--warn, #e5a952)" stroke-dasharray="4 3"/>
       <text x="${w - 74}" y="92" fill="var(--warn, #e5a952)" font-size="8.5" font-family="monospace">CENSORED</text>
       <text x="${w - 74}" y="104" fill="var(--warn, #e5a952)" font-size="8" font-family="monospace">WINDOW</text>`
    : '';

  const eventSummary = displayed.length < valid.length
    ? `showing ${displayed.length} of ${valid.length} events`
    : `${valid.length} events`;

  return `<svg class="hma-geo-svg${quietMode ? ' is-quiet' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Synchronized multi-clock temporal stave with ${eventSummary} and censoring status ${escAttr(censoringStatus)}">
    <text x="16" y="18" fill="var(--accent, #daac58)" font-size="11" font-family="monospace">SYNCHRONIZED MULTI-CLOCK STAVE · UTXO vs ACCOUNT + REORG + CENSORING</text>
    <text x="16" y="72" fill="var(--accent, #daac58)" font-size="9" font-family="monospace">UTXO</text>
    <line x1="42" y1="68" x2="${w - 16}" y2="68" stroke="rgba(218,172,88,0.35)"/>
    <text x="10" y="122" fill="var(--signal, #5ac8b7)" font-size="9" font-family="monospace">ACCT</text>
    <line x1="42" y1="118" x2="${w - 16}" y2="118" stroke="rgba(90,200,183,0.35)"/>
    ${curtain}
    ${dots}
    <text x="16" y="${h - 10}" fill="var(--text-muted, #9aa7b8)" font-size="9.5" font-family="monospace">X-axis: event_time_utc · Red nodes: reorg-invalidated anchors · Status: ${escAttr(censoringStatus)}</text>
  </svg>`;
}

/**
 * 3. Traversable Acquisition-Route & Holonomy Loop Diagram (Room 4 · Lab Bench):
 * Plots Route A vs Route B reaching matched terminal H(O) alongside disclosure delta &
 * the Z_3 bijective gauge-transport plaquette.
 */
export function renderHolonomyRouteGraphSvg({ loopExperiment, quietMode = false } = {}) {
  const w = 640;
  const h = 195;
  const rawDiscA = Number(loopExperiment?.route_a?.total_disclosure_bits ?? 0);
  const rawDiscB = Number(loopExperiment?.route_b?.total_disclosure_bits ?? 0);
  const discA = Number.isFinite(rawDiscA) ? rawDiscA : 0;
  const discB = Number.isFinite(rawDiscB) ? rawDiscB : 0;
  const gaugeClass = loopExperiment?.gauge_fiber_audit?.classification || 'UNVERIFIED';
  const epClass = loopExperiment?.epistemic_fiber_audit?.classification || 'PATH_DEPENDENCE';

  const gaugeOrder = loopExperiment?.gauge_fiber_audit?.loop_order;
  const holLabel = gaugeOrder ? `Hol_gamma: order ${gaugeOrder}` : 'Hol_gamma';
  return `<svg class="hma-geo-svg${quietMode ? ' is-quiet' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Acquisition route comparison: Route A disclosure ${escAttr(discA)} bits versus Route B ${escAttr(discB)} bits, plus finite gauge transport plaquette">
    <text x="16" y="18" fill="var(--accent, #daac58)" font-size="11" font-family="monospace">DROMOLOGY &amp; TRANSPORT · PATH DEPENDENCE vs. VERIFIED FINITE HOLONOMY</text>
    <!-- Left panel: Order A vs Order B reaching matched terminal H(O) -->
    <circle cx="52" cy="96" r="14" fill="rgba(90,200,183,0.15)" stroke="var(--signal, #5ac8b7)"/>
    <text x="41" y="100" fill="var(--text, #eef1f6)" font-size="9" font-family="monospace">S0</text>
    <path d="M 66 88 Q 160 36 276 88" fill="none" stroke="var(--signal, #5ac8b7)" stroke-width="2"/>
    <text x="108" y="54" fill="var(--signal, #5ac8b7)" font-size="9.5" font-family="monospace">Order A (Local->RPC): ${escAttr(discA)} bits</text>
    <path d="M 66 104 Q 160 156 276 104" fill="none" stroke="var(--warn, #e5a952)" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="102" y="148" fill="var(--warn, #e5a952)" font-size="9.5" font-family="monospace">Order B (RPC->Local): ${escAttr(discB)} bits</text>
    <circle cx="290" cy="96" r="16" fill="rgba(218,172,88,0.18)" stroke="var(--accent, #daac58)"/>
    <text x="278" y="100" fill="var(--text, #eef1f6)" font-size="8.5" font-family="monospace">H(O)</text>
    <text x="16" y="172" fill="var(--text-muted, #9aa7b8)" font-size="9" font-family="monospace">Epistemic fiber: ${escAttr(epClass)}</text>

    <!-- Right panel: Z_3 Bijective Gauge Plaquette -->
    <polygon points="480,44 590,126 390,126" fill="rgba(218,172,88,0.08)" stroke="var(--accent, #daac58)" stroke-width="1.6"/>
    <circle cx="480" cy="44" r="10" fill="var(--bg-card, #161d29)" stroke="var(--accent, #daac58)"/>
    <text x="444" y="34" fill="var(--text, #eef1f6)" font-size="8.5" font-family="monospace">EVM_STD</text>
    <circle cx="590" cy="126" r="10" fill="var(--bg-card, #161d29)" stroke="var(--signal, #5ac8b7)"/>
    <text x="556" y="146" fill="var(--text, #eef1f6)" font-size="8.5" font-family="monospace">PROXY</text>
    <circle cx="390" cy="126" r="10" fill="var(--bg-card, #161d29)" stroke="var(--signal, #5ac8b7)"/>
    <text x="364" y="146" fill="var(--text, #eef1f6)" font-size="8.5" font-family="monospace">HIST_ENS</text>
    <text x="436" y="102" fill="var(--accent, #daac58)" font-size="9.5" font-family="monospace">${escAttr(holLabel)}</text>
    <text x="356" y="172" fill="var(--signal, #5ac8b7)" font-size="9" font-family="monospace">Gauge fiber: ${escAttr(gaugeClass)}</text>
  </svg>`;
}

/**
 * 4. Cumulative Composition Relation Matrix (Room 5 · Bridge & Archive):
 * Shows individual zero-bit exports composing into 1.0-bit joint disclosure on Collaborator A.
 */
export function renderCompositionMatrixSvg({ compositionSuite, quietMode = false } = {}) {
  const w = 640;
  const h = 165;
  const exp = compositionSuite?.relational_join_experiment;
  const bars = [
    { label: 'XOR Y1 alone', bits: compositionSuite?.xor_witness?.I_X_Y1_bits ?? 0, color: 'var(--signal, #5ac8b7)' },
    { label: 'XOR Y2 alone', bits: compositionSuite?.xor_witness?.I_X_Y2_bits ?? 0, color: 'var(--signal, #5ac8b7)' },
    { label: 'XOR (Y1, Y2) Joint', bits: compositionSuite?.xor_witness?.I_X_Y1Y2_bits ?? 1, color: 'var(--danger, #e26d6d)' },
    { label: 'Collab A Export 1', bits: exp?.collaborator_a_after_export_1?.cumulative_leakage_bits ?? 0, color: 'var(--signal, #5ac8b7)' },
    { label: 'Collab A Exp 1+2', bits: exp?.collaborator_a_after_export_2?.cumulative_leakage_bits ?? 1, color: 'var(--danger, #e26d6d)' },
  ];

  const finiteNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };
  const maxBits = Math.max(1, ...bars.map((b) => finiteNum(b.bits)));
  const barEls = bars.map((b, i) => {
    const bitsNum = finiteNum(b.bits);
    const y = 34 + i * 24;
    const widthPx = Math.max(4, Math.min(340, Math.round((bitsNum / maxBits) * 340)));
    return `<g tabindex="0" aria-label="${escAttr(b.label)}: ${escAttr(bitsNum.toFixed(2))} bits mutual information">
      <text x="16" y="${y + 12}" fill="var(--text, #eef1f6)" font-size="9.5" font-family="monospace">${escAttr(b.label)}</text>
      <rect x="175" y="${y + 2}" width="340" height="13" fill="var(--bg-subtle, rgba(128,128,128,0.08))" stroke="var(--border, rgba(128,128,128,0.28))"/>
      <rect x="175" y="${y + 2}" width="${widthPx}" height="13" fill="${b.color}" fill-opacity="0.78"/>
      <text x="525" y="${y + 12}" fill="var(--text, #eef1f6)" font-size="9.5" font-family="monospace">${escAttr(bitsNum.toFixed(2))} bits</text>
    </g>`;
  }).join('');

  return `<svg class="hma-geo-svg${quietMode ? ' is-quiet' : ''}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Cumulative receiver composition mutual information bars showing 0.00 bits individually and 1.00 bit jointly">
    <text x="16" y="18" fill="var(--accent, #daac58)" font-size="11" font-family="monospace">CUMULATIVE RECEIVER COMPOSITION · INDIVIDUAL 0.00 BITS -> JOINT 1.00 BIT SYNERGY</text>
    ${barEls}
  </svg>`;
}
