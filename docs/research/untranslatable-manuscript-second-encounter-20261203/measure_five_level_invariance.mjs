import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const OUT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(OUT_DIR, '../../..');
// OUT_DIR resolved relative to module
fs.mkdirSync(OUT_DIR, { recursive: true });

const bgMod = await import(pathToFileURL(path.join(ROOT, 'app/encyclopedia/vixen-estate/vixen-bias-grain.mjs')).href);
const { buildGrainCorpus, composeBiasGrain, withEstateAnswer } = bgMod;

const html = fs.readFileSync(path.join(ROOT, 'app/encyclopedia/vix-cyb.html'), 'utf8');
const bStart = html.indexOf('>', html.indexOf('id="vixen-corpus-bundle"')) + 1;
const bEnd = html.indexOf('</script>', bStart);
const bundle = JSON.parse(html.slice(bStart, bEnd));

const bodyMap = new Map();
for (const part of ['part1', 'part2', 'part3']) {
  const shard = JSON.parse(fs.readFileSync(path.join(ROOT, `app/encyclopedia/vixen-estate/corpus-experiment-a-${part}.json`), 'utf8'));
  for (const s of Object.values(shard.sources || {})) {
    if (s && s.source_file_id && typeof s.text_body === 'string') bodyMap.set(s.source_file_id, s.text_body);
  }
}

function isMd(s) {
  const f = (s.format || '').toLowerCase();
  const fn = (s.filename || s.original_filename || '').toLowerCase();
  return f === 'md' || f === 'markdown' || f === '.md' || fn.endsWith('.md');
}
function getPrimary(w) {
  const srcs = w.linked_sources || [];
  return srcs.find(s => isMd(s) && bodyMap.has(s.source_file_id)) || srcs.find(s => bodyMap.has(s.source_file_id)) || srcs[0];
}
function makeInputs(works) {
  return works.map(w => {
    const s = getPrimary(w);
    return { work_id: w.work_id, title: w.display_title || w.declared_title || w.work_id, file: s.filename || s.source_file_id, text: bodyMap.get(s.source_file_id) || '' };
  });
}

const base32 = bundle.works.filter(w => w.work_id.startsWith('emwork_'));
const c32 = buildGrainCorpus(makeInputs(base32));
const c39 = buildGrainCorpus(makeInputs(bundle.works));

// Inspect 1 + 1 = 3 across all 5 invariance levels
const ONE_ID = 'emwork_3c6593d85fd5b744f24c7a9f';
const m32 = c32.model.get(ONE_ID);
const m39 = c39.model.get(ONE_ID);
const top32 = m32.ranked.slice(0, 39);
const top39 = m39.ranked.slice(0, 39);

const set32 = new Set(top32.map(r => r.term));
const set39 = new Set(top39.map(r => r.term));
const membershipEqual = top32.every(r => set39.has(r.term)) && top39.every(r => set32.has(r.term));

const rank39Map = new Map(top39.map((r, i) => [r.term, { rank: i + 1, w: r.w, at: r.at }]));
let dfChangedCount = 0;
let rankChangedCount = 0;
let maxAbsWeightDelta = 0;
let l1WeightDelta = 0;
let maxPosDelta = 0;
const carrierAudit = [];

for (let i = 0; i < top32.length; i++) {
  const r = top32[i];
  const r39 = rank39Map.get(r.term);
  const df32 = c32.df.get(r.term) || 0;
  const df39 = c39.df.get(r.term) || 0;
  const dDf = df39 - df32;
  if (dDf !== 0) dfChangedCount++;
  const dRank = r39.rank - (i + 1);
  if (dRank !== 0) rankChangedCount++;
  const dW = r39.w - r.w;
  if (Math.abs(dW) > maxAbsWeightDelta) maxAbsWeightDelta = Math.abs(dW);
  l1WeightDelta += Math.abs(dW);
  const dPos = Math.abs(r39.at - r.at);
  if (dPos > maxPosDelta) maxPosDelta = dPos;
  carrierAudit.push({
    term: r.term,
    df32, df39, delta_df: dDf,
    rank32: i + 1, rank39: r39.rank, delta_rank: dRank,
    w32: +r.w.toFixed(6), w39: +r39.w.toFixed(6), delta_w: +dW.toFixed(6)
  });
}

// Compute Kendall tau on the 39 carriers of 1+1=3
let concordant = 0, discordant = 0;
for (let i = 0; i < top32.length; i++) {
  for (let j = i + 1; j < top32.length; j++) {
    const ri = rank39Map.get(top32[i].term).rank;
    const rj = rank39Map.get(top32[j].term).rank;
    if (ri < rj) concordant++; else discordant++;
  }
}
const kendallTau = +((concordant - discordant) / (concordant + discordant)).toFixed(4);

// Level 5: Operative Preservation â€” does cutting 1+1=3 against the estate (Threshold) or against another Work change?
const thresh32 = composeBiasGrain(withEstateAnswer(c32, ONE_ID), { workIdA: ONE_ID, workIdB: '__ESTATE__', lag: 24 });
const thresh39 = composeBiasGrain(withEstateAnswer(c39, ONE_ID), { workIdA: ONE_ID, workIdB: '__ESTATE__', lag: 24 });

// Also check all 31 ordered pairs (1+1=3 |> B) and (B |> 1+1=3) at lag=24
let forwardPairChanges = 0;
let reversePairChanges = 0;
const operativePairExamples = [];
for (const w of base32) {
  if (w.work_id === ONE_ID) continue;
  const fwd32 = composeBiasGrain(c32, { workIdA: ONE_ID, workIdB: w.work_id, lag: 24 });
  const fwd39 = composeBiasGrain(c39, { workIdA: ONE_ID, workIdB: w.work_id, lag: 24 });
  const rev32 = composeBiasGrain(c32, { workIdA: w.work_id, workIdB: ONE_ID, lag: 24 });
  const rev39 = composeBiasGrain(c39, { workIdA: w.work_id, workIdB: ONE_ID, lag: 24 });
  const fwdDiff = fwd32.reach.forward !== fwd39.reach.forward || fwd32.reach.asymmetry !== fwd39.reach.asymmetry;
  const revDiff = rev32.reach.forward !== rev39.reach.forward || rev32.reach.asymmetry !== rev39.reach.asymmetry;
  if (fwdDiff) forwardPairChanges++;
  if (revDiff) reversePairChanges++;
  if (fwdDiff || revDiff) {
    operativePairExamples.push({
      other_title: w.display_title || w.declared_title,
      fwd_32_vs_39: `${fwd32.reach.forward.toFixed(4)} -> ${fwd39.reach.forward.toFixed(4)}`,
      asym_32_vs_39: `${fwd32.reach.asymmetry.toFixed(4)} -> ${fwd39.reach.asymmetry.toFixed(4)}`,
      rev_fwd_32_vs_39: `${rev32.reach.forward.toFixed(4)} -> ${rev39.reach.forward.toFixed(4)}`
    });
  }
}

// Check all 32 baseline Works: how many have 0 df changes? 0 rank changes? 0 weight changes?
let zeroDfWorks = 0, zeroRankWorks = 0, zeroMembershipWorks = 0;
for (const w of base32) {
  const a32 = c32.model.get(w.work_id).ranked.slice(0, 39);
  const a39 = c39.model.get(w.work_id).ranked.slice(0, 39);
  const s39 = new Set(a39.map(x => x.term));
  if (a32.every(x => s39.has(x.term))) zeroMembershipWorks++;
  if (a32.every((x, i) => a39[i]?.term === x.term)) zeroRankWorks++;
  if (a32.every(x => (c32.df.get(x.term) || 0) === (c39.df.get(x.term) || 0))) zeroDfWorks++;
}

const out = {
  schema: 'td613.untranslatable.second-encounter.five-level-invariance/v1',
  source_revision: 'ed647bee04f91f9014f79e4aa049e0257247e5eb',
  subject_work: { work_id: ONE_ID, title: m32.title },
  five_levels_on_one_plus_one: {
    level_1_membership_preserved: membershipEqual,
    level_2_rank_preserved: rankChangedCount === 0,
    level_2_ranks_shifted: rankChangedCount,
    level_2_kendall_tau: kendallTau,
    level_3_weight_preserved: maxAbsWeightDelta === 0,
    level_3_carriers_with_df_change: dfChangedCount,
    level_3_max_abs_weight_delta: +maxAbsWeightDelta.toFixed(6),
    level_3_l1_weight_delta: +l1WeightDelta.toFixed(6),
    level_4_positional_preserved: maxPosDelta === 0,
    level_4_max_pos_delta: maxPosDelta,
    level_5_operative_threshold_32_tally: thresh32.tally,
    level_5_operative_threshold_39_tally: thresh39.tally,
    level_5_operative_forward_pairs_changed: forwardPairChanges,
    level_5_operative_reverse_pairs_changed: reversePairChanges
  },
  named_terms_verification: carrierAudit.filter(x => ['occupants', 'dionysian', 'paidia', 'epigenetic', 'self-referential', 'imaginary'].includes(x.term)),
  all_32_baseline_summary: {
    membership_invariant_works: zeroMembershipWorks,
    exact_rank_invariant_works: zeroRankWorks,
    zero_df_change_works: zeroDfWorks
  },
  operative_pair_examples: operativePairExamples.slice(0, 6)
};

fs.writeFileSync(path.join(OUT_DIR, 'five_level_invariance_receipt.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(out, null, 2));

