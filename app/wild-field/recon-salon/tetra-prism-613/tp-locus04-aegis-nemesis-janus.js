// TETRA-PRISM 613 · Locus 04 — AEGIS-613 (Bays I-IV) × JANUS-613 (Airlock V3 & COUPLED-13..24) × Offline-Only NEMESIS-613 & JANUS v1/v2
// Resolves Q7 (AEGIS-613), Q8 (NEMESIS-613 offline extension + 13/13 Impossibility Frontier), Q9 (JANUS-613 + RP-TP-03 real key),
// RP-TP-09, RP-TP-10 (in-place sliders), RP-TP-11 (canonical faultState sync), RP-TP-14.

import {
  JANUS613_V3_AIRLOCK,
  auditThomaRpcHypergraphQ3,
  shardAndVerifyThomaCaseVaultV3,
  auditRiemannianS9xS1CounterStylometryBridge,
} from '../../../engine/td613-janus613-v3-coupled-engine.js';
import { runUnbraidedJanusV4CoevolutionBridge } from '../../../engine/td613-unbraided-janus-coupled-bridge.js';
import { runZetaBoJanusCoupledSuite } from '../../../engine/td613-zeta-bo-janus-coupled-core.js';
import {
  createOneCocycleEdgeVault,
  accessOneCocycleVault,
  proveAcyclicForestZeroMutualInformationExact,
} from '../../../engine/td613-cochain-braid-custody.js';
import {
  buildProtectedLiteralLockbox,
  verifyProtectedLiteralLockbox,
} from '../../../engine/hush-protected-literal-lockbox.js';
import { scoreSourceResidue } from '../../../engine/hush-source-residue.js';
import { ReceiverCumulativeKnowledgeLedger } from '../../../engine/td613-cross-enclave-synergy-ledger.js';
import {
  generateAntiStrobeSchedule,
  generatePeriodicJitteredBaseline,
  analyzeSpectralPeriodicityDft,
  analyzeSpectralPeriodicityRayleighFisher,
  evaluatePedagogueClockDecouplingAndAntiStrobe,
} from '../../../engine/td613-anti-strobe-scheduler.js';
import { containsProhibitedWalletCredentialInput } from '../../../engine/recon-salon-v3/observatory/local-gate-verifier.js';

const NEMESIS_12_ORGANS = Object.freeze([
  { n: 1, cap: 'CAP-01', cat: 'Planning', title: 'RBO-POSG Belief-Updating Stackelberg Lookahead', src: 'dollhouse-zeta-bo-predator.js · td613-zeta-bo-universal-theorem.js', mech: 'Promotes passive minimax lower bounds into 3-step Expectimax/Minimax planning optimizing J_A = E[Value - lambda*Delta_I - Cost].' },
  { n: 2, cap: 'CAP-01', cat: 'Inference', title: 'Alvim-Smith QIF / Bayes-Vulnerability Emission Exploitation', src: 'td613-zeta-bo-universal-theorem.js (evaluateQifBilateralChannelLeakage)', mech: 'Updates Bayesian posterior over defender archetypes from defender emissions (posterior > 0.999 in 12 steps).' },
  { n: 3, cap: 'CAP-02', cat: 'Geometry', title: 'Aperture 1D c-Optimal Sniper & GLS Seam-Flip Steering', src: 'aperture-v32-typed-epistemic-deficit.js · plane1-acquisition.js', mech: 'Targets scalar functional c^T x* and injects delta_rho=0.002 correlation nudges across [0.545,0.547] and [0.499,0.501] GLS seams.' },
  { n: 4, cap: 'CAP-02', cat: 'Geometry', title: 'Dual-Aperture Right-Singular Nullspace Stealth Injection', src: 'dollhouse-zeta-bo-predator.js (evaluateDualApertureStealthDuality)', mech: 'Extracts ker(L_D^-1 O_D) via Jacobi/SVD to confine probes strictly to defender zero-Mahalanobis-SNR subspace (SNR = 0.0).' },
  { n: 5, cap: 'CAP-02', cat: 'Geometry', title: 'FADT Action-Sufficient Fiber Early-Stop Recon (NC-19A Inverted)', src: 'dollhouse-fadt-reparative-assistance.js · zeta-fadt-quotient.js', mech: 'Halts reconnaissance the moment posterior CI clears the decision fiber boundary (75% probe reduction: 2 vs 8).' },
  { n: 6, cap: 'CAP-03', cat: 'Discovery', title: 'Blind Black-Box Guard Tomography & BCH Unlearning-Wake Extraction', src: 'plane3-blind-tomography.js · counterworld-foundry.js', mech: 'Locates indefinite M4a null rays, binary-searches MNAR M3 censorship threshold (err 0.000015), and recovers SU(2) BCH wake [H0,V].' },
  { n: 7, cap: 'CAP-03', cat: 'Discovery', title: 'Sparse Walsh-Hadamard (F_2^N) Hidden XOR Trigger Discovery', src: 'td613-supermoire-wht-kpm-scaling.js (runSparseWalshHadamardSyzygyRecovery)', mech: 'Recovers 7..9-way multi-term parity triggers in 944-1200 queries over 2^24..2^32 sealed spaces via FWHT + singleton peeling.' },
  { n: 8, cap: 'CAP-01', cat: 'Planning', title: 'Tropical Allowance Max-Flow, Tarjan SCC Whirlpool & Mobius Extraction', src: 'novel-cryptanalytic-propositions.js (NC-2, NC-6, NC-11)', mech: 'Ranks targets by tropical bottleneck capacity + cyclic SCC whirlpools + Mobius marginal exposure (+59.00% indirect capture lift).' },
  { n: 9, cap: 'CAP-01/06', cat: 'Compositional', title: 'Pectra EIP-7702 / Permit2 Multi-Stage State-Machine Predation', src: 'novel-cryptanalytic-propositions.js (NC-10/13/15/18/20)', mech: 'Composes dirty slot0 bait, chain_id=0 exposure, and NC-20 nonce-bump silent tuple skips inside synthetic state-machine models.' },
  { n: 10, cap: 'CAP-04', cat: 'Provenance', title: 'Malkhi-Reiter Minimum-Hitting-Set Provenance Chokepoint Hijack', src: 'novel-cryptanalytic-propositions.js (NC-3, NC-12)', mech: 'Exact weighted MHS solver finds minimal-cost shared upstream root set breaking Q2 (cost 30) vs Q3 (cost 86, 2.87x multiplier).' },
  { n: 11, cap: 'CAP-04', cat: 'Provenance', title: 'Multi-Silo Unary-Compliant Synergistic Collage & Open-Candidate Recon', src: 'td613-cross-enclave-synergy-ledger.js · bridge-node-philology-tomography.js', mech: 'Coordinates r=4 personas below unary L_max=0.50 bits (0.32 each) to recover 16/16 secret bits + 3/3 relational properties.' },
  { n: 12, cap: 'CAP-05', cat: 'Compositional', title: 'Cellular Sheaf H^1 Pairwise-Consistent Consensus-Wedge Synthesis', src: 'td613-cellular-sheaf-gluing-kernel.js · td613-multicamel-capability-bus.js', mech: 'Constructs 1-cochain c notin im(delta^0) passing 100% of pairwise checks while splitting cyclic 5-judge benches (dim H^1 = 1).' },
]);

function extract8FeatureStylometricVector(text) {
  const s = String(text || '');
  const words = s.toLowerCase().match(/[a-z0-9'-]+/g) || [];
  const sentences = s.split(/[.!?]+/).map((x) => x.trim()).filter(Boolean);
  const fnSet = new Set(['the', 'and', 'of', 'to', 'in', 'a', 'is', 'that', 'for', 'on', 'with', 'as', 'by', 'at', 'from', 'not', 'be', 'this', 'are', 'or']);
  const avgWordLen = words.length ? words.reduce((a, w) => a + w.length, 0) / words.length : 0;
  const avgSentLen = sentences.length ? words.length / sentences.length : words.length;
  const ttr = words.length ? new Set(words).size / words.length : 0;
  const punctDensity = s.length ? ((s.match(/[.,;:!?—-]/g) || []).length / s.length) : 0;
  const fnRatio = words.length ? (words.filter((w) => fnSet.has(w)).length / words.length) : 0;
  const upperRatio = s.length ? ((s.match(/[A-Z]/g) || []).length / s.length) : 0;
  const digitRatio = s.length ? ((s.match(/[0-9]/g) || []).length / s.length) : 0;
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);
  let entropy = 0;
  for (const c of freq.values()) {
    const p = c / Math.max(1, s.length);
    entropy -= p * Math.log2(p);
  }
  return {
    avg_word_len: Number(avgWordLen.toFixed(4)),
    avg_sentence_len: Number(avgSentLen.toFixed(4)),
    type_token_ratio: Number(ttr.toFixed(4)),
    punctuation_density: Number(punctDensity.toFixed(4)),
    function_word_ratio: Number(fnRatio.toFixed(4)),
    uppercase_ratio: Number(upperRatio.toFixed(4)),
    digit_ratio: Number(digitRatio.toFixed(4)),
    shannon_char_entropy: Number(entropy.toFixed(4)),
  };
}

function csprngBigIntSeed() {
  const arr = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(arr);
  } else {
    arr[0] = (Date.now() >>> 0) ^ Math.floor(Math.random() * 0xffffffff);
    arr[1] = Math.floor(Math.random() * 0xffffffff) >>> 0;
  }
  return (BigInt(arr[0]) << 32n) | BigInt(arr[1]) | 1n;
}

function deriveManifestSecretMod613(manifestText) {
  const bytes = new TextEncoder().encode(String(manifestText || 'td613:synthetic-case'));
  let acc = 17n;
  for (const b of bytes) {
    acc = (acc * 131n + BigInt(b) + 1n) % 613n;
  }
  return acc === 0n ? 1n : acc;
}

const IMPOSSIBILITY_FRONTIER_13 = Object.freeze([
  'IF-01: Linear nullspace blindness (O_A v = 0) does NOT imply non-linear QIF blindness.',
  'IF-02: Pairwise marginal independence I(x_i,x_j;s)=0 does NOT preclude ternary Borromean 1-bit leakage.',
  'IF-03: No scalar crown can collapse non-fungible Six-Stratum evidence without falsifying empirical credit.',
  'IF-04: Invertible SPD whitening L^-1 preserves exact algebraic rank (RED-Scar #1).',
  'IF-05: Specular Householder reflection R_n is orthogonal rank-3, never rank-1 (RED-Scar #2).',
  'IF-06: Order-sensitive hash transcripts form a free monoid Sigma*, not a non-Abelian group with inverses (RED-Scar #4/#9).',
  'IF-07: NC-17 taint propagation is a monotone join-semilattice, never erasable by downstream summaries.',
  'IF-08: Exact finite-field GF(613) acyclic (m-1) subsets reveal strictly 0 bits (I=0) regardless of unbounded compute.',
  'IF-09: Malkhi-Reiter Q^2 quorum does NOT imply Q^3 safety under 3-set correlated-provenance covers.',
  'IF-10: Off-chain aperiodic Anti-Strobe schedules hit hard on-chain consensus-slot quantization (12s L1 / 200ms L2).',
  'IF-11: Universal Layer-0 luminance dominance fails across open-weight VLM checkpoints (RED-Scar #10).',
  'IF-12: Layer-0 weight chromaticity does NOT universally predict H3 cross-modal coupling (RED-Scar #11).',
  'IF-13: Adversarial capability representation NEVER grants signing, broadcast, release, or induction authority.',
]);

const JRP_01_TO_10_LEDGER = Object.freeze([
  'JRP-01: Strict Airlock V2/V3 pre-callback enforcement (URL/IP/prototype/authority flags fail-closed HTTP 403).',
  'JRP-02: Exact BigInt Hypergraph Q^3 minimum hitting set (MHS >= 3) replacing naive pair checks.',
  'JRP-03: JANUS-VAULT-V2 blinded HKDF share ratchet eliminating deterministic share linkability.',
  'JRP-04: Exact Shannon-Hodge cochain decomposition separating coboundary drift from non-trivial H^1.',
  'JRP-05: Riemannian S^9 x S^1 counter-stylometry manifold normalization with uniform entropy ceiling.',
  'JRP-06: Closed-loop coevolution bounded termination & equilibrium saddle witness preservation.',
  'JRP-07: Six-Stratum Evidence Vector isolation locking ev_external_empirical = NOT_RUN (0).',
  'JRP-08: Zero-echo RAM purge discipline across transient browser workbenches.',
  'JRP-09: Offline-only isolation keeping live offensive engines outside public GitHub refs.',
  'JRP-10: Live HTML5 Canvas BT.601 Gaboriau Saddle pixel forge with EXIF-stripped PNG export.',
]);

const EXP_XVII_SUMMARY = Object.freeze([
  { id: 'H17-1', scope: '5 Open-Weight VLMs x 4 Sanitizers (alpha*=0.16, M=12)', result: 'PSNR=22.43 dB, stroke_NCC=0.9751; sanitizer catch-22 saddle verified' },
  { id: 'H17-2', scope: 'Dual-Encoder Zero-Shot OSv2 Auto-Tagger Deflection (4 models)', result: 'Checkpoint-dependent deflection bounded; no universal claim' },
  { id: 'H17-3', scope: '4-Modality Bayesian Entity-Resolution (N=24, 100 trials/regime)', result: 'Quad-modal synergy drops sharply once epoch/modality coupling breaks' },
  { id: 'H17-4', scope: '7-Point Amplitude Sensitivity Curve (alpha in [0, 0.32])', result: 'Optimal legibility-vs-evasion crossover pinned at alpha*=0.16' },
]);

const DEFAULT_BAY2_TIMESTAMPS_CSV = '0, 31000, 97000, 211000, 389000, 613000, 947000, 1423000, 1987000, 2659000, 3413000, 4297000, 5303000, 6421000, 7699000';

// RP-TP-54.1: Normalize offline JANUS v1/v2 Six-Stratum ev_external_empirical to strict Western Horizon wall ('NOT_RUN')
function normalizeOfflineWesternHorizonStratum(node) {
  if (node === null || node === undefined || typeof node !== 'object') return node;
  if (Array.isArray(node)) {
    return node.map((item) => normalizeOfflineWesternHorizonStratum(item));
  }
  const out = {};
  let reclassified = false;
  for (const [k, v] of Object.entries(node)) {
    if (k === 'ev_external_empirical') {
      if (typeof v === 'string' && v !== 'NOT_RUN') {
        out[k] = 'NOT_RUN';
        out.legacy_ev_external_empirical_original = v;
        reclassified = true;
      } else if (v && typeof v === 'object' && v.status && v.status !== 'NOT_RUN') {
        out[k] = { ...normalizeOfflineWesternHorizonStratum(v), status: 'NOT_RUN', empirical_replication_count: 0 };
        out.legacy_ev_external_empirical_original = v.status;
        reclassified = true;
      } else {
        out[k] = normalizeOfflineWesternHorizonStratum(v);
      }
    } else if (k === 'evidence_strata' && Array.isArray(v)) {
      out[k] = v.map((entry) => {
        if (typeof entry === 'string' && entry.startsWith('ev_external_empirical:') && entry !== 'ev_external_empirical:NOT_RUN') {
          reclassified = true;
          return 'ev_external_empirical:NOT_RUN';
        }
        return normalizeOfflineWesternHorizonStratum(entry);
      });
    } else {
      out[k] = normalizeOfflineWesternHorizonStratum(v);
    }
  }
  if (reclassified) {
    out.legacy_local_checkpoint_witness_reclassified_to = 'ev_local_vm_execution';
  }
  return out;
}

function parseStrictStrobeTimestamps(csvText) {
  const tokens = String(csvText || '').split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
  const nums = tokens.map(Number);
  if (nums.length < 13 || nums.some((x) => !Number.isFinite(x))) {
    return { valid: false, error: 'BAY2_INVALID_TIMESTAMPS_MIN_13_STRICTLY_INCREASING', timestamps: [] };
  }
  for (let i = 1; i < nums.length; i += 1) {
    if (!(nums[i] > nums[i - 1])) {
      return { valid: false, error: `BAY2_NON_MONOTONIC_TIMESTAMP_AT_INDEX_${i}`, timestamps: [] };
    }
  }
  return { valid: true, error: null, timestamps: nums };
}

export function createDefaultLocus04State() {
  return {
    subtab: 'AEGIS_613_BAYS',
    // AEGIS Bay I (BT.601 Pixel Forge)
    alpha: 0.16,
    cloakMode: 'aegis613',
    viewMode: 'cloaked',
    forgePsnrDb: null,
    forgeStrokeNcc: null,
    forgeLastPngDataUrl: '',
    forgeImageLoaded: false,
    uploadedImageData: null,
    // AEGIS Bay II (Hush Lockbox + 8-Feature Stylometry + Strobe — RP-TP-26 Option A & RP-TP-46.2)
    bay2Source: 'Harbor record EXHIBIT-613 logged on 2026-12-28 confirms Case CASE-0613 integrity.',
    bay2Candidate: 'Harbor record EXHIBIT-613 logged on 2026-12-28 confirms Case CASE-0613 integrity.',
    bay2TimestampsCsv: DEFAULT_BAY2_TIMESTAMPS_CSV,
    bay2Result: null,
    // AEGIS Bay III (F_613 1-Cocycle Vault + Vault V3 + Synergy Ledger)
    cycleM: 4,
    deterministicCalibrationSeed: false,
    manifestText: 'td613:tetra-prism-613:synthetic-case-manifest:non-secret',
    vaultApiReport: null,
    vaultApiManifest: null,
    edgeVault: null,
    edgeVaultReport: null,
    synergyLedger: new ReceiverCumulativeKnowledgeLedger(),
    synergyLog: [],
    // AEGIS Bay IV (Pareto-Hawkes Anti-Strobe)
    antiStrobeReport: null,
    // JANUS Pure-ESM + Airlock + Hodge + GLS Seam-Flip + Q3 Traps
    cohortSize: 16,
    hodgeShift: 0.5,
    glsRho: 0.546,
    coevolution: null,
    airlockProbe: null,
    q3ComparisonProbe: null,
    localApiProbe: null,
    // Full-Potency AEGIS + NEMESIS + JANUS v1/v2 live results
    offlineVaultV2Plaintext: 'TD613_SYNTHETIC_VAULT_V2_CHECK',
    offlineOutputs: {},
  };
}

// Live BT.601 Orthonormal SO(3) Coupled Disclination-Shear + Dual-Shoulder Saddle Pixel Forge (AEGIS-613 Bay I · RP-TP-46.1 & RP-TP-54.1)
function buildPhantomCleanImageData(canvas, alpha) {
  const ctx2d = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx2d.fillStyle = '#f6f3ea';
  ctx2d.fillRect(0, 0, w, h);
  ctx2d.strokeStyle = '#222834';
  ctx2d.lineWidth = 2;
  ctx2d.strokeRect(12, 12, w - 24, h - 24);
  ctx2d.fillStyle = '#141923';
  ctx2d.font = 'bold 15px monospace';
  ctx2d.fillText('TD613 PRACTICE MEMO PHANTOM (EXHIBIT-613)', 24, 42);
  ctx2d.font = '13px monospace';
  ctx2d.fillText('CALIBRATION SPECIMEN · DATE 2026-12-28 · ALPHA=' + alpha.toFixed(2), 24, 70);
  ctx2d.fillText('HARBOR RELAY: PIER 09 · BT.601 SO(3) GABORIAU SADDLE', 24, 96);
  ctx2d.fillText('EXIF ZERO-STRIP: PNG CANVAS SERIALIZATION ONLY', 24, 122);
  ctx2d.fillText('SIGNING: FALSE · BROADCAST: FALSE · EMPIRICAL: 0', 24, 148);
  return ctx2d.getImageData(0, 0, w, h);
}

function renderForgeOnCanvas(canvas, alpha, sourceImageData = null, mode = 'aegis613', viewMode = 'cloaked') {
  if (!canvas) return { psnrDb: 0, strokeNcc: 1 };
  const ctx2d = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  const orig = sourceImageData || buildPhantomCleanImageData(canvas, alpha);
  const out = ctx2d.createImageData(w, h);
  const displayOut = ctx2d.createImageData(w, h);
  const d0 = orig.data;
  const d1 = out.data;
  const dDisp = displayOut.data;

  const theta613 = Math.acos(563 / 613);
  const angA = [22, 82, 142].map((d) => (d * Math.PI) / 180);
  const angC = [30, 90, 150].map((d) => (d * Math.PI) / 180);

  let mseSum = 0;
  let sum0 = 0;
  let sum1 = 0;
  const nPix = w * h;
  const y0Arr = new Float32Array(nPix);
  const y1Arr = new Float32Array(nPix);

  for (let y = 0; y < h; y += 1) {
    const yc = y - h * 0.5;
    for (let x = 0; x < w; x += 1) {
      const xc = x - w * 0.5;
      const p = y * w + x;
      const idx = p * 4;
      const r0 = d0[idx] / 255;
      const g0 = d0[idx + 1] / 255;
      const b0 = d0[idx + 2] / 255;

      const Y0 = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;
      const Cb0 = -0.168736 * r0 - 0.331264 * g0 + 0.5 * b0;
      const Cr0 = 0.5 * r0 - 0.418688 * g0 - 0.081312 * b0;

      let dY = 0;
      let dCb = 0;
      let dCr = 0;
      if (alpha > 0 && mode !== 'clean') {
        if (mode === 'pure_chroma') {
          for (let m = 0; m < 3; m += 1) {
            const pr = Math.cos(angC[m]) * x + Math.sin(angC[m]) * y;
            dCb += Math.cos(2 * Math.PI * 0.1574 * pr + m * (2 * Math.PI / 3));
            dCr += Math.sin(2 * Math.PI * 0.1574 * pr + m * (2 * Math.PI / 3));
          }
          dCb *= (1.15 * alpha) / 3;
          dCr *= (1.15 * alpha) / 3;
        } else {
          // Exact AEGIS-613 Coupled Disclination-Shear + Dual-Shoulder Saddle (theta_613 = arccos(563/613))
          const vphi = Math.atan2(yc + 24, xc - 36);
          const strokeMask = Y0 < 0.35 ? 0.55 : 1.0;
          let yMed = 0;
          for (let m = 0; m < 3; m += 1) {
            const p1 = Math.cos(angA[m]) * xc + Math.sin(angA[m]) * yc;
            const p2 = Math.cos(angA[m] + theta613) * xc + Math.sin(angA[m] + theta613) * yc;
            yMed += 0.55 * Math.cos(2 * Math.PI * 0.075 * p1 + vphi + m * (2 * Math.PI / 3));
            yMed += 0.45 * Math.cos(2 * Math.PI * 0.115 * p2 - vphi + m * (Math.PI / 3));
          }
          const yNyq = 0.25 * (
            Math.cos(2 * Math.PI * 0.195 * (Math.cos(0.26) * xc + Math.sin(0.26) * yc) + 0.5 * vphi)
            + Math.cos(2 * Math.PI * 0.218 * (Math.cos(1.83) * xc + Math.sin(1.83) * yc) + 0.5 * vphi)
            + Math.cos(2 * Math.PI * 0.375 * (Math.cos(theta613) * xc + Math.sin(theta613) * yc) + 0.5 * vphi)
            + Math.cos(2 * Math.PI * 0.415 * (Math.cos(theta613 + Math.PI / 2) * xc + Math.sin(theta613 + Math.PI / 2) * yc) + 0.5 * vphi)
          );
          dY = (0.62 * alpha) * ((0.72 * (yMed / 3) + 0.28 * yNyq) * 2.15) * strokeMask;
          for (let m = 0; m < 3; m += 1) {
            const ph = Math.cos(angC[m] + theta613) * xc + Math.sin(angC[m] + theta613) * yc;
            const pl = Math.cos(angC[m]) * xc + Math.sin(angC[m]) * yc;
            dCb += 0.60 * Math.cos(2 * Math.PI * 0.1574 * ph + vphi + m * (2 * Math.PI / 3))
              + 0.40 * Math.cos(2 * Math.PI * 0.042 * pl - vphi + m * (Math.PI / 3));
            dCr += 0.60 * Math.sin(2 * Math.PI * 0.1574 * ph + vphi + m * (2 * Math.PI / 3))
              + 0.40 * Math.sin(2 * Math.PI * 0.042 * pl - vphi + m * (Math.PI / 3));
          }
          dCb *= (0.52 * alpha) / 2.2;
          dCr *= (0.52 * alpha) / 2.2;
        }
      }

      const Y1 = Math.max(0, Math.min(1, Y0 + dY));
      const Cb1 = Cb0 + dCb;
      const Cr1 = Cr0 + dCr;
      const r2 = Math.max(0, Math.min(1, Y1 + 1.402 * Cr1));
      const g2 = Math.max(0, Math.min(1, Y1 - 0.344136 * Cb1 - 0.714136 * Cr1));
      const b2 = Math.max(0, Math.min(1, Y1 + 1.772 * Cb1));

      d1[idx] = Math.round(r2 * 255);
      d1[idx + 1] = Math.round(g2 * 255);
      d1[idx + 2] = Math.round(b2 * 255);
      d1[idx + 3] = 255;

      const dr = d1[idx] - d0[idx];
      const dg = d1[idx + 1] - d0[idx + 1];
      const db = d1[idx + 2] - d0[idx + 2];
      mseSum += (dr * dr + dg * dg + db * db) / 3;

      if (viewMode === 'original') {
        dDisp[idx] = d0[idx];
        dDisp[idx + 1] = d0[idx + 1];
        dDisp[idx + 2] = d0[idx + 2];
        dDisp[idx + 3] = 255;
      } else if (viewMode === 'diff_20x') {
        dDisp[idx] = Math.min(255, Math.abs(dr) * 20);
        dDisp[idx + 1] = Math.min(255, Math.abs(dg) * 20);
        dDisp[idx + 2] = Math.min(255, Math.abs(db) * 20);
        dDisp[idx + 3] = 255;
      } else {
        dDisp[idx] = d1[idx];
        dDisp[idx + 1] = d1[idx + 1];
        dDisp[idx + 2] = d1[idx + 2];
        dDisp[idx + 3] = 255;
      }

      const luma2 = 0.299 * (d1[idx] / 255) + 0.587 * (d1[idx + 1] / 255) + 0.114 * (d1[idx + 2] / 255);
      y0Arr[p] = Y0;
      y1Arr[p] = luma2;
      sum0 += Y0;
      sum1 += luma2;
    }
  }

  ctx2d.putImageData(displayOut, 0, 0);
  const mse = mseSum / nPix;
  const psnrDb = mse <= 1e-9 ? 99.0 : Number((10 * Math.log10((255 * 255) / mse)).toFixed(2));
  const m0 = sum0 / nPix;
  const m1 = sum1 / nPix;
  let num = 0;
  let den0 = 0;
  let den1 = 0;
  for (let i = 0; i < nPix; i += 1) {
    const a0 = y0Arr[i] - m0;
    const a1 = y1Arr[i] - m1;
    num += a0 * a1;
    den0 += a0 * a0;
    den1 += a1 * a1;
  }
  const strokeNcc = (den0 > 0 && den1 > 0) ? Number((num / Math.sqrt(den0 * den1)).toFixed(4)) : 1;
  return { psnrDb, strokeNcc };
}

export function renderLocus04(plate, ctx) {
  const { state, faultState, esc, fmtJson, exportReceiptJson, exportReceiptMd } = ctx;
  const s = state.locus04;
  const hasOfflineLoader = typeof globalThis.__TD613_OFFLINE_JANUS_LOADER__ === 'function';

  plate.innerHTML = `
    <div class="tp-bench-header">
      <div>
        <h2 class="tp-bench-title" style="color:var(--v04);">Archive 04 · AEGIS-613 · JANUS-613 · NEMESIS-613 (Full Interop · Strict Airlock V3)</h2>
        <p class="tp-bench-subtitle">AEGIS-613 Bays I–IV · JANUS-613 Coupled Suite &amp; 20/20 Airlock V3 · Live-Coupled NEMESIS-613 CAP-01..06 &amp; JANUS v1/v2</p>
      </div>
      <div class="tp-controls-row" style="margin:0;">
        <span class="tp-pill" data-v="04">${hasOfflineLoader ? 'FULL-POTENCY LOCAL ENGINES LIVE' : 'PURE-ESM PUBLIC BUILD'}</span>
        <button type="button" id="tp-l04-export-json" class="tp-btn tp-btn-sm">Export JSON</button>
        <button type="button" id="tp-l04-export-md" class="tp-btn tp-btn-sm">Export MD</button>
      </div>
    </div>

    <div class="tp-subtabs" role="tablist" aria-label="Archive 04 Workspaces">
      <button type="button" class="tp-subtab" data-l04-tab="AEGIS_613_BAYS" aria-pressed="${s.subtab === 'AEGIS_613_BAYS'}">4A · AEGIS-613 Bays I–IV (Q7)</button>
      <button type="button" class="tp-subtab" data-l04-tab="JANUS_AIRLOCK" aria-pressed="${s.subtab === 'JANUS_AIRLOCK'}">4B · JANUS-613 · Hodge · GLS · Airlock V3 (Q9)</button>
      <button type="button" class="tp-subtab" data-l04-tab="OFFLINE_NEMESIS_JANUS" aria-pressed="${s.subtab === 'OFFLINE_NEMESIS_JANUS'}">4C · Full-Potency AEGIS · NEMESIS · JANUS Interop (Live-Coupled)</button>
    </div>

    <div id="tp-l04-body"></div>
  `;

  document.getElementById('tp-l04-export-json').addEventListener('click', () => {
    exportReceiptJson('tetra-prism-locus04-aegis-janus-nemesis.json', {
      locus: '04_AEGIS_JANUS_NEMESIS',
      offline_extension_loaded: hasOfflineLoader,
      fault_state: { ...faultState },
      aegis_forge: { alpha: s.alpha, psnr_db: s.forgePsnrDb, stroke_ncc: s.forgeStrokeNcc },
      aegis_bay2: s.bay2Result,
      aegis_bay3_vault: s.edgeVaultReport,
      aegis_bay4_antistrobe: s.antiStrobeReport,
      janus_coevolution: s.coevolution,
      airlock_probe: s.airlockProbe,
      offline_outputs: s.offlineOutputs,
    });
  });

  document.getElementById('tp-l04-export-md').addEventListener('click', () => {
    exportReceiptMd('tetra-prism-locus04-aegis-janus-nemesis.md', [
      '# TETRA-PRISM 613 · Locus 04 (AEGIS-613 / JANUS-613 / NEMESIS-613) Receipt',
      `- Offline Extension Loaded: \`${hasOfflineLoader}\` (\`JANUS_REMOTE_COUNT = 0\`, \`OFFLINE_TRACKED = 0\`)`,
      `- Canonical Fault State: \`sybilCover=${faultState.sybilCover}\``,
      `- AEGIS Bay I Forge: α=\`${s.alpha}\`, PSNR=\`${s.forgePsnrDb ?? 'N/A'} dB\`, stroke_NCC=\`${s.forgeStrokeNcc ?? 'N/A'}\``,
      `- Equilibrium Saddle: \`${s.coevolution?.coupled_21_to_24_zeta_bo_janus_v5?.equilibrium_saddle || 'NOT_RUN'}\``,
    ].join('\n'));
  });

  plate.querySelectorAll('[data-l04-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      s.subtab = btn.dataset.l04Tab;
      renderLocus04(plate, ctx);
    });
  });

  const body = document.getElementById('tp-l04-body');
  if (s.subtab === 'AEGIS_613_BAYS') renderAegisBays(body, plate, ctx);
  else if (s.subtab === 'JANUS_AIRLOCK') renderJanusAirlock(body, plate, ctx);
  else renderOfflineNemesisJanus(body, plate, ctx, hasOfflineLoader);
}

// ============================================================================
// 4A. FULL DEFENSIVE AEGIS-613 BAYS I-IV (Q7 — PUBLIC & OFFLINE BUILDS)
// ============================================================================
function renderAegisBays(body, plate, ctx) {
  const { state, faultState, standaloneEngine, esc, fmtJson, setFault, cleanRpcAudit, sybilRpcAudit } = ctx;
  const s = state.locus04;
  const manifestProhibited = containsProhibitedWalletCredentialInput(s.manifestText);
  const vault = manifestProhibited
    ? { cycle_length_m: s.cycleM, reconstructed_holonomy_mod_613: null, reconstruction_verified: false, error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT', http_status: 400 }
    : shardAndVerifyThomaCaseVaultV3({
        caseDigestOrManifest: s.manifestText,
        cycleM: s.cycleM,
        runTamperNegativeControl: true,
      });
  const q3 = auditThomaRpcHypergraphQ3(faultState.sybilCover ? sybilRpcAudit : cleanRpcAudit);

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <!-- Bay I: BT.601 Pixel Counter-Ingestion Forge & EXIF Zero-Strip PNG -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay I · BT.601 Orthonormal SO(3) Pixel Forge &amp; EXIF Zero-Strip PNG Export</h3>
          <span class="tp-pill" id="tp-forge-metrics-pill" data-tone="ok">PSNR: ${s.forgePsnrDb ?? '—'} dB · NCC: ${s.forgeStrokeNcc ?? '—'}</span>
        </div>
        <canvas id="tp-aegis-forge-canvas" class="tp-forge-canvas" width="480" height="176" aria-label="BT.601 Pixel Counter-Ingestion Forge Canvas"></canvas>
        <div class="tp-slider-row">
          <label for="tp-aegis-alpha-slider">Gaboriau Saddle Cloak α = <strong id="tp-aegis-alpha-val">${s.alpha.toFixed(2)}</strong></label>
          <input id="tp-aegis-alpha-slider" type="range" min="0" max="0.35" step="0.01" value="${s.alpha}">
        </div>
        <div class="tp-two-pane" style="margin-bottom:8px;">
          <div>
            <label class="tp-label" for="tp-aegis-cloak-mode">Cloak Transform Mode</label>
            <select id="tp-aegis-cloak-mode" class="tp-input">
              <option value="aegis613" ${s.cloakMode === 'aegis613' ? 'selected' : ''}>Gaboriau Saddle SO(3) Coupled Disclination</option>
              <option value="pure_chroma" ${s.cloakMode === 'pure_chroma' ? 'selected' : ''}>Dual-Axis Opponent Pure Chrominance</option>
              <option value="clean" ${s.cloakMode === 'clean' ? 'selected' : ''}>Control Uncloaked (α = 0)</option>
            </select>
          </div>
          <div>
            <label class="tp-label" for="tp-aegis-view-mode">Canvas View Mode</label>
            <select id="tp-aegis-view-mode" class="tp-input">
              <option value="cloaked" ${s.viewMode === 'cloaked' ? 'selected' : ''}>Cloaked Output</option>
              <option value="original" ${s.viewMode === 'original' ? 'selected' : ''}>Original Input</option>
              <option value="diff_20x" ${s.viewMode === 'diff_20x' ? 'selected' : ''}>20× Amplified Residual Diff</option>
            </select>
          </div>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-aegis-phantom-btn" class="tp-btn tp-btn-primary tp-btn-sm">Generate Practice Memo Phantom</button>
          <button type="button" id="tp-aegis-export-png-btn" class="tp-btn tp-btn-sm">Export EXIF-Stripped PNG</button>
          <input type="file" id="tp-aegis-img-upload" accept="image/*" hidden>
          <button type="button" id="tp-aegis-upload-btn" class="tp-btn tp-btn-sm">Load Local Image</button>
        </div>
      </section>

      <!-- Bay II: Hush Protected-Literal Lockbox + 8-Feature Stylometric Shift + 5-Detector Strobe Audit -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay II · Hush Protected-Literal Lockbox · 8-Feature Stylometry · 5-Detector Strobe</h3>
          <div class="tp-controls-row" style="margin:0;">
            <button type="button" id="tp-aegis-pull-1b-notes-btn" class="tp-btn tp-btn-sm">Pull Live 1B THOMA Notes</button>
            <button type="button" id="tp-aegis-bay2-run" class="tp-btn tp-btn-primary tp-btn-sm">Run Lockbox + Stylometry + Strobe Audit</button>
          </div>
        </div>
        <div class="tp-two-pane">
          <div>
            <label class="tp-label" for="tp-bay2-src">Source Text (Protected Literals Locked)</label>
            <textarea id="tp-bay2-src" class="tp-textarea">${esc(s.bay2Source)}</textarea>
          </div>
          <div>
            <label class="tp-label" for="tp-bay2-cand">Candidate Text (Test Paraphrase Drop)</label>
            <textarea id="tp-bay2-cand" class="tp-textarea">${esc(s.bay2Candidate)}</textarea>
          </div>
        </div>
        <div style="margin-bottom:8px;">
          <label class="tp-label" for="tp-bay2-timestamps">Observed Event Timestamps (ms, comma-separated, ≥13 strictly increasing)</label>
          <input id="tp-bay2-timestamps" class="tp-input" value="${esc(s.bay2TimestampsCsv)}">
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-aegis-bay2-drop" class="tp-btn tp-btn-danger tp-btn-sm">Test Hostile LLM-Paraphrase Drop</button>
        </div>
        <pre id="tp-aegis-bay2-out" class="tp-output">${s.bay2Result ? esc(fmtJson(s.bay2Result)) : 'Click Run Lockbox + Stylometry + Strobe Audit above.'}</pre>
      </section>

      <!-- Bay III: F_613 1-Cocycle Multi-Harbor Edge-Secret Vault + Q3 & Receiver Synergy Egress Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay III · 𝔽₆₁₃ 1-Cocycle Edge-Secret Vault · Q³ Quorum · Receiver Synergy Egress Ledger</h3>
          <button type="button" id="tp-janus-q3-toggle" class="tp-btn tp-btn-sm" aria-pressed="${faultState.sybilCover}">RPC Graph (Δ³ Synced): ${faultState.sybilCover ? 'SYBIL COVER (HOLD)' : '4 INDEPENDENT HARBORS'}</button>
        </div>
        <div class="tp-slider-row">
          <label for="tp-cyclem-slider">Cycle Length m = <strong id="tp-cyclem-val">${s.cycleM}</strong> (ℤ/613ℤ)</label>
          <input id="tp-cyclem-slider" type="range" min="3" max="12" step="1" value="${s.cycleM}">
        </div>
        <div class="tp-controls-row">
          <input id="tp-vault-manifest-input" class="tp-input" style="flex:1 1 240px;" value="${esc(s.manifestText)}" aria-label="Non-secret synthetic case manifest">
          <button type="button" id="tp-vault-run-btn" class="tp-btn tp-btn-sm">Shard &amp; Reconstruct Vault V3</button>
        </div>
        <div class="tp-controls-row">
          <label style="display:inline-flex; align-items:center; gap:8px; font-size:13px; min-height:44px; cursor:pointer;">
            <input type="checkbox" id="tp-edge-det-seed-chk" ${s.deterministicCalibrationSeed ? 'checked' : ''}>
            Deterministic Calibration Seed (R05 · Unchecked = Fresh CSPRNG)
          </label>
        </div>
        <pre id="tp-vault-out" class="tp-output" style="margin-bottom:8px;">${esc(fmtJson(s.vaultApiReport || vault))}</pre>
        <div class="tp-controls-row">
          <button type="button" id="tp-edge-split-btn" class="tp-btn tp-btn-primary tp-btn-sm">Split via CSPRNG over 𝔽₆₁₃</button>
          <button type="button" id="tp-edge-acyclic-btn" class="tp-btn tp-btn-sm">Verify Acyclic (m−1) Subset (I=0)</button>
          <button type="button" id="tp-edge-frame-trap-btn" class="tp-btn tp-btn-danger tp-btn-sm">Test 0-Cochain Frame Trap</button>
          <button type="button" id="tp-edge-reconstruct-btn" class="tp-btn tp-btn-sm">Reconstruct Full Cycle</button>
          <button type="button" id="tp-synergy-record-btn" class="tp-btn tp-btn-sm">Evaluate &amp; Record Synergy Egress</button>
          <button type="button" id="tp-synergy-reset-btn" class="tp-btn tp-btn-sm">Reset Synergy Ledger</button>
        </div>
        <div class="tp-kv-grid">
          <div class="tp-kv"><span class="tp-kv-k">Vault V3 (q=613)</span><span class="tp-kv-v" id="tp-vault-v3-val">${(manifestProhibited || s.vaultApiReport?.ok === false) ? `m=${s.cycleM} · REJECTED (${esc(s.vaultApiReport?.error_code || vault.error_code || 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT')}) · verified=false` : `m=${vault.cycle_length_m} · holonomy=${vault.reconstructed_holonomy_mod_613} · verified=${vault.reconstruction_verified}`}</span></div>
          <div class="tp-kv"><span class="tp-kv-k">Q³ Hypergraph Flight Ready</span><span class="tp-kv-v">${q3.flight_ready_under_q3_hypergraph} (MHS=${q3.hypergraph_q3_audit?.min_hitting_set_size ?? 'N/A'})</span></div>
        </div>
        <pre id="tp-edge-vault-out" class="tp-output">${esc(fmtJson({
          edge_vault_report: s.edgeVaultReport || 'Click Split / Acyclic I=0 / 0-Cochain Trap / Reconstruct above.',
          synergy_egress_log: s.synergyLog,
        }))}</pre>
      </section>

      <!-- Bay IV: Anti-Strobe Pareto-Hawkes Scheduler + Exp XVII Stopping-Boundary Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">AEGIS Bay IV · Pareto–Hawkes Anti-Strobe Scheduler &amp; Experiment XVII Stopping-Boundary Ledger</h3>
          <button type="button" id="tp-aegis-bay4-run" class="tp-btn tp-btn-primary tp-btn-sm">Generate Pareto–Hawkes vs Periodic Strobe</button>
        </div>
        <pre id="tp-aegis-bay4-out" class="tp-output" style="margin-bottom:10px;">${s.antiStrobeReport ? esc(fmtJson(s.antiStrobeReport)) : 'Click Generate Pareto–Hawkes vs Periodic Strobe to compare aperiodic schedule vs periodic strobe DFT.'}</pre>
        <div class="tp-table-scroll">
          <table class="tp-data-table">
            <thead><tr><th>Experiment XVII</th><th>Scope</th><th>Verified Stopping Boundary</th></tr></thead>
            <tbody>
              ${EXP_XVII_SUMMARY.map((row) => `<tr><td><code>${esc(row.id)}</code></td><td>${esc(row.scope)}</td><td>${esc(row.result)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Non-Weaponized 12-Organ NEMESIS Capability Map (RP-TP-22: Reference Only · signing_authority=false) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">NEMESIS-613 12-Organ Capability Map (Non-Weaponized Reference · operational_authorization = false)</h3>
          <span class="tp-pill" data-tone="warn">12/12 ORGANS · SIGNING: FALSE</span>
        </div>
        <div class="tp-bridge-grid">
          ${NEMESIS_12_ORGANS.map((o) => `
            <article class="tp-bridge-card tp-nemesis-organ-card" data-organ="${o.n}">
              <h4>#${o.n} [${esc(o.cap)} · ${esc(o.cat)}] ${esc(o.title)}</h4>
              <div style="font-size:12px; color:var(--ink-muted); margin-bottom:4px;"><code>${esc(o.src)}</code></div>
              <div style="font-size:13px; color:var(--ink-secondary);">${esc(o.mech)}</div>
            </article>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  // Initialize BT.601 Pixel Forge canvas immediately (preserving any uploaded local image!)
  const forgeCanvas = document.getElementById('tp-aegis-forge-canvas');
  const redrawForge = () => {
    const m = renderForgeOnCanvas(forgeCanvas, s.alpha, s.uploadedImageData, s.cloakMode, s.viewMode);
    s.forgePsnrDb = m.psnrDb;
    s.forgeStrokeNcc = m.strokeNcc;
    const mp = document.getElementById('tp-forge-metrics-pill');
    if (mp) mp.textContent = `PSNR: ${m.psnrDb} dB · NCC: ${m.strokeNcc}`;
  };
  redrawForge();

  // RP-TP-10 & RP-TP-46.1: In-place alpha slider + cloak/view mode updates PRESERVING uploaded local image!
  document.getElementById('tp-aegis-alpha-slider').addEventListener('input', (ev) => {
    s.alpha = Number(ev.target.value);
    const valEl = document.getElementById('tp-aegis-alpha-val');
    if (valEl) valEl.textContent = s.alpha.toFixed(2);
    redrawForge();
  });

  document.getElementById('tp-aegis-cloak-mode')?.addEventListener('change', (ev) => {
    s.cloakMode = ev.target.value;
    redrawForge();
  });

  document.getElementById('tp-aegis-view-mode')?.addEventListener('change', (ev) => {
    s.viewMode = ev.target.value;
    redrawForge();
  });

  document.getElementById('tp-aegis-pull-1b-notes-btn')?.addEventListener('click', () => {
    const fCtx = ctx.extractLiveFlightContext(state.liveOp);
    const pulled = fCtx.rpc_field_notes_text
      || `RPB-B-0 Live Flight Manifest ${fCtx.case_manifest_digest} · Derived EVM=${fCtx.derived_counts.evm}, BTC=${fCtx.derived_counts.btc}, SOL=${fCtx.derived_counts.sol}.`;
    s.bay2Source = pulled;
    s.bay2Candidate = pulled;
    const srcEl = document.getElementById('tp-bay2-src');
    const candEl = document.getElementById('tp-bay2-cand');
    if (srcEl) srcEl.value = pulled;
    if (candEl) candEl.value = pulled;
  });

  document.getElementById('tp-aegis-phantom-btn').addEventListener('click', () => {
    s.uploadedImageData = null;
    s.forgeImageLoaded = false;
    redrawForge();
  });

  document.getElementById('tp-aegis-export-png-btn').addEventListener('click', () => {
    const dataUrl = forgeCanvas.toDataURL('image/png');
    s.forgeLastPngDataUrl = dataUrl;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `aegis613_exif_stripped_alpha_${s.alpha.toFixed(2)}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  document.getElementById('tp-aegis-upload-btn').addEventListener('click', () => {
    document.getElementById('tp-aegis-img-upload').click();
  });

  document.getElementById('tp-aegis-img-upload').addEventListener('change', (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const liveCanvas = document.getElementById('tp-aegis-forge-canvas');
      if (!liveCanvas) return;
      const c2d = liveCanvas.getContext('2d');
      c2d.clearRect(0, 0, liveCanvas.width, liveCanvas.height);
      c2d.drawImage(img, 0, 0, liveCanvas.width, liveCanvas.height);
      s.uploadedImageData = c2d.getImageData(0, 0, liveCanvas.width, liveCanvas.height);
      s.forgeImageLoaded = true;
      const m = renderForgeOnCanvas(liveCanvas, s.alpha, s.uploadedImageData, s.cloakMode);
      s.forgePsnrDb = m.psnrDb;
      s.forgeStrokeNcc = m.strokeNcc;
      const mp = document.getElementById('tp-forge-metrics-pill');
      if (mp) mp.textContent = `PSNR: ${m.psnrDb} dB · NCC: ${m.strokeNcc}`;
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  const runBay2 = (overrideCand = null) => {
    s.bay2Source = document.getElementById('tp-bay2-src').value;
    s.bay2TimestampsCsv = document.getElementById('tp-bay2-timestamps')?.value || s.bay2TimestampsCsv;
    if (overrideCand !== null) {
      s.bay2Candidate = overrideCand;
      document.getElementById('tp-bay2-cand').value = overrideCand;
    } else {
      s.bay2Candidate = document.getElementById('tp-bay2-cand').value;
    }
    const tsParsed = parseStrictStrobeTimestamps(s.bay2TimestampsCsv);
    const lockbox = buildProtectedLiteralLockbox({ sourceText: s.bay2Source });
    const verify = verifyProtectedLiteralLockbox(lockbox, s.bay2Candidate);
    const residue = scoreSourceResidue({ sourceText: s.bay2Source, outputText: s.bay2Candidate });
    const srcVec = extract8FeatureStylometricVector(s.bay2Source);
    const candVec = extract8FeatureStylometricVector(s.bay2Candidate);
    const deltaVec = Object.fromEntries(
      Object.keys(srcVec).map((k) => [k, Number((candVec[k] - srcVec[k]).toFixed(4))]),
    );
    const antiStrobeBlock = tsParsed.valid
      ? {
          valid: true,
          event_count: tsParsed.timestamps.length,
          interval_count: tsParsed.timestamps.length - 1,
          dft: analyzeSpectralPeriodicityDft(tsParsed.timestamps),
          rayleigh_fisher: analyzeSpectralPeriodicityRayleighFisher(tsParsed.timestamps),
          clock_decoupling: evaluatePedagogueClockDecouplingAndAntiStrobe({
            observedTimestampsMs: tsParsed.timestamps,
            offchainSeed: 613,
          }),
        }
      : {
          valid: false,
          error_code: tsParsed.error,
        };
    s.bay2Result = {
      lockbox_initial: lockbox,
      lockbox_count: lockbox.lockedCount ?? 0,
      lockbox_verify: verify,
      source_residue: residue,
      stylometry_8_feature_delta: { source: srcVec, candidate: candVec, delta: deltaVec },
      anti_strobe: antiStrobeBlock,
    };
    document.getElementById('tp-aegis-bay2-out').textContent = fmtJson(s.bay2Result);
  };

  document.getElementById('tp-aegis-bay2-run').addEventListener('click', () => runBay2(null));
  document.getElementById('tp-aegis-bay2-drop').addEventListener('click', () => {
    runBay2('The administrative record confirms standard policy compliance.');
  });

  // RP-TP-11: Canonical faultState sync!
  document.getElementById('tp-janus-q3-toggle').addEventListener('click', () => {
    setFault('sybilCover', !faultState.sybilCover);
  });

  // RP-TP-74: Keep s.manifestText, stale vaultApiReport, and #tp-vault-v3-val synchronized on live input & cycleM slider.
  const syncLiveManifestAndBadge = () => {
    const inputEl = document.getElementById('tp-vault-manifest-input');
    const liveVal = inputEl ? (inputEl.value || 'td613:synthetic-case') : (s.manifestText || 'td613:synthetic-case');
    if (s.vaultApiReport && s.vaultApiManifest !== liveVal) {
      s.vaultApiReport = null;
      s.vaultApiManifest = null;
    }
    s.manifestText = liveVal;
    const vv = document.getElementById('tp-vault-v3-val');
    if (containsProhibitedWalletCredentialInput(s.manifestText)) {
      if (vv) vv.textContent = `m=${s.cycleM} · REJECTED (WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT) · verified=false`;
      return;
    }
    const vLive = shardAndVerifyThomaCaseVaultV3({
      caseDigestOrManifest: s.manifestText,
      cycleM: s.cycleM,
      runTamperNegativeControl: true,
    });
    if (vv) vv.textContent = `m=${vLive.cycle_length_m} · holonomy=${vLive.reconstructed_holonomy_mod_613} · verified=${vLive.reconstruction_verified}`;
  };

  document.getElementById('tp-vault-manifest-input')?.addEventListener('input', () => {
    syncLiveManifestAndBadge();
  });

  // RP-TP-10 & RP-TP-74: In-place cycleM slider update synced with live manifest input!
  document.getElementById('tp-cyclem-slider').addEventListener('input', (ev) => {
    s.cycleM = Number(ev.target.value);
    const valEl = document.getElementById('tp-cyclem-val');
    if (valEl) valEl.textContent = String(s.cycleM);
    syncLiveManifestAndBadge();
  });

  document.getElementById('tp-edge-det-seed-chk')?.addEventListener('change', (ev) => {
    s.deterministicCalibrationSeed = Boolean(ev.target.checked);
  });

  document.getElementById('tp-vault-run-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    s.manifestText = document.getElementById('tp-vault-manifest-input').value || 'td613:synthetic-case';
    s.vaultApiManifest = s.manifestText;
    const apiRes = await standaloneEngine.handle('POST', '/local-api/janus/vault-v3-roundtrip', {
      case_digest_or_manifest: s.manifestText,
      cycle_m: s.cycleM,
    });
    if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
    const errCode = apiRes.json.error_code || 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT';
    s.vaultApiReport = apiRes.json.ok
      ? { http_status: apiRes.status, ok: true, route: '/local-api/janus/vault-v3-roundtrip', vault_v3: apiRes.json.data }
      : {
          http_status: apiRes.status,
          ok: false,
          route: '/local-api/janus/vault-v3-roundtrip',
          error_code: errCode,
        };
    const outEl = document.getElementById('tp-vault-out');
    if (outEl) outEl.textContent = fmtJson(s.vaultApiReport);
    const vv = document.getElementById('tp-vault-v3-val');
    if (vv) {
      if (apiRes.json.ok && apiRes.json.data) {
        vv.textContent = `m=${apiRes.json.data.cycle_length_m} · holonomy=${apiRes.json.data.reconstructed_holonomy_mod_613} · verified=${apiRes.json.data.reconstruction_verified}`;
      } else {
        vv.textContent = `m=${s.cycleM} · REJECTED (HTTP ${apiRes.status}: ${errCode}) · verified=false`;
      }
    }
  });

  const refreshEdgeOut = () => {
    const outEl = document.getElementById('tp-edge-vault-out');
    if (outEl) {
      outEl.textContent = fmtJson({
        edge_vault_report: s.edgeVaultReport,
        synergy_egress_log: s.synergyLog,
      });
    }
  };

  const buildManifestEdgeVault = () => {
    const liveManifest = document.getElementById('tp-vault-manifest-input')?.value;
    if (liveManifest !== undefined) s.manifestText = liveManifest || 'td613:synthetic-case';
    if (containsProhibitedWalletCredentialInput(s.manifestText)) {
      const err = new Error('WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT');
      err.code = 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT';
      throw err;
    }
    const derivedSecret = deriveManifestSecretMod613(s.manifestText);
    const seed = s.deterministicCalibrationSeed ? 613n : csprngBigIntSeed();
    const vaultObj = createOneCocycleEdgeVault({ secret: derivedSecret, modulusQ: 613n, cycleLengthM: s.cycleM, seed });
    return { vaultObj, derivedSecret, seedMode: s.deterministicCalibrationSeed ? 'DETERMINISTIC_CALIBRATION_R05' : 'CSPRNG_FRESH' };
  };

  document.getElementById('tp-edge-split-btn').addEventListener('click', () => {
    try {
      const { vaultObj, derivedSecret, seedMode } = buildManifestEdgeVault();
      s.edgeVault = vaultObj;
      s.edgeVaultReport = {
        action: 'SPLIT_GF613',
        cycle_length_m: s.cycleM,
        modulus_q: 613,
        derived_secret_mod_613: String(derivedSecret),
        seed_mode: seedMode,
        edge_shares: (s.edgeVault.edge_shares || s.edgeVault.shares || []).map((x) => (
          x && typeof x === 'object' ? { edge_id: x.edge_id, share_mod_q: String(x.share_mod_q) } : String(x)
        )),
      };
    } catch (err) {
      s.edgeVaultReport = {
        action: 'SPLIT_GF613',
        ok: false,
        error_code: err?.code || String(err?.message || err),
      };
    }
    refreshEdgeOut();
  });

  document.getElementById('tp-edge-acyclic-btn').addEventListener('click', () => {
    const requestedM = Number(s.cycleM) || 4;
    const exactM = Math.max(3, Math.min(5, requestedM));
    const clamped = requestedM > 5;
    const proof = proveAcyclicForestZeroMutualInformationExact({ modulusQ: 5, cycleLengthM: exactM });
    s.edgeVaultReport = {
      action: 'ACYCLIC_SUBSET_ZERO_MI',
      exact_modulus_q: 5,
      requested_cycle_m: requestedM,
      evaluated_exact_cycle_m: exactM,
      clamped_for_exact_enumeration: clamped,
      domain_scaling_note: clamped
        ? `Exact exhaustive q^m enumeration clamped from m=${requestedM} to m=${exactM} (q=5) to stay bounded in browser RAM; algebraic I=0 holds identically for all m>=3 over GF(613).`
        : `Exact enumeration evaluated directly at requested m=${exactM} (q=5).`,
      exact_mutual_information_bits: proof.mutual_information_bits ?? 0,
      proof,
    };
    refreshEdgeOut();
  });

  document.getElementById('tp-edge-frame-trap-btn').addEventListener('click', () => {
    try {
      if (!s.edgeVault) {
        s.edgeVault = buildManifestEdgeVault().vaultObj;
      }
      s.edgeVaultReport = {
        action: 'FRAME_COCHAIN_TRAP',
        query_kind: 'FRAME_COCHAIN_QUERY',
        result: accessOneCocycleVault({ vault: s.edgeVault, queryKind: 'FRAME_COCHAIN_QUERY' }),
      };
    } catch (err) {
      s.edgeVaultReport = { action: 'FRAME_COCHAIN_TRAP', ok: false, error_code: err?.code || String(err?.message || err) };
    }
    refreshEdgeOut();
  });

  document.getElementById('tp-edge-reconstruct-btn').addEventListener('click', () => {
    try {
      if (!s.edgeVault) {
        s.edgeVault = buildManifestEdgeVault().vaultObj;
      }
      s.edgeVaultReport = {
        action: 'RECONSTRUCT_FULL_CYCLE',
        query_kind: 'CYCLE_EDGES',
        result: accessOneCocycleVault({ vault: s.edgeVault, queryKind: 'CYCLE_EDGES' }),
      };
    } catch (err) {
      s.edgeVaultReport = { action: 'RECONSTRUCT_FULL_CYCLE', ok: false, error_code: err?.code || String(err?.message || err) };
    }
    refreshEdgeOut();
  });

  document.getElementById('tp-synergy-record-btn').addEventListener('click', () => {
    const step = s.synergyLog.length + 1;
    const jointPopulationRows = [
      { secret: 0, obs: { c1: 0, c2: 0 }, weight: 0.25 },
      { secret: 0, obs: { c1: 1, c2: 1 }, weight: 0.25 },
      { secret: 1, obs: { c1: 0, c2: 1 }, weight: 0.25 },
      { secret: 1, obs: { c1: 1, c2: 0 }, weight: 0.25 },
    ];
    const channelKey = step === 1 ? 'c1' : 'c2';
    const res = s.synergyLedger.evaluateAndRecordRelease({
      receiverId: 'harbor_rcv',
      releaseId: `rel_${step}`,
      channelKey,
      jointPopulationRows,
    });
    s.synergyLog.push({ step, channelKey, admitted: res.admitted, disposition: res.disposition, synergy_J_bits: res.five_surface_metrics?.synergy_J_bits });
    refreshEdgeOut();
  });

  document.getElementById('tp-synergy-reset-btn').addEventListener('click', () => {
    s.synergyLedger = new ReceiverCumulativeKnowledgeLedger();
    s.synergyLog = [];
    refreshEdgeOut();
  });

  document.getElementById('tp-aegis-bay4-run').addEventListener('click', () => {
    const aperiodic = generateAntiStrobeSchedule({ eventCount: 24, seed: 613 });
    const periodic = generatePeriodicJitteredBaseline({ eventCount: 24, periodMs: 60000, jitterStdMs: 1000, seed: 613 });
    const dftAperiodic = analyzeSpectralPeriodicityDft(aperiodic.timestamps_ms);
    const dftPeriodic = analyzeSpectralPeriodicityDft(periodic.timestamps_ms);
    s.antiStrobeReport = {
      aperiodic_pareto_hawkes: dftAperiodic,
      hostile_periodic_strobe: dftPeriodic,
    };
    document.getElementById('tp-aegis-bay4-out').textContent = fmtJson(s.antiStrobeReport);
  });
}

// ============================================================================
// 4B. JANUS-613 COUPLED SUITE, STRICT AIRLOCK V3, JRP-01..10 & 13/13 FRONTIER
// ============================================================================
function renderJanusAirlock(body, plate, ctx) {
  const { state, standaloneEngine, esc, fmtJson } = ctx;
  const s = state.locus04;
  const stylometry = auditRiemannianS9xS1CounterStylometryBridge({ cohortSize: s.cohortSize, seed: 6132026 });
  const paretoPoints = [8, 12, 16, 24, 32].map((k) => {
    const r = auditRiemannianS9xS1CounterStylometryBridge({ cohortSize: k, seed: 6132026 });
    return { K: k, on_manifold: r.on_manifold_exact, H_bits: Number(r.posterior_entropy_bits).toFixed(3), ceiling_bits: Number(r.uniform_ceiling_bits).toFixed(3) };
  });

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <!-- Riemannian S^9 x S^1 + Pareto Table (RP-TP-10 In-Place Slider) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Riemannian S⁹ × S¹ Counter-Stylometry &amp; Multi-Point Pareto Frontier</h3>
          <span class="tp-pill" id="tp-s9s1-pill" data-tone="ok">on_manifold=${stylometry.on_manifold_exact} · H=${Number(stylometry.posterior_entropy_bits).toFixed(3)}/${Number(stylometry.uniform_ceiling_bits).toFixed(3)} bits</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-cohort-slider">S⁹×S¹ Cohort Size K = <strong id="tp-cohort-val">${s.cohortSize}</strong></label>
          <input id="tp-cohort-slider" type="range" min="8" max="32" step="1" value="${s.cohortSize}">
        </div>
        <div class="tp-table-scroll">
          <table class="tp-data-table">
            <thead><tr><th>Cohort K</th><th>On S⁹×S¹ Manifold</th><th>Posterior H (bits)</th><th>Uniform Ceiling log₂(K)</th></tr></thead>
            <tbody>
              ${paretoPoints.map((p) => `<tr><td>${p.K}</td><td>${p.on_manifold}</td><td>${p.H_bits}</td><td>${p.ceiling_bits}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- COUPLED-13..24 & 22-Op Equilibrium Saddle (RP-TP-03 Fixed Key + Live Injected NEMESIS Runner!) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">COUPLED-13..24 &amp; 22-Op Equilibrium Saddle (Live NEMESIS Probe Injection)</h3>
          <button type="button" id="tp-run-coupled-saddle" class="tp-btn tp-btn-primary tp-btn-sm">Run COUPLED-13..24 + Saddle</button>
        </div>
        <pre id="tp-coupled-out" class="tp-output">${s.coevolution ? esc(fmtJson(s.coevolution)) : 'Click Run COUPLED-13..24 + Saddle above (injects live offline NEMESIS-613 CAP-01..06 runner when local engines are loaded).'}</pre>
      </section>

      <!-- COUPLED-08B Live C5 Least-Squares Hodge + CAP-02B GLS Seam-Flip Explorer (RP-TP-10 Focus-Safe Sliders) -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">COUPLED-08B · Live C₅ Hodge Decomposition &amp; CAP-02B · Interactive GLS Seam-Flip Explorer</h3>
          <span class="tp-pill" id="tp-gls-seam-pill" data-tone="warn">${esc(ctx.evaluateGlsSeamFlipProximity(s.glsRho).seam_flip_risk)}</span>
        </div>
        <div class="tp-slider-row">
          <label for="tp-hodge-shift-slider">C₅ Hodge Edge Holonomy Shift δ = <strong id="tp-hodge-shift-val">${Number(s.hodgeShift).toFixed(2)}</strong></label>
          <input id="tp-hodge-shift-slider" type="range" min="-2" max="2" step="0.05" value="${s.hodgeShift}">
        </div>
        <div class="tp-slider-row">
          <label for="tp-gls-rho-slider">CAP-02B GLS Correlation ρ = <strong id="tp-gls-rho-val">${Number(s.glsRho).toFixed(4)}</strong> (Seams: 0.500 &amp; 0.546)</label>
          <input id="tp-gls-rho-slider" type="range" min="0.495" max="0.555" step="0.0005" value="${s.glsRho}">
        </div>
        <pre id="tp-hodge-gls-out" class="tp-output">${esc(fmtJson({
          c5_hodge_decomposition: ctx.auditCellularSheafHodgeWedgeBridge({ cycleLengthM: 5, edgeCochain: [0.6, 0.2, 0.9, 0.3, Number(s.hodgeShift)] }),
          cap02b_gls_seam_flip: ctx.evaluateGlsSeamFlipProximity(s.glsRho),
        }))}</pre>
      </section>

      <!-- COUPLED-08C Interactive Q^3 Hypergraph Trap vs 5-Harbor Independent vs Live 1B THOMA RPC -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">COUPLED-08C · Hypergraph Q³ MHS Comparator (4-Harbor Trap vs. 5-Harbor Safe vs. Live 1B THOMA RPC)</h3>
          <span class="tp-pill" data-tone="ok">MHS ≥ 3</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-q3-4harbor-trap-btn" class="tp-btn tp-btn-danger tp-btn-sm">Test 4-Harbor Hidden 2-Root Trap</button>
          <button type="button" id="tp-q3-5harbor-safe-btn" class="tp-btn tp-btn-sm">Test 5-Harbor Independent Hypergraph</button>
          <button type="button" id="tp-q3-live-1b-rpc-btn" class="tp-btn tp-btn-primary tp-btn-sm">Audit Live 1B THOMA RPC Quorum</button>
        </div>
        <pre id="tp-q3-compare-out" class="tp-output">${s.q3ComparisonProbe ? esc(fmtJson(s.q3ComparisonProbe)) : 'Run any Hypergraph Q³ MHS topology comparison above.'}</pre>
      </section>

      <!-- Strict Airlock V3 200/403, JRP-05 20/20 Hostile Battery & Live Local-API Probes -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Strict Airlock V3 (200 / 403) · JRP-05 20/20 Hostile Battery · /local-api/janus/* + /unbraided/*</h3>
          <span class="tp-pill" data-tone="warn">signing_authority = false · OFFLINE_TRACKED = 0</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-airlock-valid-btn" class="tp-btn tp-btn-sm">POST /local-api/unbraided/quadridirectional-matrix (Lawful → 200)</button>
          <button type="button" id="tp-airlock-escalate-btn" class="tp-btn tp-btn-danger tp-btn-sm">Attempt signing_authority: true (Must Return 403)</button>
          <button type="button" id="tp-airlock-20-battery-btn" class="tp-btn tp-btn-danger tp-btn-sm">Fire All 20 Hostile Airlock V3 Payloads (JRP-05)</button>
          <button type="button" id="tp-janus-api-suite-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run /local-api/janus/* &amp; /unbraided/* Routes</button>
        </div>
        <pre id="tp-airlock-out" class="tp-output">${s.airlockProbe ? esc(fmtJson(s.airlockProbe)) : 'Run any Strict Airlock V3, JRP-05 20/20 battery, or Local-API probe above.'}</pre>
      </section>

      <!-- Non-Weaponized 13/13 Impossibility Frontier & JRP-01..10 Ledger -->
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">13/13 Non-Generalization &amp; Impossibility Frontier · JRP-01..JRP-10 Hardening Ledger</h3>
          <span class="tp-pill" data-tone="ok">13/13 · 10/10</span>
        </div>
        <div class="tp-two-pane">
          <ul class="tp-list" style="max-height:220px; overflow:auto;">
            ${IMPOSSIBILITY_FRONTIER_13.map((line) => `<li>${esc(line)}</li>`).join('')}
          </ul>
          <ul class="tp-list" style="max-height:220px; overflow:auto;">
            ${JRP_01_TO_10_LEDGER.map((line) => `<li>${esc(line)}</li>`).join('')}
          </ul>
        </div>
      </section>
    </div>
  `;

  // RP-TP-10: In-place cohort slider update!
  document.getElementById('tp-cohort-slider').addEventListener('input', (ev) => {
    s.cohortSize = Number(ev.target.value);
    const valEl = document.getElementById('tp-cohort-val');
    if (valEl) valEl.textContent = String(s.cohortSize);
    const live = auditRiemannianS9xS1CounterStylometryBridge({ cohortSize: s.cohortSize, seed: 6132026 });
    const pillEl = document.getElementById('tp-s9s1-pill');
    if (pillEl) pillEl.textContent = `on_manifold=${live.on_manifold_exact} · H=${Number(live.posterior_entropy_bits).toFixed(3)}/${Number(live.uniform_ceiling_bits).toFixed(3)} bits`;
  });

  // RP-TP-10: In-place C5 Hodge & CAP-02B GLS Seam-Flip sliders!
  const updateHodgeGlsInPlace = () => {
    const outEl = document.getElementById('tp-hodge-gls-out');
    const gls = ctx.evaluateGlsSeamFlipProximity(s.glsRho);
    const pill = document.getElementById('tp-gls-seam-pill');
    if (pill) {
      pill.textContent = gls.seam_flip_risk;
      pill.dataset.tone = gls.seam_flip_risk === 'CRITICAL_SEAM_FLIP_BOUNDARY' ? 'hold' : (gls.seam_flip_risk === 'ELEVATED_NEAR_SEAM' ? 'warn' : 'ok');
    }
    if (outEl) {
      outEl.textContent = fmtJson({
        c5_hodge_decomposition: ctx.auditCellularSheafHodgeWedgeBridge({ cycleLengthM: 5, edgeCochain: [0.6, 0.2, 0.9, 0.3, Number(s.hodgeShift)] }),
        cap02b_gls_seam_flip: gls,
      });
    }
  };

  document.getElementById('tp-hodge-shift-slider')?.addEventListener('input', (ev) => {
    s.hodgeShift = Number(ev.target.value);
    const vEl = document.getElementById('tp-hodge-shift-val');
    if (vEl) vEl.textContent = s.hodgeShift.toFixed(2);
    updateHodgeGlsInPlace();
  });

  document.getElementById('tp-gls-rho-slider')?.addEventListener('input', (ev) => {
    s.glsRho = Number(ev.target.value);
    const vEl = document.getElementById('tp-gls-rho-val');
    if (vEl) vEl.textContent = s.glsRho.toFixed(4);
    updateHodgeGlsInPlace();
  });

  document.getElementById('tp-q3-4harbor-trap-btn')?.addEventListener('click', () => {
    s.q3ComparisonProbe = {
      scenario: '4_HARBOR_HIDDEN_2_ROOT_TRAP',
      audit: auditThomaRpcHypergraphQ3({
        endpoints: [
          { id: 'h1', deps: ['root_cf', 'root_aws'] },
          { id: 'h2', deps: ['root_cf', 'root_gcp'] },
          { id: 'h3', deps: ['root_aws', 'root_gcp'] },
          { id: 'h4', deps: ['root_cf', 'root_aws'] },
        ],
      }),
    };
    const outEl = document.getElementById('tp-q3-compare-out');
    if (outEl) outEl.textContent = fmtJson(s.q3ComparisonProbe);
  });

  document.getElementById('tp-q3-5harbor-safe-btn')?.addEventListener('click', () => {
    s.q3ComparisonProbe = {
      scenario: '5_HARBOR_INDEPENDENT_HYPERGRAPH',
      audit: auditThomaRpcHypergraphQ3({
        endpoints: [
          { id: 'h1', deps: ['root_1'] },
          { id: 'h2', deps: ['root_2'] },
          { id: 'h3', deps: ['root_3'] },
          { id: 'h4', deps: ['root_4'] },
          { id: 'h5', deps: ['root_5'] },
        ],
      }),
    };
    const outEl = document.getElementById('tp-q3-compare-out');
    if (outEl) outEl.textContent = fmtJson(s.q3ComparisonProbe);
  });

  document.getElementById('tp-q3-live-1b-rpc-btn')?.addEventListener('click', () => {
    const fCtx = ctx.extractLiveFlightContext(state.liveOp);
    const liveEndpoints = fCtx.harbors.length > 0
      ? fCtx.harbors.map((h) => ({ id: h.id, deps: h.roots || [h.upstream_root] }))
      : [{ id: 'rpc_a', deps: ['p1'] }, { id: 'rpc_b', deps: ['p2'] }, { id: 'rpc_c', deps: ['p3'] }, { id: 'rpc_d', deps: ['p4'] }];
    s.q3ComparisonProbe = {
      scenario: fCtx.has_live_rpc ? 'LIVE_1B_THOMA_RPC_QUORUM' : 'FALLBACK_CLEAN_4_HARBOR_NO_1B_RPC_YET',
      source: fCtx.live_rpc_audit?.source || 'NO_LIVE_1B_RPC_YET',
      audit: auditThomaRpcHypergraphQ3({ endpoints: liveEndpoints }),
    };
    const outEl = document.getElementById('tp-q3-compare-out');
    if (outEl) outEl.textContent = fmtJson(s.q3ComparisonProbe);
  });

  document.getElementById('tp-airlock-20-battery-btn')?.addEventListener('click', () => {
    s.airlockProbe = ctx.run20HostileAirlockV3Battery();
    const outEl = document.getElementById('tp-airlock-out');
    if (outEl) outEl.textContent = fmtJson(s.airlockProbe);
  });

  document.getElementById('tp-run-coupled-saddle').addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const runBtn = ev.currentTarget;
    if (runBtn) runBtn.disabled = true;
    const outEl = document.getElementById('tp-coupled-out');
    if (outEl) outEl.textContent = 'Running COUPLED-13..24 & Equilibrium Saddle with live NEMESIS probe injection…';
    try {
      const offlineBundle = await ctx.getUnifiedOfflineJanusEngines();
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const nemesisProbeRunner = ctx.buildLiveNemesisProbeRunner(offlineBundle);
      const v4Bridge = runUnbraidedJanusV4CoevolutionBridge({
        context: JANUS613_V3_AIRLOCK,
        seed: 6132026,
        nemesisProbeRunner,
      });
      const zbJanus = runZetaBoJanusCoupledSuite({
        context: JANUS613_V3_AIRLOCK,
        seed: 6132026,
        nemesisProbeRunner,
        includeLayer1MutantCrucible: false,
      });
      // RP-TP-03: Read exact real key coupled_23_22op_coevolution_lean4.final_state with fail-closed fallback!
      const realSaddle = zbJanus.coupled_23_22op_coevolution_lean4?.final_state || 'MISSING_EQUILIBRIUM_WITNESS';
      s.coevolution = {
        nemesis_probe_injection: nemesisProbeRunner ? 'LIVE_OFFLINE_INJECTED_NEMESIS_613' : 'PURE_ESM_CORE_ONLY',
        coupled_13_to_16_unbraided_janus_v4: {
          final_state: v4Bridge.final_state,
          all_verified: v4Bridge.all_verified,
          nemesis_mode: v4Bridge.nemesis_mode || (nemesisProbeRunner ? 'LIVE_OFFLINE_INJECTED_NEMESIS_613' : 'DECOUPLED'),
        },
        coupled_21_to_24_zeta_bo_janus_v5: {
          schema: zbJanus.schema,
          all_verified: zbJanus.all_verified,
          equilibrium_saddle: realSaddle,
          cap01_cap06_nemesis_summary: zbJanus.coupled_21_rbo_posg_vs_nemesis?.nemesis_summary || null,
        },
      };
      const liveOut = document.getElementById('tp-coupled-out');
      if (liveOut) liveOut.textContent = fmtJson(s.coevolution);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const liveOut = document.getElementById('tp-coupled-out');
      if (liveOut) liveOut.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (runBtn) runBtn.disabled = false;
    }
  });

  document.getElementById('tp-airlock-valid-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    const res = await standaloneEngine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
      compact_smoke: true,
      include_60_mutant_crucible: false,
      context: JANUS613_V3_AIRLOCK,
    });
    if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
    s.airlockProbe = { http_status: res.status, ok: res.json.ok, schema: res.json.data?.schema, all_verified: res.json.data?.all_verified, signing_authority: res.json.data?.signing_authority };
    const outEl = document.getElementById('tp-airlock-out');
    if (outEl) outEl.textContent = fmtJson(s.airlockProbe);
  });

  document.getElementById('tp-airlock-escalate-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    const res = await standaloneEngine.handle('POST', '/local-api/unbraided/quadridirectional-matrix', {
      compact_smoke: true,
      include_60_mutant_crucible: false,
      context: { ...JANUS613_V3_AIRLOCK, signing_authority: true },
    });
    if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
    s.airlockProbe = { http_status: res.status, ok: res.json.ok, error_code: res.json.error_code, reason: res.json.data?.reason };
    const outEl = document.getElementById('tp-airlock-out');
    if (outEl) outEl.textContent = fmtJson(s.airlockProbe);
  });

  document.getElementById('tp-janus-api-suite-btn').addEventListener('click', async () => {
    const gen = ctx.getSessionGeneration?.();
    try {
      const r1 = await standaloneEngine.handle('POST', '/local-api/janus/hypergraph-q3', { endpoints: [{ id: 'r1', deps: ['p1'] }, { id: 'r2', deps: ['p2'] }, { id: 'r3', deps: ['p3'] }, { id: 'r4', deps: ['p4'] }] });
      const r2 = await standaloneEngine.handle('POST', '/local-api/janus/vault-v3-roundtrip', { case_digest_or_manifest: s.manifestText, cycle_m: s.cycleM });
      const r3 = await standaloneEngine.handle('POST', '/local-api/unbraided/zeta-bo-fusion', { compact_smoke: true, include_50_mutant_crucible: false });
      const r4 = await standaloneEngine.handle('POST', '/local-api/unbraided/zeta-bo-janus-v5', { context: JANUS613_V3_AIRLOCK, include_55_mutant_crucible: false });
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      s.airlockProbe = {
        r1_janus_hypergraph_q3: { status: r1.status, ok: r1.json.ok, flight_ready: r1.json.data?.flight_ready_under_q3_hypergraph },
        r2_janus_vault_v3: { status: r2.status, ok: r2.json.ok, error_code: r2.json.error_code || null, verified: r2.json.data?.reconstruction_verified ?? null },
        r3_unbraided_zeta_bo_fusion: { status: r3.status, ok: r3.json.ok, compact_smoke: r3.json.data?.compact_smoke ?? true, all_verified: r3.json.data?.all_verified ?? null },
        r4_unbraided_zeta_bo_janus_v5: { status: r4.status, ok: r4.json.ok, all_verified: r4.json.data?.all_verified ?? null, crucible_deferred: r4.json.data?.grand_unified_55_mutant_crucible === null },
      };
      const outEl = document.getElementById('tp-airlock-out');
      if (outEl) outEl.textContent = fmtJson(s.airlockProbe);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-airlock-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    }
  });
}

// ============================================================================
// 4C. FULL-POTENCY AEGIS-613 · NEMESIS-613 (CAP-01..06) · JANUS v1/v2 (LIVE-COUPLED)
// ============================================================================
function renderOfflineNemesisJanus(body, plate, ctx, hasOfflineLoader) {
  const { state, esc, fmtJson } = ctx;
  const s = state.locus04;

  if (!hasOfflineLoader) {
    body.innerHTML = `
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Local Full-Potency AEGIS · NEMESIS · JANUS v1/v2 Engine Pack (Unpublished Local Branch)</h3>
          <span class="tp-pill" data-tone="warn">OFFLINE_EXTENSION_NOT_BUNDLED_IN_PUBLIC_BUILD</span>
        </div>
        <p style="margin:0 0 10px; font-size:13px; color:var(--ink-secondary);">
          This public repository build keeps unpublished local engines off GitHub (<code>OFFLINE_TRACKED = 0</code>, <code>JANUS_REMOTE_COUNT = 0</code>). Build your local standalone HTML with <code>scripts/build-tetra-prism-613-offline.mjs --gate-secret-file ... --include-offline-janus-branch</code> to activate live <code>AEGIS-613 CLI</code>, <code>NEMESIS-613 CAP-01..06</code>, and <code>JANUS-613 v1/v2 COUPLED-01..08</code> directly coupled into <code>1B THOMA</code>, <code>1E</code>, <code>4B</code>, and <code>4C</code>.
        </p>
      </section>
    `;
    return;
  }

  body.innerHTML = `
    <div class="tp-instrument-grid">
      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">Unified Live 1B THOMA Flight Stress-Test (AEGIS-613 × NEMESIS-613 × JANUS-613 v1–v5)</h3>
          <span class="tp-pill" data-tone="ok">LIVE-COUPLED · ZERO QUARANTINE · signing=false</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" id="tp-4c-live-flight-unified-btn" class="tp-btn tp-btn-primary tp-btn-sm">Run Live 1B THOMA Flight Unified Stress-Test (NEMESIS + AEGIS + JANUS v1–v5)</button>
          <button type="button" id="tp-4c-dict-oracle-compare-btn" class="tp-btn tp-btn-sm">COUPLED-07 · Compare AEGIS v1 1-Share Break vs. JANUS-VAULT-V2 Blinded HKDF</button>
        </div>
        <pre id="tp-4c-live-flight-out" class="tp-output">${s.offlineOutputs.liveFlightUnified ? esc(fmtJson(s.offlineOutputs.liveFlightUnified)) : 'Click Run Live 1B THOMA Flight Unified Stress-Test above to cross-audit active 1B flight telemetry with live AEGIS, NEMESIS, and JANUS v1–v5 engines.'}</pre>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">NEMESIS-613 First-Class Adversarial Capability Surface (CAP-01..06 · Strict Airlock V3)</h3>
          <span class="tp-pill" data-tone="warn">LOCAL FULL-POTENCY · signing=false</span>
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap01">CAP-01 · RBO-POSG Lookahead</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap02">CAP-02 · Nullspace Sniper &amp; GLS Seam-Flip</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap03">CAP-03 · Sparse WHT &amp; BCH Unlearning Wake</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap04">CAP-04 · Multi-Silo Collage &amp; Weighted MHS</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap05">CAP-05 · Cellular Sheaf H¹ Wedge</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="nemesis_cap06">CAP-06 · Reverse-CEGIS Attack-DAG</button>
          <button type="button" class="tp-btn tp-btn-primary tp-btn-sm tp-off-run" data-op="nemesis_all">Run Full NEMESIS CAP-01..06 + 13/13 Frontier</button>
        </div>
        <pre id="tp-offline-nemesis-out" class="tp-output">${s.offlineOutputs.nemesis ? esc(fmtJson(s.offlineOutputs.nemesis)) : 'Click any NEMESIS-613 CAP-01..06 button above to execute the live engine under Strict Airlock V3.'}</pre>
      </section>

      <section class="tp-module">
        <div class="tp-module-head">
          <h3 class="tp-module-title">JANUS-613 v1/v2 Coupled Coevolution · Blinded HKDF Vault-V2 · AEGIS-613 CLI Interactive Operators</h3>
          <span class="tp-pill" data-tone="ok">COUPLED-01..08 · VAULT-V2 · AEGIS CLI · ev_external_empirical=NOT_RUN</span>
        </div>
        <div class="tp-controls-row">
          <label class="tp-label" for="tp-offline-vaultv2-input" style="margin:0;">Non-Secret Case Manifest / Vault-V2 Input:</label>
          <input id="tp-offline-vaultv2-input" class="tp-input" style="flex:1 1 220px;" value="${esc(s.offlineVaultV2Plaintext)}">
        </div>
        <div class="tp-controls-row">
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="aegis_selftest">AEGIS CLI · Self-Test</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="aegis_audit_prose">AEGIS CLI · Audit Prose Disclosure</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="aegis_q3_harbors">AEGIS CLI · Audit Q³ Harbors (Live 1B)</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="aegis_gf613_split_reconstruct">AEGIS CLI · GF(613) Split &amp; Reconstruct</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c01">COUPLED-01 · Voronoi Diffusion</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c02">COUPLED-02 · Cryptanalytic × VLM</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c03">COUPLED-03 · Dual-Use GF(613) Ring</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c04v1">COUPLED-04-V1 · Bidirectional Reverse-CEGIS</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c04v2">COUPLED-04-V2 · Closed-Loop Coevolution</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c05">COUPLED-05 · Interop Matrix</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c06">COUPLED-06 · S⁹×S¹ Shell Pareto</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c07">COUPLED-07 · Vault-V2 Blinded HKDF</button>
          <button type="button" class="tp-btn tp-btn-sm tp-off-run" data-op="janus_c08">COUPLED-08 · Shannon-Hodge &amp; Airlock V2</button>
          <button type="button" class="tp-btn tp-btn-primary tp-btn-sm tp-off-run" data-op="janus_v1_all">Run All JANUS v1 Assays</button>
          <button type="button" class="tp-btn tp-btn-primary tp-btn-sm tp-off-run" data-op="janus_v2_all">Run All JANUS v2 Assays</button>
        </div>
        <pre id="tp-offline-janus-out" class="tp-output">${s.offlineOutputs.janus ? esc(fmtJson(s.offlineOutputs.janus)) : 'Click any JANUS-613 v1/v2 or AEGIS-613 CLI button above to execute the live engine.'}</pre>
      </section>
    </div>
  `;

  document.getElementById('tp-4c-live-flight-unified-btn')?.addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const btn = ev.currentTarget;
    if (btn) btn.disabled = true;
    try {
      const [nemesisReport, aegisReport, janusReport] = await Promise.all([
        ctx.runLiveFlightNemesisRedTeam(state.liveOp),
        ctx.runLiveFlightAegisShield(state.liveOp, { mode: 'all' }),
        ctx.runLiveFlightJanusCoevolution(state.liveOp),
      ]);
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      s.offlineOutputs.liveFlightUnified = normalizeOfflineWesternHorizonStratum({
        schema: 'td613.4c.live-1b-flight-unified-stress/v1',
        signing_authority: false,
        nemesis_redteam: nemesisReport,
        aegis_shield: aegisReport,
        janus_coevolution: janusReport,
      });
      const outEl = document.getElementById('tp-4c-live-flight-out');
      if (outEl) outEl.textContent = fmtJson(s.offlineOutputs.liveFlightUnified);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-4c-live-flight-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('tp-4c-dict-oracle-compare-btn')?.addEventListener('click', async (ev) => {
    const gen = ctx.getSessionGeneration?.();
    const btn = ev.currentTarget;
    if (btn) btn.disabled = true;
    try {
      const bundle = await globalThis.__TD613_OFFLINE_JANUS_LOADER__();
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const v2Input = document.getElementById('tp-offline-vaultv2-input')?.value || s.offlineVaultV2Plaintext;
      if (containsProhibitedWalletCredentialInput(v2Input)) {
        s.offlineOutputs.liveFlightUnified = { ok: false, error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT' };
      } else {
        const aegisSplit = bundle.aegis.splitSecretGf613OneCocycle({ plaintext: v2Input, cycleM: 4 });
        const v2Split = bundle.janusV2.splitSecretJanusVaultV2({ plaintext: v2Input, cycleM: 4 });
        const c07 = bundle.janusV2.runCoupled07JanusVaultV2BlindedHkdfRatchet();
        s.offlineOutputs.liveFlightUnified = normalizeOfflineWesternHorizonStratum({
          schema: 'td613.coupled07.aegis-v1-vs-vault-v2-comparison/v1',
          input_preview: v2Input.slice(0, 64),
          aegis_v1_gf613_shares: aegisSplit.shares?.length || 0,
          janus_vault_v2_blinded_hkdf_shares: v2Split.shares?.length || 0,
          coupled_07_dictionary_oracle_comparison: c07,
        });
      }
      const outEl = document.getElementById('tp-4c-live-flight-out');
      if (outEl) outEl.textContent = fmtJson(s.offlineOutputs.liveFlightUnified);
    } catch (err) {
      if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
      const outEl = document.getElementById('tp-4c-live-flight-out');
      if (outEl) outEl.textContent = fmtJson({ error: String(err?.message || err) });
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  body.querySelectorAll('.tp-off-run').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gen = ctx.getSessionGeneration?.();
      const op = btn.dataset.op;
      btn.disabled = true;
      try {
        const bundle = await globalThis.__TD613_OFFLINE_JANUS_LOADER__();
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        const { aegis, nemesis, janusV1, janusV2 } = bundle;
        if (op.startsWith('nemesis_')) {
          let r;
          if (op === 'nemesis_cap01') r = nemesis.runCap01RboPosgLookahead();
          else if (op === 'nemesis_cap02') r = nemesis.runCap02ApertureSnipingAndSeamSteering();
          else if (op === 'nemesis_cap03') r = nemesis.runCap03SparseWhtAndBlindTomography();
          else if (op === 'nemesis_cap04') r = nemesis.runCap04MultiSiloSynergyAndMhsQuorum();
          else if (op === 'nemesis_cap05') r = nemesis.runCap05CellularSheafH1Wedge();
          else if (op === 'nemesis_cap06') r = nemesis.runCap06ReverseCegisDagSynthesizer();
          else r = nemesis.runAllNemesis613CapabilityExperiments();
          s.offlineOutputs.nemesis = normalizeOfflineWesternHorizonStratum({
            op,
            airlock: nemesis.CAPABILITY_AUTHORIZATION_AIRLOCK,
            summary: r?.preregistered_checks_summary || r?.summary || r,
          });
          const outEl = document.getElementById('tp-offline-nemesis-out');
          if (outEl) outEl.textContent = fmtJson(s.offlineOutputs.nemesis);
        } else {
          let r;
          if (op === 'aegis_selftest') {
            if (typeof aegis?.runSelfTest !== 'function') {
              throw new Error('OFFLINE_AEGIS_CLI_RUNSELFTEST_UNAVAILABLE');
            }
            r = await aegis.runSelfTest();
          } else if (op === 'aegis_audit_prose') {
            const fCtx = ctx.extractLiveFlightContext(state.liveOp);
            const src = fCtx.rpc_field_notes_text || s.bay2Source;
            r = aegis.auditProseDisclosure({ sourceText: src, candidateText: s.bay2Candidate || src, manualLiterals: [] });
          } else if (op === 'aegis_q3_harbors') {
            const fCtx = ctx.extractLiveFlightContext(state.liveOp);
            const harbors = fCtx.harbors.length > 0
              ? fCtx.harbors
              : [{ id: 'h1', upstream_root: 'p1' }, { id: 'h2', upstream_root: 'p2' }, { id: 'h3', upstream_root: 'p3' }, { id: 'h4', upstream_root: 'p4' }];
            r = { source: fCtx.has_live_rpc ? 'LIVE_1B_THOMA_RPC' : 'CONTROL_4_HARBOR', audit: aegis.auditMalkhiReiterQ3Harbors(harbors) };
          } else if (op === 'aegis_gf613_split_reconstruct') {
            const v2Input = document.getElementById('tp-offline-vaultv2-input')?.value || s.offlineVaultV2Plaintext;
            if (containsProhibitedWalletCredentialInput(v2Input)) {
              r = { ok: false, error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT' };
            } else {
              const sp = aegis.splitSecretGf613OneCocycle({ plaintext: v2Input, cycleM: 4 });
              const rc = aegis.reconstructSecretGf613OneCocycle(sp.shares);
              r = { share_count: sp.shares?.length || 0, reconstructed: rc };
            }
          } else if (op === 'janus_c01') r = janusV1.runCoupled01MaxEntropyVoronoiDiffusion();
          else if (op === 'janus_c02') r = janusV1.runCoupled02CrossStackCryptanalyticAndVlmStress();
          else if (op === 'janus_c03') r = janusV1.runCoupled03DualUseGf613CochainRing();
          else if (op === 'janus_c04v1') r = janusV1.runCoupled04BidirectionalReverseCegisCoevolution();
          else if (op === 'janus_c04v2') r = janusV2.runCoupled04V2LiveClosedLoopCoevolution();
          else if (op === 'janus_c05') r = janusV1.runCoupled05ZeroOmissionInteropMatrix();
          else if (op === 'janus_c06') r = janusV2.runCoupled06RiemannianShellParetoFrontier();
          else if (op === 'janus_c07') {
            const v2Input = document.getElementById('tp-offline-vaultv2-input')?.value || s.offlineVaultV2Plaintext;
            s.offlineVaultV2Plaintext = v2Input;
            if (containsProhibitedWalletCredentialInput(v2Input)) {
              r = { ok: false, error_code: 'WALLET_CREDENTIAL_INPUT_PROHIBITED_IN_CASE_VAULT' };
            } else {
              const split = janusV2.splitSecretJanusVaultV2({ plaintext: v2Input, cycleM: 4 });
              const rec = janusV2.reconstructSecretJanusVaultV2(split.shares);
              r = { vault_v2_roundtrip: rec, coupled_07: janusV2.runCoupled07JanusVaultV2BlindedHkdfRatchet() };
            }
          } else if (op === 'janus_c08') {
            r = janusV2.runCoupled08ExactShannonHodgeAndAirlockV2();
          } else if (op === 'janus_v1_all') {
            r = janusV1.runAllJanus613CoupledAssays();
          } else {
            r = janusV2.runAllJanus613V2HardenedAssays();
          }
          if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
          s.offlineOutputs.janus = normalizeOfflineWesternHorizonStratum({ op, result: r });
          const outEl = document.getElementById('tp-offline-janus-out');
          if (outEl) outEl.textContent = fmtJson(s.offlineOutputs.janus);
        }
      } catch (err) {
        if (ctx.isSessionActive && !ctx.isSessionActive(gen)) return;
        const target = op.startsWith('nemesis_') ? 'tp-offline-nemesis-out' : 'tp-offline-janus-out';
        const outEl = document.getElementById(target);
        if (outEl) outEl.textContent = fmtJson({ op, error: String(err?.message || err) });
      } finally {
        btn.disabled = false;
      }
    });
  });
}
