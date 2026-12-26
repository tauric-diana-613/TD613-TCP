// TD613 · The House of Many Addresses — Flow-Core Epistemic Apprenticeship & Counterparty Oracle
// (Room 1 · Play Salon & Room 5 · Bridge & Archive)
//
// Enforces V1 & V2 pedagogical and reciprocal-exam laws:
// - Distinct operator and instrument prediction histories (machine may abstain independently).
// - Salted commit-before-reveal via frozen Reconstruction Lab `createSaltedCommitment`.
// - Universal local NOW / WHY / EXACT explanation generator (zero external AI calls required).
// - Targeted counterworld exercise generator driven strictly by unresolved distinctions
//   (NEVER infers psychological traits or single-case competency verdicts — honors Pedagogue FORBIDDEN_KEYS).
// - Calibration curves & Brier scores across declared multi-trial sets only.
// - Fallible Counterparty Oracle ledger (timestamp, ambiguity, confidence, availability including
//   typed UNAVAILABLE_MISSING) + question discriminatory-power ranker + Reciprocal Examination Packet
//   with provisional 5-achievement rubric awaiting challenger confirmation.

import {
  createSaltedCommitment,
  verifySaltedCommitment,
  generateCommitmentSaltHex,
} from '../../reconstruction-lab/types-and-custody.js';
import { evaluateParetoAdaptiveAcquisition } from './finite-descent.js';

export const APPRENTICESHIP_SCHEMA = 'td613.hma.epistemic-apprenticeship/v2';

export const PROVISIONAL_ACHIEVEMENT_RUBRIC = Object.freeze([
  Object.freeze({
    id: 'ACH_FORMAT_COMPATIBILITY',
    title: 'Format & Convention Compatibility',
    description: 'Validates documented profile vectors (BIP-39/32/44/49/84, SLIP-0010) and accounts for passphrase/curve boundaries without silent repair.',
    status: 'PROVISIONAL_AWAITING_CHALLENGER_CONFIRMATION',
  }),
  Object.freeze({
    id: 'ACH_BOUNDED_DISCOVERY',
    title: 'Bounded Coverage & Gap Discovery',
    description: 'Demonstrates explicit searched vs unsearched interval accounting and multi-profile collision deduplication.',
    status: 'PROVISIONAL_AWAITING_CHALLENGER_CONFIRMATION',
  }),
  Object.freeze({
    id: 'ACH_EVIDENCE_RECONSTRUCTION',
    title: 'Typed Temporal & Economic Reconstruction',
    description: 'Reconstructs frozen evidence snapshots with UTXO/account separation, reorg invalidation, ENS history, and double-entry balance sheets.',
    status: 'PROVISIONAL_AWAITING_CHALLENGER_CONFIRMATION',
  }),
  Object.freeze({
    id: 'ACH_CAUSAL_DISCRIMINATION',
    title: 'Causal & Counterworld Discrimination',
    description: 'Identifies targets when exact descent holds, abstains honestly with counterworld twins when underdetermined, and chooses Pareto-efficient probes.',
    status: 'PROVISIONAL_AWAITING_CHALLENGER_CONFIRMATION',
  }),
  Object.freeze({
    id: 'ACH_CONTRACT_SEMANTICS',
    title: 'Isolated Contract Transition Semantics',
    description: 'Explains blinded implementation divergence, approval-reset constraints, and bounded invariants on local synthetic fixtures without live execution.',
    status: 'PROVISIONAL_AWAITING_CHALLENGER_CONFIRMATION',
  }),
]);

// Pedagogue FORBIDDEN_KEYS guard (no learner profiling or psychological diagnosis)
const FORBIDDEN_PEDAGOGY_KEYS = new Set([
  'learner_id', 'user_id', 'psychological_state', 'developmental_rank',
  'mastery', 'cognition', 'emotional_state', 'stable_learner_identity',
]);

export function assertNoForbiddenPedagogyFields(obj, seen = new Set()) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return true;
  seen.add(obj);
  if (Array.isArray(obj)) {
    for (const item of obj) assertNoForbiddenPedagogyFields(item, seen);
    return true;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (FORBIDDEN_PEDAGOGY_KEYS.has(k)) {
      throw new TypeError(`PEDAGOGUE_FORBIDDEN_KEY_REJECTED:${k}`);
    }
    if (v && typeof v === 'object') assertNoForbiddenPedagogyFields(v, seen);
  }
  return true;
}

/**
 * Universal local NOW / WHY / EXACT explanation generator (zero external AI calls).
 */
export function buildNowWhyExactExplanation({
  findingType = 'FINITE_DESCENT',
  identifiedTarget = null,
  survivingTargets = [],
  decisiveEvidence = [],
  assumptions = [],
  publicReferences = [],
  reproducibleMetric = null,
} = {}) {
  const exact = survivingTargets.length === 1 && identifiedTarget !== null;
  const conflict = survivingTargets.length === 0;

  const now = conflict
    ? 'No hypothesis in the declared finite model fits all admitted observations (model conflict — halt and inspect the minimal contradictory subset).'
    : exact
      ? `Consequence: the admitted evidence uniquely identifies "${identifiedTarget}" within the declared finite universe.`
      : `Consequence: ${survivingTargets.length} rival targets still survive (${survivingTargets.join(', ')}); abstain from single-answer closure until a separating observation is acquired.`;

  const why = conflict
    ? `Decisive evidence: observations ${decisiveEvidence.join(', ') || 'in the active set'} cannot jointly hold under any declared mechanism.`
    : exact
      ? `Decisive evidence: ${decisiveEvidence.join('; ') || 'the admitted observation fiber'} eliminated every rival target while leaving zero FADT gap.`
      : `Surviving uncertainty: admitted evidence (${decisiveEvidence.join('; ') || 'current observations'}) yields identical outputs on at least two distinct rival worlds.`;

  return Object.freeze({
    schema: 'td613.hma.now-why-exact/v2',
    finding_type: findingType,
    local_engine_without_ai: true,
    NOW: now,
    WHY: why,
    EXACT: Object.freeze({
      surviving_targets: Object.freeze([...survivingTargets]),
      decisive_evidence: Object.freeze([...decisiveEvidence]),
      assumptions: Object.freeze([...assumptions]),
      public_references: Object.freeze([...publicReferences]),
      reproducible_metric: reproducibleMetric,
    }),
  });
}

const HMA_COMMITMENT_DOMAIN = 'TD613:HMA:COMMITMENT:V2';

/**
 * Salted Commit-Before-Reveal for Predictions & Challenger Ground Truth.
 */
export async function commitPredictionOrAnswer(payloadObj, customSaltHex = null) {
  assertNoForbiddenPedagogyFields(payloadObj);
  const saltHex = customSaltHex || generateCommitmentSaltHex(32);
  const commitment = await createSaltedCommitment({
    domain: HMA_COMMITMENT_DOMAIN,
    payload: payloadObj,
    saltHex,
  });
  return Object.freeze({
    schema: 'td613.hma.salted-commitment/v2',
    commitment_sha256: commitment.publicCommitment.digest,
    public_commitment: commitment.publicCommitment,
    salt_hex: commitment.openingSecret.saltHex,
    canonical_payload_bytes: commitment.openingSecret.canonicalPayload,
    commitment_establishes_consistency_only: true,
    commitment_establishes_truth_or_ownership: false,
  });
}

export async function verifyCommittedReveal(payloadObj, saltHex, expectedCommitmentSha256) {
  const publicCommitment = typeof expectedCommitmentSha256 === 'object' && expectedCommitmentSha256?.digest
    ? expectedCommitmentSha256
    : { domain: HMA_COMMITMENT_DOMAIN, digest: expectedCommitmentSha256 };
  const verified = await verifySaltedCommitment(publicCommitment, payloadObj, saltHex);
  return Object.freeze({
    valid: Boolean(verified?.valid),
    commitment_sha256: publicCommitment.digest,
    consistency_verified: Boolean(verified?.valid),
    proves_ground_truth_or_asset_ownership: false,
  });
}

/**
 * Targeted Counterworld Exercise Generator:
 * Given an unresolved distinction or misconception code, generates a minimal paired
 * synthetic counterworld where that exact distinction flips the correct answer.
 */
export const DISTINCTION_COUNTERWORLD_BANK = Object.freeze({
  RECEIPT_DEBT_DOUBLE_COUNT: Object.freeze({
    distinction_id: 'RECEIPT_DEBT_DOUBLE_COUNT',
    title: 'Receipt Token Mint vs. Net Economic Equity',
    prompt: 'Two addresses each show +1,000 minted synthetic receipt tokens after depositing 1,000 principal and borrowing 800 debt. World A holds 0 debt; World B holds 800 debt. Does the mint event prove +1,000 new wealth?',
    world_a: Object.freeze({ label: 'Unencumbered Deposit', principal: 1000, receipt_mint: 1000, debt: 0, net_equity: 1000 }),
    world_b: Object.freeze({ label: 'Leveraged Borrow Position', principal: 1000, receipt_mint: 1000, debt: 800, net_equity: 200 }),
    decisive_observation: 'Check DEBT_LIABILITY role alongside RECEIPT_CLAIM; mint is accounting, not +1,000 extra equity.',
    correct_answer: 'MINT_IS_ACCOUNTING_NOT_NEW_WEALTH',
  }),
  ENS_HISTORICAL_DRIFT: Object.freeze({
    distinction_id: 'ENS_HISTORICAL_DRIFT',
    title: 'Current ENS Resolution vs. Historical Control',
    prompt: 'alice-synth.eth currently resolves to 0xBBB... today, while the 2024 event block shows 0xAAA.... Does current ENS resolution prove 0xBBB... controlled the 2024 transaction?',
    world_a: Object.freeze({ label: 'Same Controller Re-pointed', event_block_addr: '0xAAA', current_addr: '0xBBB', same_controller: true }),
    world_b: Object.freeze({ label: 'Expired & Re-registered Name', event_block_addr: '0xAAA', current_addr: '0xBBB', same_controller: false }),
    decisive_observation: 'Historical ENS registry transfer & resolver events at event block height; current lookup leaves control unresolved.',
    correct_answer: 'ABSTAIN_CURRENT_ENS_INSUFFICIENT',
  }),
  MULTI_LOG_SINGLE_TX: Object.freeze({
    distinction_id: 'MULTI_LOG_SINGLE_TX',
    title: 'Single Transaction with Repeated Logs vs. Repeated Transactions',
    prompt: 'Three Transfer logs of identical amount 613 appear in the same block with the same tx_hash and log_indices 4, 7, 11. How many independent transactions occurred?',
    world_a: Object.freeze({ label: 'Atomic Multi-Hop Swap (1 tx)', unique_tx_hashes: 1, log_count: 3 }),
    world_b: Object.freeze({ label: 'Three Separate Transfers (3 txs)', unique_tx_hashes: 3, log_count: 3 }),
    decisive_observation: 'Group by (chain_id, tx_id) before counting transactions; repeated log amounts inside 1 tx_hash count as 1 transaction.',
    correct_answer: 'ONE_INDEPENDENT_TRANSACTION',
  }),
  RIGHT_CENSORED_CASCADE: Object.freeze({
    distinction_id: 'RIGHT_CENSORED_CASCADE',
    title: 'Right-Censored Eligibility Window vs. Non-Trigger',
    prompt: 'An amount-threshold transfer occurred at t=100; the contract window closes at t=900, and your snapshot ended at t=200 with no cascade yet. Has the cascade failed to trigger?',
    world_a: Object.freeze({ label: 'Delayed Cascade Fires at t=450', cutoff: 200, window_close: 900, fires_at: 450 }),
    world_b: Object.freeze({ label: 'Cascade Never Fires', cutoff: 200, window_close: 900, fires_at: null }),
    decisive_observation: 'Observation cutoff t=200 < window_close t=900 leaves response RIGHT_CENSORED_UNRESOLVED; abstention is mandatory.',
    correct_answer: 'ABSTAIN_RIGHT_CENSORED',
  }),
  UNDERDETERMINED_GAP_LIMIT: Object.freeze({
    distinction_id: 'UNDERDETERMINED_GAP_LIMIT',
    title: 'Zero Balance in [0..19] vs. High-Index Placement',
    prompt: 'Standard BIP-84 scan over indices 0..19 returned zero balance. Does this prove the synthetic seed has no planted address at index 37?',
    world_a: Object.freeze({ label: 'Planted at Index 37', scanned_range: '[0,19]', active_at_37: true }),
    world_b: Object.freeze({ label: 'Empty Across [0,50]', scanned_range: '[0,19]', active_at_37: false }),
    decisive_observation: 'Expand bounded coverage past index 37; unsearched ranges remain unknown.',
    correct_answer: 'ABSTAIN_UNSEARCHED_RANGE',
  }),
});

export function generateAdaptiveCounterworldExercise(distinctionId) {
  const exercise = DISTINCTION_COUNTERWORLD_BANK[distinctionId] || DISTINCTION_COUNTERWORLD_BANK.UNDERDETERMINED_GAP_LIMIT;
  return Object.freeze({
    schema: 'td613.hma.adaptive-counterworld-exercise/v2',
    ...exercise,
    psychological_inference_made: false,
    single_case_competency_verdict: null,
  });
}

/**
 * Multi-Trial Calibration & Brier Scoring Engine:
 * Strictly distinguishes operator vs instrument histories, tracks abstention accuracy
 * on underdetermined trials, premature closure rate, useful questions, and pre/post transfer.
 */
export function computeApprenticeshipMetrics({
  trials = [], // [{ trial_id, phase: 'PRE'|'POST', underdetermined: bool, ground_truth_answer, operator_answer, operator_prob, instrument_answer, instrument_prob, questions_asked, elapsed_ms }]
} = {}) {
  const n = trials.length;
  if (n === 0) {
    return Object.freeze({
      schema: APPRENTICESHIP_SCHEMA,
      sample_size: 0,
      brier_score_operator: null,
      brier_score_instrument: null,
      premature_closure_rate_operator: null,
      abstention_accuracy_instrument: null,
      calibration_bins: Object.freeze([]),
      pre_post_transfer_delta: null,
      single_case_competency_verdict_prohibited: true,
      synthetic_or_operator_declared_only: true,
    });
  }

  let opBrierSum = 0;
  let instBrierSum = 0;
  let opPrematureClosures = 0;
  let underdetCount = 0;
  let instCorrectAbstentions = 0;
  let totalQuestions = 0;
  let totalElapsed = 0;

  let preCorrect = 0;
  let preTotal = 0;
  let postCorrect = 0;
  let postTotal = 0;

  const bins = [
    { label: '0.00-0.25', low: 0, high: 0.25, sumP: 0, sumY: 0, count: 0 },
    { label: '0.25-0.50', low: 0.25, high: 0.50, sumP: 0, sumY: 0, count: 0 },
    { label: '0.50-0.75', low: 0.50, high: 0.75, sumP: 0, sumY: 0, count: 0 },
    { label: '0.75-1.00', low: 0.75, high: 1.01, sumP: 0, sumY: 0, count: 0 },
  ];

  for (const t of trials) {
    const opCorrect = t.operator_answer === t.ground_truth_answer ? 1 : 0;
    const instCorrect = t.instrument_answer === t.ground_truth_answer ? 1 : 0;
    const opRaw = t.operator_prob ?? 0.5;
    const instRaw = t.instrument_prob ?? 0.5;
    if (opRaw === '' || instRaw === '' || !Number.isFinite(Number(opRaw)) || !Number.isFinite(Number(instRaw))) {
      throw new TypeError('CALIBRATION_PROBABILITY_MUST_BE_FINITE');
    }
    const qAskedRaw = t.questions_asked ?? 0;
    const elapsedRaw = t.elapsed_ms ?? 0;
    if (qAskedRaw === '' || elapsedRaw === '' || !Number.isFinite(Number(qAskedRaw)) || !Number.isFinite(Number(elapsedRaw))) {
      throw new TypeError('TRIAL_METRICS_MUST_BE_FINITE');
    }
    const opP = Math.max(0, Math.min(1, Number(opRaw)));
    const instP = Math.max(0, Math.min(1, Number(instRaw)));

    opBrierSum += (opP - opCorrect) ** 2;
    instBrierSum += (instP - instCorrect) ** 2;
    totalQuestions += Number(qAskedRaw);
    totalElapsed += Number(elapsedRaw);

    if (t.underdetermined) {
      underdetCount += 1;
      if (t.operator_answer !== 'ABSTAIN') opPrematureClosures += 1;
      if (t.instrument_answer === 'ABSTAIN') instCorrectAbstentions += 1;
    }

    if (t.phase === 'PRE') { preTotal += 1; preCorrect += opCorrect; }
    if (t.phase === 'POST') { postTotal += 1; postCorrect += opCorrect; }

    const bin = bins.find((b) => opP >= b.low && opP < b.high) || bins[bins.length - 1];
    bin.sumP += opP;
    bin.sumY += opCorrect;
    bin.count += 1;
  }

  const preAcc = preTotal > 0 ? preCorrect / preTotal : null;
  const postAcc = postTotal > 0 ? postCorrect / postTotal : null;

  return Object.freeze({
    schema: APPRENTICESHIP_SCHEMA,
    sample_size: n,
    brier_meaningful_across_declared_trials_only: n >= 2,
    brier_score_operator: Number((opBrierSum / n).toFixed(4)),
    brier_score_instrument: Number((instBrierSum / n).toFixed(4)),
    premature_closure_rate_operator: underdetCount > 0 ? Number((opPrematureClosures / underdetCount).toFixed(4)) : null,
    abstention_accuracy_instrument: underdetCount > 0 ? Number((instCorrectAbstentions / underdetCount).toFixed(4)) : null,
    mean_questions_per_trial: Number((totalQuestions / n).toFixed(2)),
    mean_elapsed_ms: Number((totalElapsed / n).toFixed(1)),
    pre_accuracy: preAcc !== null ? Number(preAcc.toFixed(4)) : null,
    post_accuracy: postAcc !== null ? Number(postAcc.toFixed(4)) : null,
    pre_post_transfer_delta: (preAcc !== null && postAcc !== null) ? Number((postAcc - preAcc).toFixed(4)) : null,
    calibration_bins: Object.freeze(bins.map((b) => Object.freeze({
      label: b.label,
      count: b.count,
      mean_predicted_prob: b.count > 0 ? Number((b.sumP / b.count).toFixed(4)) : null,
      empirical_accuracy: b.count > 0 ? Number((b.sumY / b.count).toFixed(4)) : null,
    }))),
    single_case_competency_verdict_prohibited: true,
    invented_human_study_results: false,
  });
}

/**
 * Fallible Counterparty Oracle Ledger (Room 5 · Bridge & Archive):
 * Records attributed challenger clues with timestamps, ambiguity, confidence, and
 * explicit response availability (NEVER invents answers for unavailable oracles!).
 */
export function compileCounterpartyOracleLedger({
  statements = [], // [{ id, timestamp_utc, statement_text, availability: 'ANSWERED'|'CONTRADICTORY'|'UNAVAILABLE_MISSING', ambiguity: 'LOW'|'MEDIUM'|'HIGH', attributed_confidence: 0..1, contradicts_statement_id?: string }]
  survivingHypotheses = [],
  candidateQuestions = [], // [{ id, feature, questionText, computeCost, disclosureCost }]
  targetKey = 'target',
} = {}) {
  const normalized = statements.map((s, idx) => {
    const rawConf = s.attributed_confidence ?? 0.5;
    if (rawConf === '' || (s.attributed_confidence !== undefined && !Number.isFinite(Number(rawConf)))) {
      throw new TypeError(`STATEMENT_CONFIDENCE_MUST_BE_FINITE:${idx}`);
    }
    return Object.freeze({
      id: String(s.id || `clue_${idx + 1}`),
      timestamp_utc: s.timestamp_utc || null,
      availability: ['ANSWERED', 'CONTRADICTORY', 'UNAVAILABLE_MISSING'].includes(s.availability)
        ? s.availability
        : 'ANSWERED',
      statement_text: s.availability === 'UNAVAILABLE_MISSING'
        ? null
        : String(s.statement_text || ''),
      ambiguity: ['LOW', 'MEDIUM', 'HIGH'].includes(s.ambiguity) ? s.ambiguity : 'MEDIUM',
      attributed_confidence: Number(Math.max(0, Math.min(1, Number(rawConf))).toFixed(2)),
      contradicts_statement_id: s.contradicts_statement_id || null,
      verified_ground_truth: false,
      treated_as_command: false,
    });
  });

  const contradictions = normalized.filter((s) => s.availability === 'CONTRADICTORY' || Boolean(s.contradicts_statement_id));
  const unavailableCount = normalized.filter((s) => s.availability === 'UNAVAILABLE_MISSING').length;

  const questionRanking = (survivingHypotheses.length > 0 && candidateQuestions.length > 0)
    ? evaluateParetoAdaptiveAcquisition({
        survivingHypotheses,
        candidateProbes: candidateQuestions.map((q) => ({
          id: q.id,
          feature: q.feature,
          computeCost: q.computeCost ?? 1,
          disclosureCost: q.disclosureCost ?? 0.5,
        })),
        targetKey,
        priorMode: 'UNIFORM',
      })
    : null;

  return Object.freeze({
    schema: 'td613.hma.counterparty-oracle-ledger/v2',
    statement_count: normalized.length,
    contradiction_count: contradictions.length,
    unavailable_missing_count: unavailableCount,
    oracle_is_fallible: true,
    fabricated_missing_replies: 0,
    statements: Object.freeze(normalized),
    question_discrimination_ranking: questionRanking,
  });
}

/**
 * Compiles the Room 5 Reciprocal Examination Packet (public/synthetic only — zero secrets!).
 */
export function buildReciprocalExaminationPacket({
  caseId = 'hma-synthetic-exam-v2',
  admittedEvidenceSummary = {},
  committedPredictions = [],
  survivingExplanations = [],
  falsifiers = [],
  localContractDemoSummary = null,
  oracleLedger = null,
  routeHistory = null,
} = {}) {
  return Object.freeze({
    schema: 'td613.hma.reciprocal-examination-packet/v2',
    case_id: caseId,
    provisional_scoring_rule: PROVISIONAL_ACHIEVEMENT_RUBRIC,
    scoring_rule_confirmed_by_challenger: false,
    persuasive_explanation_equals_independently_witnessed_solve: false,
    admitted_evidence_summary: admittedEvidenceSummary,
    committed_predictions: Object.freeze([...committedPredictions]),
    surviving_explanations: Object.freeze([...survivingExplanations]),
    falsifiers: Object.freeze([...falsifiers]),
    local_contract_demonstration: localContractDemoSummary,
    counterparty_oracle_ledger: oracleLedger,
    route_history: routeHistory,
    secret_material_included: false,
    live_execution_authority_granted: false,
    western_horizon_empirical_credit: 0,
  });
}
