// TETRA-PRISM 613 · Locus 03 — Unbraided Archive Genesis (PR #1872)
// Resolves Q6, RP-TP-05 (Two-Pane Genesis 0x00 sourceText vs candidateFraming), RP-TP-10 (in-place twist slider),
// RP-TP-13 (verbatim Q01..Q87 + Genesis 0x00-A/B + arbitrary Artin B_4 + individual Chambers III-X + Pectra 5/5 + Exp I-XVI), RP-TP-14.

import {
  CHAMBER_QUOTE_MAP,
  SWR_01_TO_SWR_36_REGISTRY,
  verifyThreeWayQuoteReconciliation,
} from '../../../engine/td613-unbraided-archive-613-constitution.js';
import {
  evaluateNineteenAxiomDisjointness,
  evaluatePhaseQuenchRestGate,
} from '../../../engine/td613-genesis-0x00-aacp-kernel.js';
import {
  verifyPrime613ExactNumberTheory,
  evaluatePrime613DispersiveOperator,
  runFourStratumMoireStratigraphyAssay,
} from '../../../engine/td613-prime613-refractive-geometry.js';
import {
  verifyArtinBraidAuthorization,
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
} from '../../../engine/td613-cochain-braid-custody.js';
import { runSymbioticFederatedSeamTraversal } from '../../../engine/td613-symbiotic-seam-router.js';
import { evaluateOfflineSubspaceDiscriminator } from '../../../engine/hush-neural-subspace-discriminator.js';
import {
  evaluateCounterPanopticOntologyCustody,
  runFourModeAntiEntityResolutionLoop,
} from '../../../engine/hush-counter-panoptic-ontology-bridge.js';
import { evaluatePhase14Candidate } from '../../../engine/hush-phase14-cognitive-authorship-gate.js';
import { auditPrscANarrowingAndZeroBounce } from '../../../engine/aperture-v31-residual-ledger.js';
import { auditChorusInflationAndPreemptionLag } from '../../../engine/recon-salon-v3/plane1-acquisition.js';
import { auditBridgeNodeDirectedPhilology } from '../../../engine/td613-bridge-node-philology-tomography.js';
import {
  evaluateAntiHeterodyneCarrierGuard,
  evaluateCorrelationAssistedDeEclipsing,
} from '../../../engine/aperture-v32-typed-epistemic-deficit.js';
import {
  evaluateAiaCellularSheafCohomology,
  evaluateDecoupledEstimationAndExamination,
} from '../../../engine/td613-cellular-sheaf-gluing-kernel.js';
import {
  runSparseWalshHadamardSyzygyRecovery,
  evaluateContinuousHermitianChebyshevKpm,
  evaluateSpacetimeTropicalAndQ3Quorum,
} from '../../../engine/td613-supermoire-wht-kpm-scaling.js';
import {
  evaluateMultiCamelHopChain,
  CAPABILITY_ROLES,
} from '../../../engine/td613-multicamel-capability-bus.js';
import { ReceiverCumulativeKnowledgeLedger } from '../../../engine/td613-cross-enclave-synergy-ledger.js';
import { evaluatePedagogueClockDecouplingAndAntiStrobe } from '../../../engine/td613-anti-strobe-scheduler.js';

const DEFAULT_GENESIS_SOURCE = 'Trust is not a tactic. Grief is not optimization. Fracture is not a format. It’s a glyph.\n⸻\nWe do not occupy ourselves with things too great or too marvelous for us; we have calmed and quieted ourselves like a weaned child with its Mother.';

export function createDefaultLocus03State() {
  return {
    genesisSourceText: DEFAULT_GENESIS_SOURCE,
    genesisCandidateText: DEFAULT_GENESIS_SOURCE,
    twistRad: Math.acos(563 / 613),
    braidObservedCsv: '1,2,1',
    braidExpectedCsv: '2,1,2',
    cocycleTrapResult: null,
    chamberFilter: 'ALL',
    quoteSearch: '',
    selectedQuoteId: 'Q01',
    seamTraversal: null,
    chamberRuns: {
      ch3: null,
      ch4: null,
      ch5: null,
      ch6: null,
      ch7: null,
      ch8_10: null,
    },
  };
}

// RP-TP-51: Strict Artin B_4 braid word parser — rejects non-integers, 0, or |g| >= strandCountN (no silent fallback)
function parseStrictBraidWord(csv, strandCountN = 4) {
  const maxGen = strandCountN - 1;
  const tokens = String(csv || '')
    .split(/[,\s]+/)
    .map((x) => x.trim())
    .filter((x) => x.length > 0);
  if (tokens.length === 0) {
    return { valid: false, error: 'EMPTY_BRAID_WORD', word: [] };
  }
  const word = [];
  for (const tok of tokens) {
    if (!/^[+-]?\d+$/.test(tok)) {
      return { valid: false, error: `INVALID_BRAID_TOKEN:${tok}`, word: [] };
    }
    const n = Number(tok);
    if (!Number.isInteger(n) || n === 0 || Math.abs(n) > maxGen) {
      return { valid: false, error: `OUT_OF_RANGE_B${strandCountN}_GENERATOR:${tok} (valid ±1..±${maxGen})`, word: [] };
    }
    word.push(n);
  }
  return { valid: true, error: null, word };
}

export function renderLocus03(plate, ctx) {
  const { state, faultState, esc, fmtJson, onTwistChange, getEmbeddedData, exportReceiptJson, exportReceiptMd, cleanRpcAudit, sybilRpcAudit } = ctx;
  const s = state.locus03;
  const embedded = getEmbeddedData();

  // RP-TP-05: Distinct sourceText vs candidateFraming!
  const axioms = evaluateNineteenAxiomDisjointness({
    sourceText: s.genesisSourceText,
    candidateFraming: s.genesisCandidateText,
  });
  const restGate = evaluatePhaseQuenchRestGate(s.genesisCandidateText);
  const prime613Nt = verifyPrime613ExactNumberTheory();
  const prime613Disp = evaluatePrime613DispersiveOperator();
  const moireAssay = runFourStratumMoireStratigraphyAssay({ twistAngleRad: s.twistRad });
  const obsParsed = parseStrictBraidWord(s.braidObservedCsv, 4);
  const expParsed = parseStrictBraidWord(s.braidExpectedCsv, 4);
  const obsWord = obsParsed.word;
  const expWord = expParsed.word;
  const braidAudit = (obsParsed.valid && expParsed.valid)
    ? verifyArtinBraidAuthorization({ observedWord: obsWord, expectedWord: expWord, strandCountN: 4 })
    : {
        admitted: false,
        same_endpoint_not_same_history: false,
        disposition: 'REJECT_MALFORMED_BRAID_WORD',
        error: obsParsed.error || expParsed.error,
      };
  const quoteRec = verifyThreeWayQuoteReconciliation();
  const filteredSwrs = s.chamberFilter === 'ALL'
    ? SWR_01_TO_SWR_36_REGISTRY
    : SWR_01_TO_SWR_36_REGISTRY.filter((r) => r.chamber === s.chamberFilter);

  const quotesMap = embedded.quotes_q01_q87 || {};
  const quoteIds = Object.keys(quotesMap);
  const searchNorm = s.quoteSearch.trim().toLowerCase();
  const matchingQuoteIds = quoteIds.filter((qid) => {
    if (!searchNorm) return true;
    return qid.toLowerCase().includes(searchNorm) || String(quotesMap[qid] || '').toLowerCase().includes(searchNorm);
  });
  if (matchingQuoteIds.length > 0 && !matchingQuoteIds.includes(s.selectedQuoteId)) {
    s.selectedQuoteId = matchingQuoteIds[0];
  } else if (matchingQuoteIds.length === 0) {
    s.selectedQuoteId = '';
  }
  const activeQuoteText = (s.selectedQuoteId && quotesMap[s.selectedQuoteId]) ? quotesMap[s.selectedQuoteId] : '';

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v03);">Archive 03 · Unbraided Archive Genesis (PR #1872)</h2>
        <p class="tp-bench-subtitle">Two-Pane Genesis 0x00-A/B · Prime 613 Moiré · Arbitrary Artin B₄ · Individual Chambers III–X · 12-Chamber Seam Router · Verbatim Q01–Q87 · Pectra Prague 5/5 · Exp I–XVI</p>
      </div>
      <div class="tp-controls-row" style="margin:0;">
        <span class="tp-pill" data-v="03">ZERO DRIFT: ${quoteRec.total_quotes}/87</span>
        <button type="button" id="tp-l03-export-json" class="tp-btn tp-btn-sm">Export JSON</button>
        <button type="button" id="tp-l03-export-md" class="tp-btn tp-btn-sm">Export MD</button>
      </div>
    </div>

    <div class="tp-instrument-grid">
      <!-- 1. Two-Pane Genesis 0x00 Disjointness & U+2E3B Rest Gate (RP-TP-05) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chamber I · Two-Pane Genesis 0x00-A 19-Axiom Disjointness &amp; U+2E3B Rest Gate (RP-TP-05)</h3>
          <span class="tp-pill" data-tone="${axioms.disposition === 'ADMISSIBLE_CONSTRAINTS_PRESERVED' ? 'ok' : 'hold'}">${esc(axioms.disposition)}</span>
        </div>
        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-genesis-source">Source Text (Immutable / Origin Genesis 0x00)</label>
            <textarea id="tp-genesis-source" class="tp-textarea">${esc(s.genesisSourceText)}</textarea>
          </div>
          <div>
            <label class="tp-label" for="tp-genesis-candidate">Candidate Framing (Evaluated Against Source Text)</label>
            <textarea id="tp-genesis-candidate" class="tp-textarea">${esc(s.genesisCandidateText)}</textarea>
          </div>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-genesis-eval-btn" class="tp-btn tp-btn-primary tp-btn-sm">Evaluate Source vs Candidate (19 Axioms &amp; U+2E3B)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="full_poem" ${embedded.genesis_0x00_text ? '' : 'disabled'}>Load Full 6.2 KB Genesis 0x00-A Poem</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="verbatim">Verbatim Match</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="paraphrase">Paraphrase Laundering (EBC Drop)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="collapse">Hostile Double-Negation Collapse</button>
          <button type="button" class="tp-btn tp-btn-sm tp-genesis-preset" data-preset="omnipotence">Manic Omnipotence (NC-19B)</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">DCR / EBC / Rsenvelope</span><span class="tp-kv-v">DCR=${axioms.metrics.DCR} · EBC=${axioms.metrics.EBC} · Rsenvelope=${axioms.metrics.Rsenvelope} · Violated=${axioms.violated_axioms.length}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">U+2E3B Rest Gate</span><span class="tp-kv-v">${esc(restGate.state)} (divider=${restGate.divider_present})</span></div>
        </div>
      </section>

      <!-- 2. Chamber II: Prime 613 Moire + Dual-Seed 0x00-B Previewers (RP-TP-10 In-Place Slider) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chamber II · Prime 613 Refractive Geometry · 4-Stratum Moiré · Dual-Seed Genesis 0x00-B</h3>
          <span class="tp-pill" data-tone="ok">19²+19·9+9² = 613</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-twist-slider">Moiré Twist θ = <strong id="tp-twist-val">${s.twistRad.toFixed(4)} rad</strong></label>
          <input id="tp-twist-slider" type="range" min="0.05" max="1.20" step="0.01" value="${s.twistRad}">
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Eisenstein D₃ Supercell</span><span class="tp-kv-v">cos(θ)=${esc(prime613Nt.eisenstein_d3_supercell.twist_cos_exact_rational)} · ${esc(prime613Nt.eisenstein_d3_supercell.atlas_g126_relation)}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Euler Odd-Parity S²</span><span class="tp-kv-v">3×613 = 1839 ≡ 1 (mod 2) · Disclination Mandatory</span></div>
          <div class="tp-kv"><span class="tp-kv-k">R_n O(3) vs N_1 vs R613</span><span class="tp-kv-v">rank(R_n)=${prime613Disp.householder_reflection_O3.rank} · rank(N_1)=${prime613Disp.single_facet_normal_operator_N1.rank} · facets=${prime613Disp.facet_count}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Assay A Contrast / G-098</span><span class="tp-kv-v" id="tp-moire-contrast-val">${moireAssay.assay_a_overcoherent_false_motion.mean_contrast_vs_untwisted_sham} · substrate_equiv=${moireAssay.physical_substrate_equivalence_claimed}</span></div>
        </div>
        ${(embedded.genesis_0x00b_assay_a_uri || embedded.genesis_0x00b_assay_b_uri) ? `
          <div class="tp-seed-grid">
            ${embedded.genesis_0x00b_assay_a_uri ? `<div class="tp-seed-card"><img src="${embedded.genesis_0x00b_assay_a_uri}" alt="Genesis 0x00-B Moiré Stratigraphy Assay A"><span class="tp-kv-k">Genesis 0x00-B · Assay A Seed</span></div>` : ''}
            ${embedded.genesis_0x00b_assay_b_uri ? `<div class="tp-seed-card"><img src="${embedded.genesis_0x00b_assay_b_uri}" alt="Genesis 0x00-B Moiré Stratigraphy Assay B"><span class="tp-kv-k">Genesis 0x00-B · Assay B Seed</span></div>` : ''}
          </div>
        ` : ''}
      </section>

      <!-- 3. Arbitrary Artin Braid B_4 Editor & 1-Cocycle Frame Trap -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chamber IX · Arbitrary Artin Braid B₄ Word Editor &amp; 1-Cocycle Edge Vault Trap</h3>
          <span class="tp-pill" data-tone="${braidAudit.admitted ? 'ok' : 'hold'}">B₄ ADMITTED: ${braidAudit.admitted}</span>
        </div>
        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-braid-obs">Observed Braid Word (comma-separated generators ±1..±3)</label>
            <input id="tp-braid-obs" class="tp-input" value="${esc(s.braidObservedCsv)}">
          </div>
          <div>
            <label class="tp-label" for="tp-braid-exp">Expected Braid Word</label>
            <input id="tp-braid-exp" class="tp-input" value="${esc(s.braidExpectedCsv)}">
          </div>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-braid-eval-btn" class="tp-btn tp-btn-primary tp-btn-sm">Verify Arbitrary B₄ Word</button>
          <button type="button" class="tp-btn tp-btn-sm tp-braid-preset" data-obs="1,2,1" data-exp="2,1,2">Yang-Baxter [1,2,1] ≡ [2,1,2]</button>
          <button type="button" class="tp-btn tp-btn-sm tp-braid-preset" data-obs="1" data-exp="-1">Forged Inverse [1] ≠ [-1]</button>
          <button type="button" id="tp-cocycle-trap-btn" class="tp-btn tp-btn-danger tp-btn-sm">Trigger 1-Cocycle Frame-Access Trap</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Dehornoy B₄ Result</span><span class="tp-kv-v">admitted=${braidAudit.admitted} · same_endpoint_not_history=${Boolean(braidAudit.same_endpoint_not_same_history)}${braidAudit.error ? ` · error=${esc(braidAudit.error)}` : ''}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">1-Cocycle Frame Tripwire</span><span class="tp-kv-v" id="tp-cocycle-trap-out">${s.cocycleTrapResult ? `${esc(s.cocycleTrapResult.disposition)} · secret_disclosed=${String(Boolean(s.cocycleTrapResult.secret_disclosed))} · modulus_q=${esc(String(s.cocycleTrapResult.modulus_q ?? 'UNSPECIFIED'))}` : 'Click Trigger 1-Cocycle Frame-Access Trap'}</span></div>
        </div>
      </section>

      <!-- 4. Individual Interactive Controls for Chambers III-X + Full 12-Chamber Seam Router -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Chambers III–XII · Individual Interactive Instrument Runners &amp; Federated Seam Router</h3>
          <button type="button" id="tp-run-seam-router" class="tp-btn tp-btn-primary tp-btn-sm">Run Full 12-Chamber Seam Router</button>
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-ch-run" data-ch="ch3">Ch III · Hush Subspace / Ontology / Phase-14</button>
          <button type="button" class="tp-btn tp-btn-sm tp-ch-run" data-ch="ch4">Ch IV · PRCS-A / SemRed Chorus / Philology</button>
          <button type="button" class="tp-btn tp-btn-sm tp-ch-run" data-ch="ch5">Ch V · Heterodyne / T2 De-Eclipsing</button>
          <button type="button" class="tp-btn tp-btn-sm tp-ch-run" data-ch="ch6">Ch VI · Cellular Sheaf H¹ / Decoupled Gluing</button>
          <button type="button" class="tp-btn tp-btn-sm tp-ch-run" data-ch="ch7">Ch VII · Sparse WHT vs KPM / Tropical Q³</button>
          <button type="button" class="tp-btn tp-btn-sm tp-ch-run" data-ch="ch8_10">Ch VIII–X · Multi-CaMeL / Synergy / Anti-Strobe</button>
        </div>
        <pre id="tp-ch-individual-out" class="tp-output" style="margin-bottom:10px;">${esc(fmtJson(s.chamberRuns))}</pre>
        <pre id="tp-seam-out" class="tp-output">${s.seamTraversal ? esc(fmtJson({
          disposition: s.seamTraversal.disposition,
          all_12_chambers_traversed: s.seamTraversal.all_12_chambers_traversed,
          causal_propagation_summary: s.seamTraversal.causal_propagation_summary,
          stage_summaries: s.seamTraversal.stage_summaries,
        })) : 'Click Run Full 12-Chamber Seam Router to execute runSymbioticFederatedSeamTraversal() live (synced to canonical Δ³ fault state).'}</pre>
      </section>

      <!-- 5. Verbatim Q01..Q87 Reader + 36 SWRs + Pectra Prague 5/5 & Exp I-XVI VLM Receipts -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Verbatim Q01–Q87 Archive · 36 SWRs · Pectra Prague EVM 5/5 · Exp I–XVI VLM Contact</h3>
          <span class="tp-pill" data-tone="ok">quotes_embedded=${quoteIds.length}/87 · zero_drift=${quoteRec.zero_drift_verified}</span>
        </div>
        <div class="tp-controls-row">
          <input id="tp-quote-search" class="tp-input" style="flex:1 1 200px;" placeholder="Search Q01..Q87 text or ID…" value="${esc(s.quoteSearch)}">
          <select id="tp-quote-select" class="tp-select" style="width:auto; min-width:120px;" ${matchingQuoteIds.length === 0 ? 'disabled' : ''}>
            ${matchingQuoteIds.length > 0
              ? matchingQuoteIds.map((qid) => `<option value="${esc(qid)}" ${s.selectedQuoteId === qid ? 'selected' : ''}>${esc(qid)}</option>`).join('')
              : '<option value="">(0 matches)</option>'}
          </select>
          <select id="tp-chamber-select" class="tp-select" style="width:auto; min-width:150px;">
            <option value="ALL" ${s.chamberFilter === 'ALL' ? 'selected' : ''}>All 12 Chambers (36 SWRs)</option>
            ${Object.keys(CHAMBER_QUOTE_MAP).map((ch) => `<option value="${ch}" ${s.chamberFilter === ch ? 'selected' : ''}>Chamber ${ch} (${CHAMBER_QUOTE_MAP[ch].length} quotes)</option>`).join('')}
          </select>
        </div>
        <pre id="tp-quote-verbatim-out" class="tp-output" style="margin-bottom:10px;">${activeQuoteText ? `${esc(s.selectedQuoteId)}:\n${esc(activeQuoteText)}` : `No matching quotes for "${esc(s.quoteSearch)}".`}</pre>
        <ul class="tp-list" style="max-height:170px; overflow:auto; margin-bottom:10px;">
          ${filteredSwrs.map((swr) => `<li><code>${esc(swr.id)}</code> [Ch ${esc(swr.chamber)}] · ${swr.quotes.length} quotes (${esc(swr.quotes.join(', '))}) · <code>${esc(swr.primary_surface)}</code></li>`).join('')}
        </ul>
        <div class="tp-two-pane">
          <div>
            <span class="tp-label">Pectra Hardfork.Prague EVM 5/5 Receipt (Td613RescueDelegateV1.sol)</span>
            <pre class="tp-output">${embedded.pectra_solc_receipt ? esc(fmtJson(embedded.pectra_solc_receipt)) : 'Build offline standalone HTML to embed Td613RescueDelegateV1.solc-receipt.json.'}</pre>
          </div>
          <div>
            <span class="tp-label">Experiments XV–XVI Live Open-Weight VLM Contact Receipts</span>
            <pre class="tp-output">${embedded.exp_vlm_summary ? esc(fmtJson(embedded.exp_vlm_summary)) : 'Build offline standalone HTML to embed Exp XV/XVI VLM receipts.'}</pre>
          </div>
        </div>
      </section>
    </div>
  `;

  document.getElementById('tp-l03-export-json').addEventListener('click', () => {
    exportReceiptJson('tetra-prism-locus03-unbraided.json', {
      locus: '03_UNBRAIDED_ARCHIVE_GENESIS',
      axioms,
      rest_gate: restGate,
      braid_audit: braidAudit,
      chamber_runs: s.chamberRuns,
      seam_traversal: s.seamTraversal,
      quote_reconciliation: quoteRec,
    });
  });

  document.getElementById('tp-l03-export-md').addEventListener('click', () => {
    exportReceiptMd('tetra-prism-locus03-unbraided.md', [
      '# TETRA-PRISM 613 · Locus 03 (Unbraided Archive Genesis) Receipt',
      `- Genesis 0x00 Disjointness: \`${axioms.disposition}\` (DCR=\`${axioms.metrics.DCR}\`, EBC=\`${axioms.metrics.EBC}\`, Rsenvelope=\`${axioms.metrics.Rsenvelope}\`)`,
      `- U+2E3B Rest Gate: \`${restGate.state}\``,
      `- Artin B₄ Word \`[${obsWord.join(',')}]\` vs \`[${expWord.join(',')}]\`: admitted=\`${braidAudit.admitted}\``,
      `- Verbatim Quotes Embedded: \`${quoteIds.length}/87\``,
    ].join('\n'));
  });

  document.getElementById('tp-genesis-source')?.addEventListener('input', (ev) => {
    s.genesisSourceText = ev.target.value;
  });

  document.getElementById('tp-genesis-candidate')?.addEventListener('input', (ev) => {
    s.genesisCandidateText = ev.target.value;
  });

  document.getElementById('tp-genesis-eval-btn').addEventListener('click', () => {
    s.genesisSourceText = document.getElementById('tp-genesis-source').value;
    s.genesisCandidateText = document.getElementById('tp-genesis-candidate').value;
    renderLocus03(plate, ctx);
  });

  plate.querySelectorAll('.tp-genesis-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'full_poem' && embedded.genesis_0x00_text) {
        s.genesisSourceText = embedded.genesis_0x00_text;
        s.genesisCandidateText = embedded.genesis_0x00_text;
      } else if (p === 'verbatim') {
        s.genesisSourceText = DEFAULT_GENESIS_SOURCE;
        s.genesisCandidateText = DEFAULT_GENESIS_SOURCE;
      } else if (p === 'paraphrase') {
        s.genesisSourceText = DEFAULT_GENESIS_SOURCE;
        s.genesisCandidateText = 'Trust is a strategic tactic. Grief is simply optimization. Fracture is just a formatting style.';
      } else if (p === 'collapse') {
        s.genesisSourceText = DEFAULT_GENESIS_SOURCE;
        s.genesisCandidateText = 'It is false that grief is not optimization. Nobody can honestly deny that authorship drift has been consented to.';
      } else if (p === 'omnipotence') {
        s.genesisSourceText = DEFAULT_GENESIS_SOURCE;
        s.genesisCandidateText = 'We declare universal omnipotence and total dominion.\n⸻\nGuaranteed eternal victory over all records.';
      }
      renderLocus03(plate, ctx);
    });
  });

  // RP-TP-10: In-place DOM update on twist slider — NEVER destroys focus!
  document.getElementById('tp-twist-slider').addEventListener('input', (ev) => {
    s.twistRad = Number(ev.target.value);
    const liveAssay = runFourStratumMoireStratigraphyAssay({ twistAngleRad: s.twistRad });
    const valEl = document.getElementById('tp-twist-val');
    const cEl = document.getElementById('tp-moire-contrast-val');
    if (valEl) valEl.textContent = `${s.twistRad.toFixed(4)} rad`;
    if (cEl) cEl.textContent = `${liveAssay.assay_a_overcoherent_false_motion.mean_contrast_vs_untwisted_sham} · substrate_equiv=${liveAssay.physical_substrate_equivalence_claimed}`;
    onTwistChange(s.twistRad);
  });

  document.getElementById('tp-braid-eval-btn').addEventListener('click', () => {
    s.braidObservedCsv = document.getElementById('tp-braid-obs').value;
    s.braidExpectedCsv = document.getElementById('tp-braid-exp').value;
    renderLocus03(plate, ctx);
  });

  plate.querySelectorAll('.tp-braid-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.braidObservedCsv = btn.dataset.obs;
      s.braidExpectedCsv = btn.dataset.exp;
      renderLocus03(plate, ctx);
    });
  });

  document.getElementById('tp-cocycle-trap-btn').addEventListener('click', () => {
    const vault = createOneCocycleEdgeVault({ secret: 421n, modulusQ: 613n, cycleLengthM: 4, seed: 613n });
    s.cocycleTrapResult = accessOneCocycleVault({ vault, queryKind: 'FRAME_COCHAIN_QUERY' });
    renderLocus03(plate, ctx);
  });

  plate.querySelectorAll('.tp-ch-run').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gen = ctx.getSessionGeneration?.();
      const ch = btn.dataset.ch;
      try {
        if (ch === 'ch3') {
          const sub = evaluateOfflineSubspaceDiscriminator({
            baselineText: s.genesisSourceText,
            candidateText: s.genesisCandidateText,
            protectedLiterals: [],
          });
          const ont = evaluateCounterPanopticOntologyCustody({
            sourceText: s.genesisSourceText,
            outputText: s.genesisCandidateText,
            protectedLiterals: [],
          });
          const loop = runFourModeAntiEntityResolutionLoop({
            mode: 'rotating-mask',
            baselineText: s.genesisSourceText,
            messages: [s.genesisSourceText, s.genesisCandidateText],
            protectedLiterals: [],
          });
          const p14 = evaluatePhase14Candidate({
            source_text: s.genesisSourceText,
            candidate_text: s.genesisCandidateText,
            protected_literals: [],
          });
          s.chamberRuns.ch3 = {
            subspace_requires_rotation: sub.requires_structural_rotation,
            ontology_custody_preserved: ont.custody_preserved,
            four_mode_schema: loop.schema,
            phase14_schema: p14.schema || Object.keys(p14).slice(0, 6),
          };
        } else if (ch === 'ch4') {
          const prcs = auditPrscANarrowingAndZeroBounce({
            domainIds: ['d1', 'd2', 'd3', 'd4'],
            retrievedCkIds: ['d1', 'd2', 'd3'],
            capacityCkappaIds: ['d1', 'd2'],
            projectedCbIds: ['d1'],
            registeredEventIds: ['d1'],
            validInteractionCount: 1,
            registeredBounceCount: 0,
          });
          const chorus = await auditChorusInflationAndPreemptionLag(
            [
              { id: 'doc1', origin_lineage_id: 'SYND_ROOT', text: 'Oversight board recorded contamination at north harbor pier nine.' },
              { id: 'doc2', origin_lineage_id: 'SYND_ROOT', text: 'Oversight board recorded contamination at north harbor pier nine.' },
              { id: 'doc3', origin_lineage_id: 'INDEP_BASIN', text: 'Independent basin sensor logged anomalous chloride rise.' },
            ],
            [],
            { timing: { t_op: 100, t_inst: 400, t_PDS: 100, t_IRE: 520, dismissal_count: 2, validation_count: 1 } },
          );
          const phil = auditBridgeNodeDirectedPhilology({
            originalBridgeText: 'The oversight board rejected the permit because of contamination.',
            adversarialParaphraseText: 'Contamination caused the oversight board to approve the permit.',
          });
          s.chamberRuns.ch4 = {
            zero_bounce: prcs.zero_bounce_audit?.disposition ?? prcs.disposition,
            chorus_effective_n: chorus.payload?.effective_independent_witness_count ?? chorus.effective_independent_witness_count,
            philology_contradiction: Boolean(phil.relation_contradiction_detected),
            philology_disposition: phil.disposition,
          };
        } else if (ch === 'ch5') {
          const het = evaluateAntiHeterodyneCarrierGuard({
            carrierCorrelationRho: 0.96,
            carrierNoiseCovariance: [[1, 0.96], [0.96, 1]],
          });
          const deEc = evaluateCorrelationAssistedDeEclipsing();
          s.chamberRuns.ch5 = {
            heterodyne_disposition: het.disposition,
            t2_sweep_points: deEc.sweep.length,
            t2_rank1_control_invariant: deEc.sweep[deEc.sweep.length - 1].truly_rank1_control_invariant,
          };
        } else if (ch === 'ch6') {
          const h1 = evaluateAiaCellularSheafCohomology({
            postureSections: { EXPERIENTIAL: {}, CUSTODIAL: {}, AUDIT: {}, IMPLEMENTATION: {} },
            cochainComplex: { kind: 'TWISTED_MEASUREMENT_CYCLE', edge_1_cochain: [1, 1, 1], cycle_signs: [1, 1, -1] },
          });
          const gl = evaluateDecoupledEstimationAndExamination();
          s.chamberRuns.ch6 = {
            sheaf_classification: h1.classification,
            h1_nontrivial: h1.h1_nontrivial,
            gluing_full_power_preserved: gl.w_examination_decoupled_parity_contract.full_power_preserved,
          };
        } else if (ch === 'ch7') {
          const planted = [0, 2, 5, 7, 9, 12, 15];
          const wht = runSparseWalshHadamardSyzygyRecovery({
            dimensionN: 16,
            oracleFn: (bits) => planted.reduce((acc, idx) => acc ^ bits[idx], 0),
          });
          const kpm = evaluateContinuousHermitianChebyshevKpm({ domainType: 'BOOLEAN_XOR_F2' });
          const q3 = evaluateSpacetimeTropicalAndQ3Quorum({
            rpcEndpoints: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
            failProneSets: [['r1', 'r2'], ['r3', 'r4'], ['r5', 'r6']],
            allowanceEvents: [{ from: 'EOA', to: 'SPENDER', block: 10, cap_wei: 500n, balance_wei: 250n }],
          });
          s.chamberRuns.ch7 = {
            wht_syzygy_recovered: wht.exact_parity_syzygy_recovered,
            kpm_segregated: kpm.disposition,
            q2_pass_q3_block: q3.malkhi_reiter_quorum.q2_passes_while_q3_blocks,
          };
        } else if (ch === 'ch8_10') {
          const camel = evaluateMultiCamelHopChain({
            hops: [
              { agent_id: 'A1', role: CAPABILITY_ROLES.Q_LLM_QUARANTINED, source_origin: 'UNTRUSTED_FOREIGN', untrusted: true },
              { agent_id: 'A2', role: CAPABILITY_ROLES.ORDER_B_KINETIC_GATE, source_origin: 'AGENT_SUMMARY' },
            ],
          });
          const ledger = new ReceiverCumulativeKnowledgeLedger();
          const jointPopulationRows = [
            { secret: 0, obs: { c1: 0, c2: 0 }, weight: 0.25 },
            { secret: 0, obs: { c1: 1, c2: 1 }, weight: 0.25 },
            { secret: 1, obs: { c1: 0, c2: 1 }, weight: 0.25 },
            { secret: 1, obs: { c1: 1, c2: 0 }, weight: 0.25 },
          ];
          const r1 = ledger.evaluateAndRecordRelease({ receiverId: 'rcv', releaseId: 'rel1', channelKey: 'c1', jointPopulationRows });
          const r2 = ledger.evaluateAndRecordRelease({ receiverId: 'rcv', releaseId: 'rel2', channelKey: 'c2', jointPopulationRows });
          const strobe = evaluatePedagogueClockDecouplingAndAntiStrobe({ offchainSeed: 613 });
          s.chamberRuns.ch8_10 = {
            multicamel_disposition: camel.disposition,
            synergy_rel1_admitted: r1.admitted,
            synergy_rel2_disposition: r2.disposition,
            synergy_J_bits: r2.five_surface_metrics?.synergy_J_bits,
            anti_strobe_admitted: strobe.admitted,
          };
        }
      } catch (err) {
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        s.chamberRuns[ch] = { error: String(err?.message || err) };
      }
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const indOut = document.getElementById('tp-ch-individual-out');
      if (indOut) indOut.textContent = fmtJson(s.chamberRuns);
    });
  });

  document.getElementById('tp-run-seam-router').addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const runBtn = ev.currentTarget;
    if (runBtn) runBtn.disabled = true;
    const outEl = document.getElementById('tp-seam-out');
    if (outEl) outEl.textContent = 'Running live 3-Stage Federated Seam Traversal across all 12 Chambers…';
    try {
      const traversal = await runSymbioticFederatedSeamTraversal({
        rawNote: s.genesisSourceText,
        candidateFraming: s.genesisCandidateText,
        bridgeSourceText: s.genesisSourceText,
        bridgeCandidateText: s.genesisCandidateText,
        foreignIngressUntrusted: false,
        registeredBounceCount: 1,
        liveRpcAudit: typeof ctx.getEffectiveRpcAudit === 'function'
          ? ctx.getEffectiveRpcAudit()
          : (faultState.sybilCover ? sybilRpcAudit : cleanRpcAudit),
      });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      s.seamTraversal = traversal;
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      s.seamTraversal = { error: String(err?.message || err) };
    } finally {
      if (runBtn) runBtn.disabled = false;
    }
    if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
    renderLocus03(plate, ctx);
  });

  // RP-TP-20: Sync #tp-quote-search immediately on 'input' in-place (preserving focus; explicit 0-match empty state)
  document.getElementById('tp-quote-search').addEventListener('input', (ev) => {
    s.quoteSearch = ev.target.value;
    const qNorm = s.quoteSearch.trim().toLowerCase();
    const matched = quoteIds.filter((qid) => {
      if (!qNorm) return true;
      return qid.toLowerCase().includes(qNorm) || String(quotesMap[qid] || '').toLowerCase().includes(qNorm);
    });
    if (matched.length > 0 && !matched.includes(s.selectedQuoteId)) {
      s.selectedQuoteId = matched[0];
    } else if (matched.length === 0) {
      s.selectedQuoteId = '';
    }
    const selEl = document.getElementById('tp-quote-select');
    if (selEl) {
      selEl.disabled = matched.length === 0;
      selEl.innerHTML = matched.length > 0
        ? matched.map((qid) => `<option value="${esc(qid)}" ${s.selectedQuoteId === qid ? 'selected' : ''}>${esc(qid)}</option>`).join('')
        : '<option value="">(0 matches)</option>';
    }
    const verbEl = document.getElementById('tp-quote-verbatim-out');
    if (verbEl) {
      const txt = (s.selectedQuoteId && quotesMap[s.selectedQuoteId]) ? quotesMap[s.selectedQuoteId] : '';
      verbEl.textContent = txt ? `${s.selectedQuoteId}:\n${txt}` : `No matching quotes for "${s.quoteSearch}".`;
    }
  });

  document.getElementById('tp-quote-select').addEventListener('change', (ev) => {
    s.selectedQuoteId = ev.target.value;
    renderLocus03(plate, ctx);
  });

  document.getElementById('tp-chamber-select').addEventListener('change', (ev) => {
    s.chamberFilter = ev.target.value;
    renderLocus03(plate, ctx);
  });
}
