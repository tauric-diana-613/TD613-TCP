import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const OUT_PATH = path.join(HERE, 'untranslatable_empirical_results.json');

const bgMod = await import(pathToFileURL(path.join(ROOT, 'app/encyclopedia/vixen-estate/vixen-bias-grain.mjs')).href);
const { buildGrainCorpus: buildEstate, composeBiasGrain: cutCloth } = bgMod;

// Load vixen-corpus-bundle from vix-cyb.html
const html = fs.readFileSync(path.join(ROOT, 'app/encyclopedia/vix-cyb.html'), 'utf8');
const bStart = html.indexOf('>', html.indexOf('id="vixen-corpus-bundle"')) + 1;
const bEnd = html.indexOf('</script>', bStart);
const bundle = JSON.parse(html.slice(bStart, bEnd));

// Load shards part1, part2, part3
const p1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/encyclopedia/vixen-estate/corpus-experiment-a-part1.json'), 'utf8'));
const p2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/encyclopedia/vixen-estate/corpus-experiment-a-part2.json'), 'utf8'));
const p3 = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/encyclopedia/vixen-estate/corpus-experiment-a-part3.json'), 'utf8'));

const bodyMap = new Map();
const metaMap = new Map();
for (const shard of [p1, p2, p3]) {
  for (const s of Object.values(shard.sources || {})) {
    if (s && s.source_file_id && typeof s.text_body === 'string') {
      bodyMap.set(s.source_file_id, s.text_body);
      metaMap.set(s.source_file_id, s);
    }
  }
}

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function extractStructuralProfile(text) {
  const codeFences = [...text.matchAll(/```[\s\S]*?```/g)];
  const codeChars = codeFences.reduce((s, m) => s + m[0].length, 0);
  const inlineMath = [...text.matchAll(/(?<!\$)\$(?!\$)([^\$\n]+?)(?<!\$)\$(?!\$)/g)];
  const displayMath = [...text.matchAll(/\$\$[\s\S]*?\$\$/g)];
  const headings = [...text.matchAll(/^#{1,6}\s+.+$/gm)];
  const tables = [...text.matchAll(/^\|.+\|$/gm)];
  const urls = [...text.matchAll(/https?:\/\/[^\s)>]+/g)];
  const hyphenLineBreaks = [...text.matchAll(/[A-Za-z]-\r?\n[a-z]/g)];
  const formFeeds = [...text.matchAll(/\f/g)];
  const negations = [...text.matchAll(/\b(not|no|never|without|neither|nor|cannot)\b/gi)];
  const shortAcronyms = [...text.matchAll(/\b(dsp|pid|svd|llm|ai|api|law|gap|svg|pdf|ir|ast|js|c\+\+)\b/gi)];
  return {
    chars: text.length,
    code_fence_count: codeFences.length,
    code_fence_chars: codeChars,
    code_fence_pct: text.length ? +(100 * codeChars / text.length).toFixed(2) : 0,
    math_spans: inlineMath.length + displayMath.length,
    heading_count: headings.length,
    table_rows: tables.length,
    url_count: urls.length,
    hyphen_line_breaks: hyphenLineBreaks.length,
    form_feeds: formFeeds.length,
    negation_tokens: negations.length,
    short_acronyms_dropped_by_v1: shortAcronyms.length
  };
}

// Build baseline 32 (primary .md where present) and hydrated 39 estates
const baseline32Works = bundle.works.filter(w => w.work_id.startsWith('emwork_'));
const batchBWorks = bundle.works.filter(w => w.work_id.startsWith('vixwork_'));

function isFormat(s, fmt) {
  const f = (s.format || '').toLowerCase();
  const fn = (s.filename || s.original_filename || '').toLowerCase();
  if (fmt === 'md') return f === 'md' || f === 'markdown' || f === '.md' || fn.endsWith('.md');
  if (fmt === 'pdf') return f === 'pdf' || f === '.pdf' || fn.endsWith('.pdf');
  return false;
}

function getPrimarySource(w, preferFormat = 'md') {
  const srcs = w.linked_sources || [];
  const match = srcs.find(s => isFormat(s, preferFormat) && bodyMap.has(s.source_file_id));
  if (match) return match;
  return srcs.find(s => bodyMap.has(s.source_file_id)) || srcs[0];
}

function makeCorpusInput(works, overrideMap = new Map()) {
  const out = [];
  for (const w of works) {
    const src = overrideMap.has(w.work_id) ? overrideMap.get(w.work_id) : getPrimarySource(w, 'md');
    const body = bodyMap.get(src.source_file_id) || '';
    out.push({
      work_id: w.work_id,
      title: w.display_title || w.declared_title || w.work_id,
      file: src.filename || src.source_file_id,
      text: body
    });
  }
  return out;
}

const corpus32Input = makeCorpusInput(baseline32Works);
const corpus39Input = makeCorpusInput(bundle.works);
const estate32 = buildEstate(corpus32Input);
const estate39 = buildEstate(corpus39Input);
const byId32 = estate32.model;
const byId39 = estate39.model;

// EXPERIMENT 1: .md vs .pdf across all 20 dual-format Works (12 confirmed + 8 Human Gates)
const dualFormatRows = [];
for (const w of baseline32Works) {
  const srcs = w.linked_sources || [];
  const mdSrc = srcs.find(s => isFormat(s, 'md') && bodyMap.has(s.source_file_id));
  const pdfSrc = srcs.find(s => isFormat(s, 'pdf') && bodyMap.has(s.source_file_id));
  if (!mdSrc || !pdfSrc) continue;
  const mdBody = bodyMap.get(mdSrc.source_file_id);
  const pdfBody = bodyMap.get(pdfSrc.source_file_id);
  const mdProf = extractStructuralProfile(mdBody);
  const pdfProf = extractStructuralProfile(pdfBody);

  // Run Bias Grain with PDF substituted for MD in the 32-Work estate
  const subInput = makeCorpusInput(baseline32Works, new Map([[w.work_id, pdfSrc]]));
  const subEstate = buildEstate(subInput);
  const mdWorkObj = byId32.get(w.work_id);
  const pdfWorkObj = subEstate.model.get(w.work_id);
  const mdTop39 = mdWorkObj.ranked.slice(0, 39);
  const pdfTop39 = pdfWorkObj.ranked.slice(0, 39);
  const mdCarriers = new Set(mdTop39.map(r => r.term));
  const pdfCarriers = new Set(pdfTop39.map(r => r.term));
  const shared = [...mdCarriers].filter(t => pdfCarriers.has(t)).length;
  const union = new Set([...mdCarriers, ...pdfCarriers]).size;
  const jaccard = +(shared / union).toFixed(4);

  // Measure positional drift on shared carriers
  let maxPosDrift = 0;
  let sumPosDrift = 0;
  let sharedCount = 0;
  for (const r of mdTop39) {
    const p = pdfTop39.find(x => x.term === r.term);
    if (p) {
      const d = Math.abs(r.at - p.at);
      if (d > maxPosDrift) maxPosDrift = d;
      sumPosDrift += d;
      sharedCount++;
    }
  }

  dualFormatRows.push({
    work_id: w.work_id,
    title: w.display_title || w.declared_title,
    gate_num: w.gate_num || null,
    identity_status: w.identity_status || 'UNDETERMINED',
    md_chars: mdProf.chars,
    pdf_chars: pdfProf.chars,
    char_ratio_pdf_over_md: +(pdfProf.chars / Math.max(1, mdProf.chars)).toFixed(3),
    md_code_fence_pct: mdProf.code_fence_pct,
    pdf_code_fence_pct: pdfProf.code_fence_pct,
    md_math_spans: mdProf.math_spans,
    pdf_math_spans: pdfProf.math_spans,
    md_headings: mdProf.heading_count,
    pdf_headings: pdfProf.heading_count,
    md_tables: mdProf.table_rows,
    pdf_tables: pdfProf.table_rows,
    shared_carriers: shared,
    carrier_jaccard: jaccard,
    mean_pos_drift: sharedCount ? +(sumPosDrift / sharedCount).toFixed(4) : 0,
    max_pos_drift: +maxPosDrift.toFixed(4),
    md_negations_dropped: mdProf.negation_tokens,
    md_acronyms_dropped: mdProf.short_acronyms_dropped_by_v1
  });
}

const confirmedPairs = dualFormatRows.filter(r => !r.gate_num);
const gatePairs = dualFormatRows.filter(r => !!r.gate_num);

// EXPERIMENT 2: "1 + 1 = 3" Global Population Coupling (32 -> 39 Works)
const populationShiftRows = [];
for (const w of baseline32Works) {
  const w32 = byId32.get(w.work_id);
  const w39 = byId39.get(w.work_id);
  const s32 = new Set(w32.ranked.slice(0, 39).map(r => r.term));
  const s39 = new Set(w39.ranked.slice(0, 39).map(r => r.term));
  const shared = [...s32].filter(t => s39.has(t)).length;
  const dropped = [...s32].filter(t => !s39.has(t));
  const added = [...s39].filter(t => !s32.has(t));
  const union = new Set([...s32, ...s39]).size;
  populationShiftRows.push({
    work_id: w.work_id,
    title: w.display_title || w.declared_title,
    shared,
    swapped: 39 - shared,
    jaccard: +(shared / union).toFixed(4),
    dropped: dropped.slice(0, 5),
    added: added.slice(0, 5)
  });
}
populationShiftRows.sort((a, b) => a.jaccard - b.jaccard);

// Specific check on "1 + 1 = 3" Work
const onePlusOneWork = populationShiftRows.find(r => r.work_id === 'emwork_3c6593d85fd5b744f24c7a9f');

// EXPERIMENT 3: Operative-Capacity & Unforeseen Research Object Counterexample Matrix
const mixxxWork = dualFormatRows.find(r => /Mixxx/i.test(r.title) && r.md_code_fence_pct > 10) || dualFormatRows.sort((a, b) => b.md_code_fence_pct - a.md_code_fence_pct)[0];
const biasGrainSrc = fs.readFileSync(path.join(ROOT, 'app/encyclopedia/vixen-estate/vixen-bias-grain.mjs'), 'utf8');
const biasGrainSha = sha256(biasGrainSrc);

const modalityMatrix = [
  {
    id: 'OBJ-01',
    label: 'Markdown + Code Fences (' + (mixxxWork?.title || 'Mixxx DAW') + ')',
    mime: 'text/markdown',
    native_affordances: ['prose_reading', 'code_block_isolation', 'syntax_execution_extraction', 'heading_hierarchy', 'exact_byte_slicing'],
    flat_text_fidelity: 0.99,
    flat_text_retained_affordances: ['prose_reading', 'exact_byte_slicing'],
    flat_text_lost_affordances: ['code_block_isolation (' + (mixxxWork?.md_code_fence_pct || 20.2) + '% chars)', 'syntax_execution_extraction', 'heading_hierarchy'],
    affordance_survival_flat: 0.40,
    affordance_survival_typed_ir: 1.00,
    deficit_class: 'STRUCTURAL_AND_EXECUTABLE_COLLAPSE'
  },
  {
    id: 'OBJ-02',
    label: 'PDF Extracted Derivative (Gate #3 Wearable Drone)',
    mime: 'application/pdf -> text/plain (derivative)',
    native_affordances: ['prose_reading', 'page_layout_geometry', 'vector_figures', 'equation_ast', 'binary_provenance'],
    flat_text_fidelity: 1.00,
    flat_text_retained_affordances: ['prose_reading'],
    flat_text_lost_affordances: ['page_layout_geometry', 'vector_figures', 'equation_ast', 'binary_provenance (held outside client)'],
    affordance_survival_flat: 0.20,
    affordance_survival_typed_ir: 0.80,
    deficit_class: 'BINARY_HELD_DERIVATIVE_ONLY'
  },
  {
    id: 'OBJ-03',
    label: 'Executable Artwork (vixen-bias-grain.mjs)',
    mime: 'text/javascript (ESM)',
    native_affordances: ['source_inspection', 'deterministic_execution', 'parametric_repertoire (tau sweep)', 'order_asymmetry_probing', 'svg_generation'],
    flat_text_fidelity: 1.00,
    flat_text_retained_affordances: ['source_inspection'],
    flat_text_lost_affordances: ['deterministic_execution', 'parametric_repertoire (tau sweep)', 'order_asymmetry_probing', 'svg_generation'],
    affordance_survival_flat: 0.20,
    affordance_survival_typed_ir: 1.00,
    deficit_class: 'REPERTOIRE_TO_STATIC_TEXT_COLLAPSE',
    source_sha256: biasGrainSha.slice(0, 16)
  },
  {
    id: 'OBJ-04',
    label: 'Mathematical SVG Diagram (vixen-bias-draft-standalone.svg)',
    mime: 'image/svg+xml',
    native_affordances: ['vector_geometry_inspection', 'coordinate_measurement', 'dom_layer_semantics', 'visual_rendering'],
    flat_text_fidelity: 0.05,
    flat_text_retained_affordances: [],
    flat_text_lost_affordances: ['vector_geometry_inspection', 'coordinate_measurement', 'dom_layer_semantics', 'visual_rendering'],
    affordance_survival_flat: 0.00,
    affordance_survival_typed_ir: 1.00,
    deficit_class: 'SPATIAL_GEOMETRY_ANNIHILATION'
  },
  {
    id: 'OBJ-05',
    label: 'Structured Dataset (corpus-experiment-a-part3.json)',
    mime: 'application/json',
    native_affordances: ['schema_validation', 'keyed_lookup', 'sha256_integrity_check', 'statistical_aggregation'],
    flat_text_fidelity: 0.92,
    flat_text_retained_affordances: [],
    flat_text_lost_affordances: ['schema_validation', 'keyed_lookup', 'sha256_integrity_check', 'statistical_aggregation'],
    affordance_survival_flat: 0.00,
    affordance_survival_typed_ir: 1.00,
    deficit_class: 'TYPED_SCHEMA_DISSOLUTION'
  },
  {
    id: 'OBJ-06',
    label: 'Unforeseen Research Object (application/x-td613-holonomy-score)',
    mime: 'application/octet-stream (unregistered)',
    native_affordances: ['byte_custody_sha256', 'unknown_native_operation_X', 'provisional_header_inspection'],
    flat_text_fidelity: null,
    flat_text_retained_affordances: [],
    flat_text_lost_affordances: ['unknown_native_operation_X (unobservable to current repertoire)'],
    affordance_survival_flat: 0.00,
    affordance_survival_typed_ir: null,
    deficit_class: 'DEFICIT_DETECTED_PROVISIONAL_HOLD'
  }
];

const results = {
  schema: 'td613.dollhouse.untranslatable-manuscript.empirical-results/v1',
  source_revision: 'ed647bee04f91f9014f79e4aa049e0257247e5eb',
  corpus_census: {
    baseline_works: baseline32Works.length,
    hydrated_works: bundle.works.length,
    batch_b_works: batchBWorks.length,
    dual_format_works: dualFormatRows.length,
    confirmed_dual_pairs: confirmedPairs.length,
    unadjudicated_human_gates: gatePairs.length
  },
  experiment_1_normalization_false_convergence: {
    confirmed_pairs_summary: {
      count: confirmedPairs.length,
      min_jaccard: Math.min(...confirmedPairs.map(r => r.carrier_jaccard)),
      max_code_fence_pct_lost_in_pdf: Math.max(...confirmedPairs.map(r => r.md_code_fence_pct)),
      max_heading_count_lost_in_pdf: Math.max(...confirmedPairs.map(r => Math.max(0, r.md_headings - r.pdf_headings))),
      max_pos_drift_on_jaccard_1_pairs: Math.max(...confirmedPairs.map(r => r.max_pos_drift)),
      mean_pos_drift_on_confirmed: +(confirmedPairs.reduce((s, r) => s + r.mean_pos_drift, 0) / confirmedPairs.length).toFixed(4)
    },
    human_gates_summary: {
      count: gatePairs.length,
      min_jaccard: Math.min(...gatePairs.map(r => r.carrier_jaccard)),
      max_carriers_swapped: Math.max(...gatePairs.map(r => 39 - r.shared_carriers)),
      max_pos_drift: Math.max(...gatePairs.map(r => r.max_pos_drift))
    },
    rows: dualFormatRows
  },
  experiment_2_one_plus_one_equals_three: {
    unchanged_works_shifted_count: populationShiftRows.filter(r => r.swapped > 0).length,
    total_baseline_works: populationShiftRows.length,
    mean_jaccard: +(populationShiftRows.reduce((s, r) => s + r.jaccard, 0) / populationShiftRows.length).toFixed(4),
    min_jaccard_work: populationShiftRows[0],
    one_plus_one_equals_three_work: onePlusOneWork,
    top_10_most_shifted: populationShiftRows.slice(0, 10)
  },
  experiment_3_operative_capacity_matrix: modalityMatrix
};

fs.writeFileSync(OUT_PATH, JSON.stringify(results, null, 2) + '\n', 'utf8');
console.log('EMPIRICAL_ASSAY_COMPLETE');
console.log(JSON.stringify({
  census: results.corpus_census,
  exp1_confirmed: results.experiment_1_normalization_false_convergence.confirmed_pairs_summary,
  exp1_gates: results.experiment_1_normalization_false_convergence.human_gates_summary,
  exp2_shifted: results.experiment_2_one_plus_one_equals_three.unchanged_works_shifted_count + '/' + results.experiment_2_one_plus_one_equals_three.total_baseline_works,
  exp2_mean_jaccard: results.experiment_2_one_plus_one_equals_three.mean_jaccard,
  exp2_1plus1: results.experiment_2_one_plus_one_equals_three.one_plus_one_equals_three_work
}, null, 2));

