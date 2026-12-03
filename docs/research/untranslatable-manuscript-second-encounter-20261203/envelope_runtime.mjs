/**
 * TD613 Wild Field x Operahouse — Disposable Operative Acquisition Environment
 * Second Encounter: The Manuscript Must Become Operative
 *
 * Authority ceiling: DISPOSABLE_EXPERIMENTAL_RUNTIME
 * - Zero canonical corpus mutation
 * - Zero network egress (lawful reference registration only)
 * - Zero invented preservation percentages for unknown capabilities
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';

export const RUNTIME_SCHEMA = 'td613.untranslatable.operative-envelope-runtime/v0.2';

export function sha256Buf(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function byteEntropy(buf) {
  if (!buf.length) return 0;
  const counts = new Uint32Array(256);
  for (let i = 0; i < buf.length; i++) counts[buf[i]]++;
  let h = 0;
  for (let i = 0; i < 256; i++) {
    if (!counts[i]) continue;
    const p = counts[i] / buf.length;
    h -= p * Math.log2(p);
  }
  return +h.toFixed(4);
}

/**
 * Independent magic-byte & structural sniffer (never trusts filename extension alone).
 */
export function sniffBytes(buf) {
  const headHex = buf.subarray(0, 16).toString('hex');
  // Check for NUL bytes / non-UTF8 binary
  let nulCount = 0;
  for (let i = 0; i < Math.min(buf.length, 4096); i++) {
    if (buf[i] === 0) nulCount++;
  }
  if (buf.subarray(0, 5).toString('ascii') === 'TD613' && nulCount > 0) {
    return { sniffed_kind: 'UNREGISTERED_BINARY', magic: headHex.slice(0, 16), is_utf8_text: false, entropy_bits_per_byte: byteEntropy(buf) };
  }
  if (buf.subarray(0, 4).toString('ascii') === '%PDF') {
    return { sniffed_kind: 'PDF_BINARY', magic: '25504446', is_utf8_text: false, entropy_bits_per_byte: byteEntropy(buf) };
  }
  if (nulCount > 0) {
    return { sniffed_kind: 'UNREGISTERED_BINARY', magic: headHex.slice(0, 16), is_utf8_text: false, entropy_bits_per_byte: byteEntropy(buf) };
  }
  const text = buf.toString('utf8');
  const trimmed = text.trimStart();
  if (trimmed.startsWith('<svg') || (trimmed.startsWith('<?xml') && text.includes('<svg'))) {
    return { sniffed_kind: 'SVG_XML', magic: 'text/svg+xml', is_utf8_text: true, entropy_bits_per_byte: byteEntropy(buf) };
  }
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON.parse(text);
      return { sniffed_kind: 'JSON_DATA', magic: 'application/json', is_utf8_text: true, entropy_bits_per_byte: byteEntropy(buf) };
    } catch (_) { /* fall through */ }
  }
  if (/^\s*(import\s+|export\s+(const|function|class|default)\b)/m.test(text)) {
    return { sniffed_kind: 'JAVASCRIPT_ESM', magic: 'text/javascript', is_utf8_text: true, entropy_bits_per_byte: byteEntropy(buf) };
  }
  if (/^#{1,6}\s+/m.test(text) || /```[\s\S]*?```/.test(text)) {
    return { sniffed_kind: 'MARKDOWN_COMPOUND', magic: 'text/markdown', is_utf8_text: true, entropy_bits_per_byte: byteEntropy(buf) };
  }
  return { sniffed_kind: 'PLAIN_TEXT', magic: 'text/plain', is_utf8_text: true, entropy_bits_per_byte: byteEntropy(buf) };
}

function expectedKindFromExt(filename) {
  const ext = path.extname(filename || '').toLowerCase();
  if (ext === '.md') return 'MARKDOWN_COMPOUND';
  if (ext === '.txt') return 'PLAIN_TEXT';
  if (ext === '.mjs' || ext === '.js') return 'JAVASCRIPT_ESM';
  if (ext === '.svg') return 'SVG_XML';
  if (ext === '.json') return 'JSON_DATA';
  if (ext === '.pdf') return 'PDF_BINARY';
  return 'UNKNOWN_EXTENSION';
}

/**
 * Ingest a lawful reference (URL/DOI) WITHOUT fetching bytes.
 */
export function registerReferenceEnvelope({ uri, declared_title = null, provider = 'DOI', context_pin = 'CTX_LOCAL_DISPOSABLE' }) {
  return {
    schema: 'td613.operahouse.envelope/v0.2',
    envelope_id: 'env_ref_' + sha256Buf(Buffer.from(uri, 'utf8')).slice(0, 12),
    custody_state: 'REFERENCE_REGISTERED_ONLY',
    body_rights_state: 'HELD_RIGHTS_AND_SOURCE_READBACK',
    canonical_work_id: null,
    original_binary_sha256: null,
    byte_length: 0,
    uri,
    declared_title,
    provider,
    context_pin,
    status: 'HELD_NO_BYTES_ACQUIRED',
    layers: [],
    capabilities: [
      { id: 'reference_citation_addressing', state: 'WITNESSED', detail: 'URI recorded without network egress' },
      { id: 'content_readback', state: 'HELD_UNKNOWN', detail: 'Bytes not acquired; requires lawful provider lane', preservation_pct: null }
    ],
    loss_receipts: [],
    pedagogue_notice: {
      NOW: `Reference ${uri} registered locally; zero bytes fetched and zero corpus write occurred.`,
      WHY: 'Introducing a reference is distinct from acquiring content or admitting it into a corpus.',
      EXACT: 'Inspect public metadata · Authorize lawful provider Sync V2 lane · or Rest/Exit without penalty.'
    }
  };
}

/**
 * Ingest local bytes into an Affordance-Indexed Operahouse Envelope.
 * Never trusts filename extension alone; surfaces multi-layer structure and conflicts.
 */
export function ingestLocalObjectEnvelope(filePath, { context_pin = 'CTX_LOCAL_DISPOSABLE', declared_mime = null } = {}) {
  const buf = fs.readFileSync(filePath);
  const sha = sha256Buf(buf);
  const filename = path.basename(filePath);
  const declaredKind = expectedKindFromExt(filename);
  const sniff = sniffBytes(buf);

  const conflict = declaredKind !== 'UNKNOWN_EXTENSION' && declaredKind !== sniff.sniffed_kind
    ? { code: 'DECLARED_VS_SNIFFED_CONFLICT', declared_kind: declaredKind, sniffed_kind: sniff.sniffed_kind }
    : null;

  const layers = [];
  const capabilities = [
    { id: 'immutable_byte_custody', state: 'WITNESSED', detail: `sha256:${sha.slice(0, 16)} (${buf.length} bytes)` }
  ];

  let status = 'ENVELOPE_ACTIVE';
  let deficit = null;

  if (sniff.sniffed_kind === 'UNREGISTERED_BINARY') {
    status = 'PROVISIONAL_HOLD';
    deficit = {
      code: 'DEFICIT_DETECTED_UNREGISTERED_FORMAT',
      magic_hex: sniff.magic,
      entropy_bits_per_byte: sniff.entropy_bits_per_byte,
      reason: 'No registered structural adapter matches sniffed binary magic header.'
    };
    layers.push({ layer_id: 'RAW_BINARY_BYTES', byte_length: buf.length, inspected: true });
    capabilities.push(
      { id: 'raw_header_entropy_probe', state: 'EXECUTED', detail: `magic=0x${sniff.magic}, H=${sniff.entropy_bits_per_byte} bits/byte` },
      { id: 'unforeseen_native_affordance', state: 'HELD_UNKNOWN', detail: 'Unknown capability cannot be enumerated or assigned an invented preservation percentage.', preservation_pct: null }
    );
  } else {
    const text = buf.toString('utf8');
    if (sniff.sniffed_kind === 'MARKDOWN_COMPOUND' || sniff.sniffed_kind === 'PLAIN_TEXT') {
      const headings = [...text.matchAll(/^#{1,6}\s+.+$/gm)];
      const codeFences = [...text.matchAll(/```(\w*)\r?\n([\s\S]*?)```/g)];
      const mathSpans = [...text.matchAll(/\$\$[\s\S]*?\$\$|(?<!\$)\$(?!\$)[^\$\n]+?(?<!\$)\$(?!\$)/g)];
      layers.push({ layer_id: 'UTF8_PROSE_LAYER', chars: text.length });
      if (headings.length) layers.push({ layer_id: 'HEADING_HIERARCHY_LAYER', count: headings.length });
      if (codeFences.length) layers.push({ layer_id: 'CODE_FENCE_LAYER', count: codeFences.length, chars: codeFences.reduce((s, m) => s + m[0].length, 0), languages: [...new Set(codeFences.map(m => m[1] || 'plain'))] });
      if (mathSpans.length) layers.push({ layer_id: 'MATH_NOTATION_LAYER', count: mathSpans.length });

      capabilities.push({ id: 'utf8_prose_readback', state: 'AVAILABLE', detail: `${text.length} chars` });
      if (headings.length) capabilities.push({ id: 'heading_tree_navigation', state: 'AVAILABLE', detail: `${headings.length} headings` });
      if (codeFences.length) capabilities.push({ id: 'code_block_isolation', state: 'AVAILABLE', detail: `${codeFences.length} fenced blocks` });
      if (mathSpans.length) capabilities.push({ id: 'math_span_extraction', state: 'AVAILABLE', detail: `${mathSpans.length} math spans` });
    } else if (sniff.sniffed_kind === 'JAVASCRIPT_ESM') {
      const exportsFound = [...text.matchAll(/export\s+(?:const|function|class)\s+([A-Za-z0-9_$]+)/g)].map(m => m[1]);
      layers.push({ layer_id: 'ESM_SOURCE_TEXT', chars: text.length });
      layers.push({ layer_id: 'EXECUTABLE_EXPORT_SURFACE', exports: exportsFound });
      capabilities.push(
        { id: 'source_text_inspection', state: 'AVAILABLE', detail: `${text.length} chars` },
        { id: 'bounded_readonly_execution', state: 'AVAILABLE', detail: `exports: [${exportsFound.join(', ')}]` }
      );
    } else if (sniff.sniffed_kind === 'SVG_XML') {
      const viewBox = (text.match(/viewBox="([^"]+)"/) || [])[1] || null;
      const paths = (text.match(/<path\b/g) || []).length;
      const lines = (text.match(/<line\b/g) || []).length;
      const hasScript = /<script\b/i.test(text);
      layers.push({ layer_id: 'SVG_VECTOR_GEOMETRY', viewBox, path_count: paths, line_count: lines });
      if (hasScript) layers.push({ layer_id: 'EMBEDDED_SCRIPT_SURFACE', risk: 'ISOLATION_REQUIRED' });
      capabilities.push(
        { id: 'vector_geometry_probe', state: 'AVAILABLE', detail: `viewBox=${viewBox}, paths=${paths}, lines=${lines}` },
        { id: 'svg_text_nodes_only', state: 'AVAILABLE', detail: 'Lossy text-only extraction' }
      );
    } else if (sniff.sniffed_kind === 'JSON_DATA') {
      const parsed = JSON.parse(text);
      const topKeys = Array.isArray(parsed) ? ['<array:' + parsed.length + '>'] : Object.keys(parsed);
      layers.push({ layer_id: 'JSON_TYPED_SCHEMA', top_keys: topKeys });
      capabilities.push(
        { id: 'json_keyed_lookup', state: 'AVAILABLE', detail: `${topKeys.length} top-level keys` },
        { id: 'json_schema_integrity', state: 'AVAILABLE', detail: `schema=${parsed.schema || 'undeclared'}` }
      );
    }
  }

  if (conflict) {
    status = 'HELD_MODALITY_CONFLICT';
  }

  return {
    schema: 'td613.operahouse.envelope/v0.2',
    envelope_id: 'env_' + sha.slice(0, 12),
    filename,
    original_binary_sha256: sha,
    byte_length: buf.length,
    declared_mime,
    declared_kind: declaredKind,
    sniffed: sniff,
    modality_conflict: conflict,
    context_pin,
    status,
    deficit,
    layers,
    capabilities,
    loss_receipts: [],
    _raw_path: filePath
  };
}

/**
 * Execute a REAL bounded native probe on an Envelope and promote capability state
 * from AVAILABLE -> EXECUTED -> WITNESSED.
 */
export async function executeNativeProbe(env, probeId) {
  const cap = env.capabilities.find(c => c.id === probeId);
  if (!cap) {
    return { probe_id: probeId, outcome: 'HELD_CAPABILITY_ABSENT', witnessed: false };
  }
  if (cap.state === 'HELD_UNKNOWN') {
    return { probe_id: probeId, outcome: 'HELD_UNKNOWN_CAPABILITY', witnessed: false, preservation_pct: null };
  }
  const buf = fs.readFileSync(env._raw_path);
  const text = env.sniffed.is_utf8_text ? buf.toString('utf8') : null;

  if (probeId === 'code_block_isolation' && text) {
    const blocks = [...text.matchAll(/```(\w*)\r?\n([\s\S]*?)```/g)].map(m => ({ lang: m[1] || 'plain', code: m[2] }));
    // Execute a pure JS snippet inside an isolated Node vm context if a js block exists
    let vmWitness = null;
    const jsBlock = blocks.find(b => b.lang === 'js' || b.lang === 'javascript');
    if (jsBlock) {
      const sandbox = { result: null };
      vm.runInNewContext(jsBlock.code, sandbox, { timeout: 100 });
      vmWitness = sandbox.result;
    }
    cap.state = 'WITNESSED';
    return { probe_id: probeId, outcome: 'WITNESSED', block_count: blocks.length, isolated_vm_result: vmWitness };
  }

  if (probeId === 'vector_geometry_probe' && text) {
    const viewBox = (text.match(/viewBox="([^"]+)"/) || [])[1] || null;
    const pathMatches = [...text.matchAll(/<path[^>]*d="([^"]+)"/g)];
    const textOnlyChars = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length;
    cap.state = 'WITNESSED';
    return { probe_id: probeId, outcome: 'WITNESSED', viewBox, path_count: pathMatches.length, flat_text_chars_surviving: textOnlyChars, raw_svg_bytes: buf.length };
  }

  if (probeId === 'json_keyed_lookup' && text) {
    const obj = JSON.parse(text);
    const sourceCount = obj.sources ? Object.keys(obj.sources).length : 0;
    cap.state = 'WITNESSED';
    return { probe_id: probeId, outcome: 'WITNESSED', schema: obj.schema || null, source_record_count: sourceCount };
  }

  if (probeId === 'bounded_readonly_execution') {
    // Dynamically import read-only ESM and verify exported contract without mutating anything
    const mod = await import('file:///' + env._raw_path.replace(/\\/g, '/'));
    const contract = mod.BIAS_GRAIN_CONTRACT || null;
    cap.state = 'WITNESSED';
    return { probe_id: probeId, outcome: 'WITNESSED', export_keys: Object.keys(mod), contract_schema: contract?.schema || null };
  }

  if (probeId === 'raw_header_entropy_probe') {
    cap.state = 'WITNESSED';
    return { probe_id: probeId, outcome: 'WITNESSED_RAW_BYTES_ONLY', magic_hex: env.sniffed.magic, entropy: env.sniffed.entropy_bits_per_byte, semantic_affordances_discovered: false };
  }

  cap.state = 'EXECUTED';
  return { probe_id: probeId, outcome: 'EXECUTED' };
}

/**
 * Apply a lossy flat-text projection and attach an honest, measured LOSS RECEIPT.
 */
export function projectToFlatText(env) {
  if (!env.sniffed.is_utf8_text) {
    const receipt = {
      projection: 'FLAT_TEXT_UTF8',
      status: 'REFUSED_NON_UTF8_BINARY',
      discarded_layers: env.layers.map(l => l.layer_id),
      discarded_capabilities: env.capabilities.filter(c => c.id !== 'immutable_byte_custody').map(c => c.id)
    };
    env.loss_receipts.push(receipt);
    return { projected_text: null, loss_receipt: receipt };
  }
  const raw = fs.readFileSync(env._raw_path, 'utf8');
  const flat = raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\$\$[\s\S]*?\$\$|(?<!\$)\$(?!\$)[^\$\n]+?(?<!\$)\$(?!\$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const discardedLayers = env.layers.filter(l => l.layer_id !== 'UTF8_PROSE_LAYER').map(l => l.layer_id);
  const discardedCaps = env.capabilities
    .filter(c => !['immutable_byte_custody', 'utf8_prose_readback', 'svg_text_nodes_only'].includes(c.id))
    .map(c => c.id);

  const receipt = {
    projection: 'FLAT_TEXT_UTF8',
    status: 'LOSSY_PROJECTION_COMPLETED',
    source_sha256: env.original_binary_sha256,
    projected_sha256: sha256Buf(Buffer.from(flat, 'utf8')),
    raw_chars: raw.length,
    projected_chars: flat.length,
    char_retention_ratio: raw.length ? +(flat.length / raw.length).toFixed(4) : 0,
    discarded_layers: discardedLayers,
    discarded_capabilities: discardedCaps
  };
  env.loss_receipts.push(receipt);
  return { projected_text: flat, loss_receipt: receipt };
}

/**
 * Typed Cross-Instrument Bridge Protocol (directed, context-pinned, fail-closed).
 */
export function bridgeEnvelopeToInstrument(env, { target_instrument, required_capabilities = [], expected_context_pin, use_lossy_projection = false }) {
  if (env.status === 'HELD_NO_BYTES_ACQUIRED') {
    return { bridge_verified: false, verdict: 'HOLD_CROSS_INSTRUMENT_BRIDGE_FAILED', reason: 'NO_BYTES_ACQUIRED_REFERENCE_ONLY', target_instrument };
  }
  if (env.modality_conflict) {
    return { bridge_verified: false, verdict: 'HOLD_CROSS_INSTRUMENT_BRIDGE_FAILED', reason: 'DECLARED_VS_SNIFFED_CONFLICT', conflict: env.modality_conflict, target_instrument };
  }
  if (env.status === 'PROVISIONAL_HOLD') {
    return { bridge_verified: false, verdict: 'HOLD_CROSS_INSTRUMENT_BRIDGE_FAILED', reason: 'UNVERIFIED_PROVISIONAL_OBJECT_GAMMA_NONEMPTY', target_instrument };
  }
  if (env.context_pin !== expected_context_pin) {
    return { bridge_verified: false, verdict: 'HOLD_CROSS_INSTRUMENT_BRIDGE_FAILED', reason: 'CONTEXT_PIN_MISMATCH', envelope_pin: env.context_pin, expected_context_pin, target_instrument };
  }
  if (use_lossy_projection) {
    const latestLoss = env.loss_receipts[env.loss_receipts.length - 1];
    if (latestLoss) {
      const blocked = required_capabilities.filter(rc => latestLoss.discarded_capabilities.includes(rc));
      if (blocked.length) {
        return { bridge_verified: false, verdict: 'HOLD_CROSS_INSTRUMENT_BRIDGE_FAILED', reason: 'REQUIRED_CAPABILITY_IN_LOSS_RECEIPT', blocked_capabilities: blocked, target_instrument };
      }
    }
  }
  const availableIds = new Set(env.capabilities.filter(c => c.state !== 'HELD_UNKNOWN').map(c => c.id));
  const missing = required_capabilities.filter(rc => !availableIds.has(rc));
  if (missing.length) {
    return { bridge_verified: false, verdict: 'HOLD_CROSS_INSTRUMENT_BRIDGE_FAILED', reason: 'MISSING_REQUIRED_CAPABILITY', missing_capabilities: missing, target_instrument };
  }
  return {
    bridge_verified: true,
    verdict: 'BRIDGE_ADMITTED_BOUNDED',
    target_instrument,
    context_pin: env.context_pin,
    source_sha256: env.original_binary_sha256,
    admitted_capabilities: required_capabilities
  };
}
