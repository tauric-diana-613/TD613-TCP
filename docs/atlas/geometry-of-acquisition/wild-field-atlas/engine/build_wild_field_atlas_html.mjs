/**
 * Compiles the self-contained, 100% offline standalone interactive HTML research instrument:
 *   Wild_Field_Geometry_of_Acquisition_Atlas.html
 *
 * Embeds verbatim:
 *   - atlas_math_runtime.mjs (stripped of export keywords for clean inline IIFE/module execution)
 *   - atlas_estate_data.mjs
 *   - Machine-readable <script id="ATLAS_BOOTSTRAP_INDEX" type="application/json">
 *   - Complete Observatory UI across all 7 rooms + Portable Investigation Packet Drawer
 * Zero external requests, zero CDN fonts, strict Zero Purple Law, keyboard + reduced-motion support.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATLAS_METADATA, CARTOGRAPHY_NODES, COUNTEREXAMPLE_CABINET, UNTRAVELED_TERRITORIES, COMPARATIVE_PAIRINGS } from './atlas_estate_data.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const mathRaw = fs.readFileSync(path.join(HERE, 'atlas_math_runtime.mjs'), 'utf8')
  .replace(/^export\s+/gm, '');
const dataRaw = fs.readFileSync(path.join(HERE, 'atlas_estate_data.mjs'), 'utf8')
  .replace(/^export\s+/gm, '');

const bootstrapIndex = {
  schema: 'td613.wild-field-atlas.discovery-index/v1',
  edition_id: ATLAS_METADATA.edition_id,
  title: ATLAS_METADATA.title,
  namespace: ATLAS_METADATA.namespace,
  human_operator: ATLAS_METADATA.human_operator,
  commissioning_intelligence: ATLAS_METADATA.commissioning_intelligence,
  authoring_intelligence: ATLAS_METADATA.authoring_intelligence,
  offline_standalone: true,
  external_network_dependencies: [],
  resting_engineering_milestones: ATLAS_METADATA.resting_engineering_milestones,
  immutable_historical_modules_sha256: ATLAS_METADATA.preserved_exploratory_digests,
  preserved_genuine_falsifications: { HXC1_4: false, HP2C_1: false },
  preserved_open_successor_findings: ['OBJ-01', 'OBJ-02'],
  executable_rooms: [
    'room-entry (Three-Encounter Orientation & Bootstrap)',
    'room-cartography (20-node, 32-edge, 4-geometry Interactive Cartography)',
    'room-chambers (Chambers A-F Live BigInt Q & Float64 Engines)',
    'room-workbench (6 Executable Cross-Chamber Comparative Compositions + Free Proposition Bench)',
    'room-cabinet (14-Entry Executable Counterexample Cabinet + Custom Prober)',
    'room-horizons (8 Untraveled Territories T1-T8 + Candid Intellectual Retrospective)',
    'room-inheritance (10-Req Vixen Rubric + 8-Class Transfer Atlas Beyond Vixen)'
  ],
  governing_assumptions: [
    'Finite-dimensional linear/rational observation operators y = M x + eps with strictly SPD Gaussian/second-moment noise covariance Sigma > 0.',
    'Exact algebraic & exact BLUE variance proofs over BigInt Q within declared active-block and bit-length budgets; explicit fail-closed budget refusal beyond capacity.',
    'Lossless typed mathematical scalar JSON codec (td613.acquisition-geometry.math-scalar/v1); zero raw Infinity/NaN.',
    'Synthetic observation covariance NEVER automatically corresponds to literary, social, epistemic, or institutional relationships.'
  ],
  jurisdiction_and_authority: ATLAS_METADATA.authority,
  counts: {
    cartography_nodes: CARTOGRAPHY_NODES.length,
    counterexample_cabinet_entries: COUNTEREXAMPLE_CABINET.length,
    comparative_executable_pairings: COMPARATIVE_PAIRINGS.length,
    untraveled_territories: UNTRAVELED_TERRITORIES.length
  },
  how_to_preserve_new_finding: 'Use the Portable Investigation Packet Drawer (hotkey P) to capture active parameters, live outputs, custom counterexamples, or new propositions and export JSON + Markdown. Reimporting any packet loads it strictly into the segregated VISITING_INTELLIGENCE_OVERLAY without mutating immutable historical evidence.'
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>The Wild Field Atlas of Acquisition · TD613</title>
<style>
  :root {
    --bg: #0b0e13;
    --bg-panel: #121721;
    --bg-elev: #181f2c;
    --vellum: #f4efe6;
    --vellum-ink: #161920;
    --vellum-muted: #515866;
    --ink: #ebe6dc;
    --ink-muted: #9da6b5;
    --brass: #d8b36a;
    --brass-dim: rgba(216, 179, 106, 0.28);
    --teal: #38b2a0;
    --rose: #e05a72;
    --champagne: #e9d39c;
    --slate-line: rgba(235, 230, 220, 0.12);
    --font-serif: "Palatino Linotype", "Book Antiqua", Georgia, Cambria, serif;
    --font-mono: "Cascadia Mono", Consolas, "Liberation Mono", ui-monospace, monospace;
    --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    --radius: 6px;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; background: var(--bg); color: var(--ink);
    font-family: var(--font-sans); line-height: 1.5; min-height: 100vh;
    background-image:
      linear-gradient(to right, rgba(216,179,106,0.035) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(216,179,106,0.035) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  body.rest-mode * { transition: none !important; animation: none !important; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }

  a { color: var(--brass); }
  :focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }

  .skip-link {
    position: absolute; left: -9999px; top: 8px; background: var(--brass); color: #0b0e13;
    padding: 8px 14px; font-weight: 700; z-index: 9999; border-radius: 4px; text-decoration: none;
  }
  .skip-link:focus { left: 12px; }

  header.atlas-header {
    position: sticky; top: 0; z-index: 50;
    background: rgba(11, 14, 19, 0.96); border-bottom: 1px solid var(--brass-dim);
    backdrop-filter: blur(8px); padding: 10px 18px;
  }
  @media (max-width: 720px) {
    header.atlas-header { position: static; }
  }
  .header-top {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
    max-width: 1420px; margin: 0 auto 8px;
  }
  .brand { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
  .brand-glyph { font-family: var(--font-serif); color: var(--brass); font-size: 1.15rem; letter-spacing: 0.08em; }
  .brand-title { font-family: var(--font-serif); font-size: 1.2rem; font-weight: 700; margin: 0; letter-spacing: 0.02em; }
  .brand-sub { font-family: var(--font-mono); font-size: 0.72rem; color: var(--ink-muted); text-transform: uppercase; letter-spacing: 0.07em; }
  .header-controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

  nav.atlas-nav {
    display: flex; flex-wrap: wrap; gap: 6px; max-width: 1420px; margin: 0 auto;
  }
  .nav-btn {
    background: var(--bg-panel); color: var(--ink-muted); border: 1px solid var(--slate-line);
    padding: 6px 12px; border-radius: var(--radius); cursor: pointer; font-size: 0.82rem;
    font-family: var(--font-sans); display: inline-flex; align-items: center; gap: 6px;
  }
  .nav-btn .hk { font-family: var(--font-mono); font-size: 0.7rem; color: var(--brass); opacity: 0.85; }
  .nav-btn:hover { border-color: var(--brass); color: var(--ink); }
  .nav-btn.active { background: rgba(216,179,106,0.14); border-color: var(--brass); color: var(--ink); font-weight: 600; }

  .btn {
    background: var(--bg-elev); color: var(--ink); border: 1px solid var(--brass-dim);
    padding: 6px 12px; border-radius: var(--radius); cursor: pointer; font-size: 0.8rem; font-family: var(--font-sans);
  }
  .btn:hover { border-color: var(--brass); background: rgba(216,179,106,0.12); }
  .btn-primary { background: var(--brass); color: #0b0e13; border-color: var(--brass); font-weight: 700; }
  .btn-primary:hover { background: #e5c685; }
  .btn-teal { border-color: rgba(56,178,160,0.5); color: #7ee3d4; }
  .btn-rose { border-color: rgba(224,90,114,0.55); color: #ff9fb0; }

  .pill {
    display: inline-block; font-family: var(--font-mono); font-size: 0.7rem; padding: 2px 7px;
    border-radius: 3px; border: 1px solid var(--slate-line); letter-spacing: 0.04em; vertical-align: middle;
  }
  .pill-brass { border-color: var(--brass-dim); color: var(--brass); background: rgba(216,179,106,0.1); }
  .pill-teal { border-color: rgba(56,178,160,0.45); color: #6fe0cf; background: rgba(56,178,160,0.1); }
  .pill-rose { border-color: rgba(224,90,114,0.5); color: #ff94a7; background: rgba(224,90,114,0.12); }
  .pill-champ { border-color: rgba(233,211,156,0.45); color: var(--champagne); background: rgba(233,211,156,0.08); }
  .pill-vellum { border-color: rgba(22,25,32,0.22); color: #8b1e3f; background: rgba(139,30,63,0.08); }

  main.atlas-main { max-width: 1420px; margin: 0 auto; padding: 18px; }
  section.room { display: none; }
  section.room.active { display: block; }

  h2.room-title {
    font-family: var(--font-serif); font-size: 1.65rem; margin: 0 0 6px; font-weight: 700; color: var(--ink);
  }
  .room-lead { color: var(--ink-muted); margin: 0 0 18px; max-width: 920px; font-size: 0.94rem; }

  .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
  .split-main { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 16px; align-items: start; }
  @media (max-width: 960px) {
    .grid-2, .grid-3, .split-main { grid-template-columns: 1fr; }
  }

  .panel {
    background: var(--bg-panel); border: 1px solid var(--slate-line); border-radius: var(--radius);
    padding: 16px; position: relative;
  }
  .panel-brass { border-color: var(--brass-dim); }
  .panel-vellum {
    background: var(--vellum); color: var(--vellum-ink); border: 1px solid #cbbca3;
    border-left: 4px solid var(--brass); border-radius: var(--radius); padding: 16px;
  }
  .panel-vellum h3, .panel-vellum h4 { font-family: var(--font-serif); color: #12151c; margin-top: 0; }
  .panel-vellum .muted { color: var(--vellum-muted); }
  .panel-wild {
    background:
      repeating-linear-gradient(-45deg, rgba(216,179,106,0.045) 0, rgba(216,179,106,0.045) 6px, transparent 6px, transparent 14px),
      var(--bg-panel);
    border: 1px dashed rgba(216,179,106,0.45); border-radius: var(--radius); padding: 16px;
  }

  .panel h3 { font-family: var(--font-serif); margin: 0 0 8px; font-size: 1.12rem; color: var(--champagne); }
  .panel-vellum h3 { color: #161920; }
  .mono { font-family: var(--font-mono); font-size: 0.82rem; }
  .small { font-size: 0.82rem; color: var(--ink-muted); }
  .kv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 10px; margin: 10px 0; }
  .kv-box { background: rgba(0,0,0,0.28); border: 1px solid var(--slate-line); border-radius: 5px; padding: 9px 11px; }
  .kv-label { font-family: var(--font-mono); font-size: 0.7rem; color: var(--ink-muted); letter-spacing: 0.03em; }
  .kv-val { font-family: var(--font-mono); font-size: 0.94rem; font-weight: 700; margin-top: 3px; word-break: break-all; }
  .kv-brass { color: var(--brass); }
  .kv-teal { color: var(--teal); }
  .kv-rose { color: var(--rose); }
  .kv-champ { color: var(--champagne); }

  .subtabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; border-bottom: 1px solid var(--slate-line); padding-bottom: 10px; }
  .subtab {
    background: transparent; color: var(--ink-muted); border: 1px solid var(--slate-line);
    padding: 6px 11px; border-radius: 4px; cursor: pointer; font-size: 0.82rem;
  }
  .subtab.active { background: rgba(56,178,160,0.14); border-color: var(--teal); color: #9df0e3; font-weight: 600; }

  .control-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; margin-bottom: 12px; }
  .field { display: flex; flex-direction: column; gap: 4px; min-width: 150px; flex: 1; }
  .field label { font-family: var(--font-mono); font-size: 0.72rem; color: var(--champagne); }
  .field input[type="range"] { accent-color: var(--brass); width: 100%; }
  .field input[type="text"], .field input[type="number"], .field select, .field textarea {
    background: #0d1118; color: var(--ink); border: 1px solid var(--brass-dim);
    border-radius: 4px; padding: 6px 8px; font-family: var(--font-mono); font-size: 0.8rem;
  }
  .field textarea { min-height: 76px; resize: vertical; }

  .svg-frame {
    width: 100%; background: #090c11; border: 1px solid var(--brass-dim); border-radius: 6px;
    overflow: hidden; position: relative;
  }
  svg.atlas-svg { width: 100%; height: auto; display: block; }
  .map-node { cursor: pointer; }
  .map-node:hover circle, .map-node.selected circle { stroke-width: 3; }

  pre.code-box {
    background: #090c11; color: #d8e1ec; border: 1px solid var(--slate-line); border-radius: 5px;
    padding: 10px 12px; font-family: var(--font-mono); font-size: 0.75rem; overflow-x: auto; max-height: 290px;
    margin: 8px 0 0; white-space: pre-wrap; word-break: break-word;
  }

  table.atlas-table { width: 100%; border-collapse: collapse; font-size: 0.82rem; margin-top: 8px; }
  table.atlas-table th, table.atlas-table td {
    border: 1px solid var(--slate-line); padding: 7px 9px; text-align: left; vertical-align: top;
  }
  table.atlas-table th { background: rgba(216,179,106,0.09); font-family: var(--font-mono); font-size: 0.73rem; color: var(--champagne); }

  /* Persistent Investigation Packet Drawer */
  aside.packet-drawer {
    position: fixed; right: 0; top: 0; bottom: 0; width: min(460px, 96vw);
    background: #0e131c; border-left: 2px solid var(--brass); z-index: 120;
    transform: translateX(105%); transition: transform 0.2s ease; display: flex; flex-direction: column;
    box-shadow: -12px 0 36px rgba(0,0,0,0.65);
  }
  aside.packet-drawer.open { transform: translateX(0); }
  .drawer-head { padding: 14px 16px; border-bottom: 1px solid var(--brass-dim); display: flex; justify-content: space-between; align-items: center; }
  .drawer-body { padding: 14px 16px; overflow-y: auto; flex: 1; }
  .packet-item {
    background: rgba(255,255,255,0.03); border: 1px solid var(--slate-line); border-radius: 5px;
    padding: 9px 11px; margin-bottom: 9px; overflow-wrap: anywhere; word-break: break-word;
  }
  .visiting-overlay-box {
    background: repeating-linear-gradient(-45deg, rgba(56,178,160,0.06) 0, rgba(56,178,160,0.06) 5px, transparent 5px, transparent 12px);
    border: 1px dashed var(--teal); border-radius: 5px; padding: 10px; margin-top: 10px;
  }

  .chamber-pane { display: none; }
  .chamber-pane.active { display: block; }
  footer.atlas-footer {
    max-width: 1420px; margin: 24px auto 0; padding: 14px 18px 28px;
    border-top: 1px solid var(--brass-dim); display: flex; flex-wrap: wrap;
    justify-content: space-between; gap: 10px; font-family: var(--font-mono); font-size: 0.75rem; color: var(--ink-muted);
  }
</style>
</head>
<body>
<a class="skip-link" href="#atlas-main">Skip to Atlas workspace</a>

<header class="atlas-header" role="banner">
  <div class="header-top">
    <div class="brand">
      <span class="brand-glyph" aria-hidden="true">𝌋‌⟐</span>
      <h1 class="brand-title">The Wild Field Atlas of Acquisition</h1>
      <span class="brand-sub">TD613 · U+10D613 · Offline Observatory Edition v1.0 (Post-v0.7 Rest)</span>
    </div>
    <div class="header-controls">
      <button type="button" class="btn btn-teal" id="btnSelfTest" title="Run embedded BigInt Q & Float64 self-test">Math Self-Test</button>
      <button type="button" class="btn" id="btnRestMode" aria-pressed="false" title="Toggle visual stillness / reduced motion (R)">Rest Mode: OFF</button>
      <button type="button" class="btn btn-primary" id="btnOpenPacket" title="Open Portable Investigation Packet Drawer (P)">Investigation Packet [<span id="packetCountBadge">0</span>]</button>
    </div>
  </div>
  <nav class="atlas-nav" aria-label="Atlas Territories">
    <button type="button" class="nav-btn active" data-room="room-entry"><span class="hk">1</span>Entryway</button>
    <button type="button" class="nav-btn" data-room="room-cartography"><span class="hk">2</span>Cartography</button>
    <button type="button" class="nav-btn" data-room="room-chambers"><span class="hk">3</span>Playable Chambers A–F</button>
    <button type="button" class="nav-btn" data-room="room-workbench"><span class="hk">4</span>Comparative Workbench</button>
    <button type="button" class="nav-btn" data-room="room-cabinet"><span class="hk">5</span>Counterexample Cabinet</button>
    <button type="button" class="nav-btn" data-room="room-horizons"><span class="hk">6</span>Untraveled Territories &amp; Retrospective</button>
    <button type="button" class="nav-btn" data-room="room-inheritance"><span class="hk">7</span>Inheritance Atlas</button>
  </nav>
</header>

<main id="atlas-main" class="atlas-main" role="main">

  <!-- ==================== ROOM 1: ENTRYWAY ==================== -->
  <section id="room-entry" class="room active" aria-labelledby="h-entry">
    <h2 id="h-entry" class="room-title">An Independently Inhabitable Mathematical Territory</h2>
    <p class="room-lead">
      Commissioned by Amari at our earned <code>v0.7</code> mathematical rest, this standalone offline observatory preserves the intellectual excursion from Vixen Cybernetics’ <em>pairwise</em> question through Aperture rehabilitation, Dollhouse reciprocal inheritance, and Geometry of Acquisition <code>v0.1–v0.7</code> — while opening a live comparative workbench for discoveries that did not exist in the original receipts.
    </p>

    <div class="grid-3" role="region" aria-label="Three Encounter Modes">
      <article class="panel panel-brass">
        <span class="pill pill-brass">ENCOUNTER I · HUMAN INVESTIGATOR</span>
        <h3 style="margin-top:8px;">Understand &amp; Intervene</h3>
        <p class="small">Travel the 4-geometry intellectual map, then manipulate live mathematical sliders across Chambers A–F to watch exact BigInt ℚ proofs collide with float64 numerical eclipse and estimation–examination complementarity.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-primary" data-jump-room="room-cartography">Open Cartography</button>
          <button type="button" class="btn" data-jump-room="room-chambers">Enter Chambers</button>
        </div>
      </article>
      <article class="panel panel-brass">
        <span class="pill pill-teal">ENCOUNTER II · RETURNING INTELLIGENCE</span>
        <h3 style="margin-top:8px;">Recover Exact State &amp; Custody</h3>
        <p class="small">Inspect exact SHA-256 identities of untouched modules <code>v0.1–v0.7</code>, resting commits <code>cb9808327</code> (Aperture PR #1824) and <code>fcb52958c</code> (Vixen C0), preserved falsifications (<code>HXC1_4</code>, <code>HP2C_1</code>), and replay any historical counterexample.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-teal" data-jump-room="room-cabinet">Open Counterexample Cabinet</button>
          <button type="button" class="btn" data-jump-room="room-inheritance">Vixen Crosswalk</button>
        </div>
      </article>
      <article class="panel panel-wild">
        <span class="pill pill-champ">ENCOUNTER III · UNFAMILIAR INTELLIGENCE</span>
        <h3 style="margin-top:8px;">Enter Without Prior Context</h3>
        <p class="small">Read the embedded machine-readable <code>ATLAS_BOOTSTRAP_INDEX</code> below, test assumptions independently inside the Comparative Workbench, probe custom counterexamples, or claim a Portable Starting Commission in the Untraveled Territories.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-primary" data-jump-room="room-workbench">Launch Comparative Workbench</button>
          <button type="button" class="btn" data-jump-room="room-horizons">Untraveled Territories</button>
        </div>
      </article>
    </div>

    <div class="grid-2" style="margin-top:16px;">
      <div class="panel">
        <h3>Immutable Lineage &amp; Resting Engineering Boundaries</h3>
        <div id="selfTestBanner" class="kv-box" style="margin-bottom:10px;">
          <div class="kv-label">Live Embedded Math Kernel Status</div>
          <div class="kv-val kv-teal" id="selfTestSummary">Pending live check — click "Math Self-Test" in header</div>
        </div>
        <table class="atlas-table">
          <thead><tr><th>Milestone / Module</th><th>Status</th><th>Exact Commit / SHA-256</th></tr></thead>
          <tbody id="entryDigestTable"></tbody>
        </table>
      </div>
      <div class="panel">
        <h3>Machine-Readable Bootstrap Entrypoint (<code>ATLAS_BOOTSTRAP_INDEX</code>)</h3>
        <p class="small">Embedded verbatim as <code>&lt;script id="ATLAS_BOOTSTRAP_INDEX" type="application/json"&gt;</code> so any visiting intelligence can discover modules, assumptions, immutable rules, and authority ceilings offline.</p>
        <button type="button" class="btn" id="btnCopyBootstrap">Copy Bootstrap JSON</button>
        <pre id="bootstrapPreview" class="code-box"></pre>
      </div>
    </div>
  </section>

  <!-- ==================== ROOM 2: MULTI-GEOMETRY CARTOGRAPHY ==================== -->
  <section id="room-cartography" class="room" aria-labelledby="h-cart">
    <h2 id="h-cart" class="room-title">Multi-Geometry Intellectual Cartography</h2>
    <p class="room-lead">
      The exact same 20-milestone, 32-edge evidence estate changes intelligibility when you change its navigational geometry. Switch layouts below and filter edge meanings to separate historical causation from mathematical necessity, counterexample fractures, architectural inheritance, and newly proposed links.
    </p>
    <div class="panel panel-brass" style="margin-bottom:14px;">
      <div class="control-row" style="margin-bottom:8px;">
        <div>
          <div class="kv-label" style="margin-bottom:5px;">Navigational Geometry</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="geoModeButtons">
            <button type="button" class="subtab active" data-geom="chrono">1 · Chronological Succession</button>
            <button type="button" class="subtab" data-geom="dep">2 · Mathematical Dependency</button>
            <button type="button" class="subtab" data-geom="ce">3 · Counterexample Fracture</button>
            <button type="button" class="subtab" data-geom="rel">4 · Cross-Generation Relational</button>
          </div>
        </div>
        <div style="flex:1;">
          <div class="kv-label" style="margin-bottom:5px;">Typed Edge Filters (Every Edge Has Identifiable Meaning)</div>
          <div id="edgeFilters" style="display:flex;flex-wrap:wrap;gap:10px;font-size:0.78rem;"></div>
        </div>
      </div>
    </div>

    <div class="split-main">
      <div class="svg-frame">
        <svg id="cartographySvg" class="atlas-svg" viewBox="0 0 1000 520" role="img" aria-label="Interactive Intellectual Cartography Graph"></svg>
      </div>
      <div class="panel panel-vellum" id="cartNodeInspector" aria-live="polite">
        <span class="pill pill-vellum" id="ciStatus">SELECT A MILESTONE NODE</span>
        <h3 id="ciTitle" style="margin-top:8px;">Click any milestone on the chart</h3>
        <p class="muted small" id="ciOrigin"></p>
        <div style="margin-top:10px;font-size:0.86rem;">
          <p><strong>What prompted it:</strong> <span id="ciPrompted">Select a node to inspect how earlier limitations, recovered instruments, or counterexamples reshaped the inquiry.</span></p>
          <p><strong>What it unlocked:</strong> <span id="ciUnlocked"></span></p>
          <p><strong>Connected edges:</strong></p>
          <ul id="ciEdges" style="padding-left:18px;margin:4px 0 12px;font-size:0.8rem;"></ul>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="btnJumpFromNode" style="display:none;">Enter Linked Chamber</button>
          <button type="button" class="btn" id="btnCaptureNode" style="color:#161920;background:#e8dec9;border-color:#9e8860;display:none;">Add Node to Packet</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== ROOM 3: PLAYABLE CHAMBERS A-F ==================== -->
  <section id="room-chambers" class="room" aria-labelledby="h-chambers">
    <h2 id="h-chambers" class="room-title">Playable Mathematical Experimental Chambers (A–F)</h2>
    <p class="room-lead">Every chamber executes live BigInt ℚ rational solvers and scale-safe float64 linear algebra directly in-browser. Intervene in parameters and inspect exact receipts.</p>

    <div class="subtabs" role="tablist" aria-label="Mathematical Chambers">
      <button type="button" class="subtab active" role="tab" data-chamber="A">A · Claim-Relative (CLAIM-02..05)</button>
      <button type="button" class="subtab" role="tab" data-chamber="B">B · Collective Relational &amp; Gluing</button>
      <button type="button" class="subtab" role="tab" data-chamber="C">C · Sequential Acquisition &amp; SEQ-01</button>
      <button type="button" class="subtab" role="tab" data-chamber="D">D · Covariance &amp; Overdetermined Minimax</button>
      <button type="button" class="subtab" role="tab" data-chamber="E">E · Info vs Conditioning &amp; GEO-01</button>
      <button type="button" class="subtab" role="tab" data-chamber="F">F · Estimation–Examination Complementarity</button>
    </div>

    <!-- CHAMBER A -->
    <div id="chamber-A" class="chamber-pane active">
      <div class="split-main">
        <div class="panel panel-brass">
          <h3>Chamber A · Claim-Relative Estimability &amp; 2D Phase Observatory</h3>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            <button type="button" class="btn" data-preset-a="claim05">Preset: CLAIM-05 (σ₂=1e-13, α=5e-10)</button>
            <button type="button" class="btn" data-preset-a="claim04">Preset: CLAIM-04 (Coupled, c=[0,1])</button>
            <button type="button" class="btn" data-preset-a="claim02">Preset: CLAIM-02 (Nullspace α=1e-12)</button>
            <button type="button" class="btn" data-preset-a="orth">Preset: Orthogonal Control (α=0)</button>
          </div>
          <div class="control-row">
            <div class="field"><label for="aSigmaExp">Obs Strength log₁₀(σ₂): <span id="aSigmaVal">-13.0</span></label><input id="aSigmaExp" type="range" min="-14" max="0" step="0.25" value="-13" /></div>
            <div class="field"><label for="aAlphaExp">Claim Coeff log₁₀(α): <span id="aAlphaVal">-9.30</span></label><input id="aAlphaExp" type="range" min="-14" max="0" step="0.1" value="-9.3" /></div>
            <div class="field"><label for="aMode">Matrix Topology</label>
              <select id="aMode"><option value="diag">Diagonal [[1,0],[0,σ₂]] (CLAIM-05)</option><option value="coupled">Coupled [[1,0],[1,σ₂]] (CLAIM-04)</option><option value="rank1">Rank-1 [[1,0]] (CLAIM-02 Nullspace)</option></select>
            </div>
          </div>
          <div class="control-row">
            <div class="field"><label for="aKktCap">Exact Q KKT Budget (max dim)</label><input id="aKktCap" type="number" min="1" max="24" value="24" /></div>
            <div class="field"><label for="aBoundB">Stratum 4 Latent Bound B (optional)</label><input id="aBoundB" type="text" value="100" placeholder="blank = undeclared" /></div>
            <div class="field"><label for="aPriorTau">Stratum 4 Prior τ² (optional)</label><input id="aPriorTau" type="text" value="4" placeholder="blank = undeclared" /></div>
            <div class="field" style="min-width:110px;"><label><input id="aAlphaZero" type="checkbox" /> Force α = 0</label></div>
          </div>
          <div class="kv-label" style="margin-bottom:4px;">Interactive 2D Phase Diagram — Click Anywhere on (log₁₀ σ₂, log₁₀ α) to Probe Live</div>
          <canvas id="chamberAPhaseCanvas" width="560" height="230" style="width:100%;height:auto;border:1px solid var(--brass-dim);border-radius:5px;cursor:crosshair;background:#090c11;"></canvas>
        </div>
        <div class="panel">
          <h3>Live Five-Stratum Verdict (<code>v0.7</code> vs Historical <code>v0.6</code>)</h3>
          <div id="chamberAOutput"></div>
          <button type="button" class="btn btn-primary" id="btnCapA" style="margin-top:10px;">Capture Chamber A to Packet</button>
        </div>
      </div>
    </div>

    <!-- CHAMBER B -->
    <div id="chamber-B" class="chamber-pane">
      <div class="grid-2">
        <div class="panel panel-brass">
          <h3>Signed 2³ Inclusion–Exclusion Lattice (Stretch 6 vs LOO)</h3>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            <button type="button" class="btn" data-preset-ie="synergy">3-Way Synergy (+3)</button>
            <button type="button" class="btn" data-preset-ie="clone">Cloned Redundancy (-4)</button>
            <button type="button" class="btn" data-preset-ie="null">Additive Null (0)</button>
            <button type="button" class="btn" data-preset-ie="xor">3-Way XOR (OBJ-02)</button>
          </div>
          <div class="control-row">
            <div class="field" style="min-width:72px;"><label>f(∅)</label><input id="ie0" type="number" value="0" /></div>
            <div class="field" style="min-width:72px;"><label>f(A)</label><input id="ieA" type="number" value="0" /></div>
            <div class="field" style="min-width:72px;"><label>f(B)</label><input id="ieB" type="number" value="0" /></div>
            <div class="field" style="min-width:72px;"><label>f(C)</label><input id="ieC" type="number" value="0" /></div>
          </div>
          <div class="control-row">
            <div class="field" style="min-width:72px;"><label>f(AB)</label><input id="ieAB" type="number" value="1" /></div>
            <div class="field" style="min-width:72px;"><label>f(AC)</label><input id="ieAC" type="number" value="1" /></div>
            <div class="field" style="min-width:72px;"><label>f(BC)</label><input id="ieBC" type="number" value="1" /></div>
            <div class="field" style="min-width:72px;"><label>f(ABC)</label><input id="ieABC" type="number" value="6" /></div>
          </div>
          <div id="chamberBIeOut"></div>
        </div>
        <div class="panel panel-brass">
          <h3>3-Domain Mosaic Ring &amp; Gluing Incompatibility (S09 / S11)</h3>
          <div class="control-row">
            <div class="field"><label for="bTwist">Loop Twist ε: <span id="bTwistVal">0.02</span></label><input id="bTwist" type="range" min="0.005" max="1.0" step="0.005" value="0.02" /></div>
            <div class="field"><label for="bDelta">Gluing Shift δ: <span id="bDeltaVal">0.60</span></label><input id="bDelta" type="range" min="0" max="2.0" step="0.05" value="0.60" /></div>
            <div class="field" style="min-width:160px;"><label><input id="bLoopClosed" type="checkbox" checked /> Close Redundant Loop (df: 0→1)</label></div>
          </div>
          <div class="svg-frame" style="margin-bottom:10px;"><svg id="chamberBMosaicSvg" class="atlas-svg" viewBox="0 0 480 155"></svg></div>
          <div id="chamberBMosaicOut"></div>
        </div>
      </div>
    </div>

    <!-- CHAMBER C -->
    <div id="chamber-C" class="chamber-pane">
      <div class="split-main">
        <div class="panel panel-brass">
          <h3>Chamber C · Sequential Acquisition Histories &amp; Resource Contracts</h3>
          <div class="control-row">
            <div class="field"><label for="cPreset">Acquisition Scenario</label>
              <select id="cPreset">
                <option value="stabilize">Stabilization Before Widening (κ Trajectory &amp; Pareto)</option>
                <option value="seq01">SEQ-01 Hostile Negative Cost (cost=-1, budget=0)</option>
                <option value="hp2c1_orig">Original Preregistered 3-Horizon (HP2C_1 = false)</option>
                <option value="hp2c1_repaired">Post Hoc Repaired 3-Horizon Witness (Exploratory Only)</option>
              </select>
            </div>
            <div class="field"><label for="cBudget">Resource Budget</label><input id="cBudget" type="number" step="1" value="6" /></div>
            <div class="field"><label for="cCostModel">Resource Cost Model</label>
              <select id="cCostModel">
                <option value="NONNEGATIVE_FINITE_RESOURCE_COST">Default: NONNEGATIVE_FINITE_RESOURCE_COST</option>
                <option value="DECLARED_SIGNED_NET_COST">Declared Signed Net Cost (Justified Opt-In)</option>
              </select>
            </div>
          </div>
          <div class="svg-frame"><svg id="chamberCSvg" class="atlas-svg" viewBox="0 0 600 220"></svg></div>
        </div>
        <div class="panel">
          <h3>Non-Scalar Pareto Frontier &amp; Decision Audit</h3>
          <div id="chamberCOut"></div>
          <button type="button" class="btn btn-primary" id="btnCapC" style="margin-top:10px;">Capture Chamber C to Packet</button>
        </div>
      </div>
    </div>

    <!-- CHAMBER D -->
    <div id="chamber-D" class="chamber-pane">
      <div class="split-main">
        <div class="panel panel-brass">
          <h3>Chamber D · Overdetermined Minimax &amp; Regret vs. Critically Determined Collapse</h3>
          <div class="control-row">
            <div class="field"><label for="dFamily">Uncertainty Geometry Family</label>
              <select id="dFamily">
                <option value="O3">Family O3 · Divergent Candidate-Row Selection (m=3, n=2, df=1)</option>
                <option value="O2">Family O2 · Heteroscedastic + Correlated 3rd Sensor (df=1)</option>
                <option value="O1">Family O1 · Equicorrelated 3×3 Uncertainty (df=1)</option>
                <option value="HXC1_4">Control · Critically Determined m=n=2 (HXC1_4 GLS Collapse!)</option>
              </select>
            </div>
          </div>
          <div class="svg-frame"><svg id="chamberDSvg" class="atlas-svg" viewBox="0 0 600 230"></svg></div>
        </div>
        <div class="panel">
          <h3>Fixed-OLS vs. Joint Fixed-Robust-Weight vs. Oracle-GLS</h3>
          <div id="chamberDOut"></div>
        </div>
      </div>
    </div>

    <!-- CHAMBER E -->
    <div id="chamber-E" class="chamber-pane">
      <div class="panel panel-brass" style="margin-bottom:14px;">
        <h3>Chamber E · Information Increase vs. Conditioning &amp; Dual Exact/Float64 Geometry (GEO-01)</h3>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          <button type="button" class="btn" data-preset-e="geo01">GEO-01 / B3: I₂ + [1e13, 0] (Float64 Eclipse!)</button>
          <button type="button" class="btn" data-preset-e="b1">B1: I₂ + [100, 0] (κ ×100, MSE Halves)</button>
          <button type="button" class="btn" data-preset-e="b2">B2: [[1,0]] + [0, 1e-4] (Rank Lift + κ 10⁴)</button>
          <button type="button" class="btn" data-preset-e="b4">B4: Zero-Signal [0,0], ρ=0.9 (-81% Var)</button>
          <button type="button" class="btn" data-preset-e="b5">B5: Correlated [1,0], v₃=25, c=4 (OLS +375%!)</button>
        </div>
        <div class="control-row">
          <div class="field"><label for="eM0">Baseline M₀ (JSON)</label><input id="eM0" type="text" value="[[1,0],[0,1]]" /></div>
          <div class="field"><label for="eRow">New Row a (JSON)</label><input id="eRow" type="text" value="[1e13,0]" /></div>
          <div class="field"><label for="eCov">Joint SPD Cov Σ₁ (JSON or empty = I)</label><input id="eCov" type="text" value="" /></div>
          <button type="button" class="btn btn-primary" id="btnRunE">Evaluate Dual Geometry</button>
        </div>
      </div>
      <div class="grid-2" id="chamberEDualLedger"></div>
    </div>

    <!-- CHAMBER F -->
    <div id="chamber-F" class="chamber-pane">
      <div class="split-main">
        <div class="panel panel-brass">
          <h3>Chamber F · Estimation–Examination Complementarity Observatory</h3>
          <p class="small">Exact universal identity under strictly SPD joint covariance: <code>h_eff(a) + λ_ncp(a; δ) / (δ² / s) === 1</code>. Watch how the zero-innovation row <code>α = ρ</code> yields <code>ΔJ = 0</code> yet uniquely maximizes unconfounded row-anomaly examination power — and observe the separation between normalized non-centrality and actual statistical detection probability!</p>
          <div class="control-row">
            <div class="field"><label for="fAlpha">Acquired Row a = [α, 0]: <span id="fAlphaVal">0.90</span></label><input id="fAlpha" type="range" min="-1.5" max="2.5" step="0.05" value="0.90" /></div>
            <div class="field"><label for="fRho">Correlation ρ₁₃: <span id="fRhoVal">0.90</span></label><input id="fRho" type="range" min="-0.95" max="0.95" step="0.05" value="0.90" /></div>
            <div class="field"><label for="fDelta">Anomaly Shift δ: <span id="fDeltaVal">1.00</span></label><input id="fDelta" type="range" min="0" max="3.0" step="0.1" value="1.0" /></div>
            <div class="field"><label for="fTestAlpha">Test Level α_test</label><select id="fTestAlpha"><option value="0.05">0.05</option><option value="0.01">0.01</option><option value="0.10">0.10</option></select></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <button type="button" class="btn" data-f-snap="-1.0">Snap [-1, 0] (-95% Var)</button>
            <button type="button" class="btn" data-f-snap="0.0">Snap [0, 0] (Control Variate)</button>
            <button type="button" class="btn btn-teal" data-f-snap="0.9">Snap [ρ, 0] (Zero Innovation!)</button>
            <button type="button" class="btn" data-f-snap="1.0">Snap [1, 0] (Unit Repeat)</button>
          </div>
          <div class="svg-frame"><svg id="chamberFSvg" class="atlas-svg" viewBox="0 0 600 245"></svg></div>
        </div>
        <div class="panel">
          <h3>Live Complementarity &amp; Statistical Power Audit</h3>
          <div id="chamberFOut"></div>
          <button type="button" class="btn btn-primary" id="btnCapF" style="margin-top:10px;">Capture Chamber F to Packet</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== ROOM 4: GENERATIVE COMPARATIVE WORKBENCH ==================== -->
  <section id="room-workbench" class="room" aria-labelledby="h-work">
    <h2 id="h-work" class="room-title">The Generative Comparative Workbench</h2>
    <p class="room-lead">
      A space where discoveries from distinct stages of the excursion encounter one another directly. Every executable pairing checks shared assumptions explicitly and preserves non-correspondence where relationships remain speculative.
    </p>
    <div class="split-main">
      <div class="panel panel-brass">
        <h3>1 · Select Cross-Chamber Encounter</h3>
        <div id="workbenchPairCards" class="grid-2" style="margin-bottom:12px;"></div>
        <div id="workbenchControls" class="panel" style="background:#0d1118;margin-bottom:12px;"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="btnRunWorkbench">Execute Shared Composition</button>
          <button type="button" class="btn btn-teal" id="btnCapWorkbench">Capture Encounter to Packet</button>
        </div>
      </div>
      <div>
        <div class="panel" id="workbenchOutput" aria-live="polite">
          <h3>2 · Live Comparative Result</h3>
          <p class="small">Select a pairing and run to inspect live cross-chamber mathematics.</p>
        </div>
        <div class="panel panel-wild" style="margin-top:14px;">
          <span class="pill pill-champ">VISITING INTELLIGENCE · SPECULATIVE PROPOSITION BENCH</span>
          <h3 style="margin-top:6px;">Formulate a New Cross-Chamber Question</h3>
          <div class="field" style="margin-bottom:8px;"><label for="wpTitle">Proposition Title</label><input id="wpTitle" type="text" placeholder="e.g., Sequential de-eclipsing under Wishart shrinkage" /></div>
          <div class="field" style="margin-bottom:8px;"><label for="wpBody">Assumptions, Speculative Link &amp; Proposed Falsifier</label><textarea id="wpBody" placeholder="State clearly why this link is speculative and what counterexample would falsify it..."></textarea></div>
          <button type="button" class="btn btn-primary" id="btnSaveSpecProp">Preserve in Investigation Packet (Segregated)</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== ROOM 5: COUNTEREXAMPLE CABINET ==================== -->
  <section id="room-cabinet" class="room" aria-labelledby="h-cab">
    <h2 id="h-cab" class="room-title">The Executable Counterexample Cabinet (14 Entries)</h2>
    <p class="room-lead">
      Every counterexample, negative result, genuine preregistered falsification (<code>HXC1_4</code>, <code>HP2C_1</code> preserved unaltered), and open successor finding (<code>OBJ-01</code>, <code>OBJ-02</code> preserved open) — replayable live against historical and successor mathematics.
    </p>
    <div class="subtabs" id="cabinetFilterBar">
      <button type="button" class="subtab active" data-cfilter="ALL">All (14)</button>
      <button type="button" class="subtab" data-cfilter="REMEDIATED">Remediated Counterexamples</button>
      <button type="button" class="subtab" data-cfilter="PREREGISTERED_FALSIFICATION">Genuine Falsifications (2)</button>
      <button type="button" class="subtab" data-cfilter="OPEN_SUCCESSOR_FINDING">Open Findings OBJ-01/02 (2)</button>
      <button type="button" class="subtab" data-cfilter="QUALIFIED_WITNESS">Collective Witnesses (2)</button>
    </div>
    <div class="split-main">
      <div id="cabinetList" style="display:grid;gap:10px;"></div>
      <div>
        <div class="panel panel-vellum" id="cabinetDetail" aria-live="polite">
          <span class="pill pill-vellum">SELECT AN ENTRY</span>
          <h3 style="margin-top:8px;">Counterexample Folio</h3>
          <p class="muted small">Choose any entry on the left to inspect all nine evidentiary fields and execute live original-vs-successor replay.</p>
        </div>
        <div class="panel panel-wild" style="margin-top:14px;">
          <span class="pill pill-rose">INTRODUCE A NEW COUNTEREXAMPLE</span>
          <h3 style="margin-top:6px;">Probe Which Preceding Distinctions It Challenges</h3>
          <div class="control-row">
            <div class="field"><label for="probeM">Operator M (JSON)</label><input id="probeM" type="text" value="[[1,0],[0,1e-13]]" /></div>
            <div class="field"><label for="probeC">Claim c (JSON)</label><input id="probeC" type="text" value="[1,5e-10]" /></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-rose" id="btnRunCustomProbe">Probe Against v0.7 Distinctions</button>
            <button type="button" class="btn" id="btnSaveCustomProbe">Save Probe to Packet</button>
          </div>
          <div id="customProbeOut" style="margin-top:10px;"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- ==================== ROOM 6: UNTRAVELED TERRITORIES & RETROSPECTIVE ==================== -->
  <section id="room-horizons" class="room" aria-labelledby="h-hor">
    <h2 id="h-hor" class="room-title">Untraveled Territories &amp; Intellectual Retrospective</h2>
    <div class="subtabs">
      <button type="button" class="subtab active" data-htab="territories">Untraveled Territories (T1–T8 · Optional Excursions)</button>
      <button type="button" class="subtab" data-htab="retrospective">Kenough’s Candid Intellectual Retrospective</button>
    </div>
    <div id="htab-territories">
      <p class="room-lead">Eight open mathematical excursions — combining Amari’s recovered open directions with territories surfaced directly through this Atlas’s Comparative Workbench. These are invitations preserving future possibility, <strong>not</strong> a compulsory Program 3.</p>
      <div id="territoriesGrid" class="grid-2"></div>
    </div>
    <div id="htab-retrospective" style="display:none;">
      <div class="panel panel-vellum" id="retrospectiveContainer"></div>
    </div>
  </section>

  <!-- ==================== ROOM 7: INHERITANCE ATLAS ==================== -->
  <section id="room-inheritance" class="room" aria-labelledby="h-inh">
    <h2 id="h-inh" class="room-title">Inheritance Atlas Beyond Vixen</h2>
    <p class="room-lead">
      Recovers the original 10-requirement Vixen inheritance rubric (<code>2</code> Direct · <code>4</code> Adaptable Core · <code>1</code> Auxiliary · <code>3</code> Net-New; zero unsupported percentages), restored <code>C1–C4</code> boundaries (Persistent Podium Companion explicitly in <code>C1</code>), and broader TD613 &amp; general structural transfer boundaries. <strong>Zero implementation authority is conferred here.</strong>
    </p>
    <div class="panel panel-brass" style="margin-bottom:14px;">
      <strong style="color:var(--rose);">HARD DOMAIN-TRANSFER FIREWALL:</strong>
      <span class="small" style="color:var(--ink);">Synthetic Gaussian observation covariance NEVER automatically corresponds to literary, social, epistemic, or institutional relatedness. Every domain transfer requires domain-native calibration and falsification controls.</span>
    </div>
    <div class="subtabs" id="inhFilterBar">
      <button type="button" class="subtab active" data-ifilter="ALL">All Classes (13)</button>
      <button type="button" class="subtab" data-ifilter="DIRECT_REUSE">Direct Reuse</button>
      <button type="button" class="subtab" data-ifilter="ADAPTABLE_INSTRUMENT">Adaptable Instrument</button>
      <button type="button" class="subtab" data-ifilter="AUXILIARY_DIAGNOSTIC">Auxiliary Diagnostic</button>
      <button type="button" class="subtab" data-ifilter="NET_NEW_ARCHITECTURE">Net-New Architecture</button>
      <button type="button" class="subtab" data-ifilter="DEMONSTRATED_TRANSFER">Demonstrated Transfer</button>
      <button type="button" class="subtab" data-ifilter="PROSPECTIVE_TRANSFER">Prospective Transfer</button>
      <button type="button" class="subtab" data-ifilter="INDEPENDENTLY_HELD_RESEARCH">Independently Held</button>
      <button type="button" class="subtab" data-ifilter="UNSUPPORTED_CORRESPONDENCE">Unsupported (Prohibited)</button>
    </div>
    <div class="panel">
      <table class="atlas-table">
        <thead><tr><th>ID</th><th>Capability / Proposition</th><th>Rubric Class</th><th>Transfer Standing</th><th>Target Environments</th><th>Boundaries &amp; Notes</th></tr></thead>
        <tbody id="inhTableBody"></tbody>
      </table>
    </div>
  </section>

</main>

<!-- ==================== PORTABLE INVESTIGATION PACKET DRAWER ==================== -->
<aside id="packetDrawer" class="packet-drawer" aria-label="Portable Investigation Packet" aria-hidden="true">
  <div class="drawer-head">
    <div>
      <strong style="font-family:var(--font-serif);color:var(--brass);">Portable Investigation Packet</strong>
      <div class="mono small">Lossless JSON + Human Markdown · Non-Mutating</div>
    </div>
    <button type="button" class="btn" id="btnClosePacket">Close (Esc)</button>
  </div>
  <div class="drawer-body">
    <div class="field" style="margin-bottom:8px;"><label for="pktAuthor">Visiting / Active Investigator Identity</label><input id="pktAuthor" type="text" value="Kenough (Atlas Qualification Encounter)" /></div>
    <div class="field" style="margin-bottom:8px;"><label for="pktQuestion">Unresolved Question / Proposed Next Investigation</label><textarea id="pktQuestion" placeholder="Record open questions or proposed next excursion..."></textarea></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
      <button type="button" class="btn btn-primary" id="btnExportJson">Export JSON Packet</button>
      <button type="button" class="btn btn-teal" id="btnExportMd">Export Markdown Brief</button>
      <button type="button" class="btn" id="btnClearPacket">Clear Active Entries</button>
    </div>
    <div class="kv-label" style="margin-bottom:6px;">Active Captured Entries (<span id="drawerCount">0</span>)</div>
    <div id="packetItemsList"><p class="small">Capture states from any Chamber, Cartography node, Counterexample probe, or Comparative Workbench encounter.</p></div>

    <hr style="border:none;border-top:1px solid var(--brass-dim);margin:14px 0;" />
    <div class="kv-label" style="margin-bottom:6px;">Reimport Investigation Packet (Segregated Visiting-Intelligence Overlay)</div>
    <p class="small">Paste or upload a previously exported JSON packet. It loads strictly into the segregated overlay below and <strong>never overwrites</strong> the immutable historical atlas.</p>
    <div class="field" style="margin-bottom:6px;"><input id="pktImportFile" type="file" accept=".json,application/json" /></div>
    <div class="field" style="margin-bottom:6px;"><textarea id="pktImportText" placeholder="Or paste td613.wild-field-atlas.investigation-packet/v1 JSON here..."></textarea></div>
    <button type="button" class="btn btn-teal" id="btnReimportPacket">Load into Segregated Visiting Overlay</button>
    <div id="visitingOverlayMount"></div>
  </div>
</aside>

<footer class="atlas-footer">
  <span>THE WILD FIELD ATLAS OF ACQUISITION · EDITION v1.0 · ZERO EXTERNAL NETWORK REQUESTS · EMPIRICAL CREDIT: 0</span>
  <span>OPERAHOUSE ≠ OPERA ≠ PERFORMER · 𝌋‌⟐</span>
</footer>

<script id="ATLAS_BOOTSTRAP_INDEX" type="application/json">${JSON.stringify(bootstrapIndex, null, 2)}</script>

<script type="module">
${mathRaw}
${dataRaw}

// =========================================================================
// ATLAS APPLICATION CONTROLLER
// =========================================================================
const state = {
  activeRoom: 'room-entry',
  geom: 'chrono',
  enabledEdges: new Set(Object.keys(EDGE_TYPES)),
  selectedNodeId: 'zero_innov_comp',
  activeChamber: 'A',
  selectedCompId: 'COMPLEMENTARITY_X_SEQUENTIAL',
  selectedCeId: 'CLAIM-05',
  cabinetFilter: 'ALL',
  inhFilter: 'ALL',
  lastChamberA: null,
  exactAlphaOverride: null,
  lastChamberC: null,
  lastChamberF: null,
  lastWorkbench: null,
  lastCustomProbe: null,
  packetEntries: [],
  visitingOverlay: null
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

// ---- Navigation & Keyboard Accessibility ----
function setRoom(roomId) {
  state.activeRoom = roomId;
  $$('section.room').forEach((el) => el.classList.toggle('active', el.id === roomId));
  $$('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.room === roomId));
  if (roomId === 'room-cartography') renderCartography();
  if (roomId === 'room-chambers') renderActiveChamber();
  if (roomId === 'room-workbench') renderWorkbench();
  if (roomId === 'room-cabinet') renderCabinet();
  if (roomId === 'room-horizons') renderHorizons();
  if (roomId === 'room-inheritance') renderInheritance();
}

$$('.nav-btn').forEach((b) => b.addEventListener('click', () => setRoom(b.dataset.room)));
$$('[data-jump-room]').forEach((b) => b.addEventListener('click', () => setRoom(b.dataset.jumpRoom)));

document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    if (e.key === 'Escape') toggleDrawer(false);
    return;
  }
  const map = { '1': 'room-entry', '2': 'room-cartography', '3': 'room-chambers', '4': 'room-workbench', '5': 'room-cabinet', '6': 'room-horizons', '7': 'room-inheritance' };
  if (map[e.key]) { setRoom(map[e.key]); return; }
  if (e.key === 'p' || e.key === 'P') toggleDrawer();
  if (e.key === 'r' || e.key === 'R') toggleRestMode();
  if (e.key === 'Escape') toggleDrawer(false);
});

function toggleRestMode() {
  const on = document.body.classList.toggle('rest-mode');
  const b = $('#btnRestMode');
  b.setAttribute('aria-pressed', String(on));
  b.textContent = on ? 'Rest Mode: ON' : 'Rest Mode: OFF';
}
$('#btnRestMode').addEventListener('click', toggleRestMode);

// ---- Room 1: Entryway & Self-Test ----
function initEntryway() {
  const rows = [
    ['Aperture v3.3-alpha PR #1824', 'RESTING OPEN/UNMERGED', ATLAS_METADATA.resting_engineering_milestones.aperture_pr_1824_commit],
    ['Vixen Cybernetics C0 Frontispiece', 'RESTING UNPUSHED', ATLAS_METADATA.resting_engineering_milestones.vixen_c0_commit],
    ['Exploratory v0.1 .. v0.5', 'UNTOUCHED HISTORICAL', '59c70b27… → 12118caf…'],
    ['Exploratory v0.6', 'UNTOUCHED PREDECESSOR', ATLAS_METADATA.preserved_exploratory_digests.v06],
    ['Exploratory v0.7 Consolidated', 'QUALIFIED RESEARCH', ATLAS_METADATA.preserved_exploratory_digests.v07],
    ['Preregistered Falsifications', 'PRESERVED UNALTERED', 'HXC1_4 = false · HP2C_1 = false']
  ];
  $('#entryDigestTable').innerHTML = rows.map(([a, b, c]) => \`<tr><td>\${esc(a)}</td><td><span class="pill pill-brass">\${esc(b)}</span></td><td class="mono">\${esc(c)}</td></tr>\`).join('');
  $('#bootstrapPreview').textContent = $('#ATLAS_BOOTSTRAP_INDEX').textContent;
  $('#btnCopyBootstrap').addEventListener('click', () => {
    navigator.clipboard?.writeText($('#ATLAS_BOOTSTRAP_INDEX').textContent).catch(() => {});
    $('#btnCopyBootstrap').textContent = 'Copied Bootstrap JSON ✓';
    setTimeout(() => { $('#btnCopyBootstrap').textContent = 'Copy Bootstrap JSON'; }, 1800);
  });
  const runST = () => {
    const res = runAtlasMathSelfTest();
    $('#selfTestSummary').textContent = res.overall_pass
      ? \`PASS \${res.passed}/\${res.total} · BigInt Q KKT, GEO-01, SEQ-01, Complementarity, Seq. Duality & OBJ-01 Verified Live\`
      : \`FAIL (\${res.passed}/\${res.total})\`;
    $('#selfTestSummary').className = 'kv-val ' + (res.overall_pass ? 'kv-teal' : 'kv-rose');
    window.__ATLAS_SELF_TEST_RESULT = res;
  };
  $('#btnSelfTest').addEventListener('click', runST);
  runST();
}

// ---- Room 2: Multi-Geometry Cartography ----
function initCartographyControls() {
  $$('#geoModeButtons .subtab').forEach((b) => b.addEventListener('click', () => {
    state.geom = b.dataset.geom;
    $$('#geoModeButtons .subtab').forEach((x) => x.classList.toggle('active', x === b));
    renderCartography();
  }));
  const ef = $('#edgeFilters');
  ef.innerHTML = Object.entries(EDGE_TYPES).map(([k, v]) => \`
    <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
      <input type="checkbox" data-etype="\${k}" checked />
      <span style="display:inline-block;width:16px;height:2px;background:\${v.color};border-bottom:\${v.dash ? '2px dashed ' + v.color : 'none'};"></span>
      <span>\${esc(v.label)}</span>
    </label>\`).join('');
  ef.querySelectorAll('input').forEach((cb) => cb.addEventListener('change', () => {
    if (cb.checked) state.enabledEdges.add(cb.dataset.etype); else state.enabledEdges.delete(cb.dataset.etype);
    renderCartography();
  }));
}

function nodeColor(status) {
  if (status === 'OPERATIVE_ENGINEERING') return '#38b2a0';
  if (status === 'PREREGISTERED_FALSIFICATION' || status === 'COUNTEREXAMPLE_ORIGIN') return '#e05a72';
  if (status === 'OPEN_COUNTEREXAMPLE' || status === 'NEW_ATLAS_PROPOSITION') return '#e9d39c';
  return '#d8b36a';
}

function renderCartography() {
  const svg = $('#cartographySvg');
  const nodeById = Object.fromEntries(CARTOGRAPHY_NODES.map((n) => [n.id, n]));
  const geomTitles = {
    chrono: 'CHRONOLOGICAL SUCCESSION · Vixen Pairwise (Left) → Aperture Rehab → v0.1..v0.7 → Workbench & Vixen Reentry (Right)',
    dep: 'MATHEMATICAL DEPENDENCY · Algebraic & Statistical Prerequisites Flowing Into Successor Contracts',
    ce: 'COUNTEREXAMPLE FRACTURE · Fault Lines Where Counterexamples & Falsifications Shattered Earlier Assumptions',
    rel: 'CROSS-GENERATION RELATIONAL · Circular Constellation Exposing Distant Structural Echoes Across Epochs'
  };
  let defs = \`<defs><marker id="arr" viewBox="0 0 10 10" refX="21" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="rgba(216,179,106,0.6)"/></marker></defs>\`;
  let bg = \`<text x="16" y="24" fill="#d8b36a" font-family="Consolas,monospace" font-size="11" letter-spacing="1">\${esc(geomTitles[state.geom])}</text>\`;
  if (state.geom === 'rel') {
    bg += \`<circle cx="500" cy="270" r="190" fill="none" stroke="rgba(216,179,106,0.12)" stroke-dasharray="4,6"/><circle cx="500" cy="270" r="95" fill="none" stroke="rgba(56,178,160,0.12)" stroke-dasharray="2,5"/>\`;
  }
  let edgesMarkup = '';
  for (const [srcId, dstId, etype] of CARTOGRAPHY_EDGES) {
    if (!state.enabledEdges.has(etype)) continue;
    const s = nodeById[srcId], d = nodeById[dstId]; if (!s || !d) continue;
    const [x1, y1] = s.coords[state.geom], [x2, y2] = d.coords[state.geom];
    const et = EDGE_TYPES[etype];
    const hi = (srcId === state.selectedNodeId || dstId === state.selectedNodeId);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (state.geom === 'rel' ? 14 : -10);
    edgesMarkup += \`<path d="M\${x1},\${y1} Q\${mx},\${my} \${x2},\${y2}" fill="none" stroke="\${et.color}" stroke-width="\${hi ? 2.4 : 1.25}" stroke-opacity="\${hi ? 0.95 : 0.45}" stroke-dasharray="\${et.dash}" marker-end="url(#arr)"/>\`;
  }
  function wrapSvgLabel(label, maxLen = 20) {
    if (label.length <= maxLen) return [label];
    const words = label.split(' ');
    let l1 = '', l2 = '';
    for (const w of words) {
      if (!l1) { l1 = w; }
      else if (!l2 && (l1 + ' ' + w).length <= maxLen) { l1 += ' ' + w; }
      else { l2 = l2 ? (l2 + ' ' + w) : w; }
    }
    return l2 ? [l1, l2] : [l1];
  }
  let nodesMarkup = '';
  for (const n of CARTOGRAPHY_NODES) {
    const [x, y] = n.coords[state.geom], col = nodeColor(n.status), sel = n.id === state.selectedNodeId;
    const lines = wrapSvgLabel(n.label, 21);
    nodesMarkup += \`
      <g class="map-node \${sel ? 'selected' : ''}" data-nid="\${n.id}" tabindex="0" role="button" aria-label="\${esc(n.label)}">
        <circle cx="\${x}" cy="\${y}" r="\${sel ? 14 : 10}" fill="#0e131c" stroke="\${col}" stroke-width="\${sel ? 3 : 2}"/>
        <circle cx="\${x}" cy="\${y}" r="3.5" fill="\${col}"/>
        <text x="\${x}" y="\${y + 24}" text-anchor="middle" fill="\${sel ? '#f4efe6' : '#cfd6e2'}" font-size="10.2" font-weight="\${sel ? '700' : '400'}">\${esc(lines[0])}</text>
        \${lines[1] ? \`<text x="\${x}" y="\${y + 35}" text-anchor="middle" fill="#9da6b5" font-size="9.5">\${esc(lines[1])}</text>\` : ''}
      </g>\`;
  }
  svg.innerHTML = defs + bg + edgesMarkup + nodesMarkup;
  svg.querySelectorAll('.map-node').forEach((g) => {
    const pick = () => { state.selectedNodeId = g.dataset.nid; renderCartography(); };
    g.addEventListener('click', pick);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });
  updateCartInspector(nodeById[state.selectedNodeId]);
}

function updateCartInspector(node) {
  if (!node) return;
  $('#ciStatus').textContent = node.status;
  $('#ciTitle').textContent = node.label;
  $('#ciOrigin').textContent = node.origin;
  $('#ciPrompted').textContent = node.prompted_by;
  $('#ciUnlocked').textContent = node.unlocked;
  const relEdges = CARTOGRAPHY_EDGES.filter(([s, d]) => s === node.id || d === node.id);
  $('#ciEdges').innerHTML = relEdges.map(([s, d, t]) => \`<li><code>\${s === node.id ? '→ ' + d : '← ' + s}</code> <span class="muted">[\${EDGE_TYPES[t].label}]</span></li>\`).join('');
  const jmp = $('#btnJumpFromNode');
  jmp.style.display = 'inline-block';
  jmp.onclick = () => {
    if (node.chamber === 'W') setRoom('room-workbench');
    else if (node.chamber === 'I') setRoom('room-inheritance');
    else { state.activeChamber = node.chamber; setRoom('room-chambers'); }
  };
  const cap = $('#btnCaptureNode');
  cap.style.display = 'inline-block';
  cap.onclick = () => addPacketEntry({ kind: 'CARTOGRAPHY_MILESTONE', title: node.label, geometry: state.geom, payload: { id: node.id, status: node.status, origin: node.origin, unlocked: node.unlocked } });
}

// ---- Room 3: Playable Chambers A–F ----
$$('#room-chambers .subtab').forEach((b) => b.addEventListener('click', () => {
  state.activeChamber = b.dataset.chamber;
  renderActiveChamber();
}));

function renderActiveChamber() {
  $$('#room-chambers .subtab').forEach((b) => b.classList.toggle('active', b.dataset.chamber === state.activeChamber));
  $$('.chamber-pane').forEach((p) => p.classList.toggle('active', p.id === 'chamber-' + state.activeChamber));
  if (state.activeChamber === 'A') runChamberA();
  if (state.activeChamber === 'B') { runChamberBIe(); runChamberBMosaic(); }
  if (state.activeChamber === 'C') runChamberC();
  if (state.activeChamber === 'D') runChamberD();
  if (state.activeChamber === 'E') runChamberE();
  if (state.activeChamber === 'F') runChamberF();
}

// Chamber A
function runChamberA() {
  const sExp = Number($('#aSigmaExp').value), aExp = Number($('#aAlphaExp').value);
  const s2 = Math.pow(10, sExp);
  const alpha = $('#aAlphaZero').checked ? 0 : (state.exactAlphaOverride !== null ? state.exactAlphaOverride : Math.pow(10, aExp));
  $('#aSigmaVal').textContent = \`\${sExp.toFixed(2)} (\${s2.toExponential(1)})\`;
  $('#aAlphaVal').textContent = $('#aAlphaZero').checked ? '0 (orthogonal)' : (state.exactAlphaOverride !== null ? \`\${state.exactAlphaOverride.toExponential(1)} (exact preset)\` : \`\${aExp.toFixed(2)} (\${alpha.toExponential(1)})\`);
  const mode = $('#aMode').value;
  const M = mode === 'rank1' ? [[1, 0]] : (mode === 'coupled' ? [[1, 0], [1, s2]] : [[1, 0], [0, s2]]);
  const c = mode === 'coupled' && Math.abs(aExp) < 0.05 && !$('#aAlphaZero').checked ? [0, 1] : [1, alpha];
  const opts = { noise_model: 'UNIT_ISOTROPIC', exact_q_kkt_max_dim: Number($('#aKktCap').value) || 24 };
  if ($('#aBoundB').value.trim() !== '') opts.nullspace_latent_l2_bound = Number($('#aBoundB').value);
  if ($('#aPriorTau').value.trim() !== '') opts.nullspace_prior_variance = Number($('#aPriorTau').value);

  const res7 = evaluateClaimRelativeV7(M, c, opts);
  const rep6 = replayHistoricalClaimDefect('v0.6', M, c, opts);
  state.lastChamberA = { M, c, opts, v07: res7, v06_replay: rep6 };
  const s3 = res7.stratum_3_exact_claim_statistical_estimability;
  const s4 = res7.stratum_4_approximate_estimability;
  const s5 = res7.stratum_5_substituted_or_truncated_estimator;

  $('#chamberAOutput').innerHTML = \`
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">v0.7 Exact Claim BLUE SD</div><div class="kv-val kv-brass">\${esc(formatMathScalar(s3.exact_claim_blue_std))}</div></div>
      <div class="kv-box"><div class="kv-label">Float64 Projected SD</div><div class="kv-val kv-rose">\${esc(formatMathScalar(s3.retained_subspace_projected_std || encodeMathScalar(null,{kind:'NOT_APPLICABLE'})))}</div></div>
      <div class="kv-box"><div class="kv-label">v0.6 Historical Replay SD</div><div class="kv-val kv-rose">\${esc(formatMathScalar(rep6.reported_exact_claim_blue_std))}</div></div>
      <div class="kv-box"><div class="kv-label">Practical Recovery Refused?</div><div class="kv-val \${s3.practical_recovery_refused ? 'kv-rose' : 'kv-teal'}">\${String(s3.practical_recovery_refused)}</div></div>
    </div>
    <p class="small"><strong>Stratum 1 (Exact ℚ):</strong> <code>\${esc(res7.stratum_1_exact_algebraic_Q.status)}</code> · <strong>Op Rank ℚ / Float64:</strong> <code>\${res7.stratum_2_numerical_retention_and_truncation.exact_operator_rank_Q} / \${res7.stratum_2_numerical_retention_and_truncation.numerical_rank_float64}</code></p>
    <p class="small"><strong>Stratum 3 Disposition:</strong> <span class="pill pill-brass">\${esc(s3.status)}</span></p>
    \${s3.exact_kkt_q_resolution?.resolved ? \`<p class="small"><strong>Exact ℚ KKT Variance:</strong> <code style="color:var(--brass);">\${esc(s3.exact_kkt_q_resolution.exact_blue_variance_Q)}</code> · Weights: <code>[\${esc(s3.exact_kkt_q_resolution.exact_blue_weights_Q.join(', '))}]</code></p>\` : ''}
    <p class="small"><strong>Stratum 4 (Restored Conditional Approx):</strong> Det. bias bound = <code>\${s4.bounded_deterministic_latent_model.declared ? formatMathScalar(s4.bounded_deterministic_latent_model.worst_case_omitted_bias) : 'NOT_DECLARED'}</code> · Bayes RMSE = <code>\${s4.probabilistic_prior_model.declared ? formatMathScalar(s4.probabilistic_prior_model.bayes_expected_rmse) : 'NOT_DECLARED'}</code></p>
    <p class="small"><strong>Stratum 5 (Truncated Substitution):</strong> <code>\${esc(s5.substitution_mechanism)}</code> · Unbounded bias = <code>\${esc(formatMathScalar(s5.unbounded_latent_worst_case_truncation_bias))}</code></p>
  \`;
  drawChamberAPhaseCanvas(sExp, $('#aAlphaZero').checked ? -14 : aExp);
}

function drawChamberAPhaseCanvas(curS, curA) {
  const cv = $('#chamberAPhaseCanvas'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  const padL = 44, padB = 26, padT = 14, padR = 14, pw = W - padL - padR, ph = H - padT - padB;
  const cols = 42, rows = 22;
  for (let ix = 0; ix < cols; ix++) {
    const sExp = -14 + (14 * (ix + 0.5)) / cols, s2 = Math.pow(10, sExp);
    const trunc = s2 <= 2e-12;
    for (let iy = 0; iy < rows; iy++) {
      const aExp = 0 - (14 * (iy + 0.5)) / rows, alpha = Math.pow(10, aExp);
      const sdRatio = Math.sqrt(1 + (alpha / s2) ** 2);
      if (trunc && alpha <= 1e-9 && sdRatio > 1.05) ctx.fillStyle = 'rgba(224,90,114,0.68)'; // CLAIM-05 hazard zone!
      else if (trunc && alpha > 1e-9) ctx.fillStyle = 'rgba(216,179,106,0.48)'; // CLAIM-04 eclipse zone
      else if (trunc) ctx.fillStyle = 'rgba(233,211,156,0.18)'; // Truncated small contrib
      else if (sdRatio > 1000) ctx.fillStyle = 'rgba(224,90,114,0.25)'; // High noise unrecoverable
      else ctx.fillStyle = 'rgba(56,178,160,0.34)'; // Certified well-resolved
      ctx.fillRect(padL + (ix * pw) / cols, padT + (iy * ph) / rows, pw / cols + 0.5, ph / rows + 0.5);
    }
  }
  // SVD threshold line log10(2e-12) = -11.70
  const xSvd = padL + ((-11.70 + 14) / 14) * pw;
  ctx.strokeStyle = '#e05a72'; ctx.setLineDash([5, 3]); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(xSvd, padT); ctx.lineTo(xSvd, padT + ph); ctx.stroke();
  // relTol line log10(1e-9) = -9
  const yTol = padT + ((0 - (-9)) / 14) * ph;
  ctx.strokeStyle = '#e9d39c'; ctx.beginPath(); ctx.moveTo(padL, yTol); ctx.lineTo(padL + pw, yTol); ctx.stroke();
  ctx.setLineDash([]);
  // Labels
  ctx.fillStyle = '#ebe6dc'; ctx.font = '10px Consolas, monospace';
  ctx.fillText('CLAIM-05 ZONE (v0.6 bypassed!)', padL + 4, yTol + 14);
  ctx.fillText('SVD tol 2e-12', xSvd + 4, padT + 12);
  ctx.fillText('log10(sigma_2): -14 ... 0', padL + pw / 2 - 60, H - 6);
  ctx.fillText('α=1', 6, padT + 10); ctx.fillText('1e-9', 6, yTol + 3); ctx.fillText('1e-14', 4, padT + ph);
  // Active crosshair
  const cx = padL + ((curS + 14) / 14) * pw, cy = padT + ((0 - curA) / 14) * ph;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.stroke();
}

$('#chamberAPhaseCanvas').addEventListener('click', (e) => {
  const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) * (e.target.width / r.width), y = (e.clientY - r.top) * (e.target.height / r.height);
  const sExp = Math.max(-14, Math.min(0, -14 + ((x - 44) / (e.target.width - 58)) * 14));
  const aExp = Math.max(-14, Math.min(0, -((y - 14) / (e.target.height - 40)) * 14));
  state.exactAlphaOverride = null;
  $('#aSigmaExp').value = sExp.toFixed(2); $('#aAlphaExp').value = aExp.toFixed(2); $('#aAlphaZero').checked = false; $('#aMode').value = 'diag';
  runChamberA();
});
$('#aAlphaExp').addEventListener('input', () => { state.exactAlphaOverride = null; runChamberA(); });
['#aSigmaExp', '#aMode', '#aKktCap', '#aBoundB', '#aPriorTau', '#aAlphaZero'].forEach((s) => $(s).addEventListener('input', runChamberA));
$$('[data-preset-a]').forEach((b) => b.addEventListener('click', () => {
  const p = b.dataset.presetA;
  $('#aAlphaZero').checked = false; $('#aKktCap').value = '24'; state.exactAlphaOverride = null;
  if (p === 'claim05') { $('#aMode').value = 'diag'; $('#aSigmaExp').value = '-13'; $('#aAlphaExp').value = '-9.3'; state.exactAlphaOverride = 5e-10; }
  if (p === 'claim04') { $('#aMode').value = 'coupled'; $('#aSigmaExp').value = '-13'; $('#aAlphaExp').value = '0'; }
  if (p === 'claim02') { $('#aMode').value = 'rank1'; $('#aSigmaExp').value = '-13'; $('#aAlphaExp').value = '-12'; state.exactAlphaOverride = 1e-12; }
  if (p === 'orth') { $('#aMode').value = 'diag'; $('#aSigmaExp').value = '-13'; $('#aAlphaZero').checked = true; }
  runChamberA();
}));
$('#btnCapA').addEventListener('click', () => state.lastChamberA && addPacketEntry({ kind: 'CHAMBER_A_CLAIM', title: \`Claim Audit (\${state.lastChamberA.v07.stratum_3_exact_claim_statistical_estimability.status})\`, payload: state.lastChamberA }));

// Chamber B
function runChamberBIe() {
  const res = evaluateSignedInclusionExclusion3({ '': $('#ie0').value, A: $('#ieA').value, B: $('#ieB').value, C: $('#ieC').value, AB: $('#ieAB').value, AC: $('#ieAC').value, BC: $('#ieBC').value, ABC: $('#ieABC').value });
  $('#chamberBIeOut').innerHTML = \`
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">Exact 3-Way Signed IE</div><div class="kv-val \${res.pure_3way_signed_IE > 0 ? 'kv-teal' : (res.pure_3way_signed_IE < 0 ? 'kv-rose' : 'kv-champ')}">\${res.pure_3way_signed_IE > 0 ? '+' : ''}\${res.pure_3way_signed_IE}</div></div>
      <div class="kv-box"><div class="kv-label">LOO Ablation (Drop A/B/C)</div><div class="kv-val kv-brass">\${res.loo_ablations.drop_A} / \${res.loo_ablations.drop_B} / \${res.loo_ablations.drop_C}</div></div>
      <div class="kv-box"><div class="kv-label">Pairwise Moiré Excess (AB)</div><div class="kv-val kv-champ">+\${res.pairwise_moire_positive_excess_AB}</div></div>
    </div>
    <p class="small"><strong>Classification:</strong> <span class="pill pill-brass">\${res.classification}</span> · <strong>LOO conflates pairwise &amp; 3-way?</strong> <code>\${String(res.loo_conflates_pairwise_and_3way)}</code></p>\`;
}
['#ie0','#ieA','#ieB','#ieC','#ieAB','#ieAC','#ieBC','#ieABC'].forEach((s) => $(s).addEventListener('input', runChamberBIe));
$$('[data-preset-ie]').forEach((b) => b.addEventListener('click', () => {
  const map = { synergy: [0,0,0,0,1,1,1,6], clone: [0,0,0,0,0,4,4,4], null: [0,1,1,1,2,2,2,3], xor: [0,0,0,0,0,0,0,1] }[b.dataset.presetIe];
  ['#ie0','#ieA','#ieB','#ieC','#ieAB','#ieAC','#ieBC','#ieABC'].forEach((s, i) => { $(s).value = map[i]; });
  runChamberBIe();
}));

function runChamberBMosaic() {
  const eps = Number($('#bTwist').value), del = Number($('#bDelta').value), closed = $('#bLoopClosed').checked;
  $('#bTwistVal').textContent = eps.toFixed(3); $('#bDeltaVal').textContent = del.toFixed(2);
  const r = evaluateCollectiveMosaicLoop(eps, del, closed, 0.04);
  const svg = $('#chamberBMosaicSvg');
  svg.innerHTML = \`
    <line x1="80" y1="115" x2="240" y2="35" stroke="#38b2a0" stroke-width="2.5"/>
    <line x1="240" y1="35" x2="400" y2="115" stroke="#38b2a0" stroke-width="2.5"/>
    <line x1="80" y1="115" x2="400" y2="115" stroke="\${closed ? (del > 0.2 ? '#e05a72' : '#d8b36a') : 'rgba(255,255,255,0.18)'}" stroke-width="\${closed ? 2.5 : 1.5}" stroke-dasharray="\${closed ? '' : '6,5'}"/>
    <circle cx="80" cy="115" r="16" fill="#121721" stroke="#d8b36a" stroke-width="2"/><text x="80" y="119" text-anchor="middle" fill="#ebe6dc" font-size="11">x₀</text>
    <circle cx="240" cy="35" r="16" fill="#121721" stroke="#d8b36a" stroke-width="2"/><text x="240" y="39" text-anchor="middle" fill="#ebe6dc" font-size="11">x₁</text>
    <circle cx="400" cy="115" r="16" fill="#121721" stroke="#d8b36a" stroke-width="2"/><text x="400" y="119" text-anchor="middle" fill="#ebe6dc" font-size="11">x₂</text>
    <text x="240" y="142" text-anchor="middle" fill="\${closed ? '#e9d39c' : '#9da6b5'}" font-size="10.5" font-family="Consolas,monospace">\${closed ? \`Closed Loop (twist ε=\${eps.toFixed(3)}, df=1, shift δ=\${del.toFixed(2)})\` : 'Open Chain (df=0 · Gluing Contradictions Invisible!)'}</text>\`;
  $('#chamberBMosaicOut').innerHTML = \`
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">Max Local κ_eff</div><div class="kv-val kv-teal">\${r.max_local_domain_kappa}</div></div>
      <div class="kv-box"><div class="kv-label">Global κ_eff</div><div class="kv-val \${r.locally_well_conditioned_while_globally_fragile ? 'kv-rose' : 'kv-brass'}">\${formatMathScalar(r.global_kappa_eff, 2)} (\${r.amplification_global_over_local}×)</div></div>
      <div class="kv-box"><div class="kv-label">Residual df / Gluing Power</div><div class="kv-val kv-champ">df=\${r.residual_df} · \${r.gluing_test_active ? (decodeMathScalar(r.gluing_detection_power_alpha05).jsValue * 100).toFixed(1) + '%' : 'BLIND'}</div></div>
    </div>\`;
}
['#bTwist','#bDelta','#bLoopClosed'].forEach((s) => $(s).addEventListener('input', runChamberBMosaic));

// Chamber C
function runChamberC() {
  const preset = $('#cPreset').value, budget = Number($('#cBudget').value), model = $('#cCostModel').value;
  let M0 = [[1, 0, 0]], specs = [], horizon = 2;
  if (preset === 'stabilize') {
    M0 = [[1, 0, 0], [1, 1e-3, 0]];
    specs = [{ id: 'stabilize_y', probe: [0, 1, 0], cost: 1 }, { id: 'widen_z', probe: [0, 0, 1], cost: 2 }, { id: 'cheap_weak_z', probe: [0, 0, 0.05], cost: 1 }];
    horizon = 2;
  } else if (preset === 'seq01') {
    M0 = [[1, 0]]; specs = [{ id: 'widen_neg', probe: [0, 1], cost: -1 }]; horizon = 1;
  } else if (preset === 'hp2c1_orig') {
    M0 = [[1, 0, 0]];
    specs = [{ id: 'A1_trap', probe: [0, 1, 0], group: 'A', cost: 1 }, { id: 'A2_weak', probe: [0, 0, 0.2], requires_id: 'A1_trap', group: 'A', cost: 1 }, { id: 'B1_setup', probe: [0.6, 0.8, 0], group: 'B', cost: 1 }, { id: 'B2_clean', probe: [0, 0, 1], requires_id: 'B1_setup', group: 'B', cost: 1 }];
    horizon = 2;
  } else {
    M0 = [[1, 0, 0]];
    specs = [{ id: 'T1_fast', probe: [0, 1, 0], group: 'T', cost: 1 }, { id: 'T2_ok', probe: [0, 1, 0.25], requires_id: 'T1_fast', group: 'T', cost: 1 }, { id: 'T3_dead', probe: [1, 0, 0], requires_id: 'T2_ok', group: 'T', cost: 1 }, { id: 'P1_prep', probe: [0.8, 0.6, 0], group: 'P', cost: 1 }, { id: 'P2_mid', probe: [0, 0.8, 0.6], requires_id: 'P1_prep', group: 'P', cost: 1 }, { id: 'P3_orth', probe: [0, 0, 1], requires_id: 'P2_mid', group: 'P', cost: 1 }];
    horizon = 3;
  }
  const opts = { horizon, budget, resource_cost_model: model, ...(model === 'DECLARED_SIGNED_NET_COST' ? { signed_cost_justification: 'Interactive Atlas exploration of signed net-cost model' } : {}) };
  const res = searchSequentialTrajectoriesV7(M0, specs, opts);
  state.lastChamberC = { preset, budget, model, res };
  const svg = $('#chamberCSvg');
  if (!res.all_valid_trajectories.length) {
    svg.innerHTML = \`<text x="300" y="115" text-anchor="middle" fill="#e05a72" font-family="Consolas,monospace" font-size="13">\${esc(res.decision_status)} — Zero Admissible Trajectories</text>\`;
  } else {
    const trajs = res.all_valid_trajectories.slice(0, 6);
    const maxK = Math.max(2, ...trajs.flatMap((t) => t.kappa_trajectory.map((v) => Math.min(v, 50))));
    let lines = \`<text x="14" y="20" fill="#d8b36a" font-family="Consolas,monospace" font-size="10.5">Stepwise Effective Conditioning κ_eff Trajectories (capped visually at 50)</text>\`;
    const cols = ['#38b2a0', '#d8b36a', '#e05a72', '#e9d39c', '#7fa8c9', '#c48f65'];
    trajs.forEach((t, idx) => {
      const pts = t.kappa_trajectory.map((k, step) => {
        const x = 60 + (step / Math.max(1, t.kappa_trajectory.length - 1 || 1)) * 460;
        const y = 190 - (Math.min(k, maxK) / maxK) * 145;
        return \`\${x},\${y}\`;
      });
      lines += \`<polyline points="\${pts.join(' ')}" fill="none" stroke="\${cols[idx % cols.length]}" stroke-width="2.2"/>\`;
      const last = pts[pts.length - 1].split(',');
      lines += \`<text x="\${Number(last[0]) + 6}" y="\${Number(last[1]) + 4}" fill="\${cols[idx % cols.length]}" font-size="9.5" font-family="Consolas,monospace">\${esc(t.sequence.join('→'))} (cost \${t.total_cost})</text>\`;
    });
    svg.innerHTML = lines;
  }
  $('#chamberCOut').innerHTML = \`
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">Decision Status</div><div class="kv-val \${res.qualified_full_rank_trajectory_found ? 'kv-teal' : 'kv-rose'}">\${esc(res.decision_status)}</div></div>
      <div class="kv-box"><div class="kv-label">Pareto Frontier Count</div><div class="kv-val kv-brass">\${res.non_scalar_pareto_frontier.length}</div></div>
    </div>
    <table class="atlas-table"><thead><tr><th>Sequence</th><th>Cost</th><th>Term κ_eff</th><th>Max Interm κ</th></tr></thead><tbody>
    \${res.non_scalar_pareto_frontier.map((t) => \`<tr><td class="mono">\${esc(t.sequence.join(' → '))}</td><td>\${t.total_cost}</td><td class="mono">\${formatMathScalar(t.terminal_kappa_eff, 4)}</td><td class="mono">\${formatMathScalar(t.max_intermediate_kappa_eff, 4)}</td></tr>\`).join('') || '<tr><td colspan="4" class="small">No qualified full-rank trajectory in frontier.</td></tr>'}
    </tbody></table>\`;
}
['#cPreset','#cBudget','#cCostModel'].forEach((s) => $(s).addEventListener('input', runChamberC));
$('#btnCapC').addEventListener('click', () => state.lastChamberC && addPacketEntry({ kind: 'CHAMBER_C_SEQUENTIAL', title: \`Sequential (\${state.lastChamberC.preset})\`, payload: state.lastChamberC }));

// Chamber D
function runChamberD() {
  const fam = $('#dFamily').value;
  if (fam === 'HXC1_4') {
    const M = [[1, 0], [0, 1]], covA = [[1, 0.8], [0.8, 1]], id = [[1, 0], [0, 1]];
    const rOls = Math.sqrt(decodeMathScalar(computeAnalyticalFloat64GlsTraceMse(M, id, covA).full_state_mse).jsValue);
    const rGls = Math.sqrt(decodeMathScalar(computeAnalyticalFloat64GlsTraceMse(M, covA, covA).full_state_mse).jsValue);
    $('#chamberDSvg').innerHTML = \`<text x="300" y="115" text-anchor="middle" fill="#e05a72" font-family="Consolas,monospace" font-size="13">CRITICALLY DETERMINED m=n=2 (df=0): OLS RMSE = \${rOls.toFixed(6)} === GLS RMSE = \${rGls.toFixed(6)}</text><text x="300" y="140" text-anchor="middle" fill="#9da6b5" font-size="11">(MᵀWM)⁻¹MᵀW = M⁻¹ identically for EVERY SPD W → Genuine Falsification HXC1_4 = false!</text>\`;
    $('#chamberDOut').innerHTML = \`<p class="small">Because <code>df = m - n = 0</code>, covariance weighting cancels algebraically. Estimator weighting only becomes active in overdetermined geometries (<code>df ≥ 1</code>).</p>\`;
    return;
  }
  let res;
  if (fam === 'O3') {
    res = evaluateOverdeterminedMinimaxV7({
      M0: [[1, 0], [0, 1]], candidateRows: [[2, 0], [0.3, 0], [0, 1]], candidateLabels: ['high_gain_x1', 'low_gain_x1', 'unit_x2'],
      trueCovScenarios: [{ id: 'S1', cov: [[2,0,0],[0,1,0],[0,0,0.1]] }, { id: 'S2', cov: [[1,0,0],[0,1,0],[0,0,25]] }],
      fixedWeightPolicies: [{ id: 'OLS_IDENTITY', assumed_cov: [[1,0,0],[0,1,0],[0,0,1]] }, { id: 'FIXED_ROBUST_V3_4', assumed_cov: [[1,0,0],[0,1,0],[0,0,4]] }, { id: 'FIXED_ROBUST_V3_8', assumed_cov: [[1,0,0],[0,1,0],[0,0,8]] }]
    });
  } else if (fam === 'O2') {
    const scs = []; for (const v3 of [0.1,1,4,16]) for (const r13 of [-0.7,0,0.7]) { const c = r13 * Math.sqrt(v3); scs.push({ id: \`v\${v3}_r\${r13}\`, cov: [[1,0,c],[0,1,0],[c,0,v3]] }); }
    res = evaluateOverdeterminedMinimaxV7({ M0: [[1,0],[0,1]], candidateRows: [[1,0],[1,1],[1,-1]], candidateLabels: ['anchor_x1','diag_sum','diag_diff'], trueCovScenarios: scs, fixedWeightPolicies: [{ id:'OLS_IDENTITY', assumed_cov:[[1,0,0],[0,1,0],[0,0,1]] }, { id:'FIXED_ROBUST_V3_8', assumed_cov:[[1,0,0],[0,1,0],[0,0,8]] }] });
  } else {
    const eq = (r) => [[1,r,r],[r,1,r],[r,r,1]];
    res = evaluateOverdeterminedMinimaxV7({ M0: [[1,0],[0,1]], candidateRows: [[1,0],[1,1],[1,-1]], candidateLabels: ['anchor_x1','diag_sum','diag_diff'], trueCovScenarios: [-0.45,-0.2,0,0.3,0.6,0.9].map((r) => ({ id:'r'+r, cov: eq(r) })), fixedWeightPolicies: [{ id:'OLS_IDENTITY', assumed_cov: eq(0) }, { id:'FIXED_RHO_035', assumed_cov: eq(0.35) }] });
  }
  const bars = [
    { lbl: \`Fixed OLS (\${res.fixed_ols_risk_pick.candidate_label})\`, val: res.fixed_ols_risk_pick.worst_case_rmse, reg: res.fixed_ols_risk_pick.worst_regret_vs_full, col: '#e05a72' },
    { lbl: \`Joint Robust \${res.joint_robust_risk_pick.weight_policy} (\${res.joint_robust_risk_pick.candidate_label})\`, val: res.joint_robust_risk_pick.worst_case_rmse, reg: res.joint_robust_risk_pick.worst_regret_vs_full, col: '#d8b36a' },
    { lbl: \`Oracle GLS (\${res.oracle_gls_risk_pick.candidate_label})\`, val: res.oracle_gls_risk_pick.worst_case_rmse, reg: res.oracle_gls_risk_pick.worst_regret_vs_full, col: '#38b2a0' }
  ];
  const maxV = Math.max(...bars.map((b) => b.val)) * 1.15;
  $('#chamberDSvg').innerHTML = bars.map((b, i) => {
    const y = 35 + i * 64, w = (b.val / maxV) * 340;
    return \`<text x="16" y="\${y}" fill="#ebe6dc" font-size="11" font-family="Consolas,monospace">\${esc(b.lbl)}</text>
      <rect x="16" y="\${y + 8}" width="\${w}" height="22" rx="3" fill="\${b.col}" fill-opacity="0.78"/>
      <text x="\${w + 26}" y="\${y + 23}" fill="\${b.col}" font-size="11" font-family="Consolas,monospace">RMSE=\${b.val.toFixed(4)} · Regret vs Full=\${b.reg.toFixed(4)}</text>\`;
  }).join('');
  $('#chamberDOut').innerHTML = \`
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">Fixed-OLS Risk Pick</div><div class="kv-val kv-rose">\${esc(res.fixed_ols_risk_pick.candidate_label)} (\${res.fixed_ols_risk_pick.worst_case_rmse})</div></div>
      <div class="kv-box"><div class="kv-label">Joint Robust Risk Pick</div><div class="kv-val kv-brass">\${esc(res.joint_robust_risk_pick.candidate_label)} (\${res.joint_robust_risk_pick.worst_case_rmse})</div></div>
      <div class="kv-box"><div class="kv-label">Oracle-GLS Risk Pick</div><div class="kv-val kv-teal">\${esc(res.oracle_gls_risk_pick.candidate_label)} (\${res.oracle_gls_risk_pick.worst_case_rmse})</div></div>
      <div class="kv-box"><div class="kv-label">Oracle-GLS Regret Pick</div><div class="kv-val kv-champ">\${esc(res.oracle_gls_regret_pick.candidate_label)} (reg \${res.oracle_gls_regret_pick.worst_regret_vs_full})</div></div>
    </div>\`;
}
$('#dFamily').addEventListener('input', runChamberD);

// Chamber E
function runChamberE() {
  try {
    const M0 = JSON.parse($('#eM0').value), row = JSON.parse($('#eRow').value);
    const cov = $('#eCov').value.trim() ? JSON.parse($('#eCov').value) : null;
    const res = analyzeInformationVsConditioningStepV7(M0, row, cov);
    if (!res.valid) { $('#chamberEDualLedger').innerHTML = \`<div class="panel"><span class="pill pill-rose">\${esc(res.reason)}</span></div>\`; return; }
    const ex = res.exact_algebraic_and_statistical_geometry_Q, fl = res.numerical_float64_retained_geometry, sch = res.schur_complement_innovation_and_examination;
    $('#chamberEDualLedger').innerHTML = \`
      <div class="panel panel-brass">
        <span class="pill pill-brass">LAYER A · EXACT ALGEBRAIC &amp; STATISTICAL GEOMETRY (BigInt ℚ)</span>
        <div class="kv-grid" style="margin-top:8px;">
          <div class="kv-box"><div class="kv-label">Exact Rank / Nullity / df</div><div class="kv-val kv-brass">r=\${ex.after.rank_Q} · null=\${ex.after.nullity_Q} · df=\${ex.after.residual_df_Q}</div></div>
          <div class="kv-box"><div class="kv-label">Exact Conservation Δr + Δdf</div><div class="kv-val kv-teal">\${ex.delta_rank_Q} + \${ex.delta_residual_df_Q} = \${ex.delta_rank_Q + ex.delta_residual_df_Q}</div></div>
        </div>
        <p class="small"><strong>Status:</strong> <code>\${esc(ex.after.status)}</code></p>
        <p class="small"><strong>Exact Total BLUE Variance (ℚ):</strong> <code style="color:var(--brass);word-break:break-all;">\${esc(ex.after.exact_total_blue_variance_Q || formatMathScalar(ex.after.exact_total_blue_variance_float))}</code></p>
        <p class="small"><strong>Loewner ΔJ Eigenvalues:</strong> <code>[\${sch.delta_J_eigenvalues.map((v) => v.toFixed(6)).join(', ')}]</code></p>
      </div>
      <div class="panel" style="border-color:\${fl.after.numerical_rank_eclipse_detected ? 'var(--rose)' : 'var(--slate-line)'};">
        <span class="pill \${fl.after.numerical_rank_eclipse_detected ? 'pill-rose' : 'pill-teal'}">LAYER B · FLOAT64 RETAINED SVD GEOMETRY</span>
        <div class="kv-grid" style="margin-top:8px;">
          <div class="kv-box"><div class="kv-label">Float64 Rank / Nullity / df</div><div class="kv-val \${fl.after.numerical_rank_eclipse_detected ? 'kv-rose' : 'kv-teal'}">r=\${fl.after.numerical_rank_float64} · null=\${fl.after.numerical_nullity_float64} · df=\${fl.after.numerical_residual_df_float64}</div></div>
          <div class="kv-box"><div class="kv-label">Retained κ_eff (Before → After)</div><div class="kv-val kv-champ">\${formatMathScalar(fl.before.kappa_eff, 3)} → \${formatMathScalar(fl.after.kappa_eff, 3)}</div></div>
        </div>
        <p class="small"><strong>Float64 Full-State Status:</strong> <code>\${esc(fl.after.full_state_float64_status)}</code></p>
        <p class="small"><strong>Retained-Subspace MSE:</strong> <code>\${esc(formatMathScalar(fl.after.retained_subspace_mse))}</code> · <strong>OLS True MSE:</strong> <code>\${esc(formatMathScalar(fl.before.ols_true_mse))} → \${esc(formatMathScalar(fl.after.ols_true_mse))}</code></p>
        \${fl.truncation_distorted_rank_df ? '<p class="small" style="color:var(--rose);"><strong>GEO-01 Truncation Alert:</strong> Float64 SVD rank drop distorted apparent Δr / Δdf while exact ℚ rank remained intact!</p>' : ''}
      </div>\`;
  } catch (err) {
    $('#chamberEDualLedger').innerHTML = \`<div class="panel"><span class="pill pill-rose">Parse Error: \${esc(err.message)}</span></div>\`;
  }
}
$('#btnRunE').addEventListener('click', runChamberE);
$$('[data-preset-e]').forEach((b) => b.addEventListener('click', () => {
  const m = {
    geo01: ['[[1,0],[0,1]]', '[1e13,0]', ''],
    b1: ['[[1,0],[0,1]]', '[100,0]', ''],
    b2: ['[[1,0]]', '[0,1e-4]', ''],
    b4: ['[[1,0],[0,1]]', '[0,0]', '[[1,0,0.9],[0,1,0],[0.9,0,1]]'],
    b5: ['[[1,0],[0,1]]', '[1,0]', '[[1,0,4],[0,1,0],[4,0,25]]']
  }[b.dataset.presetE];
  $('#eM0').value = m[0]; $('#eRow').value = m[1]; $('#eCov').value = m[2];
  runChamberE();
}));

// Chamber F
function runChamberF() {
  const alpha = Number($('#fAlpha').value), rho = Number($('#fRho').value), delta = Number($('#fDelta').value), tAlpha = Number($('#fTestAlpha').value);
  $('#fAlphaVal').textContent = alpha.toFixed(2); $('#fRhoVal').textContent = rho.toFixed(2); $('#fDeltaVal').textContent = delta.toFixed(2);
  const cov = [[1, 0, rho], [0, 1, 0], [rho, 0, 1]];
  const res = analyzeInformationVsConditioningStepV7([[1, 0], [0, 1]], [alpha, 0], cov, { anomaly_delta: delta, test_alpha: tAlpha });
  state.lastChamberF = { alpha, rho, delta, tAlpha, res };
  const sch = res.schur_complement_innovation_and_examination, ex = res.exact_algebraic_and_statistical_geometry_Q.after;
  const h = decodeMathScalar(sch.estimation_leverage_h_eff).jsValue, ef = decodeMathScalar(sch.residual_examination_fraction).jsValue;
  const ncp = decodeMathScalar(sch.ncp_at_declared_delta).jsValue, pwr = decodeMathScalar(sch.detection_power_at_alpha).jsValue;

  $('#chamberFOut').innerHTML = \`
    <div class="kv-grid">
      <div class="kv-box"><div class="kv-label">Innovation ã₁ = α − ρ</div><div class="kv-val kv-brass">\${sch.conditional_innovation_a_tilde[0].toFixed(4)}</div></div>
      <div class="kv-box"><div class="kv-label">Exact Total BLUE Var (ℚ)</div><div class="kv-val kv-teal">\${esc(ex.exact_total_blue_variance_Q)} (\${formatMathScalar(ex.exact_total_blue_variance_float, 4)})</div></div>
      <div class="kv-box"><div class="kv-label">Leverage h_eff (Estimation)</div><div class="kv-val kv-teal">\${(h * 100).toFixed(2)}%</div></div>
      <div class="kv-box"><div class="kv-label">Exam Fraction (1 − h_eff)</div><div class="kv-val kv-champ">\${(ef * 100).toFixed(2)}%</div></div>
      <div class="kv-box"><div class="kv-label">Normalized λ_ncp(δ=\${delta.toFixed(1)})</div><div class="kv-val kv-champ">\${ncp.toFixed(4)}</div></div>
      <div class="kv-box"><div class="kv-label">Actual χ²₁ Power (α=\${tAlpha})</div><div class="kv-val kv-brass">\${(pwr * 100).toFixed(2)}%</div></div>
    </div>
    <p class="small"><strong>Exact Complementarity Check:</strong> <code>h_eff + (1 − h_eff) = \${(h + ef).toFixed(12)}</code> · <strong>Zero-Innovation Row?</strong> <span class="pill \${sch.zero_innovation_row_detected ? 'pill-champ' : 'pill-brass'}">\${String(sch.zero_innovation_row_detected)}</span></p>
    <p class="small">Note: Normalized non-centrality <code>λ_ncp</code> grows linearly in <code>δ²/s</code>, whereas actual statistical detection probability saturates nonlinearly in <code>[α_test, 1]</code> via exact χ²₁ tail probability.</p>\`;

  // Render live dual-curve SVG over alpha in [-1.5, 2.5]
  const ptsH = [], ptsE = [], ptsP = [], s = 1 - rho * rho;
  for (let i = 0; i <= 80; i++) {
    const a = -1.5 + (4.0 * i) / 80, at = a - rho, q = at * at, hv = q / (s + q), ev = 1 - hv;
    const p = chi2Df1DetectionPower((ev / s) * delta * delta, tAlpha);
    const x = 44 + (i / 80) * 536;
    ptsH.push(\`\${x},\${205 - hv * 165}\`);
    ptsE.push(\`\${x},\${205 - ev * 165}\`);
    ptsP.push(\`\${x},\${205 - p * 165}\`);
  }
  const xCur = 44 + ((alpha + 1.5) / 4.0) * 536, xRho = 44 + ((rho + 1.5) / 4.0) * 536;
  $('#chamberFSvg').innerHTML = \`
    <line x1="44" y1="40" x2="580" y2="40" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3,4"/>
    <line x1="44" y1="205" x2="580" y2="205" stroke="rgba(255,255,255,0.2)"/>
    <line x1="\${xRho}" y1="30" x2="\${xRho}" y2="210" stroke="#e9d39c" stroke-dasharray="5,4" stroke-width="1.4"/>
    <polyline points="\${ptsH.join(' ')}" fill="none" stroke="#38b2a0" stroke-width="2.4"/>
    <polyline points="\${ptsE.join(' ')}" fill="none" stroke="#e9d39c" stroke-width="2.4"/>
    <polyline points="\${ptsP.join(' ')}" fill="none" stroke="#d8b36a" stroke-width="1.8" stroke-dasharray="4,3"/>
    <line x1="\${xCur}" y1="30" x2="\${xCur}" y2="210" stroke="#e05a72" stroke-width="1.8"/>
    <text x="50" y="22" fill="#38b2a0" font-size="10" font-family="Consolas,monospace">— h_eff (Estimation Leverage)</text>
    <text x="235" y="22" fill="#e9d39c" font-size="10" font-family="Consolas,monospace">— 1−h_eff (Exam Fraction)</text>
    <text x="415" y="22" fill="#d8b36a" font-size="10" font-family="Consolas,monospace">-- χ²₁ Detection Power</text>
    <text x="\${Math.min(480, Math.max(46, xRho + 4))}" y="228" fill="#e9d39c" font-size="9.5" font-family="Consolas,monospace">Zero-Innov α=ρ=\${rho.toFixed(2)}</text>
    <text x="44" y="236" fill="#9da6b5" font-size="9.5" font-family="Consolas,monospace">α = -1.5</text>
    <text x="530" y="236" fill="#9da6b5" font-size="9.5" font-family="Consolas,monospace">α = +2.5</text>\`;
}
['#fAlpha','#fRho','#fDelta','#fTestAlpha'].forEach((s) => $(s).addEventListener('input', runChamberF));
$$('[data-f-snap]').forEach((b) => b.addEventListener('click', () => {
  const v = b.dataset.fSnap === '0.9' ? Number($('#fRho').value) : Number(b.dataset.fSnap);
  $('#fAlpha').value = v; runChamberF();
}));
$('#btnCapF').addEventListener('click', () => state.lastChamberF && addPacketEntry({ kind: 'CHAMBER_F_COMPLEMENTARITY', title: \`Complementarity α=\${state.lastChamberF.alpha}, ρ=\${state.lastChamberF.rho}\`, payload: state.lastChamberF }));

// ---- Room 4: Generative Comparative Workbench ----
function renderWorkbench() {
  const cards = $('#workbenchPairCards');
  cards.innerHTML = COMPARATIVE_PAIRINGS.map((p) => \`
    <button type="button" class="panel" data-comp="\${p.id}" style="text-align:left;cursor:pointer;border-color:\${p.id === state.selectedCompId ? 'var(--brass)' : 'var(--slate-line)'};background:\${p.id === state.selectedCompId ? 'rgba(216,179,106,0.12)' : 'var(--bg-elev)'};">
      <span class="pill pill-teal">EXECUTABLE</span>
      <div style="font-weight:700;margin-top:6px;font-size:0.84rem;color:var(--ink);">\${esc(p.left)}</div>
      <div style="font-size:0.8rem;color:var(--brass);">× \${esc(p.right)}</div>
    </button>\`).join('');
  cards.querySelectorAll('[data-comp]').forEach((b) => b.addEventListener('click', () => { state.selectedCompId = b.dataset.comp; renderWorkbench(); }));
  renderWorkbenchControls();
  executeWorkbench();
}

function renderWorkbenchControls() {
  const p = COMPARATIVE_PAIRINGS.find((x) => x.id === state.selectedCompId);
  let extra = '';
  if (p.id === 'ECLIPSE_X_INNOVATION') extra = \`<div class="control-row"><div class="field"><label>Control-Variate Correlation ρ₂₃: <span id="wbRho23Val">0.9900</span></label><input id="wbRho23" type="range" min="0" max="0.9999" step="0.0001" value="0.99" /></div></div>\`;
  if (p.id === 'COMPLEMENTARITY_X_SEQUENTIAL') extra = \`<div class="control-row"><div class="field"><label>Step-1 Precision Gain g₁: <span id="wbG1Val">2.00</span></label><input id="wbG1" type="range" min="0.5" max="5" step="0.25" value="2.0" /></div><div class="field"><label>Step-2 Probe α: <span id="wbPAVal">0.50</span></label><input id="wbPA" type="range" min="-0.5" max="1.5" step="0.1" value="0.5" /></div></div>\`;
  if (p.id === 'INFO_GAIN_X_OBJECTIVES') extra = \`<div class="control-row"><div class="field"><label>Baseline x₁ Gain g₀ (Anisotropy): <span id="wbG0Val">10</span></label><input id="wbG0" type="range" min="1" max="20" step="1" value="10" /></div></div>\`;
  if (p.id === 'GLUING_X_ROBUST_ESTIMATOR') extra = \`<div class="control-row"><div class="field"><label>Robust Downweight Assumed v₃: <span id="wbV3Val">8</span></label><input id="wbV3" type="range" min="1" max="16" step="1" value="8" /></div></div>\`;
  $('#workbenchControls').innerHTML = \`<p class="small" style="margin:0 0 6px;"><strong>Shared Question:</strong> \${esc(p.question)}</p><p class="small" style="margin:0 0 8px;"><strong>Assumptions:</strong> \${esc(p.assumptions)}</p>\${extra}\`;
  ['#wbRho23', '#wbG1', '#wbPA', '#wbG0', '#wbV3'].forEach((sel) => {
    const el = $(sel);
    if (el) el.addEventListener('input', executeWorkbench);
  });
}

function executeWorkbench() {
  const params = {};
  if ($('#wbRho23')) { params.rho23 = Number($('#wbRho23').value); const s = $('#wbRho23Val'); if (s) s.textContent = params.rho23.toFixed(4); }
  if ($('#wbG1')) { params.step1_precision_gain = Number($('#wbG1').value); const s = $('#wbG1Val'); if (s) s.textContent = params.step1_precision_gain.toFixed(2); }
  if ($('#wbPA')) { params.probe_alpha = Number($('#wbPA').value); const s = $('#wbPAVal'); if (s) s.textContent = params.probe_alpha.toFixed(2); }
  if ($('#wbG0')) { params.baseline_x1_gain = Number($('#wbG0').value); const s = $('#wbG0Val'); if (s) s.textContent = String(params.baseline_x1_gain); }
  if ($('#wbV3')) { params.assumed_v3 = Number($('#wbV3').value); const s = $('#wbV3Val'); if (s) s.textContent = String(params.assumed_v3); }
  const res = runComparativeComposition(state.selectedCompId, params);
  state.lastWorkbench = res;
  $('#workbenchOutput').innerHTML = \`
    <span class="pill pill-teal">\${esc(res.composition_class)}</span>
    <span class="pill pill-champ">\${esc(res.new_finding_tag || 'COMPARATIVE')}</span>
    <h3 style="margin-top:8px;">\${esc(res.title)}</h3>
    <pre class="code-box">\${esc(JSON.stringify(res, null, 2))}</pre>\`;
}
$('#btnRunWorkbench').addEventListener('click', executeWorkbench);
$('#btnCapWorkbench').addEventListener('click', () => state.lastWorkbench && addPacketEntry({ kind: 'COMPARATIVE_WORKBENCH_ENCOUNTER', title: state.lastWorkbench.title, payload: state.lastWorkbench }));
$('#btnSaveSpecProp').addEventListener('click', () => {
  const t = $('#wpTitle').value.trim(), body = $('#wpBody').value.trim();
  if (!t) return;
  addPacketEntry({ kind: 'VISITING_RESEARCHER_SPECULATIVE_PROPOSITION', title: t, payload: { speculative_only: true, active_pairing: state.selectedCompId, proposition_and_falsifier: body } });
  $('#wpTitle').value = ''; $('#wpBody').value = '';
});

// ---- Room 5: Counterexample Cabinet ----
$$('#cabinetFilterBar .subtab').forEach((b) => b.addEventListener('click', () => {
  state.cabinetFilter = b.dataset.cfilter;
  $$('#cabinetFilterBar .subtab').forEach((x) => x.classList.toggle('active', x === b));
  renderCabinet();
}));

function renderCabinet() {
  const list = COUNTEREXAMPLE_CABINET.filter((e) => state.cabinetFilter === 'ALL' || (state.cabinetFilter === 'REMEDIATED' ? e.status.startsWith('REMEDIATED') : e.status === state.cabinetFilter));
  $('#cabinetList').innerHTML = list.map((e) => \`
    <button type="button" class="panel" data-ce="\${e.id}" style="text-align:left;cursor:pointer;border-color:\${e.id === state.selectedCeId ? 'var(--brass)' : 'var(--slate-line)'};background:\${e.id === state.selectedCeId ? 'rgba(216,179,106,0.12)' : 'var(--bg-panel)'};">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
        <strong class="mono" style="color:var(--brass);">\${esc(e.id)}</strong>
        <span class="pill \${e.status === 'PREREGISTERED_FALSIFICATION' ? 'pill-rose' : (e.status === 'OPEN_SUCCESSOR_FINDING' ? 'pill-champ' : 'pill-teal')}">\${esc(e.status)}</span>
      </div>
      <div style="font-size:0.86rem;margin-top:4px;color:var(--ink);">\${esc(e.title)}</div>
    </button>\`).join('');
  $('#cabinetList').querySelectorAll('[data-ce]').forEach((b) => b.addEventListener('click', () => { state.selectedCeId = b.dataset.ce; renderCabinet(); }));
  const sel = COUNTEREXAMPLE_CABINET.find((e) => e.id === state.selectedCeId) || list[0];
  if (sel) renderCabinetDetail(sel);
}

function renderCabinetDetail(e) {
  $('#cabinetDetail').innerHTML = \`
    <span class="pill pill-vellum">\${esc(e.id)} · \${esc(e.status)}</span>
    <h3 style="margin-top:8px;">\${esc(e.title)}</h3>
    <p class="muted small"><strong>Originating Edition:</strong> \${esc(e.edition)}</p>
    <div style="font-size:0.84rem;display:grid;gap:6px;">
      <div><strong>1. Proposition Examined:</strong> \${esc(e.proposition)}</div>
      <div><strong>2. Executable Input:</strong> <code>\${esc(e.input_desc)}</code></div>
      <div><strong>3. Actual Observed Return:</strong> \${esc(e.observed_original)}</div>
      <div><strong>4. Mathematical Explanation:</strong> \${esc(e.explanation)}</div>
      <div><strong>5. Successor Construction:</strong> \${esc(e.successor)}</div>
      <div><strong>6. Positive &amp; Negative Controls:</strong> \${esc(e.controls)}</div>
      <div><strong>7. Remaining Limits:</strong> \${esc(e.limits)}</div>
      <div><strong>8. Design Consequence:</strong> \${esc(e.consequence)}</div>
    </div>
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="btn btn-primary" id="btnReplayCe">Replay Original vs. Successor Live</button>
      <button type="button" class="btn" id="btnCapCe" style="color:#161920;background:#e8dec9;border-color:#9e8860;">Add to Packet</button>
    </div>
    <pre id="ceReplayBox" class="code-box" style="display:none;"></pre>\`;
  $('#btnReplayCe').addEventListener('click', () => {
    const out = replayCabinetEntry(e);
    const box = $('#ceReplayBox'); box.style.display = 'block'; box.textContent = JSON.stringify(out, null, 2);
  });
  $('#btnCapCe').addEventListener('click', () => addPacketEntry({ kind: 'COUNTEREXAMPLE_REPLAY', title: \`\${e.id}: \${e.title}\`, payload: { id: e.id, status: e.status, replay: replayCabinetEntry(e) } }));
}

function replayCabinetEntry(e) {
  const rk = e.replay.kind;
  if (rk === 'claim') return { original_defect_replay: replayHistoricalClaimDefect(e.replay.edition, e.replay.M, e.replay.c), successor_v07: evaluateClaimRelativeV7(e.replay.M, e.replay.c, { noise_model: 'UNIT_ISOTROPIC' }) };
  if (rk === 'geo01') return { v07_dual_geometry: analyzeInformationVsConditioningStepV7([[1,0],[0,1]], [1e13,0], null) };
  if (rk === 'seq01') return { v07_default_nonnegative: searchSequentialTrajectoriesV7([[1,0]], [{ id:'widen', probe:[0,1], cost:-1 }], { horizon:1, budget:0 }) };
  if (rk === 'obj01') return runComparativeComposition('INFO_GAIN_X_OBJECTIVES', {});
  if (rk === 'obj02') return runComparativeComposition('CLAIM_X_HIGHER_ORDER', {});
  if (rk === 'capacity14') return runComparativeComposition('CAPACITY_X_MOSAICS', {});
  if (rk === 'mosaic_s09') return { open_df0: evaluateCollectiveMosaicLoop(0.2, 0.8, false), closed_df1: evaluateCollectiveMosaicLoop(0.2, 0.8, true) };
  if (rk === 'mosaic_s11') return evaluateCollectiveMosaicLoop(0.02, 0.0, true);
  if (rk === 'hxc1_4') return { preserved_preregistered_verdict: false, identity_check_m2_n2: { ols_mse: computeAnalyticalFloat64GlsTraceMse([[1,0],[0,1]], [[1,0],[0,1]], [[1,0.8],[0.8,1]]).full_state_mse, gls_mse: computeAnalyticalFloat64GlsTraceMse([[1,0],[0,1]], [[1,0.8],[0.8,1]], [[1,0.8],[0.8,1]]).full_state_mse } };
  if (rk === 'hp2c_1') return { preserved_preregistered_verdict: false, post_hoc_repaired_exploratory_only: true };
  return { xc_03_v07_refusal: searchSequentialTrajectoriesV7([[1,0]], [{ id:'repeat', probe:[2,0], cost:1 }], { horizon:1, budget:5 }) };
}

$('#btnRunCustomProbe').addEventListener('click', () => {
  try {
    const M = JSON.parse($('#probeM').value), c = JSON.parse($('#probeC').value);
    const res = probeCustomCounterexample({ M, c });
    state.lastCustomProbe = { M, c, res };
    $('#customProbeOut').innerHTML = \`<p class="small"><strong>Distinctions Challenged:</strong> \${res.distinctions_challenged.map((d) => \`<span class="pill pill-rose">\${esc(d)}</span>\`).join(' ')}</p><pre class="code-box">\${esc(JSON.stringify(res, null, 2))}</pre>\`;
  } catch (err) { $('#customProbeOut').innerHTML = \`<span class="pill pill-rose">\${esc(err.message)}</span>\`; }
});
$('#btnSaveCustomProbe').addEventListener('click', () => state.lastCustomProbe && addPacketEntry({ kind: 'CUSTOM_COUNTEREXAMPLE_PROBE', title: 'Custom Probe: ' + JSON.stringify(state.lastCustomProbe.c), payload: state.lastCustomProbe }));

// ---- Room 6: Untraveled Territories & Retrospective ----
$$('#room-horizons .subtab').forEach((b) => b.addEventListener('click', () => {
  $$('#room-horizons .subtab').forEach((x) => x.classList.toggle('active', x === b));
  $('#htab-territories').style.display = b.dataset.htab === 'territories' ? 'block' : 'none';
  $('#htab-retrospective').style.display = b.dataset.htab === 'retrospective' ? 'block' : 'none';
}));

function renderHorizons() {
  $('#territoriesGrid').innerHTML = UNTRAVELED_TERRITORIES.map((t) => \`
    <article class="panel panel-wild">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
        <span class="pill pill-champ">\${esc(t.id)} · UNTRAVELED TERRITORY</span>
        <span class="pill pill-brass">\${esc(t.origin_tag)}</span>
      </div>
      <h3 style="margin-top:8px;">\${esc(t.title)}</h3>
      <div style="font-size:0.82rem;display:grid;gap:5px;color:var(--ink);">
        <div><strong>Question:</strong> \${esc(t.question)}</div>
        <div class="small"><strong>Why available now:</strong> \${esc(t.why_available)}</div>
        <div class="small"><strong>Literature companions:</strong> \${esc(t.literature)}</div>
        <div class="small"><strong>Constructive experiment:</strong> \${esc(t.experiment)}</div>
        <div class="small"><strong>Potential falsifier:</strong> \${esc(t.falsifier)}</div>
        <div class="small"><strong>Beyond TD613:</strong> \${esc(t.beyond_td613)}</div>
      </div>
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" data-stage-t="\${t.id}">Stage Commission in Packet</button>
      </div>
    </article>\`).join('');
  $('#territoriesGrid').querySelectorAll('[data-stage-t]').forEach((b) => b.addEventListener('click', () => {
    const t = UNTRAVELED_TERRITORIES.find((x) => x.id === b.dataset.stageT);
    addPacketEntry({ kind: 'UNTRAVELED_TERRITORY_COMMISSION', title: \`\${t.id}: \${t.title}\`, payload: { id: t.id, starting_commission: t.commission, falsifier: t.falsifier } });
  }));

  $('#retrospectiveContainer').innerHTML = \`
    <span class="pill pill-vellum">CANDID INTELLECTUAL RETROSPECTIVE · AUTHOR: KENOUGH</span>
    <h3 style="margin-top:8px;">Accounting for Inherited, Recovered, Derived &amp; Corrected Work</h3>
    <p class="muted small">\${esc(INTELLECTUAL_RETROSPECTIVE.posture)}</p>
    \${INTELLECTUAL_RETROSPECTIVE.sections.map((sec) => \`<h4>\${esc(sec.heading)}</h4><ul style="font-size:0.88rem;line-height:1.55;">\${sec.bullets.map((b) => \`<li>\${esc(b)}</li>\`).join('')}</ul>\`).join('')}\`;
}

// ---- Room 7: Inheritance Atlas ----
$$('#inhFilterBar .subtab').forEach((b) => b.addEventListener('click', () => {
  state.inhFilter = b.dataset.ifilter;
  $$('#inhFilterBar .subtab').forEach((x) => x.classList.toggle('active', x === b));
  renderInheritance();
}));
function renderInheritance() {
  const rows = INHERITANCE_ATLAS.filter((r) => state.inhFilter === 'ALL' || r.rubric_class === state.inhFilter || r.transfer_status === state.inhFilter);
  $('#inhTableBody').innerHTML = rows.map((r) => \`
    <tr>
      <td class="mono">\${esc(r.id)}</td>
      <td><strong>\${esc(r.name)}</strong><div class="small mono">\${esc(r.source)}</div></td>
      <td><span class="pill \${r.rubric_class === 'UNSUPPORTED_CORRESPONDENCE' ? 'pill-rose' : 'pill-brass'}">\${esc(r.rubric_class)}</span></td>
      <td><span class="pill \${r.transfer_status === 'DEMONSTRATED_TRANSFER' ? 'pill-teal' : (r.transfer_status === 'UNSUPPORTED_CORRESPONDENCE' ? 'pill-rose' : 'pill-champ')}">\${esc(r.transfer_status)}</span></td>
      <td class="small">\${esc(r.target)}</td>
      <td class="small">\${esc(r.notes)}</td>
    </tr>\`).join('');
}

// ---- Portable Investigation Packet Drawer (Export JSON + MD & Non-Mutating Reimport) ----
function toggleDrawer(force) {
  const d = $('#packetDrawer'), open = force !== undefined ? force : !d.classList.contains('open');
  d.classList.toggle('open', open);
  d.setAttribute('aria-hidden', String(!open));
}
$('#btnOpenPacket').addEventListener('click', () => toggleDrawer(true));
$('#btnClosePacket').addEventListener('click', () => toggleDrawer(false));

function addPacketEntry(entry) {
  state.packetEntries.push({ captured_at: new Date().toISOString(), active_room: state.activeRoom, ...entry });
  renderPacketDrawer();
}

function buildPacketObject() {
  return {
    schema: 'td613.wild-field-atlas.investigation-packet/v1',
    atlas_edition_id: ATLAS_METADATA.edition_id,
    exported_at: new Date().toISOString(),
    investigator_identity: $('#pktAuthor').value.trim() || 'Unspecified Visiting Intelligence',
    immutable_historical_digests: ATLAS_METADATA.preserved_exploratory_digests,
    active_room: state.activeRoom,
    unresolved_question_or_next_proposal: $('#pktQuestion').value.trim(),
    authority: { visiting_packet_only: true, mutates_historical_atlas: false, empirical_replication_credit: 0, human_closure_required: true },
    captured_entries: state.packetEntries
  };
}

function buildPacketMarkdown(pkt) {
  const fence = '\\x60\\x60\\x60';
  const tick = '\\x60';
  return [
    '# Portable Investigation Packet — ' + pkt.atlas_edition_id,
    '- **Investigator:** ' + pkt.investigator_identity,
    '- **Exported:** ' + pkt.exported_at,
    '- **Active Room:** ' + pkt.active_room,
    '- **Authority:** Visiting Packet Only · Non-Mutating · ' + tick + 'empirical_replication_credit = 0' + tick,
    '',
    '## Unresolved Question / Next Investigation',
    pkt.unresolved_question_or_next_proposal || '*(None entered)*',
    '',
    '## Captured Entries (' + pkt.captured_entries.length + ')',
    ...pkt.captured_entries.map((e, i) => '### ' + (i + 1) + '. [' + e.kind + '] ' + e.title + '\\n' + fence + 'json\\n' + JSON.stringify(e.payload, null, 2) + '\\n' + fence),
    '',
    'OPERAHOUSE ≠ OPERA ≠ PERFORMER · 𝌋‌⟐'
  ].join('\\n');
}

function renderPacketDrawer() {
  $('#packetCountBadge').textContent = String(state.packetEntries.length);
  $('#drawerCount').textContent = String(state.packetEntries.length);
  const el = $('#packetItemsList');
  if (!state.packetEntries.length) { el.innerHTML = '<p class="small">No entries captured yet.</p>'; }
  else {
    el.innerHTML = state.packetEntries.map((e, i) => \`<div class="packet-item"><span class="pill pill-brass">\${esc(e.kind)}</span> <strong style="font-size:0.83rem;">\${esc(e.title)}</strong><div class="small mono">\${esc(e.captured_at)}</div></div>\`).join('');
  }
  const ov = $('#visitingOverlayMount');
  if (state.visitingOverlay) {
    ov.innerHTML = \`<div class="visiting-overlay-box"><span class="pill pill-teal">VISITING_INTELLIGENCE_OVERLAY (SEGREGATED · READ-ONLY)</span><div class="small" style="margin-top:6px;"><strong>Author:</strong> \${esc(state.visitingOverlay.investigator_identity)} · <strong>Entries:</strong> \${state.visitingOverlay.captured_entries.length}</div><div class="small"><strong>Next Question:</strong> \${esc(state.visitingOverlay.unresolved_question_or_next_proposal || '—')}</div></div>\`;
  } else ov.innerHTML = '';
}

function triggerDownload(filename, text, mime) {
  const blob = new Blob([text], { type: mime }), url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
$('#btnExportJson').addEventListener('click', () => {
  const pkt = buildPacketObject();
  const rt = verifyLosslessMathReceiptRoundTrip(pkt);
  if (!rt.ok) { alert('Lossless scalar verification failed: ' + rt.reason); return; }
  window.__LAST_EXPORTED_PACKET_JSON = JSON.stringify(pkt, null, 2);
  triggerDownload('wild_field_investigation_packet.json', window.__LAST_EXPORTED_PACKET_JSON, 'application/json');
});
$('#btnExportMd').addEventListener('click', () => {
  const md = buildPacketMarkdown(buildPacketObject());
  window.__LAST_EXPORTED_PACKET_MD = md;
  triggerDownload('wild_field_investigation_packet.md', md, 'text/markdown');
});
$('#btnClearPacket').addEventListener('click', () => { state.packetEntries = []; renderPacketDrawer(); });

function loadVisitingJson(txt) {
  try {
    const obj = JSON.parse(txt);
    if (obj.schema !== 'td613.wild-field-atlas.investigation-packet/v1' || !Array.isArray(obj.captured_entries)) throw new Error('Invalid packet schema');
    state.visitingOverlay = obj;
    renderPacketDrawer();
  } catch (err) { alert('Packet reimport refused (fail-closed): ' + err.message); }
}
$('#btnReimportPacket').addEventListener('click', () => loadVisitingJson($('#pktImportText').value));
$('#pktImportFile').addEventListener('change', (e) => {
  const f = e.target.files?.[0]; if (!f) return;
  f.text().then((txt) => { $('#pktImportText').value = txt; loadVisitingJson(txt); });
});

// Expose read-only programmatic inspection hooks for visiting intelligences / qualification harness
window.TD613_WILD_FIELD_ATLAS = Object.freeze({
  metadata: ATLAS_METADATA,
  runSelfTest: runAtlasMathSelfTest,
  evaluateClaimV7: evaluateClaimRelativeV7,
  analyzeStepV7: analyzeInformationVsConditioningStepV7,
  runComparativeComposition,
  probeCustomCounterexample,
  buildPacketObject,
  buildPacketMarkdown,
  loadVisitingPacket: loadVisitingJson,
  setRoom
});

// Boot cleanly
initEntryway();
initCartographyControls();
renderPacketDrawer();
</script>
</body>
</html>`;

const outPath = path.join(HERE, 'Wild_Field_Geometry_of_Acquisition_Atlas.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(JSON.stringify({ built: outPath, bytes: fs.statSync(outPath).size }, null, 2));
