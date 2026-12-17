// Cross-workbench AIINT/CI interoperability bridge.
// Connects Authorship/Stemma, Rupture Clocks, Black-Box Observer, Release Firewall,
// and Scenario Builder without mutating frozen apparatus or claiming external authority.
import { bit, check, partition, range, unique } from './field.js'
import { validate, inspect, strategy, sample } from './foundry.js'
import { admit, study, roots, signatures, trajectory } from './archive.js'
import { transmission } from './transmission.js'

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
