/**
 * ◆ SUCCESSOR · Hardened Universal AIx Spec & Copy-Draft Ingestor
 * (`wildfield.same-floor.aix-spec-ingestor/v2`)
 *
 * Security & Fidelity Guarantees (`TSFT-03`, `TSFT-04`):
 *   - Enforces explicit size limits (`MAX_INGEST_BYTES = 512 KB`), JSON depth bounds, and
 *     prototype-pollution rejection (`__proto__`, `constructor`, `prototype`).
 *   - Preserves verbatim source byte custody (`raw_sha256`, `raw_bytes`) independently from
 *     normalized display text and deterministic phason coordinate mapping.
 *   - Literal fidelity: preserves LaTeX (`$$...$$`), `$&`, quotes, Unicode, and math tokens
 *     without stripping `$` or expanding replacement patterns.
 *   - Explicit security boundary declaration: HTML parsing is static regex text extraction
 *     over untrusted strings; it NEVER executes or interprets arbitrary HTML/scripts/remote URLs.
 */
import * as TG from '../tau-gate/index.mjs';
import { analyzeSeedSemantics } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/design-grammar.mjs';
import {
  DEFAULT_EXHIBITION_SPEC,
  REALIZATION_SNAPSHOT_SCHEMA,
  HISTORY_RECEIPT_SCHEMA,
  MAX_SPEC_JSON_BYTES,
  MAX_PLAIN_TEXT_CHARS,
  normalizeExhibitionSpec,
  inspectImportInput
} from './exhibition-spec.mjs';

export const AIX_INGESTOR_SCHEMA = 'wildfield.same-floor.aix-spec-ingestor/v2';
export const MAX_INGEST_BYTES = MAX_SPEC_JSON_BYTES;

const CLUSTER_TO_OPTIC = Object.freeze({
  phasonic: 'PHI_QUASI',
  spatial: 'FOLD_SEAM',
  relational: 'HOLONOMY',
  institutional: 'CONTROL_PLANES',
  performative: 'GRADIENT_CAUSTIC',
  reparative: 'COUTURE_111',
  dialectical: 'TWIN_WORLD',
  temporal: 'FIVE_CLOCKS',
  machinery: 'FOURIER',
  textual: 'D3_MOIRE'
});

function utf8ByteLen(s) {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s).length;
  return Buffer.byteLength(s, 'utf8');
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–');
}

/**
 * Static regex-based text extraction from an HTML draft (`TSFT-04`).
 * NOT a general-purpose HTML execution or sandboxed DOM environment: strips active tags
 * and extracts plain strings only, never evaluating markup, styles, scripts, or external URIs.
 */
export function extractFromRenderedHtml(htmlText) {
  const raw = String(htmlText || '');
  const withoutScripts = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<foreignObject\b[^>]*>[\s\S]*?<\/foreignObject>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const pickTag = (tag) => {
    const m = withoutScripts.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return m ? decodeEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() : '';
  };

  const title = (pickTag('h1') || pickTag('title') || 'Untitled Rendered Draft').slice(0, 96);
  const sections = [];
  const headingRe = /<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = headingRe.exec(withoutScripts)) && sections.length < 12) {
    const heading = decodeEntities(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (heading && heading !== title) sections.push({ heading: heading.slice(0, 96), excerpt: '' });
  }

  const paras = [];
  const pRe = /<(?:p|li|blockquote)[^>]*>([\s\S]*?)<\/(?:p|li|blockquote)>/gi;
  while ((m = pRe.exec(withoutScripts)) && paras.length < 40) {
    const t = decodeEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (t.length >= 16) paras.push(t);
  }
  sections.forEach((sec, idx) => { sec.excerpt = (paras[idx + 1] || paras[idx] || '').slice(0, 220); });

  const plainText = decodeEntities(withoutScripts.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_PLAIN_TEXT_CHARS);

  return {
    detectedFormat: 'RENDERED_HTML_COPY_DRAFT',
    title,
    subtitle: (paras[0]?.slice(0, 140)) || 'Transfigured from rendered HTML copy draft',
    sections,
    plainText
  };
}

/**
 * Parses a Markdown or plain-text written specification literally (`TSFT-03`:
 * preserves `$$`, `$&`, LaTeX delimiters, quotes, and Unicode inside titles!).
 */
export function extractFromWrittenSpec(text) {
  const normalized = String(text || '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  let title = '';
  let subtitle = '';
  const sections = [];
  let curSec = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const h1 = line.match(/^#\s+(.+)/);
    const h2 = line.match(/^#{2,3}\s+(.+)/);
    if (h1 && !title) {
      title = h1[1].trim().slice(0, 96);
    } else if (h2) {
      curSec = { heading: h2[1].trim().slice(0, 96), excerpt: '' };
      sections.push(curSec);
    } else if (!subtitle && !line.startsWith('```') && !line.startsWith('|') && line.length > 10) {
      subtitle = line.replace(/^>\s*/, '').trim().slice(0, 140);
      if (!title) title = subtitle.split(/[.!?—]/)[0].trim().slice(0, 96);
    } else if (curSec && !curSec.excerpt && !line.startsWith('```') && line.length > 8) {
      curSec.excerpt = line.replace(/^[-*]\s+/, '').trim().slice(0, 220);
    }
  }

  return {
    detectedFormat: 'WRITTEN_SPEC_PROSE',
    title: title || 'Untitled Written Specification',
    subtitle: subtitle || 'Compiled from written specification prose',
    sections,
    plainText: normalized.trim().slice(0, MAX_PLAIN_TEXT_CHARS)
  };
}

export function deriveGeometryFromText(text) {
  const clean = String(text || '').trim();
  const digest = TG.sha256Hex(clean || 'EMPTY_SPEC');
  const h0 = parseInt(digest.slice(0, 8), 16) / 0xffffffff;
  const h1 = parseInt(digest.slice(8, 16), 16) / 0xffffffff;
  const h2 = parseInt(digest.slice(16, 24), 16) / 0xffffffff;

  const angle = h0 * Math.PI * 2;
  const radius = 0.22 + h1 * 0.88; // strictly inside certified 1.53 Parseval domain
  const sigmaActual = [+(radius * Math.cos(angle)).toFixed(4), +(radius * Math.sin(angle)).toFixed(4)];

  const sem = analyzeSeedSemantics(clean);
  let bestCluster = 'performative', bestCount = 0;
  for (const [k, hits] of Object.entries(sem.detected_clusters || {})) {
    if (Array.isArray(hits) && hits.length > bestCount) {
      bestCount = hits.length;
      bestCluster = k;
    }
  }
  const optic = CLUSTER_TO_OPTIC[bestCluster] || 'GRADIENT_CAUSTIC';

  return {
    digest,
    sigmaActual,
    dominantCluster: bestCluster,
    optic,
    wordCount: sem.word_count || 0,
    salientKeywords: (sem.salient_keywords || []).slice(0, 10),
    phasonic: {
      gamma: +(0.42 + h2 * 0.95).toFixed(2),
      phaseOffset: +h0.toFixed(3)
    }
  };
}

/**
 * Hardened Universal AIx Compiler (`TSFT-03`, `TSFT-04`):
 * Accepts a JSON spec object/string, a Markdown/plain written spec, or a rendered HTML copy draft,
 * plus optional `compareTo` earlier draft. Rejects oversized inputs and prototype pollution.
 */
export function compileFromInput(input, { compareTo = null, compareLabel = 'Earlier Draft' } = {}) {
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    const meta = inspectImportInput(input);
    const spec = normalizeExhibitionSpec(input);
    const wrappedSpec = meta.isRealizationRestore
      ? {
          schema: REALIZATION_SNAPSHOT_SCHEMA,
          title: spec.title,
          subtitle: spec.subtitle,
          glyph: spec.glyph,
          register: spec.register,
          floor: spec.floor,
          roomsState: spec.roomsState,
          rooms: spec.rooms,
          ...(spec.sourceDraft ? { sourceDraft: spec.sourceDraft } : {}),
          ...(meta.declaredIdentities ? { identities: meta.declaredIdentities } : {}),
          empirical_credit: 0
        }
      : spec;
    return {
      schema: AIX_INGESTOR_SCHEMA,
      detectedFormat: 'JSON_EXHIBITION_SPEC',
      sourceKind: meta.sourceKind,
      spec: wrappedSpec,
      normalizedSpec: spec,
      sourceDraft: spec.sourceDraft || null
    };
  }

  const rawOriginal = String(input ?? '');
  const rawBytes = utf8ByteLen(rawOriginal);
  if (rawBytes > MAX_INGEST_BYTES) {
    throw new RangeError(`INGEST_INPUT_TOO_LARGE:${rawBytes}_BYTES_MAX_${MAX_INGEST_BYTES}`);
  }
  const str = rawOriginal.trim();
  if (!str) {
    return {
      schema: AIX_INGESTOR_SCHEMA,
      detectedFormat: 'DEFAULT_FALLBACK',
      spec: normalizeExhibitionSpec(DEFAULT_EXHIBITION_SPEC),
      sourceDraft: null
    };
  }

  // 1. Check JSON Exhibition Spec (strict parse + prototype pollution guard)
  if (str.startsWith('{') && str.endsWith('}')) {
    let parsed;
    try {
      parsed = JSON.parse(str);
    } catch {
      parsed = null;
    }
    if (parsed && typeof parsed === 'object') {
      const meta = inspectImportInput(parsed);
      const spec = normalizeExhibitionSpec(parsed);
      const wrappedSpec = meta.isRealizationRestore
        ? {
            schema: REALIZATION_SNAPSHOT_SCHEMA,
            title: spec.title,
            subtitle: spec.subtitle,
            glyph: spec.glyph,
            register: spec.register,
            floor: spec.floor,
            roomsState: spec.roomsState,
            rooms: spec.rooms,
            ...(spec.sourceDraft ? { sourceDraft: spec.sourceDraft } : {}),
            ...(meta.declaredIdentities ? { identities: meta.declaredIdentities } : {}),
            empirical_credit: 0
          }
        : spec;
      return {
        schema: AIX_INGESTOR_SCHEMA,
        detectedFormat: 'JSON_EXHIBITION_SPEC',
        sourceKind: meta.sourceKind,
        spec: wrappedSpec,
        normalizedSpec: spec,
        sourceDraft: spec.sourceDraft || null
      };
    }
  }

  // 2. Detect rendered HTML copy draft vs written prose/Markdown spec
  const looksHtml = /<(?:!doctype|html|head|body|main|section|article|div|h1|h2|p|script)\b/i.test(str);
  const extracted = looksHtml ? extractFromRenderedHtml(str) : extractFromWrittenSpec(str);
  const rawCustodySha = TG.sha256Hex(rawOriginal);
  const geom = deriveGeometryFromText(extracted.plainText);

  let compareInfo = null;
  if (compareTo && String(compareTo).trim()) {
    const cOriginal = String(compareTo);
    const cBytes = utf8ByteLen(cOriginal);
    if (cBytes > MAX_INGEST_BYTES) {
      throw new RangeError(`COMPARE_INPUT_TOO_LARGE:${cBytes}_BYTES_MAX_${MAX_INGEST_BYTES}`);
    }
    const cStr = cOriginal.trim();
    const cHtml = /<(?:!doctype|html|head|body|main|section|article|div|h1|h2|p|script)\b/i.test(cStr);
    const cExt = cHtml ? extractFromRenderedHtml(cStr) : extractFromWrittenSpec(cStr);
    const cGeom = deriveGeometryFromText(cExt.plainText);
    const cCustodySha = TG.sha256Hex(cOriginal);
    compareInfo = {
      label: cExt.title || compareLabel,
      detectedFormat: cExt.detectedFormat,
      plainText: cExt.plainText,
      digest: cGeom.digest,
      sigmaActual: cGeom.sigmaActual,
      wordCount: cGeom.wordCount,
      exactTextMatch: cGeom.digest === geom.digest,
      sourceCustody: {
        raw_sha256: cCustodySha,
        raw_bytes: cBytes,
        detected_format: cExt.detectedFormat
      }
    };
  }

  const rooms = DEFAULT_EXHIBITION_SPEC.rooms.map((baseRoom, idx) => {
    const sec = extracted.sections[idx];
    return sec
      ? { ...baseRoom, subtitle: `${baseRoom.subtitle} · “${sec.heading.slice(0, 42)}”` }
      : { ...baseRoom };
  });

  const sourceDraft = {
    schema: AIX_INGESTOR_SCHEMA,
    detectedFormat: extracted.detectedFormat,
    title: extracted.title,
    subtitle: extracted.subtitle,
    digest: geom.digest,
    dominantCluster: geom.dominantCluster,
    optic: geom.optic,
    wordCount: geom.wordCount,
    salientKeywords: geom.salientKeywords,
    phasonic: geom.phasonic,
    sections: extracted.sections.slice(0, 7),
    plainText: extracted.plainText,
    sourceCustody: {
      raw_sha256: rawCustodySha,
      raw_bytes: rawBytes,
      detected_format: extracted.detectedFormat,
      extraction_boundary: 'STATIC_REGEX_TEXT_EXTRACTION_NOT_HTML_SANDBOX'
    },
    compare: compareInfo
  };

  const spec = normalizeExhibitionSpec({
    ...DEFAULT_EXHIBITION_SPEC,
    title: extracted.title,
    subtitle: extracted.subtitle,
    floor: {
      ...DEFAULT_EXHIBITION_SPEC.floor,
      initialSigmaActual: geom.sigmaActual,
      underlightOptic: geom.optic
    },
    rooms,
    sourceDraft
  });

  return {
    schema: AIX_INGESTOR_SCHEMA,
    detectedFormat: extracted.detectedFormat,
    spec,
    sourceDraft: spec.sourceDraft
  };
}

export const AIX_DRAFT_EXAMPLES = Object.freeze({
  writtenSpec: `# Nocturne for Five Cut Planes\n\n> A spatial specification for an observatory where identical architectural rooms retain distinct acoustic and temporal scars across return passages.\n\n## Entry & Threshold\nVisitors cross a calibrated brass meridian before encountering any named taxonomy; consequence precedes ontology.\n\n## The Singular Hinge\nAt zero phason offset, ten admissible limit rooms meet one threshold alongside two impossible rooms: over-tiled overlap and fractured void.\n\n## Optical Underlight\nContinuous triangular and golden quasiperiodic caustics refract through mineral-glass prisms without claiming physical energy conservation.\n\n## Bilateral Seam\nEarlier specification drafts and revised copy face each other across a signed boundary where lexical matches weave gold bridges.\n\n## Proof Against Float\nExact algebraic arithmetic refuses silent truncation where floating-point conditioning collapses.\n\n## Stillness Without Penalty\nEntering compositional rest freezes ambient drift while keeping every coordinate, scar, and proof open to inspection.`,

  renderedHtml: `<!DOCTYPE html>\n<html><head><title>Glass Pavilion Copy Draft v2</title></head><body>\n  <h1>Glass Pavilion — Revised Copy Draft</h1>\n  <p>A calm architectural landing draft describing a pavilion built from cut-and-project mineral glass, bilateral seams, and non-erased visitor trails.</p>\n  <h2>Spatial Premise</h2>\n  <p>Every returning guest meets the exact same geometry certified by hash, yet the stone hinges preserve every passage in glowing verdigris veins.</p>\n  <h2>Impossible Rooms</h2>\n  <p>Boundary ties are named honestly rather than guessed: symmetric inclusion overlaps into crimson stars while symmetric exclusion opens windows into raw caustic light.</p>\n  <h2>Rest Protocol</h2>\n  <p>Motion may cease at any moment without closing inquiry or erasing recorded history.</p>\n</body></html>`,

  earlierHtmlDraft: `<!DOCTYPE html>\n<html><head><title>Glass Pavilion Copy Draft v1</title></head><body>\n  <h1>Glass Pavilion — Earlier Draft v1</h1>\n  <p>An early landing copy draft for a pavilion made of mineral glass, symmetric boundaries, and visitor pathways that reset after each loop.</p>\n  <h2>Spatial Premise</h2>\n  <p>Returning guests see an identical floor plan, though earlier drafts omitted verdigris veins and bilateral lexical seams.</p>\n  <h2>Boundary Behavior</h2>\n  <p>Boundary ties were previously rounded by floating-point thresholds rather than exact algebraic proofs.</p>\n</body></html>`
});
