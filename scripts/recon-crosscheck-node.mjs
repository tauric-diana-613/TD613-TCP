/**
 * Pure-Node cross-platform independent rational & decimal oracles (zero Python requirement).
 * Reproduces 100% of scripts/recon-crosscheck.py (192 policy checks, 256 interval checks,
 * 96 exact BigInt rational posterior checks) and scripts/recon-precision-oracle.py (14 cases).
 */
import assert from 'node:assert/strict'
import { custom } from '../app/engine/recon-salon-v3/bell-archive/field.js'
import { resilience } from '../app/engine/recon-salon-v3/bell-archive/resilience.js'
import { forecastRisk, observer } from '../app/engine/recon-salon-v3/bell-archive/inverse.js'
import { grade } from '../app/engine/recon-salon-v3/bell-archive/duet.js'
import { compile, fuse } from '../app/engine/recon-salon-v3/bell-archive/fusion.js'

function createRng(seed = 6131852) {
  let state = BigInt(seed) & ((1n << 64n) - 1n)
  if (state === 0n) state = 0x9e3779b97f4a7c15n
  const nextU64 = () => {
    state ^= state >> 12n
    state ^= (state << 25n) & ((1n << 64n) - 1n)
    state ^= state >> 27n
    return (state * 0x2545f4914f6cdd1dn) & ((1n << 64n) - 1n)
  }
  const randInt = (lo, hi) => lo + Number(nextU64() % BigInt(hi - lo + 1))
  const randRange = (n) => Number(nextU64() % BigInt(n))
  const sampleDistinct = (lo, hi, count) => {
    const pool = []
    for (let v = lo; v <= hi; v++) pool.push(v)
    for (let i = 0; i < count; i++) {
      const j = i + randRange(pool.length - i)
      const tmp = pool[i]
      pool[i] = pool[j]
      pool[j] = tmp
    }
    return pool.slice(0, count)
  }
  return { randInt, randRange, sampleDistinct }
}

function gcdBig(a, b) {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

class Rational {
  constructor(num, den = 1n) {
    assert.ok(den !== 0n, 'Zero denominator')
    const sign = den < 0n ? -1n : 1n
    const n = BigInt(num) * sign
    const d = BigInt(den) * sign
    const g = gcdBig(n, d)
    this.n = n / g
    this.d = d / g
  }
  add(other) {
    return new Rational(this.n * other.d + other.n * this.d, this.d * other.d)
  }
  mul(other) {
    return new Rational(this.n * other.n, this.d * other.d)
  }
  div(other) {
    return new Rational(this.n * other.d, this.d * other.n)
  }
  toNumber() {
    // Scale to preserve double precision cleanly across arbitrary integers
    const scale = 10n ** 18n
    const scaled = (this.n * scale) / this.d
    return Number(scaled) / 1e18
  }
}

export function runCrosscheckNode(seed = 6132026) {
  const rng = createRng(seed)

  let policyChecks = 0
  let constructiveCollisions = 0
  let unsupportedSingletonsRejected = 0

  for (let idx = 0; idx < 192; idx++) {
    const axes = rng.randInt(1, 3)
    const n = 2 ** axes
    const width = rng.randInt(2, 5)
    const cost = Array.from({ length: width }, () => rng.randInt(1, 2))
    const totalCost = cost.reduce((a, b) => a + b, 0)
    const budget = rng.randInt(2, Math.min(5, totalCost))
    let masks = Array.from({ length: width }, () =>
      Array.from({ length: n }, () => (rng.randRange(2) ? '1' : '0')).join(''),
    )
    masks = masks.map((s) => (new Set(s).size === 2 ? s : '0' + s.slice(2) + '1'))
    const sources = Array.from({ length: width }, () => rng.randRange(width))
    const f = rng.randRange(2)
    const hasPrefix = rng.randRange(2) === 1
    const prefix = hasPrefix ? [rng.randRange(2)] : []

    const geometry = {
      axes: ['a', 'b', 'c'].slice(0, axes),
      budget,
      values: masks.map((m, j) => ['Reading', cost[j], m]),
    }
    const sourceText = Object.fromEntries(sources.map((v, j) => ['p' + j, 'stamp' + v]))
    const history = hasPrefix ? [{ key: 'p0', value: prefix[0] }] : []

    // Enumerate all complete response sheets independently
    const possible = new Map()
    for (let bits = 0; bits < 1 << width; bits++) {
      const sheet = Array.from({ length: width }, (_, j) => (bits >> j) & 1)
      if (hasPrefix && sheet[0] !== prefix[0]) continue
      const worlds = []
      for (let i = 0; i < n; i++) {
        const badRoots = new Set()
        for (let j = 0; j < width; j++) {
          if (Number(masks[j][i]) !== sheet[j]) badRoots.add(sources[j])
        }
        if (badRoots.size <= f) worlds.push(i)
      }
      if (worlds.length) possible.set(sheet.join(','), { sheet, worlds })
    }

    const allSheets = [...possible.keys()]
    const memo = new Map()
    function best(sheetKeys, cols, credits) {
      const memoKey = sheetKeys.join('|') + '::' + cols.join(',') + '::' + credits
      if (memo.has(memoKey)) return memo.get(memoKey)
      const truths = new Set()
      for (const sk of sheetKeys) for (const w of possible.get(sk).worlds) truths.add(w)
      let res = [truths.size, 0]
      if (truths.size < 2) {
        memo.set(memoKey, res)
        return res
      }
      for (const c of cols) {
        if (cost[c] > credits) continue
        const children = [0, 1].map((v) => {
          const filtered = sheetKeys.filter((sk) => possible.get(sk).sheet[c] === v)
          return best(
            filtered,
            cols.filter((j) => j !== c),
            credits - cost[c],
          )
        })
        const cand = [
          Math.max(children[0][0], children[1][0]),
          cost[c] + Math.max(children[0][1], children[1][1]),
        ]
        if (cand[0] < res[0] || (cand[0] === res[0] && cand[1] < res[1])) res = cand
      }
      memo.set(memoKey, res)
      return res
    }

    const remainingCols = []
    for (let j = prefix.length; j < width; j++) remainingCols.push(j)
    const remainingBudget = budget - cost.slice(0, prefix.length).reduce((a, b) => a + b, 0)
    const optimum = best(allSheets, remainingCols, remainingBudget)
    const expectedIds = [...new Set([...possible.values()].flatMap((v) => v.worlds))].sort((a, b) => a - b)

    const r = resilience(custom(geometry), history, f, null, sourceText)
    const gotIds = r.candidates.map((c) => c.i)
    assert.deepEqual(gotIds, expectedIds, `ID mismatch at case ${idx}`)
    assert.deepEqual([r.plan.worst, r.plan.cost], optimum, `Optimum mismatch at case ${idx}`)

    const hasAlias = [...possible.values()].some((v) => v.worlds.length > 1)
    assert.equal(hasAlias, Boolean(r.obstruction), `Obstruction mismatch at case ${idx}`)
    if (hasAlias) {
      constructiveCollisions++
      const sheetVals = Array(width).fill(null)
      for (const h of history) sheetVals[Number(h.key.slice(1))] = h.value
      for (const c of r.obstruction.common) sheetVals[Number(c.key.slice(1))] = c.value
      const sheetKey = sheetVals.join(',')
      const targetWorlds = new Set(possible.get(sheetKey).worlds)
      for (const w of r.obstruction.pair) {
        assert.ok(targetWorlds.has(w), `Collision witness pair ${w} not in possible[${sheetKey}]`)
      }
    }
    if (expectedIds.length > 1) {
      unsupportedSingletonsRejected++
      assert.equal(grade(gotIds, [gotIds[0]]).complete, false)
    }
    policyChecks++
  }

  let intervalChecks = 0
  let fourDecimalMutantCaught = 0
  const referenceIntervals = (vals, radius) => {
    let worst = 0
    for (const b of vals) {
      let cnt = 0
      for (const a of vals) if (a - radius <= b + radius && b + radius <= a + radius) cnt++
      if (cnt > worst) worst = cnt
    }
    let separated = 0
    for (const a of vals) for (const b of vals) if (a + radius < b - radius) separated++
    return [worst, separated]
  }

  for (let idx = 0; idx < 256; idx++) {
    const exp = rng.randInt(-45, 35)
    const u = 2 ** exp
    const vals = Array.from({ length: 12 }, () => u * rng.randInt(-15, 15))
    const radius = u * rng.randRange(6)
    const got = forecastRisk(vals, radius)
    const ref = referenceIntervals(vals, radius)
    assert.deepEqual([got.worst, got.separated], ref, `Interval mismatch at ${idx}`)
    const roundedVals = vals.map((x) => (Math.abs(x) < 1e12 ? Math.round(x * 1e4) / 1e4 : x))
    const roundedRef = referenceIntervals(roundedVals, radius)
    if (roundedRef[0] !== ref[0] || roundedRef[1] !== ref[1]) fourDecimalMutantCaught++
    intervalChecks++
  }

  let rationalPosteriorChecks = 0
  let worstAbsoluteError = 0
  for (let idx = 0; idx < 96; idx++) {
    const likelihood = Array.from({ length: 3 }, () => rng.sampleDistinct(1, 99, 4))
    const observations = Array.from({ length: 3 }, () => rng.randRange(2))
    let probs = Array.from({ length: 4 }, () => new Rational(1n, 4n))
    const channels = []
    const readings = []
    for (let k = 0; k < likelihood.length; k++) {
      const row = likelihood[k]
      const name = 'reading' + k
      channels.push({
        key: name,
        scope: ['a', 'b'],
        cost: 1,
        access: 'authorized',
        labels: ['0', '1'],
        table: row.map((x) => [1 - x / 100, x / 100]),
      })
      readings.push({
        key: name,
        id: 'id' + k,
        sequence: k,
        value: String(observations[k]),
        source: '',
        parents: [],
      })
      for (let i = 0; i < 4; i++) {
        const num = BigInt(observations[k] ? row[i] : 100 - row[i])
        probs[i] = probs[i].mul(new Rational(num, 100n))
      }
    }
    const denom = probs.reduce((acc, p) => acc.add(p), new Rational(0n, 1n))
    const expected = probs.map((p) => p.div(denom).toNumber())
    const got = fuse(compile({ variables: { a: ['0', '1'], b: ['0', '1'] }, target: 'a', budget: 3, channels }), readings).mixture
    for (let i = 0; i < 4; i++) {
      const err = Math.abs(expected[i] - got[i])
      if (err > worstAbsoluteError) worstAbsoluteError = err
    }
    rationalPosteriorChecks++
  }
  assert.ok(worstAbsoluteError < 1e-12, `Posterior error ${worstAbsoluteError} >= 1e-12`)

  return {
    seed,
    policyChecks,
    constructiveCollisions,
    unsupportedSingletonsRejected,
    intervalChecks,
    fourDecimalMutantCaught,
    rationalPosteriorChecks,
    worstAbsoluteError,
  }
}

export function runPrecisionOracleNode() {
  const make = (x) => ({ x, prev: 0, sensor: 0, clock: 0 })
  const records = []
  for (const order of [-12, -9, -7, -5, -3, 0, 3]) {
    for (const sign of [-1, 1]) {
      const scale = order >= 0 ? 10 ** order : 1 / 10 ** (-order)
      const slope = sign * scale
      const f = (x) => slope * x
      const g = (x) => (slope * (3 * x * x - x * x * x)) / 2
      const rows = [0, 1, 2].map((x) => ({ ...make(x), y: f(x) }))
      const radius = Math.abs(slope) / 1000
      const fit = observer(rows, [make(3)], radius)
      const vals = fit.classes.map((c) => c.forecast[0])
      const expected = [f(3), g(3)]
      const errors = expected.map((y) => Math.min(...vals.map((v) => Math.abs(v - y)), Infinity))
      const bound = Math.abs(slope) / 1e10
      const survived = errors.every((e) => e <= bound)
      assert.ok(survived, `Precision oracle failed for order=${order}, sign=${sign}: errors=${errors}, bound=${bound}`)
      records.push({ order, sign, radius, errors, survived })
    }
  }
  return { passed: records.length, records }
}
