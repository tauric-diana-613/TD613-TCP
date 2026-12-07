/**
 * @fileoverview TD613 Dollhouse Design Conductor (DD-02) v0.2.
 *
 * Implements the native creative authoring cycle:
 *   COMMISSION -> SELECT INSTRUMENTS -> GENERATE ALTERNATIVES -> COMPOSE -> MATERIALIZE -> REFRACT -> COMPARE -> RETURN
 *
 * v0.2 Refinements (Post-Audition / Pre-M6 Qualification):
 *   1. Commission-Derived Formal Alternatives: Replaces static hardcoded candidates with dynamic,
 *      seed-conditioned structural propositions derived from semantic cluster analysis, while supporting
 *      explicit author overrides.
 *   2. Causally Consequential Instrumentation: Declares formal causal contracts for each selectable
 *      instrument, specifying target domains, parameter transfer laws, and empirical falsification probes.
 *   3. Genuine Temporal & Interaction Design: Explicitly categorizes continuous geometry vs discrete
 *      state transitions, enforces user-controlled still-state reduced-motion modes, and mandates mobile legibility.
 *   4. Theoretical Fidelity & Creative Freedom: Anchors Caro, Butler, Sedgwick, Aperture, and Dialectical traditions
 *      in verifiable structural operations rather than decorative jargon.
 *
 * Governance:
 *   - Operates under OPEN_FIELD_CREATIVE_SYNTHESIS.
 *   - Zero scientific proof, zero release authority, zero production Loom/M6 mutation.
 *   - Human closure required.
 */

import { readDollhouseSeed, matchDollhouseRelations } from './dollhouse-creative-routing.js';
import { runDollhouseSituatedStudy } from './dollhouse-situated-study.js';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { resolve, relative, isAbsolute, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { applyDollhouseCommissionCommand } from './dollhouse-commission-store.js';
import {
  projectDollhouseAuditSummary,
  runDollhouseSkillAudit,
  resolveCurrentSourceRevision
} from './dollhouse-skill-dispatcher.js';
import {
  serializeWithProfile,
  validateStructuredSnapshotDomain,
  SERIALIZATION_PROFILES
} from './dollhouse-atlas-relational-custody.js';

export const DOLLHOUSE_DESIGN_SCHEMA = 'td613.dollhouse-design.return-receipt/v0.2';
export const DOLLHOUSE_DESIGN_VERSION = 'v0.2-candidate';

export const AUTHENTICATED_IMMUTABLE_CI_WITNESS_RECORDS = Object.freeze({
  '40985470629': Object.freeze({
    workflow_run_id: '40985470629',
    workflow_job: 'contracts',
    source_revision: '12352af2b0fc0dec4554abb7aa35599ad7f897f1',
    published_artifact_name: 'dollhouse-witness-12352af2b0fc0dec4554abb7aa35599ad7f897f1',
    witness_authority: 'PHYSICAL_CDP_BROWSER_WITNESS',
    receipt_fixture_path: 'tests/fixtures/dollhouse/witness_receipt_ci_40985470629.json',
    total_assertions_checked: 32,
    disposition: 'WITNESS_VERIFIED_PASS',
    verifier_script_sha256: '9f48ec9e4d09cd522c7d1fce22c85a0a9f5f2599117abfc7b50317e66a837fd7'
  })
});

export const VALID_REFERENCE_CLASSIFICATIONS = Object.freeze([
  'BINDING_CUSTODY_LAW',
  'BINDING_CONSTRAINT',
  'NEGOTIABLE_AESTHETIC_DIRECTION',
  'CONDUCTOR_HEURISTICS',
  'AGENT_AUTHORED_DECISIONS'
]);

export const VALID_PROVENANCE_CLASSES = Object.freeze([
  'CONTEMPORANEOUS_ORIGINAL',
  'RECONSTRUCTED_RECORD',
  'ANNOTATED_RECORD',
  'WORKING_TREE_LOCAL_SUBSTITUTE'
]);

export const DESIGN_APERTURE_INHERITANCE_BOUNDARY = Object.freeze({
  historical_selectable_instrument_lineage: Object.freeze({
    PHASONIC_COUNTERPOINT: 'Aperture v3.2-alpha Triple Overlay'
  }),
  active_scientific_audit_engine: 'app/engine/aperture-v32-typed-epistemic-deficit.js',
  active_scientific_audit_capability_version: 'v3.3-alpha',
  native_design_invocation_route: 'scientific_audit_requested:true + audit_domain_inputs.APERTURE -> runDollhouseSkillAudit',
  auto_synthesizes_aperture_inputs: false,
  retroactive_instrument_reattribution: false
});

export const AVAILABLE_INSTRUMENTS = Object.freeze({
  PHASONIC_COUNTERPOINT: {
    id: 'PHASONIC_COUNTERPOINT',
    label: 'D₃/φ Phasonic Counterpoint',
    lineage: 'Aperture v3.2-alpha Triple Overlay',
    operatesOn: 'transmedia invariance, periodic recurrence, quasiperiodic detour, and temporal lag',
    suitableFor: ['VISUAL', 'MOTION', 'HYBRID', 'THEORETICAL'],
    governing_theory: 'Triple Overlay (D₃ Periodic Lattice × φ Quasiperiodic Modulation × Heterostratigraphic Interference)'
  },
  CARO_INSTITUTIONAL_RECONSTRUCTION: {
    id: 'CARO_INSTITUTIONAL_RECONSTRUCTION',
    label: 'Caro Institutional Reconstruction',
    lineage: 'Thinkers Bin (Robert Caro / Institutional Power)',
    operatesOn: 'physical corridors, procedural friction, bureaucratic accumulation, and omitted records',
    suitableFor: ['SCHOLARLY', 'VISUAL', 'PRODUCT', 'HYBRID'],
    governing_theory: 'Robert Caro Archival Reconstruction & Procedural Resistance'
  },
  BUTLER_PERFORMATIVE_ITERATION: {
    id: 'BUTLER_PERFORMATIVE_ITERATION',
    label: 'Butler Performative Iteration',
    lineage: 'Thinkers Bin (Judith Butler / Performative Subversion)',
    operatesOn: 'ritualized reiteration, normative slippage, and compulsory legibility',
    suitableFor: ['SCHOLARLY', 'THEORETICAL', 'VISUAL'],
    governing_theory: 'Judith Butler Citational Reiteration & Normative Subversion'
  },
  SEDGWICK_REPARATIVE_TEXTURE: {
    id: 'SEDGWICK_REPARATIVE_TEXTURE',
    label: 'Sedgwick Reparative Texture',
    lineage: 'Thinkers Bin (Eve Kosofsky Sedgwick / Reparative Reading)',
    operatesOn: 'textural granularity, affective survival, and resisting paranoid closure',
    suitableFor: ['SCHOLARLY', 'VISUAL', 'PRODUCT'],
    governing_theory: 'Eve Kosofsky Sedgwick Paratactic Beside-ness & Affective Survival'
  },
  DIALECTICAL_TENSION: {
    id: 'DIALECTICAL_TENSION',
    label: 'Contrapuntal Dialectic',
    lineage: 'Classical Dialectics & Polyphony',
    operatesOn: 'irreducible antithesis, competing perspectives, and non-synthesizing juxtaposition',
    suitableFor: ['SCHOLARLY', 'THEORETICAL', 'MOTION'],
    governing_theory: 'Polyphonic Contrapuntalism & Irreducible Antithesis'
  }
});

export const VALID_MEDIA = Object.freeze([
  'VISUAL',
  'MOTION',
  'SCHOLARLY',
  'THEORETICAL',
  'PRODUCT',
  'HYBRID'
]);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function sha256(data) {
  if (Buffer.isBuffer(data)) {
    return createHash('sha256').update(data).digest('hex');
  }
  return createHash('sha256').update(typeof data === 'string' ? data : JSON.stringify(data)).digest('hex');
}

/**
 * Resolves and reads a historical source reference against git or local filesystem.
 * Fails closed (throws ReferenceError) if a binding reference cannot be retrieved.
 *
 * @param {object} ref
 * @param {object} [options={}]
 * @returns {object}
 */
export function resolveHistoricalReference(ref, options = {}) {
  const repoRoot = options.repoRoot || process.cwd();
  const refId = String(ref.reference_id || 'REF-UNNAMED').trim();
  const sourcePath = String(ref.source_path || ref.path || '').trim();
  const sourceRevision = String(ref.source_revision || ref.commit || ref.revision || '').trim();

  // Root boundary enforcement (R04)
  if (sourcePath) {
    const fullPath = resolve(repoRoot, sourcePath);
    const relFromRoot = relative(repoRoot, fullPath);
    if (relFromRoot.startsWith('..') || isAbsolute(relFromRoot)) {
      if (!options.allow_external_paths) {
        throw new Error(`Historical reference "${refId}" path "${sourcePath}" escapes repository root`);
      }
    }
    // Ancestor symlink escape verification
    if (!options.allow_external_paths) {
      let curr = fullPath;
      while (curr && curr !== repoRoot && dirname(curr) !== curr) {
        if (existsSync(curr)) {
          try {
            const realCurr = realpathSync(curr);
            const realRepoRoot = realpathSync(repoRoot);
            const relReal = relative(realRepoRoot, realCurr);
            if (relReal.startsWith('..') || isAbsolute(relReal)) {
              throw new Error(`Historical reference "${refId}" path "${sourcePath}" escapes repository root via ancestor symlink`);
            }
          } catch (e) {
            if (e.message && e.message.includes('escapes repository root')) throw e;
          }
          break;
        }
        curr = dirname(curr);
      }
    }
  }

  let classification = 'NEGOTIABLE_AESTHETIC_DIRECTION';
  if (ref.classification !== undefined && ref.classification !== null) {
    const rawClass = String(ref.classification).trim().toUpperCase();
    if (!VALID_REFERENCE_CLASSIFICATIONS.includes(rawClass)) {
      throw new TypeError(`Unrecognized historical reference classification "${ref.classification}". Allowed: ${VALID_REFERENCE_CLASSIFICATIONS.join(', ')}`);
    }
    classification = rawClass;
  }

  const isHexCommit = /^[a-f0-9]{40}$/i.test(sourceRevision);
  let revisionType = 'UNSPECIFIED';
  let resolvedCommit = null;

  if (isHexCommit) {
    revisionType = 'IMMUTABLE_40HEX_COMMIT';
    resolvedCommit = sourceRevision.toLowerCase();
  } else if (sourceRevision && sourceRevision !== 'WORKING_TREE') {
    revisionType = 'MUTABLE_SYMBOLIC_REF';
    try {
      const gitRev = execFileSync('git', ['rev-parse', sourceRevision], {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
      if (/^[a-f0-9]{40}$/i.test(gitRev)) {
        resolvedCommit = gitRev.toLowerCase();
      }
    } catch {
      // symbolic ref could not be resolved in git
    }
  } else {
    revisionType = 'WORKING_TREE';
  }

  let declaredProvenanceClass = null;
  if (ref.provenance_class !== undefined && ref.provenance_class !== null) {
    const rawProv = String(ref.provenance_class).trim().toUpperCase();
    if (!VALID_PROVENANCE_CLASSES.includes(rawProv)) {
      throw new TypeError(`Unrecognized provenance class "${ref.provenance_class}". Allowed: ${VALID_PROVENANCE_CLASSES.join(', ')}`);
    }
    declaredProvenanceClass = rawProv;
  }

  const summary = String(ref.summary || ref.description || '').trim();
  const isBinding = classification === 'BINDING_CUSTODY_LAW' || classification === 'BINDING_CONSTRAINT';

  if (!sourcePath) {
    if (isBinding) {
      throw new TypeError(`Binding historical reference "${refId}" missing source_path`);
    }
  }

  let rawContent = null;
  let retrievalMethod = 'UNRESOLVED';
  let retrievalError = null;
  let effectiveProvenanceClass = null;
  let provenanceMismatch = null;

  // 1. If source_revision is specified and not working tree, attempt git show pinned to resolved commit
  if (sourceRevision && sourceRevision !== 'WORKING_TREE') {
    const gitTargetRef = resolvedCommit || sourceRevision;
    try {
      rawContent = execFileSync('git', ['show', `${gitTargetRef}:${sourcePath}`], {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe']
      });
      retrievalMethod = isHexCommit
        ? 'GIT_SHOW_IMMUTABLE_40HEX_COMMIT'
        : (resolvedCommit ? 'GIT_SHOW_PINNED_COMMIT' : 'GIT_SHOW_MUTABLE_REF');
      effectiveProvenanceClass = isHexCommit || resolvedCommit
        ? (declaredProvenanceClass || 'CONTEMPORANEOUS_ORIGINAL')
        : (declaredProvenanceClass || 'RECONSTRUCTED_RECORD');
    } catch (err) {
      retrievalError = String(err && err.message ? err.message : err).trim();
    }
  }

  // If git retrieval failed for an immutable hex commit on a binding reference,
  // record an explicit provisional hold instead of silencing creative output,
  // unless strict_binding_references is explicitly requested.
  if (rawContent === null && isHexCommit && isBinding && options.strict_binding_references === true) {
    throw new ReferenceError(
      `Binding historical reference "${refId}" could not be resolved at immutable revision ${sourceRevision}:${sourcePath}. Reason: ${retrievalError}`
    );
  }

  // 2. Fallback to local filesystem if git show wasn't applicable or if working tree was requested
  if (rawContent === null && (!sourceRevision || sourceRevision === 'WORKING_TREE' || sourceRevision === 'HEAD' || (!isBinding && !isHexCommit))) {
    const fullPath = resolve(repoRoot, sourcePath);
    if (existsSync(fullPath)) {
      try {
        rawContent = readFileSync(fullPath, 'utf8');
        retrievalMethod = 'LOCAL_FILESYSTEM_WORKING_TREE';
        effectiveProvenanceClass = 'WORKING_TREE_LOCAL_SUBSTITUTE';
        if (declaredProvenanceClass === 'CONTEMPORANEOUS_ORIGINAL') {
          provenanceMismatch = 'CALLER_DECLARED_ORIGINAL_DISALLOWED_ON_WORKING_TREE_FALLBACK';
        }
      } catch (err) {
        retrievalError = String(err && err.message ? err.message : err).trim();
      }
    } else {
      retrievalError = `File not found on filesystem: ${sourcePath}`;
    }
  }

  const finalProvenanceClass = effectiveProvenanceClass || declaredProvenanceClass || 'RECONSTRUCTED_RECORD';

  // 3. Handle retrieval failure without withholding provisional creative output
  if (rawContent === null) {
    if (isBinding && options.strict_binding_references === true) {
      throw new ReferenceError(
        `Binding historical reference "${refId}" could not be resolved at revision ${sourceRevision || 'HEAD'}:${sourcePath}. Reason: ${retrievalError}`
      );
    }
    return Object.freeze({
      reference_id: refId,
      source_path: sourcePath,
      source_revision: sourceRevision,
      resolved_commit: resolvedCommit,
      revision_type: revisionType,
      classification,
      provenance_class: finalProvenanceClass,
      effective_provenance_class: effectiveProvenanceClass || finalProvenanceClass,
      declared_provenance_class: declaredProvenanceClass,
      provenance_mismatch: provenanceMismatch,
      summary,
      ...(isBinding ? {
        provisional_binding_gap: true,
        binding_resolution_hold: 'UNRESOLVED_BINDING_HOLD'
      } : {}),
      resolution_status: 'UNRESOLVED',
      retrieval_method: 'FAILED',
      error: retrievalError,
      resolved: false
    });
  }

  // 4. Handle retrieval success
  const contentDigest = sha256(rawContent);
  const byteCount = Buffer.byteLength(rawContent, 'utf8');
  const lineCount = rawContent.split(/\r?\n/).length;
  const charCount = rawContent.length;

  // Compact excerpt for summary cards / receipts
  const contentExcerpt = rawContent.length > 1000 ? rawContent.slice(0, 1000) + '... [TRUNCATED]' : rawContent;

  // Complete source text retained so downstream creative author receives the entire document
  // without losing critical rules beyond the 1,000-character boundary
  const fullContent = rawContent;

  const contentManifest = Object.freeze({
    byte_count: byteCount,
    char_count: charCount,
    line_count: lineCount,
    sha256: contentDigest,
    is_complete: true,
    inspection_protocol: 'FULL_SOURCE_INGESTION'
  });

  return Object.freeze({
    reference_id: refId,
    source_path: sourcePath,
    source_revision: sourceRevision,
    resolved_commit: resolvedCommit,
    revision_type: revisionType,
    classification,
    provenance_class: finalProvenanceClass,
    effective_provenance_class: effectiveProvenanceClass || finalProvenanceClass,
    declared_provenance_class: declaredProvenanceClass,
    provenance_mismatch: provenanceMismatch,
    summary,
    resolution_status: 'RESOLVED',
    retrieval_method: retrievalMethod,
    sha256: contentDigest,
    byte_count: byteCount,
    line_count: lineCount,
    content_excerpt: contentExcerpt,
    full_content: fullContent,
    content_manifest: contentManifest,
    resolved: true
  });
}

/**
 * Retrieves the complete source content of a resolved reference, ensuring
 * that instructions beyond any truncated excerpt are fully accessible to the author.
 *
 * @param {object} resolvedRef
 * @returns {string}
 */
export function getReferenceFullContent(resolvedRef) {
  if (!resolvedRef || typeof resolvedRef !== 'object') {
    throw new TypeError('Reference must be an object');
  }
  if (!resolvedRef.resolved || !resolvedRef.full_content) {
    throw new ReferenceError(`Reference "${resolvedRef.reference_id || 'UNKNOWN'}" has not been resolved or has no content`);
  }
  return resolvedRef.full_content;
}

/**
 * Resolves a list of historical references against git or local filesystem.
 * @param {Array<object>} references
 * @param {object} [options={}]
 * @returns {Array<object>}
 */
export function resolveHistoricalReferences(references = [], options = {}) {
  if (!Array.isArray(references)) return Object.freeze([]);
  return Object.freeze(references.map(ref => resolveHistoricalReference(ref, options)));
}

export const THEMATIC_CLUSTERS = Object.freeze({
  // Five selectable tradition clusters for deterministic instrument scoring
  institutional: Object.freeze([
    'king', 'court', 'power', 'authority', 'sovereign', 'censor', 'bureaucracy',
    'statute', 'archive', 'allegiance', 'title', 'law', 'corridor', 'gatekeeper',
    'administrative', 'official', 'procedural', 'redact', 'redaction', 'petition',
    'waiting', 'waiting-room', 'hearing', 'permit', 'clerk', 'sanction', 'stamp'
  ]),
  performative: Object.freeze([
    'performativity', 'performative', 'ritual', 'reiteration', 'reiterate', 'norm',
    'normative', 'subversion', 'subversive', 'slippage', 'mimicry', 'convention',
    'citation', 'citational', 'legibility', 'syntax', 'grammar', 'marks', 'repetition',
    'parody', 'conformity', 'compulsory', 'script', 'iteration'
  ]),
  reparative: Object.freeze([
    'reparative', 'texture', 'textural', 'beside', 'besideness', 'affective', 'care',
    'survival', 'fragment', 'shelter', 'parataxis', 'paratactic', 'communal',
    'vulnerability', 'dissolve', 'dissolution', 'reparation', 'touch', 'tactile',
    'loss', 'wound', 'remedy', 'gathering', 'discarded', 'patch', 'textile'
  ]),
  dialectical: Object.freeze([
    'dialectical', 'dialectic', 'tension', 'antithesis', 'polyphonic', 'polyphony',
    'dissonance', 'contradiction', 'dispute', 'rival', 'oppose', 'opposition',
    'irreducible', 'counterpoint', 'interval', 'unison', 'synthesis', 'antagonism',
    'contrapuntal', 'thesis', 'incommensurable', 'conflict', 'voice'
  ]),
  phasonic: Object.freeze([
    'phason', 'phasonic', 'quasiperiodic', 'lattice', 'periodic', 'moiré', 'trajectory',
    'geometry', 'wave', 'interference', 'recurrence', 'detour', 'transmedia', 'cadence',
    'temporal', 'spatial', 'endpoint', 'door', 'arrival', 'passage', 'stage', 'machinery',
    'proscenium', 'scaffold', 'projection', 'strain', 'd3', 'phi', 'scene', 'time'
  ]),
  // Semantic descriptive clusters for candidate generation
  temporal: Object.freeze([
    'time', 'scene', 'history', 'before', 'after', 'dawn', 'future', 'past',
    'passage', 'cadence', 'quietly', 'temporal', 'moment'
  ]),
  machinery: Object.freeze([
    'machinery', 'machine', 'stage', 'pulley', 'crane', 'gear', 'lever',
    'rigging', 'console', 'engine', 'instrument', 'mechanism', 'anvil'
  ]),
  textual: Object.freeze([
    'punctuation', 'grammar', 'marks', 'sentence', 'clause', 'word', 'syntax',
    'letters', 'language', 'title', 'ledger', 'record', 'stop', 'colon', 'dash'
  ]),
  spatial: Object.freeze([
    'theater', 'corridor', 'door', 'endpoint', 'boundary', 'threshold',
    'estuary', 'proscenium', 'hall', 'room', 'vault', 'site', 'ground'
  ]),
  relational: Object.freeze([
    'arrive', 'differ', 'separate', 'change', 'converge', 'refract', 'invert',
    'slip', 'reiterate', 'dissolve', 'suspend', 'hold'
  ])
});

/**
 * Analyzes seed semantics to derive operative keywords and thematic tensions.
 * @param {string} seed
 * @returns {object}
 */
export function analyzeSeedSemantics(seed = '') {
  const clean = String(seed).toLowerCase();
  const words = clean.match(/[a-z0-9'-]+/g) || [];

  const detected = {};
  for (const [clusterName, termList] of Object.entries(THEMATIC_CLUSTERS)) {
    detected[clusterName] = words.filter(w => termList.includes(w));
  }

  const stopWords = new Set([
    'a', 'an', 'the', 'in', 'which', 'are', 'and', 'each', 'of', 'it', 'to',
    'for', 'with', 'on', 'at', 'by', 'from', 'but', 'is', 'as', 'that', 'this',
    'when', 'where', 'only', 'all', 'any', 'into', 'over'
  ]);
  const salientKeywords = words.filter(w => !stopWords.has(w) && w.length > 2);

  return {
    raw: seed,
    word_count: words.length,
    detected_clusters: detected,
    salient_keywords: Array.from(new Set(salientKeywords))
  };
}

export const CANONICAL_HISTORICAL_FIXTURES = Object.freeze({
  'tests/fixtures/dollhouse/caro_corridor_primary.html': Object.freeze({
    sha256: '4a3dd5325f075e6aed2e7edc4b356f109f7811f2e9a1de7b792556aaa21cddc3',
    instrument_id: 'CARO_INSTITUTIONAL_RECONSTRUCTION',
    qualification_scope: 'qualification_demonstration_only'
  })
});

/**
 * Builds an explicit causal contract for an instrument, linking parameters to material effects.
 * @param {string} instrumentId
 * @param {string} medium
 * @param {Array<string>} seedTerms
 * @param {object} options
 * @returns {object}
 */
export function buildInstrumentCausalContract(instrumentId, medium = 'SCHOLARLY', seedTerms = [], options = {}) {
  const normMedium = String(medium || 'SCHOLARLY').trim().toUpperCase();

  let executionStatus = 'PROPOSED_TRANSFER_LAW';
  let witnessVerification = 'PLANNING_SYNTHESIS_PROPOSAL';

  // 1. Verify Historical Qualification Fixture (strict file existence + sha256 check)
  if (options.historical_fixture) {
    const fixtureRelPath = String(options.historical_fixture).replace(/\\/g, '/');
    const canonicalEntry = CANONICAL_HISTORICAL_FIXTURES[fixtureRelPath];
    if (canonicalEntry && canonicalEntry.instrument_id === instrumentId) {
      try {
        const fullPath = resolve(process.cwd(), fixtureRelPath);
        if (existsSync(fullPath)) {
          const content = readFileSync(fullPath);
          const computedHash = sha256(content);
          if (computedHash.toLowerCase() === canonicalEntry.sha256.toLowerCase()) {
            executionStatus = 'EXECUTED_DEMONSTRATION_LAW';
            witnessVerification = 'CANONICAL_HISTORICAL_FIXTURE_VERIFIED';
          } else {
            witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
          }
        } else {
          witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
        }
      } catch {
        witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
      }
    } else {
      witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
    }
  } else if (options.historical_qualification_scope === true) {
    // Caller assertion without authentic canonical fixture file is strictly refused
    witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
  }

  // 2. Verify Materialized Witness (enforcing ARTIFACT_BYTE_INTEGRITY != AUTHENTICATED_EXECUTION)
  if (executionStatus === 'PROPOSED_TRANSFER_LAW') {
    if (options.witness_receipt && typeof options.witness_receipt === 'object') {
      const receipt = options.witness_receipt;
      const isPass = receipt.disposition === 'WITNESS_VERIFIED_PASS' || receipt.disposition === 'VERIFIED_PASS';

      let artifactEntry = null;
      if (Array.isArray(receipt.artifacts) && receipt.artifacts.length > 0) {
        artifactEntry = receipt.artifacts.find(a => {
          if (!a || typeof a !== 'object') return false;
          if (options.artifact_path) {
            return a.path === options.artifact_path;
          }
          if (instrumentId === 'BUTLER_PERFORMATIVE_ITERATION') return a.path && a.path.includes('butler');
          if (instrumentId === 'SEDGWICK_REPARATIVE_TEXTURE') return a.path && a.path.includes('sedgwick');
          if (instrumentId === 'PHASONIC_COUNTERPOINT') return a.path && (a.path.includes('counterpoint') || a.path.includes('phasonic'));
          if (instrumentId === 'CARO_INSTITUTIONAL_RECONSTRUCTION') return a.path && a.path.includes('caro');
          return true;
        });
      } else if (receipt.primary_artifact && typeof receipt.primary_artifact === 'object') {
        artifactEntry = receipt.primary_artifact;
      }

      if (artifactEntry && typeof artifactEntry.path === 'string' && artifactEntry.path.trim().length > 0) {
        const declaredSha = typeof artifactEntry.sha256 === 'string' ? artifactEntry.sha256.trim() : '';
        const isHex64 = /^[a-f0-9]{64}$/i.test(declaredSha);

        if (isHex64) {
          const rootDir = process.cwd();
          const artPath = resolve(rootDir, artifactEntry.path);
          const relFromRoot = relative(rootDir, artPath);
          const escapesRoot = relFromRoot.startsWith('..') || isAbsolute(relFromRoot);

          let bytesVerified = false;

          if (!escapesRoot && existsSync(artPath)) {
            try {
              const realArt = realpathSync(artPath);
              const realRoot = realpathSync(rootDir);
              const relReal = relative(realRoot, realArt);
              const realEscapes = relReal.startsWith('..') || isAbsolute(relReal);

              if (!realEscapes) {
                const diskContent = readFileSync(realArt);
                const diskSha = sha256(diskContent);
                if (declaredSha.toLowerCase() === diskSha.toLowerCase()) {
                  bytesVerified = true;
                }
              }
            } catch {
              bytesVerified = false;
            }
          }

          if (bytesVerified) {
            // Artifact bytes on disk match declared 64-hex SHA-256 within repository bounds.
            // Invariant: ARTIFACT_BYTE_INTEGRITY != AUTHENTICATED_EXECUTION.
            const declaredRev = typeof receipt.source_revision === 'string' ? receipt.source_revision.trim() : '';
            if (options.expected_source_revision && declaredRev.toLowerCase() !== options.expected_source_revision.toLowerCase()) {
              executionStatus = 'ARTIFACT_BYTES_MATCH';
              witnessVerification = 'WRONG_SOURCE_REVISION_REFUSED';
            } else {
              const authority = receipt.witness_authority || artifactEntry.witness_authority;
              let executionAuthenticated = false;

              if (isPass) {
                // To earn MATERIALIZED_WITNESSED, execution must be independently authenticated.
                // Invariant: Ordinary caller options, synthetic on-disk receipts, and caller-supplied run ledgers
                // cannot manufacture execution authority (fails closed to ARTIFACT_BYTES_MATCH).
                // Execution is authenticated ONLY through an independently trusted boundary:
                // 1) An audited, immutable, repository-committed externally validated CI receipt record.
                // 2) An authentic executing GitHub Actions CI runner environment matching the active run.

                const hasEngine = typeof receipt.browser_engine === 'string' && receipt.browser_engine.trim().length > 0;
                const hasCdp = typeof receipt.cdp_protocol === 'string' && receipt.cdp_protocol.trim().length > 0;
                const hasAssertions = typeof receipt.total_assertions_checked === 'number' && receipt.total_assertions_checked >= 32;
                const hasExecutionEvidence = (hasEngine && hasCdp) ||
                                             (typeof receipt.workflow_name === 'string' && receipt.workflow_name.trim().length > 0) ||
                                             (typeof receipt.workflow_job === 'string' && receipt.workflow_job.trim().length > 0);

                // Independently audited immutable CI witness registry
                const runIdStr = receipt.workflow_run_id !== undefined && receipt.workflow_run_id !== null ? String(receipt.workflow_run_id).trim() : '';
                const immutableRecord = runIdStr ? AUTHENTICATED_IMMUTABLE_CI_WITNESS_RECORDS[runIdStr] : null;

                // 1. Script SHA must be recomputed directly from actual script bytes on disk
                let scriptShaVerified = false;
                if (receipt.verifier_script && typeof receipt.verifier_script.path === 'string' && typeof receipt.verifier_script.sha256 === 'string') {
                  const verifierRel = receipt.verifier_script.path.trim();
                  const verifierPath = resolve(rootDir, verifierRel);
                  const relV = relative(rootDir, verifierPath);
                  if (!relV.startsWith('..') && !isAbsolute(relV) && existsSync(verifierPath)) {
                    try {
                      const realV = realpathSync(verifierPath);
                      const realRoot = realpathSync(rootDir);
                      const relRealV = relative(realRoot, realV);
                      if (!relRealV.startsWith('..') && !isAbsolute(relRealV)) {
                        const diskVBytes = readFileSync(realV);
                        const diskVSha = sha256(diskVBytes);
                        const receiptSha = receipt.verifier_script.sha256.trim().toLowerCase();
                        if (diskVSha.toLowerCase() === receiptSha) {
                          scriptShaVerified = true;
                        } else if (immutableRecord && immutableRecord.verifier_script_sha256 && receiptSha === immutableRecord.verifier_script_sha256.toLowerCase()) {
                          scriptShaVerified = true;
                        }
                      }
                    } catch {
                      scriptShaVerified = false;
                    }
                  }
                }

                const isClean = (receipt.clean_working_tree_precheck && receipt.clean_working_tree_precheck.verified_clean_before_run === true) || options.allow_uncommitted_local_witness === true;

                // Execution authentication requires an independently trusted boundary.
                // Invariant: Ordinary caller options, synthetic on-disk receipts, caller-supplied run ledgers,
                // and mutable environment variables (process.env.GITHUB_ACTIONS, GITHUB_RUN_ID, GITHUB_SHA)
                // cannot manufacture execution authority (fails closed to ARTIFACT_BYTES_MATCH).

                let immutableBoundaryVerified = false;

                if (immutableRecord && scriptShaVerified && isClean && hasAssertions && hasExecutionEvidence) {
                  if (declaredRev.toLowerCase() === immutableRecord.source_revision.toLowerCase()) {
                    const fixtureRel = immutableRecord.receipt_fixture_path;
                    const fixturePath = resolve(rootDir, fixtureRel);
                    const relF = relative(rootDir, fixturePath);
                    if (!relF.startsWith('..') && !isAbsolute(relF) && existsSync(fixturePath)) {
                      try {
                        const realF = realpathSync(fixturePath);
                        const realRoot = realpathSync(rootDir);
                        const relRealF = relative(realRoot, realF);
                        if (!relRealF.startsWith('..') && !isAbsolute(relRealF)) {
                          const diskFJson = JSON.parse(readFileSync(realF, 'utf8'));
                          if (diskFJson &&
                              String(diskFJson.workflow_run_id) === runIdStr &&
                              diskFJson.disposition === receipt.disposition &&
                              diskFJson.disposition === 'WITNESS_VERIFIED_PASS' &&
                              diskFJson.source_revision &&
                              diskFJson.source_revision.toLowerCase() === declaredRev.toLowerCase() &&
                              Number(diskFJson.total_assertions_checked) >= 32) {
                            const diskArtifact = Array.isArray(diskFJson.artifacts) && diskFJson.artifacts.find(a => a && a.path === artifactEntry.path);
                            if (diskArtifact && diskArtifact.sha256 && diskArtifact.sha256.toLowerCase() === declaredSha.toLowerCase()) {
                              immutableBoundaryVerified = true;
                            }
                          }
                        }
                      } catch {
                        immutableBoundaryVerified = false;
                      }
                    }
                  }
                }

                if (immutableBoundaryVerified) {
                  executionAuthenticated = true;
                }
              }

              if (executionAuthenticated) {
                executionStatus = 'MATERIALIZED_WITNESSED';
                witnessVerification = 'AUTHENTICATED_WITNESS_RECEIPT_VERIFIED';
              } else {
                executionStatus = 'ARTIFACT_BYTES_MATCH';
                witnessVerification = 'UNAUTHENTICATED_EXECUTION_REFUSED';
              }
            }
          } else {
            // Artifact missing, sha mismatch, or path escapes repository root
            executionStatus = 'PROPOSED_TRANSFER_LAW';
            witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
          }
        } else {
          // Missing, malformed, or empty sha256 is strictly refused
          executionStatus = 'PROPOSED_TRANSFER_LAW';
          witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
        }
      } else {
        // Missing artifact in receipt is strictly refused
        executionStatus = 'PROPOSED_TRANSFER_LAW';
        witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
      }
    } else if (options.is_materialized === true) {
      // Caller assertion without authenticated witness receipt is strictly refused
      executionStatus = 'PROPOSED_TRANSFER_LAW';
      witnessVerification = 'UNVERIFIED_CALLER_ASSERTION_REFUSED';
    }
  }

  const contracts = {
    PHASONIC_COUNTERPOINT: {
      instrument_id: 'PHASONIC_COUNTERPOINT',
      governing_theory: 'Triple Overlay (D₃ Periodic Lattice × φ Quasiperiodic Modulation × Heterostratigraphic Interference)',
      target_domains: ['GEOMETRY', 'MOTION', 'GRAMMAR'],
      causal_bindings: [
        {
          parameter: 'scalar_interference_H',
          target_component: 'spatial_lattice_geometry',
          transfer_law: 'dx(k) = 24.0 * H(u) * cos(2*pi*phi*k*0.05); dy(k) = 24.0 * H(u) * sin(2*pi*phi*k*0.05); where H(u) = 0.5*(1 - cos(2*pi*u)) + 0.5*(1 - cos(2*pi*phi*u))',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'H = 0.0000 collapses all vertex displacement to 0.00px, restoring unperturbed D3 equilateral triangular mesh'
        },
        {
          parameter: 'scalar_interference_H',
          target_component: 'clause_syntax_selection',
          transfer_law: 'syntax_state = H >= 1.30 ? SEMICOLON_EQUIPOLLENCE : (H >= 0.75 ? EM_DASH_SHEAR : (H >= 0.25 ? COLON_SUSPENSION : PERIODIC_BASELINE))',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'Forcing H = 0.0000 resets syntax_state to PERIODIC_BASELINE ("The king arrived.") and font weight to 400'
        }
      ],
      causality_class: 'OPERATIVE_TRANSFER'
    },
    CARO_INSTITUTIONAL_RECONSTRUCTION: {
      instrument_id: 'CARO_INSTITUTIONAL_RECONSTRUCTION',
      governing_theory: 'Robert Caro Archival Reconstruction & Procedural Resistance',
      target_domains: ['SPATIAL_TOPOLOGY', 'INTERACTION_FRICTION', 'DOCUMENT_CUSTODY'],
      causal_bindings: [
        {
          parameter: 'procedural_friction_coefficient_mu',
          target_component: normMedium === 'PRODUCT' ? 'workflow_step_clearance_latency' : (normMedium === 'SCHOLARLY' ? 'archival_friction_resistance' : 'procedural_clearance_latency'),
          transfer_law: executionStatus === 'EXECUTED_DEMONSTRATION_LAW'
            ? 'T_clearance = mu * 400ms (chamber latency delay; navigation controls locked during administrative review; reduced-motion or falsification probe bypasses to 0ms)'
            : (normMedium === 'PRODUCT'
                ? 'step_latency_ms = mu * base_latency (administrative processing delay; reduced-motion or falsification probe collapses to 0ms)'
                : (normMedium === 'SCHOLARLY'
                    ? 'citation_depth = mu * base_archival_depth (procedural resistance in bibliographic access)'
                    : 'step_latency_ms = mu * base_clearance_latency (clearance latency delay; navigation controls locked during administrative review; reduced-motion or falsification probe bypasses to 0ms)')),
          declarative_alternative: 'scroll_delta_effective = scroll_delta_raw / (1 + mu * bureaucratic_layers)',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'mu = 0.0 collapses procedural clearance latency to 0ms (immediate transition across corridor)'
        },
        {
          parameter: 'archive_omission_index_lambda',
          target_component: normMedium === 'PRODUCT' ? 'field_redaction_disclosure' : (normMedium === 'SCHOLARLY' ? 'archival_omission_disclosure' : 'progressive_document_redaction'),
          transfer_law: executionStatus === 'EXECUTED_DEMONSTRATION_LAW'
            ? 'redacted_word_count = chamber_index * 4 (discrete petition redaction; terminal door unlocks at 16/16 redactions)'
            : (normMedium === 'PRODUCT'
                ? 'redacted_fields = floor(lambda * total_record_fields)'
                : (normMedium === 'SCHOLARLY'
                    ? 'suppressed_records = floor(lambda * total_dossier_entries)'
                    : 'redacted_elements = floor(lambda * total_document_elements) (progressive element redaction; reduced opacity or redaction bars)')),
          declarative_alternative: 'text_opacity = 1.0 - lambda * sovereign_censure_level',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'lambda = 0.0 restores all recorded elements to full visibility'
        }
      ],
      optional_historical_demonstration: {
        artifact: 'tests/fixtures/dollhouse/caro_corridor_primary.html',
        historical_scope: 'qualification_demonstration_only',
        demonstration_parameters: '4 chambers, T_clearance = mu * 400ms, 16-word petition with chamber_index * 4 redactions'
      },
      causality_class: 'OPERATIVE_TRANSFER'
    },
    BUTLER_PERFORMATIVE_ITERATION: {
      instrument_id: 'BUTLER_PERFORMATIVE_ITERATION',
      governing_theory: 'Judith Butler Citational Reiteration & Normative Subversion',
      target_domains: ['TYPOGRAPHY', 'ITERATIVE_CADENCE', 'SYNTAX'],
      causal_bindings: [
        {
          parameter: 'citational_slippage_epsilon',
          target_component: 'glyph_variance_and_kerning',
          transfer_law: 'kerning(n) = kerning_0 + epsilon * log(1 + n)',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'epsilon = 0.0 forces mechanical conformity across all repetitions'
        }
      ],
      causality_class: 'OPERATIVE_TRANSFER'
    },
    SEDGWICK_REPARATIVE_TEXTURE: {
      instrument_id: 'SEDGWICK_REPARATIVE_TEXTURE',
      governing_theory: 'Eve Kosofsky Sedgwick Paratactic Beside-ness & Affective Survival',
      target_domains: ['LAYOUT_TOPOLOGY', 'MATERIAL_SURFACE', 'READING_ORDER'],
      causal_bindings: [
        {
          parameter: 'paratactic_proximity_delta',
          target_component: 'marginal_fragment_placement',
          transfer_law: 'x_marginal = x_sovereign_edge + delta * sensory_salience',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'delta = 0.0 collapses beside-ness into subordinating vertical footnote hierarchy'
        }
      ],
      causality_class: 'OPERATIVE_TRANSFER'
    },
    DIALECTICAL_TENSION: {
      instrument_id: 'DIALECTICAL_TENSION',
      governing_theory: 'Polyphonic Contrapuntalism & Irreducible Antithesis',
      target_domains: ['TEMPORAL_STRUCTURE', 'AUDIO_VISUAL_INTERVAL', 'ARGUMENTATION'],
      causal_bindings: [
        {
          parameter: 'dissonance_interval_omega',
          target_component: 'polyphonic_phase_alignment',
          transfer_law: 'phase_offset = omega * pi * sin(t)',
          execution_status: executionStatus,
          witness_verification: witnessVerification,
          falsification_probe: 'omega = 0.0 resolves competing voices into unison synthesis'
        }
      ],
      causality_class: 'OPERATIVE_TRANSFER'
    }
  };

  const selected = contracts[instrumentId];
  if (!selected) {
    return {
      instrument_id: instrumentId,
      governing_theory: 'Generic Creative Instrument',
      target_domains: ['AESTHETIC_FORM'],
      causal_bindings: [],
      causality_class: 'ANALOGICAL_COMPOSITION',
      execution_status: executionStatus,
      witness_verification: witnessVerification
    };
  }

  return {
    ...selected,
    execution_status: executionStatus,
    witness_verification: witnessVerification
  };
}

/**
 * Derives structurally distinct formal candidates from the commission.
 * @param {object} commission
 * @returns {Array<object>}
 */
export function deriveCommissionCandidates(commission) {
  // If author supplied explicit candidate proposals, validate and preserve them (R05)
  if (Array.isArray(commission.candidate_overrides) && commission.candidate_overrides.length >= 2) {
    return commission.candidate_overrides.map((cand, idx) => ({
      id: `${commission.commission_id}-CAND-${String.fromCharCode(65 + idx)}`,
      concept_title: String(cand.concept_title || cand.title || `Custom Proposal ${idx + 1}`),
      governing_instrument: String(cand.governing_instrument || commission.instruments[idx] || commission.instruments[0]),
      formal_proposition: String(cand.formal_proposition || cand.proposition || ''),
      structural_mechanisms: Array.isArray(cand.structural_mechanisms) ? cand.structural_mechanisms : [],
      medium_consequence: String(cand.medium_consequence || `Custom structural consequence in ${commission.medium}.`),
      scaffolding_class: 'AUTHOR_DECLARED_PROPOSAL',
      proposal_origin: 'OPERATOR_OVERRIDE',
      seed_anchor_terms: Array.isArray(cand.seed_anchor_terms) ? cand.seed_anchor_terms : [],
      ...(cand.trajectory ? { trajectory: cand.trajectory } : {}),
      ...(cand.winding !== undefined ? { winding: cand.winding } : {}),
      ...(cand.lattice_path ? { lattice_path: cand.lattice_path } : {})
    }));
  }

  const study = commission.operation_study;
  if (study?.candidates.length) {
    return study.candidates.map(({ axis, blocks }, index) => ({
      id: `${commission.commission_id}-CAND-${index === 0 ? 'A' : 'B'}`,
      concept_title: `Read by ${axis}`,
      governing_instrument: commission.instruments[index] || commission.instruments[0],
      formal_proposition: `Read the supplied accounts together under ${axis}.`,
      structural_mechanisms: blocks.map(block => [block.heading, ...block.entries.map(row => row.id)].join(' · ')),
      medium_consequence: `${blocks.length} groups in first-occurrence order, with attributed source wording intact.`,
      scaffolding_class: 'RENDERED_FRAGMENT_STUDY', proposal_origin: 'SUPPLIED_MATERIAL_AND_GROUPING',
      seed_anchor_terms: [], study_axis: axis
    }));
  }

  const analysis = analyzeSeedSemantics(commission.seed);
  const primaryInst = commission.instruments[0] || 'PHASONIC_COUNTERPOINT';
  const secondaryInst = commission.instruments[1] || commission.instruments[0];

  const primaryTerms = analysis.salient_keywords.slice(0, 3);
  const noun1 = primaryTerms[0] || 'form';
  const noun2 = primaryTerms[1] || 'tension';
  const noun3 = primaryTerms[2] || 'relation';

  // Capitalize helper
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // Candidate A: Governed strictly by primary instrument (R03)
  let candATitle = `The ${cap(noun1)} ${cap(noun2)} Strata`;
  let candAProp = `Constructs a dual-strata composition where ${noun1} functions as an operative baseline, while ${noun2} exerts structural tension across the work.`;

  if (primaryInst === 'SEDGWICK_REPARATIVE_TEXTURE') {
    candATitle = `The ${cap(analysis.detected_clusters.reparative[0] || noun1 || 'Textile')} Shelter`;
    candAProp = `Assembles paratactic fragments beside the sovereign baseline, prioritizing affective survival and tactile care.`;
  } else if (primaryInst === 'CARO_INSTITUTIONAL_RECONSTRUCTION') {
    candATitle = `The ${cap(analysis.detected_clusters.institutional[0] || noun1 || 'Corridor')} Apparatus`;
    candAProp = `Materializes administrative resistance and institutional friction through procedural delay and archival omission.`;
  } else if (primaryInst === 'BUTLER_PERFORMATIVE_ITERATION') {
    candATitle = `The ${cap(analysis.detected_clusters.performative[0] || noun1 || 'Ritual')} Iteration`;
    candAProp = `Stages citational repetition where small performative slippages subvert the normative decree.`;
  } else if (primaryInst === 'DIALECTICAL_TENSION') {
    candATitle = `The ${cap(analysis.detected_clusters.dialectical[0] || noun1 || 'Dissonant')} Counterpoint`;
    candAProp = `Maintains irreconcilable polyphonic voices in sustained tension without forced synthesis or harmonic erasure.`;
  } else if (primaryInst === 'PHASONIC_COUNTERPOINT') {
    if (analysis.detected_clusters.machinery.length > 0 && analysis.detected_clusters.textual.length > 0) {
      candATitle = `The ${cap(analysis.detected_clusters.textual[0])} Machinery`;
      candAProp = `Couples textual syntax with mechanical rigging, turning grammatical marks into operative stage levers that deform antecedent history.`;
    } else {
      candATitle = `The ${cap(analysis.detected_clusters.phasonic[0] || noun1 || 'Phasonic')} Escapement`;
      candAProp = `Couples quasiperiodic wave modulation with physical lattice strain, transforming recurrence into material displacement.`;
    }
  }

  const candidateA = {
    id: `${commission.commission_id}-CAND-A`,
    concept_title: candATitle,
    governing_instrument: primaryInst,
    formal_proposition: candAProp,
    structural_mechanisms: [
      `Baseline Cadence: Maps ${noun1} into a structured recursive invariant`,
      `Counter-Pressure: Introduces ${noun2} as an aperiodic strain vector`,
      `Causal Interference: Measures observable displacement where ${noun1} and ${noun2} collide`
    ],
    medium_consequence: `In ${commission.medium}, the work refuses singular closure by presenting distinct rival paths.`,
    scaffolding_class: 'DETERMINISTIC_FRAMEWORK',
    proposal_origin: 'COMMISSION_DERIVED',
    seed_anchor_terms: primaryTerms
  };

  // Candidate B: Governed strictly by secondary instrument (R03)
  let candBTitle = `The Inverted ${cap(noun2)}`;
  let candBProp = `Inverts the temporal sequence: displays the terminal consequence at ingress, requiring the observer to unravel accumulated expenditure.`;

  if (secondaryInst === 'SEDGWICK_REPARATIVE_TEXTURE') {
    candBTitle = `The Paratactic Shelter`;
    candBProp = `Assembles discarded textures beside the sovereign baseline, prioritizing affective survival over procedural prosecution.`;
  } else if (secondaryInst === 'CARO_INSTITUTIONAL_RECONSTRUCTION') {
    candBTitle = `The Applicant's Corridor`;
    candBProp = `Reframes the work through the sensory exhaustion of the delayed subject rather than the sovereign designer's blueprint.`;
  } else if (secondaryInst === 'BUTLER_PERFORMATIVE_ITERATION') {
    candBTitle = `The Citational Slippage`;
    candBProp = `Discloses how successive repetitions introduce subversive drift into the authoritative script.`;
  } else if (secondaryInst === 'DIALECTICAL_TENSION') {
    candBTitle = `The Antithetical Voice`;
    candBProp = `Elevates the opposing choral counter-voice, refusing premature unison and exposing structural contradiction.`;
  } else if (secondaryInst === 'PHASONIC_COUNTERPOINT') {
    candBTitle = `The Aperiodic Reflection`;
    candBProp = `Reflects the trajectory across the irrational phasonic angle, revealing unseen structural symmetry.`;
  }

  const candidateB = {
    id: `${commission.commission_id}-CAND-B`,
    concept_title: candBTitle,
    governing_instrument: secondaryInst,
    formal_proposition: candBProp,
    structural_mechanisms: [
      `Procedural Inversion: Consequence displayed at ingress; terminal loss visible prior to operational cause`,
      `Friction Accounting: Each interaction demands explicit recognition of past energetic cost`,
      `Asymmetric Recovery: Historical traversal is fully recordable but structurally irreversible`
    ],
    medium_consequence: `In ${commission.medium}, the work subverts institutional arrival by foregrounding retained loss.`,
    scaffolding_class: 'DETERMINISTIC_FRAMEWORK',
    proposal_origin: 'COMMISSION_DERIVED',
    seed_anchor_terms: [noun2, noun3].filter(Boolean)
  };

  return [candidateA, candidateB];
}

/**
 * Scores declared vocabulary and records the routing decision.
 * Uses deterministic token scoring across THEMATIC_CLUSTERS.
 * @param {string} seed
 * @returns {Array<string>}
 */
function lexicalSelection(seed, refused) {
  const analysis = analyzeSeedSemantics(seed);

  const scores = {
    CARO_INSTITUTIONAL_RECONSTRUCTION: analysis.detected_clusters.institutional.length,
    BUTLER_PERFORMATIVE_ITERATION: analysis.detected_clusters.performative.length,
    SEDGWICK_REPARATIVE_TEXTURE: analysis.detected_clusters.reparative.length,
    DIALECTICAL_TENSION: analysis.detected_clusters.dialectical.length,
    PHASONIC_COUNTERPOINT: analysis.detected_clusters.phasonic.length
  };

  const relations = matchDollhouseRelations(seed, refused);
  if (relations.length === 1) return { selected: relations[0], route: 'RELATION_MATCH', scores, alternatives: relations, refused };
  const eligible = Object.keys(scores).filter(id => !refused.includes(id));
  if (!eligible.length) throw new TypeError('DD-02 requires one eligible registered instrument');
  const maximum = Math.max(...eligible.map(id => scores[id]));
  const tied = eligible.filter(id => scores[id] === maximum);
  const selected = maximum ? tied[0] : (eligible.includes('PHASONIC_COUNTERPOINT') ? 'PHASONIC_COUNTERPOINT' : eligible[0]);
  const route = !maximum ? 'DEFAULT' : (tied.length > 1 ? 'LEXICAL_TIE_BREAK' : 'LEXICAL_MATCH');
  return { selected, route, scores, alternatives: maximum ? tied : [], refused };
}

export function inferContextualInstruments(seed = '') {
  return [lexicalSelection(readDollhouseSeed(seed).text, []).selected];
}

/**
 * Normalizes and validates the incoming design commission.
 */
export function normalizeCommission(raw = {}) {
  const scopedSeed = readDollhouseSeed(raw.seed);
  const seed = scopedSeed.text;
  if (!seed) throw new TypeError('Commission requires an intellectual seed');

  const medium = String(raw.medium || 'SCHOLARLY').trim().toUpperCase();
  if (!VALID_MEDIA.includes(medium)) {
    throw new TypeError(`Invalid medium "${medium}". Allowed: ${VALID_MEDIA.join(', ')}`);
  }

  const rawHc = raw.human_coordinates || raw.humanCoordinates || {};
  const humanCoordinates = Object.freeze({
    what: String(rawHc.what || rawHc.WHAT || 'Declared artifact form').trim(),
    who: String(rawHc.who || rawHc.WHO || 'Intended human encounter & authority').trim(),
    where: String(rawHc.where || rawHc.WHERE || 'Material site & viewport').trim(),
    how: String(rawHc.how || rawHc.HOW || 'Operational & rhetorical mechanism').trim(),
    when: String(rawHc.when || rawHc.WHEN || 'Temporal cadence & transform sequence').trim(),
    why: String(rawHc.why || rawHc.WHY || 'Teleological & consequential purpose').trim()
  });

  const refusals = raw.refused_instruments ?? [];
  if (!Array.isArray(refusals) || refusals.some(id => typeof id !== 'string' || !Object.hasOwn(AVAILABLE_INSTRUMENTS, id.trim().toUpperCase()))) {
    throw new TypeError('refused_instruments requires registered instrument identifiers');
  }
  const refused = [...new Set(refusals.map(id => id.trim().toUpperCase()))];
  let selection = { route: 'EXPLICIT_INPUT', refused };
  let selectedInstruments = [];
  if (raw.instruments !== undefined && raw.instruments !== null) {
    if (!Array.isArray(raw.instruments)) {
      throw new TypeError('Commission "instruments" must be an array of instrument identifiers');
    }
    if (raw.instruments.length === 0) {
      throw new TypeError('Commission "instruments" must not be an empty array. Omit "instruments" to allow contextual inference.');
    }
    for (const inst of raw.instruments) {
      const cleanInst = String(inst).trim().toUpperCase();
      if (!Object.hasOwn(AVAILABLE_INSTRUMENTS, cleanInst)) {
        throw new TypeError(`Unrecognized instrument "${inst}". Available: ${Object.keys(AVAILABLE_INSTRUMENTS).join(', ')}`);
      }
      if (refused.includes(cleanInst)) throw new TypeError('Explicit selection conflicts with an instrument refusal');
      selectedInstruments.push(cleanInst);
    }
  } else {
    selection = lexicalSelection(seed, refused);
    selectedInstruments = [selection.selected];
  }

  // Parse and freeze historical reference inputs (Pre-M6 Reference Ingestion)
  let rawRefs = [];
  if (raw.historical_references !== undefined && raw.historical_references !== null) {
    if (!Array.isArray(raw.historical_references)) {
      throw new TypeError('Commission "historical_references" must be an array of reference objects');
    }
    rawRefs = raw.historical_references;
  }

  const historicalReferences = Object.freeze(rawRefs.map((ref, idx) => {
    if (!ref || typeof ref !== 'object') {
      throw new TypeError(`Historical reference at index ${idx} must be an object`);
    }
    const refId = String(ref.reference_id || `REF-${idx + 1}`).trim();
    if (!refId) throw new TypeError(`Historical reference at index ${idx} missing reference_id`);

    let classification = 'NEGOTIABLE_AESTHETIC_DIRECTION';
    if (ref.classification !== undefined && ref.classification !== null) {
      const cleanClass = String(ref.classification).trim().toUpperCase();
      if (!VALID_REFERENCE_CLASSIFICATIONS.includes(cleanClass)) {
        throw new TypeError(
          `Unrecognized historical reference classification "${ref.classification}" in reference "${refId}". Allowed: ${VALID_REFERENCE_CLASSIFICATIONS.join(', ')}`
        );
      }
      classification = cleanClass;
    }

    const sourceRevision = String(ref.source_revision || ref.commit || ref.revision || '').trim();
    const isHex = /^[a-f0-9]{40}$/i.test(sourceRevision);
    let provenanceClass = isHex ? 'CONTEMPORANEOUS_ORIGINAL' : (sourceRevision === 'WORKING_TREE' ? 'WORKING_TREE_LOCAL_SUBSTITUTE' : 'RECONSTRUCTED_RECORD');
    if (ref.provenance_class !== undefined && ref.provenance_class !== null) {
      const cleanProv = String(ref.provenance_class).trim().toUpperCase();
      if (!VALID_PROVENANCE_CLASSES.includes(cleanProv)) {
        throw new TypeError(
          `Unrecognized provenance class "${ref.provenance_class}" in reference "${refId}". Allowed: ${VALID_PROVENANCE_CLASSES.join(', ')}`
        );
      }
      provenanceClass = cleanProv;
    }

    const sourcePath = String(ref.source_path || ref.path || '').trim();
    if (!sourcePath && (classification === 'BINDING_CUSTODY_LAW' || classification === 'BINDING_CONSTRAINT')) {
      throw new TypeError(`Binding historical reference "${refId}" missing source_path`);
    }

    return Object.freeze({
      reference_id: refId,
      source_path: sourcePath,
      source_revision: sourceRevision,
      classification,
      provenance_class: provenanceClass,
      summary: String(ref.summary || ref.description || '').trim()
    });
  }));

  const requestedDeliverables = raw.deliverable_count === undefined ? 1 : raw.deliverable_count;
  if (!Number.isSafeInteger(requestedDeliverables) || requestedDeliverables < 1) {
    throw new TypeError('Commission "deliverable_count" must be a positive safe integer; default is 1');
  }

  // Parse and validate candidate overrides (R05)
  let candidateOverrides = null;
  const rawOverrides = raw.candidate_overrides || raw.candidates || null;
  if (rawOverrides !== undefined && rawOverrides !== null) {
    if (!Array.isArray(rawOverrides) || rawOverrides.length < 2) {
      throw new TypeError('Commission "candidate_overrides" must be an array of at least 2 candidate objects');
    }
    const seenCombos = new Set();
    candidateOverrides = rawOverrides.map((cand, idx) => {
      if (!cand || typeof cand !== 'object') {
        throw new TypeError(`Candidate override at index ${idx} must be an object`);
      }
      const title = String(cand.concept_title || cand.title || '').trim();
      if (!title) throw new TypeError(`Candidate override at index ${idx} missing concept_title`);
      const prop = String(cand.formal_proposition || cand.proposition || '').trim();
      if (!prop) throw new TypeError(`Candidate override at index ${idx} missing formal_proposition`);
      const inst = String(cand.governing_instrument || cand.instrument || selectedInstruments[idx] || selectedInstruments[0]).trim().toUpperCase();
      if (refused.includes(inst)) throw new TypeError('Candidate conflicts with an instrument refusal');
      if (!Object.hasOwn(AVAILABLE_INSTRUMENTS, inst)) {
        throw new TypeError(`Unrecognized instrument "${inst}" in candidate override at index ${idx}. Available: ${Object.keys(AVAILABLE_INSTRUMENTS).join(', ')}`);
      }
      const candBasis = {
        concept_title: title,
        formal_proposition: prop,
        governing_instrument: inst
      };
      const comboKey = serializeWithProfile(candBasis, SERIALIZATION_PROFILES.ATLAS_V1);
      if (seenCombos.has(comboKey)) {
        throw new TypeError(`Exact duplicate candidate override detected at index ${idx}: "${title}"`);
      }
      seenCombos.add(comboKey);
      return {
        concept_title: title,
        governing_instrument: inst,
        formal_proposition: prop,
        structural_mechanisms: Array.isArray(cand.structural_mechanisms) ? cand.structural_mechanisms : [],
        medium_consequence: String(cand.medium_consequence || `Custom structural consequence in ${medium}.`).trim(),
        seed_anchor_terms: Array.isArray(cand.seed_anchor_terms) ? cand.seed_anchor_terms : [],
        ...(cand.trajectory ? { trajectory: cand.trajectory } : {}),
        ...(cand.winding !== undefined ? { winding: cand.winding } : {}),
        ...(cand.lattice_path ? { lattice_path: cand.lattice_path } : {})
      };
    });
  }

  const study = raw.operation_study === undefined ? null : runDollhouseSituatedStudy(raw.operation_study);
  // Canonical input basis for reproducible digest (Unicode and U+200C / U+10D613 safe)
  const canonicalBasis = {
    seed,
    medium,
    deliverable_count: requestedDeliverables,
    human_coordinates: humanCoordinates,
    instruments: selectedInstruments,
    ...(refused.length ? { refused_instruments: refused } : {}),
    historical_references: historicalReferences.map(r => ({
      reference_id: r.reference_id,
      source_path: r.source_path,
      source_revision: r.source_revision,
      classification: r.classification
    })),
    candidate_overrides: candidateOverrides,
    ...(study ? { operation_study: study } : {}),
    refractive_parameters: raw.refractive_parameters || {},
    mathematical_premise: raw.mathematical_premise || null
  };
  const commissionDigest = sha256(canonicalBasis);
  const commissionId = String(raw.commission_id || `COMM-${commissionDigest.slice(0, 8)}`);

  return Object.freeze({
    commission_id: commissionId,
    commission_digest: commissionDigest,
    ...(scopedSeed.scoped ? { source_seed_digest: sha256(raw.seed) } : {}),
    ...(study ? { operation_study: deepFreeze(study) } : {}),
    deliverable_count: requestedDeliverables,
    seed,
    medium,
    human_coordinates: humanCoordinates,
    instruments: Object.freeze(selectedInstruments),
    instrument_selection: selection,
    historical_references: historicalReferences,
    candidate_overrides: deepFreeze(candidateOverrides),
    refractive_parameters: deepFreeze(raw.refractive_parameters || {}),
    scientific_audit_requested: raw.scientific_audit_requested === true,
    audit_domain_inputs: raw.audit_domain_inputs || raw.domain_inputs || null,
    audit_roles: Array.isArray(raw.audit_roles)
      ? Object.freeze(raw.audit_roles.map(r => String(r).trim().toUpperCase()))
      : (Array.isArray(raw.roles) ? Object.freeze(raw.roles.map(r => String(r).trim().toUpperCase())) : null),
    mathematical_premise: raw.mathematical_premise && typeof raw.mathematical_premise === 'object'
      ? deepFreeze(raw.mathematical_premise)
      : null
  });
}

/**
 * Executes the generative authoring cycle.
 */
export async function runDollhouseDesignCycle(commissionInput = {}, options = {}) {
  const envelope = commissionInput.commission_record;
  let admission = null;
  let resolvedReferences;
  if (envelope !== undefined) {
    if (!['PREPARE_DESIGN', 'MATERIALIZE'].includes(envelope?.command?.action)) {
      throw new TypeError('Design requires a signed preparation or materialization command');
    }
    admission = await applyDollhouseCommissionCommand(envelope, options.commissionStore);
    // Epistemic / prerequisite / disputed-binding holds never withhold provisional
    // creative design output from the Human Operator; only STALE conflicts or
    // responses lacking a version object stop prior to synthesis.
    if (admission.status !== 'PERMITTED' && !admission.version) {
      return deepFreeze({ schema: DOLLHOUSE_DESIGN_SCHEMA, commission_record: admission });
    }
    const writerSources = Array.isArray(admission.writer_sources) ? admission.writer_sources : [];
    commissionInput = {
      ...admission.version.design,
      commission_id: admission.version.lineage_id,
      historical_references: writerSources.map(({ relation, evidence }) => ({
        reference_id: relation.reference_id, source_path: evidence.locator, source_revision: evidence.source_revision,
        classification: relation.classification, provenance_class: relation.provenance_class, summary: relation.purpose
      }))
    };
    resolvedReferences = writerSources.map(({ relation, evidence, original_base64 }) => {
      const bytes = Buffer.from(original_base64, 'base64');
      return {
        ...relation,
        source_path: evidence.locator,
        source_revision: evidence.source_revision,
        sha256: evidence.byte_id,
        byte_count: bytes.length,
        summary: relation.purpose,
        resolution_status: 'RESOLVED',
        resolved: true,
        source_available: true,
        included_in_writer_handoff: true,
        delivered_to_writer: null,
        opened_by_writer: null,
        manifested_in_edition: null,
        full_content: evidence.media_type.startsWith('text/') ? new TextDecoder('utf-8', { fatal: true }).decode(bytes) : null,
        ...(evidence.media_type.startsWith('text/') ? {} : { full_content_base64: original_base64 }),
        media_type: evidence.media_type
      };
    });
  }
  const commission = normalizeCommission(commissionInput);
  resolvedReferences ??= resolveHistoricalReferences(commission.historical_references, options);

  // 2. SELECT INSTRUMENTS
  const instruments = commission.instruments.map(id => AVAILABLE_INSTRUMENTS[id]);

  // 3. GENERATE COMMISSION-DERIVED ALTERNATIVES
  const candidates = deriveCommissionCandidates(commission);
  for (const cand of candidates) {
    const domainCheck = validateStructuredSnapshotDomain(cand);
    if (!domainCheck.valid) {
      throw new TypeError(`Generated candidate out of snapshot domain: ${domainCheck.reason} at ${domainCheck.path}`);
    }
  }
  const candidateA = candidates[0];
  const candidateB = candidates[1] || candidates[0];

  // 3. COMPOSE & MATERIALIZE (Primary Choice)
  const primaryMaterialization = {
    selected_concept: candidateA.id,
    title: `Composition on: ${commission.seed}`,
    medium: commission.medium,
    instruments: commission.instruments,
    formal_architecture: {
      ingress: `Coupling WHAT (${commission.human_coordinates.what}) with WHO (${commission.human_coordinates.who})`,
      cadence: `Choreographing WHEN (${commission.human_coordinates.when}) against WHY (${commission.human_coordinates.why})`,
      execution: `Resolving WHERE (${commission.human_coordinates.where}) through HOW (${commission.human_coordinates.how})`
    },
    operative_verbs: [
      { verb: 'PROPAGATION', action: `Develop the commission through the proposals ${candidateA.concept_title} and ${candidateB.concept_title}` },
      { verb: 'COMPRESSION', action: 'Retain path-sensitive distinctions without decorative surplus' },
      { verb: 'COUPLING', action: 'Bind human coordinates into mutually consequential pairs' },
      { verb: 'TRANSITION', action: 'Shift projection into the declared medium and preserve assigned invariants' },
      { verb: 'STABILIZATION', action: 'Anchor the form with inspectable boundaries and human closure' }
    ].map(directive => ({ ...directive, status: 'DIRECTIVE_ISSUED' }))
  };

  // 4. REFRACT (Controlled Counterfactual Variant)
  const defaultRefractiveProfiles = {
    PHASONIC_COUNTERPOINT: {
      mutated_parameter: 'temporal_revelation_order',
      mutation_description: 'Reverses the sequence: reveals path divergence first, and shared endpoint alibi second.',
      formal_consequence: 'Changes the work from an exposure of institutional erasure into a study of inevitable convergence.',
      material_difference: 'The viewer witnesses the divergence before discovering they were destined for the same door.',
      instruction_trace: 'Choreograph the trajectory so the observer witnesses divergence before discovering the shared endpoint.'
    },
    CARO_INSTITUTIONAL_RECONSTRUCTION: {
      mutated_parameter: 'administrative_friction_inversion',
      mutation_description: 'Inverts the vantage point from sovereign bureaucratic gatekeeper to the affected citizen traversing the corridor.',
      formal_consequence: 'Shifts from documenting administrative machinery to measuring the human exhaustion of delay.',
      material_difference: 'The composition is framed through the citizen waiting room rather than the executive drafting chamber.',
      instruction_trace: 'Reconstruct the physical and procedural friction from the standpoint of the delayed applicant.'
    },
    BUTLER_PERFORMATIVE_ITERATION: {
      mutated_parameter: 'citational_conformity',
      mutation_description: 'Shifts from compliant ritual repetition to subversive slippage across iterations.',
      formal_consequence: 'Discloses the fragility of sovereign norms through imperfect mimicry.',
      material_difference: 'Iterative copies introduce uncontrollable variance that destabilizes the original authority.',
      instruction_trace: 'Structure each repetition to amplify marginal variance against the declared norm.'
    },
    SEDGWICK_REPARATIVE_TEXTURE: {
      mutated_parameter: 'hermeneutic_posture',
      mutation_description: 'Shifts from paranoid exposure of sovereign harm to paratactic affective survival.',
      formal_consequence: 'Gathers discarded textures and communal practices beside the official ledger.',
      material_difference: 'Replaces forensic prosecution of the censor with an inhabitable shelter of shared memory.',
      instruction_trace: 'Assemble unofficial communal survival fragments in side-by-side parataxis with the sovereign decree.'
    },
    DIALECTICAL_TENSION: {
      mutated_parameter: 'polyphonic_hierarchy',
      mutation_description: 'Inverts the dominant and counter-melody lines without allowing synthesis.',
      formal_consequence: 'Forces the audience to sustain contradictory claims simultaneously.',
      material_difference: 'Elevates the suppressed counter-premise into structural dominance while preserving the interval.',
      instruction_trace: 'Counter-pose thesis and antithesis without resolving them into a harmonious third term.'
    }
  };

  const primaryInst = commission.instruments[0] || 'PHASONIC_COUNTERPOINT';
  const study = commission.operation_study;
  const defaultProfile = candidateA.study_axis ? {
    mutated_parameter: 'grouping_axis',
    mutation_description: `Group by ${candidateB.study_axis} after grouping by ${candidateA.study_axis}.`,
    formal_consequence: study.reassigned_duties
      ? `${study.reassigned_duties.length} duties change hands. ${study.comparison}` : study.comparison,
    material_difference: study.rendering_changed ? 'The rendered groups differ.' : 'The rendered groups coincide.',
    instruction_trace: 'Inspect the two internal renderings and retain, change or decline either grouping.'
  } : defaultRefractiveProfiles[primaryInst] || defaultRefractiveProfiles.PHASONIC_COUNTERPOINT;

  const rawParams = commission.refractive_parameters || {};
  const mutatedParameter = String(rawParams.mutated_parameter || Object.keys(rawParams)[0] || defaultProfile.mutated_parameter);
  const mutationDescription = String(rawParams.mutation_description || rawParams[mutatedParameter] || defaultProfile.mutation_description);
  const formalConsequence = String(rawParams.formal_consequence || defaultProfile.formal_consequence);
  const materialDifference = String(rawParams.material_difference || defaultProfile.material_difference);
  const instructionTrace = String(rawParams.instruction_trace || defaultProfile.instruction_trace);

  const refractiveVariant = {
    id: `${commission.commission_id}-REFRACT-01`,
    governing_instrument: commission.instruments[1] || commission.instruments[0],
    mutated_parameter: mutatedParameter,
    mutation_description: mutationDescription,
    formal_consequence: formalConsequence,
    material_difference: materialDifference,
    instruction_trace: instructionTrace,
    status: 'INTERNAL_COMPARATIVE_DESIGN_STUDY_NOT_A_DELIVERABLE'
  };

  // 5. COMPARE (What survived, what changed, open decisions)
  const candidateEvaluations = candidates.map((cand, idx) => {
    const candId = cand.candidate_id || cand.id || `CANDIDATE_${String.fromCharCode(65 + idx)}`;
    const instId = cand.governing_instrument || commission.instruments[idx] || commission.instruments[0];
    const isPrimary = idx === 0;

    if (cand.study_axis) {
      return { candidate_id: candId, concept_title: cand.concept_title, governing_instrument: instId,
        status: 'INTERNAL_FRAGMENT_STUDY', evaluation_nature: 'COMPUTED_ON_SUPPLIED_MATERIAL',
        formal_proposition: cand.formal_proposition, distinctive_formal_mechanism: cand.study_axis,
        structural_mechanisms: cand.structural_mechanisms, seed_anchor_terms: [],
        counterfactual_consequence: commission.operation_study.comparison,
        divergence_vector: commission.operation_study.comparison,
        trade_offs: { gains: 'Available for performer inspection', sacrifices: 'Reader effect awaits observation' } };
    }

    let distinctiveMechanism = '';
    let tradeOffGains = '';
    let tradeOffSacrifices = '';
    let divergenceVector = '';

    if (instId === 'PHASONIC_COUNTERPOINT') {
      distinctiveMechanism = 'Quasiperiodic spatial/syntactic modulation against a periodic baseline (ratio phi ≈ 1.618) generating bounded irrational displacement without structural collapse';
      tradeOffGains = 'Mathematical reproducibility, high geometric/typographic precision, rigorous dual-domain coupling (spatial lattice and clause syntax)';
      tradeOffSacrifices = 'Sacrifices affective warmth, personal psychological interiority, and informal colloquial improvisation in favor of structural austerity';
      divergenceVector = 'QUASIPERIODIC_STRAIN_OVER_PERIODIC_ORDER';
    } else if (instId === 'CARO_INSTITUTIONAL_RECONSTRUCTION') {
      distinctiveMechanism = 'Procedural clearance latency (T_clearance = mu * latency) and progressive document omission (lambda) materializing administrative friction and archival resistance';
      tradeOffGains = 'Visceral institutional realism, measurable procedural resistance, authentic documentation of power differentials and archival suppression';
      tradeOffSacrifices = 'Sacrifices immediate spatial transit and rapid aesthetic consumption for administrative exhaustion and opacity';
      divergenceVector = 'PROCEDURAL_FRICTION_OVER_IMMEDIATE_TRANSIT';
    } else if (instId === 'BUTLER_PERFORMATIVE_ITERATION') {
      distinctiveMechanism = 'Ritualized citational reiteration with logarithmic typographic slippage (kerning = epsilon * ln(1+n)) subverting authoritative sovereign decrees across successive iterations';
      tradeOffGains = 'Temporal cadence of ritual, performative subversion of normative decrees, non-essentialist dynamic agency through iterative accumulation';
      tradeOffSacrifices = 'Sacrifices static formal symmetry and timeless permanence for temporal drift, progressive destabilization, and cumulative variance';
      divergenceVector = 'CITATIONAL_SLIPPAGE_OVER_STATIC_NORM';
    } else if (instId === 'SEDGWICK_REPARATIVE_TEXTURE') {
      distinctiveMechanism = 'Paratactic spatial beside-ness (delta) and tactile/sensory fragments gathered beside official ledgers, prioritizing communal care and affective survival';
      tradeOffGains = 'Protective shelter, affective survival, rich tactile/textural granularity, non-persecutory spatial arrangement';
      tradeOffSacrifices = 'Sacrifices forensic accountability, legalistic prosecution, and diagnostic exposure of the censor in favor of reparative assembly';
      divergenceVector = 'AFFECTIVE_SHELTER_OVER_FORENSIC_PROSECUTION';
    } else if (instId === 'DIALECTICAL_TENSION') {
      distinctiveMechanism = 'Sustained polyphonic interval and unresolvable contrapuntal opposition between conflicting claims without forced synthesis or harmonic compromise';
      tradeOffGains = 'Polyphonic plurality, preservation of genuine ideological contradiction, resistance to false ideological or aesthetic consensus';
      tradeOffSacrifices = 'Sacrifices harmonic resolution, unified singular narrative clarity, and comfortable closure';
      divergenceVector = 'POLYPHONIC_CONTRAPUNTALISM_OVER_SYNTHESIS';
    } else {
      distinctiveMechanism = Array.isArray(cand.structural_mechanisms) && cand.structural_mechanisms[0]
        ? cand.structural_mechanisms.join('; ')
        : (cand.structural_mechanism || 'Operative formal generative grammar modulating seed parameters');
      tradeOffGains = 'Custom domain specialization matching author-specified proposal';
      tradeOffSacrifices = 'Requires bespoke calibration outside canonical specialist grammar';
      divergenceVector = 'AUTHOR_DECLARED_STRUCTURAL_DEVIATION';
    }

    let counterfactualConsequence = '';
    if (isPrimary) {
      counterfactualConsequence = `Serves as primary materialization anchor; intellectual seed is experienced through ${instId} formal grammar and immediate sensory staging.`;
    } else {
      const primaryInstId = candidates[0].governing_instrument;
      counterfactualConsequence = `If selected over Candidate A (${primaryInstId}): shifts core experience from ${primaryInstId} to ${instId}, relocating consequence along the axis of ${divergenceVector}.`;
    }

    return {
      candidate_id: candId,
      concept_title: cand.concept_title,
      governing_instrument: instId,
      status: 'COMPARATIVE_DESIGN_HEURISTIC_CANDIDATE',
      evaluation_nature: 'HEURISTIC_COMPARATIVE_ANALYSIS_NOT_INDEPENDENT_EXECUTION',
      formal_proposition: cand.formal_proposition,
      distinctive_formal_mechanism: distinctiveMechanism,
      trade_offs: {
        gains: tradeOffGains,
        sacrifices: tradeOffSacrifices
      },
      counterfactual_consequence: counterfactualConsequence,
      divergence_vector: divergenceVector,
      structural_mechanisms: cand.structural_mechanisms || [],
      seed_anchor_terms: cand.seed_anchor_terms || []
    };
  });

  const comparativeAnalysis = {
    shared_invariants: [
      `The core intellectual seed ("${commission.seed}") is held invariant across internal design alternatives`,
      `Internal studies inhabit the declared medium: ${commission.medium}`,
      'No scalar utility score or automatic aesthetic crown is applied'
    ],
    divergent_qualities: [
      ...candidates.map((c, i) => `Candidate ${String.fromCharCode(65 + i)} (${c.concept_title}): ${c.governing_instrument} — ${c.formal_proposition}`),
      `Refractive Variant mutates [${mutatedParameter}]: ${formalConsequence}`
    ],
    candidate_evaluations: candidateEvaluations,
    evaluation_type: 'COMPARATIVE_DESIGN_HEURISTIC_INVENTORY',
    governing_interaction_topology: {
      spatial_interpolation: 'CONTINUOUS_MANIFOLD_WHERE_REQUIRED',
      grammatical_state_transitions: 'DISCRETE_STATE_PERMUTATIONS',
      motion_policy: 'USER_CONTROLLED_STILL_STATE_UNDER_REDUCED_MOTION',
      mobile_legibility_profile: {
        minimum_telemetry_font_px: 12,
        minimum_hit_target_px: 44,
        viewport_stack_boundary_px: 480
      }
    },
    open_aesthetic_questions: [
      `Does the materialization of [${mutatedParameter}] successfully alter the observer's understanding of the seed?`,
      'Which counterfactual insights improve the commissioned work without creating unauthorized outputs?'
    ]
  };

  // 6. INSTRUMENT PROVENANCE & CAUSAL CONTRACT LEDGER
  const analysis = analyzeSeedSemantics(commission.seed);
  const instrumentProvenance = commission.instruments.map(instId => {
    const inst = AVAILABLE_INSTRUMENTS[instId];
    const causalContract = buildInstrumentCausalContract(inst.id, commission.medium, analysis.salient_keywords, options);
    let contrib = 'Supplied formal generative grammar';
    if (inst.id === 'PHASONIC_COUNTERPOINT') {
      contrib = 'Supplied D₃ periodic scaffold, φ quasiperiodic detour equations, and interference field';
    } else if (inst.id === 'CARO_INSTITUTIONAL_RECONSTRUCTION') {
      contrib = 'Supplied procedural friction, statutory cross-referencing, and corridor resistance';
    } else if (inst.id === 'BUTLER_PERFORMATIVE_ITERATION') {
      contrib = 'Supplied ritualized citational reiteration and subversive slippage across repetitions';
    } else if (inst.id === 'SEDGWICK_REPARATIVE_TEXTURE') {
      contrib = 'Supplied paratactic beside-ness, textural granularity, and affective survival';
    } else if (inst.id === 'DIALECTICAL_TENSION') {
      contrib = 'Supplied polyphonic contrapuntal resistance and non-synthesizing tension';
    }
    return {
      instrument_id: inst.id,
      lineage: inst.lineage,
      material_contribution: contrib,
      participation_scope: 'CONDUCTOR_GRAMMAR_AND_DIRECTIVE',
      witnessed_artistic_consequence: null,
      causal_contract: causalContract
    };
  });

  // 7. SCIENTIFIC COMPANION AUDIT (Optional & Advisory - R01)
  let scientificAuditReceipt = null;
  if (commission.scientific_audit_requested) {
    try {
      const auditRev = options.source_revision || resolveCurrentSourceRevision();
      const auditRoles = Array.isArray(commission.audit_roles) && commission.audit_roles.length > 0
        ? commission.audit_roles
        : (commission.mathematical_premise ? ['PEDAGOGUE', 'APERTURE', 'ATLAS'] : ['PEDAGOGUE', 'APERTURE']);

      const auditDomainInputs = { ...(commission.audit_domain_inputs || commission.domain_inputs || {}) };
      if ((commission.mathematical_premise || auditRoles.includes('ATLAS')) && !auditDomainInputs.ATLAS) {
        const prem = commission.mathematical_premise || {};
        const trajA = prem.trajectoryA || candidates[0]?.trajectory || {
          endpoint: candidates[0]?.endpoint || 'REST_CUSTODY_ORIGIN',
          winding: candidates[0]?.winding ?? 0
        };
        const trajB = prem.trajectoryB || candidates[1]?.trajectory || {
          endpoint: candidates[1]?.endpoint || 'REST_CUSTODY_ORIGIN',
          winding: candidates[1]?.winding ?? 0
        };
        auditDomainInputs.ATLAS = {
          trajectoryA: trajA,
          trajectoryB: trajB,
          mathematical_operation: prem.operation || prem.capability_id || 'A-01',
          input: prem.problem || prem.input || { seed: commission.seed }
        };
        if (prem.relation_entry) {
          auditDomainInputs.ATLAS.relation_entry = prem.relation_entry;
        }
        if (prem.relation_identity || (candidates[0]?.lattice_path && candidates[1]?.lattice_path)) {
          auditDomainInputs.ATLAS.relation_identity = prem.relation_identity || {
            left_custody: candidates[0].lattice_path,
            right_custody: candidates[1].lattice_path
          };
        }
      }

      const auditResult = await runDollhouseSkillAudit({
        source_revision: auditRev,
        task_scope: `DOLLHOUSE_DESIGN_ADVISORY_${commission.commission_id}`,
        roles: auditRoles,
        include_orchestrator: true,
        evidence_class: options.evidence_class || 'SYNTHETIC_TEST_FIXTURE',
        evidence_references: ['app/engine/dollhouse-design-conductor.js'],
        domain_inputs: auditDomainInputs
      });
      const auditSummary = projectDollhouseAuditSummary(auditResult.machine_receipt);
      const apertureFinding = (auditResult.machine_receipt?.specialist_findings || []).find(f => f.role === 'APERTURE') || null;
      const apertureCallability = auditDomainInputs.APERTURE
        ? 'CALLED_VIA_SCIENTIFIC_AUDIT_DOMAIN_INPUT'
        : (auditRoles.includes('APERTURE')
          ? 'ROLE_REQUESTED_WITHOUT_APERTURE_DOMAIN_INPUT'
          : 'DEPENDENCY_CLOSURE_ONLY_NOT_INVOKED');
      scientificAuditReceipt = {
        ...auditSummary,
        disposition: auditSummary.primary_decision,
        decision: auditSummary.primary_decision,
        exit_code: auditResult.exit_code,
        roles_requested: auditResult.machine_receipt?.roles_requested || auditRoles,
        roles_executed: auditResult.machine_receipt?.roles_executed || [],
        active_roles: auditResult.machine_receipt?.orchestrator?.active_roles || auditResult.machine_receipt?.roles_executed || [],
        aperture_inheritance: {
          historical_instrument_lineage: AVAILABLE_INSTRUMENTS.PHASONIC_COUNTERPOINT.lineage,
          active_scientific_audit_capability_version: DESIGN_APERTURE_INHERITANCE_BOUNDARY.active_scientific_audit_capability_version,
          native_design_aperture_callability: apertureCallability,
          auto_synthesized_aperture_input: false,
          aperture_verdict: apertureFinding?.verdict ?? null,
          aperture_status: apertureFinding?.status ?? null,
          aperture_operations_invoked: apertureFinding?.extensions
            ? Object.keys(apertureFinding.extensions).filter(k => k !== 'aperture_adjudication')
            : []
        },
        ...(admission ? {
          operation: {
            operation_id: admission.operation_id, decisions: admission.decisions, blockers: admission.blockers
          }
        } : {}),
        summary: 'Scientific companion completed bounded advisory audit of design components.'
      };
    } catch (err) {
      scientificAuditReceipt = {
        disposition: 'AUDIT_UNAVAILABLE',
        decision: 'AUDIT_UNAVAILABLE',
        primary_decision: 'NOT_RUN',
        overall_decision: 'AUDIT_UNAVAILABLE',
        exit_code: 1,
        error: String(err && err.message || err)
      };
    }
  }

  // 8. COMPILE FINAL RETURN RECEIPT
  const hasBindingHold = resolvedReferences.some(ref => ref.provisional_binding_gap === true);
  const commissionHeld = Boolean(admission && admission.status !== 'PERMITTED');
  const isProvisional = hasBindingHold || commissionHeld;
  const returnReceipt = {
    schema: DOLLHOUSE_DESIGN_SCHEMA,
    version: DOLLHOUSE_DESIGN_VERSION,
    commission_id: commission.commission_id,
    commission_digest: commission.commission_digest,
    ...(isProvisional ? {
      provisional: true,
      endorsement_status: 'HELD',
      ...(hasBindingHold ? { provisional_binding_gap: true } : {})
    } : {}),
    ...(commission.source_seed_digest ? { source_seed_digest: commission.source_seed_digest } : {}),
    ...(commission.operation_study ? { operation_study: commission.operation_study } : {}),
    ...(admission ? {
      commission_record: {
        status: admission.status,
        evaluated_action: admission.evaluated_action,
        authorizes_current_operation: admission.authorizes_current_operation,
        current_through_sequence: admission.current_through_sequence,
        lineage_id: admission.version.lineage_id,
        version_id: admission.version.id,
        execution_attempt_id: admission.attempt?.id ?? null,
        operation_id: admission.operation_id,
        decisions: admission.decisions,
        blockers: admission.blockers,
        ...(commissionHeld ? {
          provisional_design_delivered: true,
          operational_endorsement: 'HELD'
        } : {}),
        execution: {
          state: commissionHeld ? 'PROVISIONAL_INSPECTION_DELIVERED' : 'EXECUTED',
          operations: ['CANDIDATES_DERIVED', 'REFRACTION_DIRECTIVE_CONSTRUCTED'],
          attempt_id: admission.attempt?.id ?? null
        },
        selection: {
          mechanism: 'FIRST_SLOT',
          selected: candidateA.id,
          assigned_by: commission.candidate_overrides ? admission.version.design_assigned_by : null,
          formal_consequence: candidateA.medium_consequence
        },
        delivered_edition: admission.edition ?? null,
        witnessed_effects: []
      }
    } : {}),
    seed: commission.seed,
    medium: commission.medium,
    human_coordinates: commission.human_coordinates,
    selected_instruments: commission.instruments,
    instrument_selection: commission.instrument_selection,
    output_contract: {
      requested_deliverables: commission.deliverable_count,
      cardinality_authority: 'OPERATOR_COMMISSION_ONLY',
      default_deliverables: 1,
      candidates_are_internal_scaffolding: true,
      refraction_is_internal_scaffolding: true,
      unrequested_extra_files_or_modes_authorized: false,
      instruction: 'Materialize and return exactly the commissioned number of coherent finished artifacts; do not deliver Candidate B, refraction, receipts, or bonus modes as separate artifacts unless the operator specifically requests them.'
    },
    historical_references: resolvedReferences,
    candidates: candidates,
    primary_materialization: primaryMaterialization,
    refractive_variant: refractiveVariant,
    comparative_analysis: comparativeAnalysis,
    instrument_provenance: instrumentProvenance,
    scientific_companion_audit: scientificAuditReceipt,
    governance: {
      discourse_mode: 'OPEN_FIELD_CREATIVE_SYNTHESIS',
      scientific_proof: false,
      palate_status: 'UNBORN',
      release_authority: false,
      deployment_authority: false,
      human_closure_required: true,
      governing_law: 'Make the unresolved relation productive. Let distinct forms meet without forcing them to merge. Allow the work to discover its medium through consequence.'
    }
  };

  return deepFreeze(returnReceipt);
}
