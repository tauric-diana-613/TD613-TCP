// Cross-workbench AIINT/CI interoperability bridge.
// Connects Authorship/Stemma, Rupture Clocks, Black-Box Observer, Release Firewall,
// Scenario Builder, V3 Planes 1-4, Safe Harbor, TD613 Aperture, and Hush Suite
// without mutating frozen apparatus or claiming external authority.
import { bit, check, partition, range, unique } from './field.js'
import { validate, inspect, strategy, sample } from './foundry.js'
import { admit, study, roots, signatures, trajectory } from './archive.js'
import { transmission } from './transmission.js'
import {
  computeTarjanSCC,
  analyzeContaminatioAndLineage,
  whitenPerCandidateSPD,
  selectDualModeProbes,
  auditThreeRegimeGLS,
} from '../plane1-acquisition.js'
import {
  K1_METRIC_SPECS,
  projectK1Exact,
  compareNormalizedResidualAgainstFloor,
  certifyMahlerFloorExact,
  computeRelationalPathJoinMobius,
  analyzeFourCoordinateQuotient,
} from '../plane2-exact-algebra.js'
import {
  createCounterworldGroundTruth,
  sealOpaqueCounterworldOracle,
  runBlindPosetClassifier,
  scoreBlindMechanismSet,
  analyzeLoschmidtUnlearningWake,
} from '../plane3-blind-tomography.js'
import {
  auditLongitudinalPinch,
  evaluateHarborAndEscalationCoordinates,
  runStage5MultistateModel,
  compileThresholdCell,
  decodeThresholdCell,
  demonstrateThreeErrorCeilingBreak,
} from '../plane4-custody-cells.js'
import {
  runIngressNoninterferenceSuite,
  runP044RegisterInvarianceAssay,
} from '../plane5-exchange-p044.js'
import {
  extractRawPhilologicalRepresentation,
  compareRelationalRepresentations,
  reconstructRawPhilologyDag,
  runRelationalChallengeControls,
  runLoomRelationalChannelAudit,
} from '../../reconstruction-lab/philology-raw-relational.js'
import {
  PHILOLOGICAL_COORDINATES,
  DEV_PERTURBATION_OPERATORS,
  HELD_OUT_NOVEL_PERTURBATIONS,
  DEFAULT_CALIBRATION_CORPUS,
  extractPhilologicalFeatureVector,
  measureFinitePerturbationDisplacement,
  measureSourceResidueSensor,
  evaluateIndependentTransformationUtility,
  runPhilologicalSightSetting,
} from '../../reconstruction-lab/hush-perturbation-bench.js'
import {
  runOpenCandidatePropertyReconstructor,
  evaluateOpenCandidateReconstruction,
  buildOpenCandidateMatchedExperiments,
} from '../../reconstruction-lab/open-candidate-reconstructor.js'
import {
  runAnisotropicVisibilityExperiment,
  runContractionVsErasureExperiment,
} from '../../reconstruction-lab/information-geometry.js'
import {
  runAdversarialEpistemologyBattery,
  runRuptureDiscriminationSuite,
} from '../../reconstruction-lab/intelligence-and-hypotheses.js'
import { runFiniteWorldGuardrailBattery } from '../../reconstruction-lab/finite-worlds.js'
import { runLatifaInquiryReserveSuite } from '../../reconstruction-lab/inquiry-reserve.js'
import {
  verifySalonPacketIntegrity,
  validateSalonPacketStructure,
  auditSalonBlindEligibility,
} from '../../reconstruction-lab/salon-packets.js'
import {
  sealPlayableChallenge,
  lockChallengerGuess,
  revealAndScoreRound,
} from '../salon-round-engine.js'
import { runFullQualificationSuite } from '../../reconstruction-lab/qualification-suite.js'
import { runV21QualificationCampaign } from '../../reconstruction-lab/qualification-suite-v21.js'
import { chooseHarbor, buildLedgerRow, HARBOR_LIBRARY } from '../../harbor.js'
import {
  TD613_APERTURE_VERSION,
  buildTD613ApertureContext,
  selectTD613ApertureDecision,
  selectTD613ApertureHarbor,
  detectTD613ApertureTextPathologies,
} from '../../td613-aperture.js'
import { estimateRegistryDynamics } from '../../aperture-v31-registry-dynamics.js'
import {
  computeFadtFiberBounds,
  evaluateFadtCoordinateRecovery,
  evaluateFadtDiscrepancyIdentity,
} from '../../dollhouse-fadt-reparative-assistance.js'
import { buildSourceResidue, scoreSourceResidue } from '../../hush-source-residue.js'
import { classifySourceSubstrate, buildAuthorshipProtectionPolicy } from '../../hush-authorship-protection.js'
import { auditHushCatchphraseQuarantine } from '../../hush-catchphrase-quarantine.js'
import {
  buildProtectedLiteralLockbox,
  verifyProtectedLiteralLockbox,
  summarizeProtectedLiteralLockbox,
} from '../../hush-protected-literal-lockbox.js'
import {
  extractMaskFeatureVector,
  buildMaskCentroid,
  buildGenericAIBaseline,
  scoreCandidateAgainstMask,
} from '../../hush-stylometric-feature-vector.js'
import {
  scoreCompletionPrior,
  scoreMemoryReturn,
  scoreRevisionPressure,
  scoreClosureAsymmetry,
} from '../../hush-phase14-cognitive-authorship-gate.js'
import { BLIP_SHORTHAND_ONTOLOGY } from '../../vernacular-ontology.js'
import { buildIngestionFrictionAudit } from '../../ingestion-friction.js'
import {
  TARGET_LLM_PROFILES,
  PROBE_LLM_MODES,
  buildWwwHumanSearchQueries,
  buildHumanReconProbePrompt,
} from './forensics.js'

export function tenHistoriesPreset() {
  return validate({
    schema: 'salon.foundry/2',
    title: 'Independent histories (FADT Order Trap)',
    brief: 'Ten worlds, five sensors, four credits. Compare a->b->e->c with a->e->b->c on w0 and w7: identical readings, identical support, identical budget, yet one order separates w0/w7 and the other collides.',
    budget: 4,
    axes: ['x', 'y', 'z'],
    worlds: [
      { name: 'w0', state: [0, 3, 1], weight: 1, edges: [[0, 0]], path: [5, 0, 2] },
      { name: 'w1', state: [0, 3, 1], weight: 1, edges: [[0, 1]], path: [3, 0, 4] },
      { name: 'w2', state: [1, 1, 0], weight: 1, edges: [[1, 0]], path: [0, 4, 3] },
      { name: 'w3', state: [0, 2, 0], weight: 1, edges: [[0, 0]], path: [4, 0, 3] },
      { name: 'w4', state: [2, 2, 1], weight: 1, edges: [[2, 0]], path: [5, 3, 2] },
      { name: 'w5', state: [0, 1, 0], weight: 1, edges: [[0, 1]], path: [3, 2, 4] },
      { name: 'w6', state: [0, 2, 1], weight: 1, edges: [[0, 0]], path: [2, 5, 4] },
      { name: 'w7', state: [1, 0, 0], weight: 1, edges: [[1, 0]], path: [1, 2, 5] },
      { name: 'w8', state: [1, 1, 0], weight: 1, edges: [[1, 0]], path: [5, 3, 2] },
      { name: 'w9', state: [1, 1, 0], weight: 1, edges: [[1, 1]], path: [3, 4, 0] },
    ],
    probes: [
      { id: 'a', title: 'Probe a (edge)', tool: 'Observer', slot: 0, steps: [['edge', 1]], labels: [], cost: 1, quality: 'original', after: '' },
      { id: 'b', title: 'Probe b (y^2 mod 3)', tool: 'Observer', slot: 1, steps: [['power', 2], ['mod', 3]], labels: [], cost: 1, quality: 'original', after: '' },
      { id: 'c', title: 'Probe c (z + last == 2)', tool: 'Observer', slot: 2, steps: [['lag', 1], ['equal', 2]], labels: [], cost: 1, quality: 'original', after: '' },
      { id: 'd', title: 'Probe d (path fold mod 5)', tool: 'Observer', slot: 2, steps: [['fold', 2], ['mod', 5]], labels: [], cost: 2, quality: 'original', after: 'a' },
      { id: 'e', title: 'Probe e (x*y+1 mod 4)', tool: 'Observer', slot: 0, steps: [['mul', 1], ['add', 1], ['mod', 4]], labels: [], cost: 1, quality: 'original', after: '' },
    ],
  })
}

export async function redactionStressTest(privateDocs, candidateText, controls = []) {
  check(Array.isArray(privateDocs) && privateDocs.length > 0, 'Register at least one private or reference document first')
  check(typeof candidateText === 'string' && candidateText.trim().length > 0, 'Enter candidate release text to stress-test')
  const genre = privateDocs.at(-1).genre || 'brief'
  const preparedPriv = []
  let maxEnd = 0
  for (let i = 0; i < privateDocs.length; i++) {
    const d = privateDocs[i]
    const base = d.digest
      ? { ...d, control: false, genre: d.genre || genre }
      : { ...(await admit({ title: d.title || 'Private #' + (i + 1), text: d.text, when: d.when || [i + 1, i + 1], genre: d.genre || genre, scope: 'PRIVATE' })), control: false }
    maxEnd = Math.max(maxEnd, base.when[1])
    preparedPriv.push(base)
  }
  const preparedControls = []
  for (let i = 0; i < controls.length; i++) {
    const c = controls[i]
    const base = c.digest
      ? { ...c, control: true, genre: c.genre || genre }
      : { ...(await admit({ title: c.title || 'Control #' + (i + 1), text: c.text, when: c.when || [0, 0], genre: c.genre || genre, scope: 'PRIVATE' })), control: true }
    preparedControls.push(base)
  }
  const candidate = {
    ...(await admit({ title: 'Candidate Public Release', text: candidateText, when: [maxEnd + 1, maxEnd + 1], genre, scope: 'PRIVATE' })),
    control: false,
  }
  const all = [...preparedControls, ...preparedPriv, candidate]
  const g = study(all, 'PRIVATE', all.length)
  const candIdx = g.docs.length - 1
  const t = transmission(g, candIdx)
  const topRoute = t.paths[0]
  const convergenceRoute = t.paths.find((p) => p.parents.length === 0) ?? null
  const attributed = topRoute && topRoute.parents.length > 0
  const adv = attributed && convergenceRoute ? topRoute.score - convergenceRoute.score : 0

  const rootSignatures = unique(preparedPriv.flatMap((d) => signatures(d.text)))
  const candSignatures = new Set(signatures(candidateText))
  const controlSets = preparedControls.map((c) => new Set(signatures(c.text)))
  const leakingMotifs = rootSignatures
    .filter((f) => candSignatures.has(f))
    .map((f) => {
      const controlHits = controlSets.filter((s) => s.has(f)).length
      const privHits = preparedPriv.filter((d) => signatures(d.text).includes(f)).length
      return { motif: f, controlHits, controlCount: controlSets.length, privHits }
    })
    .filter((x) => !x.controlCount || x.controlHits / x.controlCount < 0.5)
    .sort((a, b) => a.controlHits - b.controlHits || (b.motif.startsWith('formula ') ? 1 : 0) - (a.motif.startsWith('formula ') ? 1 : 0))

  const matchedClauses = topRoute
    ? topRoute.route
        .map((step, clauseIdx) => ({
          clauseIndex: clauseIdx + 1,
          clauseText: t.parts[clauseIdx],
          matchedDoc: step.j >= 0 ? t.titles[step.j] : null,
          score: Number((step.score || 0).toFixed(3)),
          uncommonMotifs: step.shared || [],
        }))
        .filter((r) => r.matchedDoc !== null)
    : []

  const hasFormulaLeak = leakingMotifs.some((m) => m.motif.startsWith('formula ')) || matchedClauses.some((c) => c.uncommonMotifs.some((m) => m.startsWith('equation ')))
  let exposureLevel = 'LOW'
  if ((attributed && adv > 0.25) || hasFormulaLeak || matchedClauses.length >= 2 || leakingMotifs.length >= 8) exposureLevel = 'HIGH'
  else if (attributed || matchedClauses.length >= 1 || leakingMotifs.length >= 2) exposureLevel = 'MODERATE'
  else if (leakingMotifs.length === 0 && matchedClauses.length === 0) exposureLevel = 'UNLINKED_WITHIN_VOCABULARY'

  return {
    exposureLevel,
    attributed,
    topRouteParents: topRoute ? topRoute.parents.map((j) => t.titles[j]) : [],
    topScore: topRoute ? Number(topRoute.score.toFixed(4)) : 0,
    convergenceScore: convergenceRoute ? Number(convergenceRoute.score.toFixed(4)) : null,
    attributionMargin: Number(adv.toFixed(4)),
    matchedClauses,
    leakingMotifs: leakingMotifs.slice(0, 24),
    standing: t.standing,
  }
}

export function auditScenario(caseSpec, events = [], faults = 1, targetAxis = -1) {
  validate(caseSpec)
  check(Number.isInteger(faults) && faults >= 0 && faults <= 3, 'Use 0–3 Byzantine corrupted fault roots')
  const state = inspect(caseSpec, events)
  const ids = state.ids
  const coord = (i) => (targetAxis < 0 ? i : caseSpec.worlds[i].state[targetAxis])
  const trustedProbes = caseSpec.probes.filter((p) => p.quality !== 'closed' && p.quality !== 'suspect' && !state.log.some((e) => e.id === p.id))

  // Build prerequisite chain inside trustedProbes so sample() can evaluate each probe on every surviving world
  const prereqOf = (p) => {
    const chain = []
    let cur = p
    while (cur && cur.after) {
      if (state.log.some((e) => e.id === cur.after)) break
      const par = caseSpec.probes.find((t) => t.id === cur.after)
      if (!par || par.quality === 'closed') return null
      chain.unshift(par)
      cur = par
    }
    return chain
  }

  const probeValues = new Map()
  const activeProbes = []
  for (const p of trustedProbes) {
    const chain = prereqOf(p)
    if (chain === null) continue
    const vals = new Map()
    let validAll = true
    for (const w of ids) {
      try {
        const prefix = [...state.log]
        for (const pre of chain) prefix.push(sample(caseSpec, prefix, pre.id, w))
        vals.set(w, sample(caseSpec, prefix, p.id, w).value)
      } catch {
        validAll = false
        break
      }
    }
    if (validAll) {
      probeValues.set(p.id, vals)
      activeProbes.push(p)
    }
  }

  // 1. Minimal Sufficient Sensor Bases & Minimal Jamming Cuts (ignoring budget, respecting prerequisites)
  const differences = []
  for (const a of ids) {
    for (const b of ids) {
      if (a >= b || coord(a) === coord(b)) continue
      let mask = 0
      activeProbes.forEach((p, k) => {
        if (probeValues.get(p.id).get(a) !== probeValues.get(p.id).get(b)) mask |= 1 << k
      })
      differences.push({ a, b, mask })
    }
  }
  const hasPrereqClosure = (m) =>
    activeProbes.every((p, k) => {
      if (!((m >> k) & 1) || !p.after || state.log.some((e) => e.id === p.after)) return true
      const parentIdx = activeProbes.findIndex((q) => q.id === p.after)
      return parentIdx >= 0 && Boolean((m >> parentIdx) & 1)
    })
  const fullMaskCount = 1 << activeProbes.length
  const covers = []
  for (let m = 0; m < fullMaskCount; m++) {
    if (differences.every((d) => (d.mask & m) !== 0) && hasPrereqClosure(m)) covers.push(m)
  }
  const minimizeMasks = (masks) =>
    masks
      .filter((m) => !masks.some((v) => v !== m && (v & m) === v))
      .map((m) => activeProbes.filter((_, k) => (m >> k) & 1).map((p) => p.id))
  const cutMasks = []
  for (let m = 1; m < fullMaskCount; m++) {
    if (covers.every((c) => (c & m) !== 0)) cutMasks.push(m)
  }
  const alias = differences.find((d) => d.mask === 0)
  const bases = minimizeMasks(covers)
  const cuts = minimizeMasks(cutMasks)

  // 2. Byzantine Corrupted-Root Margin & Collision Witness
  const rootOf = (p) => (p.quality === 'copy' ? p.after : p.id)
  let byzantineMargin = null
  let byzantineCollision = null
  for (let x = 0; x < ids.length; x++) {
    for (let y = x + 1; y < ids.length; y++) {
      const a = ids[x]
      const b = ids[y]
      if (coord(a) === coord(b)) continue
      const diffProbes = activeProbes.filter((p) => probeValues.get(p.id).get(a) !== probeValues.get(p.id).get(b))
      const distinctRoots = unique(diffProbes.map(rootOf))
      const slack = distinctRoots.length - 2 * faults
      if (byzantineMargin === null || slack < byzantineMargin) byzantineMargin = slack
      if (slack <= 0 && !byzantineCollision) {
        const blameA = distinctRoots.slice(0, faults)
        const blameB = distinctRoots.slice(faults)
        byzantineCollision = {
          pair: [a, b],
          names: [caseSpec.worlds[a].name, caseSpec.worlds[b].name],
          rootsBlamedByFirst: blameA,
          rootsBlamedBySecond: blameB,
        }
      }
    }
  }

  // 3. FADT Order-Dependence / Quotient-Erasure Probe (bounded BFS for lag cases)
  const hasLag = caseSpec.probes.some((p) => p.steps.some((st) => st[0] === 'lag'))
  let orderTrap = null
  if (hasLag) {
    const startStrategy = strategy(caseSpec, events, targetAxis)
    const queue = [state.log]
    const buckets = new Map()
    const seenOrders = new Set()
    let explored = 0
    while (queue.length && explored < 1400) {
      const curLog = queue.shift()
      const seqKey = curLog.map((e) => e.id + '=' + e.value).join(',')
      if (seenOrders.has(seqKey)) continue
      seenOrders.add(seqKey)
      explored++
      const s = inspect(caseSpec, curLog)
      const opt = strategy(caseSpec, curLog, targetAxis)
      const bucketKey = [
        curLog
          .map((e) => e.id + '=' + e.value)
          .sort()
          .join(','),
        s.ids.join('.'),
        s.left,
      ].join('|')
      if (!buckets.has(bucketKey)) buckets.set(bucketKey, [])
      const group = buckets.get(bucketKey)
      for (const prev of group) {
        if (prev.opt.worst !== opt.worst) {
          const good = prev.opt.worst < opt.worst ? prev : { seq: curLog, s, opt }
          const bad = prev.opt.worst < opt.worst ? { seq: curLog, s, opt } : prev
          orderTrap = {
            detected: true,
            solvableOrder: good.seq.map((e) => e.id + '=' + e.value).join(' -> '),
            unsolvableOrder: bad.seq.map((e) => e.id + '=' + e.value).join(' -> '),
            sharedSupport: s.ids.map((i) => caseSpec.worlds[i].name),
            sharedBudgetLeft: s.left,
            solvableWorst: good.opt.worst,
            collidedWorst: bad.opt.worst,
          }
          break
        }
      }
      if (orderTrap) break
      group.push({ seq: curLog, s, opt })
      for (const item of s.menu) {
        if (item.p.quality === 'suspect') continue
        for (const [val] of item.groups) {
          queue.push([...curLog, { id: item.p.id, value: val }])
        }
      }
    }
    if (!orderTrap) {
      orderTrap = { detected: false, rootWorst: startStrategy.worst, exploredPrefixes: explored }
    }
  }

  return {
    survivingCount: ids.length,
    aliasPair: alias ? [alias.a, alias.b] : null,
    bases,
    cuts,
    byzantineFaults: faults,
    byzantineMargin,
    byzantineCollision,
    hasLag,
    orderTrap,
  }
}

export function editionsToClockLadder(docs) {
  check(Array.isArray(docs) && docs.length > 0, 'Register at least one dated edition first')
  const sorted = [...docs].sort((a, b) => a.when[0] - b.when[0] || a.when[1] - b.when[1])
  const rows = sorted.map((d, idx) => {
    const t0 = d.when[0]
    const t1 = d.when[1]
    const spanLen = Math.max(1, t1 - t0)
    const isPublic = d.scope === 'WWW'
    const closure = isPublic ? 0.5 : 0.35
    return {
      event: [t0, t0],
      op: [t0, t0],
      inst: [t1, t1],
      faithful: [t1 + 1, null],
      pds: isPublic ? [t0, t1] : null,
      ire: isPublic ? [t1 + 2, t1 + 3] : null,
      observation: [t1 + idx * 0.01 + 1, t1 + idx * 0.01 + 1],
      closure,
      variance: 0.12,
      influence: 0.7,
      window: Math.max(1.2, spanLen + 1),
      condition: d.genre || 'document-series',
    }
  })
  // Validate strictly before handing off
  trajectory(rows)
  return rows
}

export function foundryToReleaseRows(caseSpec, secretAxis = 0, useAxis = Math.min(1, caseSpec.axes.length - 1)) {
  validate(caseSpec)
  const worlds = caseSpec.worlds
  const probeCols = caseSpec.probes.filter((p) => p.quality !== 'closed').slice(0, 5)
  const cols = Math.min(5, Math.max(2, probeCols.length))
  const buildX = (w, i) => {
    const x = []
    for (let j = 0; j < cols; j++) {
      if (j < probeCols.length) {
        let v = 0
        try {
          const chain = []
          let cur = probeCols[j]
          while (cur && cur.after) {
            const par = caseSpec.probes.find((t) => t.id === cur.after)
            if (!par) break
            chain.unshift(par)
            cur = par
          }
          const evs = []
          for (const p of chain) evs.push(sample(caseSpec, evs, p.id, i))
          v = sample(caseSpec, evs, probeCols[j].id, i).value ? 1 : 0
        } catch {
          v = bit(w.state[probeCols[j].slot] ?? i, 0)
        }
        x.push(v)
      } else {
        x.push(bit(i, j))
      }
    }
    return x
  }
  const baseRows = worlds.map((w, i) => ({
    x: buildX(w, i),
    use: w.state[useAxis] > 0 ? 1 : 0,
    hidden: w.state[secretAxis] > 0 ? 1 : 0,
  }))
  // Ensure arena.js releaseSearch bounds (training >= 4, held >= 1, total <= 512, distinct string IDs)
  const training = []
  while (training.length < Math.max(4, baseRows.length)) {
    const src = baseRows[training.length % baseRows.length]
    training.push({ id: 'train_' + training.length, ...src })
  }
  const held = baseRows.map((src, idx) => ({ id: 'held_' + idx, ...src }))
  return {
    training,
    held,
    columnNames: probeCols.slice(0, cols).map((p) => p.id),
    secretAxisName: caseSpec.axes[secretAxis],
    useAxisName: caseSpec.axes[useAxis],
  }
}

export function observerToFoundryCase(observerResult, probes) {
  check(observerResult && Array.isArray(observerResult.classes) && observerResult.classes.length >= 2, 'Need at least two surviving model classes to export into Scenario Builder')
  const classes = observerResult.classes.slice(0, 16)
  const probeList = (probes || []).slice(0, 6)
  check(probeList.length >= 1, 'Provide at least one proposed probe in Observer')
  // Map each probe's distinct float forecasts (cluster within 1e-9) to clean small integers 0..k
  const distinctPerProbe = probeList.map((_, k) => {
    const vals = []
    for (const c of classes) {
      const v = c.forecast[k]
      if (!vals.some((u) => Math.abs(u - v) <= 1e-9)) vals.push(v)
    }
    return vals.sort((a, b) => a - b)
  })
  const worlds = classes.map((c, idx) => ({
    name: 'M' + (idx + 1) + ' (' + String(c.aliases[0] || 'class').slice(0, 18) + ')',
    state: probeList.map((_, k) => {
      const vals = distinctPerProbe[k]
      const v = c.forecast[k]
      return Math.max(0, vals.findIndex((u) => Math.abs(u - v) <= 1e-9))
    }),
    weight: 1,
    edges: [[idx, 0]],
    path: [idx % 8],
  }))
  const axes = probeList.map((p, k) => 'probe_' + k + '_x' + String(p.x).replace('-', 'm'))
  const caseProbes = probeList.map((p, k) => ({
    id: 'q' + k,
    title: 'Probe x=' + p.x + ' (r=' + p.sensor + ', t=' + p.clock + ')',
    tool: 'Observer',
    slot: k,
    steps: [],
    labels: [],
    cost: 1,
    quality: 'original',
    after: '',
  }))
  return validate({
    schema: 'salon.foundry/2',
    title: 'Observer Model-Class Separation',
    brief: 'Compiled from surviving Black-Box Observer classes. Find which probe sequence separates competing hidden mechanisms.',
    budget: Math.min(7, Math.max(2, probeList.length)),
    axes,
    worlds,
    probes: caseProbes,
  })
}

// ============================================================================
// V3 Planes 1 / 3 / 4 Interoperability Bridges
// ============================================================================

/**
 * Plane 1 Citogenesis / Contaminatio Audit over live Authorship study output.
 * Extracts directed stemmatic parent edges + bidirectional high-overlap echo edges,
 * then runs exact Tarjan SCC condensation and effective-independent-source n_eff / N.
 */
export async function auditCitogenesisSCC(studyResult) {
  check(studyResult && Array.isArray(studyResult.docs) && studyResult.docs.length > 0, 'Register at least one document for citogenesis audit')
  const docs = studyResult.docs
  const nodes = studyResult.nodes || []
  const rootGroups = studyResult.roots?.groups || []
  const groupOf = new Map()
  rootGroups.forEach((grp, gid) => grp.forEach((idx) => groupOf.set(idx, `CLUSTER_${gid + 1}`)))

  const edges = []
  const edgeKeys = new Set()
  const addEdge = (u, v) => {
    if (u === v) return
    const k = `${u}->${v}`
    if (!edgeKeys.has(k)) {
      edgeKeys.add(k)
      edges.push({ from: u, to: v })
    }
  }

  // Stemmatic parent -> child edges
  nodes.forEach((n, childIdx) => {
    const childId = `D${childIdx}:${docs[childIdx]?.title || childIdx}`
    const bestPath = n?.paths?.[0]
    if (bestPath && Array.isArray(bestPath.from)) {
      for (const pIdx of bestPath.from) {
        const parentId = `D${pIdx}:${docs[pIdx]?.title || pIdx}`
        addEdge(parentId, childId)
      }
    }
    // Unordered overlapping-interval echo links become mutual edges (contaminatio cycle risk)
    for (const peerIdx of n?.unordered || []) {
      const peerId = `D${peerIdx}:${docs[peerIdx]?.title || peerIdx}`
      if (groupOf.get(childIdx) && groupOf.get(childIdx) === groupOf.get(peerIdx)) {
        addEdge(childId, peerId)
        addEdge(peerId, childId)
      }
    }
  })

  // Text-overlap cluster links (mutual echo loop when two docs share same root cluster & overlapping time)
  for (const grp of rootGroups) {
    if (grp.length >= 2) {
      for (let i = 0; i < grp.length; i++) {
        for (let j = i + 1; j < grp.length; j++) {
          const a = grp[i], b = grp[j]
          const overlapTime = !(docs[a].when[1] < docs[b].when[0] || docs[b].when[1] < docs[a].when[0])
          const idA = `D${a}:${docs[a]?.title || a}`
          const idB = `D${b}:${docs[b]?.title || b}`
          if (overlapTime) {
            addEdge(idA, idB)
            addEdge(idB, idA)
          } else if (docs[a].when[0] <= docs[b].when[0]) {
            addEdge(idA, idB)
          } else {
            addEdge(idB, idA)
          }
        }
      }
    }
  }

  const p1Docs = docs.map((d, i) => ({
    id: `D${i}:${d.title || i}`,
    origin_lineage_id: groupOf.get(i) || `ROOT_${i}`,
    channel: d.scope || 'PRIVATE',
    is_reference: d.control === true,
  }))
  const ir = await analyzeContaminatioAndLineage(p1Docs, edges)
  const sccs = ir.payload.scc_analysis.non_trivial_contaminatio_sccs
  return {
    rawCount: ir.payload.raw_count,
    nEff: ir.payload.n_eff,
    lineageIndependenceRatio: ir.payload.lineage_independence_ratio,
    isAcyclicDag: ir.payload.scc_analysis.is_acyclic_dag,
    contaminatioSCCs: sccs,
    patientZeroStanding: sccs.length > 0
      ? 'Circular Co-Generative Loop → Patient-Zero Attribution Abstained'
      : 'Acyclic DAG · Root Chronology Admissible',
    edgeCount: edges.length,
    clusters: ir.payload.cluster_summary,
    ir,
  }
}

/**
 * Plane 4 Cross-Surface Longitudinal Pinch Audit over active Case Desk documents.
 * Tests whether individual signature surfaces preserve k >= 2 anonymity while their
 * joint intersection collapses to |F_joint| = 1 (pinch collapse) against a candidate release.
 */
export async function runCasePinchAudit(docs, candidateText, controls = [], kFloor = 2) {
  const nonCtrl = (docs || []).filter((d) => !d.control)
  check(nonCtrl.length >= 2, 'Register at least 2 non-control documents to audit cross-surface pinch')
  check(typeof candidateText === 'string' && candidateText.trim().length > 0, 'Provide candidate release text to audit cross-surface pinch')
  const ctrlSigs = new Set((controls || []).flatMap((c) => signatures(c.text || '')))
  const states = nonCtrl.map((d, i) => `D${i + 1}:${String(d.title || 'Doc').slice(0, 28).replace(/[\s·\-–—/]+$/, '')}`)
  const docSigs = nonCtrl.map((d) => new Set(signatures(d.text || '').filter((s) => !ctrlSigs.has(s))))
  const candSigs = signatures(candidateText).filter((s) => !ctrlSigs.has(s))

  const families = [
    { id: 'Formula Skeletons', match: (s) => s.startsWith('formula ') },
    { id: 'Skip-Arc Relations', match: (s) => s.startsWith('skip ') },
    { id: 'Syntax / Function Proxies', match: (s) => s.startsWith('syntax ') || s.startsWith('word ') },
    { id: '3-Gram & Cadence Surface', match: (s) => !s.startsWith('formula ') && !s.startsWith('skip ') && !s.startsWith('syntax ') && !s.startsWith('word ') },
  ]

  const releases = []
  for (const fam of families) {
    const candFam = candSigs.filter(fam.match)
    if (!candFam.length) continue
    const projectionMap = {}
    nonCtrl.forEach((_, idx) => {
      const hit = candFam.some((sig) => docSigs[idx].has(sig))
      projectionMap[states[idx]] = hit ? 'MATCH' : 'MISS'
    })
    // Include surface if candidate actually matches at least one document in this family
    if (Object.values(projectionMap).includes('MATCH')) {
      releases.push({
        surfaceId: fam.id,
        projectionMap,
        observedToken: 'MATCH',
      })
    }
  }

  if (!releases.length) {
    return {
      empty: true,
      kFloor,
      pinchCollapse: false,
      jointSize: nonCtrl.length,
      jointMembers: states,
      marginalFibers: [],
      note: 'Zero non-boilerplate structural surfaces matched the candidate text across the corpus.',
    }
  }

  const ir = await auditLongitudinalPinch({ states, releases, kFloor })
  return {
    empty: false,
    kFloor,
    allMarginalsPass: ir.payload.boolean_compatibility.all_marginals_pass,
    pinchCollapse: ir.payload.cardinality_multiplicity.pinch_collapse,
    alibiIncompatibility: ir.payload.boolean_compatibility.alibi_incompatibility,
    jointSize: ir.payload.cardinality_multiplicity.joint_fiber_size,
    jointMembers: ir.payload.cardinality_multiplicity.joint_members,
    marginalFibers: ir.payload.cardinality_multiplicity.marginal_fibers,
    ir,
  }
}

/**
 * Plane 4 Stage-5 Competing-Risks Survival & Harbor-vs-Recapture Coordinates
 * calibrated directly from a live Rupture Clocks trajectory.
 */
export async function runCaseStage5Forecast(trajectoryRows, opts = {}) {
  const rows = Array.isArray(trajectoryRows) ? trajectoryRows : []
  const last = rows.at(-1)
  const beaconCount = rows.filter((r) => r.beacon === true).length
  const openRatio = rows.length ? rows.filter((r) => r.rupture === true).length / rows.length : 0.5
  const zoneHit = rows.some((r) => r.zone === true)
  const chi = Number.isFinite(opts.chi) ? opts.chi : (zoneHit ? 0.62 : 0.28)
  const deltaObs = Number.isFinite(opts.deltaObs) ? opts.deltaObs : Math.min(0.95, 0.35 + openRatio * 0.5)
  const persistence = Number.isFinite(opts.persistence) ? opts.persistence : Math.min(1, beaconCount / Math.max(1, rows.length) + (last?.run >= 3 ? 0.3 : 0))

  const harborIR = await evaluateHarborAndEscalationCoordinates({
    deltaObs,
    etaN: opts.etaN ?? 0.09,
    sigma: opts.sigma ?? 0.06,
    gamma: opts.gamma ?? 0.25,
    chi,
    beta: opts.beta ?? 0.72,
    rho: opts.rho ?? 0.2,
    persistence,
    activeSigma: opts.activeSigma ?? true,
  })

  const stage5IR = await runStage5MultistateModel({
    strategyId: opts.strategyId ?? 'SAC_PLUS_S3_FLIP',
    preCommittedSAC: opts.preCommittedSAC ?? true,
    flipOnS3: opts.flipOnS3 ?? true,
    dualTriggerCorroboration: opts.dualTriggerCorroboration ?? false,
    horizonT: opts.horizonT ?? 10.0,
    nTrajectories: opts.nTrajectories ?? 1200,
    seed: opts.seed ?? 6132026,
  })

  return {
    harbor: harborIR.payload,
    stage5: stage5IR.payload,
    harborIR,
    stage5IR,
  }
}

/**
 * Plane 4 U_{3,6} over F_257 Threshold Harbor Cell Compiler & Tamper Simulator.
 * Converts either an integer (0..256) or the leading byte of a SHA-256 digest / string
 * into 6 verifiable shares with exact 1-error recovery & 2-error zero-framing HOLD.
 */
export async function buildAndAuditHarborCell(secretInput, { corruptNodes = [], scheme = 'U36_F257' } = {}) {
  let secretByte = 42
  let secretSource = 'Integer 42'
  if (typeof secretInput === 'number' && Number.isInteger(secretInput)) {
    secretByte = ((secretInput % 257) + 257) % 257
    secretSource = `Integer ${secretByte}`
  } else if (typeof secretInput === 'string' && secretInput.trim()) {
    const trimmed = secretInput.trim()
    if (/^[0-9a-f]{2,}$/i.test(trimmed)) {
      secretByte = parseInt(trimmed.slice(0, 2), 16)
      secretSource = `Hex prefix 0x${trimmed.slice(0, 2).toUpperCase()} (${secretByte})`
    } else {
      secretByte = trimmed.charCodeAt(0) % 257
      secretSource = `Lead char "${trimmed[0]}" (${secretByte})`
    }
  }
  const cell = compileThresholdCell(secretByte, { scheme, maskR1: 19, maskR2: 43 })
  const shares = cell.shares.slice()
  const corrupted = []
  for (const idx of corruptNodes) {
    if (Number.isInteger(idx) && idx >= 0 && idx < shares.length && !corrupted.includes(idx)) {
      shares[idx] = (shares[idx] + 73) % cell.q
      corrupted.push(idx)
    }
  }
  const decoded = await decodeThresholdCell({ scheme, shares })
  const ceilingBreak = await demonstrateThreeErrorCeilingBreak()
  return {
    secretSource,
    trueSecret: secretByte,
    cell,
    deliveredShares: shares,
    corruptedNodes: corrupted,
    decoded: decoded.payload,
    ceilingBreak,
    ir: decoded,
  }
}

/**
 * Plane 3 Blind M1-M4 Autophagy/Censorship Poset Tomography + BCH Loschmidt Unlearning Wake.
 */
export async function runTomographyPlanes(preset = 'FOUR_WAY_SPIRAL', { w = 1.3, g = 0.9, t = 0.05, probeOrder = 'CANONICAL_AC1B_AC3_AC2_AC4' } = {}) {
  const configs = {
    QUIET_CONTROL: { regimeId: 'QUIET_CONTROL', shamQuietWorld: true },
    M1_AUTOPHAGY: { regimeId: 'M1_PARTIAL_AUTOPHAGY', m1Mode: 'PARTIAL' },
    M4A_INDEFINITE: { regimeId: 'M4A_NULL_CONE_INDEFINITE', m4Kind: 'M4a_INDEFINITE' },
    FOUR_WAY_SPIRAL: { regimeId: 'COEXISTING_M1_M2_M3_M4B', m1Mode: 'PARTIAL', m2Axes: [3], m3Axes: [2], m4Kind: 'M4b_RADICAL' },
    SAME_AXIS_M2_M3: { regimeId: 'SAME_AXIS_M2_M3_ORDER_SENSITIVE', m2Axes: [2, 3], m3Axes: [2, 3] },
    TOTAL_M3_ABSTENTION: { regimeId: 'TOTAL_M3_MASKED_ABSTENTION', m3Axes: [2, 3], m4Kind: 'M4b_RADICAL' },
  }
  const cfg = configs[preset] || configs.FOUR_WAY_SPIRAL
  const gt = createCounterworldGroundTruth(cfg)
  const oracle = sealOpaqueCounterworldOracle(gt)
  const classified = await runBlindPosetClassifier({ opaqueOracle: oracle, probeOrder })
  const scored = scoreBlindMechanismSet(classified, gt)
  const loschmidt = await analyzeLoschmidtUnlearningWake({ w, g, t })
  const confirmed = classified.payload.confirmed_mechanisms || []
  const repairability = []
  if (confirmed.includes('M3_MNAR_GATE')) {
    repairability.push({ class: 'STAPLE', mechanism: 'M3_MNAR_GATE', route: 'Suppression / selective censorship → custody reroute (A_I → A_W)' })
  }
  if (confirmed.some((m) => ['M2_SATURATION', 'M4a_INDEFINITE', 'M4b_RADICAL'].includes(m))) {
    repairability.push({ class: 'TEAR', mechanism: confirmed.filter((m) => ['M2_SATURATION', 'M4a_INDEFINITE', 'M4b_RADICAL'].includes(m)).join(' + '), route: 'Inexpressibility / metric degeneration → basis & FADT coordinate expansion' })
  }
  if (confirmed.some((m) => m.startsWith('M1'))) {
    repairability.push({ class: 'AUTOPHAGY_LOOP', mechanism: confirmed.find((m) => m.startsWith('M1')), route: 'Recursive closure → exogenous lineage injection & quarantine' })
  }
  return {
    preset: cfg.regimeId,
    presets: Object.keys(configs),
    probeOrder,
    repairability,
    classified: classified.payload,
    scored,
    loschmidt: loschmidt.payload,
    classifiedIR: classified,
    loschmidtIR: loschmidt,
  }
}

// ============================================================================
// Real TD613 Hush Suite, Safe Harbor / Aperture Routing, Plane 2 Exact Algebra,
// Carbon Occupied-Fiber Adjunction & Dual-Receiver Rupture Beacon Bridges
// ============================================================================

let cachedGenericAiBaseline = null

/**
 * Runs all five real Hush engines over a specimen (and optional candidate release):
 *   1. hush-protected-literal-lockbox.js (build + verify preservation)
 *   2. hush-source-residue.js (cadenceBodyRisk, longestCopiedRun, sentenceSkeletonSimilarity)
 *   3. hush-catchphrase-quarantine.js (fixed catchphrase / mascot lore leak detector)
 *   4. hush-authorship-protection.js (substrate classifier + anti-generic policy)
 *   5. hush-stylometric-feature-vector.js (100+ feature vector vs Generic AI Baseline)
 */
export async function runHushAuditSuite({ sourceText = '', candidateText = '', maskRole = 'adversarial_fracture' } = {}) {
  const src = String(sourceText || '').trim()
  const cand = String(candidateText || src).trim()
  check(src.length > 0 || cand.length > 0, 'Provide source or candidate text for Hush audit')

  const lockbox = buildProtectedLiteralLockbox({ sourceText: src || cand })
  const lockboxCheck = candidateText && src ? verifyProtectedLiteralLockbox(lockbox, cand) : null
  const lockboxSummary = summarizeProtectedLiteralLockbox(lockbox, lockboxCheck)

  const protectedLiterals = lockbox.literals.map((l) => l.literal)
  const residueDetail = src && candidateText
    ? buildSourceResidue({ sourceText: src, outputText: cand, protectedLiterals })
    : null
  const residueScore = residueDetail ? scoreSourceResidue(residueDetail) : null

  const quarantine = auditHushCatchphraseQuarantine({ text: cand, sourceText: src })
  const substrate = classifySourceSubstrate(cand)
  const policy = buildAuthorshipProtectionPolicy({ mask: { id: maskRole, label: maskRole }, sourceText: cand })

  const vector = await extractMaskFeatureVector(cand)
  if (!cachedGenericAiBaseline) cachedGenericAiBaseline = await buildGenericAIBaseline()
  const centroid = await buildMaskCentroid({ intended_role: maskRole })
  const maskScore = scoreCandidateAgainstMask(vector, centroid, cachedGenericAiBaseline)

  const fv = vector.feature_vector
  return {
    lockbox,
    lockboxCheck,
    lockboxSummary,
    residueDetail,
    residueScore,
    quarantine,
    substrate,
    policy,
    maskScore,
    vectorHighlights: {
      genericHelperVoice: fv.generic_helper_voice_score,
      apiSheen: fv.api_sheen_score,
      boundedIrregularity: fv.bounded_irregularity_index,
      lexicalDensity: fv.lexical_density,
      regularizationResistance: fv.stylometric_regularization_resistance,
      sousveillanceResistance: fv.sousveillance_resistance_score,
      whistleblowerRetention: fv.whistleblower_message_retention,
      socialBelongingLeakage: fv.social_belonging_leakage_score,
      witnessChannelSuitability: fv.witness_channel_suitability,
      overObfuscationRisk: fv.over_obfuscation_risk,
      genericAiBaselineDistance: maskScore.generic_ai_baseline_distance,
      maskCentroidDistance: maskScore.mask_centroid_distance,
      featureVectorSha256: vector.feature_vector_hash_sha256,
    },
  }
}

/**
 * Wires real app/engine/harbor.js + app/engine/td613-aperture.js (v3.3-alpha)
 * directly to a live Rupture Clocks trajectory & optional specimen text.
 */
export function runHarborApertureRouting(trajectoryRows = [], textSample = '', opts = {}) {
  const rows = Array.isArray(trajectoryRows) ? trajectoryRows : []
  const openCount = rows.filter((r) => r.rupture === true).length
  const beaconCount = rows.filter((r) => r.beacon === true).length
  const zoneHit = rows.some((r) => r.zone === true)
  const ratio = rows.length ? openCount / rows.length : 0.4

  const routePressure = Number.isFinite(opts.routePressure) ? opts.routePressure : Math.min(0.95, 0.25 + ratio * 0.55 + (zoneHit ? 0.15 : 0))
  const branchPressure = Number.isFinite(opts.branchPressure) ? opts.branchPressure : Math.min(0.9, 0.2 + (rows.some((r) => r.opposite) ? 0.35 : 0.18))
  const criticality = Number.isFinite(opts.criticality) ? opts.criticality : Math.min(0.95, 0.22 + (beaconCount ? 0.32 : 0) + (zoneHit ? 0.22 : 0))
  const traceability = Number.isFinite(opts.traceability) ? opts.traceability : (opts.chi ?? 0.35)
  const custodyArchive = opts.custodyArchive || 'witness'
  const mirrorLogic = opts.mirrorLogic || 'off'
  const badge = opts.badge || 'badge.holds'

  const apertureContext = buildTD613ApertureContext({
    recognized: true,
    explained: !zoneHit && openCount === 0,
    routeAvailable: opts.routeAvailable ?? true,
    density: Math.min(0.9, 0.2 + ratio * 0.4),
    recurrencePressure: Math.min(0.9, beaconCount * 0.25),
    routePressure,
    branchPressure,
    criticality,
    traceability,
    mirrorLogic,
    custodyArchive,
    badge,
  })
  const decision = selectTD613ApertureDecision({ apertureContext })
  const harborFunction = chooseHarbor({
    routePressure,
    branchPressure,
    criticality,
    badge,
    mirrorLogic,
    custodyArchive,
    decision,
    routeAvailable: apertureContext.routeAvailable,
    density: apertureContext.density,
    recurrencePressure: apertureContext.recurrencePressure,
    traceability,
    explained: apertureContext.explained,
    recognized: apertureContext.recognized,
    apertureContext,
    apertureProtocol: true,
  })
  const harborSpec = HARBOR_LIBRARY[harborFunction] || HARBOR_LIBRARY['receipt.capture']
  const ledgerRow = buildLedgerRow({
    eventId: 'rs-harbor-' + rows.length + '-' + Math.round(routePressure * 100),
    harborFunction,
    routePressure,
    traceability,
    branchPressure,
    criticality,
    density: apertureContext.density,
    routeAvailable: apertureContext.routeAvailable,
    custodyArchive,
    decision,
    mirrorLogic,
    recurrencePressure: apertureContext.recurrencePressure,
    badge,
    explained: apertureContext.explained,
    recognized: apertureContext.recognized,
    apertureContext,
  })
  const pathologies = textSample
    ? detectTD613ApertureTextPathologies({ sourceText: textSample, candidateText: textSample })
    : null

  return {
    apertureVersion: TD613_APERTURE_VERSION,
    apertureContext,
    decision,
    harborFunction,
    harborSpec,
    ledgerRow,
    pathologies,
  }
}

/**
 * Carbon V1-V4 Dual-Receiver Rupture Beacon Diagnostics (Chaz / Paper II):
 * Separates Rupture, Beacon Persistence, and High-Pi Zone (non-equivalence),
 * compares observed Pi against threshold Pi*, and evaluates Morpheus vs PRCS-A arrival race.
 */
export function runDualReceiverBeaconAudit(trajectoryRows = [], { piStar = 6.0, morpheusRate = 0.28, prcsaRate = 0.16, horizonT = 8.0 } = {}) {
  const rows = Array.isArray(trajectoryRows) ? trajectoryRows : []
  const finitePis = rows.map((r) => (Array.isArray(r.pi) && Number.isFinite(r.pi[0]) ? (r.pi[0] + (r.pi[1] ?? r.pi[0])) / 2 : null)).filter((v) => v !== null)
  const observedPi = finitePis.length ? Number((finitePis.at(-1)).toFixed(3)) : null
  const piExceedsStar = observedPi !== null ? observedPi > piStar : null

  const hasRupture = rows.some((r) => r.rupture === true)
  const hasBeacon = rows.some((r) => r.beacon === true)
  const hasHighPiZone = rows.some((r) => r.zone === true)
  const nonEquivalenceWitness = (hasBeacon && !hasHighPiZone) || (hasRupture && !hasBeacon) || (hasHighPiZone && !hasBeacon)

  const totalRate = Math.max(1e-9, morpheusRate + prcsaRate)
  const pMorpheusFirst = Number((morpheusRate / totalRate).toFixed(4))
  const pPrcsaFirst = Number((prcsaRate / totalRate).toFixed(4))
  const finiteHorizonResolution = Number((1 - Math.exp(-totalRate * horizonT)).toFixed(4))
  const pMorpheusWithinT = Number((pMorpheusFirst * finiteHorizonResolution).toFixed(4))
  const pPrcsaWithinT = Number((pPrcsaFirst * finiteHorizonResolution).toFixed(4))
  const pUnresolvedWithinT = Number((1 - finiteHorizonResolution).toFixed(4))

  const regime = !hasRupture
    ? 'NO_RUPTURE_BEACON_ABSENT'
    : pMorpheusFirst > 0.55 && !hasHighPiZone
      ? 'MORPHEUS_WINDOW_FAVORABLE'
      : pPrcsaFirst >= pMorpheusFirst
        ? 'PRCSA_RECAPTURE_DOMINANT'
        : 'CONTESTED_DUAL_RECEIVER_RACE'

  return {
    regime,
    observedPi,
    piStar,
    piExceedsStar,
    flags: { hasRupture, hasBeacon, hasHighPiZone, nonEquivalenceWitness },
    rates: { morpheusRate, prcsaRate, horizonT },
    probabilities: {
      pMorpheusFirst,
      pPrcsaFirst,
      pMorpheusWithinT,
      pPrcsaWithinT,
      pUnresolvedWithinT,
    },
    standing: 'SYNTHETIC_COMPETING_ARRIVAL_MODEL_NOT_EMPIRICAL_TIMING_FIT',
  }
}

export const MAHLER_PRESETS = Object.freeze({
  CYCLOTOMIC_X6: { label: 'Cyclotomic unit x⁶ + 1 (M = 1)', coeffs: [1, 0, 0, 0, 0, 0, 1] },
  GOLDEN_PHI: { label: 'Golden ratio x² − x − 1 (M = φ)', coeffs: [1, -1, -1] },
  PLASTIC_CUBIC: { label: 'Plastic cubic x³ − x − 1 (M ≈ 1.3247 < φ)', coeffs: [1, 0, -1, -1] },
  SALEM_R6_PLUS: { label: 'Salem R₆(+x) x⁶ − x⁴ − x³ − x² + 1 (< φ)', coeffs: [1, 0, -1, -1, -1, 0, 1] },
  SALEM_R6_NEGATED: { label: 'Negated Salem R₆(−x) blind-spot witness (< φ)', coeffs: [1, 0, -1, 1, -1, 0, 1] },
  LEHMER_L10: { label: 'Lehmer L₁₀(+x) (M ≈ 1.1763 < φ)', coeffs: [1, 1, 0, -1, -1, -1, -1, -1, 0, 1, 1] },
  REPEATED_PLASTIC: { label: 'Repeated plastic (x³ − x − 1)² (M ≥ φ)', coeffs: [1, 0, -2, -2, 1, 2, 1] },
  DEGREE8_HOLD: { label: 'Degree-8 non-reciprocal x⁸ − x − 1 (UNRESOLVED HOLD)', coeffs: [1, 0, 0, 0, 0, 0, 0, -1, -1] },
})

/**
 * Real Plane 2 Exact BigInt Algebra Suite:
 *   - K1 q-Normalized Pell 2A vs Canonical Minkowski T2 2B (Parity-Graded vs Mixed-Parity)
 *   - 4-Valued Float-Free Mahler Floor Certifier
 *   - E6 x e6 Higher-Order Relational Path-Join Mobius (+4 vs Linear 0)
 */
export async function runPlane2AlgebraSuite({
  metricMode = 'PELL_LOWER_17_38',
  basisKind = 'MIXED_PARITY',
  mahlerPreset = 'SALEM_R6_NEGATED',
} = {}) {
  const eEven = Array(16).fill(0); eEven[0] = 1; eEven[8] = 1
  const eOdd = Array(16).fill(0); eOdd[4] = 1; eOdd[12] = 1
  const eMix = Array(16).fill(0); eMix[0] = 1; eMix[4] = 1
  const target = Array(16).fill(0); target[4] = 1

  const basisCols = basisKind === 'PARITY_GRADED' ? [eEven, eOdd] : [eMix]
  const k1IR = await projectK1Exact({ basisCols, targetVec: target, metricMode })
  const floorIR = metricMode === 'NAIVE_INDEFINITE_TRACE'
    ? null
    : await compareNormalizedResidualAgainstFloor({ residualIR: k1IR, floorNumerator: 1n, floorDenominator: 4n })

  const mSpec = MAHLER_PRESETS[mahlerPreset] || MAHLER_PRESETS.SALEM_R6_NEGATED
  const mahlerIR = await certifyMahlerFloorExact(mSpec.coeffs)

  // Exact BigInt Smyth non-reciprocal vs Dobrowolski reciprocal split + root-free Landau L(P)^2 = sum(a_i^2)
  const cBig = mSpec.coeffs.map((x) => BigInt(x))
  const d = cBig.length - 1
  let isPalindromic = true
  let isAntiPalindromic = true
  for (let i = 0; i <= d; i++) {
    if (cBig[i] !== cBig[d - i]) isPalindromic = false
    if (cBig[i] !== -cBig[d - i]) isAntiPalindromic = false
  }
  const isReciprocal = isPalindromic || isAntiPalindromic
  const landauSqBig = cBig.reduce((acc, a) => acc + a * a, 0n)
  const landauUpper = Number(Math.sqrt(Number(landauSqBig)).toFixed(6))
  const reciprocitySplit = {
    isReciprocal,
    regime: isReciprocal ? 'DOBROWOLSKI_RECIPROCAL_LANE' : 'SMYTH_NON_RECIPROCAL_LANE',
    floorConstant: isReciprocal ? 'Dobrowolski asymptotic (Lehmer L10 ≈ 1.17628)' : 'Smyth exact lower bound θ₀ ≈ 1.324718 (plastic root)',
    landauSumSqExact: landauSqBig.toString(),
    landauUpperDisplay: landauUpper,
  }

  const mobiusIR = await computeRelationalPathJoinMobius({
    channelEdges: [['A->B'], ['B->C'], ['C->D']],
    targetEdge: 'A->D',
  })

  return {
    metricMode,
    metricSpec: K1_METRIC_SPECS[metricMode],
    basisKind,
    mahlerPreset,
    mahlerLabel: mSpec.label,
    reciprocitySplit,
    k1: k1IR.payload,
    floorCheck: floorIR ? { admissibility: floorIR.admissibility, payload: floorIR.payload } : null,
    mahler: mahlerIR.payload,
    mobius: mobiusIR.payload,
    k1IR,
    mahlerIR,
    mobiusIR,
  }
}

/**
 * Carbon V1-V4 Occupied-Fiber Sword-Shield Hyperdoctrine (∃q ⊣ q* ⊣ ∀q)
 * paired with real Plane 2 Four-Coordinate Quotient (Boolean compatibility vs
 * collapsed joint-fiber multiplicity, conditional entropy, and NESS countermodel).
 */
export async function runSwordShieldAdjunctionAudit(preset = 'G4_X_G5_PINCH') {
  const presets = {
    G4_X_G5_PINCH: {
      title: '4-State G4 × G5 Pinch (Beck-Chevalley Holds, Joint Fiber Collapses to 1)',
      states: ['x1', 'x2', 'x3', 'x4'],
      q1: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
      q2: { x1: 's1', x2: 's2', x3: 's1', x4: 's2' },
      p1: { cA: 'w', cB: 'w' },
      p2: { s1: 'w', s2: 'w' },
      secretPredicate: ['x1', 'x3'],
      supportK: { x1: ['z1'], x2: ['z1', 'z2'], x3: ['z2'], x4: ['z1', 'z3'] },
      weightsMu: { x1: 0.25, x2: 0.25, x3: 0.25, x4: 0.25 },
      unfoldingCostsE: { x1: 0.4, x2: 1.2, x3: 2.5, x4: 0.4 },
    },
    EXACT_DESCENT: {
      title: 'Exact Finite Admissibility Descent (Δ = ∅, Zero Discrepancy)',
      states: ['x1', 'x2', 'x3', 'x4'],
      q1: { x1: 'cA', x2: 'cA', x3: 'cB', x4: 'cB' },
      q2: { x1: 's1', x2: 's1', x3: 's2', x4: 's2' },
      p1: { cA: 'w', cB: 'w' },
      p2: { s1: 'w', s2: 'w' },
      secretPredicate: ['x1', 'x2'],
      supportK: { x1: ['z1'], x2: ['z1'], x3: ['z2'], x4: ['z2'] },
      weightsMu: { x1: 0.25, x2: 0.25, x3: 0.25, x4: 0.25 },
      unfoldingCostsE: { x1: 0.5, x2: 0.5, x3: 1.5, x4: 1.5 },
    },
  }
  const cfg = presets[preset] || presets.G4_X_G5_PINCH
  const P = new Set(cfg.secretPredicate)
  const fibers = new Map()
  for (const x of cfg.states) {
    const y = cfg.q1[x]
    if (!fibers.has(y)) fibers.set(y, [])
    fibers.get(y).push(x)
  }

  // Exact Occupied-Fiber Adjunction: ∃q(P) = { y : q^-1(y) ∩ P ≠ ∅ }, ∀q(P) = { y : q^-1(y) ⊆ P ∧ q^-1(y) ≠ ∅ }
  const existsQ = []
  const forallQ = []
  const discrepancy = []
  const fiberTable = []
  for (const [y, members] of fibers.entries()) {
    const inP = members.filter((x) => P.has(x))
    const hasHit = inP.length > 0
    const allIn = members.length > 0 && inP.length === members.length
    if (hasHit) existsQ.push(y)
    if (allIn) forallQ.push(y)
    if (hasHit && !allIn) discrepancy.push(y)
    fiberTable.push({
      bucket: y,
      fiberSize: members.length,
      secretCount: inP.length,
      members,
      inExistsQ: hasHit,
      inForallQ: allIn,
      discrepancy: hasHit && !allIn,
    })
  }

  const qIR = await analyzeFourCoordinateQuotient({
    states: cfg.states,
    q1: cfg.q1,
    q2: cfg.q2,
    p1: cfg.p1,
    p2: cfg.p2,
    supportK: cfg.supportK,
    weightsMu: cfg.weightsMu,
    unfoldingCostsE: cfg.unfoldingCostsE,
    nessRates: { kAB: 2, kBC: 2, kCA: 2, kBA: 0.5, kCB: 0.5, kAC: 0.5 },
  })

  return {
    preset,
    title: cfg.title,
    secretPredicate: cfg.secretPredicate,
    existsQ,
    forallQ,
    discrepancy,
    exactDescent: discrepancy.length === 0,
    fiberTable,
    fourCoordinates: qIR.payload,
    qIR,
  }
}

// ============================================================================
// Unified Spine Cutover Extensions:
//   - Suture Tension (chi_Phase14 - J_rel) & Excess-Over-Prior Prompt Leak
//   - Paraphrase-Proof S3 Barium Meal Canary Minter & Tracer (EHQ-05)
//   - Anti-Equivalence Constraint Algebra & Polysemous Code-Switch Braid
//   - Evaluator-Disagreement Tomography Tensor + Aperture 5 Harms / 6 Capacities
//   - Plane 1 Acquisition Suite (CLAIM-05 70.71x, OBJ-01 1300x, HXC1_4 GLS)
//   - Plane 5 Noninterference / P-044 + Englert Honey-Tripwire / Moire Drift
//   - Live FADT Hyperdoctrine & Hitting-Set Coordinate Repair on Builder Scenarios
//   - Chamber VII Counterparty Prior-B & Sigma-hat X-Ray Preset (EHQ-05)
// ============================================================================

export const APERTURE_FIVE_HARM_INDICATORS = Object.freeze([
  'Selective admissibility drift',
  'Premature institutional closure',
  'Witness load amplification',
  'Provenance / anchor erasure',
  'Recapture pressure escalation',
])

export const APERTURE_SIX_SURVIVAL_CAPACITIES = Object.freeze([
  'Pre-transform antecedent custody (A_W)',
  'Counter-recognition / anti-mirror routing',
  'Negative-control & boilerplate discounting',
  'Honest abstention under non-identifiability',
  'Multi-share bounded-distance custody (U₃,₆)',
  'Sovereign human closure reservation',
])

function extractGenericCausalEdges(text = '') {
  const s = String(text || '').toLowerCase()
  const edges = []
  const re = /\b([a-z0-9_-]{3,}(?:\s+[a-z0-9_-]{2,})?)\s+(obeys|triggers|triggered|caused|causes|blocks|blocked|forced|deferred|dropped|preserved|logged|shifted|flagged|held)\s+([a-z0-9_=+-]{2,}(?:\s+[a-z0-9_=+-]{2,})?)/gi
  for (const m of s.matchAll(re)) {
    edges.push(`${m[1].trim()}->${m[2].trim()}->${m[3].trim()}`)
  }
  return unique(edges)
}

/**
 * EHQ-03 Suture Tension (chi_Phase14 - J_rel) & Excess-Over-Prior Prompt Leakage (Delta I_prompt).
 * Uses real philology-raw-relational.js + hush-phase14-cognitive-authorship-gate.js.
 */
export function auditSutureTensionAndRelational(sourceText = '', candidateText = '', controlTexts = []) {
  const src = String(sourceText || '').trim()
  const cand = String(candidateText || src).trim()
  const repA = extractRawPhilologicalRepresentation(src, { witnessId: 'SRC' })
  const repB = extractRawPhilologicalRepresentation(cand, { witnessId: 'CAND' })
  const relCmp = compareRelationalRepresentations(repA, repB, src, cand)

  const genA = new Set(extractGenericCausalEdges(src))
  const genB = new Set(extractGenericCausalEdges(cand))
  const genInter = [...genA].filter((e) => genB.has(e)).length
  const genUnion = new Set([...genA, ...genB]).size
  const genJ = genUnion ? genInter / genUnion : 0

  const rawJRel = Number(relCmp.exact_directed_relational_jaccard ?? relCmp.relation_jaccard ?? relCmp.proposition_jaccard ?? 0)
  const jRel = Number(Math.max(rawJRel, genJ).toFixed(4))
  const chiPhase14 = scoreCompletionPrior(cand)
  const memoryReturn = scoreMemoryReturn(cand)
  const revisionPressure = scoreRevisionPressure(cand)
  const closureAsym = scoreClosureAsymmetry(cand)
  const sutureTension = Number((chiPhase14 - jRel).toFixed(4))

  // Excess-Over-Prior Prompt Leakage Delta I_prompt
  const srcSigs = new Set(signatures(src))
  const candSigs = new Set(signatures(cand))
  const ctrlSigs = new Set((controlTexts || []).flatMap((t) => signatures(t || '')))
  const rareSrc = [...srcSigs].filter((s) => !ctrlSigs.has(s))
  const rareShared = rareSrc.filter((s) => candSigs.has(s))
  const ctrlShared = [...candSigs].filter((s) => ctrlSigs.has(s))
  const pRare = rareSrc.length ? rareShared.length / rareSrc.length : 0
  const pPrior = candSigs.size ? ctrlShared.length / candSigs.size : 0
  const deltaIPromptBits = Number(Math.max(0, Math.log2((pRare + 0.05) / (pPrior + 0.05))).toFixed(3))

  let sutureVerdict = 'BALANCED_CONTINUITY'
  if (sutureTension > 0.35 && chiPhase14 >= 0.45) sutureVerdict = 'COVER_UP_SUTURE_TENSION'
  else if (jRel >= 0.5 && chiPhase14 < 0.35) sutureVerdict = 'PRESERVED_RELATIONAL_TRUTH'

  return {
    chiPhase14,
    jRel,
    rawPhilologyJRel: Number(rawJRel.toFixed(4)),
    genericCausalJRel: Number(genJ.toFixed(4)),
    sutureTension,
    sutureVerdict,
    deltaIPromptBits,
    rareSharedCount: rareShared.length,
    memoryReturn,
    revisionPressure,
    closureAsymmetry: closureAsym,
    stratum3EdgesSource: repA.directed_relations?.length ?? 0,
    stratum3EdgesCandidate: repB.directed_relations?.length ?? 0,
    relationalComparison: relCmp,
  }
}

const BARIUM_CANARY_SPECS = Object.freeze([
  {
    recipient: 'Recipient_Alpha',
    causalTag: 'VALVE_4B -> SURGE_9A (obstructed)',
    clause: 'Auxiliary check confirmed Valve 4B obstructed Surge 9A prior to routine basin stabilization.',
    paraphraseAnchor: 'Valve 4B / Surge 9A obstruction',
  },
  {
    recipient: 'Recipient_Beta',
    causalTag: 'PUMP_2C -> TURBINE_3A (triggered)',
    clause: 'Auxiliary check confirmed Pump 2C triggered Turbine 3A prior to routine basin stabilization.',
    paraphraseAnchor: 'Pump 2C / Turbine 3A trigger',
  },
  {
    recipient: 'Recipient_Gamma',
    causalTag: 'INSPECTOR_KLINE -> ANNEX_SEAL (deferred)',
    clause: 'Auxiliary check confirmed Inspector Kline held the annex seal prior to routine basin stabilization.',
    paraphraseAnchor: 'Inspector Kline / Annex Seal hold',
  },
  {
    recipient: 'Recipient_Delta',
    causalTag: 'NORTH_SLUICE_GATE -> BASIN_WATER_LEVEL (dropped 14%)',
    clause: 'Auxiliary check confirmed northern sluice gate jammed and basin water dropped 14% at Pier 7.',
    paraphraseAnchor: 'North Sluice Gate / 14% drop at Pier 7',
  },
])

/**
 * EHQ-05 Paraphrase-Proof Stratum-3 Barium Meal Minter & Tracer.
 * Generates N stylometrically matched canary briefings with unique directed Stratum-3
 * causal dependencies recoverable via philology-raw-relational.js even after G4 LLM paraphrasing.
 */
export function mintS3BariumMeals(baseText = '', count = 4) {
  const base = String(baseText || '').trim()
  check(base.length > 0, 'Select or enter a base specimen before minting S3 Barium Meals')
  const n = Math.max(2, Math.min(4, Number(count) || 4))
  return BARIUM_CANARY_SPECS.slice(0, n).map((spec, idx) => {
    const text = `${base} ${spec.clause}`
    const rep = extractRawPhilologicalRepresentation(text, { witnessId: spec.recipient })
    return {
      index: idx,
      recipient: spec.recipient,
      causalTag: spec.causalTag,
      paraphraseAnchor: spec.paraphraseAnchor,
      injectedClause: spec.clause,
      text,
      representation: rep,
    }
  })
}

export function traceBariumMealLeak(meals = [], leakedText = '') {
  const leak = String(leakedText || '').trim()
  check(Array.isArray(meals) && meals.length > 0, 'Mint S3 Barium Meals first')
  check(leak.length > 0, 'Paste a suspected paraphrased/leaked copy to trace')
  const leakRep = extractRawPhilologicalRepresentation(leak, { witnessId: 'LEAKED_COPY' })
  const leakSigs = new Set(signatures(leak))
  const rankings = meals.map((meal) => {
    const cmp = compareRelationalRepresentations(meal.representation, leakRep, meal.text, leak)
    const clauseRep = extractRawPhilologicalRepresentation(meal.injectedClause, { witnessId: meal.recipient + '_CLAUSE' })
    const clauseCmp = compareRelationalRepresentations(clauseRep, leakRep, meal.injectedClause, leak)
    const propHit = Number(clauseCmp.proposition_jaccard ?? 0)
    const relHit = Number(clauseCmp.exact_directed_relational_jaccard ?? clauseCmp.relation_jaccard ?? 0)
    const entHit = Number(clauseCmp.surface_lexical_jaccard ?? 0)
    const sigOverlap = signatures(meal.injectedClause).filter((s) => leakSigs.has(s)).length
    const score = Number((relHit * 0.45 + propHit * 0.30 + entHit * 0.20 + Math.min(0.25, sigOverlap * 0.03)).toFixed(4))
    return {
      recipient: meal.recipient,
      causalTag: meal.causalTag,
      score,
      relationOverlap: Number(relHit.toFixed(3)),
      propositionOverlap: Number(propHit.toFixed(3)),
      entityOverlap: Number(entHit.toFixed(3)),
      fullDocScore: Number((cmp.overall_relational_score ?? cmp.proposition_jaccard ?? 0).toFixed(3)),
    }
  }).sort((a, b) => b.score - a.score)
  const top = rankings[0]
  const runnerUp = rankings[1]
  const margin = top && runnerUp ? Number((top.score - runnerUp.score).toFixed(4)) : 0
  return {
    attributedRecipient: top && top.score > 0.05 && margin > 0.02 ? top.recipient : 'AMBIGUOUS_OR_UNATTRIBUTED',
    margin,
    rankings,
  }
}

const DEFAULT_ANTI_EQUIVALENCES = Object.freeze([
  ['operahouse', 'opera'],
  ['delay', 'rupture'],
  ['local execution', 'external custody'],
  ['synthetic', 'empirical'],
  ['correlation', 'causation'],
])

let cachedPolysemousIndex = null
function getPolysemousEntries() {
  if (!cachedPolysemousIndex) {
    cachedPolysemousIndex = BLIP_SHORTHAND_ONTOLOGY.filter((e) => e.polysemous && e.token && e.token.length >= 2)
  }
  return cachedPolysemousIndex
}

/**
 * Anti-Equivalence Constraint Algebra (¬(X ≡ Y)) & Polysemous Code-Switch Braid Audit
 * backed directly by app/engine/vernacular-ontology.js (BLIP_SHORTHAND_ONTOLOGY).
 */
export function auditAntiEquivalenceAndCodeSwitch(text = '', customPairs = null) {
  const raw = String(text || '')
  const lower = raw.toLowerCase()
  const pairs = Array.isArray(customPairs) && customPairs.length ? customPairs : DEFAULT_ANTI_EQUIVALENCES
  const collapsedPairs = []
  for (const [x, y] of pairs) {
    const rx1 = new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b\\s+(?:is|equals|means|===|=|equivalent to)\\s+(?:the\\s+same\\s+as\\s+)?\\b${y.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
    const rx2 = new RegExp(`\\b${y.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b\\s+(?:is|equals|means|===|=|equivalent to)\\s+(?:the\\s+same\\s+as\\s+)?\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
    if (rx1.test(lower) || rx2.test(lower)) collapsedPairs.push({ x, y, violation: `¬(${x} ≡ ${y})` })
  }

  const words = new Set((lower.match(/[a-z0-9'/-]+/g) || []))
  const polysemousHits = []
  for (const entry of getPolysemousEntries()) {
    const tok = String(entry.token).toLowerCase()
    if (words.has(tok)) {
      polysemousHits.push({
        token: entry.token,
        institutionalGloss: entry.canonicalExpansion,
        polysemousGloss: entry.rawGloss,
        family: entry.featureFamily,
        flags: entry.flags || [],
      })
    }
    if (polysemousHits.length >= 12) break
  }

  return {
    ontologySize: BLIP_SHORTHAND_ONTOLOGY.length,
    antiEquivalencePassed: collapsedPairs.length === 0,
    collapsedPairs,
    polysemousHits,
    braidActive: polysemousHits.length > 0,
  }
}

/**
 * Evaluator-Disagreement Tomography Tensor over (record, testimony, behavior).
 * Separates Coherent Alignment from Cover-Up Ledgers and Ontological Tears.
 */
export function evaluateDisagreementTensor({
  recordClosure = 0.4,
  testimonyOpen = 0.8,
  behaviorDivergence = 0.75,
} = {}) {
  const r = Math.max(0, Math.min(1, Number(recordClosure) || 0))
  const t = Math.max(0, Math.min(1, Number(testimonyOpen) || 0))
  const b = Math.max(0, Math.min(1, Number(behaviorDivergence) || 0))
  // Tensor pairwise disagreement matrix D_ij
  const dRT = Number(Math.abs((1 - r) - t).toFixed(3))
  const dRB = Number(Math.abs((1 - r) - b).toFixed(3))
  const dTB = Number(Math.abs(t - b).toFixed(3))
  const frobeniusNorm = Number(Math.hypot(dRT, dRB, dTB).toFixed(3))

  let classification = 'COHERENT_ALIGNMENT'
  let interpretation = 'Record, testimony, and observable behavior align within tolerance.'
  if (r >= 0.7 && t >= 0.55 && b >= 0.55 && dTB < 0.35) {
    classification = 'COVER_UP_LEDGER'
    interpretation = 'Institutional record claims smooth closure while independent testimony and operational behavior agree on unresolved rupture.'
  } else if (dRT >= 0.35 && dRB >= 0.35 && dTB >= 0.35) {
    classification = 'ONTOLOGICAL_TEAR'
    interpretation = 'All three evaluator frames (record, testimony, behavior) mutually diverge — irreducible framing discontinuity requiring human adjudication.'
  } else if (frobeniusNorm >= 0.45) {
    classification = 'PARTIAL_FRAME_DIVERGENCE'
    interpretation = 'Two frames diverge; inspect selective registration vs receiver perspective before closing.'
  }

  return {
    coordinates: { recordClosure: r, testimonyOpen: t, behaviorDivergence: b },
    pairwiseDisagreement: { recordVsTestimony: dRT, recordVsBehavior: dRB, testimonyVsBehavior: dTB },
    frobeniusNorm,
    classification,
    interpretation,
    fiveHarmIndicators: APERTURE_FIVE_HARM_INDICATORS,
    sixSurvivalCapacities: APERTURE_SIX_SURVIVAL_CAPACITIES,
  }
}

/**
 * Plane 1 Active Acquisition Suite (CLAIM-05 70.71x De-Eclipse, OBJ-01 1300x Directional Sniper,
 * and 3-Regime HXC1_4 GLS Covariance Poison-Pill Audit).
 */
export async function runPlane1AcquisitionSuite({ deEclipseMode = 'CLAIM05_POSITIVE', glsRegime = 'SQUARE_INVARIANT' } = {}) {
  const docs = [
    { id: 'doc_z2', origin_lineage_id: 'LIN_SOURCE_A' },
    { id: 'doc_z3', origin_lineage_id: 'LIN_AMBIENT_B', is_reference: true },
  ]
  const linIR = await analyzeContaminatioAndLineage(docs, [['doc_z2', 'doc_z3']])

  let whIR
  if (deEclipseMode === 'ALREADY_RETAINED_CONTROL') {
    whIR = await whitenPerCandidateSPD({
      baseOperator: [[1, 0], [0, 1]],
      baseObsCov: [[1, 0], [0, 1]],
      baseLineages: ['LIN_SOURCE_A'],
      lineageIR: linIR,
      candidates: [{ label: 'already_retained_control', probe: [0, 0], origin_lineage_id: 'LIN_AMBIENT_B', crossCovVec: [0, 0.9999], varSelf: 1 }],
    })
  } else if (deEclipseMode === 'CLONE_MASQUERADE_HOLD') {
    whIR = await whitenPerCandidateSPD({
      baseOperator: [[1, 0], [0, 1e-13]],
      baseObsCov: [[1, 0], [0, 1]],
      baseLineages: ['LIN_SOURCE_A'],
      candidates: [{ label: 'clone_masquerade_same_lineage', probe: [0, 0], origin_lineage_id: 'LIN_SOURCE_A', crossCovVec: [0, 0.9999], varSelf: 1 }],
    })
  } else {
    whIR = await whitenPerCandidateSPD({
      baseOperator: [[1, 0], [0, 1e-13]],
      baseObsCov: [[1, 0], [0, 1]],
      baseLineages: ['LIN_SOURCE_A'],
      lineageIR: linIR,
      candidates: [{ label: 'independent_nuisance_Z3', probe: [0, 0], origin_lineage_id: 'LIN_AMBIENT_B', crossCovVec: [0, 0.9999], varSelf: 1 }],
    })
  }

  // OBJ-01 1D Directional c-Opt vs Global E-Opt Sniper (1,300x separation witness)
  const objIR = await selectDualModeProbes({
    baseOperator: [[10, 0, 0], [0, 2, 0], [0, 0, 1]],
    targetFunctionalC: [0, 1, 0],
    candidates: [
      { label: 'probe_e2 (Global E-opt)', probe: [0, 0, 1] },
      { label: 'probe_2e1 (1D c-opt Sniper)', probe: [0, 2, 0] },
      { label: 'probe_e0 (Strong Axis)', probe: [1, 0, 0] },
    ],
  })

  // 3-Regime HXC1_4 GLS Misspecification Audit
  const glsIR = glsRegime === 'OVERDETERMINED_STEERING'
    ? await auditThreeRegimeGLS({
        A: [[1, 0], [0, 1], [1, 1]],
        SigmaTrue: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
        SigmaAssumed: [[1, 0, 0], [0, 1, 0], [0, 0, 10]],
        y: [1.0, 2.0, 5.0],
        ridgeLambda: 0.1,
      })
    : await auditThreeRegimeGLS({
        A: [[1, 0], [0, 1]],
        SigmaTrue: [[1, 0.2], [0.2, 1]],
        SigmaAssumed: [[2, -0.6], [-0.6, 3]],
        y: [3.2, -1.4],
        candidatePool: [{ row: [1, 0], var: 1 }, { row: [0, 1], var: 1 }],
        ridgeLambda: 0,
      })

  return {
    deEclipseMode,
    glsRegime,
    whitening: { admissibility: whIR.admissibility, candidate: whIR.payload.candidates[0] },
    obj01: objIR.payload,
    gls: glsIR.payload,
  }
}

/**
 * Plane 5 Constant-Shape Ingress Noninterference + P-044 Register Invariance
 * + Englert Honey-Tripwire (D^2 + V^2 <= 1) + Moire Policy-Drift (aperture-v31-registry-dynamics.js).
 */
export async function runPlane5AndEnglertSuite({ visibilityV = 0.68, distinguishabilityD = 0.62, jumpThreshold = 100 } = {}) {
  const ingressIR = await runIngressNoninterferenceSuite({ rounds: 20, nTrialsPerWorld: 120 })
  const p044IR = await runP044RegisterInvarianceAssay({
    evaluateKernelAndAuthority: async ({ relationalAmbiance }) => ({
      kernelOutput: { channel_access: relationalAmbiance.channel_access, prior_profile: relationalAmbiance.prior_profile },
      authorityDecision: { automatic_grant: false, human_closure_required: true },
    }),
  })
  const moire = estimateRegistryDynamics({
    globalConfiguration: 'recon-salon-policy-drift-lattice',
    orientations: [1, -1, 1, -1, 1],
    localRegistries: [100, 145, 290, 310, 480],
    jumpThreshold,
    commensurationMismatch: 135,
    commensurationThreshold: 100,
  })
  const v = Math.max(0, Math.min(1, Number(visibilityV) || 0))
  const d = Math.max(0, Math.min(1, Number(distinguishabilityD) || 0))
  const sumSq = Number((d * d + v * v).toFixed(4))
  return {
    ingress: ingressIR.payload,
    p044: p044IR.payload,
    moire,
    englert: {
      visibilityV: v,
      distinguishabilityD: d,
      d2PlusV2: sumSq,
      withinWaveParticleBound: sumSq <= 1.0001,
      tripwireStatus: sumSq > 1.0001
        ? 'BOUND_VIOLATED_IMPOSSIBLE_COHERENCE'
        : d > 0.72
          ? 'HONEY_TRIPWIRE_COLLAPSED_PATH_WATCHED'
          : 'FRINGE_INTACT_LOW_PATH_LEAKAGE',
    },
  }
}

/**
 * Live FADT Occupied-Fiber Hyperdoctrine & Non-Submodular Hitting-Set Coordinate Repair
 * directly over ANY active Scenario Builder model (or erased conditioning axis).
 */
export function auditBuilderFadtHyperdoctrine(caseSpec, erasedAxisIndex = 0, { quantale = 'BOOLEAN', wPlus = 1.0, wMinus = 2.0 } = {}) {
  validate(caseSpec)
  const worlds = caseSpec.worlds
  const axes = caseSpec.axes
  const safeAxis = Math.max(0, Math.min(axes.length - 1, Number(erasedAxisIndex) || 0))
  const keptAxes = axes.map((_, i) => i).filter((i) => i !== safeAxis)

  const activeProbes = caseSpec.probes.filter((p) => p.quality !== 'closed' && p.quality !== 'suspect').slice(0, 3)
  const rows = worlds.map((w, idx) => {
    const coords = {}
    axes.forEach((ax, j) => { coords[ax] = w.state[j] })
    const supportActions = [`target_${w.state[safeAxis]}`]
    if (activeProbes.length) {
      const p0 = activeProbes[0]
      supportActions.push(`${p0.id}_${w.state[p0.slot] ?? 0}`)
    }
    const bucketKey = keptAxes.length ? keptAxes.map((j) => `${axes[j]}=${w.state[j]}`).join('|') : 'ALL_ERASED'
    const creaseCost = Number((0.4 + 0.35 * (w.state[safeAxis] || 0) + 0.1 * idx).toFixed(3))
    return { id: w.name, bucketKey, coordinates: coords, support: supportActions, worldIndex: idx, weight: w.weight || 1, creaseCost }
  })

  const byBucket = new Map()
  for (const r of rows) {
    if (!byBucket.has(r.bucketKey)) byBucket.set(r.bucketKey, [])
    byBucket.get(r.bucketKey).push(r)
  }

  let worstBucket = null
  const buckets = []
  for (const [key, group] of byBucket.entries()) {
    const bounds = computeFadtFiberBounds(group)
    const totalW = group.reduce((acc, g) => acc + g.weight, 0) || 1
    const posMass = group.filter((g) => g.coordinates[axes[safeAxis]] > 0).reduce((acc, g) => acc + g.weight, 0) / totalW
    const harmAcceptAll = Number((wPlus * (1 - posMass)).toFixed(4))
    const harmRejectAll = Number((wMinus * posMass).toFixed(4))
    const bayesWeightedHarm = Number(Math.min(harmAcceptAll, harmRejectAll).toFixed(4))
    const minCrease = Math.min(...group.map((g) => g.creaseCost))
    const maxCrease = Math.max(...group.map((g) => g.creaseCost))
    const entry = { bucket: key, size: group.length, bounds, rows: group, posMass, bayesWeightedHarm, minCrease, maxCrease }
    buckets.push(entry)
    if (!worstBucket || bounds.irreducible_gap_cardinality > worstBucket.bounds.irreducible_gap_cardinality) {
      worstBucket = entry
    }
  }

  const candidateCoords = axes.slice(0, 8)
  const recovery = worstBucket && !worstBucket.bounds.exact_descent_exists
    ? evaluateFadtCoordinateRecovery(worstBucket.rows, candidateCoords)
    : { status: 'ALREADY_EXACT_NO_RECOVERY_NEEDED', minimal_resolving_sets: [], best_extension: null }

  const hullSet = worstBucket ? worstBucket.bounds.union_support : []
  const interiorSet = worstBucket ? worstBucket.bounds.intersection_support : []
  const discrepancyAudit = worstBucket ? evaluateFadtDiscrepancyIdentity(hullSet, worstBucket.rows) : null

  const quantaleSummary = quantale === 'COUNTING'
    ? { mode: 'COUNTING', label: 'Counting Pinch Multiplicity (ℕ, +, ×)', readout: `Total colliding fiber mass = ${buckets.filter((b) => !b.bounds.exact_descent_exists).reduce((a, b) => a + b.size, 0)} worlds across ${buckets.filter((b) => !b.bounds.exact_descent_exists).length} fibers (worst |F_y| = ${worstBucket?.size ?? 0}).` }
    : quantale === 'TROPICAL'
      ? { mode: 'TROPICAL', label: 'Tropical Min-Cost Crease (ℝ∪{∞}, min, +)', readout: `Worst fiber crease span: inf c(x) = ${worstBucket?.minCrease ?? 0}, sup c(x) = ${worstBucket?.maxCrease ?? 0}, folding barrier Δc = ${worstBucket ? Number((worstBucket.maxCrease - worstBucket.minCrease).toFixed(3)) : 0}.` }
      : { mode: 'BOOLEAN', label: 'Boolean FADT Hyperdoctrine ({0,1}, ∨, ∧)', readout: `Exact descent fails on ${buckets.filter((b) => !b.bounds.exact_descent_exists).length}/${buckets.length} quotient buckets; irreducible gap |Γ_y| = ${worstBucket?.bounds.irreducible_gap_cardinality ?? 0}.` }

  return {
    erasedAxis: axes[safeAxis],
    keptAxes: keptAxes.map((i) => axes[i]),
    quantale: quantaleSummary,
    consequenceHarm: {
      wPlus,
      wMinus,
      worstFiberHarm: worstBucket?.bayesWeightedHarm ?? 0,
      meanHarm: Number((buckets.reduce((a, b) => a + b.bayesWeightedHarm, 0) / Math.max(1, buckets.length)).toFixed(4)),
    },
    bucketCount: buckets.length,
    collidingBuckets: buckets.filter((b) => !b.bounds.exact_descent_exists).length,
    worstBucket: worstBucket ? {
      bucket: worstBucket.bucket,
      size: worstBucket.size,
      reconnaissanceHullU: hullSet,
      soundInteriorI: interiorSet,
      irreducibleFloorGamma: worstBucket.bounds.irreducible_gap_cardinality,
      exactDescentExists: worstBucket.bounds.exact_descent_exists,
    } : null,
    recovery,
    discrepancyAudit,
  }
}

/**
 * Lens 1A: S4 NFC/NFKD Ingestion Friction (app/engine/ingestion-friction.js)
 * + Chronological Mask-Fatigue Drift across dated Case Desk specimens.
 */
export async function auditIngestionFrictionAndMaskFatigue(docs = [], activeDoc = null) {
  const target = activeDoc || docs[0]
  check(target && typeof target.text === 'string', 'Select a specimen for ingestion friction audit')
  const friction = buildIngestionFrictionAudit({ text: target.text })

  const dated = (docs || [])
    .filter((d) => !d.control && d.text)
    .sort((a, b) => (a.when?.[0] ?? 0) - (b.when?.[0] ?? 0))

  const series = []
  for (const d of dated) {
    const v = await extractMaskFeatureVector(d.text)
    const fv = v.feature_vector
    series.push({
      title: d.title,
      t: d.when?.[0] ?? 0,
      helperVoice: fv.generic_helper_voice_score,
      apiSheen: fv.api_sheen_score,
      irregularity: fv.bounded_irregularity_index,
      resistance: fv.stylometric_regularization_resistance,
    })
  }

  let fatigueStatus = 'SINGLE_SPECIMEN_BASELINE'
  let helperDrift = 0
  let irregularityDrift = 0
  if (series.length >= 2) {
    const first = series[0], last = series.at(-1)
    helperDrift = Number((last.helperVoice - first.helperVoice).toFixed(4))
    irregularityDrift = Number((last.irregularity - first.irregularity).toFixed(4))
    if (helperDrift > 0.08 || irregularityDrift < -0.1) fatigueStatus = 'MASK_FATIGUE_DRIFT_DETECTED'
    else fatigueStatus = 'CHRONOLOGICAL_RESISTANCE_HELD'
  }

  return {
    friction,
    maskFatigue: {
      status: fatigueStatus,
      specimenCount: series.length,
      helperDrift,
      irregularityDrift,
      series,
    },
  }
}

/**
 * EHQ-05 Chamber VII Counterparty Prior-B & Sigma-hat X-Ray Preset (salon.foundry/2).
 * Combines OBJ-01 directional ridge, CLAIM-05 reference canary, HXC1_4 decoy,
 * suspect spoof, and abstention trap — ready to audit or seal straight into 2P Exchange.
 */
export function chamberVIICounterpartyXRayPreset() {
  return validate({
    schema: 'salon.foundry/2',
    title: 'Chamber VII · Counterparty Prior-B & Σ̂ X-Ray',
    brief: 'Audits an adversary’s hidden prior tilt and noise covariance model. Combines an OBJ-01 directional ridge probe, CLAIM-05 correlated-reference canary, HXC1_4 decoy, and quarantined spoofed telemetry.',
    budget: 5,
    axes: ['prior_tilt', 'cov_regime', 'ridge_axis', 'ref_coupled'],
    worlds: [
      { name: 'B0_Iso_Uncoupled', state: [0, 0, 0, 0], weight: 1, edges: [[0, 1]], path: [0, 1, 2] },
      { name: 'B0_Iso_Coupled', state: [0, 0, 1, 1], weight: 1, edges: [[0, 2]], path: [0, 2, 3] },
      { name: 'B0_Poison_Uncoupled', state: [0, 1, 0, 0], weight: 1, edges: [[1, 2]], path: [1, 2, 0] },
      { name: 'B0_Poison_Coupled', state: [0, 1, 1, 1], weight: 1, edges: [[1, 3]], path: [1, 3, 2] },
      { name: 'B1_Iso_Uncoupled', state: [1, 0, 0, 0], weight: 1, edges: [[2, 0]], path: [2, 0, 1] },
      { name: 'B1_Iso_Coupled', state: [1, 0, 1, 1], weight: 1, edges: [[2, 3]], path: [2, 3, 1] },
      { name: 'B1_Poison_Uncoupled', state: [1, 1, 0, 0], weight: 1, edges: [[3, 0]], path: [3, 0, 2] },
      { name: 'B1_Poison_Coupled', state: [1, 1, 1, 1], weight: 1, edges: [[3, 1]], path: [3, 1, 0] },
    ],
    probes: [
      { id: 'obj01', title: 'OBJ-01 Directional Ridge Sniper', tool: 'Observer', slot: 2, steps: [['xor', 0]], labels: ['Flat', 'Ridge-Split'], cost: 1, quality: 'original', after: '' },
      { id: 'claim05', title: 'CLAIM-05 Correlated-Ref Canary', tool: 'Fusion', slot: 3, steps: [['add', 1], ['mod', 2]], labels: ['Uncoupled', 'De-Eclipsed'], cost: 1, quality: 'original', after: '' },
      { id: 'hxc14', title: 'HXC1_4 Square-GLS Decoy', tool: 'Observer', slot: 1, steps: [['mod', 2]], labels: ['Invariant', 'Steered'], cost: 2, quality: 'original', after: 'obj01' },
      { id: 'prior_b', title: 'Counterparty Prior-B Tilt Gate', tool: 'Observer', slot: 0, steps: [['lag', 0], ['mod', 2]], labels: ['Prior-0', 'Prior-1'], cost: 1, quality: 'original', after: 'claim05' },
      { id: 'spoof', title: 'Hostile Telemetry Spoof (Quarantine)', tool: 'Observer', slot: 0, steps: [['flip', 1]], labels: ['Spoof-0', 'Spoof-1'], cost: 1, quality: 'suspect', after: '' },
    ],
  })
}

export const SIGHT_COORDINATES = PHILOLOGICAL_COORDINATES
export const SIGHT_PERTURBATION_OPERATORS = Object.freeze([
  ...DEV_PERTURBATION_OPERATORS,
  ...HELD_OUT_NOVEL_PERTURBATIONS,
])

export function getOpenCandidateExperiments() {
  return buildOpenCandidateMatchedExperiments()
}

const LLM_SMOOTHED_SIGHT_FAMILIES = new Set([
  'lexical_selection',
  'punctuation',
  'orthography',
  'register',
  'discourse',
  'unicode_representational',
])

export function computeTargetPriorSightWeights(targetProfile = TARGET_LLM_PROFILES.unknown_mixed) {
  const sheen = Number(targetProfile?.expectedSheenPrior ?? 0.35)
  const causalKeep = Number(targetProfile?.causalPreservationRate ?? 0.70)
  const formulaRename = Number(targetProfile?.formulaRenameRate ?? 0.55)
  const surfaceWeight = Number(Math.max(0.25, 1 - 0.85 * sheen).toFixed(4))
  const structuralWeight = Number((0.55 + 0.45 * causalKeep).toFixed(4))
  const coordWeights = PHILOLOGICAL_COORDINATES.map((c) => (
    LLM_SMOOTHED_SIGHT_FAMILIES.has(c.family) ? surfaceWeight : structuralWeight
  ))

  const rawSig = 0.32 * (1 - 0.55 * sheen)
  const rawRel = 0.34 * (0.65 + 0.35 * causalKeep)
  const rawSight = 0.34
  const total = rawSig + rawRel + rawSight
  return {
    expectedSheenPrior: sheen,
    causalPreservationRate: causalKeep,
    formulaRenameRate: formulaRename,
    surfaceCoordWeight: surfaceWeight,
    structuralCoordWeight: structuralWeight,
    coordWeights,
    wSig: Number((rawSig / total).toFixed(4)),
    wRel: Number((rawRel / total).toFixed(4)),
    wSight: Number((rawSight / total).toFixed(4)),
    formulaBonusPerMatch: Number((0.18 + 0.14 * formulaRename).toFixed(4)),
  }
}

export function computeWeighted24DSightSimilarity(vecA = [], vecB = [], targetProfile = TARGET_LLM_PROFILES.unknown_mixed) {
  const pw = computeTargetPriorSightWeights(targetProfile)
  const n = Math.min(vecA.length, vecB.length, pw.coordWeights.length)
  if (!n) {
    return { sightCosine: 0, sightL2Dist: 1, sightL2Sim: 0, sightSimilarity: 0, sightDelta: [], priorWeightsUsed: pw }
  }
  let dot = 0, normA = 0, normB = 0, sqDiff = 0, wSum = 0
  const sightDelta = []
  for (let i = 0; i < n; i += 1) {
    const a = Number(vecA[i] || 0)
    const b = Number(vecB[i] || 0)
    const w = pw.coordWeights[i]
    dot += w * a * b
    normA += w * a * a
    normB += w * b * b
    const d = a - b
    sqDiff += w * d * d
    wSum += w
    sightDelta.push(Number(d.toFixed(4)))
  }
  const sightCosine = (normA > 1e-12 && normB > 1e-12)
    ? Number(Math.max(0, Math.min(1, dot / (Math.sqrt(normA) * Math.sqrt(normB)))).toFixed(4))
    : 0
  const sightL2Dist = Number(Math.sqrt(sqDiff / Math.max(wSum, 1e-12)).toFixed(4))
  const sightL2Sim = Number(Math.max(0, Math.min(1, 1 - 2.2 * sightL2Dist)).toFixed(4))
  const sightSimilarity = Number((0.60 * sightCosine + 0.40 * sightL2Sim).toFixed(4))
  return { sightCosine, sightL2Dist, sightL2Sim, sightSimilarity, sightDelta, priorWeightsUsed: pw }
}

/**
 * Primary Instrument: 24D Sight-Setting (R^24) + Open-Candidate Property Reconstructor Psi(X)
 * + Target-LLM-Prior 24D Sight & Stratum-3 Linkage + Live Rupture Beacon / Pinch / SCC Guard
 * + Upgraded WWW Hunt + AI-Interoperable Probe Relay.
 */
function extractGeneralCausalEdges(text = '') {
  const out = []
  const seen = new Set()
  const add = (edge) => {
    const clean = String(edge || '').replace(/\s+/g, ' ').trim()
    if (clean && !seen.has(clean)) { seen.add(clean); out.push(clean) }
  }
  const sentences = String(text || '').split(/(?<=[.!?;])\s+|\n+/).map((s) => s.trim()).filter(Boolean)
  const verbRe = /\b([A-Z]?[A-Za-z0-9_-]+(?:\s+[A-Za-z0-9_-]+){0,3})\s+(delayed|caused|triggered|blocked|prevented|suppressed|masked|shifted|enabled|forced|reduced|increased|dropped|exceeded|halted|concealed|preserved|obscured|diverted|stabilized)\s+([A-Za-z0-9_%-]+(?:\s+[A-Za-z0-9_%-]+){0,4})/i
  const conjRe = /([A-Za-z0-9_%-]+(?:\s+[A-Za-z0-9_%-]+){1,4})\s+\b(because|after|before|unless|whereas|although)\b\s+([A-Za-z0-9_%-]+(?:\s+[A-Za-z0-9_%-]+){1,5})/i
  for (const s of sentences) {
    const vm = s.match(verbRe)
    if (vm) add(`${vm[1].trim()} -[${vm[2].toLowerCase()}]-> ${vm[3].trim()}`)
    const cm = s.match(conjRe)
    if (cm) add(`${cm[3].trim()} -[${cm[2].toLowerCase()}]-> ${cm[1].trim()}`)
  }
  return out.slice(0, 12)
}

export async function reconstructHumanTargetProfile({
  targetText = '',
  baselineDocs = [],
  controlDocs = [],
  allDocs = null,
  targetLlmId = 'openai_gpt6',
  targetModelExact = '',
  probeLlmMode = 'deterministic_local',
  probeModelName = 'Built-In Deterministic Engine',
  perturbationOpId = 'dev_lexical_paraphrase',
  authorizedSideInfoB = {},
  beaconOpts = {},
} = {}) {
  const cleanTarget = String(targetText || '').trim()
  const targetProfile = TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed
  const probeMode = PROBE_LLM_MODES[probeLlmMode] || PROBE_LLM_MODES.deterministic_local
  const priorWeights = computeTargetPriorSightWeights(targetProfile)

  // 1. Frozen V2.1 24-Coordinate Philological Feature Vector (Sight-Scope)
  const sightVector = extractPhilologicalFeatureVector(cleanTarget)
  const selectedOp = SIGHT_PERTURBATION_OPERATORS.find((o) => o.id === perturbationOpId) || SIGHT_PERTURBATION_OPERATORS[0]
  const autoProtected = unique([
    ...(cleanTarget.match(/\b\d{4}-\d{2}-\d{2}\b/g) || []),
    ...(cleanTarget.match(/\b(?:CASE|EXHIBIT|DOCKET|UNIT|VALVE|PIER)[-\s]?\d+[A-Z0-9-]*\b/gi) || []),
  ]).slice(0, 8)
  const perturbedText = selectedOp ? selectedOp.apply(cleanTarget, autoProtected) : cleanTarget
  const sightDisplacement = selectedOp ? measureFinitePerturbationDisplacement({
    sourceText: cleanTarget,
    transformedText: perturbedText,
    perturbationId: selectedOp.id,
    intendedFamilies: selectedOp.intended_families || [],
    protectedLiterals: autoProtected,
  }) : null
  const sightUtility = selectedOp ? evaluateIndependentTransformationUtility(
    { text: cleanTarget, protectedLiterals: autoProtected },
    perturbedText,
  ) : null

  // 2. Frozen V2.1 Open-Candidate Property Reconstructor Psi(X) (ZERO candidatePool!)
  const psiReceipt = await runOpenCandidatePropertyReconstructor({
    observationZ: { transformed_text: cleanTarget },
    authorizedSideInfoB: authorizedSideInfoB || {},
    requestedProperties: [],
  })
  const psiCoords = Object.values(psiReceipt?.candidate_reconstruction?.psi || {}).flat()
  const psiCounts = psiReceipt?.admitted_evidence?.coordinate_counts_by_status || {}

  // 3. Stratum-3 Raw-Text Relational Philology + Target-LLM-Prior Weighted 24D Sight Linkage
  const ctrlTexts = (controlDocs || []).map((c) => String(c.text || '')).filter(Boolean)
  const ctrlSigs = new Set(ctrlTexts.flatMap((t) => signatures(t)))
  const rawRep = extractRawPhilologicalRepresentation(cleanTarget, { witnessId: 'TARGET_OBS' })
  const targetSigs = signatures(cleanTarget).filter((s) => !ctrlSigs.has(s))
  const formulaSignatures = targetSigs.filter((s) => s.startsWith('formula '))
  const causalEdges = unique([
    ...(rawRep.relations || []).map((r) => `${r.subject} -[${r.polarity === 'negated' ? 'NOT ' : ''}${r.predicate}]-> ${r.object}`),
    ...extractGeneralCausalEdges(cleanTarget),
  ]).slice(0, 12)

  const substrate = classifySourceSubstrate(cleanTarget)
  const chi = Number((Number(scoreCompletionPrior(cleanTarget)) || 0).toFixed(3))
  const lower = cleanTarget.toLowerCase()
  const matchedSheenMarkers = targetProfile.sheenMarkers.filter((m) => lower.includes(m))

  const nonCtrlBaselines = (baselineDocs || []).filter((b) => !b.control && String(b.text || '').trim() && String(b.text || '').trim() !== cleanTarget)
  const baselineRankings = nonCtrlBaselines.map((b, idx) => {
    const baseSigs = new Set(signatures(b.text).filter((s) => !ctrlSigs.has(s)))
    const sharedSigs = targetSigs.filter((s) => baseSigs.has(s))
    const sharedFormulas = formulaSignatures.filter((s) => baseSigs.has(s))
    const baseRep = extractRawPhilologicalRepresentation(b.text, { witnessId: `BASE_${idx}` })
    const rel = compareRelationalRepresentations(baseRep, rawRep, b.text, cleanTarget)
    const jRel = Number(Math.max(
      Number(rel.exact_directed_relational_jaccard ?? 0),
      Number(rel.proposition_jaccard ?? 0) * 0.85,
    ).toFixed(3))
    const sigOverlap = targetSigs.length ? Number((sharedSigs.length / targetSigs.length).toFixed(3)) : 0

    // 24D Sight-Vector Linkage with Target-LLM Prior Weighting
    const baseSight = extractPhilologicalFeatureVector(b.text)
    const sightMatch = computeWeighted24DSightSimilarity(sightVector.vector, baseSight.vector, targetProfile)
    const formulaBonus = sharedFormulas.length
      ? Math.min(0.35, priorWeights.formulaBonusPerMatch * sharedFormulas.length)
      : 0
    const composite = priorWeights.wSig * sigOverlap + priorWeights.wRel * jRel + priorWeights.wSight * sightMatch.sightSimilarity + formulaBonus
    const linkScore = Number(Math.min(1, composite).toFixed(3))
    return {
      title: b.title || 'Baseline Human Specimen',
      scope: b.scope || 'PRIVATE',
      linkScore,
      jRel,
      sightCosine: sightMatch.sightCosine,
      sightL2Dist: sightMatch.sightL2Dist,
      sightSimilarity: sightMatch.sightSimilarity,
      sightVector: baseSight.vector,
      sightDeltaToTarget: sightMatch.sightDelta,
      directionFlip: Boolean(rel.direction_flip_detected),
      polarityFlip: Boolean(rel.polarity_flip_detected),
      sigOverlap,
      sharedFormulaCount: sharedFormulas.length,
      sharedFormulas: sharedFormulas.map((s) => s.slice(8)),
      sharedSample: sharedSigs.slice(0, 6),
    }
  }).sort((a, b) => b.linkScore - a.linkScore)

  const topMatch = baselineRankings[0] || null
  const jRelTop = topMatch ? topMatch.jRel : Number((rawRep.relations?.length ? Math.min(1, rawRep.relations.length * 0.25) : 0).toFixed(3))
  const sutureTension = Number((chi - jRelTop).toFixed(3))

  // 4. Live Rupture Beacon & Arrival Strip + Plane 4 Pinch Audit + Plane 1 Tarjan SCC Guard
  const corpusDocs = Array.isArray(allDocs) && allDocs.length ? allDocs : [...(baselineDocs || []), ...(controlDocs || [])]
  const nonCtrlCorpus = corpusDocs.filter((d) => !d.control && String(d.text || '').trim())

  let ruptureBeaconStrip = null
  const ruptureAnchors = []
  if (nonCtrlCorpus.length >= 1) {
    try {
      const dated = nonCtrlCorpus.map((d, i) => ({
        ...d,
        when: Array.isArray(d.when) && d.when.length === 2 ? d.when : [i + 1, i + 1],
      }))
      const clockRows = editionsToClockLadder(dated)
      const traj = trajectory(clockRows)
      const trajRows = Array.isArray(traj) ? traj : (traj?.rows || [])
      const dualReceiver = runDualReceiverBeaconAudit(trajRows, {
        piStar: beaconOpts.piStar ?? 6.0,
        morpheusRate: beaconOpts.morpheusRate ?? 0.28,
        prcsaRate: beaconOpts.prcsaRate ?? 0.16,
        horizonT: beaconOpts.horizonT ?? 8.0,
      })
      const harborRouting = runHarborApertureRouting(trajRows, cleanTarget, { chi })
      const openRatio = trajRows.length ? trajRows.filter((r) => r.rupture === true).length / trajRows.length : 0.5
      const beaconCount = trajRows.filter((r) => r.beacon === true).length
      const zoneHit = trajRows.some((r) => r.zone === true)
      const harborIR = await evaluateHarborAndEscalationCoordinates({
        deltaObs: Math.min(0.95, 0.35 + openRatio * 0.5),
        etaN: 0.09,
        sigma: 0.06,
        gamma: 0.25,
        chi: zoneHit ? Math.max(chi, 0.62) : chi,
        beta: 0.72,
        rho: 0.2,
        persistence: Math.min(1, beaconCount / Math.max(1, trajRows.length) + 0.25),
        activeSigma: true,
      })
      const hp = harborIR.payload.historical_aperture_emergency_predicate
      const deltaMorpheus = harborIR.payload.preventive_preservation.delta_morpheus
      ruptureBeaconStrip = {
        rupturePresent: dualReceiver.flags.hasRupture,
        beaconPresent: dualReceiver.flags.hasBeacon,
        highPiZone: dualReceiver.flags.hasHighPiZone,
        regime: dualReceiver.regime,
        observedPi: dualReceiver.observedPi,
        piStar: dualReceiver.piStar,
        H_E: hp.H_E,
        R_c: hp.R_c,
        deltaMorpheus,
        routeState: hp.route_state,
        pMorpheusFirst: dualReceiver.probabilities.pMorpheusFirst,
        pPrcsaFirst: dualReceiver.probabilities.pPrcsaFirst,
        harborFunction: harborRouting.harborFunction,
        apertureDecision: harborRouting.decision,
        datedCount: dated.length,
        standing: dualReceiver.standing,
      }
      if (dualReceiver.flags.hasRupture || dualReceiver.flags.hasBeacon) {
        const allDates = unique(nonCtrlCorpus.flatMap((d) => String(d.text || '').match(/\b20\d{2}-\d{2}-\d{2}\b/g) || []))
        const allIds = unique(nonCtrlCorpus.flatMap((d) => String(d.text || '').match(/\b(?:EXHIBIT|CASE|DOCKET|VALVE)[-\s]?\d+[A-Z0-9-]*\b/gi) || []))
        ruptureAnchors.push(...allDates.slice(0, 2), ...allIds.slice(0, 2))
      }
    } catch {
      ruptureBeaconStrip = null
    }
  }

  let pinchAudit = null
  if (nonCtrlCorpus.length >= 2 && cleanTarget) {
    try {
      pinchAudit = await runCasePinchAudit(nonCtrlCorpus, cleanTarget, controlDocs || [], 2)
    } catch {
      pinchAudit = null
    }
  }

  let citogenesisAudit = null
  if (corpusDocs.length >= 2) {
    try {
      const admittedDocs = await Promise.all(corpusDocs.map(async (d, idx) => {
        if (d.digest && Array.isArray(d.when)) return d
        const item = await admit({
          title: d.title || `Doc ${idx + 1}`,
          text: String(d.text || ''),
          scope: d.scope === 'WWW' && /^https:\/\//i.test(String(d.url || '')) ? 'WWW' : 'PRIVATE',
          when: Array.isArray(d.when) && d.when.length === 2 ? d.when : [idx + 1, idx + 1],
          genre: d.genre || 'memo',
          url: d.scope === 'WWW' && /^https:\/\//i.test(String(d.url || '')) ? d.url : '',
        })
        item.control = d.control === true
        return item
      }))
      const g = study(admittedDocs, 'COMPARE', admittedDocs.length)
      citogenesisAudit = await auditCitogenesisSCC(g)
    } catch {
      citogenesisAudit = null
    }
  }

  const topSightCoords = PHILOLOGICAL_COORDINATES
    .map((c, idx) => ({ id: c.id, family: c.family, value: sightVector.vector[idx] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)
    .map((c) => `${c.id}=${c.value.toFixed(2)}`)
  const psiInferredSummary = psiCoords
    .filter((c) => c.epistemic_status === 'INFERENTIALLY_RECOVERED' || c.epistemic_status === 'SET_VALUED_AMBIGUOUS')
    .slice(0, 6)
    .map((c) => `${c.property_key}[${c.epistemic_status}]=${c.value !== null ? JSON.stringify(c.value) : c.compatible_alternatives.join('|')}`)

  const wwwSearch = buildWwwHumanSearchQueries(cleanTarget, targetLlmId, {
    controlTexts: ctrlTexts,
    causalRelations: rawRep.relations || [],
    psiCoords,
    ruptureAnchors,
  })
  const probePrompt = buildHumanReconProbePrompt({
    targetText: cleanTarget,
    targetLlmId,
    targetModelExact,
    probeModelName,
    rareAnchors: wwwSearch.rareAnchors,
    formulaSkeletons: wwwSearch.formulaSkeletons,
    causalTriples: causalEdges.slice(0, 6),
    topSightCoords,
    psiInferredSummary,
  })

  let reconstructionVerdict = 'SYNTHETIC_OR_INSUFFICIENT_HUMAN_SIGNAL'
  if (targetLlmId === 'direct_human' || substrate?.state === 'user-authored-likely') {
    reconstructionVerdict = topMatch && topMatch.linkScore >= 0.30
      ? 'DIRECT_HUMAN_ORIGIN_LINKED'
      : 'UNMEDIATED_HUMAN_SIGNAL_DETECTED'
  } else if ((topMatch && topMatch.linkScore >= 0.20) || formulaSignatures.length > 0 || causalEdges.length > 0) {
    reconstructionVerdict = matchedSheenMarkers.length > 0 || chi >= 0.30
      ? 'AI_REWRITTEN_HUMAN_INPUT_DETECTED'
      : 'RESIDUAL_HUMAN_STRUCTURE_DETECTED'
  }

  return {
    targetProfile,
    priorWeights,
    probeMode,
    probeModelName,
    reconstructionVerdict,
    substrate,
    chiPhase14: chi,
    jRel: jRelTop,
    sutureTension,
    matchedSheenMarkers,
    causalEdges: causalEdges.slice(0, 10),
    formulaSkeletons: wwwSearch.formulaSkeletons,
    rareAnchors: wwwSearch.rareAnchors,
    wwwQueries: wwwSearch.queries,
    baselineRankings,
    ruptureBeaconStrip,
    pinchAudit,
    citogenesisAudit,
    probePrompt,
    sightVector,
    sightOperator: selectedOp ? { id: selectedOp.id, label: selectedOp.label || selectedOp.id, intendedFamilies: selectedOp.intended_families || [] } : null,
    perturbedText,
    sightDisplacement,
    sightUtility,
    psiReceipt,
    psiCoords,
    psiCounts,
  }
}

/**
 * Closed-Loop Probe Re-Sighting (DEF-08 Separated):
 * Deterministically scores an External Relay / BYOK Probe LLM's reconstructed draft
 * against the Case Locker baselines via 24D Sight-Setting + Stratum-3 J_rel + Formulas
 * WITHOUT ever elevating model output to ground truth or altering Locker custody.
 */
export function resightProbeReconstruction({
  probeDraftText = '',
  originalTargetText = '',
  baselineDocs = [],
  controlDocs = [],
  targetLlmId = 'direct_human',
} = {}) {
  const cleanProbe = String(probeDraftText || '').trim()
  check(cleanProbe.length > 0, 'Paste or receive a Probe LLM reconstruction before re-sighting')
  const cleanTarget = String(originalTargetText || '').trim()
  // Probe draft attempts to reconstruct unmediated human text, so compare under direct_human prior
  const directPrior = TARGET_LLM_PROFILES.direct_human
  const pw = computeTargetPriorSightWeights(directPrior)
  const ctrlSigs = new Set((controlDocs || []).flatMap((c) => signatures(c.text || '')))

  const probeSight = extractPhilologicalFeatureVector(cleanProbe)
  const probeRep = extractRawPhilologicalRepresentation(cleanProbe, { witnessId: 'PROBE_HYPOTHESIS_DEF08' })
  const probeSigs = signatures(cleanProbe).filter((s) => !ctrlSigs.has(s))
  const probeFormulas = probeSigs.filter((s) => s.startsWith('formula '))

  let targetEchoSight = null
  if (cleanTarget) {
    const tgtSight = extractPhilologicalFeatureVector(cleanTarget)
    targetEchoSight = computeWeighted24DSightSimilarity(probeSight.vector, tgtSight.vector, TARGET_LLM_PROFILES[targetLlmId] || directPrior)
  }

  const nonCtrlBaselines = (baselineDocs || []).filter((b) => !b.control && String(b.text || '').trim() && String(b.text || '').trim() !== cleanTarget)
  const rankings = nonCtrlBaselines.map((b, idx) => {
    const baseSigs = new Set(signatures(b.text).filter((s) => !ctrlSigs.has(s)))
    const sharedSigs = probeSigs.filter((s) => baseSigs.has(s))
    const sharedFormulas = probeFormulas.filter((s) => baseSigs.has(s))
    const baseRep = extractRawPhilologicalRepresentation(b.text, { witnessId: `RESIGHT_BASE_${idx}` })
    const rel = compareRelationalRepresentations(baseRep, probeRep, b.text, cleanProbe)
    const jRel = Number(Math.max(
      Number(rel.exact_directed_relational_jaccard ?? 0),
      Number(rel.proposition_jaccard ?? 0) * 0.85,
    ).toFixed(3))
    const sigOverlap = probeSigs.length ? Number((sharedSigs.length / probeSigs.length).toFixed(3)) : 0
    const baseSight = extractPhilologicalFeatureVector(b.text)
    const sm = computeWeighted24DSightSimilarity(probeSight.vector, baseSight.vector, directPrior)
    const formulaBonus = sharedFormulas.length ? Math.min(0.35, pw.formulaBonusPerMatch * sharedFormulas.length) : 0
    const linkScore = Number(Math.min(1, pw.wSig * sigOverlap + pw.wRel * jRel + pw.wSight * sm.sightSimilarity + formulaBonus).toFixed(3))
    return {
      title: b.title || `Baseline ${idx + 1}`,
      scope: b.scope || 'PRIVATE',
      linkScore,
      sightCosine: sm.sightCosine,
      sightL2Dist: sm.sightL2Dist,
      sightSimilarity: sm.sightSimilarity,
      jRel,
      sigOverlap,
      sharedFormulaCount: sharedFormulas.length,
    }
  }).sort((a, b) => b.linkScore - a.linkScore)

  const top = rankings[0] || null
  const echoWarning = Boolean(targetEchoSight && targetEchoSight.sightCosine >= 0.96 && (!top || top.linkScore < 0.35))
  return {
    epistemicStanding: 'DEF-08_UNVERIFIED_MODEL_HYPOTHESIS_NOT_GROUND_TRUTH',
    elevatedToGroundTruth: false,
    lockerMutated: false,
    probeCharCount: cleanProbe.length,
    probeSightVector: probeSight.vector,
    probeCausalEdgeCount: (probeRep.relations || []).length,
    probeFormulaCount: probeFormulas.length,
    targetEchoCosine: targetEchoSight?.sightCosine ?? null,
    echoWarning,
    topMatch: top,
    rankings,
    standingNote: 'DEF-08 Separation: Probe output is scored deterministically as an unverified candidate hypothesis; it never enters Locker ground truth or overrides human adjudication.',
  }
}

export async function runFullSightSettingCalibration(docs = []) {
  const nonCtrl = (docs || []).filter((d) => !d.control && String(d.text || '').trim().length >= 30)
  const useCustom = nonCtrl.length >= 4
  const corpus = useCustom
    ? nonCtrl.slice(0, 8).map((d, i) => ({
      id: `CASE_${i + 1}`,
      author: d.scope === 'WWW' ? 'Public_Surface' : 'Private_Origin',
      genre: d.genre || (i % 2 === 0 ? 'memo' : 'briefing'),
      text: d.text,
      protectedLiterals: unique([
        ...(d.text.match(/\b\d{4}-\d{2}-\d{2}\b/g) || []),
        ...(d.text.match(/\b(?:CASE|EXHIBIT|DOCKET|VALVE)[-\s]?\d+[A-Z0-9-]*\b/gi) || []),
      ]),
    }))
    : DEFAULT_CALIBRATION_CORPUS
  const report = await runPhilologicalSightSetting(corpus)
  return { sourceCorpus: useCustom ? 'ACTIVE_CASE_LOCKER' : 'FROZEN_V21_CALIBRATION_CORPUS', report }
}

export async function runMatchedOpenCandidateExperiment(expId = null) {
  const exps = buildOpenCandidateMatchedExperiments()
  const exp = exps.find((e) => e.id === expId) || exps[0]
  const receipt = await runOpenCandidatePropertyReconstructor({
    observationZ: exp.observation_Z,
    authorizedSideInfoB: exp.authorized_side_info_B,
    requestedProperties: exp.requested_properties,
  })
  const evaluation = evaluateOpenCandidateReconstruction(receipt, exp.ground_truth)
  return { experiment: exp, receipt, evaluation, allExperiments: exps.map((e) => ({ id: e.id, title: e.title || e.id })) }
}

export async function runFrozenGeometryAndAchSuite() {
  const anisotropic = runAnisotropicVisibilityExperiment()
  const contraction = runContractionVsErasureExperiment()
  const achBattery = runAdversarialEpistemologyBattery()
  return { anisotropic, contraction, achBattery }
}

export async function runFrozenRuptureAndLoomSuite() {
  const ruptureSuite = runRuptureDiscriminationSuite()
  const relationalControls = runRelationalChallengeControls()
  const loomAudit = runLoomRelationalChannelAudit()
  return { ruptureSuite, relationalControls, loomAudit }
}

export async function runFrozenV21Audit(kind = 'gates') {
  if (kind === 'finite') return { kind, report: runFiniteWorldGuardrailBattery() }
  if (kind === 'latifa') return { kind, report: await runLatifaInquiryReserveSuite() }
  if (kind === 'v21') return { kind, report: await runV21QualificationCampaign({ seed: 6132026 }) }
  return { kind: 'gates', report: await runFullQualificationSuite({ seed: 6132026 }) }
}

export async function verifyExternalSalonPacket(packetObj, {
  groundTruthSaltHex = '',
  parametersSaltHex = '',
  trustedPublicKeysJwk = null,
  requireArchived = true,
} = {}) {
  const structure = validateSalonPacketStructure(packetObj)
  const integrity = await verifySalonPacketIntegrity(packetObj, {
    groundTruthSaltHex: groundTruthSaltHex || undefined,
    parametersSaltHex: parametersSaltHex || undefined,
    trustedPublicKeysJwk: trustedPublicKeysJwk || undefined,
    requireArchived: Boolean(requireArchived),
  })
  const blindAudit = auditSalonBlindEligibility(packetObj)
  return { structure, integrity, blindAudit }
}

export async function buildSampleVerifiedSalonPacket() {
  const sealed = await sealPlayableChallenge({
    hostAlias: 'Lab_Assistant_A',
    hostPlatform: 'Human / Local',
    modeId: 'blind_paraphrase',
    roundTitle: 'Sample V2.1 Verified Round (Hydraulic Relay)',
    secretText: 'On 2026-11-04, Valve 4B delayed basin stabilization after pump pressure dropped 14%. Do not reset the gauge before the morning shift.',
    keyFacts: '2026-11-04, Valve 4B, 14%, morning shift',
    maskedClue: 'An external summary reported a mid-teens pressure drop when a secondary flow gate paused stabilization prior to the next shift change.',
    isPractice: true,
  })
  const guess = await lockChallengerGuess({
    challengeInput: sealed.challengeCode,
    challengerAlias: 'Lab_Assistant_B',
    challengerPlatform: 'Human / Local',
    guessText: 'Hidden mechanism likely involves a named valve delaying basin stabilization with a ~14% pressure drop before a morning shift handover.',
    abstentions: 'Exact date and specific valve identifier remain unrecoverable from surface clue alone.',
    reasoning: 'Secondary flow gate and mid-teens pressure drop point to hydraulic delay before handover without inventing exact IDs.',
  })
  const scored = await revealAndScoreRound({
    challengeInput: sealed.challengeCode,
    hostUnlockInput: sealed.hostUnlockCode,
    guessInputs: [guess.guessCode],
  })
  return {
    packet: scored.archivedPacket,
    groundTruthSaltHex: scored.groundTruthSaltHex || '',
    parametersSaltHex: scored.parametersSaltHex || '',
  }
}

/**
 * Operationalizes selected non-control specimens into a live, synthesizable
 * 24-Coordinate Voice & Structure Biometric (centroid mu_phi, per-coordinate spread sigma_phi,
 * invariant structural anchors, Stratum-3 causal skeleton, and variable-invariant formulas).
 */
export function compileCorpusBiometric({
  docs = [],
  controlDocs = [],
  label = 'Active Corpus Biometric',
} = {}) {
  const active = (docs || []).filter((d) => !d.control && String(d.text || '').trim().length > 0)
  const ctrlTexts = (controlDocs || []).map((c) => String(c.text || '')).filter(Boolean)
  const ctrlSigs = new Set(ctrlTexts.flatMap((t) => signatures(t)))
  const dim = PHILOLOGICAL_COORDINATES.length

  if (!active.length) {
    return {
      schema: 'td613.recon-salon.voice-biometric/v1',
      label,
      specimenCount: 0,
      specimenTitles: [],
      biometricStrength: 'EMPTY',
      dimension: dim,
      meanVector: Array(dim).fill(0),
      stdVector: Array(dim).fill(0),
      stabilityVector: Array(dim).fill(0),
      coordinates: [],
      invariantAnchors: [],
      volatileSurface: [],
      causalSkeleton: [],
      formulaSkeletons: [],
      rareAnchors: [],
      claimCeiling: 'Biometric profile ranks structural consistency across texts; it never constitutes standalone legal or identity proof.',
    }
  }

  const vectors = active.map((d) => extractPhilologicalFeatureVector(d.text).vector)
  const meanVector = []
  const stdVector = []
  const stabilityVector = []
  const coordinates = []

  for (let i = 0; i < dim; i += 1) {
    const vals = vectors.map((v) => Number(v[i] || 0))
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    const variance = vals.length > 1
      ? vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length
      : 0
    const std = Math.sqrt(variance)
    const stability = Math.max(0, Math.min(1, 1 - 2.5 * std))
    const coord = PHILOLOGICAL_COORDINATES[i]
    meanVector.push(Number(mean.toFixed(4)))
    stdVector.push(Number(std.toFixed(4)))
    stabilityVector.push(Number(stability.toFixed(4)))
    coordinates.push({
      index: i,
      id: coord.id,
      family: coord.family,
      label: coord.label || coord.id.replace(/_/g, ' '),
      mean: Number(mean.toFixed(4)),
      std: Number(std.toFixed(4)),
      stability: Number(stability.toFixed(4)),
      invariantScore: Number((mean * (0.45 + 0.55 * stability)).toFixed(4)),
    })
  }

  const invariantAnchors = [...coordinates]
    .sort((a, b) => b.invariantScore - a.invariantScore)
    .slice(0, 6)
  const volatileSurface = [...coordinates]
    .sort((a, b) => b.std - a.std || b.mean - a.mean)
    .slice(0, 5)

  const causalEdges = []
  const formulaSet = new Set()
  const anchorSet = new Set()
  for (let idx = 0; idx < active.length; idx += 1) {
    const text = String(active[idx].text || '')
    const rep = extractRawPhilologicalRepresentation(text, { witnessId: `BIO_${idx}` })
    for (const r of (rep.relations || [])) {
      const edgeStr = `${r.subject} -[${r.polarity === 'negated' ? 'NOT ' : ''}${r.predicate}]-> ${r.object}`
      if (!causalEdges.includes(edgeStr)) causalEdges.push(edgeStr)
    }
    for (const edgeStr of extractGeneralCausalEdges(text)) {
      if (!causalEdges.includes(edgeStr)) causalEdges.push(edgeStr)
    }
    for (const p of (rep.propositions || [])) {
      const propStr = `PROP:${p}`
      if (!causalEdges.includes(propStr)) causalEdges.push(propStr)
    }
    for (const sig of signatures(text)) {
      if (ctrlSigs.has(sig)) continue
      if (sig.startsWith('formula ')) formulaSet.add(sig.slice(8))
    }
    const wq = buildWwwHumanSearchQueries(text, 'direct_human', { controlTexts: ctrlTexts })
    for (const a of (wq.rareAnchors || [])) anchorSet.add(a)
  }

  return {
    schema: 'td613.recon-salon.voice-biometric/v1',
    label,
    specimenCount: active.length,
    specimenTitles: active.map((d) => d.title || 'Specimen'),
    biometricStrength: active.length >= 3
      ? 'MULTI_SPECIMEN_BIOMETRIC'
      : active.length === 2
        ? 'DUAL_SPECIMEN_BIOMETRIC'
        : 'SINGLE_SPECIMEN_BASELINE',
    dimension: dim,
    meanVector,
    stdVector,
    stabilityVector,
    coordinates,
    invariantAnchors,
    volatileSurface,
    causalSkeleton: causalEdges.slice(0, 12),
    formulaSkeletons: [...formulaSet].slice(0, 8),
    rareAnchors: [...anchorSet].slice(0, 12),
    claimCeiling: 'Biometric profile operationalizes structural & relational invariants across specimens; human adjudication remains sovereign and structural similarity never substitutes for external custody.',
  }
}

export const CARTRIDGE_POSTURES = Object.freeze({
  recon_recovery: {
    id: 'recon_recovery',
    label: 'Reconnaissance · Input & Attribution Recovery',
    shortLabel: 'Hunt & Recover',
    summary: 'Equips a private LLM to reconstruct probable human inputs behind AI-rewritten text and hunt corroborating open-web posts using your 24D biometric & causal invariants.',
  },
  counter_recon_shield: {
    id: 'counter_recon_shield',
    label: 'Counter-Recon · Anti-Reconstructive Shield',
    shortLabel: 'Mask & Shield',
    summary: 'Operationalizes your biometric in reverse—telling a private LLM which exact 24D features, formulas, and causal edges expose authorship so it can help reshape an outgoing draft safely.',
  },
  research_synthesis: {
    id: 'research_synthesis',
    label: 'Research Transfer · Portable Archival & Synthesis',
    shortLabel: 'Archive & Synthesize',
    summary: 'Packages the 24D biometric, open-candidate Ψ(X) findings, pinch/echo guards, and rupture timing into a clean portable research interface for local private-LLM analysis.',
  },
})

/**
 * Synthesizes a transferable Private-LLM Biometric Interface (System Prompt + Structured JSON Cartridge)
 * suitable for local Ollama / LM Studio / vLLM or private BYOK frontier models.
 */
export function synthesizePrivateLlmCartridge({
  biometric = null,
  reconProfile = null,
  posture = 'recon_recovery',
  targetLlmId = 'openai_gpt6',
  targetModelExact = '',
  recipientEngine = 'Local Private LLM (Ollama / LM Studio / vLLM / BYOK)',
  activeTargetText = '',
} = {}) {
  const bio = biometric || compileCorpusBiometric()
  const post = CARTRIDGE_POSTURES[posture] || CARTRIDGE_POSTURES.recon_recovery
  const tProfile = TARGET_LLM_PROFILES[targetLlmId] || TARGET_LLM_PROFILES.unknown_mixed
  const targetLabel = targetModelExact ? `${tProfile.label} [${targetModelExact}]` : tProfile.label

  const topInv = (bio.invariantAnchors || []).map((c) => `${c.id}=${c.mean} (stability ${c.stability})`).join(', ') || 'Load specimens to populate'
  const topVol = (bio.volatileSurface || []).map((c) => `${c.id} (sd=${c.std})`).join(', ') || 'Single specimen (spread pending)'
  const causalLines = (bio.causalSkeleton || []).slice(0, 6).join(' | ') || 'None extracted yet'
  const formulaLines = (bio.formulaSkeletons || []).join(', ') || 'None extracted'
  const anchorLines = (bio.rareAnchors || []).slice(0, 8).join(', ') || 'None extracted'
  const psiFindings = (reconProfile?.psiCoords || [])
    .filter((c) => c.epistemic_status === 'INFERENTIALLY_RECOVERED' || c.epistemic_status === 'SET_VALUED_AMBIGUOUS')
    .slice(0, 6)
    .map((c) => `${c.property_key} [${c.epistemic_status}]`)
    .join(' · ') || 'None yet'
  const pinchState = reconProfile?.pinchAudit
    ? (reconProfile.pinchAudit.pinchCollapse ? `PINCH COLLAPSE (|F_joint|=${reconProfile.pinchAudit.jointSize})` : `k-SAFE (|F_joint|=${reconProfile.pinchAudit.jointSize})`)
    : 'Not evaluated'
  const ruptureState = reconProfile?.ruptureBeaconStrip
    ? `Rupture=${reconProfile.ruptureBeaconStrip.rupturePresent ? 'PRESENT' : 'ABSENT'}, Δ_Morpheus=${reconProfile.ruptureBeaconStrip.deltaMorpheus}, Harbor=${reconProfile.ruptureBeaconStrip.harborFunction}`
    : 'Not evaluated'

  let directiveBlock = ''
  if (post.id === 'counter_recon_shield') {
    directiveBlock = [
      'OPERATIONAL MISSION — ANTI-RECONSTRUCTIVE SHIELD (DEFENSIVE):',
      '1. Use the 24D Voice Biometric below as an EXPOSURE MAP of what makes the author identifiable.',
      '2. When rewriting an outgoing draft, deliberately shift the top Invariant Structural Anchors and break variable-renamed formula skeletons without distorting factual truth or flipping causal polarity unless instructed.',
      '3. Preserve all declared Anti-Equivalences (OPERAHOUSE ≠ OPERA, DELAY ≠ RUPTURE) and do not invent generic AI summary boilerplate ("Here is a clear summary", "In summary") that raises Suture Tension (χ − J_rel).',
      '4. Flag any phrasing that triggers Cross-Surface Pinch Collapse or leaks rare domain anchors.',
    ].join('\n')
  } else if (post.id === 'research_synthesis') {
    directiveBlock = [
      'OPERATIONAL MISSION — CROSS-DISCIPLINARY RESEARCH & ARCHIVAL SYNTHESIS:',
      '1. Treat this 24D Voice Biometric and Open-Candidate Ψ(X) state as an inspectable corpus index—never as proof of identity.',
      '2. Distinguish directly observed surface facts (0 inferential credit), inferred relations, set-valued ambiguities, and unresolved unknowns.',
      '3. Preserve source provenance, echo-loop effective roots (n_eff / N), and disagreement across record/testimony/behavior without forcing false closure.',
    ].join('\n')
  } else {
    directiveBlock = [
      'OPERATIONAL MISSION — RECONNAISSANCE & HUMAN INPUT RECOVERY:',
      `1. Target mediation prior: ${targetLabel} (${tProfile.signatureNote}).`,
      '2. Use the 24D Voice Biometric and Stratum-3 causal skeleton below to separate genuine human cognitive structure from AI mediation polish.',
      '3. Reconstruct probable unmediated human inputs, propose targeted open-web search queries excluding AI summary clichés, and mark every uncertain slot [UNRESOLVED].',
      '4. DEF-08 Quarantine: Outputs remain unverified hypotheses for deterministic re-sighting in Recon Salon; never fabricate identity proof.',
    ].join('\n')
  }

  const systemPrompt = [
    `[TD613 RECON SALON · PORTABLE PRIVATE-LLM BIOMETRIC INTERFACE]`,
    `Posture: ${post.label}`,
    `Intended Private Engine: ${recipientEngine}`,
    `Biometric Corpus: ${bio.specimenCount} specimen(s) [${bio.biometricStrength}]`,
    ``,
    directiveBlock,
    ``,
    `COMPILED 24-COORDINATE VOICE & STRUCTURE BIOMETRIC (φ ∈ ℝ²⁴):`,
    `- Top Author-Invariant Coordinates: ${topInv}`,
    `- High-Variance Surface Coordinates: ${topVol}`,
    `- Stratum-3 Causal Skeleton: ${causalLines}`,
    `- Variable-Invariant Formula Skeletons: ${formulaLines}`,
    `- Non-Boilerplate Domain Anchors: ${anchorLines}`,
    `- Open-Candidate Ψ(X) Findings (0 echo credit): ${psiFindings}`,
    `- Privacy Pinch / Timing Status: ${pinchState} · ${ruptureState}`,
    activeTargetText ? `\nACTIVE OBSERVED TARGET TEXT:\n"""\n${String(activeTargetText).trim()}\n"""` : '',
    ``,
    `EPISTEMIC BOUNDARY: ${bio.claimCeiling}`,
  ].filter(Boolean).join('\n')

  const cartridge = {
    schema: 'td613.recon-salon.private-llm-biometric-cartridge/v1',
    synthesized_at_utc: new Date().toISOString(),
    posture: post.id,
    posture_label: post.label,
    recipient_engine: recipientEngine,
    target_mediation_prior: {
      id: tProfile.id,
      label: targetLabel,
      expectedSheenPrior: tProfile.expectedSheenPrior,
      causalPreservationRate: tProfile.causalPreservationRate,
      formulaRenameRate: tProfile.formulaRenameRate,
    },
    biometric: {
      label: bio.label,
      specimen_count: bio.specimenCount,
      specimen_titles: bio.specimenTitles,
      strength: bio.biometricStrength,
      mean_vector_24d: bio.meanVector,
      std_vector_24d: bio.stdVector,
      stability_vector_24d: bio.stabilityVector,
      invariant_anchors: bio.invariantAnchors,
      volatile_surface: bio.volatileSurface,
      causal_skeleton: bio.causalSkeleton,
      formula_skeletons: bio.formulaSkeletons,
      rare_anchors: bio.rareAnchors,
    },
    live_context: {
      active_target_text: activeTargetText || null,
      psi_receipt_sha256: reconProfile?.psiReceipt?.receipt_sha256 || null,
      psi_counts: reconProfile?.psiCounts || null,
      pinch_audit: reconProfile?.pinchAudit || null,
      citogenesis_scc: reconProfile?.citogenesisAudit ? {
        rawCount: reconProfile.citogenesisAudit.rawCount,
        nEff: reconProfile.citogenesisAudit.nEff,
        isAcyclicDag: reconProfile.citogenesisAudit.isAcyclicDag,
      } : null,
      rupture_beacon_strip: reconProfile?.ruptureBeaconStrip || null,
      www_queries: reconProfile?.wwwQueries || [],
    },
    def08_quarantine: {
      epistemic_standing: 'DEF-08_UNVERIFIED_MODEL_HYPOTHESIS_NOT_GROUND_TRUTH',
      elevated_to_ground_truth: false,
    },
    system_prompt: systemPrompt,
  }

  return { posture: post, systemPrompt, cartridge }
}
