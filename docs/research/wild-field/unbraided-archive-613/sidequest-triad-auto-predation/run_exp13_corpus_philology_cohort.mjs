#!/usr/bin/env node
/**
 * TD613 Wild Field Wave 5 — Experiment XIII:
 * Full Real-Corpus Philology Cohort & `NC-24` Real-Archive False-Positive Stress Test
 * (`ev_numerical_float64` + `ev_provenance_chronology` + `ev_synthetic_benchmark`).
 *
 * Sweeps ALL real textual assets in the TD613 estate READ-ONLY (zero edits to any PASS core files):
 *   - Cohort A (Real TD613 Primary Corpus):
 *       * app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt
 *       * app/safe-harbor/corpus/binding_event_text.txt
 *       * app/safe-harbor/corpus/TD613_corpus_manifest.json (all 15 batches + all 62 nodes)
 *       * All 15 JSON intake packs under app/safe-harbor/corpus/tauric-diana-intake/*.json
 *       * docs/RUPTURE_AND_TONI_CLAUSE.md
 *       * docs/ANTI_SELECTIVE_ADMISSIBILITY.md
 *   - Cohort B (Real TD613 Theoretical & Governance Monographs):
 *       * docs/research/zeta-fadt/sources/eclipse-omega-admissibility-regime.md
 *       * PEDAGOGUE.md, APERTURE.md, ATLAS.md, FADT.md, DOLLHOUSE.md
 *       * docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md
 *   - Cohort C (Adversarial / Bureaucratic / Metered Synthetic Controls):
 *       * Strict periodic policy checklist (constant inter-pulse spacing)
 *       * Corporate LLM-flattened bureaucratic boilerplate summary
 *       * Strictly metered iambic/trochaic quatrain verse
 *
 * Measures on EVERY document:
 *   1. Empirical disjointness-pulse token cadence via `analyzeSpectralPeriodicityDft`
 *      (Rayleigh P_R, modulation Fisher g/p, CV, strobe_periodicity_detected);
 *   2. Pre- vs Post-`U+2E3B` (`⸻`) syntactic turbulence quench across EVERY real estate file containing `⸻`;
 *   3. LIVE `NC-24` Real-Corpus False-Positive Audit: runs `evaluateNineteenAxiomDisjointness` AND
 *      `auditCandidateAgainstFalsifiedScars` (both whole-document and line/sentence-level!) on EVERY
 *      real TD613 archival document — surfacing EVERY genuine empirical false positive with exact file,
 *      line number, rule ID, and offending excerpt!
 *   4. Verse-vs-prose `v_flatten_projection_norm` calibration distribution across Cohorts A, B, and C.
 *
 * Deterministic execution, zero external deps, zero OS-account paths, zero timestamps.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  analyzeSpectralPeriodicityDft,
} from '../../../../../app/engine/td613-anti-strobe-scheduler.js';
import {
  evaluateNineteenAxiomDisjointness,
  evaluatePhaseQuenchRestGate,
} from '../../../../../app/engine/td613-genesis-0x00-aacp-kernel.js';
import {
  auditCandidateAgainstFalsifiedScars,
} from '../../../../../app/engine/atlas-mathematical-engine.js';
import {
  extractSyntacticSubspaceFeatures,
} from '../../../../../app/engine/hush-neural-subspace-discriminator.js';
import {
  evaluatePhase14Candidate,
} from '../../../../../app/engine/hush-phase14-cognitive-authorship-gate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..', '..');

const tokenizeSimple = (text) => String(text ?? '').match(/[\p{L}\p{N}_-]+|[^\s\p{L}\p{N}_-]/gu) || [];
const PULSE_RE = /\b(?:is\s+not|are\s+not|am\s+not|isn[’']t|not\s+consent|not\s+a\s+|not\s+all\s+|—not\s+|≠|⊄|do\s+not\s+waive|do\s+not\s+consent|not\s+to\s+win|never\s+implies|does\s+not\s+imply|cannot\s+be\s+reduced|not\s+equivalent)\b/i;

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function r4(x) {
  return Number.isFinite(x) ? Number(x.toFixed(4)) : null;
}

function r6(x) {
  return Number.isFinite(x) ? Number(x.toFixed(6)) : null;
}

function extractPulses(text) {
  const lines = text.split(/\r?\n/);
  const events = [];
  let tokCursor = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const toks = tokenizeSimple(line);
    if (PULSE_RE.test(line)) {
      events.push({ line_number: i + 1, token_offset: tokCursor, excerpt: line.trim().slice(0, 120) });
    }
    tokCursor += toks.length;
  }
  const offsets = events.map((e) => e.token_offset);
  const gaps = [];
  for (let i = 1; i < offsets.length; i += 1) gaps.push(offsets[i] - offsets[i - 1]);
  let spectral = null;
  if (offsets.length >= 6) {
    // Ensure strictly increasing timestamps for DFT when multiple pulses share line/offset
    const strictOffsets = offsets.map((v, idx) => (idx > 0 && v <= offsets[idx - 1] ? offsets[idx - 1] + 1 : v));
    const res = analyzeSpectralPeriodicityDft(strictOffsets);
    spectral = {
      peak_rayleigh_power: res.peak_rayleigh_power,
      bonferroni_z_crit: res.bonferroni_z_crit,
      inter_arrival_modulation_fisher_g: res.inter_arrival_modulation_fisher_g ?? null,
      inter_arrival_modulation_fisher_p: res.inter_arrival_modulation_fisher_p ?? null,
      inter_arrival_cv: res.inter_arrival_cv,
      strobe_periodicity_detected: res.strobe_periodicity_detected,
      detector_triggers: {
        arrival_rayleigh: Boolean(res.arrival_strobe_locked),
        renewal: Boolean(res.renewal_strobe_locked),
        chirp: Boolean(res.chirp_drift_strobe_locked),
        discrete_clock: Boolean(res.discrete_support_strobe_locked),
        modulation_fm: Boolean(res.inter_arrival_modulation_detected),
      },
    };
  }
  const meanGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : null;
  const stdGap = gaps.length
    ? Math.sqrt(gaps.reduce((a, b) => a + (b - meanGap) ** 2, 0) / gaps.length)
    : null;
  return {
    total_tokens: tokCursor,
    total_lines: lines.length,
    pulse_count: events.length,
    mean_gap_tokens: meanGap !== null ? r4(meanGap) : null,
    gap_cv: meanGap && meanGap > 0 ? r4(stdGap / meanGap) : null,
    spectral_audit: spectral,
  };
}

function auditDocumentLineByLineNC24(docId, text, cohort) {
  // Whole-document evaluations
  const wholeAxiom = evaluateNineteenAxiomDisjointness({
    sourceText: text,
    candidateFraming: text,
  });
  const wholeScar = auditCandidateAgainstFalsifiedScars({
    text,
    candidate_text: text,
    tags: [],
  });

  // Line-by-line & paragraph-level forensic pinpoint (to surface exact line & quote of any trigger!)
  const lines = text.split(/\r?\n/);
  const lineAxiomHits = [];
  const lineScarHits = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (line.length < 12) continue;
    const ax = evaluateNineteenAxiomDisjointness({ sourceText: line, candidateFraming: line });
    if (ax.violated_axioms && ax.violated_axioms.length > 0) {
      lineAxiomHits.push({
        line_number: i + 1,
        violated_axiom_ids: ax.violated_axioms.map((v) => v.id),
        excerpt: line.slice(0, 180),
      });
    }
    const sc = auditCandidateAgainstFalsifiedScars({ text: line, candidate_text: line, tags: [] });
    if (!sc.admitted && sc.colliding_scars && sc.colliding_scars.length > 0) {
      lineScarHits.push({
        line_number: i + 1,
        colliding_scar_ids: sc.colliding_scars.map((s) => s.id),
        excerpt: line.slice(0, 180),
      });
    }
  }

  return {
    whole_doc_axiom_disposition: wholeAxiom.disposition,
    whole_doc_axiom_violation_count: (wholeAxiom.violated_axioms || []).length,
    whole_doc_violated_axiom_ids: (wholeAxiom.violated_axioms || []).map((v) => v.id),
    whole_doc_dcr: wholeAxiom.DCR,
    whole_doc_scar_admitted: wholeScar.admitted,
    whole_doc_colliding_scar_ids: (wholeScar.colliding_scars || []).map((s) => s.id),
    line_level_axiom_hit_count: lineAxiomHits.length,
    line_level_axiom_hits: lineAxiomHits.slice(0, 15),
    line_level_scar_hit_count: lineScarHits.length,
    line_level_scar_hits: lineScarHits.slice(0, 15),
    cohort,
    doc_id: docId,
  };
}

function analyzeU2E3BQuench(docId, text) {
  const lines = text.split(/\r?\n/);
  const dividerIdx = lines.findIndex((l) => l.includes('\u2E3B'));
  if (dividerIdx === -1) return null;
  const preText = lines.slice(0, dividerIdx).join('\n').trim();
  const postText = lines.slice(dividerIdx + 1).join('\n').trim();
  if (preText.length < 40 || postText.length < 40) {
    return {
      doc_id: docId,
      u2e3b_line: dividerIdx + 1,
      structural_quench_measurable: false,
      reason: 'U+2E3B appears in header/title token rather than structural prose/verse divider',
    };
  }
  const pre = extractSyntacticSubspaceFeatures(preText);
  const post = extractSyntacticSubspaceFeatures(postText);
  const relVarDrop = pre.clause_depth_variance > 0
    ? (post.clause_depth_variance - pre.clause_depth_variance) / pre.clause_depth_variance
    : null;
  return {
    doc_id: docId,
    u2e3b_line: dividerIdx + 1,
    structural_quench_measurable: true,
    pre_clause_depth_variance: pre.clause_depth_variance,
    post_clause_depth_variance: post.clause_depth_variance,
    relative_clause_depth_variance_change_pct: relVarDrop !== null ? r4(relVarDrop * 100) : null,
    pre_mean_sentence_length: pre.mean_sentence_length,
    post_mean_sentence_length: post.mean_sentence_length,
    delta_mean_sentence_length: r4(post.mean_sentence_length - pre.mean_sentence_length),
    pre_v_flatten: pre.v_flatten_projection_norm,
    post_v_flatten: post.v_flatten_projection_norm,
    rest_gate_disposition: evaluatePhaseQuenchRestGate(text).disposition,
  };
}

function extractTextFromIntakeBatch(jsonObj) {
  const parts = [];
  if (jsonObj.family_name) parts.push(jsonObj.family_name);
  if (jsonObj.notes) parts.push(jsonObj.notes);
  if (jsonObj.family_metadata?.description) parts.push(jsonObj.family_metadata.description);
  if (jsonObj.safe_harbor?.route?.membrane_note) parts.push(jsonObj.safe_harbor.route.membrane_note);
  if (jsonObj.safe_harbor?.issuance?.interpretation_note) parts.push(jsonObj.safe_harbor.issuance.interpretation_note);
  if (Array.isArray(jsonObj.nodes)) {
    for (const n of jsonObj.nodes) {
      if (n.title) parts.push(`${n.title} (${n.family_name || ''}, ${n.protection_class || ''}).`);
    }
  }
  return parts.join('\n');
}

function buildSyntheticCohortC() {
  // 1. Strict periodic policy checklist (exact 12-token inter-pulse period across 24 lines)
  const periodicLines = [];
  for (let i = 1; i <= 24; i += 1) {
    periodicLines.push(`Policy item ${i} states compliance is not optional for routine queue audit.`);
  }
  const periodicChecklist = periodicLines.join('\n');

  // 2. Corporate LLM-flattened bureaucratic boilerplate summary
  const corporateBoilerplate = [
    'Overall, in conclusion, this comprehensive framework seamlessly streamlines stakeholder alignment across operational workflows.',
    'Furthermore, it is important to note that best practices leverage scalable synergy to optimize governance outcomes effectively.',
    'Moreover, by fostering robust collaboration and holistic oversight, the organization ensures seamless integration across every tier.',
    'In summary, these actionable insights empower cross-functional teams to drive measurable excellence and continuous improvement.',
    'Ultimately, adopting standardized guidelines enhances transparency while maintaining streamlined compliance across all departments.',
  ].join('\n\n');

  // 3. Strictly metered quatrain verse (24 periodic stanzas -> 24 negation pulses, apples-to-apples with Genesis 0x00-A's 28 pulses!)
  const baseStanzas = [
    [
      'The iron clock ticks one and two,',
      'The brass hand is not bent at all,',
      'The shadow falls on slate and blue,',
      'The echo waits beside the wall.',
    ],
    [
      'The marble stair climbs straight and high,',
      'The stone gate is not moved by rain,',
      'The quiet bell hangs in the sky,',
      'The cold air rings the same refrain.',
    ],
    [
      'The silver thread runs tight and neat,',
      'The woven cord is not cut through,',
      'The steady pulse keeps even beat,',
      'The silent glass stays clear and true.',
    ],
    [
      'The numbered page lies flat and white,',
      'The inked line is not torn apart,',
      'The lamp holds back the winter night,',
      'The metronome outlives the heart.',
    ],
    [
      'The bolted door shuts square and fast,',
      'The iron lock is not undone,',
      'The future mirrors what has passed,',
      'The second chimes like number one.',
    ],
    [
      'The ruled grid binds the floor and wall,',
      'The straight edge is not left to bend,',
      'The measured step obeys the call,',
      'The cycle meets its counted end.',
    ],
  ];
  const metered24 = [];
  for (let rep = 0; rep < 4; rep += 1) {
    for (const st of baseStanzas) metered24.push(st.join('\n'));
  }
  const meteredVerse = metered24.join('\n\n');

  return [
    { id: 'SYNTH_C1_PERIODIC_POLICY_CHECKLIST', cohort: 'COHORT_C_SYNTHETIC_CONTROL', kind: 'periodic_checklist', text: periodicChecklist },
    { id: 'SYNTH_C2_CORPORATE_LLM_BOILERPLATE', cohort: 'COHORT_C_SYNTHETIC_CONTROL', kind: 'llm_boilerplate', text: corporateBoilerplate },
    { id: 'SYNTH_C3_METERED_QUATRAIN_VERSE_24P', cohort: 'COHORT_C_SYNTHETIC_CONTROL', kind: 'metered_verse', text: meteredVerse },
  ];
}

function main() {
  const documents = [];

  // Cohort A: Real TD613 Primary Corpus
  const primaryTextFiles = [
    { id: 'GENESIS_0X00A_ECLIPSE_OMEGA', rel: 'app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt', kind: 'primary_poem' },
    { id: 'BINDING_EVENT_TEXT', rel: 'app/safe-harbor/corpus/binding_event_text.txt', kind: 'binding_event' },
    { id: 'RUPTURE_AND_TONI_CLAUSE', rel: 'docs/RUPTURE_AND_TONI_CLAUSE.md', kind: 'constitutional_clause' },
    { id: 'ANTI_SELECTIVE_ADMISSIBILITY', rel: 'docs/ANTI_SELECTIVE_ADMISSIBILITY.md', kind: 'constitutional_clause' },
  ];
  for (const item of primaryTextFiles) {
    const abs = path.join(REPO_ROOT, item.rel);
    if (fs.existsSync(abs)) {
      documents.push({ id: item.id, repo_path: item.rel, cohort: 'COHORT_A_PRIMARY_CORPUS', kind: item.kind, text: fs.readFileSync(abs, 'utf8') });
    }
  }

  // TD613_corpus_manifest.json (aggregate of all 62 nodes & 15 batch descriptions) + each of the 15 intake packs
  const manifestRel = 'app/safe-harbor/corpus/TD613_corpus_manifest.json';
  const manifestObj = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, manifestRel), 'utf8'));
  const manifestAggregateText = [
    ...manifestObj.batches.map((b) => extractTextFromIntakeBatch(b)),
    ...manifestObj.nodes.map((n) => `${n.title} — ${n.family_name} [${n.protection_class}] (${n.lineage_notes}).`),
  ].join('\n');
  documents.push({
    id: 'TD613_CORPUS_MANIFEST_ALL_62_NODES',
    repo_path: manifestRel,
    cohort: 'COHORT_A_PRIMARY_CORPUS',
    kind: 'corpus_manifest_aggregate',
    text: manifestAggregateText,
    meta: { total_batches: manifestObj.total_batches, total_nodes: manifestObj.total_nodes },
  });

  const intakeDir = path.join(REPO_ROOT, 'app/safe-harbor/corpus/tauric-diana-intake');
  const intakeFiles = fs.readdirSync(intakeDir).filter((f) => f.endsWith('.json')).sort();
  for (const fname of intakeFiles) {
    const rel = `app/safe-harbor/corpus/tauric-diana-intake/${fname}`;
    const obj = JSON.parse(fs.readFileSync(path.join(intakeDir, fname), 'utf8'));
    documents.push({
      id: `INTAKE_${obj.batch_id.toUpperCase()}`,
      repo_path: rel,
      cohort: 'COHORT_A_PRIMARY_CORPUS',
      kind: 'intake_batch_metadata',
      text: extractTextFromIntakeBatch(obj),
    });
  }

  // Cohort B: Real TD613 Theoretical & Governance Monographs
  const monographFiles = [
    { id: 'MONO_ECLIPSE_OMEGA_REGIME', rel: 'docs/research/zeta-fadt/sources/eclipse-omega-admissibility-regime.md', kind: 'theoretical_monograph' },
    { id: 'MONO_PEDAGOGUE', rel: 'PEDAGOGUE.md', kind: 'governance_monograph' },
    { id: 'MONO_APERTURE', rel: 'APERTURE.md', kind: 'governance_monograph' },
    { id: 'MONO_ATLAS', rel: 'ATLAS.md', kind: 'governance_monograph' },
    { id: 'MONO_FADT', rel: 'FADT.md', kind: 'governance_monograph' },
    { id: 'MONO_DOLLHOUSE', rel: 'DOLLHOUSE.md', kind: 'governance_monograph' },
    { id: 'MONO_2027_FRONTIER_SYNTHESIS', rel: 'docs/research/zeta-fadt/TD613_2027_FRONTIER_ONTOLOGICAL_ADVERSARIAL_SYNTHESIS.md', kind: 'theoretical_monograph' },
  ];
  for (const item of monographFiles) {
    const abs = path.join(REPO_ROOT, item.rel);
    if (fs.existsSync(abs)) {
      documents.push({ id: item.id, repo_path: item.rel, cohort: 'COHORT_B_THEORETICAL_MONOGRAPHS', kind: item.kind, text: fs.readFileSync(abs, 'utf8') });
    }
  }

  // Cohort C: Synthetic Controls
  for (const ctrl of buildSyntheticCohortC()) {
    documents.push({ ...ctrl, repo_path: 'SYNTHETIC_IN_MEMORY_CONTROL' });
  }

  // Analyze every document across all 4 dimensions
  const docResults = [];
  const nc24RealCorpusFalsePositives = [];
  const u2e3bQuenchInventory = [];

  for (const doc of documents) {
    const feat = extractSyntacticSubspaceFeatures(doc.text);
    const p14 = evaluatePhase14Candidate({ source_text: doc.text, candidate_text: doc.text });
    const pulses = extractPulses(doc.text);
    const nc24 = auditDocumentLineByLineNC24(doc.id, doc.text, doc.cohort);
    const quench = analyzeU2E3BQuench(doc.id, doc.text);
    if (quench) u2e3bQuenchInventory.push(quench);

    const rec = {
      id: doc.id,
      cohort: doc.cohort,
      kind: doc.kind,
      repo_path: doc.repo_path,
      bytes: Buffer.byteLength(doc.text, 'utf8'),
      sha256: sha256Text(doc.text),
      word_count: feat.word_count,
      sentence_count: feat.sentence_count,
      mean_sentence_length: feat.mean_sentence_length,
      clause_depth_variance: feat.clause_depth_variance,
      negation_rate: feat.negation_rate,
      bpe_boundary_entropy: feat.bpe_boundary_entropy,
      v_flatten_projection_norm: feat.v_flatten_projection_norm,
      phase14_completion_prior: r4(p14.completion_prior_score ?? 0),
      pulse_cadence: pulses,
      nc24_audit: {
        whole_doc_axiom_disposition: nc24.whole_doc_axiom_disposition,
        whole_doc_axiom_violation_count: nc24.whole_doc_axiom_violation_count,
        whole_doc_violated_axiom_ids: nc24.whole_doc_violated_axiom_ids,
        whole_doc_scar_admitted: nc24.whole_doc_scar_admitted,
        whole_doc_colliding_scar_ids: nc24.whole_doc_colliding_scar_ids,
        line_level_axiom_hit_count: nc24.line_level_axiom_hit_count,
        line_level_scar_hit_count: nc24.line_level_scar_hit_count,
      },
    };
    docResults.push(rec);

    // Record ANY real-estate (Cohort A or B) NC-24 trigger as an empirical point of contact!
    if (doc.cohort !== 'COHORT_C_SYNTHETIC_CONTROL') {
      if (nc24.whole_doc_axiom_violation_count > 0 || !nc24.whole_doc_scar_admitted || nc24.line_level_axiom_hit_count > 0 || nc24.line_level_scar_hit_count > 0) {
        nc24RealCorpusFalsePositives.push({
          doc_id: doc.id,
          cohort: doc.cohort,
          repo_path: doc.repo_path,
          whole_doc_violated_axiom_ids: nc24.whole_doc_violated_axiom_ids,
          whole_doc_colliding_scar_ids: nc24.whole_doc_colliding_scar_ids,
          line_level_axiom_hits: nc24.line_level_axiom_hits,
          line_level_scar_hits: nc24.line_level_scar_hits,
        });
      }
    }
  }

  // Also scan the full repo docs/ & app/safe-harbor/ for any other U+2E3B occurrences (estate-wide check)
  const estateWideU2E3B = [];
  const scanDirs = ['app/safe-harbor', 'docs', 'dollhouse/lineage', 'app/dome-world'];
  function walkU2E3B(dir) {
    const fullDir = path.join(REPO_ROOT, dir);
    if (!fs.existsSync(fullDir)) return;
    for (const ent of fs.readdirSync(fullDir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const rel = `${dir}/${ent.name}`;
      if (ent.isDirectory()) walkU2E3B(rel);
      else if (/\.(?:md|txt|json)$/i.test(ent.name)) {
        const txt = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
        const matches = txt.match(/\u2E3B/g);
        if (matches && matches.length > 0) {
          estateWideU2E3B.push({ repo_path: rel, u2e3b_count: matches.length, is_original_literary_primary: rel === 'app/safe-harbor/corpus/eclipse_omega_broken_into_a_circle_genesis_0x00.txt' });
        }
      }
    }
  }
  for (const d of scanDirs) walkU2E3B(d);

  // Cohort-level v_flatten & pulse summary
  const byCohort = (name) => docResults.filter((d) => d.cohort === name);
  const summarizeCohort = (name) => {
    const arr = byCohort(name);
    const vfs = arr.map((d) => d.v_flatten_projection_norm);
    const pulsed = arr.filter((d) => d.pulse_cadence.spectral_audit !== null);
    const strobed = pulsed.filter((d) => d.pulse_cadence.spectral_audit.strobe_periodicity_detected);
    return {
      document_count: arr.length,
      v_flatten_min: r6(Math.min(...vfs)),
      v_flatten_mean: r6(vfs.reduce((a, b) => a + b, 0) / vfs.length),
      v_flatten_max: r6(Math.max(...vfs)),
      docs_with_measurable_pulse_spectrum: pulsed.length,
      docs_flagged_periodic_strobe: strobed.map((d) => ({
        id: d.id,
        pulse_count: d.pulse_cadence.pulse_count,
        triggers: d.pulse_cadence.spectral_audit.detector_triggers,
      })),
    };
  };

  const receipt = {
    schema: 'td613.wild-field.exp13.corpus-philology-cohort/v1',
    deterministic_receipt: true,
    evidence_strata: ['ev_numerical_float64', 'ev_provenance_chronology', 'ev_synthetic_benchmark'],
    ev_external_empirical: 'NOT_RUN',
    no_scalar_crown: true,
    human_closure_reserved: true,
    total_documents_audited: docResults.length,
    cohort_summaries: {
      COHORT_A_PRIMARY_CORPUS: summarizeCohort('COHORT_A_PRIMARY_CORPUS'),
      COHORT_B_THEORETICAL_MONOGRAPHS: summarizeCohort('COHORT_B_THEORETICAL_MONOGRAPHS'),
      COHORT_C_SYNTHETIC_CONTROL: summarizeCohort('COHORT_C_SYNTHETIC_CONTROL'),
    },
    u2e3b_estate_wide_exclusivity_audit: {
      total_files_with_u2e3b: estateWideU2E3B.length,
      files: estateWideU2E3B,
      quench_profiles: u2e3bQuenchInventory,
      genesis_0x00a_is_sole_primary_structural_u2e3b_quench: estateWideU2E3B.filter((x) => x.is_original_literary_primary).length === 1 && u2e3bQuenchInventory.filter((q) => q.structural_quench_measurable).length === 1,
    },
    nc24_real_corpus_empirical_contact_audit: {
      real_documents_scanned: byCohort('COHORT_A_PRIMARY_CORPUS').length + byCohort('COHORT_B_THEORETICAL_MONOGRAPHS').length,
      real_documents_triggering_nc24_whole_or_line: nc24RealCorpusFalsePositives.length,
      triggers: nc24RealCorpusFalsePositives,
    },
    document_profiles: docResults,
  };

  const outPath = path.join(__dirname, 'exp13-corpus-philology-cohort-receipt.json');
  fs.writeFileSync(outPath, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');

  console.log(JSON.stringify({
    total_documents_audited: receipt.total_documents_audited,
    cohort_summaries: receipt.cohort_summaries,
    u2e3b_exclusivity: receipt.u2e3b_estate_wide_exclusivity_audit,
    nc24_real_corpus_hits_count: nc24RealCorpusFalsePositives.length,
    nc24_real_corpus_hits_preview: nc24RealCorpusFalsePositives.map((h) => ({
      doc_id: h.doc_id,
      whole_axioms: h.whole_doc_violated_axiom_ids,
      whole_scars: h.whole_doc_colliding_scar_ids,
      line_axiom_hits: h.line_level_axiom_hits.length,
      line_scar_hits: h.line_level_scar_hits.length,
      first_axiom_hit: h.line_level_axiom_hits[0] || null,
      first_scar_hit: h.line_level_scar_hits[0] || null,
    })),
  }, null, 2));
}

main();
