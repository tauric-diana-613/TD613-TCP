/**
 * 𝌋 Vixen Cybernetics — Works Analytical Estate (Catalog | Analytical Estate).
 *
 * RP-06: Computes live corpus analytics directly from #vixen-corpus-bundle and
 * session manifestos/editions while strictly tagging every card with one of
 * four explicit epistemic tiers: OBSERVED | DERIVED | QUALITATIVE | SPECULATIVE.
 *
 * Authority: OPERAHOUSE != OPERA != PERFORMER · empirical_replication_credit = 0 ·
 * human_closure_required = true · release_authority = false.
 */

import { deriveCorpusMetrics } from './vixen-opera-edition.mjs';
import { readManifestoStore } from './vixen-salon-manifestos.mjs';

export const WORKS_ANALYTICS_SCHEMA = 'td613.vixen.works-analytics/v1';

export const EPISTEMIC_TIERS = Object.freeze([
  Object.freeze({ id: 'OBSERVED', label: 'OBSERVED · Recorded File & Manifest Facts', desc: 'Directly tallied from #vixen-corpus-bundle linked_sources, gate flags, and instruments.' }),
  Object.freeze({ id: 'DERIVED', label: 'DERIVED · Computed Partition & Format Aggregations', desc: 'Deterministic ratios and sensitivity bounds computed from observed records.' }),
  Object.freeze({ id: 'QUALITATIVE', label: 'QUALITATIVE · Thematic Cluster & Role Boundaries', desc: 'Curatorial grouping labels and plane assignments retained subject to review.' }),
  Object.freeze({ id: 'SPECULATIVE', label: 'SPECULATIVE · Unratified Cross-Work Proposals', desc: 'Provisional frontier questions & local Salon Manifestos (empirical credit = 0).' })
]);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export function computeWorksAnalyticalEstate(corpus, { manifestos = null, activeEdition = null } = {}) {
  const m = deriveCorpusMetrics(corpus);
  const works = Array.isArray(corpus?.works) ? corpus.works : [];
  const instruments = Array.isArray(corpus?.instruments) ? corpus.instruments : [];
  const mans = Array.isArray(manifestos) ? manifestos : readManifestoStore();

  const statusCounts = {};
  const protocolCoverage = new Map();
  let totalBytes = 0;

  for (const w of works) {
    const st = w.identity_status || 'UNSPECIFIED';
    statusCounts[st] = (statusCounts[st] || 0) + 1;
    for (const s of (w.linked_sources || [])) {
      totalBytes += Number(s?.byte_length || 0);
    }
    for (const pid of (w.protocols || [])) {
      protocolCoverage.set(pid, (protocolCoverage.get(pid) || 0) + 1);
    }
  }

  const clusterBreakdown = (Array.isArray(corpus?.clusters) ? corpus.clusters : []).map((cl) => {
    const cWorks = works.filter((w) => w.cluster === cl.id);
    const cMans = cWorks.reduce((n, w) => n + (w.linked_sources?.length || 0), 0);
    const cGates = cWorks.filter((w) => w.human_gate_required).length;
    return {
      id: cl.id,
      short: cl.short || cl.id,
      title: cl.title || cl.id,
      workCount: cWorks.length,
      manifestationCount: cMans,
      gateCount: cGates,
      planes: cl.planes || []
    };
  });

  const sortedProtocols = [...protocolCoverage.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([id, count]) => ({
      id,
      count,
      title: instruments.find((i) => i.instrument_id === id)?.title || id
    }));

  return Object.freeze({
    schema: WORKS_ANALYTICS_SCHEMA,
    empirical_replication_credit: 0,
    release_authority: false,
    observed: {
      workCount: m.workCount,
      manifestationCount: m.manifestationCount,
      baselineWorkCount: m.baselineWorkCount,
      baselineManifestationCount: m.baselineManifestationCount,
      batchBWorkCount: m.batchBWorkCount,
      batchBManifestationCount: m.batchBManifestationCount,
      markdownFiles: m.formatCounts.markdownFiles,
      pdfFiles: m.formatCounts.pdfFiles,
      totalBytes,
      gateCount: m.gateCount,
      methodCount: m.methodCount
    },
    derived: {
      interval: [m.intervalLow, m.intervalHigh],
      partitionStates: m.partitionStates,
      dualWorks: m.formatCounts.dualWorks,
      mdOnlyWorks: m.formatCounts.mdOnlyWorks,
      pdfOnlyWorks: m.formatCounts.pdfOnlyWorks,
      meanManifestationsPerWork: m.workCount ? Number((m.manifestationCount / m.workCount).toFixed(2)) : 0,
      statusCounts,
      topProtocolBindings: sortedProtocols
    },
    qualitative: {
      clusterBreakdown
    },
    speculative: {
      savedManifestos: mans.length,
      ratifiedManifestos: mans.filter((x) => x.ratified).length,
      activeEditionId: activeEdition?.edition_id || 'edition-0000-baseline',
      openQuestionsNote: `${m.gateCount} .md/.pdf pairs remain UNADJUDICATED_PAIR; C5 Sui-Generis frontier propositions retain empirical credit 0.`
    }
  });
}

export function renderWorksAnalyticalEstate(host, corpus, {
  manifestos = null,
  activeEdition = null,
  onFilterSelect = null
} = {}) {
  if (!host || !corpus) return null;
  const stats = computeWorksAnalyticalEstate(corpus, { manifestos, activeEdition });
  const maxCl = Math.max(1, ...stats.qualitative.clusterBreakdown.map((c) => c.workCount));

  const clusterRows = stats.qualitative.clusterBreakdown.map((c) => `
    <div class="wa-bar-row">
      <button type="button" class="wa-filter-btn" data-wa-cluster="${esc(c.id)}">${esc(c.id)} · ${esc(c.short)}</button>
      <div class="wa-bar-track"><i style="width:${Math.round((c.workCount / maxCl) * 100)}%"></i></div>
      <span class="wa-bar-val">${c.workCount} Works · ${c.manifestationCount} files${c.gateCount ? ` · ${c.gateCount} gated` : ''}</span>
    </div>
  `).join('');

  const formatCards = [
    ['Dual (.md + .pdf)', stats.derived.dualWorks, 'DUAL'],
    ['Markdown only', stats.derived.mdOnlyWorks, 'MD'],
    ['PDF extracted only', stats.derived.pdfOnlyWorks, 'PDF'],
    ['Baseline (historical 32)', stats.observed.baselineWorkCount, 'BASELINE'],
    ['Batch-B admitted', stats.observed.batchBWorkCount, 'BATCH_B']
  ].map(([lbl, count, filterKey]) => `
    <button type="button" class="wa-stat-tile" data-wa-facet="${esc(filterKey)}">
      <strong>${count}</strong>
      <span>${esc(lbl)}</span>
    </button>
  `).join('');

  host.innerHTML = `
    <div class="wa-shell">
      <div class="wa-head">
        <div>
          <span class="eyebrow">01 · ANALYTICAL ESTATE · LIVE CORPUS TELEMETRY (NON-AUTHORITATIVE)</span>
          <h2>Works Structural &amp; Epistemic Breakdown</h2>
          <p>Computed live from the admitted catalog bundle. Every metric explicitly declares whether it is Observed, Derived, Qualitative, or Speculative — click any cluster or cohort tile to filter Catalog.</p>
        </div>
        <span class="tag gold">EMPIRICAL CREDIT: 0 · HUMAN CLOSURE REQUIRED</span>
      </div>

      <div class="wa-grid">
        <article class="wa-tier-card" data-epistemic="OBSERVED">
          <div class="wa-tier-badge">OBSERVED · Direct Manifest Tallies</div>
          <h3>Recorded Holdings</h3>
          <dl class="wa-dl">
            <div><dt>Canonical Work Routes</dt><dd>${stats.observed.workCount}</dd></div>
            <div><dt>Linked Manifestations</dt><dd>${stats.observed.manifestationCount} (${stats.observed.markdownFiles} .md + ${stats.observed.pdfFiles} .pdf)</dd></div>
            <div><dt>Recorded Cohort Split</dt><dd>${stats.observed.baselineWorkCount} Baseline (${stats.observed.baselineManifestationCount} files) + ${stats.observed.batchBWorkCount} Batch-B (${stats.observed.batchBManifestationCount} files)</dd></div>
            <div><dt>Declared Source Bytes</dt><dd>${(stats.observed.totalBytes / (1024 * 1024)).toFixed(2)} MiB</dd></div>
          </dl>
        </article>

        <article class="wa-tier-card" data-epistemic="DERIVED">
          <div class="wa-tier-badge">DERIVED · Deterministic Sensitivity &amp; Formats</div>
          <h3>Format &amp; Identity Bounds</h3>
          <p class="wa-note">Gate envelope <strong>[${stats.derived.interval[0]}, ${stats.derived.interval[1]}]</strong> across ${stats.derived.partitionStates} hypothetical partition states; mean ${stats.derived.meanManifestationsPerWork} manifestations per Work.</p>
          <div class="wa-tile-row">${formatCards}</div>
        </article>

        <article class="wa-tier-card" data-epistemic="QUALITATIVE">
          <div class="wa-tier-badge">QUALITATIVE · Cluster &amp; Plane Assignment</div>
          <h3>Thematic Cluster Distribution</h3>
          <div class="wa-bars">${clusterRows}</div>
        </article>

        <article class="wa-tier-card" data-epistemic="SPECULATIVE">
          <div class="wa-tier-badge">SPECULATIVE · Unratified Inquiry State</div>
          <h3>Open Questions &amp; Provisional Manifestos</h3>
          <p class="wa-note">${esc(stats.speculative.openQuestionsNote)}</p>
          <p class="wa-note">Active Opera Edition: <code>${esc(stats.speculative.activeEditionId)}</code> · Salon Manifestos: ${stats.speculative.ratifiedManifestos} ratified / ${stats.speculative.savedManifestos} saved.</p>
          <p class="wa-note">Top documentary method bindings: ${stats.derived.topProtocolBindings.slice(0, 4).map((p) => `${esc(p.id)} (${p.count})`).join(' · ')}</p>
        </article>
      </div>
    </div>
  `;

  if (typeof onFilterSelect === 'function') {
    host.querySelectorAll('[data-wa-cluster]').forEach((btn) => {
      btn.addEventListener('click', () => onFilterSelect({ cluster: btn.getAttribute('data-wa-cluster') }));
    });
    host.querySelectorAll('[data-wa-facet]').forEach((btn) => {
      btn.addEventListener('click', () => onFilterSelect({ facet: btn.getAttribute('data-wa-facet') }));
    });
  }

  return stats;
}
