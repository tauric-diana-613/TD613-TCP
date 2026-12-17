#!/usr/bin/env node
/**
 * Independent Mathematical Qualification Suite for wildfield.same-floor.tau-gate/v1
 * Verifies:
 *   1. Exact Z[tau] arithmetic & sign proofs (including high Fibonacci cancellations)
 *   2. Synchronous SHA-256 against Node crypto across edge lengths & Unicode
 *   3. Exact parNorm2 / parNorm2x2 repair (0 disk discrepancies vs 1,510 in Opus antecedent)
 *   4. Parseval-bounded Z^5 completeness within declared phason domain
 *   5. Certified float filter vs 100% pure Z[tau] oracle across generic, singular,
 *      near-boundary, and catastrophic-cancellation Fibonacci phason shifts
 *   6. G_FALLBACK non-parallelism proof against all 20 pentagon edges
 *   7. Singular boundary policies (APPROACH = 10 valid limit floors around center;
 *      INCLUDE_ALL = over-tiled impossible form; EXCLUDE_ALL = fractured impossible form)
 *   8. Naive float64 shadow classification (uncorrupted phantoms & contested vertices)
 *   9. Holonomy return invariance: loop out and return to exact starting sigma gives
 *      identical SHA-256 digest while recording nonzero flip history
 *  10. Byte-for-byte integrity of preserved Opus antecedent snapshot
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as Z from '../src/tau-gate/zt.mjs';
import { sha256Hex } from '../src/tau-gate/sha256.mjs';
import * as TG from '../src/tau-gate/tau-gate.mjs';
import * as TGBarrel from '../src/tau-gate/index.mjs';
import * as C6 from '../src/tau-gate/cupola-6d.mjs';
import * as OpusTG from '../antecedent/opus-interrupted-encounter/src/tau-gate/tau-gate.mjs';
import { createExhibitionState } from '../src/app/state.mjs';
import { DEFAULT_EXHIBITION_SPEC } from '../src/app/exhibition-spec.mjs';
import { buildGrainCorpus, composeBiasGrain } from '../antecedent/td613-rendering-apparatus-vi-v1/apparatus/bilateral/bias-grain.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const report = { schema: 'wildfield.same-floor.tau-gate-qualification/v1', checks: [], empirical_credit: 0 };
function check(name, fn) {
  const t0 = performance.now();
  const detail = fn();
  report.checks.push({ name, pass: true, ms: +(performance.now() - t0).toFixed(2), detail });
}

// 1. Z[tau] exactness including Fibonacci F_75 - F_74*tau cancellation (~10^-16 to 10^-30)
check('zt_exact_arithmetic_and_fibonacci_signs', () => {
  // tau^2 = tau + 1
  const tau = Z.zt(0, 1);
  const t2 = Z.mul(tau, tau);
  assert.deepEqual(t2, [1n, 1n]);
  // Generate Fibonacci up to F_100: F_{n+1} - F_n * tau alternates sign (-1)^n
  // Specifically: F_1=1, F_2=1, F_3=2, F_4=3, F_5=5...
  // Since F_{n+1}/F_n > tau for even n and < tau for odd n (starting F_1=1, F_2=1: 1/1 < tau (n=1), 2/1 > tau (n=2), 3/2 < tau (n=3))
  let a = 1n, b = 1n; // F_1, F_2
  for (let n = 1; n <= 95; n++) {
    const val = Z.zt(b, -a); // F_{n+1} - F_n * tau
    const expected = (n % 2 === 0) ? 1 : -1;
    assert.equal(Z.sign(val), expected, `Failed sign at Fibonacci n=${n}`);
    const tr = Z.signTrace(val);
    assert.equal(tr.sign, expected);
    const next = a + b; a = b; b = next;
  }
  // Exact zero
  assert.equal(Z.sign(Z.ZERO), 0);
  return { fibonacci_terms_verified: 95 };
});

// 2. SHA-256 verification
check('sha256_matches_node_crypto', () => {
  const cases = ['', 'a', 'abc', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(63), 'x'.repeat(64),
    'x'.repeat(127), 'x'.repeat(128), 'The Same Floor Twice · 𝌋‌⟐ · τ-Gate', 'q'.repeat(8192)];
  for (const s of cases) {
    assert.equal(sha256Hex(s), crypto.createHash('sha256').update(s, 'utf8').digest('hex'));
  }
  return { test_vectors: cases.length };
});

// 3. parNorm2 / parNorm2x2 defect repair vs preserved Opus antecedent
check('parNorm2_defect_repaired_zero_discrepancies', () => {
  const opusField = OpusTG.buildCandidateField({ radius: 11, perpRadius: 3.2 });
  let opusDisc = 0;
  for (const c of opusField.list) {
    const r2 = c.x * c.x + c.y * c.y;
    if ((r2 < 121 - 1e-9 && !c.inDisk) || (r2 > 121 + 1e-9 && c.inDisk)) opusDisc++;
  }
  assert.equal(opusDisc, 1510, 'Expected preserved Opus antecedent to exhibit 1510 discrepancies');

  const field = TG.buildCandidateField({ radius: 11, perpRadius: 3.2 });
  let succDisc = 0, maxErr = 0;
  for (const c of field.list) {
    const exactNorm = TG.parNorm2(c.n);
    const exactNorm2x = TG.parNorm2x2(c.n);
    assert.deepEqual(exactNorm2x, [2n * exactNorm[0], 2n * exactNorm[1]]);
    const r2 = c.x * c.x + c.y * c.y;
    maxErr = Math.max(maxErr, Math.abs(Z.toFloat(exactNorm) - r2));
    if ((r2 < 121 - 1e-9 && !c.inDisk) || (r2 > 121 + 1e-9 && c.inDisk)) succDisc++;
  }
  assert.equal(succDisc, 0, 'Successor parNorm2 must have 0 disk discrepancies');
  assert.ok(maxErr < 1e-11, `Max float deviation too large: ${maxErr}`);
  return { opus_antecedent_discrepancies: opusDisc, successor_discrepancies: succDisc, max_float_err: +maxErr.toExponential(2), candidates_R11: field.list.length };
});

// 4. Parseval completeness proof against brute-force hypercube check at R=7
check('parseval_candidate_completeness_verified', () => {
  const R = 7, perpR = 3.2, outer = R + 1.5;
  const field = TG.buildCandidateField({ radius: R, perpRadius: perpR });
  // Independent brute-force scan over [-6, 7]^5
  let bruteCount = 0;
  for (let n0 = -6; n0 <= 7; n0++)
    for (let n1 = -6; n1 <= 7; n1++)
      for (let n2 = -6; n2 <= 7; n2++)
        for (let n3 = -6; n3 <= 7; n3++) {
          const p = n0 + n1 + n2 + n3;
          for (let k = 0; k <= 5; k++) {
            const n4 = k - p;
            if (n4 < -6 || n4 > 7) continue;
            const n = [n0, n1, n2, n3, n4];
            let x = 0, y = 0, xa = 0, xb = 0, ya = 0, yb = 0;
            for (let j = 0; j < 5; j++) {
              x += n[j] * TG.E_PAR[j][0]; y += n[j] * TG.E_PAR[j][1];
              xa += n[j] * TG.PERP2[j].x[0]; xb += n[j] * TG.PERP2[j].x[1];
              ya += n[j] * TG.PERP2[j].y[0]; yb += n[j] * TG.PERP2[j].y[1];
            }
            const pr = Math.hypot((xa + xb * TG.TAU) / 2, ((ya + yb * TG.TAU) / 2) * TG.SIN72);
            if (Math.hypot(x, y) <= outer && pr <= perpR) {
              bruteCount++;
              assert.ok(field.byKey.has(TG.encodeKey(n)), `Missing point ${n}`);
            }
          }
        }
  assert.equal(field.list.length, bruteCount);
  // Check certified phason domain flag
  const flIn = TG.generateFloor(field, { sigma: TG.sigmaFromActual(1.2, 0.7) });
  const flOut = TG.generateFloor(field, { sigma: TG.sigmaFromActual(2.1, 0.0) });
  assert.equal(flIn.stats.within_certified_phason_domain, true);
  assert.equal(flOut.stats.within_certified_phason_domain, false);
  return { R7_exact_count: bruteCount, phason_domain_radius: field.phasonDomainRadius };
});

// 5. Certified float filter vs 100% pure exact Z[tau] oracle across adversarial sigmas
check('certified_float_filter_zero_divergence_from_exact_oracle', () => {
  const field = TG.buildCandidateField({ radius: 9, perpRadius: 3.2 });
  // Huge cancelling Fibonacci sigma: F_50 = 12586269025, F_49 = 7778742049 => F_50 - F_49*tau ~ 3.2e-11
  const fib50 = 12586269025n, fib49 = 7778742049n;
  // Even larger: F_75 - F_74*tau (exceeds 2^48 => triggers Infinity bound => 100% escalation)
  const fib75 = 2111485077978050n, fib74 = 1304969544928657n;
  const sigmas = [
    ['center', TG.SIGMA_CENTER],
    ['generic', TG.sigmaFromActual(0.2137, 0.1309)],
    ['tiny_eps_1e-15', TG.sigmaExact([1, 0], [0, 0], 1n << 50n)],
    ['edge_vertex_W1', TG.sigmaExact([1, 0], [0, 0], 1n)],
    ['fib50_cancel', TG.sigmaExact([fib50, -fib49], [0, 0], 1n)],
    ['fib75_huge_cancel', TG.sigmaExact([fib75, -fib74], [fib50, -fib49], 1n)],
    ['irrational_tau_half', TG.sigmaExact([0, 1], [-1, 1], 2n)]
  ];
  const approach = { x: [3n, 0n], y: [2n, 0n] };
  let totalDecisions = 0, totalEscalations = 0, filterMismatches = 0;
  for (const [label, sig] of sigmas) {
    for (const mode of TG.TIE_MODES) {
      for (const c of field.list) {
        const fast = TG.decide(c, sig, approach, mode);
        const exact = TG.decideExactReference(c, sig, approach, mode);
        totalDecisions++;
        if (fast & 4) totalEscalations++;
        if ((fast & 3) !== (exact & 3)) {
          filterMismatches++;
          assert.fail(`Filter/oracle mismatch at ${label}/${mode} n=${c.n}: fast=${fast & 3} exact=${exact & 3}`);
        }
      }
    }
  }
  // Specifically verify fib75 triggered full escalation on all non-trivial candidates
  const flFib = TG.generateFloor(field, { sigma: TG.sigmaExact([fib75, -fib74], [fib50, -fib49], 1n), approach });
  assert.equal(flFib.stats.escalations, field.list.length);
  return { total_decisions: totalDecisions, total_escalations: totalEscalations, mismatches: filterMismatches };
});

// 6. Prove G_FALLBACK = (2, 1) is never parallel to any edge of W_1..W_4
check('second_order_fallback_never_parallel_to_window_edges', () => {
  const g = { x: [2n, 0n], y: [1n, 0n] };
  let edgeCount = 0;
  for (const W of TG.WINDOWS) {
    for (const e of W.edges) {
      const cr = Z.sub(Z.mul(e.EX2, g.y), Z.mul(e.EY2, g.x));
      assert.notEqual(Z.sign(cr), 0, `Edge of W_${W.k} parallel to G_FALLBACK`);
      edgeCount++;
    }
  }
  return { window_edges_proven_transverse: edgeCount };
});

// 7. Singular boundary policies & 10-sector approach floors around center
check('singular_center_10_sectors_and_impossible_forms', () => {
  const field = TG.buildCandidateField({ radius: 11, perpRadius: 3.2 });
  // 10 sector interiors at angles s * pi/5 (0, 36, 72, ..., 324 deg — transverse to all 10 singular rays)
  const sectorDigests = new Set();
  for (let s = 0; s < 10; s++) {
    const ang = (s * Math.PI) / 5;
    const v = { x: [BigInt(Math.round(Math.cos(ang) * 10000)), 0n], y: [BigInt(Math.round((Math.sin(ang) / TG.SIN72) * 10000)), 0n] };
    const fl = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, approach: v, tieMode: 'APPROACH' });
    const integ = TG.verifyTilingIntegrity(fl);
    assert.equal(integ.valid_penrose_patch, true, `Sector ${s} failed Penrose integrity: ${JSON.stringify(integ)}`);
    assert.equal(integ.overlapping_tile_centroids, 0);
    assert.equal(integ.outlier_vertices, 0);
    sectorDigests.add(fl.digest);
  }
  assert.equal(sectorDigests.size, 10, 'Expected 10 distinct valid limit Penrose floors around singular center');

  // Also test approaching directly along exact pentagon edge directions (forces APPROACH_SECOND_ORDER)
  const rayDigests = new Set();
  for (const e of TG.WINDOWS[1].edges) {
    for (const dir of [{ x: e.EX2, y: e.EY2 }, { x: Z.neg(e.EX2), y: Z.neg(e.EY2) }]) {
      const fl = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, approach: dir, tieMode: 'APPROACH' });
      const integ = TG.verifyTilingIntegrity(fl);
      assert.equal(integ.valid_penrose_patch, true, `Singular-ray second-order fallback failed integrity`);
      assert.ok(sectorDigests.has(fl.digest), 'Second-order limit floor must match one of the 10 sector limit floors');
      rayDigests.add(fl.digest);
    }
  }

  const flInc = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, tieMode: 'INCLUDE_ALL' });
  const integInc = TG.verifyTilingIntegrity(flInc);
  assert.equal(integInc.valid_penrose_patch, false);
  assert.ok(integInc.overlapping_tile_centroids > 0 && integInc.outlier_vertices > 0 && integInc.coverage > 1.3);

  const flExc = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, tieMode: 'EXCLUDE_ALL' });
  const integExc = TG.verifyTilingIntegrity(flExc);
  assert.equal(integExc.valid_penrose_patch, false);
  assert.ok(integExc.coverage < 0.7);

  // Verify true boundary ties (strictly on ∂W_k, not extended lines outside W_k)
  assert.ok(flInc.stats.ties > 0 && flInc.stats.ties < 250, `Unexpected boundary tie count at center: ${flInc.stats.ties}`);
  assert.equal(flInc.stats.ties, flExc.stats.ties);
  return {
    distinct_valid_approach_floors_at_center: sectorDigests.size,
    center_true_boundary_ties: flInc.stats.ties,
    include_all: { vertices: flInc.stats.vertices, coverage: +integInc.coverage.toFixed(4), overlaps: integInc.overlapping_tile_centroids, outliers: integInc.outlier_vertices },
    exclude_all: { vertices: flExc.stats.vertices, coverage: +integExc.coverage.toFixed(4) }
  };
});

// 8. Naive shadow uncorrupted check + phantom/contested classification
check('naive_float_shadow_uncorrupted_classification', () => {
  const field = TG.buildCandidateField({ radius: 11, perpRadius: 3.2 });
  const fl = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, approach: { x: [1n, 0n], y: [0n, 0n] }, tieMode: 'APPROACH' });
  // Independently compute naive shadow for every inDisk candidate
  let expectedPhantoms = 0, expectedContested = 0;
  for (const c of field.list) {
    if (!c.inDisk) continue;
    const W = TG.WINDOWS[c.k];
    const pxf = c.p2xf / 2 - TG.SIGMA_CENTER.xf, pyf = c.p2yf / 2 - TG.SIGMA_CENTER.yf;
    let naive = true;
    if (W.point) naive = (Math.abs(pxf) + Math.abs(pyf)) === 0;
    else {
      for (const e of W.edges) {
        const cf = e.exf * (pyf - e.from.yf) - e.eyf * (pxf - e.from.xf);
        if (!(cf > 0)) naive = false;
      }
    }
    const exactIn = fl.vertices.has(c.key);
    if (naive && !exactIn) expectedPhantoms++;
    if (!naive && exactIn) expectedContested++;
  }
  assert.equal(fl.stats.phantoms, expectedPhantoms);
  assert.equal(fl.stats.contested, expectedContested);
  assert.ok(fl.stats.naive_disagreements > 0, 'Center should exhibit genuine naive float disagreements');
  return { phantoms: expectedPhantoms, contested: expectedContested };
});

// 9. Loop return identity: walk a closed loop in phason space and return to exact start
check('closed_loop_returns_identical_floor_with_nonzero_flip_ledger', () => {
  const field = TG.buildCandidateField({ radius: 11, perpRadius: 3.2 });
  const waypoints = [
    TG.sigmaFromActual(0.2137, 0.1309),
    TG.sigmaFromActual(0.65, 0.25),
    TG.sigmaFromActual(0.42, -0.55),
    TG.sigmaFromActual(-0.48, -0.32),
    TG.sigmaFromActual(-0.25, 0.58),
    TG.sigmaFromActual(0.2137, 0.1309) // exact return
  ];
  let prev = TG.generateFloor(field, { sigma: waypoints[0] });
  const startDigest = prev.digest;
  let cumulativeFlips = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const next = TG.generateFloor(field, { sigma: waypoints[i], approach: TG.approachVector(waypoints[i - 1], waypoints[i]) });
    cumulativeFlips += TG.diffFloors(prev, next).flips;
    prev = next;
  }
  assert.equal(prev.digest, startDigest, 'Closed loop must return exact same floor digest');
  assert.ok(cumulativeFlips > 400, `Expected substantial flip ledger along loop, got ${cumulativeFlips}`);
  return { start_and_return_digest: startDigest.slice(0, 16), cumulative_flips: cumulativeFlips };
});

// 10. Verify byte-for-byte preservation of Opus antecedent snapshot
check('opus_antecedent_preserved_byte_for_byte', () => {
  const sumsPath = path.join(rootDir, 'antecedent', 'opus-interrupted-encounter', 'SHA256SUMS.txt');
  const lines = fs.readFileSync(sumsPath, 'utf8').trim().split(/\r?\n/);
  assert.equal(lines.length, 3);
  for (const line of lines) {
    const [expected, rel] = line.trim().split(/\s+/);
    const actual = crypto.createHash('sha256')
      .update(fs.readFileSync(path.join(rootDir, 'antecedent', 'opus-interrupted-encounter', rel)))
      .digest('hex');
    assert.equal(actual, expected, `Antecedent hash mismatch for ${rel}`);
  }
  return { files_verified: lines.length };
});

// 11. Exact 6D -> 3D Icosahedral Cupola cut-and-project verification (BigInt Z[tau])
check('cupola_6d_exact_icosahedral_cut_and_window', () => {
  const cut = C6.verifyIcosahedralCutExact();
  assert.equal(cut.all_pass, true, 'Exact 6D->3D icosahedral cut failed Z[tau] orthonormality');
  assert.ok(Math.abs(cut.c_par - 0.37174803446) < 1e-10);
  assert.ok(Math.abs(cut.c_perp - 0.60150095501) < 1e-10);
  const f6 = C6.buildCupola6DField({ maxNorm2: 5 });
  const cA = C6.generateCupola6D(f6, { shift: [0.06, -0.04, 0.03], windowRadius: 1.24 });
  const cB = C6.generateCupola6D(f6, { shift: [-0.25, 0.18, 0.11], windowRadius: 1.24 });
  assert.ok(cA.stats.vertices > 200 && cA.stats.rhombic_faces > 500);
  assert.notEqual(cA.digest, cB.digest, 'Distinct 6D phason shifts must alter exact crystal digest');
  return { c_par: +cut.c_par.toFixed(11), c_perp: +cut.c_perp.toFixed(11), vertices: cA.stats.vertices, edges: cA.stats.edges, rhombic_faces: cA.stats.rhombic_faces };
});

// 12. TSFT-01 Winding, retraced zero-winding history, origin intersection & room navigation separation
check('tsft_01_winding_and_history_separation', () => {
  // 12a. Stationary origin
  const ctrl = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  assert.equal(ctrl.state.startFloor.digest.length, 64);
  assert.equal(ctrl.state.routeHistory.exactWindingNumber, 0);
  assert.equal(ctrl.state.routeHistory.windingStatus, 'STATIONARY');

  // 12b. Room tour must NEVER fabricate winding_b from room transition count!
  ctrl.setRoom('chamber');
  ctrl.setRoom('featured');
  assert.equal(ctrl.state.exhibitionHistory.transitionCount, 2);
  assert.equal(ctrl.state.exhibitionHistory.returnedToOriginRoom, true);
  assert.equal(ctrl.state.holonomyAudit.winding_b, 0);
  assert.equal(ctrl.state.routeHistory.exactWindingNumber, 0);

  // 12c. Retraced outward-and-back excursion with nonzero flips -> exactWindingNumber === 0 (NOT 1!)
  const pOut = TG.sigmaFromActual(0.85, 0.52);
  const pMid = TG.sigmaFromActual(0.55, 0.34);
  ctrl.moveSigma(pMid, { tag: 'OUT_1' });
  assert.equal(ctrl.state.routeHistory.exactWindingNumber, null, 'Open path winding must be null');
  assert.equal(ctrl.state.routeHistory.windingStatus, 'OPEN_PATH');
  ctrl.moveSigma(pOut, { tag: 'OUT_2' });
  ctrl.moveSigma(pMid, { tag: 'BACK_1' });
  ctrl.moveSigma(ctrl.state.startSigma, { tag: 'BACK_ORIGIN' });
  assert.equal(ctrl.state.floor.digest, ctrl.state.startFloor.digest);
  assert.ok(ctrl.state.cumulativeFlips > 50, `Expected substantial flips on retraced excursion, got ${ctrl.state.cumulativeFlips}`);
  assert.equal(ctrl.state.routeHistory.exactWindingNumber, 0, 'Retraced excursion must have winding 0, not 1');
  assert.equal(ctrl.state.routeHistory.returnDisposition, 'RETURNED_ZERO_WINDING_HISTORY_RETAINED');
  assert.equal(ctrl.state.holonomyAudit.winding_b, 0);
  assert.equal(ctrl.state.returnCount, 1);

  // 12d. Positive (+1) closed winding loop -> repeated return increments returnCount to 2
  const rPos = ctrl.runSelfWitness();
  assert.equal(rPos.pass, true);
  assert.equal(rPos.floor_return.loop_delta_winding, 1);
  assert.equal(ctrl.state.routeHistory.exactWindingNumber, 1);
  assert.equal(ctrl.state.holonomyAudit.winding_b, 1);
  assert.equal(ctrl.state.holonomyAudit.disposition, 'HOLD_DISTINCT_HISTORY_NOT_ERASED');
  assert.equal(ctrl.state.returnCount, 2);

  // 12e. Negative (-1) winding loop on a fresh state
  const ctrlNeg = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  const [sx, sy] = TG.sigmaActual(ctrlNeg.state.startSigma);
  const a0 = Math.atan2(sy, sx), r0 = Math.hypot(sx, sy);
  for (let k = 1; k <= 5; k++) {
    const u = k / 6;
    const r = r0 + 0.45 * Math.sin(Math.PI * u);
    const ang = a0 - u * 2 * Math.PI;
    ctrlNeg.moveSigma(TG.sigmaFromActual(r * Math.cos(ang), r * Math.sin(ang)), { tag: 'NEG_STEP' });
  }
  ctrlNeg.moveSigma(ctrlNeg.state.startSigma, { tag: 'NEG_RETURN' });
  assert.equal(ctrlNeg.state.routeHistory.exactWindingNumber, -1);

  // 12f. Path intersecting exact singularity (0,0) -> winding undefined (null), even if returning to start!
  const ctrlSing = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  ctrlSing.snapToCenter(0);
  ctrlSing.returnToStartDirect();
  assert.equal(ctrlSing.state.routeHistory.intersectedOrigin, true);
  assert.equal(ctrlSing.state.routeHistory.windingStatus, 'UNDEFINED_INTERSECTS_ORIGIN');
  assert.equal(ctrlSing.state.routeHistory.exactWindingNumber, null);
  assert.equal(ctrlSing.state.holonomyAudit.disposition, 'HOLD_SINGULAR_WINDING_UNDEFINED');

  // 12g. Geometric floor return WITHOUT exact coordinate return (same acceptance cell as [0.2137, 0.1309])
  const ctrlGeomOnly = createExhibitionState({ reducedMotion: true, spec: DEFAULT_EXHIBITION_SPEC });
  ctrlGeomOnly.moveSigma(TG.sigmaFromActual(0.85, 0.52), { tag: 'GEOM_OUT' });
  ctrlGeomOnly.moveSigma(TG.sigmaFromActual(0.2139, 0.1310), { tag: 'GEOM_SAME_CELL' });
  assert.equal(ctrlGeomOnly.state.floor.digest, ctrlGeomOnly.state.startFloor.digest);
  assert.equal(ctrlGeomOnly.state.routeHistory.coordinateReturn, false);
  assert.equal(ctrlGeomOnly.state.routeHistory.geometricReturn, true);
  assert.equal(ctrlGeomOnly.state.routeHistory.exactWindingNumber, null);
  assert.equal(ctrlGeomOnly.state.routeHistory.returnDisposition, 'GEOMETRIC_FLOOR_RETURN_OPEN_COORDINATE');

  return {
    retraced_flips: ctrl.state.cumulativeFlips,
    retraced_winding: 0,
    positive_loop_winding: rPos.floor_return.loop_delta_winding,
    negative_loop_winding: ctrlNeg.state.routeHistory.exactWindingNumber,
    singular_winding: ctrlSing.state.routeHistory.exactWindingNumber,
    geom_only_disposition: ctrlGeomOnly.state.routeHistory.returnDisposition
  };
});

// 13. TSFT-02 Collision-free pure-alphabetic floor vocabulary through downstream Bias Grain
check('tsft_02_alphabetic_vocabulary_bias_grain_distinguishability', () => {
  const field = TG.buildCandidateField({ radius: 9, perpRadius: 3.2 });
  const flOrigin = TG.generateFloor(field, { sigma: TG.sigmaFromActual(0.2137, 0.1309) });
  const flShift = TG.generateFloor(field, { sigma: TG.sigmaFromActual(-0.74, 0.62) });
  const tokOrigin = TGBarrel.floorVocabularyTokens(flOrigin);
  const textOrigin = TGBarrel.floorVocabularyText(flOrigin);
  const textShift = TGBarrel.floorVocabularyText(flShift);

  assert.equal(/\d/.test(textOrigin), false, 'floorVocabularyText must emit ZERO digits so Bias Grain tokenizer never collapses labels');
  assert.ok(tokOrigin.some((t) => t.layerToken === 'layer-one') && tokOrigin.some((t) => t.layerToken === 'layer-four'));
  assert.ok(tokOrigin.some((t) => t.annulusToken === 'annulus-core') && tokOrigin.some((t) => t.annulusToken === 'annulus-medial'));

  // Synthesize two controlled single-layer vs multi-annulus vocabularies to verify Bias Grain itself keeps them distinct
  const corpus = buildGrainCorpus([
    { work_id: 'f-origin', title: 'Origin', file: 'origin.floor', text: textOrigin },
    { work_id: 'f-shift', title: 'Shift', file: 'shift.floor', text: textShift },
    { work_id: 'layer-test-a', title: 'Layer Zero', file: 'a.floor', text: 'star-alpha layer-zero annulus-core sector-east '.repeat(8) },
    { work_id: 'layer-test-b', title: 'Layer Five', file: 'b.floor', text: 'star-alpha layer-five annulus-fringe sector-west '.repeat(8) }
  ]);

  const gLayers = composeBiasGrain(corpus, { workIdA: 'layer-test-a', workIdB: 'layer-test-b', lag: 12, carriers: 39 });
  assert.equal(gLayers.tally.JOINED, 1, 'Only shared star-alpha should join; layer-zero vs layer-five & annulus-core vs annulus-fringe must NOT collapse');
  const joinedTerms = gLayers.threads.filter((t) => t.state === 'JOINED').map((t) => t.term);
  assert.deepEqual(joinedTerms, ['star-alpha']);

  const gReal = composeBiasGrain(corpus, { workIdA: 'f-origin', workIdB: 'f-shift', lag: 24, carriers: 39 });
  assert.ok(gReal.threads.some((t) => t.delta !== null && Math.abs(t.delta) > 0), 'Distinct Penrose floors must yield nonzero delta in Bias Grain');

  return {
    schema: TGBarrel.FLOOR_VOCABULARY_CONTRACT.schema,
    origin_tokens: tokOrigin.length,
    distinct_layer_terms_collapsed: joinedTerms.length === 1,
    real_grain_tally: gReal.tally
  };
});

// 14. TSFT-06 Finite-disk SAT polygon overlap, edge valence === 2, & vertex angle-sum === 2pi
check('tsft_06_finite_disk_sat_valence_and_anglesum', () => {
  const field = TG.buildCandidateField({ radius: 11, perpRadius: 3.2 });
  const flValid = TG.generateFloor(field, { sigma: TG.sigmaFromActual(0.2137, 0.1309), tieMode: 'APPROACH' });
  const intValid = TG.verifyTilingIntegrity(flValid);
  assert.equal(intValid.scope, 'FINITE_DISK_INTERIOR_PATCH_VERIFICATION');
  assert.equal(intValid.valid_penrose_patch, true);
  assert.equal(intValid.overlapping_tile_pairs, 0);
  assert.equal(intValid.overlapping_tile_centroids, 0);
  assert.equal(intValid.invalid_interior_edges, 0);
  assert.equal(intValid.invalid_vertex_angle_sums, 0);
  assert.equal(intValid.outlier_vertices, 0);

  const flInc = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, tieMode: 'INCLUDE_ALL' });
  const intInc = TG.verifyTilingIntegrity(flInc);
  assert.equal(intInc.valid_penrose_patch, false);
  assert.ok(intInc.overlapping_tile_pairs > 0 && intInc.invalid_interior_edges > 0);

  const flExc = TG.generateFloor(field, { sigma: TG.SIGMA_CENTER, tieMode: 'EXCLUDE_ALL' });
  const intExc = TG.verifyTilingIntegrity(flExc);
  assert.equal(intExc.valid_penrose_patch, false);
  assert.ok(intExc.invalid_interior_edges > 0 && intExc.invalid_vertex_angle_sums > 0);

  return {
    inner_radius: intValid.inner_radius,
    include_all_sat_overlaps: intInc.overlapping_tile_pairs,
    exclude_all_invalid_edges: intExc.invalid_interior_edges
  };
});

// 15. TSFT-06 Cupola 6D exact custody box matching phason_gate_exact.py, incidence & bounds
check('tsft_06_cupola_6d_exact_custody_box_and_incidence', () => {
  assert.equal(C6.CUPOLA_6D_CONTRACT.canonical_supermoire_closure, false);
  assert.throws(() => C6.key6([8, 0, 0, 0, 0, 0]), /CUPOLA_COORD_OUT_OF_KEY_BOUNDS/);
  assert.throws(() => C6.buildCupola6DField({ maxNorm2: 50 }), /CUPOLA_MAX_NORM2_MUST_BE_1_TO_49/);

  const f6 = C6.buildCupola6DField({ maxNorm2: 5 });
  const cBox = C6.generateCupola6D(f6, { shift: [0.12, -0.08, 0.05], windowRadius: 1.32, windowKind: 'BOX' });
  assert.equal(cBox.stats.canonical_supermoire_closure, false);
  assert.equal(cBox.shift_input_mode, 'FLOAT_QUANTIZED_TO_Q_1024');
  const inc = C6.verifyCupolaIncidence(cBox);
  assert.equal(inc.all_pass, true, `Cupola incidence failed: ${JSON.stringify(inc)}`);

  // Test 20 lattice vectors against exact phason_gate_exact.py rational custody box equation
  const w = [[1n, 8n], [-1n, 16n], [0n, 1n]];
  const lo = [[-3n, 2n], [-3n, 2n], [-3n, 2n]];
  const hi = [[3n, 2n], [3n, 2n], [3n, 2n]];
  let exactInside = 0;
  for (let i = 0; i < 20; i++) {
    const item = f6.list[(i * 17) % f6.list.length];
    const boxRes = C6.inCustodyBoxExact(item.perpRaw, { w, lo, hi });
    assert.equal(boxRes.decision_basis, 'exact-bigint-z-tau-zero-float');
    // Independent check vs float approximation away from exact boundaries
    const floatsIn = [0, 1, 2].every((ax) => {
      const val = Z.toFloat(item.perpRaw[ax]) * C6.C_PERP + Number(w[ax][0]) / Number(w[ax][1]);
      const margin = Math.min(Math.abs(val - (-1.5)), Math.abs(val - 1.5));
      if (margin < 1e-9) return boxRes.inside;
      return val >= -1.5 && val <= 1.5;
    });
    assert.equal(boxRes.inside, floatsIn, `Exact custody box mismatch at key=${item.key}`);
    if (boxRes.inside) exactInside++;
  }

  return {
    box_vertices: cBox.stats.vertices,
    box_faces: cBox.stats.rhombic_faces,
    incidence_pass: inc.all_pass,
    exact_custody_vectors_tested: 20,
    exact_custody_inside: exactInside
  };
});

report.schema = 'wildfield.same-floor.tau-gate-qualification/v2';
console.log(JSON.stringify(report, null, 2));
