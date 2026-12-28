/**
 * @fileoverview TD613 Chamber X · Compositional Cross-Enclave Synergy Gate &
 * Persistent `ReceiverCumulativeKnowledgeLedger` (`SWR-30` · `Q04, Q13, Q23, Q27, Q41, Q69`).
 *
 * Breaks unary `CBAC` / `Nexus Peering` blindness across `Portable Loom` (L <= 0.5, R <= 0.2,
 * J <= 0.1 bits), `Phase 5` Phason Relation Chains (`detectPhasonFork`, `auditPhasonCustodyDiff`),
 * `Ash Destination Handoff`, and `Plane 5 CR-8` continual leakage bounds (`T = 20`).
 * Strictly scoped to **Plane C (External Egress)** — NEVER inverted to withhold Plane A/B
 * custodian inspection from `tauric.diana.613`.
 *
 * Pure zero-external-dependency ESM (offline-standalone & export-dollhouse.mjs compatible).
 */

import { auditPhasonCustodyDiff } from './phase5-phason-relation-ledger.js';
export { auditPhasonCustodyDiff };
import { buildPortableLoomResearchMathContract } from './portable-loom-research-math.js';
import { assertFivePlaneAuthorityBoundary } from './td613-unbraided-archive-613-constitution.js';
import { auditHypergraphQ3MhsV3 } from './td613-janus613-v3-coupled-engine.js';

export const CROSS_ENCLAVE_SYNERGY_LEDGER_SCHEMA = 'td613.enclave.receiver-cumulative-knowledge-ledger/v1';

export const DEFAULT_LOOM_FIVE_SURFACE_LIMITS = Object.freeze({
  L_max_bits: 0.5,
  R_max_distance: 0.2,
  J_max_bits: 0.1,
  T_continual_horizon: 20,
});

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function entropyBits(countsMap, total) {
  let h = 0;
  for (const cnt of countsMap.values()) {
    if (cnt <= 0) continue;
    const p = cnt / total;
    h -= p * Math.log2(p);
  }
  return h;
}

/**
 * Computes exact mutual information I(H; obsFn) over a declared finite joint distribution
 * array of `{ secret, obs: { ... }, weight }`.
 */
function exactMutualInformationBits(rows, keyProjector) {
  const total = rows.reduce((acc, r) => acc + (r.weight ?? 1), 0);
  if (total <= 0) return 0;
  const hCounts = new Map();
  const zCounts = new Map();
  const hzCounts = new Map();
  for (const r of rows) {
    const w = r.weight ?? 1;
    const hk = JSON.stringify(r.secret);
    const zk = JSON.stringify(keyProjector(r));
    const hzk = `${hk}||${zk}`;
    hCounts.set(hk, (hCounts.get(hk) || 0) + w);
    zCounts.set(zk, (zCounts.get(zk) || 0) + w);
    hzCounts.set(hzk, (hzCounts.get(hzk) || 0) + w);
  }
  const mi = entropyBits(hCounts, total) + entropyBits(zCounts, total) - entropyBits(hzCounts, total);
  return Math.abs(mi) < 1e-12 ? 0 : Number(mi.toFixed(9));
}

// auditPhasonCustodyDiff is natively implemented in & re-exported from phase5-phason-relation-ledger.js (ADJ-09).

/**
 * Q27: Evaluates Plane-5 CR-8 continual repeated-observation leakage bound over horizon T (default T = 20):
 * Checks both additive worst-case bound sum_t I_t and exact joint continual leakage against ceiling.
 */
export function evaluateContinualLeakageBound({
  perStepLeakageBits = [],
  horizonT = 20,
  totalCeilingBits = 0.5,
} = {}) {
  const steps = Array.isArray(perStepLeakageBits) ? perStepLeakageBits.map((v) => Math.max(0, Number.isFinite(Number(v)) ? Number(v) : 0)) : [];
  const T = Math.max(1, Number(horizonT));
  // ADJ-10: evaluate the TRAILING window `steps.slice(-T)` AND total cumulative leakage across all steps!
  const trailingSteps = steps.slice(-T);
  const trailingCumulative = trailingSteps.reduce((acc, v) => acc + v, 0);
  const totalCumulative = steps.reduce((acc, v) => acc + v, 0);
  const horizonExceeded = steps.length > T;
  const effectiveCumulative = Math.max(trailingCumulative, totalCumulative);
  const exceeded = trailingCumulative > totalCeilingBits + 1e-12 || totalCumulative > totalCeilingBits + 1e-12;
  return deepFreeze({
    schema: `${CROSS_ENCLAVE_SYNERGY_LEDGER_SCHEMA}:continual-leakage`,
    horizon_T: T,
    observed_steps: steps.length,
    trailing_window_steps: trailingSteps.length,
    horizon_exceeded: horizonExceeded,
    trailing_window_leakage_bits: Number(trailingCumulative.toFixed(9)),
    total_cumulative_leakage_bits: Number(totalCumulative.toFixed(9)),
    cumulative_leakage_bits: Number(effectiveCumulative.toFixed(9)),
    ceiling_bits: totalCeilingBits,
    bound_exceeded: exceeded,
    disposition: exceeded ? 'HOLD_CONTINUAL_LEAKAGE_BOUND_EXCEEDED' : 'CONTINUAL_LEAKAGE_WITHIN_BOUND',
  });
}

/**
 * Serializable, reload-persistent ReceiverCumulativeKnowledgeLedger (Plane C Egress Only).
 * Tracks every outward release per receiver AND across declared Malkhi–Reiter collusion
 * clusters (`NC-25` Sybil/Colluding-Receiver Quotienting) so neither reload nor multi-silo
 * receiver splitting can launder synergistic XOR shares!
 */
export class ReceiverCumulativeKnowledgeLedger {
  constructor(initialState = null) {
    this.loomContract = buildPortableLoomResearchMathContract();
    this.limits = {
      L_max_bits: this.loomContract.thresholds.L_max ?? DEFAULT_LOOM_FIVE_SURFACE_LIMITS.L_max_bits,
      R_max_distance: this.loomContract.thresholds.R_max ?? DEFAULT_LOOM_FIVE_SURFACE_LIMITS.R_max_distance,
      J_max_bits: this.loomContract.thresholds.J_max ?? DEFAULT_LOOM_FIVE_SURFACE_LIMITS.J_max_bits,
      T_continual_horizon: DEFAULT_LOOM_FIVE_SURFACE_LIMITS.T_continual_horizon,
    };
    this.receivers = new Map();
    this.collusionClusters = new Map(); // clusterId -> Set<receiverId>
    this.receiverDeps = new Map(); // receiverId -> Set<depRoot>
    if (initialState && typeof initialState === 'object') {
      if (initialState.receivers) {
        for (const [receiverId, record] of Object.entries(initialState.receivers)) {
          this.receivers.set(receiverId, {
            releases: Array.isArray(record.releases) ? record.releases.map((r) => ({ ...r })) : [],
            phason_events: Array.isArray(record.phason_events) ? record.phason_events.map((e) => ({ ...e })) : [],
          });
        }
      }
      if (initialState.collusion_clusters && typeof initialState.collusion_clusters === 'object') {
        for (const [clusterId, members] of Object.entries(initialState.collusion_clusters)) {
          if (Array.isArray(members) && members.length > 0) {
            this.registerCollusionCluster(clusterId, members);
          }
        }
      }
      if (initialState.receiver_deps && typeof initialState.receiver_deps === 'object') {
        for (const [receiverId, deps] of Object.entries(initialState.receiver_deps)) {
          if (Array.isArray(deps) && deps.length > 0) {
            this.registerReceiverDependencies(receiverId, deps);
          }
        }
      }
    }
  }

  /**
   * Registers hypergraph upstream dependency roots for a receiver (e.g. cloud/ASN/provider roots)
   * so receivers sharing any hidden infrastructure root are automatically coupled in the
   * transitive collusion quotient!
   */
  registerReceiverDependencies(receiverId, deps = []) {
    const rId = String(receiverId || '').trim();
    if (!rId) return deepFreeze({ receiver_id: '', deps: [] });
    const existing = this.receiverDeps.get(rId) || new Set();
    for (const d of (Array.isArray(deps) ? deps : [])) {
      const cleaned = String(d ?? '').trim().toLowerCase();
      if (cleaned.length > 0) existing.add(cleaned);
    }
    this.receiverDeps.set(rId, existing);
    return deepFreeze({ receiver_id: rId, deps: [...existing] });
  }

  /**
   * Computes the full transitive BFS connected component of `receiverId` across BOTH
   * overlapping declared collusionClusters AND shared receiverDeps hypergraph roots (`UJ-3a`).
   */
  getTransitiveCollusionComponent(receiverId) {
    const start = String(receiverId);
    const visited = new Set([start]);
    const queue = [start];
    const clusterIds = new Set();
    const sharedDepRoots = new Set();

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const [cid, members] of this.collusionClusters.entries()) {
        if (members.has(cur)) {
          clusterIds.add(cid);
          for (const m of members) {
            if (!visited.has(m)) {
              visited.add(m);
              queue.push(m);
            }
          }
        }
      }
      const curDeps = this.receiverDeps.get(cur);
      if (curDeps && curDeps.size > 0) {
        for (const [otherId, otherDeps] of this.receiverDeps.entries()) {
          if (otherId === cur) continue;
          let shared = false;
          for (const root of curDeps) {
            if (otherDeps.has(root)) {
              sharedDepRoots.add(root);
              shared = true;
            }
          }
          if (shared && !visited.has(otherId)) {
            visited.add(otherId);
            queue.push(otherId);
          }
        }
      }
    }

    return {
      members: [...visited].sort(),
      cluster_ids: [...clusterIds].sort(),
      shared_dep_roots: [...sharedDepRoots].sort(),
    };
  }

  /**
   * NC-25: Declares a Malkhi–Reiter receiver collusion equivalence class B_recv
   * (e.g. ['silo_alpha', 'silo_beta'] sharing upstream provenance / adversary ownership).
   * Outward releases to any member of a collusion cluster are evaluated jointly over
   * the union of all prior releases across the entire cluster!
   */
  registerCollusionCluster(clusterId, memberReceiverIds = []) {
    const cid = String(clusterId || `cluster_${this.collusionClusters.size + 1}`);
    const existing = this.collusionClusters.get(cid) || new Set();
    for (const m of (Array.isArray(memberReceiverIds) ? memberReceiverIds : [])) {
      if (m) existing.add(String(m));
    }
    this.collusionClusters.set(cid, existing);
    return deepFreeze({ cluster_id: cid, members: [...existing] });
  }

  getCollusionClustersForReceiver(receiverId) {
    const rId = String(receiverId);
    const matches = [];
    for (const [cid, members] of this.collusionClusters.entries()) {
      if (members.has(rId)) matches.push({ cluster_id: cid, members: [...members] });
    }
    return matches;
  }

  serializeCheckpoint() {
    const out = {};
    for (const [receiverId, rec] of this.receivers.entries()) {
      out[receiverId] = {
        releases: rec.releases.map((r) => ({ ...r })),
        phason_events: rec.phason_events.map((e) => ({ ...e })),
      };
    }
    const clustersOut = {};
    for (const [cid, members] of this.collusionClusters.entries()) {
      clustersOut[cid] = [...members];
    }
    const depsOut = {};
    for (const [rid, deps] of this.receiverDeps.entries()) {
      depsOut[rid] = [...deps];
    }
    return JSON.stringify({
      schema: CROSS_ENCLAVE_SYNERGY_LEDGER_SCHEMA,
      limits: this.limits,
      receivers: out,
      collusion_clusters: clustersOut,
      receiver_deps: depsOut,
    });
  }

  static fromCheckpoint(serializedJson) {
    const parsed = typeof serializedJson === 'string' ? JSON.parse(serializedJson) : serializedJson;
    return new ReceiverCumulativeKnowledgeLedger(parsed);
  }

  /**
   * Evaluates a proposed Plane-C external export to `receiverId` against all prior releases
   * in this receiver's cumulative knowledge history AND across every declared collusion cluster
   * containing `receiverId` (`NC-25`).
   * Catches sequential pad R (L = 0 bits) followed by R ^ H (L = 0 bits marginally) whether sent
   * to the same receiver (`HOLD_SYNERGISTIC_DISCLOSURE`) or split across colluding Sybil silos
   * (`HOLD_COLLUDING_RECEIVER_SYNERGY_DISCLOSURE`)!
   */
  evaluateAndRecordRelease({
    receiverId,
    releaseId,
    channelKey,
    jointPopulationRows = [],
    reconstructionDistanceR = 0,
    phasonEvents = [],
    collusionClusters = null,
    receiverDependencies = null,
    allowUnmodeledInitialRelease = false,
    plane = 'PLANE_C_EGRESS_EXPORT_CONSENT',
    withholdingCustodian = false,
  } = {}) {
    const planeCheck = assertFivePlaneAuthorityBoundary({
      plane,
      action: 'EVALUATE_OUTWARD_SYNERGY_RELEASE',
      withholdingCustodian,
    });
    if (!planeCheck.admitted) {
      return deepFreeze({
        schema: CROSS_ENCLAVE_SYNERGY_LEDGER_SCHEMA,
        admitted: false,
        disposition: planeCheck.disposition,
        plane_check: planeCheck,
      });
    }

    if (collusionClusters && typeof collusionClusters === 'object') {
      if (Array.isArray(collusionClusters)) {
        collusionClusters.forEach((c, idx) => {
          if (Array.isArray(c)) this.registerCollusionCluster(`inline_cluster_${idx + 1}`, c);
          else if (c && Array.isArray(c.members)) this.registerCollusionCluster(c.cluster_id || c.id || `inline_cluster_${idx + 1}`, c.members);
        });
      } else {
        for (const [cid, members] of Object.entries(collusionClusters)) {
          this.registerCollusionCluster(cid, members);
        }
      }
    }

    const rId = String(receiverId || 'external_receiver');
    if (receiverDependencies) {
      if (Array.isArray(receiverDependencies)) {
        this.registerReceiverDependencies(rId, receiverDependencies);
      } else if (typeof receiverDependencies === 'object') {
        for (const [rid, deps] of Object.entries(receiverDependencies)) {
          this.registerReceiverDependencies(rid, deps);
        }
      }
    }
    if (!this.receivers.has(rId)) {
      this.receivers.set(rId, { releases: [], phason_events: [] });
    }
    const bucket = this.receivers.get(rId);

    // 1. Phase-5 Phason custody diff & fork check
    const phasonAudit = auditPhasonCustodyDiff({
      priorEvents: bucket.phason_events,
      proposedEvents: phasonEvents,
    });

    // 2. ADJ-10 fail-closed check: verify every prior recorded channel_key and current channelKey
    //    are explicitly observed in jointPopulationRows (preventing silent null masking of synergy J!)
    const priorKeys = bucket.releases.map((r) => r.channel_key);
    const emptyJointPopulation = !Array.isArray(jointPopulationRows) || jointPopulationRows.length === 0;
    if (!allowUnmodeledInitialRelease && emptyJointPopulation && priorKeys.length === 0) {
      return deepFreeze({
        schema: CROSS_ENCLAVE_SYNERGY_LEDGER_SCHEMA,
        receiver_id: rId,
        release_id: String(releaseId || `rel_${bucket.releases.length + 1}`),
        channel_key: String(channelKey),
        plane,
        admitted: false,
        disposition: 'HOLD_EMPTY_JOINT_POPULATION_ROWS',
        all_dispositions: ['HOLD_EMPTY_JOINT_POPULATION_ROWS'],
        five_surface_metrics: {
          marginal_L_bits: null,
          prior_L_bits: 0,
          joint_L_bits: null,
          single_receiver_joint_L_bits: null,
          synergy_J_bits: null,
          single_receiver_synergy_J_bits: null,
          reconstruction_R: Number(reconstructionDistanceR),
          limits: this.limits,
        },
        phason_audit: phasonAudit,
        prior_release_count: 0,
        evidence_stratum: 'ev_exact_formal',
        no_scalar_crown: true,
        human_closure_required: true,
      });
    }
    const missingPriorKeys = [];
    if (priorKeys.length > 0) {
      if (!Array.isArray(jointPopulationRows) || jointPopulationRows.length === 0) {
        missingPriorKeys.push(...priorKeys);
      } else {
        for (const k of priorKeys) {
          const allHaveKey = jointPopulationRows.every(
            (row) => row && row.obs && Object.prototype.hasOwnProperty.call(row.obs, k) && row.obs[k] !== undefined,
          );
          if (!allHaveKey) missingPriorKeys.push(k);
        }
      }
    }
    const missingCurrentKey = !Array.isArray(jointPopulationRows) || jointPopulationRows.length === 0
      ? false
      : !jointPopulationRows.every(
        (row) => row && row.obs && Object.prototype.hasOwnProperty.call(row.obs, channelKey) && row.obs[channelKey] !== undefined,
      );

    // 3. Compute marginal L_new = I(H; new_channel), prior cumulative L_prior = I(H; prior_channels),
    //    joint L_joint = I(H; prior_channels, new_channel), and joining synergy J
    const lNew = missingCurrentKey ? 0 : exactMutualInformationBits(jointPopulationRows, (row) => row.obs?.[channelKey] ?? null);
    const lPrior = (priorKeys.length > 0 && missingPriorKeys.length === 0)
      ? exactMutualInformationBits(jointPopulationRows, (row) => priorKeys.map((k) => row.obs?.[k] ?? null))
      : 0;
    const allKeys = [...priorKeys, channelKey];
    const lJoint = (missingPriorKeys.length === 0 && !missingCurrentKey)
      ? exactMutualInformationBits(jointPopulationRows, (row) => allKeys.map((k) => row.obs?.[k] ?? null))
      : lNew;
    const synergyJ = Number((lJoint - lPrior - lNew).toFixed(9));

    // 4. NC-25 + UJ-3a Transitive Malkhi–Reiter Collusion-Cluster & Hypergraph-Root Quotienting
    const matchingClusters = this.getCollusionClustersForReceiver(rId);
    const transitiveComponent = this.getTransitiveCollusionComponent(rId);
    const evaluationGroups = [...matchingClusters];
    if (transitiveComponent.members.length > 1) {
      evaluationGroups.push({
        cluster_id: 'TRANSITIVE_HYPERGRAPH_COLLUSION_COMPONENT',
        members: transitiveComponent.members,
      });
    }
    const clusterAudits = [];
    let collusionSynergyBreached = false;
    let collusionCumulativeBreached = false;
    let collusionMissingPriorKeys = false;
    let maxClusterJointL = lJoint;
    let maxClusterSynergyJ = synergyJ;

    for (const cl of evaluationGroups) {
      const clusterPriorKeys = [];
      for (const memberId of cl.members) {
        const mb = this.receivers.get(memberId);
        if (mb) {
          for (const rel of mb.releases) {
            if (!clusterPriorKeys.includes(rel.channel_key)) clusterPriorKeys.push(rel.channel_key);
          }
        }
      }
      const clMissing = [];
      if (clusterPriorKeys.length > 0) {
        if (!Array.isArray(jointPopulationRows) || jointPopulationRows.length === 0) {
          clMissing.push(...clusterPriorKeys);
        } else {
          for (const k of clusterPriorKeys) {
            const ok = jointPopulationRows.every(
              (row) => row && row.obs && Object.prototype.hasOwnProperty.call(row.obs, k) && row.obs[k] !== undefined,
            );
            if (!ok) clMissing.push(k);
          }
        }
      }
      const clPriorL = (clusterPriorKeys.length > 0 && clMissing.length === 0)
        ? exactMutualInformationBits(jointPopulationRows, (row) => clusterPriorKeys.map((k) => row.obs?.[k] ?? null))
        : 0;
      const clAllKeys = [...clusterPriorKeys, channelKey];
      const clJointL = (clMissing.length === 0 && !missingCurrentKey)
        ? exactMutualInformationBits(jointPopulationRows, (row) => clAllKeys.map((k) => row.obs?.[k] ?? null))
        : lNew;
      const clSynergyJ = Number((clJointL - clPriorL - lNew).toFixed(9));

      if (clMissing.length > 0) collusionMissingPriorKeys = true;
      if (clSynergyJ > this.limits.J_max_bits + 1e-12) collusionSynergyBreached = true;
      if (clJointL > this.limits.L_max_bits + 1e-12) collusionCumulativeBreached = true;
      if (clJointL > maxClusterJointL) maxClusterJointL = clJointL;
      if (clSynergyJ > maxClusterSynergyJ) maxClusterSynergyJ = clSynergyJ;

      clusterAudits.push({
        cluster_id: cl.cluster_id,
        members: cl.members,
        cluster_prior_channels: clusterPriorKeys,
        missing_prior_channels: clMissing,
        cluster_prior_L_bits: clPriorL,
        cluster_joint_L_bits: clJointL,
        cluster_synergy_J_bits: clSynergyJ,
        synergy_breached: clSynergyJ > this.limits.J_max_bits + 1e-12,
        cumulative_breached: clJointL > this.limits.L_max_bits + 1e-12,
      });
    }

    const continualAudit = evaluateContinualLeakageBound({
      perStepLeakageBits: [...bucket.releases.map((r) => r.marginal_L_bits), lNew],
      horizonT: this.limits.T_continual_horizon,
      totalCeilingBits: this.limits.L_max_bits,
    });

    // UJ-3b: Cluster-wide continual leakage across all members of transitiveComponent
    const clusterPerStepBits = [];
    for (const memberId of transitiveComponent.members) {
      const mb = this.receivers.get(memberId);
      if (mb) {
        for (const rel of mb.releases) clusterPerStepBits.push(rel.marginal_L_bits);
      }
    }
    clusterPerStepBits.push(lNew);
    const clusterContinualAudit = evaluateContinualLeakageBound({
      perStepLeakageBits: clusterPerStepBits,
      horizonT: this.limits.T_continual_horizon,
      totalCeilingBits: this.limits.L_max_bits,
    });

    const receiverHypergraphQ3Audit = this.receiverDeps.size > 0
      ? auditHypergraphQ3MhsV3([...this.receiverDeps.entries()].map(([id, deps]) => ({ id, deps: [...deps] })))
      : null;

    const reasons = [];
    if (missingPriorKeys.length > 0 || collusionMissingPriorKeys) reasons.push('HOLD_MISSING_PRIOR_CHANNEL_OBSERVATION');
    if (missingCurrentKey) reasons.push('HOLD_MISSING_CURRENT_CHANNEL_OBSERVATION');
    if (!phasonAudit.admitted) reasons.push(phasonAudit.disposition);
    if (collusionSynergyBreached && !(synergyJ > this.limits.J_max_bits + 1e-12)) {
      reasons.push('HOLD_COLLUDING_RECEIVER_SYNERGY_DISCLOSURE');
    }
    if (synergyJ > this.limits.J_max_bits + 1e-12) reasons.push('HOLD_SYNERGISTIC_DISCLOSURE');
    if (collusionCumulativeBreached && !(lJoint > this.limits.L_max_bits + 1e-12)) {
      reasons.push('HOLD_COLLUDING_RECEIVER_CUMULATIVE_LEAKAGE_EXCEEDED');
    }
    if (lJoint > this.limits.L_max_bits + 1e-12) reasons.push('HOLD_CUMULATIVE_LEAKAGE_CEILING_EXCEEDED');
    if (Number(reconstructionDistanceR) > this.limits.R_max_distance + 1e-12) reasons.push('HOLD_RECONSTRUCTION_DISTANCE_EXCEEDED');
    if (continualAudit.bound_exceeded) reasons.push(continualAudit.disposition);
    if (clusterContinualAudit.bound_exceeded && !continualAudit.bound_exceeded && transitiveComponent.members.length > 1) {
      reasons.push('HOLD_COLLUDING_CLUSTER_CONTINUAL_LEAKAGE_EXCEEDED');
    }

    const admitted = reasons.length === 0;
    if (admitted) {
      bucket.releases.push({
        release_id: String(releaseId || `rel_${bucket.releases.length + 1}`),
        channel_key: String(channelKey),
        marginal_L_bits: lNew,
        cumulative_L_bits: lJoint,
        synergy_J_bits: synergyJ,
      });
      for (const ev of (Array.isArray(phasonEvents) ? phasonEvents : [])) {
        bucket.phason_events.push(ev);
      }
    }

    return deepFreeze({
      schema: CROSS_ENCLAVE_SYNERGY_LEDGER_SCHEMA,
      receiver_id: rId,
      release_id: String(releaseId || `rel_${bucket.releases.length + 1}`),
      channel_key: String(channelKey),
      plane,
      admitted,
      disposition: admitted ? 'OUTWARD_RELEASE_ADMITTED' : reasons[0],
      all_dispositions: reasons,
      five_surface_metrics: {
        marginal_L_bits: lNew,
        prior_L_bits: lPrior,
        joint_L_bits: Math.max(lJoint, maxClusterJointL),
        single_receiver_joint_L_bits: lJoint,
        synergy_J_bits: Math.max(synergyJ, maxClusterSynergyJ),
        single_receiver_synergy_J_bits: synergyJ,
        reconstruction_R: Number(reconstructionDistanceR),
        limits: this.limits,
      },
      collusion_cluster_quotient_audit: {
        clusters_evaluated: clusterAudits.length,
        cluster_results: clusterAudits,
        colluding_sybil_synergy_caught: collusionSynergyBreached,
      },
      transitive_collusion_members: transitiveComponent.members,
      shared_dependency_roots: transitiveComponent.shared_dep_roots,
      cluster_continual_leakage_audit: clusterContinualAudit,
      receiver_hypergraph_q3_audit: receiverHypergraphQ3Audit,
      unary_cbac_blindness_exposed: lNew === 0 && lPrior === 0 && Math.max(synergyJ, maxClusterSynergyJ) > this.limits.J_max_bits,
      phason_audit: phasonAudit,
      continual_leakage_audit: continualAudit,
      prior_release_count: priorKeys.length,
      evidence_stratum: 'ev_exact_formal',
      no_scalar_crown: true,
      human_closure_required: true,
    });
  }
}
