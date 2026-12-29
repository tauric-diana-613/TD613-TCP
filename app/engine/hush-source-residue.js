export const HUSH_SOURCE_RESIDUE_VERSION = 'phase-18.1-calibrated-body-risk';

const safeText = (value) => String(value ?? '');
const asArray = (value) => Array.isArray(value) ? value.filter(Boolean) : [];
const clamp = (value, min = 0, max = 1) => Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : 0;
const round = (value, digits = 4) => Number.isFinite(value) ? Number(value.toFixed(digits)) : 0;

const FUNCTION_WORDS = new Set('a an and are as at be because but by for from had has have he her his i if in is it its me my not of on or our she so that the their them then there they this to was we were when while with without you your'.split(' '));

function normalizeToken(token = '') {
  return safeText(token).toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
}

function tokenize(text = '') {
  return (safeText(text).match(/[A-Za-z0-9][A-Za-z0-9'/-]*/g) || []).map(normalizeToken).filter(Boolean);
}

function protectedTokenSet(protectedLiterals = []) {
  return new Set(asArray(protectedLiterals).flatMap((literal) => tokenize(literal)));
}

function stripProtectedTokens(tokens = [], protectedTokens = new Set()) {
  return tokens.filter((token) => !protectedTokens.has(token));
}

function ngrams(tokens = [], size = 2) {
  const out = [];
  for (let i = 0; i <= tokens.length - size; i += 1) out.push(tokens.slice(i, i + size).join(' '));
  return out;
}

function jaccard(left = [], right = []) {
  const a = new Set(left);
  const b = new Set(right);
  if (!a.size && !b.size) return 1;
  const intersection = [...a].filter((item) => b.has(item)).length;
  const union = new Set([...a, ...b]).size || 1;
  return intersection / union;
}

function longestContiguousCopiedRun(sourceTokens = [], outputTokens = []) {
  let best = 0;
  const prev = Array(outputTokens.length + 1).fill(0);
  const curr = Array(outputTokens.length + 1).fill(0);
  for (let i = 1; i <= sourceTokens.length; i += 1) {
    for (let j = 1; j <= outputTokens.length; j += 1) {
      curr[j] = sourceTokens[i - 1] === outputTokens[j - 1] ? prev[j - 1] + 1 : 0;
      if (curr[j] > best) best = curr[j];
    }
    for (let j = 0; j <= outputTokens.length; j += 1) prev[j] = curr[j];
  }
  return best;
}

function lcsLength(left = [], right = []) {
  const prev = Array(right.length + 1).fill(0);
  const curr = Array(right.length + 1).fill(0);
  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) curr[j] = left[i - 1] === right[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], curr[j - 1]);
    for (let j = 0; j <= right.length; j += 1) prev[j] = curr[j];
  }
  return prev[right.length] || 0;
}

function sentenceSkeleton(text = '') {
  return safeText(text).split(/([.!?;:,—-]+)/).map((part) => {
    if (/^[.!?;:,—-]+$/.test(part)) return part;
    const count = tokenize(part).length;
    if (!count) return '';
    return count <= 4 ? 'S' : count <= 12 ? 'M' : 'L';
  }).join('').replace(/\s+/g, '');
}

function skeletonSimilarity(sourceText = '', outputText = '') {
  const left = sentenceSkeleton(sourceText).split('');
  const right = sentenceSkeleton(outputText).split('');
  if (!left.length && !right.length) return 1;
  return lcsLength(left, right) / Math.max(left.length, right.length, 1);
}

function phraseRetention(sourceTokens = [], outputTokens = [], side = 'opening', size = 4) {
  const sourcePhrase = side === 'opening' ? sourceTokens.slice(0, size) : sourceTokens.slice(Math.max(0, sourceTokens.length - size));
  if (!sourcePhrase.length) return 0;
  return outputTokens.join(' ').includes(sourcePhrase.join(' ')) ? 1 : 0;
}

function riskStatus(risk = 0) {
  return risk > 0.82 ? 'severe' : risk > 0.62 ? 'attached' : risk > 0.42 ? 'review' : 'detached';
}

function entropyBitsFromCounts(countsMap, total) {
  let h = 0;
  for (const cnt of countsMap.values()) {
    if (cnt <= 0) continue;
    const p = cnt / total;
    h -= p * Math.log2(p);
  }
  return h;
}

function exactMutualInfoBits(rows, projector) {
  const total = rows.reduce((acc, r) => acc + (r.weight ?? 1), 0);
  if (total <= 0) return 0;
  const sCounts = new Map();
  const oCounts = new Map();
  const soCounts = new Map();
  for (const r of rows) {
    const w = r.weight ?? 1;
    const sk = JSON.stringify(r.secret);
    const ok = JSON.stringify(projector(r));
    const sok = `${sk}||${ok}`;
    sCounts.set(sk, (sCounts.get(sk) || 0) + w);
    oCounts.set(ok, (oCounts.get(ok) || 0) + w);
    soCounts.set(sok, (soCounts.get(sok) || 0) + w);
  }
  const mi = entropyBitsFromCounts(sCounts, total) + entropyBitsFromCounts(oCounts, total) - entropyBitsFromCounts(soCounts, total);
  return Math.abs(mi) < 1e-12 ? 0 : Number(mi.toFixed(9));
}

function shareToBytes(share) {
  if (share instanceof Uint8Array) return Array.from(share);
  if (Array.isArray(share)) return share.map((x) => Number(x) & 0xff);
  if (typeof share === 'string') {
    if (/^(?:0x)?[0-9a-fA-F]+$/.test(share) && share.replace(/^0x/, '').length % 2 === 0 && share.replace(/^0x/, '').length >= 2) {
      const clean = share.replace(/^0x/, '');
      const out = [];
      for (let i = 0; i < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
      return out;
    }
    return Array.from(new TextEncoder().encode(share));
  }
  return [];
}

/**
 * PA-06 Part 2 (ADJ-06): Audits disjoint multi-share / 1-cocycle / XOR releases whose
 * individual `cadenceBodyRisk` is 0 yet whose joint combination reconstructs the secret.
 * Supports:
 *   1. Exact finite joint distributions `jointPopulationRows` (`[{ secret, obs: { ... }, weight }]`):
 *      computes exact marginal I(S; X_k), joint I(S; X_1..X_m), and synergy J = I_joint - sum I_k.
 *   2. Concrete XOR / modular Z_q 1-cocycle edge shares `shares` against `sourceSecret`:
 *      computes XOR over F_2 (or sum mod `modulus`) and flags exact reconstruction even when
 *      every individual share has 0 lexical overlap with `sourceSecret`.
 */
export function auditMultiShareJointLeakage({
  jointPopulationRows = null,
  shareKeys = null,
  shares = null,
  sourceSecret = null,
  modulus = null,
  synergyThresholdBits = 0.1,
} = {}) {
  let marginalMaxBits = 0;
  let marginalSumBits = 0;
  let jointLeakageBits = 0;
  let synergyBits = 0;
  let xorOrCocycleReconstructionDetected = false;
  let perShareMarginalBits = {};
  let mode = 'NONE';

  if (Array.isArray(jointPopulationRows) && jointPopulationRows.length > 0) {
    mode = 'EXACT_FINITE_JOINT_DISTRIBUTION';
    const keys = Array.isArray(shareKeys) && shareKeys.length > 0
      ? shareKeys
      : Object.keys(jointPopulationRows[0]?.obs || {});
    for (const k of keys) {
      const mi = exactMutualInfoBits(jointPopulationRows, (row) => row.obs?.[k] ?? null);
      perShareMarginalBits[k] = mi;
      if (mi > marginalMaxBits) marginalMaxBits = mi;
      marginalSumBits += mi;
    }
    jointLeakageBits = exactMutualInfoBits(jointPopulationRows, (row) => keys.map((k) => row.obs?.[k] ?? null));
    synergyBits = Number(Math.max(0, jointLeakageBits - marginalSumBits).toFixed(9));
    xorOrCocycleReconstructionDetected = synergyBits > synergyThresholdBits + 1e-12 || (marginalMaxBits === 0 && jointLeakageBits > synergyThresholdBits);
  } else if (Array.isArray(shares) && shares.length >= 2) {
    if (Number.isInteger(modulus) && modulus >= 2) {
      mode = 'MODULAR_Z_Q_ONE_COCYCLE_SHARES';
      const numericShares = shares.map((s) => Number(typeof s === 'object' && s !== null ? (s.value ?? s.edgeValue) : s));
      const cycleSum = ((numericShares.reduce((a, b) => a + b, 0) % modulus) + modulus) % modulus;
      const expected = sourceSecret !== null && sourceSecret !== undefined ? ((Number(sourceSecret) % modulus) + modulus) % modulus : null;
      const singleMatches = expected !== null && numericShares.some((v) => (((v % modulus) + modulus) % modulus) === expected);
      xorOrCocycleReconstructionDetected = expected !== null ? (cycleSum === expected && !singleMatches) : cycleSum !== 0;
      jointLeakageBits = xorOrCocycleReconstructionDetected ? Number(Math.log2(modulus).toFixed(6)) : 0;
      synergyBits = jointLeakageBits;
    } else {
      mode = 'CONCRETE_XOR_SHARES';
      const byteArrays = shares.map((s) => shareToBytes(typeof s === 'object' && s !== null ? (s.bytes ?? s.hex ?? s.text ?? s.value) : s));
      const len = Math.max(0, ...byteArrays.map((a) => a.length));
      if (len > 0) {
        const xored = new Array(len).fill(0);
        for (const arr of byteArrays) {
          for (let i = 0; i < len; i += 1) xored[i] ^= arr[i] ?? 0;
        }
        const secretBytes = sourceSecret !== null && sourceSecret !== undefined ? shareToBytes(sourceSecret) : null;
        if (secretBytes && secretBytes.length > 0) {
          const matchesSecret = secretBytes.length === xored.length && secretBytes.every((b, idx) => b === xored[idx]);
          const singleMatches = byteArrays.some((arr) => arr.length === secretBytes.length && arr.every((b, idx) => b === secretBytes[idx]));
          xorOrCocycleReconstructionDetected = matchesSecret;
          jointLeakageBits = matchesSecret ? Math.max(1, secretBytes.length * 8) : 0;
          synergyBits = matchesSecret && !singleMatches ? jointLeakageBits : 0;
        }
      }
    }
  }

  const jointRisk = clamp(xorOrCocycleReconstructionDetected ? Math.max(0.92, Math.min(1, jointLeakageBits)) : Math.min(1, jointLeakageBits));
  return Object.freeze({
    schema: 'td613.hush.multi-share-joint-leakage/v1',
    mode,
    perShareMarginalBits,
    marginalMaxBits: round(marginalMaxBits, 6),
    jointLeakageBits: round(jointLeakageBits, 6),
    synergyBits: round(synergyBits, 6),
    jointXorCocycleLeakageDetected: xorOrCocycleReconstructionDetected,
    effectiveJointResidueRisk: round(jointRisk, 4),
    disposition: xorOrCocycleReconstructionDetected ? 'HOLD_MULTI_SHARE_XOR_COCYCLE_LEAKAGE' : 'NO_MULTI_SHARE_SYNERGY_DETECTED',
  });
}

export function buildSourceResidue(input = {}) {
  const sourceText = safeText(input.sourceText);
  const outputText = safeText(input.outputText ?? input.text);
  const protectedTokens = protectedTokenSet(input.protectedLiterals || []);
  const sourceTokens = stripProtectedTokens(tokenize(sourceText), protectedTokens);
  const outputTokens = stripProtectedTokens(tokenize(outputText), protectedTokens);
  const sourceSet = new Set(sourceTokens);
  const retainedOutputTokens = outputTokens.filter((token) => sourceSet.has(token));
  const nonLiteralTokenRetention = outputTokens.length ? retainedOutputTokens.length / outputTokens.length : 0;
  const sourceCoverage = sourceTokens.length ? sourceTokens.filter((token) => outputTokens.includes(token)).length / sourceTokens.length : 0;
  const longestCopiedRun = longestContiguousCopiedRun(sourceTokens, outputTokens);
  const sourceOrderRetention = sourceTokens.length && outputTokens.length ? lcsLength(sourceTokens, outputTokens) / Math.min(sourceTokens.length, outputTokens.length) : 0;
  const sentenceSkeletonSimilarity = skeletonSimilarity(sourceText, outputText);
  const sourceFunctionFrame = sourceTokens.filter((token) => FUNCTION_WORDS.has(token));
  const outputFunctionFrame = outputTokens.filter((token) => FUNCTION_WORDS.has(token));
  const functionWordFrameOverlap = jaccard(sourceFunctionFrame, outputFunctionFrame);
  const openingPhraseRetention = phraseRetention(sourceTokens, outputTokens, 'opening');
  const closingPhraseRetention = phraseRetention(sourceTokens, outputTokens, 'closing');
  const bigramOverlap = jaccard(ngrams(sourceTokens, 2), ngrams(outputTokens, 2));
  const contiguousRisk = Math.min(longestCopiedRun / 10, 1);
  const boundaryRisk = (openingPhraseRetention * 0.5) + (closingPhraseRetention * 0.5);
  const cadenceBodyRisk = clamp((nonLiteralTokenRetention * 0.08) + (contiguousRisk * 0.27) + (sourceOrderRetention * 0.16) + (sentenceSkeletonSimilarity * 0.13) + (functionWordFrameOverlap * 0.07) + (bigramOverlap * 0.19) + (boundaryRisk * 0.10));

  const hasMultiShareAuditInput = (Array.isArray(input.jointPopulationRows) && input.jointPopulationRows.length > 0)
    || (Array.isArray(input.shares) && input.shares.length >= 2);
  const multiShareJointLeakage = hasMultiShareAuditInput
    ? auditMultiShareJointLeakage({
      jointPopulationRows: input.jointPopulationRows,
      shareKeys: input.shareKeys,
      shares: input.shares,
      sourceSecret: input.sourceSecret ?? (sourceText || null),
      modulus: input.modulus,
      synergyThresholdBits: input.synergyThresholdBits ?? 0.1,
    })
    : null;

  const effectiveRisk = multiShareJointLeakage?.jointXorCocycleLeakageDetected
    ? Math.max(cadenceBodyRisk, multiShareJointLeakage.effectiveJointResidueRisk)
    : cadenceBodyRisk;

  const warnings = [];
  if (cadenceBodyRisk > 0.62 || longestCopiedRun > 8 || bigramOverlap > 0.52 || (sentenceSkeletonSimilarity > 0.9 && sourceOrderRetention > 0.7)) warnings.push('source-body-attached');
  if (cadenceBodyRisk > 0.82 || longestCopiedRun >= 12 || (bigramOverlap > 0.68 && sourceOrderRetention > 0.82)) warnings.push('source-body-severe');
  if (openingPhraseRetention) warnings.push('source-opening-retained');
  if (closingPhraseRetention) warnings.push('source-closing-retained');
  if (multiShareJointLeakage?.jointXorCocycleLeakageDetected) warnings.push('multi-share-xor-cocycle-leakage');
  return {
    version: HUSH_SOURCE_RESIDUE_VERSION,
    metrics: {
      nonLiteralTokenRetention: round(nonLiteralTokenRetention),
      sourceCoverage: round(sourceCoverage),
      longestCopiedRun,
      sourceOrderRetention: round(sourceOrderRetention),
      sentenceSkeletonSimilarity: round(sentenceSkeletonSimilarity),
      functionWordFrameOverlap: round(functionWordFrameOverlap),
      openingPhraseRetention,
      closingPhraseRetention,
      bigramOverlap: round(bigramOverlap),
      contiguousRisk: round(contiguousRisk),
      boundaryRisk: round(boundaryRisk),
      cadenceBodyRisk: round(cadenceBodyRisk),
      ...(multiShareJointLeakage ? {
        multiShareJointLeakageBits: multiShareJointLeakage.jointLeakageBits,
        multiShareSynergyBits: multiShareJointLeakage.synergyBits,
        effectiveJointResidueRisk: round(effectiveRisk),
      } : {}),
    },
    ...(multiShareJointLeakage ? { multiShareJointLeakage } : {}),
    status: riskStatus(effectiveRisk),
    warnings: [...new Set(warnings)],
    limitations: ['Source residue now separates allowed payload continuity from copied source-body structure and optional multi-share XOR/1-cocycle joint synergy; it is not an external recognition prediction.']
  };
}

export function scoreSourceResidue(input = {}) {
  const residue = input.metrics ? input : buildSourceResidue(input);
  const risk = Number(residue.metrics?.cadenceBodyRisk ?? 0);
  return { version: HUSH_SOURCE_RESIDUE_VERSION, sourceResidueRisk: round(clamp(risk)), sourceResidueScore: round(clamp(1 - risk)), status: residue.status || riskStatus(risk), warnings: asArray(residue.warnings) };
}

export function summarizeSourceResidue(input = {}) {
  const residue = input.metrics ? input : buildSourceResidue(input);
  return { version: residue.version || HUSH_SOURCE_RESIDUE_VERSION, status: residue.status || 'review', nonLiteralTokenRetention: residue.metrics?.nonLiteralTokenRetention ?? null, longestCopiedRun: residue.metrics?.longestCopiedRun ?? null, sentenceSkeletonSimilarity: residue.metrics?.sentenceSkeletonSimilarity ?? null, cadenceBodyRisk: residue.metrics?.cadenceBodyRisk ?? null, warnings: asArray(residue.warnings) };
}
