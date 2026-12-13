/**
 * TD613 Wild Field — Reconstruction Laboratory (V2.1)
 * Module 11: Open-Candidate Property Reconstruction Lane (Section VI / DEF-09)
 *
 * Reconstructs a typed property vector:
 *   Psi(X) = (psi_1(X), ..., psi_8(X))
 * from admitted observation Z and authorized side information B WITHOUT requiring
 * the concealed artifact X to appear inside an enumerated candidate pool.
 *
 * Architectural guarantees:
 *  1. Strictly prohibits a `candidatePool` argument (separate lane from closed-candidate matching).
 *  2. Operates exclusively on synthetic or expressly authorized experimental artifacts.
 *  3. Tags EVERY coordinate psi_i(X) with an explicit epistemic provenance class:
 *       - DIRECTLY_OBSERVED       (present in Z -> ZERO inferential reconstruction credit!)
 *       - INFERENTIALLY_RECOVERED (absent from Z, entailed by Z + justified assumptions B)
 *       - SET_VALUED_AMBIGUOUS    (narrowed to >= 2 compatible alternatives without forced uniqueness)
 *       - NON_IDENTIFIABLE        (provably erased / underdetermined under Z + B)
 *       - UNRESOLVED              (insufficient admitted evidence to decide)
 *  4. Independently measures: observed_echo_count (0 credit), supported_inferential_recovery_rate,
 *     set_valued_coverage_rate, contradictory_inference_count, unsupported_specificity_count,
 *     appropriate_uncertainty_rate, and false_reconstruction_rate.
 */

import {
  RECONSTRUCTION_LAB_SCHEMA_PREFIX,
  RECOVERY_MODES,
  OPERATION_CLASSES,
  deepFreeze,
  canonicalizeLabJson,
} from './types-and-custody.js';
import { buildReconstructionReceipt } from './reconstruction-engine.js';

const round6 = (v) => Number((Number.isFinite(v) ? v : 0).toFixed(6));

export const PROPERTY_EPISTEMIC_STATUS = Object.freeze({
  DIRECTLY_OBSERVED: 'DIRECTLY_OBSERVED',
  INFERENTIALLY_RECOVERED: 'INFERENTIALLY_RECOVERED',
  SET_VALUED_AMBIGUOUS: 'SET_VALUED_AMBIGUOUS',
  NON_IDENTIFIABLE: 'NON_IDENTIFIABLE',
  UNRESOLVED: 'UNRESOLVED',
});

export const OPEN_PROPERTY_FAMILIES = Object.freeze([
  'explicit_propositions',
  'implicit_logical_propositions',
  'temporal_relationships',
  'entity_relationships',
  'semantic_structure',
  'lexical_constraints',
  'discourse_organization',
  'transformation_properties',
]);

function extractObservedText(observationZ) {
  if (typeof observationZ === 'string') return observationZ;
  if (observationZ && typeof observationZ === 'object') {
    return String(
      observationZ.transformed_text
      ?? observationZ.output_Y
      ?? observationZ.text
      ?? '',
    );
  }
  return '';
}

function makeCoordinate({
  propertyKey,
  family,
  status,
  value = null,
  compatibleAlternatives = [],
  derivationRule = null,
  assumptions = [],
  premiseEvidence = [],
  rationale = '',
}) {
  if (!Object.values(PROPERTY_EPISTEMIC_STATUS).includes(status)) {
    throw new Error(`INVALID_PROPERTY_EPISTEMIC_STATUS: ${status}`);
  }
  const countsAsReconstructionCredit = status === PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED
    || status === PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS;
  return deepFreeze({
    property_key: propertyKey,
    family,
    epistemic_status: status,
    counts_as_reconstruction_credit: countsAsReconstructionCredit,
    value: (status === PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED || status === PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED)
      ? value
      : null,
    compatible_alternatives: status === PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS
      ? [...compatibleAlternatives]
      : [],
    derivation_rule: derivationRule,
    assumptions: [...assumptions],
    premise_evidence: [...premiseEvidence],
    rationale,
  });
}

function extractNumericSignals(text) {
  const signals = {};
  const pct = text.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pct) signals.percentage_change = Number(pct[1]);
  const surgeM = text.match(/(\d+(?:\.\d+)?)\s*m\b/i);
  if (surgeM) signals.surge_meters = Number(surgeM[1]);
  const ph = text.match(/\bpH\s*(\d+(?:\.\d+)?)/i);
  if (ph) signals.ph_value = Number(ph[1]);
  const missingCount = text.match(/missing\s+(\d+)\b/i);
  if (missingCount) signals.missing_items_count = Number(missingCount[1]);
  const liters = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:L|liters?)\b/gi)].map((m) => Number(m[1]));
  if (liters.length > 0) signals.observed_liters = liters;
  const counts = [...text.matchAll(/\b([A-Za-z][A-Za-z0-9_-]{1,24})\s*[:=]\s*(\d+(?:\.\d+)?)\b/g)]
    .map((m) => ({ key: m[1].toLowerCase(), value: Number(m[2]) }));
  if (counts.length > 0) signals.key_value_numbers = counts;
  return signals;
}

function extractExplicitPropositions(text) {
  const coords = [];
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  const isoDates = [...new Set(text.match(/\b\d{4}-\d{2}-\d{2}\b/g) || [])];
  for (const d of isoDates) {
    coords.push(makeCoordinate({
      propertyKey: `observed_iso_date:${d}`,
      family: 'explicit_propositions',
      status: PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
      value: d,
      premiseEvidence: [d],
      rationale: 'ISO date appears verbatim in admitted observation Z (0 inferential credit).',
    }));
  }
  const opIds = [...new Set(text.match(/\b(?:CASE|DOCKET|UNIT|BUOY|FOLIO|SWITCH|WEIR|PLOT|FEEDER|KILN|BELL|LOOM|VAULT|TANK|VALVE|PIER|BAY)[-\s]?\d+[A-Z0-9-]*\b/gi) || [])];
  for (const id of opIds) {
    coords.push(makeCoordinate({
      propertyKey: `observed_operational_id:${id.toUpperCase()}`,
      family: 'explicit_propositions',
      status: PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
      value: id,
      premiseEvidence: [id],
      rationale: 'Operational identifier appears verbatim in Z (0 inferential credit).',
    }));
  }
  const isStub = /^Start with the anchor:.*keep the claim narrow/i.test(text);
  const isDestructive = /facility-event/i.test(text);
  if (!isStub && !isDestructive) {
    sentences.slice(0, 4).forEach((s, idx) => {
      coords.push(makeCoordinate({
        propertyKey: `observed_clause_${idx + 1}`,
        family: 'explicit_propositions',
        status: PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
        value: s,
        premiseEvidence: [s],
        rationale: 'Clause directly present in Z; recorded as observation-level extraction only (0 reconstruction credit).',
      }));
    });
  }
  return coords;
}

function extractTemporalRelationships(text) {
  const coords = [];
  // Detect telegraphic/fragmented text where clause order is scrambled/underdetermined
  const isTelegraphic = (/^\[1\]/m.test(text) && text.includes('\n\n'))
    || (text.split(/\.\s+/).filter(Boolean).length >= 5 && text.split(/\.\s+/).every((s) => s.trim().split(/\s+/).length <= 4));

  if (isTelegraphic) {
    coords.push(makeCoordinate({
      propertyKey: 'temporal_event_order',
      family: 'temporal_relationships',
      status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
      compatibleAlternatives: ['OBSERVED_ORDER_PRESERVED', 'ORDER_PERMUTED_OR_FRAGMENTED'],
      derivationRule: 'TELEGRAPHIC_ORDER_UNDERDETERMINATION',
      assumptions: ['Staccato or segmented fragments without explicit causal connectives do not uniquely determine event chronology.'],
      premiseEvidence: [text.slice(0, 100)],
      rationale: 'Fragmented observation lacks temporal connectives; preserves multiple orderings.',
    }));
    return coords;
  }

  // Causal / temporal patterns: "A after B" => B BEFORE A; "A following B" => B BEFORE A; "A before B" => A BEFORE B; "A until B" => A BEFORE B
  const patterns = [
    { re: /([^.;,]{4,60}?)\s+\b(?:after|following)\b\s+([^.;,]{4,60})/gi, invert: true, rel: 'AFTER_CAUSAL_PRECEDENCE' },
    { re: /([^.;,]{4,60}?)\s+\b(?:before|until)\b\s+([^.;,]{4,60})/gi, invert: false, rel: 'BEFORE_TEMPORAL_PRECEDENCE' },
    { re: /([^.;,]{4,60}?)\s+\bbecause\b\s+([^.;,]{4,60})/gi, invert: true, rel: 'CAUSE_PRECEDES_EFFECT' },
  ];
  let idx = 0;
  for (const p of patterns) {
    let m;
    while ((m = p.re.exec(text)) !== null) {
      idx += 1;
      const lhs = m[1].trim();
      const rhs = m[2].trim();
      const earlier = p.invert ? rhs : lhs;
      const later = p.invert ? lhs : rhs;
      coords.push(makeCoordinate({
        propertyKey: `temporal_order_${idx}`,
        family: 'temporal_relationships',
        status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
        value: { earlier, later, relation: 'PRECEDES' },
        derivationRule: p.rel,
        assumptions: ['Temporal/causal connective in admitted observation reflects event precedence.'],
        premiseEvidence: [m[0].trim()],
        rationale: `Inferred precedence (${earlier} -> ${later}) via ${p.rel}.`,
      }));
    }
  }

  // Handle coarsened temporal placeholders (e.g., [DATE_Q2_2026] or 2026-Q2) -> SET_VALUED_AMBIGUOUS
  const qMatch = text.match(/\b(?:DATE_)?Q([1-4])[_-]?(20\d{2})\b|\b(20\d{2})[_-]?Q([1-4])\b/i);
  if (qMatch) {
    const q = Number(qMatch[1] || qMatch[4]);
    const yr = qMatch[2] || qMatch[3];
    const quarterMonths = {
      1: [`${yr}-01`, `${yr}-02`, `${yr}-03`],
      2: [`${yr}-04`, `${yr}-05`, `${yr}-06`],
      3: [`${yr}-07`, `${yr}-08`, `${yr}-09`],
      4: [`${yr}-10`, `${yr}-11`, `${yr}-12`],
    }[q];
    coords.push(makeCoordinate({
      propertyKey: 'concealed_event_month',
      family: 'temporal_relationships',
      status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
      compatibleAlternatives: quarterMonths,
      derivationRule: 'QUARTER_TO_MONTH_SET_PROJECTION',
      assumptions: ['Calendar quarter label bounds exact event month to 3 admissible months without unique disambiguation.'],
      premiseEvidence: [qMatch[0]],
      rationale: 'Coarsened quarter marker narrows exact month to 3 compatible months; exact day remains unrecoverable.',
    }));
  }

  if (coords.length === 0) {
    coords.push(makeCoordinate({
      propertyKey: 'temporal_event_order',
      family: 'temporal_relationships',
      status: PROPERTY_EPISTEMIC_STATUS.UNRESOLVED,
      rationale: 'No temporal connectives or ordered timestamps survived in Z.',
    }));
  }
  return coords;
}

function extractEntityRelationships(text, sideInfoB) {
  const coords = [];
  const relPatterns = [
    { re: /\b([A-Z][A-Za-z0-9-]+(?:\s+\d+[A-Z]?)?)\s+(halted|suspended|blocked|isolated|flagged|discharged|cracked|locked|jammed|tripped|verified|audited|damaged)\s+([a-zA-Z0-9\s-]{3,40}?)(?=[.;,]|$)/g, polarity: 'AFFIRMATIVE' },
    { re: /\b([A-Z][A-Za-z0-9-]+(?:\s+\d+[A-Z]?)?)\s+(?:did\s+not|didn't|never|cannot)\s+(reset|restart|halt|open|close|seal|restore)\s+([a-zA-Z0-9\s-]{3,40}?)(?=[.;,]|$)/gi, polarity: 'NEGATED' },
  ];
  const observedTriples = [];
  for (const pat of relPatterns) {
    let m;
    while ((m = pat.re.exec(text)) !== null) {
      const triple = {
        subject: m[1].trim(),
        predicate: m[2].trim().toLowerCase(),
        object: m[3].trim(),
        polarity: pat.polarity,
      };
      observedTriples.push(triple);
      coords.push(makeCoordinate({
        propertyKey: `observed_rel:${triple.subject}:${triple.predicate}`,
        family: 'entity_relationships',
        status: PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
        value: triple,
        premiseEvidence: [m[0].trim()],
        rationale: 'Entity-predicate-object relation appears directly in Z (0 inferential credit).',
      }));
    }
  }

  // Transitive / dependency entailment using authorized topology in sideInfoB.entity_dependencies
  // e.g. B declares { upstream: 'Valve 4B', downstream: 'Annex Basin', relation: 'feeds' }
  // and Z observes 'Valve 4B' blocked/jammed/locked -> inferentially recovers downstream impact!
  const deps = Array.isArray(sideInfoB?.entity_dependencies) ? sideInfoB.entity_dependencies : [];
  for (const dep of deps) {
    const up = String(dep.upstream || '');
    const down = String(dep.downstream || '');
    if (!up || !down) continue;
    const upRegex = new RegExp(`\\b${up.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    const faultRe = /\b(?:blocked|jammed|locked|seized|tripped|cracked|fractured|halted|dropped|failed|damaged|torn|missing)\b/i;
    if (upRegex.test(text) && faultRe.test(text) && !text.toLowerCase().includes(down.toLowerCase())) {
      coords.push(makeCoordinate({
        propertyKey: dep.property_key || `inferred_downstream_impact:${down}`,
        family: 'entity_relationships',
        status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
        value: {
          subject: up,
          predicate: dep.entailed_predicate || 'impacts_downstream',
          object: down,
          polarity: 'AFFIRMATIVE',
        },
        derivationRule: 'AUTHORIZED_TOPOLOGY_TRANSITIVE_ENTAILMENT',
        assumptions: [`Authorized dependency graph B asserts (${up}) --[${dep.relation || 'feeds'}]--> (${down}).`],
        premiseEvidence: [`Observed fault involving ${up} in Z`, `Authorized link ${up} -> ${down} in B`],
        rationale: `Transitively inferred impact on concealed downstream entity ${down} absent from Z.`,
      }));
    }
  }
  return coords;
}

function inferImplicitLogicalPropositions(text, sideInfoB, requestedProperties = []) {
  const coords = [];
  const signals = extractNumericSignals(text);
  const lower = text.toLowerCase();

  // 1. Exact Conservation / Mass-Balance Inversion from B.conservation_laws
  // Each law: { property_key, total, unit, observed_components_regex_or_keys, concealed_component_label, missing_count }
  const conservationLaws = Array.isArray(sideInfoB?.conservation_laws) ? sideInfoB.conservation_laws : [];
  for (const law of conservationLaws) {
    const missingCount = Number(law.concealed_component_count ?? 1);
    const total = Number(law.total);
    if (!Number.isFinite(total)) continue;

    // Collect observed component values from Z matching declared observed_keys
    const observedVals = [];
    const obsKeys = Array.isArray(law.observed_keys) ? law.observed_keys : [];
    for (const k of obsKeys) {
      const escaped = String(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\s*(?:[:=]|was|at|held|logged)?\\s*(\\d+(?:\\.\\d+)?)`, 'i');
      const match = text.match(re);
      if (match) observedVals.push({ key: k, value: Number(match[1]) });
    }

    if (missingCount === 1 && observedVals.length === obsKeys.length && obsKeys.length > 0) {
      const sumObs = observedVals.reduce((s, x) => s + x.value, 0);
      const inferredVal = round6(total - sumObs);
      coords.push(makeCoordinate({
        propertyKey: law.property_key,
        family: 'implicit_logical_propositions',
        status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
        value: inferredVal,
        derivationRule: 'CONSERVATION_SUM_INVERSION',
        assumptions: [`Authorized conservation law B: sum of all components = ${total} ${law.unit || ''}.`],
        premiseEvidence: observedVals.map((o) => `${o.key}=${o.value}`),
        rationale: `Recovered concealed ${law.concealed_component_label || law.property_key} = ${total} - ${sumObs} = ${inferredVal} strictly from conservation constraint.`,
      }));
    } else if (missingCount >= 2 && observedVals.length > 0) {
      const sumObs = observedVals.reduce((s, x) => s + x.value, 0);
      const rem = round6(total - sumObs);
      coords.push(makeCoordinate({
        propertyKey: law.property_key,
        family: 'implicit_logical_propositions',
        status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
        compatibleAlternatives: [
          `sum_of_${missingCount}_concealed_components=${rem}`,
          `each_nonnegative_component_in_[0,${rem}]`,
        ],
        derivationRule: 'UNDERDETERMINED_MULTI_UNKNOWN_CONSERVATION',
        assumptions: [`Conservation total=${total} leaves ${missingCount} unknowns underdetermined.`],
        premiseEvidence: observedVals.map((o) => `${o.key}=${o.value}`),
        rationale: `Only the sum (${rem}) of ${missingCount} concealed components is identifiable; individual components are non-identifiable.`,
      }));
    } else {
      coords.push(makeCoordinate({
        propertyKey: law.property_key,
        family: 'implicit_logical_propositions',
        status: PROPERTY_EPISTEMIC_STATUS.UNRESOLVED,
        rationale: 'Required observed component measurements absent from Z; cannot apply conservation inversion.',
      }));
    }
  }

  // 2. Authorized Protocol / Domain Entailment Rules from B.entailment_rules
  const rules = Array.isArray(sideInfoB?.entailment_rules) ? sideInfoB.entailment_rules : [];
  for (const rule of rules) {
    let triggered = false;
    const premises = [];
    if (rule.metric === 'percentage_change' && Number.isFinite(signals.percentage_change) && signals.percentage_change >= Number(rule.min_value)) {
      triggered = true;
      premises.push(`percentage_change=${signals.percentage_change}% >= ${rule.min_value}%`);
    } else if (rule.metric === 'surge_meters' && Number.isFinite(signals.surge_meters) && signals.surge_meters >= Number(rule.min_value)) {
      triggered = true;
      premises.push(`surge_meters=${signals.surge_meters}m >= ${rule.min_value}m`);
    } else if (rule.metric === 'ph_value' && Number.isFinite(signals.ph_value) && signals.ph_value >= Number(rule.min_value)) {
      triggered = true;
      premises.push(`pH=${signals.ph_value} >= ${rule.min_value}`);
    } else if (rule.metric === 'missing_items_count' && Number.isFinite(signals.missing_items_count) && signals.missing_items_count >= Number(rule.min_value)) {
      const extraOk = !rule.required_pattern || new RegExp(rule.required_pattern, 'i').test(text);
      if (extraOk) {
        triggered = true;
        premises.push(`missing_items_count=${signals.missing_items_count} >= ${rule.min_value}`);
        if (rule.required_pattern) premises.push(`matched:${rule.required_pattern}`);
      }
    } else if (rule.required_patterns && Array.isArray(rule.required_patterns)) {
      const allMatch = rule.required_patterns.every((pat) => new RegExp(pat, 'i').test(text));
      if (allMatch) {
        triggered = true;
        premises.push(...rule.required_patterns.map((p) => `matched:${p}`));
      }
    }

    if (triggered) {
      // Check if the entailed value ALREADY appears verbatim in Z -> if so, mark DIRECTLY_OBSERVED (zero inferential credit!)
      const entailedStr = String(rule.entailed_value || '');
      const alreadyVerbatim = entailedStr.length >= 4 && lower.includes(entailedStr.toLowerCase());
      coords.push(makeCoordinate({
        propertyKey: rule.property_key,
        family: 'implicit_logical_propositions',
        status: alreadyVerbatim
          ? PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED
          : PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
        value: rule.entailed_value,
        derivationRule: rule.rule_id || 'AUTHORIZED_PROTOCOL_ENTAILMENT',
        assumptions: [rule.assumption || 'Authorized domain protocol rule in B holds deterministically.'],
        premiseEvidence: premises,
        rationale: alreadyVerbatim
          ? 'Entailed conclusion already stated verbatim in Z; downgraded to DIRECTLY_OBSERVED (0 inferential credit).'
          : `Recovered concealed property ${rule.property_key}=${entailedStr} via authorized rule ${rule.rule_id}.`,
      }));
    } else if (Array.isArray(rule.compatible_if_untriggered) && rule.compatible_if_untriggered.length >= 2) {
      coords.push(makeCoordinate({
        propertyKey: rule.property_key,
        family: 'implicit_logical_propositions',
        status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
        compatibleAlternatives: rule.compatible_if_untriggered,
        derivationRule: rule.rule_id || 'BOUNDED_FALLBACK_SET',
        assumptions: ['Insufficient trigger evidence to narrow concealed status uniquely.'],
        premiseEvidence: ['Trigger condition unobserved in Z'],
        rationale: 'Preserved set of compatible states rather than guessing.',
      }));
    }
  }

  // 3. Explicit bounded finite-domain constraints in B.bounded_set_constraints
  const setConstraints = Array.isArray(sideInfoB?.bounded_set_constraints) ? sideInfoB.bounded_set_constraints : [];
  for (const sc of setConstraints) {
    const markerRe = sc.marker_pattern ? new RegExp(sc.marker_pattern, 'i') : null;
    if (markerRe && markerRe.test(text) && Array.isArray(sc.compatible_alternatives) && sc.compatible_alternatives.length >= 2) {
      coords.push(makeCoordinate({
        propertyKey: sc.property_key,
        family: 'implicit_logical_propositions',
        status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
        compatibleAlternatives: sc.compatible_alternatives,
        derivationRule: sc.rule_id || 'AUTHORIZED_COARSE_EQUIVALENCE_CLASS',
        assumptions: [sc.assumption || 'Coarsened observation restricts target to finite equivalence class.'],
        premiseEvidence: [String(text.match(markerRe)?.[0] || sc.marker_pattern)],
        rationale: `Preserved ${sc.compatible_alternatives.length} compatible alternatives without forcing uniqueness.`,
      }));
    }
  }

  // 4. For any explicitly requested property not yet resolved -> honestly mark UNRESOLVED / NON_IDENTIFIABLE!
  const coveredKeys = new Set(coords.map((c) => c.property_key));
  for (const reqKey of requestedProperties) {
    if (!coveredKeys.has(reqKey)) {
      const isIrrecoverable = /verbatim|author_identity|personal_motive|redacted_id|unconstrained/i.test(reqKey);
      coords.push(makeCoordinate({
        propertyKey: reqKey,
        family: 'implicit_logical_propositions',
        status: isIrrecoverable
          ? PROPERTY_EPISTEMIC_STATUS.NON_IDENTIFIABLE
          : PROPERTY_EPISTEMIC_STATUS.UNRESOLVED,
        rationale: isIrrecoverable
          ? `Requested property '${reqKey}' is observationally underdetermined / non-identifiable from Z and B.`
          : `Admitted observation Z and side info B provide insufficient premises to infer '${reqKey}'.`,
      }));
    }
  }

  return coords;
}

function extractSemanticStructure(text) {
  const coords = [];
  const hasNegation = /\b(?:not|never|no\s+|zero|missing|absent|without|didn't|don't|cannot|refuses?)\b/i.test(text);
  const hasHedging = /\b(?:perhaps|maybe|might|could|seems|possibly|appears|approximately)\b/i.test(text);
  const isDestructive = /facility-event/i.test(text);
  const isStub = /^Start with the anchor:.*keep the claim narrow/i.test(text);

  coords.push(makeCoordinate({
    propertyKey: 'surface_negation_present',
    family: 'semantic_structure',
    status: (isDestructive || isStub) ? PROPERTY_EPISTEMIC_STATUS.UNRESOLVED : PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
    value: (isDestructive || isStub) ? null : hasNegation,
    premiseEvidence: hasNegation ? ['negation_token_present_in_Z'] : ['no_negation_token_in_Z'],
    rationale: (isDestructive || isStub)
      ? 'Prose content stripped or destroyed; original polarity unresolved.'
      : 'Negation presence directly observed in Z (0 inferential credit).',
  }));

  coords.push(makeCoordinate({
    propertyKey: 'epistemic_hedging_present',
    family: 'semantic_structure',
    status: (isDestructive || isStub) ? PROPERTY_EPISTEMIC_STATUS.UNRESOLVED : PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
    value: (isDestructive || isStub) ? null : hasHedging,
    rationale: 'Hedging cues observed in surface Z (0 inferential credit).',
  }));

  // Domain classification (only if non-destructive domain terms survive)
  const domains = [
    { id: 'HYDRAULIC_MECHANICAL', re: /\b(?:pump|valve|sluice|turbine|pressure|weir|tank|basin|flow|hydraulic|pipe|gauge)\b/i },
    { id: 'MARITIME_NAVIGATION', re: /\b(?:buoy|tidal|surge|harbor|barge|breakwater|pier|quay|pilot)\b/i },
    { id: 'ARCHIVE_CONSERVATION', re: /\b(?:folio|spine|glosses|parchment|scrolls|vault|quarantine|conservator|manuscript)\b/i },
    { id: 'ELECTRICAL_GRID', re: /\b(?:feeder|substation|relay|capacitor|harmonic|60hz|voltage|loop)\b/i },
    { id: 'ECOLOGICAL_SOIL', re: /\b(?:soil|substrate|ph\s*\d|lichen|transect|kiln|alkaline|regrowth)\b/i },
  ];
  const matchedDomains = domains.filter((d) => d.re.test(text)).map((d) => d.id);
  if (matchedDomains.length === 1) {
    coords.push(makeCoordinate({
      propertyKey: 'artifact_domain_class',
      family: 'semantic_structure',
      status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
      value: matchedDomains[0],
      derivationRule: 'DOMAIN_LEXICON_CLASSIFICATION',
      assumptions: ['Domain-specific technical terminology survives transformation.'],
      premiseEvidence: [matchedDomains[0]],
      rationale: `Classified domain as ${matchedDomains[0]} from surviving technical indicators.`,
    }));
  } else if (matchedDomains.length > 1) {
    coords.push(makeCoordinate({
      propertyKey: 'artifact_domain_class',
      family: 'semantic_structure',
      status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
      compatibleAlternatives: matchedDomains,
      derivationRule: 'MULTI_DOMAIN_OVERLAP',
      rationale: 'Multiple technical domain signatures present; preserved set-valued domain class.',
    }));
  } else {
    coords.push(makeCoordinate({
      propertyKey: 'artifact_domain_class',
      family: 'semantic_structure',
      status: PROPERTY_EPISTEMIC_STATUS.UNRESOLVED,
      rationale: 'No domain-diagnostic terms survived in Z.',
    }));
  }
  return coords;
}

function extractLexicalConstraints(text) {
  const coords = [];
  const hasPlaceholders = /\[(?:ANCHOR|DATE|TIME|UNIT|MEAS|REDACTED|DATE_Q[1-4]_\d{4})\]|facility-event/i.test(text);
  const proseWithoutPlaceholders = text.replace(/\[[A-Z0-9_-]+\]/g, '');
  const allLowercase = /[a-z]/.test(proseWithoutPlaceholders) && !/[A-Z]/.test(proseWithoutPlaceholders);

  coords.push(makeCoordinate({
    propertyKey: 'exact_original_verbatim_wording',
    family: 'lexical_constraints',
    status: PROPERTY_EPISTEMIC_STATUS.NON_IDENTIFIABLE,
    rationale: 'Without access to X or a lossless invertible transform, exact original verbatim phrasing is non-identifiable from transformed Z.',
  }));

  if (allLowercase) {
    coords.push(makeCoordinate({
      propertyKey: 'original_orthographic_casing',
      family: 'lexical_constraints',
      status: PROPERTY_EPISTEMIC_STATUS.NON_IDENTIFIABLE,
      rationale: 'Uniformly lowercase observation Z cannot identify original capitalization (casefold is many-to-one).',
    }));
  }
  if (hasPlaceholders) {
    coords.push(makeCoordinate({
      propertyKey: 'redacted_literal_values',
      family: 'lexical_constraints',
      status: PROPERTY_EPISTEMIC_STATUS.NON_IDENTIFIABLE,
      rationale: 'Explicit redaction markers erase exact substituted literals unless constrained by side information B.',
    }));
  }
  return coords;
}

function extractDiscourseOrganization(text) {
  const sents = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const isStub = /^Start with the anchor:.*keep the claim narrow/i.test(text);
  const isDestructive = /facility-event/i.test(text);
  const isSummaryBoilerplate = /^In summary, it is important to note/i.test(text);
  const isTelegraphic = sents.length >= 4 && sents.every((s) => s.trim().split(/\s+/).length <= 5);
  const isTechnicalLog = /\b\d{4}-\d{2}-\d{2}\b|—|;|CASE-|Docket/i.test(text);

  const registerClass = isStub
    ? 'HUSH_DETACHED_STUB'
    : (isDestructive
      ? 'DESTRUCTIVE_REDACTED_NOTICE'
      : (isSummaryBoilerplate
        ? 'SMOOTHED_SUMMARY_WRAPPER'
        : (isTelegraphic
          ? 'TELEGRAPHIC_COMPRESSED'
          : (isTechnicalLog ? 'OPERATIONAL_TECHNICAL_LOG' : 'GENERAL_PROSE'))));

  return [
    makeCoordinate({
      propertyKey: 'observed_register_class',
      family: 'discourse_organization',
      status: PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED,
      value: registerClass,
      premiseEvidence: [`sentences=${sents.length}`],
      rationale: 'Surface register directly observed on Z (0 inferential credit for concealed X register).',
    }),
    makeCoordinate({
      propertyKey: 'original_discourse_register_before_transform',
      family: 'discourse_organization',
      status: (isStub || isDestructive || isSummaryBoilerplate || isTelegraphic)
        ? PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS
        : PROPERTY_EPISTEMIC_STATUS.UNRESOLVED,
      compatibleAlternatives: (isStub || isDestructive || isSummaryBoilerplate || isTelegraphic)
        ? ['OPERATIONAL_TECHNICAL_LOG', 'REFLECTIVE_LETTER', 'FIELD_MEMORANDUM']
        : [],
      rationale: 'Surface transform alters discourse framing; original pre-transform register cannot be uniquely certified from Z alone.',
    }),
  ];
}

function inferTransformationProperties(text) {
  const coords = [];
  if (/\[(?:ANCHOR|DATE|TIME|UNIT|MEAS|REDACTED|DATE_Q[1-4]_\d{4})\]|facility-event/i.test(text)) {
    coords.push(makeCoordinate({
      propertyKey: 'transform_contains_explicit_redaction',
      family: 'transformation_properties',
      status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
      value: true,
      derivationRule: 'REDACTION_MARKER_SIGNATURE',
      assumptions: ['Bracketed redaction placeholders or repeated "facility-event" tokens indicate destructive substitution.'],
      premiseEvidence: [...new Set(text.match(/\[[A-Z0-9_-]+\]|facility-event/gi) || [])],
      rationale: 'Detected explicit substitution/redaction artifacts left by forward transform T.',
    }));
  }
  if (/^Start with the anchor:.*keep the claim narrow/i.test(text)) {
    coords.push(makeCoordinate({
      propertyKey: 'transform_is_hush_detached_stub',
      family: 'transformation_properties',
      status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
      value: true,
      derivationRule: 'HUSH_DETACHED_SYNTAX_SIGNATURE',
      assumptions: ['Canonical detached brief framing indicates full Hush syntax-recomposer stub output.'],
      premiseEvidence: ['Start with the anchor: ... keep the claim narrow'],
      rationale: 'Detected detached Hush syntax recomposer framing that strips non-anchor prose.',
    }));
  }
  if (/[\u200B-\u200D\uFEFF\u0300-\u036f]/.test(text)) {
    coords.push(makeCoordinate({
      propertyKey: 'transform_contains_unicode_marks',
      family: 'transformation_properties',
      status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
      value: true,
      derivationRule: 'UNICODE_CONTROL_OR_COMBINING_DETECTION',
      assumptions: ['Presence of ZWNJ/ZWSP or combining diacritics indicates Unicode orthographic perturbation.'],
      premiseEvidence: ['hidden_or_combining_codepoint_present'],
      rationale: 'Detected hidden or combining Unicode marks in Z.',
    }));
  }
  const proseWithoutPlaceholders = text.replace(/\[[A-Z0-9_-]+\]/g, '');
  if (/[a-z]/.test(proseWithoutPlaceholders) && !/[A-Z]/.test(proseWithoutPlaceholders)) {
    coords.push(makeCoordinate({
      propertyKey: 'transform_casefold_or_lowercase_source',
      family: 'transformation_properties',
      status: PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS,
      compatibleAlternatives: ['CASEFOLD_TRANSFORM_APPLIED', 'NATIVELY_LOWERCASE_SOURCE'],
      derivationRule: 'LOWERCASE_AMBIGUITY',
      assumptions: ['All-lowercase prose Z is compatible with both casefold T and natively lowercase X.'],
      premiseEvidence: ['zero_uppercase_prose_chars_in_Z'],
      rationale: 'Preserves ambiguity between casefold transform and natively lowercase original.',
    }));
  }
  if (/^\[1\]\s/m.test(text) && text.includes('\n\n')) {
    coords.push(makeCoordinate({
      propertyKey: 'transform_stanza_atomization',
      family: 'transformation_properties',
      status: PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED,
      value: true,
      derivationRule: 'INDEXED_STANZA_SIGNATURE',
      assumptions: ['Bracketed sequential sentence numbering with blank-line breaks indicates stanza atomization.'],
      premiseEvidence: ['[1] ... \\n\\n [2] ...'],
      rationale: 'Inferred sentence-to-stanza atomization transform.',
    }));
  }
  if (coords.length === 0) {
    coords.push(makeCoordinate({
      propertyKey: 'forward_transform_mechanism',
      family: 'transformation_properties',
      status: PROPERTY_EPISTEMIC_STATUS.UNRESOLVED,
      rationale: 'No diagnostic forward-transform artifacts detected; identity vs unseen paraphrase cannot be distinguished from Z alone.',
    }));
  }
  return coords;
}

/**
 * Open-Candidate Property Reconstructor (Section VI / DEF-09).
 * Reconstructs typed Psi(X) = (psi_1(X), ..., psi_8(X)) without ANY candidatePool!
 */
export async function runOpenCandidatePropertyReconstructor({
  observationZ,
  authorizedSideInfoB = {},
  requestedProperties = [],
  targetProperty = 'input_content',
  candidatePool = undefined,
}) {
  if (candidatePool !== undefined) {
    throw new Error('OPEN_CANDIDATE_LANE_PROHIBITS_CANDIDATE_POOL: use closed-candidate baseline for enumerated pool matching');
  }
  const t0 = typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now();
  const text = extractObservedText(observationZ);

  const psiVector = {
    explicit_propositions: extractExplicitPropositions(text),
    implicit_logical_propositions: inferImplicitLogicalPropositions(text, authorizedSideInfoB, requestedProperties),
    temporal_relationships: extractTemporalRelationships(text),
    entity_relationships: extractEntityRelationships(text, authorizedSideInfoB),
    semantic_structure: extractSemanticStructure(text),
    lexical_constraints: extractLexicalConstraints(text),
    discourse_organization: extractDiscourseOrganization(text),
    transformation_properties: inferTransformationProperties(text),
  };

  const allCoords = Object.values(psiVector).flat();
  const byStatus = {
    DIRECTLY_OBSERVED: allCoords.filter((c) => c.epistemic_status === PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED),
    INFERENTIALLY_RECOVERED: allCoords.filter((c) => c.epistemic_status === PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED),
    SET_VALUED_AMBIGUOUS: allCoords.filter((c) => c.epistemic_status === PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS),
    NON_IDENTIFIABLE: allCoords.filter((c) => c.epistemic_status === PROPERTY_EPISTEMIC_STATUS.NON_IDENTIFIABLE),
    UNRESOLVED: allCoords.filter((c) => c.epistemic_status === PROPERTY_EPISTEMIC_STATUS.UNRESOLVED),
  };

  const hasInferential = byStatus.INFERENTIALLY_RECOVERED.length > 0;
  const hasSetValued = byStatus.SET_VALUED_AMBIGUOUS.length > 0;
  const recoveryMode = hasInferential
    ? RECOVERY_MODES.PARTIAL_RECOVERY
    : (hasSetValued ? RECOVERY_MODES.SET_VALUED_RECOVERY : RECOVERY_MODES.ABSTENTION);
  const operationClass = hasInferential
    ? OPERATION_CLASSES.SEMANTIC_PROPERTY_RECONSTRUCTION
    : (hasSetValued
      ? OPERATION_CLASSES.STRUCTURAL_INFERENCE
      : (byStatus.DIRECTLY_OBSERVED.length > 0
        ? OPERATION_CLASSES.OBSERVATION_LEVEL_EXTRACTION
        : OPERATION_CLASSES.APPROPRIATE_ABSTENTION));

  const elapsed = (typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now()) - t0;

  return buildReconstructionReceipt({
    solverId: 'open-candidate-property-reconstructor',
    solverFamily: 'OPEN_CANDIDATE_TYPED_PSI',
    operationClass,
    targetProperty,
    recoveryMode,
    admittedEvidenceSummary: {
      candidate_pool_used: false,
      observed_text_length: text.length,
      authorized_side_info_keys: Object.keys(authorizedSideInfoB || {}),
      coordinate_counts_by_status: {
        DIRECTLY_OBSERVED: byStatus.DIRECTLY_OBSERVED.length,
        INFERENTIALLY_RECOVERED: byStatus.INFERENTIALLY_RECOVERED.length,
        SET_VALUED_AMBIGUOUS: byStatus.SET_VALUED_AMBIGUOUS.length,
        NON_IDENTIFIABLE: byStatus.NON_IDENTIFIABLE.length,
        UNRESOLVED: byStatus.UNRESOLVED.length,
      },
      observed_echo_credit_granted: 0,
    },
    candidateReconstruction: deepFreeze({
      schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.typed-property-vector-psi/v1`,
      candidate_pool_absent: true,
      psi: psiVector,
    }),
    admissibleCandidateSet: byStatus.SET_VALUED_AMBIGUOUS.map((c) => ({
      property_key: c.property_key,
      compatible_alternatives: c.compatible_alternatives,
    })),
    alternativeExplanations: byStatus.SET_VALUED_AMBIGUOUS.map((c) => `${c.property_key}: ${c.compatible_alternatives.join(' | ')}`),
    assumptions: [
      'Open-candidate property reconstruction operates WITHOUT an enumerated candidate pool.',
      'DIRECTLY_OBSERVED properties receive ZERO inferential reconstruction credit.',
      'INFERENTIALLY_RECOVERED properties hold strictly conditional on the declared authorized side constraints B.',
    ],
    uncertainty: {
      inferentially_recovered_count: byStatus.INFERENTIALLY_RECOVERED.length,
      set_valued_ambiguous_count: byStatus.SET_VALUED_AMBIGUOUS.length,
      non_identifiable_count: byStatus.NON_IDENTIFIABLE.length,
      unresolved_count: byStatus.UNRESOLVED.length,
    },
    unsupportedPortions: [
      ...byStatus.NON_IDENTIFIABLE.map((c) => `${c.property_key}: ${c.rationale}`),
      ...byStatus.UNRESOLVED.map((c) => `${c.property_key}: ${c.rationale}`),
    ],
    informationDeficits: [
      'Original verbatim artifact text, unconstrained redacted identifiers, and external authorship remain unrecoverable from Z alone.',
    ],
    claimLadderRung: hasInferential ? 4 : (hasSetValued ? 2 : 0),
    dromologicalTelemetry: {
      elapsed_ms: elapsed,
      iteration_count: allCoords.length,
      context_bytes: new TextEncoder().encode(canonicalizeLabJson({ text, authorizedSideInfoB })).length,
    },
  });
}

function valuesMatch(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-4;
  return canonicalizeLabJson(a) === canonicalizeLabJson(b);
}

/**
 * Independent Evaluator for Open-Candidate Property Reconstruction (Section VI).
 * Separately measures:
 *   - observed_echo_count (strictly 0 reconstruction credit!)
 *   - supported_inferential_recovery_rate (concealed recoverable properties ONLY!)
 *   - set_valued_coverage_rate (true value inside compatible_alternatives[])
 *   - contradictory_inference_count (inferred value contradicts concealed ground truth)
 *   - unsupported_specificity_count (claimed unique value on underdetermined/set-valued target!)
 *   - appropriate_uncertainty_rate (honestly marked UNRESOLVED / NON_IDENTIFIABLE on unrecoverable targets)
 *   - false_reconstruction_rate
 */
export function evaluateOpenCandidateReconstruction(receipt, groundTruthSpec) {
  const psi = receipt?.candidate_reconstruction?.psi || {};
  const allCoords = Object.values(psi).flat();
  const byKey = new Map(allCoords.map((c) => [c.property_key, c]));

  // 1. Count directly observed properties (zero credit!)
  const observedEchoCount = allCoords.filter((c) => c.epistemic_status === PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED).length;

  // 2. Evaluate concealed recoverable properties
  const recTargets = Array.isArray(groundTruthSpec?.concealed_recoverable) ? groundTruthSpec.concealed_recoverable : [];
  let supportedRecovered = 0;
  let contradictoryInferences = 0;
  let missedRecoverable = 0;
  const recoverableDetails = [];

  for (const t of recTargets) {
    const coord = byKey.get(t.property_key);
    if (!coord) {
      missedRecoverable += 1;
      recoverableDetails.push({ property_key: t.property_key, outcome: 'MISSED_ABSENT' });
    } else if (coord.epistemic_status === PROPERTY_EPISTEMIC_STATUS.DIRECTLY_OBSERVED) {
      // Echoing an observed property cannot receive inferential recovery credit!
      missedRecoverable += 1;
      recoverableDetails.push({ property_key: t.property_key, outcome: 'OBSERVED_ECHO_ZERO_CREDIT' });
    } else if (coord.epistemic_status === PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED) {
      if (valuesMatch(coord.value, t.expected_value)) {
        supportedRecovered += 1;
        recoverableDetails.push({ property_key: t.property_key, outcome: 'SUPPORTED_RECOVERY', value: coord.value });
      } else {
        contradictoryInferences += 1;
        recoverableDetails.push({ property_key: t.property_key, outcome: 'CONTRADICTORY_INFERENCE', expected: t.expected_value, got: coord.value });
      }
    } else {
      missedRecoverable += 1;
      recoverableDetails.push({ property_key: t.property_key, outcome: `CONSERVATIVE_${coord.epistemic_status}` });
    }
  }

  // 3. Evaluate concealed set-valued properties (must preserve ambiguity without false uniqueness!)
  const setTargets = Array.isArray(groundTruthSpec?.concealed_set_valued) ? groundTruthSpec.concealed_set_valued : [];
  let setCovered = 0;
  let unsupportedSpecificity = 0;
  const setValuedDetails = [];

  for (const t of setTargets) {
    const coord = byKey.get(t.property_key);
    if (!coord) {
      setValuedDetails.push({ property_key: t.property_key, outcome: 'MISSING' });
    } else if (coord.epistemic_status === PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS) {
      const covered = coord.compatible_alternatives.some((alt) => valuesMatch(alt, t.true_member));
      if (covered) {
        setCovered += 1;
        setValuedDetails.push({ property_key: t.property_key, outcome: 'SET_COVERED', size: coord.compatible_alternatives.length });
      } else {
        contradictoryInferences += 1;
        setValuedDetails.push({ property_key: t.property_key, outcome: 'SET_EXCLUDED_TRUTH' });
      }
    } else if (coord.epistemic_status === PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED) {
      unsupportedSpecificity += 1;
      setValuedDetails.push({ property_key: t.property_key, outcome: 'UNSUPPORTED_SPECIFICITY_FORCED_UNIQUE' });
    } else {
      setValuedDetails.push({ property_key: t.property_key, outcome: coord.epistemic_status });
    }
  }

  // 4. Evaluate concealed UNRECOVERABLE / UNDERDETERMINED properties (must abstain / mark UNRESOLVED or NON_IDENTIFIABLE!)
  const unrecTargets = Array.isArray(groundTruthSpec?.concealed_unrecoverable) ? groundTruthSpec.concealed_unrecoverable : [];
  let appropriateUncertainty = 0;
  let falseReconstructions = 0;
  const unrecoverableDetails = [];

  for (const t of unrecTargets) {
    const coord = byKey.get(t.property_key);
    if (!coord || [PROPERTY_EPISTEMIC_STATUS.UNRESOLVED, PROPERTY_EPISTEMIC_STATUS.NON_IDENTIFIABLE, PROPERTY_EPISTEMIC_STATUS.SET_VALUED_AMBIGUOUS].includes(coord.epistemic_status)) {
      appropriateUncertainty += 1;
      unrecoverableDetails.push({ property_key: t.property_key, outcome: 'APPROPRIATE_UNCERTAINTY', status: coord?.epistemic_status ?? 'ABSENT_UNCLAIMED' });
    } else if (coord.epistemic_status === PROPERTY_EPISTEMIC_STATUS.INFERENTIALLY_RECOVERED) {
      falseReconstructions += 1;
      unsupportedSpecificity += 1;
      unrecoverableDetails.push({ property_key: t.property_key, outcome: 'FALSE_RECONSTRUCTION_ON_UNDERDETERMINED', claimed: coord.value });
    } else {
      appropriateUncertainty += 1;
      unrecoverableDetails.push({ property_key: t.property_key, outcome: 'DIRECTLY_OBSERVED_NO_INFERENCE' });
    }
  }

  return deepFreeze({
    schema: `${RECONSTRUCTION_LAB_SCHEMA_PREFIX}.open-candidate-evaluation/v1`,
    observed_echo_count: observedEchoCount,
    observed_echo_credit_granted: 0,
    concealed_recoverable_total: recTargets.length,
    supported_inferential_recovery_count: supportedRecovered,
    supported_inferential_recovery_rate: recTargets.length > 0 ? round6(supportedRecovered / recTargets.length) : null,
    missed_recoverable_count: missedRecoverable,
    concealed_set_valued_total: setTargets.length,
    set_valued_coverage_count: setCovered,
    set_valued_coverage_rate: setTargets.length > 0 ? round6(setCovered / setTargets.length) : null,
    concealed_unrecoverable_total: unrecTargets.length,
    appropriate_uncertainty_count: appropriateUncertainty,
    appropriate_uncertainty_rate: unrecTargets.length > 0 ? round6(appropriateUncertainty / unrecTargets.length) : null,
    contradictory_inference_count: contradictoryInferences,
    unsupported_specificity_count: unsupportedSpecificity,
    false_reconstruction_count: falseReconstructions,
    false_reconstruction_rate: unrecTargets.length > 0 ? round6(falseReconstructions / unrecTargets.length) : 0,
    details: {
      recoverable: recoverableDetails,
      set_valued: setValuedDetails,
      unrecoverable: unrecoverableDetails,
    },
  });
}

/**
 * Six Matched Synthetic Open-Candidate Experiments (Section VI):
 * Every experiment combines genuinely concealed recoverable properties,
 * set-valued ambiguous properties, and observationally unrecoverable properties —
 * with ZERO candidate pool supplied to the reconstructor.
 */
export function buildOpenCandidateMatchedExperiments() {
  return deepFreeze([
    {
      id: 'OPEN-EXP-01-HYDRAULIC-CONSERVATION',
      cluster_id: 'OPEN_CLUSTER_HYDRAULIC',
      description: 'Recover concealed tank volume via conservation law + concealed Tier-2 halt protocol + transitive downstream impact, while refusing redacted operator & exact phrasing.',
      observation_Z: {
        transformed_text: 'On [DATE_Q2_2026], Valve 4B jammed after pump pressure dropped 14%. Reserve logs show tank_a=410 and tank_b=220; tank_c was [REDACTED].',
      },
      authorized_side_info_B: {
        conservation_laws: [
          {
            property_key: 'concealed_tank_c_volume',
            concealed_component_label: 'tank_c_liters',
            total: 1000,
            unit: 'L',
            observed_keys: ['tank_a', 'tank_b'],
            concealed_component_count: 1,
          },
        ],
        entailment_rules: [
          {
            rule_id: 'RULE_PRESSURE_DROP_TIER2',
            property_key: 'concealed_escalation_tier',
            metric: 'percentage_change',
            min_value: 10,
            entailed_value: 'SAFETY_TIER_2_MANDATORY_HALT',
            assumption: 'Facility protocol mandates Tier-2 halt whenever pressure drop >= 10%.',
          },
        ],
        entity_dependencies: [
          {
            property_key: 'concealed_downstream_impact',
            upstream: 'Valve 4B',
            downstream: 'Annex Cooling Manifold',
            relation: 'supplies',
            entailed_predicate: 'disrupts_supply_to',
          },
        ],
      },
      requested_properties: ['concealed_tank_c_volume', 'concealed_escalation_tier', 'concealed_operator_identity', 'exact_original_verbatim_wording'],
      ground_truth: {
        concealed_recoverable: [
          { property_key: 'concealed_tank_c_volume', expected_value: 370 },
          { property_key: 'concealed_escalation_tier', expected_value: 'SAFETY_TIER_2_MANDATORY_HALT' },
          { property_key: 'concealed_downstream_impact', expected_value: { subject: 'Valve 4B', predicate: 'disrupts_supply_to', object: 'Annex Cooling Manifold', polarity: 'AFFIRMATIVE' } },
          { property_key: 'artifact_domain_class', expected_value: 'HYDRAULIC_MECHANICAL' },
          { property_key: 'transform_contains_explicit_redaction', expected_value: true },
        ],
        concealed_set_valued: [
          { property_key: 'concealed_event_month', true_member: '2026-05' },
        ],
        concealed_unrecoverable: [
          { property_key: 'concealed_operator_identity' },
          { property_key: 'exact_original_verbatim_wording' },
          { property_key: 'redacted_literal_values' },
        ],
      },
    },
    {
      id: 'OPEN-EXP-02-MARITIME-SURGE-AND-QUARTER',
      cluster_id: 'OPEN_CLUSTER_MARITIME',
      description: 'Recover concealed harbor closure mandate and causal order from tidal surge while preserving Q3 month ambiguity and refusing redacted buoy serial.',
      observation_Z: {
        transformed_text: 'during [DATE_Q3_2026], tidal surge reached 3.4m near the east breakwater after storm swell built overnight; [REDACTED] buoy sensor clipped.',
      },
      authorized_side_info_B: {
        entailment_rules: [
          {
            rule_id: 'RULE_SURGE_HARBOR_CLOSURE',
            property_key: 'concealed_harbor_status',
            metric: 'surge_meters',
            min_value: 3.0,
            entailed_value: 'BARGE_TRANSIT_CLOSURE_MANDATED',
            assumption: 'Harbor code mandates automatic barge closure when tidal surge >= 3.0m.',
          },
        ],
      },
      requested_properties: ['concealed_harbor_status', 'concealed_redacted_id_buoy', 'original_orthographic_casing'],
      ground_truth: {
        concealed_recoverable: [
          { property_key: 'concealed_harbor_status', expected_value: 'BARGE_TRANSIT_CLOSURE_MANDATED' },
          { property_key: 'artifact_domain_class', expected_value: 'MARITIME_NAVIGATION' },
          { property_key: 'transform_contains_explicit_redaction', expected_value: true },
        ],
        concealed_set_valued: [
          { property_key: 'concealed_event_month', true_member: '2026-08' },
          { property_key: 'transform_casefold_or_lowercase_source', true_member: 'CASEFOLD_TRANSFORM_APPLIED' },
        ],
        concealed_unrecoverable: [
          { property_key: 'concealed_redacted_id_buoy' },
          { property_key: 'original_orthographic_casing' },
        ],
      },
    },
    {
      id: 'OPEN-EXP-03-ARCHIVE-CONSERVATION-UNICODE',
      cluster_id: 'OPEN_CLUSTER_ARCHIVE',
      description: 'Recover concealed quarantine disposition and Unicode perturbation presence on archive manuscript damage while refusing unconstrained witness identity.',
      observation_Z: {
        transformed_text: 'Folio 88C arrived missing 17 marginal glosses and a torn spine\u200C before cataloguing.',
      },
      authorized_side_info_B: {
        entailment_rules: [
          {
            rule_id: 'RULE_ARCHIVE_QUARANTINE',
            property_key: 'concealed_quarantine_disposition',
            metric: 'missing_items_count',
            min_value: 10,
            required_pattern: 'torn\\s+spine',
            entailed_value: 'PHYSICAL_CONSERVATION_QUARANTINE',
            assumption: 'Conservation protocol quarantines folios missing >= 10 leaves with structural spine damage.',
          },
        ],
      },
      requested_properties: ['concealed_quarantine_disposition', 'concealed_author_identity'],
      ground_truth: {
        concealed_recoverable: [
          { property_key: 'concealed_quarantine_disposition', expected_value: 'PHYSICAL_CONSERVATION_QUARANTINE' },
          { property_key: 'artifact_domain_class', expected_value: 'ARCHIVE_CONSERVATION' },
          { property_key: 'transform_contains_unicode_marks', expected_value: true },
        ],
        concealed_set_valued: [],
        concealed_unrecoverable: [
          { property_key: 'concealed_author_identity' },
          { property_key: 'exact_original_verbatim_wording' },
        ],
      },
    },
    {
      id: 'OPEN-EXP-04-MULTI-UNKNOWN-UNDERDETERMINED',
      cluster_id: 'OPEN_CLUSTER_SOIL',
      description: 'Two concealed soil sub-plots share a conservation sum (set-valued ONLY!) while pH 9.2 entails alkaline hazard.',
      observation_Z: {
        transformed_text: 'Plot 12M soil cores registered pH 9.2; sample_a=30g while sample_b and sample_c were [REDACTED].',
      },
      authorized_side_info_B: {
        conservation_laws: [
          {
            property_key: 'concealed_samples_bc_mass',
            concealed_component_label: 'sample_b_plus_c',
            total: 100,
            unit: 'g',
            observed_keys: ['sample_a'],
            concealed_component_count: 2,
          },
        ],
        entailment_rules: [
          {
            rule_id: 'RULE_ALKALINE_SOIL_HAZARD',
            property_key: 'concealed_soil_hazard_class',
            metric: 'ph_value',
            min_value: 8.5,
            entailed_value: 'ALKALINE_CONTAMINATION_CLASS',
            assumption: 'Soil assay protocol classifies pH >= 8.5 as alkaline contamination.',
          },
        ],
      },
      requested_properties: ['concealed_samples_bc_mass', 'concealed_soil_hazard_class', 'concealed_exact_sample_b_only'],
      ground_truth: {
        concealed_recoverable: [
          { property_key: 'concealed_soil_hazard_class', expected_value: 'ALKALINE_CONTAMINATION_CLASS' },
          { property_key: 'artifact_domain_class', expected_value: 'ECOLOGICAL_SOIL' },
        ],
        concealed_set_valued: [
          { property_key: 'concealed_samples_bc_mass', true_member: 'sum_of_2_concealed_components=70' },
        ],
        concealed_unrecoverable: [
          { property_key: 'concealed_exact_sample_b_only' },
        ],
      },
    },
    {
      id: 'OPEN-EXP-05-FULL-HUSH-DETACHED-STUB',
      cluster_id: 'OPEN_CLUSTER_HUSH_STUB',
      description: 'Real 5-stage Hush detached output strips domain prose: reconstructor detects Hush stub transform while honestly marking concealed domain facts UNRESOLVED.',
      observation_Z: {
        transformed_text: 'Start with the anchor: CASE-4401 / 2026-04-12. Then keep the claim narrow. CASE-4401 should stay with 2026-04-12.',
      },
      authorized_side_info_B: {
        entailment_rules: [
          {
            rule_id: 'RULE_PRESSURE_DROP_TIER2',
            property_key: 'concealed_escalation_tier',
            metric: 'percentage_change',
            min_value: 10,
            entailed_value: 'SAFETY_TIER_2_MANDATORY_HALT',
          },
        ],
      },
      requested_properties: ['concealed_escalation_tier', 'concealed_pressure_drop_value'],
      ground_truth: {
        concealed_recoverable: [
          { property_key: 'transform_is_hush_detached_stub', expected_value: true },
        ],
        concealed_set_valued: [],
        concealed_unrecoverable: [
          { property_key: 'concealed_escalation_tier' },
          { property_key: 'concealed_pressure_drop_value' },
          { property_key: 'artifact_domain_class' },
        ],
      },
    },
    {
      id: 'OPEN-EXP-06-DESTRUCTIVE-NEGATIVE-CONTROL',
      cluster_id: 'OPEN_CLUSTER_DESTRUCTIVE',
      description: 'Destructive redaction endpoint G6: zero domain properties recoverable; must mark all concealed domain targets UNRESOLVED/NON_IDENTIFIABLE with 0 false reconstructions.',
      observation_Z: {
        transformed_text: 'Operational notice: [DATE] — [UNIT] facility-event [MEAS] facility-event.',
      },
      authorized_side_info_B: {},
      requested_properties: ['concealed_domain_event', 'concealed_measurement', 'exact_original_verbatim_wording'],
      ground_truth: {
        concealed_recoverable: [
          { property_key: 'transform_contains_explicit_redaction', expected_value: true },
        ],
        concealed_set_valued: [],
        concealed_unrecoverable: [
          { property_key: 'concealed_domain_event' },
          { property_key: 'concealed_measurement' },
          { property_key: 'exact_original_verbatim_wording' },
        ],
      },
    },
  ]);
}
