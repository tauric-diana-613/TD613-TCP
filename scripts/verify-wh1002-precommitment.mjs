#!/usr/bin/env node
/**
 * TD613 · Western Horizon #1002 Pre-Commitment, Chronology & Non-Circularity Verification CLI (RPB-B-24)
 *
 * Strictly read-only, domain-separated SHA-256 pre-commitment verifier enforcing:
 *   1. Domain-separated SHA-256 digest verification (`TD613_WH1002_PRECOMMIT_V1:` + canonical JSON)
 *   2. Strict monotonic chronology (`sealed_at_utc < executed_at_utc`; rejects retroactive seals)
 *   3. Non-circularity firewall (`custodian_id !== generator_id`, `external_custodian_verified === true`)
 *   4. Immutable empirical ceiling (`western_horizon_empirical_credit === 0`, `auto_reopen_issue_1002 === false`)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const WH1002_PRECOMMIT_SCHEMA = 'td613.western-horizon.precommitment-verification/v1';
export const WH1002_PRECOMMIT_DOMAIN = 'TD613_WH1002_PRECOMMIT_V1:';

function canonicalize(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function computeWh1002PrecommitmentDigest(commitmentPayload) {
  const canon = canonicalize(commitmentPayload);
  return crypto.createHash('sha256').update(`${WH1002_PRECOMMIT_DOMAIN}${canon}`, 'utf8').digest('hex');
}

function fallbackEvaluateGoldenEgg(episode = {}) {
  const isFNN = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  const lValid = isFNN(episode.L) && episode.L <= 0.5;
  const rValid = isFNN(episode.R) && episode.R <= 0.2;
  const jValid = isFNN(episode.J) && episode.J <= 0.1;
  const G = episode.G === true;
  const C = episode.C === true;
  const specimenOrigin = String(episode.specimen_origin || 'SYNTHETIC').trim().toUpperCase();
  const custodianId = String(episode.custodian_id || '').trim();
  const generatorId = String(episode.generator_id || '').trim();
  const externalCustodianVerified = episode.external_custodian_verified === true;
  const humanReopeningAuthorized = episode.human_reopening_authorized === true;
  const precommitOk = typeof episode.precommitment_sha256 === 'string' && /^[0-9a-f]{64}$/i.test(episode.precommitment_sha256);
  const isSynthetic = specimenOrigin !== 'EXTERNAL_EMPIRICAL';
  const isCircular = !custodianId || !generatorId || custodianId.toLowerCase() === generatorId.toLowerCase();
  const nonCircular = !isSynthetic && !isCircular && externalCustodianVerified && precommitOk;
  const allFive = lValid && rValid && jValid && G && C;
  let disposition = 'HELD_AT_REST';
  if (!allFive) disposition = 'HELD_E_STAR_SURFACE_FAILURE';
  else if (!nonCircular) disposition = 'HELD_NON_CIRCULARITY_FIREWALL';
  else if (!humanReopeningAuthorized) disposition = 'READY_PENDING_HUMAN_REOPENING_OF_1002';
  else disposition = 'ELIGIBLE_FOR_HUMAN_GOLDEN_EGG_ADJUDICATION';
  return {
    all_five_surfaces_pass: allFive,
    non_circularity_verified: nonCircular,
    eligible_for_human_adjudication: allFive && nonCircular && humanReopeningAuthorized,
    western_horizon_empirical_credit: 0,
    auto_reopen_issue_1002: false,
    disposition,
  };
}

async function loadGoldenEggEvaluator() {
  const candidate = path.resolve(process.cwd(), 'app', 'dome-world', 'western-horizon', 'golden-egg-readiness-evaluator.js');
  if (fs.existsSync(candidate)) {
    const mod = await import(pathToFileURL(candidate).href);
    if (typeof mod.evaluateGoldenEggEpisodeReadiness === 'function') {
      return { fn: mod.evaluateGoldenEggEpisodeReadiness, source: 'PR1867_CANONICAL_EVALUATOR' };
    }
  }
  return { fn: fallbackEvaluateGoldenEgg, source: 'BUILT_IN_E_STAR_FALLBACK' };
}

export async function verifyWh1002PrecommitmentBundle(bundle = {}) {
  const commitment = bundle.commitment_payload && typeof bundle.commitment_payload === 'object'
    ? bundle.commitment_payload
    : null;
  const declaredSha = String(bundle.precommitment_sha256 || '').trim().toLowerCase();
  const sealedAtMs = Date.parse(String(bundle.sealed_at_utc || ''));
  const executedAtMs = Date.parse(String(bundle.executed_at_utc || ''));
  const custodianId = String(bundle.custodian_id || '').trim();
  const generatorId = String(bundle.generator_id || '').trim();
  const specimenOrigin = String(bundle.specimen_origin || 'SYNTHETIC').trim().toUpperCase();
  const externalCustodianVerified = bundle.external_custodian_verified === true;

  const blockers = [];
  let computedSha = null;
  if (!commitment) {
    blockers.push('MISSING_COMMITMENT_PAYLOAD');
  } else {
    computedSha = computeWh1002PrecommitmentDigest(commitment);
    if (!/^[0-9a-f]{64}$/.test(declaredSha) || declaredSha !== computedSha) {
      blockers.push('HASH_MISMATCH');
    }
  }

  if (!Number.isFinite(sealedAtMs) || !Number.isFinite(executedAtMs)) {
    blockers.push('INVALID_CHRONOLOGY_TIMESTAMPS');
  } else if (!(sealedAtMs < executedAtMs)) {
    blockers.push('RETROACTIVE_SEAL_TIMESTAMP');
  }

  if (!custodianId || !generatorId || custodianId.toLowerCase() === generatorId.toLowerCase()) {
    blockers.push('CIRCULAR_CUSTODIAN_OVERLAP');
  }
  if (!externalCustodianVerified) {
    blockers.push('EXTERNAL_CUSTODIAN_UNVERIFIED');
  }
  if (specimenOrigin !== 'EXTERNAL_EMPIRICAL') {
    blockers.push('SYNTHETIC_ORIGIN_HELD');
  }

  const { fn: evalReadiness, source: evaluatorSource } = await loadGoldenEggEvaluator();
  const readiness = evalReadiness({
    ...(bundle.episode || {}),
    specimen_origin: specimenOrigin,
    custodian_id: custodianId,
    generator_id: generatorId,
    external_custodian_verified: externalCustodianVerified,
    human_reopening_authorized: bundle.human_reopening_authorized === true,
    precommitment_sha256: blockers.includes('HASH_MISMATCH') ? '' : declaredSha,
  });

  const precommitmentValid = blockers.length === 0;
  return Object.freeze({
    schema: WH1002_PRECOMMIT_SCHEMA,
    precommitment_verified: precommitmentValid,
    computed_precommitment_sha256: computedSha,
    declared_precommitment_sha256: declaredSha || null,
    chronology_monotonic: Number.isFinite(sealedAtMs) && Number.isFinite(executedAtMs) && sealedAtMs < executedAtMs,
    blockers: Object.freeze(blockers),
    evaluator_source: evaluatorSource,
    readiness,
    western_horizon_empirical_credit: 0,
    auto_reopen_issue_1002: false,
    human_closure_required: true,
    disposition: !precommitmentValid
      ? 'HELD_PRECOMMITMENT_VERIFICATION_FAILED'
      : readiness.disposition,
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).toLowerCase().endsWith('verify-wh1002-precommitment.mjs');
if (isMain) {
  const args = process.argv.slice(2);
  let inputPath = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--bundle' && args[i + 1]) {
      inputPath = path.resolve(args[i + 1]);
      i += 1;
    }
  }
  if (!inputPath || !fs.existsSync(inputPath)) {
    console.error('Usage: node scripts/verify-wh1002-precommitment.mjs --bundle <bundle.json>');
    process.exit(2);
  }
  const bundle = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const result = await verifyWh1002PrecommitmentBundle(bundle);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.precommitment_verified ? 0 : 1);
}
