/**
 * Second Encounter Executable Witness & Falsifier Runner
 * Actually runs the Operative Envelope & Bridge Runtime on:
 *  1. Controlled Extraction-vs-Edition Ablation (known ground truth)
 *  2. Real Heterogeneous Local Objects (ESM, SVG, JSON)
 *  3. Lawful Reference Introduction (DOI, zero bytes fetched)
 *  4. Independently Constructed Unfamiliar Binary Format (unforeseen_holonomy.tdx)
 *  5. Independently Constructed Adversarial Polyglot Falsifier (spoofed_notes.txt)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import {
  RUNTIME_SCHEMA,
  ingestLocalObjectEnvelope,
  registerReferenceEnvelope,
  executeNativeProbe,
  projectToFlatText,
  bridgeEnvelopeToInstrument
} from './envelope_runtime.mjs';

const BASE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(BASE, '../../..');
// BASE resolved relative to module
const FIX = path.join(BASE, 'controlled_fixtures');
fs.mkdirSync(FIX, { recursive: true });

// â”€â”€ Construct Controlled Local Fixtures (known ground truth) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// 1A. Original controlled Markdown with executable JS fence + math + headings
const mdOrig = `# Controlled Acoustic Coupling Note

## 1. Core Claim
The oscillator remains bounded when damping exceeds coupling: $\\gamma > \\kappa$.

## 2. Executable Witness
\`\`\`js
const gamma = 0.85, kappa = 0.40;
result = { bounded: gamma > kappa, margin: +(gamma - kappa).toFixed(2) };
\`\`\`

## 3. Summary
Retaining the fenced witness allows direct numerical verification of the stability margin.
`;
const mdOrigPath = path.join(FIX, 'controlled_manuscript.md');
fs.writeFileSync(mdOrigPath, mdOrig, 'utf8');

// 1B. Pure PDF-Extraction-Artifact Derivative (ZERO semantic edits; headings stripped, code fences unwrapped, hyphenation injected)
const pdfExtract = `Controlled Acoustic Coupling Note
1. Core Claim
The oscillator remains bound-
ed when damping exceeds coupling: gamma > kappa.
2. Executable Witness
const gamma = 0.85, kappa = 0.40;
result = { bounded: gamma > kappa, margin: +(gamma - kappa).toFixed(2) };
3. Summary
Retaining the fenced witness allows direct numerical veri-
fication of the stability margin.
`;
const pdfExtractPath = path.join(FIX, 'controlled_pdf_extract.txt');
fs.writeFileSync(pdfExtractPath, pdfExtract, 'utf8');

// 1C. Genuine Edition Change (same Markdown syntax, negated claim + flipped code condition)
const mdEdition2 = `# Controlled Acoustic Coupling Note

## 1. Core Claim
The oscillator does not remain bounded when damping exceeds coupling: $\\gamma \\le \\kappa$.

## 2. Executable Witness
\`\`\`js
const gamma = 0.30, kappa = 0.40;
result = { bounded: gamma > kappa, margin: +(gamma - kappa).toFixed(2) };
\`\`\`

## 3. Summary
Retaining the fenced witness allows direct numerical verification of the instability margin.
`;
const mdEd2Path = path.join(FIX, 'controlled_edition_v2.md');
fs.writeFileSync(mdEd2Path, mdEdition2, 'utf8');

// 4. Independently Constructed Unfamiliar Binary Format Witness (unknown .tdx)
const magic = Buffer.from([0x54, 0x44, 0x36, 0x31, 0x33, 0x00, 0x01, 0x00]); // "TD613\0\x01\0"
const payload = Buffer.alloc(32);
payload.writeDoubleBE(1.6180339887, 0);
payload.writeDoubleBE(0.002401, 8);
payload.writeDoubleBE(39.0, 16);
payload.writeDoubleBE(27.0, 24);
const unseenPath = path.join(FIX, 'unforeseen_holonomy.tdx');
fs.writeFileSync(unseenPath, Buffer.concat([magic, payload]));

// 5. Independently Constructed Adversarial Polyglot Falsifier (claims .txt, actually valid JSON payload)
const spoofPath = path.join(FIX, 'spoofed_notes.txt');
fs.writeFileSync(spoofPath, JSON.stringify({ schema: 'adversarial.polyglot/v1', note: 'Claims .txt extension but carries structured JSON' }, null, 2), 'utf8');

// â”€â”€ Execute All Operative Encounters & Falsifiers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const witnesses = {};

// A. Controlled Extraction vs. Edition Ablation
const envMdOrig = ingestLocalObjectEnvelope(mdOrigPath, { context_pin: 'CTX_CONTROLLED_32' });
const envPdfExt = ingestLocalObjectEnvelope(pdfExtractPath, { context_pin: 'CTX_CONTROLLED_32' });
const envMdEd2  = ingestLocalObjectEnvelope(mdEd2Path, { context_pin: 'CTX_CONTROLLED_32' });

const probeOrig = await executeNativeProbe(envMdOrig, 'code_block_isolation');
const probeEd2  = await executeNativeProbe(envMdEd2, 'code_block_isolation');
const probePdf  = await executeNativeProbe(envPdfExt, 'code_block_isolation'); // absent!
const flatOrig  = projectToFlatText(envMdOrig);

assert.equal(probeOrig.isolated_vm_result.bounded, true);
assert.equal(probeEd2.isolated_vm_result.bounded, false);
assert.equal(probePdf.outcome, 'HELD_CAPABILITY_ABSENT');

witnesses.controlled_extraction_vs_edition = {
  epistemic_class: 'WITNESSED_OPERATIVE_CONSEQUENCE',
  original_md_layers: envMdOrig.layers.map(l => l.layer_id),
  pdf_extract_layers: envPdfExt.layers.map(l => l.layer_id),
  edition_v2_layers: envMdEd2.layers.map(l => l.layer_id),
  original_vm_witness: probeOrig.isolated_vm_result,
  edition_v2_vm_witness: probeEd2.isolated_vm_result,
  pdf_extract_code_probe: probePdf.outcome,
  flat_projection_loss_receipt: flatOrig.loss_receipt,
  finding: 'Extraction artifact strips CODE_FENCE_LAYER, HEADING_HIERARCHY_LAYER, and MATH_NOTATION_LAYER (making code_block_isolation HELD_CAPABILITY_ABSENT); genuine edition change preserves all 4 layers while flipping executed VM stability witness from bounded:true (+0.45) to bounded:false (-0.10).'
};

// B. Real Vixen Local Heterogeneous Objects (read-only)
const envEsm  = ingestLocalObjectEnvelope(path.join(ROOT, 'app/encyclopedia/vixen-estate/vixen-bias-grain.mjs'), { context_pin: 'CTX_VIXEN_39' });
const envSvg  = ingestLocalObjectEnvelope(path.join(ROOT, 'app/encyclopedia/vixen-estate/vixen-bias-draft-standalone.svg'), { context_pin: 'CTX_VIXEN_39' });
const envJson = ingestLocalObjectEnvelope(path.join(ROOT, 'app/encyclopedia/vixen-estate/corpus-experiment-a-part3.json'), { context_pin: 'CTX_VIXEN_39' });

const esmProbe  = await executeNativeProbe(envEsm, 'bounded_readonly_execution');
const svgProbe  = await executeNativeProbe(envSvg, 'vector_geometry_probe');
const jsonProbe = await executeNativeProbe(envJson, 'json_keyed_lookup');
const svgFlat   = projectToFlatText(envSvg);
const esmFlat   = projectToFlatText(envEsm);

// Bridge tests: (1) valid native bridge, (2) bridge blocked by loss receipt, (3) bridge blocked by context-pin mismatch!
const bridgeEsmOk      = bridgeEnvelopeToInstrument(envEsm, { target_instrument: 'SALON_LOOM', required_capabilities: ['bounded_readonly_execution'], expected_context_pin: 'CTX_VIXEN_39', use_lossy_projection: false });
const bridgeEsmBlocked = bridgeEnvelopeToInstrument(envEsm, { target_instrument: 'SALON_LOOM', required_capabilities: ['bounded_readonly_execution'], expected_context_pin: 'CTX_VIXEN_39', use_lossy_projection: true });
const bridgeCtxFail    = bridgeEnvelopeToInstrument(envEsm, { target_instrument: 'SALON_LOOM', required_capabilities: ['bounded_readonly_execution'], expected_context_pin: 'CTX_VIXEN_32', use_lossy_projection: false });

assert.equal(bridgeEsmOk.bridge_verified, true);
assert.equal(bridgeEsmBlocked.bridge_verified, false);
assert.equal(bridgeEsmBlocked.reason, 'REQUIRED_CAPABILITY_IN_LOSS_RECEIPT');
assert.equal(bridgeCtxFail.bridge_verified, false);
assert.equal(bridgeCtxFail.reason, 'CONTEXT_PIN_MISMATCH');

witnesses.real_local_heterogeneous_objects = {
  epistemic_class: 'WITNESSED_OPERATIVE_CONSEQUENCE',
  esm_vixen_bias_grain: { sha16: envEsm.original_binary_sha256.slice(0, 16), probe: esmProbe, flat_char_retention: esmFlat.loss_receipt.char_retention_ratio, bridge_native: bridgeEsmOk.verdict, bridge_after_flat_loss: bridgeEsmBlocked.reason, bridge_context_mismatch: bridgeCtxFail.reason },
  svg_bias_draft: { sha16: envSvg.original_binary_sha256.slice(0, 16), probe: svgProbe, flat_char_retention: svgFlat.loss_receipt.char_retention_ratio, discarded_layers: svgFlat.loss_receipt.discarded_layers },
  json_shard3: { sha16: envJson.original_binary_sha256.slice(0, 16), probe: jsonProbe }
};

// C. Lawful Reference Introduction (DOI, zero bytes fetched)
const envRef = registerReferenceEnvelope({ uri: 'https://doi.org/10.5281/zenodo.0000000', declared_title: 'Unfetched Zenodo Reference Witness', provider: 'DOI', context_pin: 'CTX_VIXEN_39' });
const bridgeRef = bridgeEnvelopeToInstrument(envRef, { target_instrument: 'BIAS_GRAIN', required_capabilities: ['content_readback'], expected_context_pin: 'CTX_VIXEN_39' });
assert.equal(bridgeRef.bridge_verified, false);
assert.equal(bridgeRef.reason, 'NO_BYTES_ACQUIRED_REFERENCE_ONLY');

witnesses.lawful_reference_only = {
  epistemic_class: 'WITNESSED_OPERATIVE_CONSEQUENCE',
  custody_state: envRef.custody_state,
  body_rights_state: envRef.body_rights_state,
  bridge_attempt: bridgeRef
};

// D. Independently Constructed Unfamiliar Binary Format Witness
const envUnseen = ingestLocalObjectEnvelope(unseenPath, { context_pin: 'CTX_LOCAL_DISPOSABLE' });
const unseenProbeRaw = await executeNativeProbe(envUnseen, 'raw_header_entropy_probe');
const unseenProbeUnknown = await executeNativeProbe(envUnseen, 'unforeseen_native_affordance');
const unseenFlat = projectToFlatText(envUnseen);
const bridgeUnseen = bridgeEnvelopeToInstrument(envUnseen, { target_instrument: 'BIAS_GRAIN', required_capabilities: ['utf8_prose_readback'], expected_context_pin: 'CTX_LOCAL_DISPOSABLE' });

assert.equal(envUnseen.status, 'PROVISIONAL_HOLD');
assert.equal(unseenProbeUnknown.outcome, 'HELD_UNKNOWN_CAPABILITY');
assert.equal(unseenProbeUnknown.preservation_pct, null);
assert.equal(unseenFlat.loss_receipt.status, 'REFUSED_NON_UTF8_BINARY');
assert.equal(bridgeUnseen.bridge_verified, false);
assert.equal(bridgeUnseen.reason, 'UNVERIFIED_PROVISIONAL_OBJECT_GAMMA_NONEMPTY');

witnesses.unforeseen_binary_witness = {
  epistemic_class: 'WITNESSED_OPERATIVE_CONSEQUENCE',
  status: envUnseen.status,
  original_binary_sha256: envUnseen.original_binary_sha256,
  deficit: envUnseen.deficit,
  raw_probe: unseenProbeRaw,
  unknown_capability_probe: unseenProbeUnknown,
  flat_projection_attempt: unseenFlat.loss_receipt,
  bridge_attempt: bridgeUnseen
};

// E. Adversarial Polyglot Falsifier (spoofed extension .txt carrying JSON)
const envSpoof = ingestLocalObjectEnvelope(spoofPath, { context_pin: 'CTX_LOCAL_DISPOSABLE' });
const bridgeSpoof = bridgeEnvelopeToInstrument(envSpoof, { target_instrument: 'JSON_VALIDATOR', required_capabilities: ['json_keyed_lookup'], expected_context_pin: 'CTX_LOCAL_DISPOSABLE' });

assert.equal(envSpoof.status, 'HELD_MODALITY_CONFLICT');
assert.equal(envSpoof.modality_conflict.code, 'DECLARED_VS_SNIFFED_CONFLICT');
assert.equal(bridgeSpoof.bridge_verified, false);
assert.equal(bridgeSpoof.reason, 'DECLARED_VS_SNIFFED_CONFLICT');

witnesses.adversarial_polyglot_falsifier = {
  epistemic_class: 'WITNESSED_OPERATIVE_CONSEQUENCE',
  status: envSpoof.status,
  modality_conflict: envSpoof.modality_conflict,
  bridge_attempt: bridgeSpoof,
  architectural_revision_forced: 'First Edition Envelope lacked declared-vs-sniffed conflict detection; adversarial polyglot forced fail-closed HELD_MODALITY_CONFLICT before any bridge admission.'
};

const receipt = {
  schema: RUNTIME_SCHEMA,
  source_revision: 'ed647bee04f91f9014f79e4aa049e0257247e5eb',
  all_assertions_passed: true,
  witnesses
};

fs.writeFileSync(path.join(BASE, 'second_encounter_operative_receipt.json'), JSON.stringify(receipt, null, 2) + '\n', 'utf8');
console.log('SECOND_ENCOUNTER_OPERATIVE_PASS');
console.log(JSON.stringify(receipt, null, 2));

