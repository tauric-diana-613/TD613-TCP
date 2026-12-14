/**
 * Recon Salon — Wild Field Reconstruction Laboratory
 * Additive Presentation Controller (recon-salon-preview/v1.0.1)
 *
 * Strictly presentation-only. Does not alter or intercept any mathematical
 * computation or custody handler inside frozen ../reconstruction-lab/lab-ui.js.
 */

const ALLOWED_MATERIALS = new Set([
  'SALON_PARTICIPANT_SOP_V2_1.md',
  'EVIDENCE_CAPSULE_V2_1.md',
  'ADR_REGISTER_V2_1.md',
  'RECONCILED_DEFECT_REGISTER_V2_1.json',
]);

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const materialsDrawer = document.getElementById('materials-drawer');
const provenanceDrawer = document.getElementById('provenance-drawer');
const btnToggleMaterials = document.getElementById('btn-toggle-materials');
const btnToggleProvenance = document.getElementById('btn-toggle-provenance');
const btnCloseMaterials = document.getElementById('btn-close-materials');
const btnCloseProvenance = document.getElementById('btn-close-provenance');
const readerBox = document.getElementById('material-reader-box');
const readerTitle = document.getElementById('material-reader-title');
const readerRaw = document.getElementById('material-reader-raw');
const readerContent = document.getElementById('material-reader-content');
const provenanceContent = document.getElementById('provenance-content');

function setDrawerState(drawer, toggleBtn, open) {
  if (!drawer || !toggleBtn) return;
  drawer.classList.toggle('hidden', !open);
  drawer.hidden = !open;
  toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

async function openMaterialDocument(filename) {
  if (!ALLOWED_MATERIALS.has(filename)) return;
  setDrawerState(provenanceDrawer, btnToggleProvenance, false);
  setDrawerState(materialsDrawer, btnToggleMaterials, true);
  if (readerBox && readerTitle && readerRaw && readerContent) {
    readerBox.classList.remove('hidden');
    readerTitle.textContent = filename;
    readerRaw.href = `./materials/${filename}`;
    readerContent.textContent = `Loading ${filename}...`;
    try {
      const resp = await fetch(`./materials/${filename}`, { cache: 'no-cache' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      readerContent.textContent = text;
      materialsDrawer?.scrollIntoView({ block: 'start' });
    } catch (err) {
      readerContent.textContent = `Unable to load ${filename}: ${err?.message || err}`;
    }
  }
}

let provenanceLoaded = false;
async function openProvenanceDrawer() {
  const nextOpen = provenanceDrawer?.classList.contains('hidden');
  setDrawerState(materialsDrawer, btnToggleMaterials, false);
  setDrawerState(provenanceDrawer, btnToggleProvenance, Boolean(nextOpen));
  if (!nextOpen || provenanceLoaded || !provenanceContent) return;
  try {
    const resp = await fetch('./preview-provenance.json', { cache: 'no-cache' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    provenanceLoaded = true;
    const filesRows = (data.files || [])
      .slice(0, 14)
      .map((f) => `<tr><td><code>${esc(f.served_path)}</code></td><td><code>${esc(f.classification)}</code></td><td>${f.bytes}</td><td><code>${esc(f.sha256.slice(0, 16))}…</code></td></tr>`)
      .join('');
    provenanceContent.innerHTML = `
      <div class="notice">
        Commission: <strong>${esc(data.commission)}</strong> |
        Frozen Source: <code>${esc(data.frozen_source_commit)}</code> (PR #${esc(data.research_pr)}) |
        Presentation Version: <code>${esc(data.presentation_layer_version)}</code> |
        Frozen Files: <strong>${data.counts?.frozen_files ?? 0}</strong> |
        Presentation Overlay Files: <strong>${data.counts?.presentation_files ?? 0}</strong>
      </div>
      <div class="notice">
        <strong>Preserved Scientific &amp; Authority Ceilings:</strong>
        Hosted Frontier: <code>${esc(data.preserved_ceilings?.hosted_frontier)}</code> ·
        Western Horizon: <code>${esc(data.preserved_ceilings?.western_horizon)}</code> ·
        Aperture Replay: <code>${esc(data.preserved_ceilings?.aperture_replay_stability)}</code> ·
        Qualification Authority: <code>${esc(data.preserved_ceilings?.scientific_qualification_authority)}</code> ·
        Release Conduit: <code>${esc(data.preserved_ceilings?.release_conduit)}</code>
      </div>
      <table>
        <thead><tr><th>Served Path</th><th>Classification</th><th>Bytes</th><th>SHA-256 Prefix</th></tr></thead>
        <tbody>${filesRows}</tbody>
      </table>
      <p class="muted">Showing first 14 of ${data.files?.length ?? 0} staged assets. Inspect full manifest at <a class="link-inline" href="./preview-provenance.json" target="_blank" rel="noopener noreferrer">preview-provenance.json</a>.</p>
    `;
  } catch (err) {
    provenanceContent.innerHTML = `<div class="notice">Unable to load preview provenance manifest: ${esc(err?.message || err)}</div>`;
  }
}

btnToggleMaterials?.addEventListener('click', () => {
  const nextOpen = materialsDrawer?.classList.contains('hidden');
  setDrawerState(provenanceDrawer, btnToggleProvenance, false);
  setDrawerState(materialsDrawer, btnToggleMaterials, Boolean(nextOpen));
});

btnCloseMaterials?.addEventListener('click', () => {
  setDrawerState(materialsDrawer, btnToggleMaterials, false);
});

btnToggleProvenance?.addEventListener('click', openProvenanceDrawer);

btnCloseProvenance?.addEventListener('click', () => {
  setDrawerState(provenanceDrawer, btnToggleProvenance, false);
});

document.querySelectorAll('[data-material-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const file = btn.getAttribute('data-material-view');
    if (file) openMaterialDocument(file);
  });
});

// Keyboard arrow-key navigation across the 7 chamber tabs
const tabList = document.querySelector('[role="tablist"]');
if (tabList) {
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  tabList.addEventListener('keydown', (ev) => {
    const currentIdx = tabs.indexOf(document.activeElement);
    if (currentIdx === -1) return;
    let nextIdx = null;
    if (ev.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
    else if (ev.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    else if (ev.key === 'Home') nextIdx = 0;
    else if (ev.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx === null) return;
    ev.preventDefault();
    tabs[nextIdx].focus();
    tabs[nextIdx].click();
  });
}
