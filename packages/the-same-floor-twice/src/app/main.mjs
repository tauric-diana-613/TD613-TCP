/**
 * ◆ SUCCESSOR · Full-Bleed Exhibition Shell & Universal AIx Spec / Copy-Draft Studio
 *
 * Zero boxed navbar, zero footer bar, zero Google-Forms chrome:
 *   - Floating whispered sculptural title (top-left, open space)
 *   - Floating Roman numeral constellation I..VII + whispered controls (top-right)
 *   - 100vw × 100vh living gallery stage
 *   - AIx Spec / Copy-Draft Studio modal embedding the Anti-Basic Creative Liberty Charter
 */
import { CONTRACT, prepareHandoff, authorizeEffect } from '../aix/contract.mjs';
import * as TG from '../tau-gate/index.mjs';
import * as apparatus from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/index.mjs';
import { DEFAULT_EXHIBITION_SPEC } from './exhibition-spec.mjs';
import { compileFromInput, AIX_DRAFT_EXAMPLES } from './aix-ingestor.mjs';
import { createExhibitionState } from './state.mjs';
import { createTauTypography, createRegisterJewel, createGuideGlyph } from './tau-typography.mjs';
import { createExhibitionGuide } from './exhibition-guide.mjs';
import { getIcosahedralSymmetryAxes } from './camera-3d.mjs';
import * as bodyOfLight from './body-of-light.mjs';
import { clearEl, domEl } from './safe-dom.mjs';
import { createFeaturedRoom } from '../rooms/room-featured.mjs';
import { createTauChamberRoom } from '../rooms/room-tau-chamber.mjs';
import { createFoundryRoom } from '../rooms/room-tawanna-amari.mjs';
import { createPhoenixRoom } from '../rooms/room-phoenix.mjs';
import { createOpusCoutureRoom } from '../rooms/room-opus-couture.mjs';
import { createSeventhFittingRoom } from '../rooms/room-seventh-fitting.mjs';
import { createAnnexRestRoom } from '../rooms/room-annex-rest.mjs';

const REGISTER_LABELS = Object.freeze({
  WILD_RAVE: '⚡ Rave',
  OBSIDIAN_CAUSTIC: '◈ Obsidian',
  VELLUM_FOLIO: '▤ Vellum'
});

export function bootExhibition(mountEl = document.body, initialSpec = null) {
  const prebaked = (typeof window !== 'undefined' && window.__PREBAKED_SPEC__) ? window.__PREBAKED_SPEC__ : null;
  const effectiveSpec = initialSpec || prebaked || DEFAULT_EXHIBITION_SPEC;

  const prefersReduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const controller = createExhibitionState({ reducedMotion: prefersReduced, spec: effectiveSpec });
  const { state } = controller;

  const roomFactories = {
    featured: createFeaturedRoom,
    chamber: createTauChamberRoom,
    foundry: createFoundryRoom,
    phasonic: createPhoenixRoom,
    bilateral: createOpusCoutureRoom,
    fitting: createSeventhFittingRoom,
    annex: createAnnexRestRoom
  };

  mountEl.innerHTML = `
    <div class="exhibition-shell" data-register="${state.register}">
      <header class="hud-top" role="banner">
        <div class="hud-brand">
          <div class="brand-eyebrow mono">
            <span data-el="brandGlyph"></span>
            <span data-el="roomEyebrow">I · Information Dome</span>
          </div>
          <h1 class="brand-title" data-el="brandTitle"></h1>
          <p class="brand-whisper" data-el="brandSub"></p>
        </div>

        <div class="hud-right">
          <div class="constellation-row">
            <nav class="constellation-nav" aria-label="Exhibition rooms" data-el="nav"></nav>
            <button type="button" class="guide-glyph-btn" data-act="openGuide" aria-label="How to explore The Same Floor Twice" aria-describedby="guideTooltip" aria-expanded="false">
              <span class="guide-glyph-mark" data-el="guideMark">?</span>
              <span id="guideTooltip" class="guide-tooltip" role="tooltip">How to explore</span>
            </button>
          </div>
          <div class="whisper-actions">
            <button type="button" class="whisper-btn" data-act="register" title="Switch typographic register: Rave / Obsidian / Vellum"></button>
            <button type="button" class="whisper-btn whisper-instrument" data-act="instrument" aria-expanded="false" title="Acquire AIx Companion, prepare a new work, adapt the exhibition, or inspect provenance">Take Instrument ↓</button>
            <button type="button" class="whisper-btn" data-act="rest" aria-pressed="false" title="Freeze all motion instantly (R)">
              𝄐 <span data-el="restLabel">Rest</span>
            </button>
          </div>
          <div class="clock-whisper mono" data-el="clockBar"></div>
        </div>
      </header>

      <main class="gallery-stage" id="galleryStage" tabindex="-1" data-el="stage"></main>

      <div class="colophon-backdrop" data-el="instrumentModal" hidden>
        <div class="colophon-sheet" role="dialog" aria-modal="true" aria-labelledby="instrumentTitle">
          <div class="colophon-head">
            <h2 id="instrumentTitle">The Same Floor Twice · AIx Instrument Threshold</h2>
            <button type="button" class="pill" data-act="closeInstrument" aria-label="Close instrument modal">Close ✕</button>
          </div>
          <div class="studio-tabs" role="tablist" aria-label="Instrument threshold sections">
            <button type="button" class="studio-tab" role="tab" data-tab="acquire" aria-selected="true">Acquire Companion</button>
            <button type="button" class="studio-tab" role="tab" data-tab="compile" aria-selected="false">Adapt this exhibition</button>
            <button type="button" class="studio-tab" role="tab" data-tab="provenance" aria-selected="false">Provenance &amp; Self-Witness</button>
          </div>
          <div class="colophon-body">
            <section class="studio-panel" data-panel="acquire">
              <div class="acquire-card" data-el="acquireHostCard"></div>
              <details class="guide-chapter" style="margin-top:10px">
                <summary class="guide-chapter-summary">
                  <span class="guide-chapter-title">Save &amp; Export Current State (JSON) · Live Compiler</span>
                  <span class="guide-chapter-toggle mono" aria-hidden="true">＋</span>
                </summary>
                <div class="guide-chapter-body">
                  <p class="guide-plain" style="margin-bottom:8px">Save your exact mathematical configuration as a portable snapshot, authored specification, or full history receipt.</p>
                  <div class="action-row">
                    <button type="button" class="pill pill-rave" data-act="downloadRealizationSnapshot">Download Realization Snapshot JSON</button>
                    <button type="button" class="pill pill-gold" data-act="downloadCurrentSpec">Download Authored Spec JSON</button>
                    <button type="button" class="pill" data-act="downloadHistoryReceipt">Download History Receipt + Snapshot JSON</button>
                    <button type="button" class="pill" data-act="jumpToCompile">Adapt this exhibition →</button>
                  </div>
                </div>
              </details>
              <details class="guide-chapter" style="margin-top:8px">
                <summary class="guide-chapter-summary">
                  <span class="guide-chapter-title">For AI Collaborators · CLI Quickstart &amp; Verification Hashes</span>
                  <span class="guide-chapter-toggle mono" aria-hidden="true">＋</span>
                </summary>
                <div class="guide-chapter-body">
                  <div class="mono micro-sub" data-el="acquireHashLine" style="margin-bottom:8px;word-break:break-all"></div>
                  <div class="action-row" style="margin-bottom:8px" data-el="acquireHashActions"></div>
                  <pre class="spec-status mono" data-el="acquireQuickstart"></pre>
                </div>
              </details>
            </section>

            <section class="studio-panel" data-panel="compile" hidden>
              <p>
                Explicit exhibition adaptation retains the seven rooms. Feed <strong>any written specification</strong> (Markdown/prose), <strong>any already-rendered HTML copy draft</strong>,
                or a <strong>JSON spec</strong> — plus an optional <strong>Earlier Draft</strong> to compare across the Bilateral Penrose Seam.
                <strong>AIx Creative Liberty Mandate:</strong> mutate shaders, break layouts, collide 3D/6D stages, refuse basic card defaults; keep exact <span class="mono">Z[τ]</span>/<span class="mono">Q</span> math and <span class="mono">Rest (𝄐)</span> inviolate.
              </p>
              <div class="action-row" style="margin-bottom:10px">
                <button type="button" class="pill pill-gold" data-ex="written">Written Spec Example</button>
                <button type="button" class="pill pill-gold" data-ex="htmlPair">Rendered HTML Pair (v1 → v2)</button>
                <button type="button" class="pill" data-ex="json">Edit Current JSON Spec</button>
                <label class="pill" style="cursor:pointer">
                  Upload .md / .html / .json
                  <input type="file" accept=".md,.txt,.html,.htm,.json" data-el="fileInput" hidden>
                </label>
              </div>

              <div class="micro-label">Primary Input (Written Spec · Rendered HTML Draft · or JSON)</div>
              <textarea class="spec-editor mono" rows="8" data-el="specEditor" spellcheck="false"></textarea>

              <div class="micro-label" style="margin-top:10px">Optional Earlier Draft to Compare (Drives Phason Scar Diff &amp; Room V Seam)</div>
              <textarea class="spec-editor mono" rows="4" data-el="compareEditor" placeholder="Optional: paste an earlier draft or copy revision..." spellcheck="false"></textarea>
              <div class="action-row" style="margin-top:8px">
                <button type="button" class="pill" data-act="chooseComparison">Use displayed earlier draft</button>
                <button type="button" class="pill" data-act="removeComparison">Remove comparison</button>
                <button type="button" class="pill" data-act="restoreDraftPair" hidden>Restore previous draft pair</button>
              </div>
              <p class="mono micro-sub" role="status" data-el="comparisonStatus">No comparison chosen.</p>

              <div class="action-row" style="margin-top:12px">
                <button type="button" class="pill pill-rave" data-act="applySpec">⚡ Adapt Seven Rooms Live</button>
                <button type="button" class="pill pill-gold" data-act="runSelfInSpec">Apply The Same Floor Twice to Itself</button>
                <button type="button" class="pill" data-act="resetSpec">Reset Default</button>
              </div>
              <pre class="spec-status mono" data-el="specStatus"></pre>
            </section>

            <section class="studio-panel" data-panel="provenance" hidden>
              <p><strong>Work:</strong> <em>The Same Floor Twice</em> — full-bleed 3D/6D exhibition, wild-field audition stage, and portable AIx spec/copy-draft renderer.</p>
              <h3>Three Distinct Genealogies</h3>
              <ul>
                <li><strong>Supplied Antecedent Apparatus (<code>td613-rendering-apparatus-vi-v1</code>):</strong> Preserved intact in <code>antecedent/td613-rendering-apparatus-vi-v1/</code> (and toggleable inside rooms via <code>Source Archive</code>).</li>
                <li><strong>Interrupted Encounter — Claude Opus:</strong> Named <em>The Same Floor Twice</em>, conceived exact <span class="mono">Z[τ]</span> cut-and-project floor identity, and authored <code>zt.mjs</code>, <code>sha256.mjs</code>, and <code>tau-gate.mjs</code> (preserved byte-for-byte in <code>antecedent/opus-interrupted-encounter/</code>).</li>
                <li><strong>Recovery &amp; Continuation — Successor Intelligence (V1–V3):</strong> Repaired <code>parNorm2x2</code>, expanded finite-disk SAT/valence/angle-sum &amp; 6D custody-box verification, removed fabricated winding counts, built literal-safe CSP/DOM/AIx ingestion, calibrated trackball &amp; Cupola 6D Focus, GPU-resident optical &amp; workbench instruments, portable realization-state fidelity, and independent standalone OFL-1.1 license embedding.</li>
              </ul>
              <div class="action-row" style="margin-top:10px">
                <button type="button" class="pill pill-gold" data-act="runSelfInProv">Run Self-Application Witness</button>
              </div>
              <div class="micro-label">The Same Floor Twice · v6.2.0</div>
              <pre class="spec-status mono" data-el="provStatus" style="margin-top:10px"></pre>
              <details style="margin-top:10px">
                <summary class="pill mono" style="display:inline-flex;cursor:pointer">Embedded Font &amp; Third-Party Licenses (SIL OFL-1.1)</summary>
                <pre class="spec-status mono" data-el="licenseBox" style="margin-top:8px;max-height:240px"></pre>
              </details>
              <p class="mono micro-sub">
                OPERAHOUSE ≠ OPERA ≠ PERFORMER · empirical_credit: 0 · Keys: 1–7 rooms · Space burst · R Rest · Esc close · 𝌋‌⟐
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  `;

  const shellEl = mountEl.querySelector('.exhibition-shell');
  const navEl = mountEl.querySelector('[data-el="nav"]');
  const stageEl = mountEl.querySelector('[data-el="stage"]');
  const clockBarEl = mountEl.querySelector('[data-el="clockBar"]');
  // Use actual header height, including wrapped controls and font changes.
  const mobileHud = mountEl.querySelector('.hud-top');
  let mobileSeal = null;
  const mobileHeaderQuery = window.matchMedia('(max-width: 820px)');
  function syncMobileHeader() {
    if (!mobileHeaderQuery.matches) return;
    const hudEnd = Math.ceil(mobileHud.getBoundingClientRect().bottom);
    const put = (name, px) => {
      const value = px + 'px';
      if (shellEl.style.getPropertyValue(name) !== value) shellEl.style.setProperty(name, value);
    };
    put('--tsft-hud-end', hudEnd);
    const sealEnd = mobileSeal ? Math.ceil(mobileSeal.getBoundingClientRect().bottom) : hudEnd;
    put('--tsft-seal-end', sealEnd);
  }
  const mobileHeaderObserver = new ResizeObserver(syncMobileHeader);
  mobileHeaderObserver.observe(mobileHud);
  mobileHeaderQuery.addEventListener('change', syncMobileHeader);
  window.visualViewport?.addEventListener('resize', syncMobileHeader);
  function bindMobileSeal() {
    if (mobileSeal) mobileHeaderObserver.unobserve(mobileSeal);
    mobileSeal = stageEl.querySelector('.floating-seal');
    if (mobileSeal) mobileHeaderObserver.observe(mobileSeal);
    syncMobileHeader();
  }
  const restBtn = mountEl.querySelector('[data-act="rest"]');
  const restLabel = mountEl.querySelector('[data-el="restLabel"]');
  const regBtn = mountEl.querySelector('[data-act="register"]');
  const instrumentBtn = mountEl.querySelector('[data-act="instrument"]');
  const guideBtn = mountEl.querySelector('[data-act="openGuide"]');
  const instrumentModal = mountEl.querySelector('[data-el="instrumentModal"]');
  const acquireHostCard = mountEl.querySelector('[data-el="acquireHostCard"]');
  const acquireHashLine = mountEl.querySelector('[data-el="acquireHashLine"]');
  const acquireHashActions = mountEl.querySelector('[data-el="acquireHashActions"]');
  const acquireQuickstart = mountEl.querySelector('[data-el="acquireQuickstart"]');
  const specEditor = mountEl.querySelector('[data-el="specEditor"]');
  const compareEditor = mountEl.querySelector('[data-el="compareEditor"]');
  const specStatus = mountEl.querySelector('[data-el="specStatus"]');
  const provStatus = mountEl.querySelector('[data-el="provStatus"]');
  const licenseBox = mountEl.querySelector('[data-el="licenseBox"]');
  const fileInput = mountEl.querySelector('[data-el="fileInput"]');
  const brandTitleEl = mountEl.querySelector('[data-el="brandTitle"]');
  const tabBtns = Array.from(mountEl.querySelectorAll('[data-tab]'));
  const tabPanels = Array.from(mountEl.querySelectorAll('[data-panel]'));
  const typoEngine = createTauTypography(shellEl, brandTitleEl);
  const registerJewel = createRegisterJewel(regBtn);
  const guideGlyph = createGuideGlyph(guideBtn);
  const exhibitionGuide = createExhibitionGuide({
    onOpenChange: (isOpen) => {
      guideBtn?.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }
  });

  let acquireInitialized = false;
  let activeAdaptScope = null;
  let transferredAdaptDraft = false;
  let draftTouched = false;
  let draftVersion = 0;
  let comparisonChoice = null;
  const parkedDraftPairs = [];
  const comparisonStatus = mountEl.querySelector('[data-el="comparisonStatus"]');
  const restoreDraftPair = mountEl.querySelector('[data-act="restoreDraftPair"]');
  const activeComparison = () => comparisonChoice?.value===compareEditor.value ? comparisonChoice : null;
  const updatePairStatus = () => {
    const chosen=activeComparison();
    comparisonStatus.textContent=chosen
      ? (chosen.value.trim()?'Comparison chosen.':'Blank comparison explicitly chosen; no transition from blank text.')+' '+chosen.source+'.'
      : (compareEditor.value?'Earlier text present but not chosen; choose it before applying.':'No comparison chosen.');
    restoreDraftPair.hidden=parkedDraftPairs.length===0;
  };
  const markIndependentDraft = () => { transferredAdaptDraft=false;draftTouched=true;draftVersion++; };
  const hasDraftPair = () => draftTouched||specEditor.value!==''||compareEditor.value!==''||activeAdaptScope!==null;
  const parkDraftPair = () => {
    parkedDraftPairs.push({primary:specEditor.value,earlier:compareEditor.value,choice:activeComparison(),scope:activeAdaptScope,transferred:transferredAdaptDraft,touched:draftTouched});
  };
  const recoverDraftPair = () => {
    const prior=parkedDraftPairs.pop();
    if(!prior)return false;
    specEditor.value=prior.primary;compareEditor.value=prior.earlier;
    comparisonChoice=prior.choice;activeAdaptScope=prior.scope;transferredAdaptDraft=prior.transferred;draftTouched=prior.touched;draftVersion++;
    updatePairStatus();return true;
  };
  const chooseComparison = source => { comparisonChoice={value:compareEditor.value,source};markIndependentDraft();updatePairStatus(); };
  const replaceIndependentPair = (primary,earlier='',source=null) => {
    if(hasDraftPair())parkDraftPair();
    specEditor.value=primary;compareEditor.value=earlier;comparisonChoice=source?{value:earlier,source}:null;
    markIndependentDraft();updatePairStatus();
  };
  updatePairStatus();
  function renderAcquireTab() {
    if (acquireInitialized) return;
    clearEl(acquireHostCard);
    if (acquireHashActions) clearEl(acquireHashActions);
    const ed = (typeof window !== 'undefined' && window.__TSFT_EDITION__) ? window.__TSFT_EDITION__ : null;
    const isFile = typeof location !== 'undefined' && location.protocol === 'file:';
    const hasHostedZip = Boolean(ed && ed.distribution_mode === 'hosted' && ed.companion?.href && !isFile);
    const zipMeta = ed?.companion || {};
    const filename = zipMeta.filename || 'The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip';
    const sizeKb = zipMeta.bytes ? `${(zipMeta.bytes / 1024).toFixed(1)} KB` : '1.2 MB';

    acquireHostCard.appendChild(domEl('strong', {
      className: 'text-gold',
      style: 'font-size:15px;letter-spacing:0.02em',
      textContent: 'Create a new work from X'
    }));
    acquireHostCard.appendChild(domEl('p', {
      style: 'margin:6px 0 12px;color:var(--ink-soft)',
      textContent: CONTRACT.acquisition
    }));

    const material = domEl('textarea', {className:'spec-editor mono', rows:4, 'aria-label':'Material X', placeholder:'Paste X (local only)'});
    const borrow = domEl('input', {type:'text', 'aria-label':'Named borrowing', placeholder:'e.g. optical field'});
    const exclude = domEl('input', {type:'text', 'aria-label':'Excluded elements', placeholder:'e.g. body motion'});
    const scopeFields = domEl('div', {className:'aix-scope-fields'},
      domEl('label', {}, domEl('span',{textContent:'Named borrowing'}), borrow),
      domEl('label', {}, domEl('span',{textContent:'Excluded elements'}), exclude),
      domEl('p',{className:'micro-sub',textContent:'Optional · separate names with commas.'}));
    const feedback = domEl('p', {role:'status'});
    const prepare = domEl('button', {type:'button', className:'pill pill-gold', textContent:'Create a new work from X · prepare handoff'});
    const inspect = domEl('pre', {className:'spec-status mono', textContent:CONTRACT.invocation});
    const clear = domEl('button', {type:'button', className:'pill', textContent:'Clear local handoff'});
    const list = input => input.value.split(',').map(x => x.trim()).filter(Boolean);
    const invalidate = () => { inspect.textContent=CONTRACT.invocation; feedback.textContent=''; };
    for (const field of [material,borrow,exclude]) field.addEventListener('input',invalidate);
    clear.addEventListener('click',()=>{
      if(transferredAdaptDraft){
        if(!recoverDraftPair()){specEditor.value='';compareEditor.value='';comparisonChoice=null;transferredAdaptDraft=false;activeAdaptScope=null;draftTouched=false;}
        specStatus.textContent='Transferred draft cleared; previous pair restored if present. Clearing did not run an operation.';
      }else activeAdaptScope=null; // later deliberate editor changes remain independent
      draftVersion++;updatePairStatus();material.value='';borrow.value='';exclude.value='';invalidate();material.focus();
    });
    const brief = mode => ({mode,borrow:list(borrow),exclude:list(exclude)});
    prepare.addEventListener('click', () => {
      invalidate();
      try {
        const handoff=prepareHandoff(material.value,brief(list(borrow).length?'scoped_named_borrowing':'new_sovereign_work'));
        inspect.textContent=handoff.instruction;
        triggerJsonDownload(handoff,'TSFT_AIx_Handoff.json');
        feedback.textContent='Local handoff prepared. No operation has run.';
      } catch(error){feedback.textContent=error.message;}
    });
    acquireHostCard.append(material,scopeFields,prepare,clear,feedback,inspect);
    const adapt=domEl('button',{type:'button',className:'pill',textContent:'Adapt this exhibition · seven rooms'});
    adapt.addEventListener('click',()=>{
      try {
        const handoff=prepareHandoff(material.value,brief('tsft_reproduction_or_adaptation'));
        authorizeEffect(handoff,{adaptation:true});
        if(hasDraftPair()&&!globalThis.confirm('Start a fresh adaptation with X alone? The current draft pair will be kept in this session for recovery.'))return;
        invalidate();parkDraftPair();
        activeAdaptScope=handoff;
        specEditor.value=material.value;compareEditor.value='';comparisonChoice=null;
        transferredAdaptDraft=true;draftTouched=true;draftVersion++;updatePairStatus();
        specStatus.textContent=material.value.trim()?'Exact material transferred. No operation has run.':'Blank material transferred unchanged. No operation has run; choose a specification before adapting.';
        triggerJsonDownload(handoff,'TSFT_AIx_Adaptation_Handoff.json');
        selectTab('compile');
        specEditor.focus();
      } catch(error){feedback.textContent=error.message;}
    });
    acquireHostCard.appendChild(adapt);

    const href = hasHostedZip ? zipMeta.href : `./${filename}`;
    const heroBtn = domEl('a', {
      className: 'acquire-hero-download',
      href,
      download: filename
    },
      domEl('span', { className: 'acquire-hero-main', textContent: '⬇ DOWNLOAD AIx COMPANION (.ZIP)' }),
      domEl('span', {
        className: 'acquire-hero-sub mono',
        textContent: hasHostedZip
          ? `${filename} · ${sizeKb} · Sovereign Descendants & Source`
          : `${filename} · Direct link (or download at /the-same-floor-twice)`
      })
    );
    acquireHostCard.appendChild(heroBtn);

    if (!hasHostedZip) {
      acquireHostCard.appendChild(domEl('div', {
        className: 'mono micro-sub',
        style: 'margin-top:8px;color:var(--gold)',
        textContent: 'Offline file mode (`file://`): downloads immediately when the ZIP is saved alongside this HTML, or fetch from hosted route `/the-same-floor-twice`.'
      }));
    }

    if (acquireHashLine) {
      acquireHashLine.textContent = `edition=${ed?.edition || 'v6.2.0'} · source_edition_sha256=${ed?.source_edition_sha256 || 'embedded-local'} · zip_sha256=${zipMeta.sha256 || 'see SHA256 sidecar'}`;
    }
    if (acquireHashActions && zipMeta.sha256) {
      const copyBtn = domEl('button', { type: 'button', className: 'pill', textContent: 'Copy ZIP SHA-256' });
      copyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText?.(zipMeta.sha256).catch(() => {});
        copyBtn.textContent = 'SHA-256 Copied ✓';
      });
      acquireHashActions.appendChild(copyBtn);
    }

    acquireQuickstart.textContent = [
      '# 1. Unpack The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip (excludes dist/ & public-publication-candidate/):',
      'cat START_HERE.md',
      '# 2. Discover independent operations (Node >= 20, zero npm install):',
      'node build/aix.mjs discover',
      'node verify/verify_capabilities.mjs',
      '# 3. Complete offline + hosted publication reproduction from fresh source:',
      'node build/stage-publication.mjs'
    ].join('\n');
    acquireInitialized=true;
  }

  function syncBrand() {
    const activeMeta = state.spec.rooms.find((r) => r.id === state.activeRoom) || state.spec.rooms[0];
    mountEl.querySelector('[data-el="brandGlyph"]').textContent = state.spec.glyph;
    mountEl.querySelector('[data-el="roomEyebrow"]').textContent = `${activeMeta.numeral} · ${activeMeta.title}`;
    typoEngine.setTitle(state.spec.title);
    mountEl.querySelector('[data-el="brandSub"]').textContent = activeMeta.subtitle;
    shellEl.setAttribute('data-register', state.register);
    if (typeof document !== 'undefined') document.documentElement.setAttribute('data-register', state.register);
  }

  const navButtons = new Map();
  function buildNav() {
    clearEl(navEl);
    navButtons.clear();
    for (const room of state.spec.rooms) {
      const b = domEl('button', {
        type: 'button',
        className: 'nav-dot',
        dataset: { room: room.id },
        title: room.title,
        'aria-label': room.title
      },
        domEl('span', { textContent: room.numeral }),
        domEl('span', { className: 'nav-label-hover', textContent: room.title })
      );
      // Independent, non-harmonic cycles and randomized phase; no navigation order signal.
      const gleamPeriod = 17 + Math.random() * 18;
      b.style.setProperty('--gleam-period', `${gleamPeriod.toFixed(3)}s`);
      b.style.setProperty('--gleam-phase', `${(-Math.random() * gleamPeriod).toFixed(3)}s`);
      b.style.setProperty('--gleam-strength', (0.57 + Math.random() * 0.32).toFixed(3));
      b.addEventListener('click', () => controller.setRoom(room.id));
      navEl.appendChild(b);
      navButtons.set(room.id, b);
    }
  }

  let activeInstance = null;
  let activeRoomId = null;

  function mountRoom(roomId) {
    if (activeRoomId === roomId && activeInstance) return;
    if (activeInstance) { activeInstance.unmount(); activeInstance = null; }
    clearEl(stageEl);
    const factory = roomFactories[roomId] || createFeaturedRoom;
    activeInstance = roomId === 'featured' ? factory(controller, () => {
      openInstrument('provenance');
      instrumentModal.querySelector('[data-tab="provenance"]').focus();
    }) : factory(controller);
    activeRoomId = roomId;
    activeInstance.mount(stageEl);
    bindMobileSeal();
    for (const [id, btn] of navButtons) btn.setAttribute('aria-current', id === roomId ? 'page' : 'false');
    syncBrand();
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
  }

  let lastClockBarText = '';
  let lastRestFlag = null;

  function updateChrome(snap, stateChanged = false) {
    const frozen = snap.ambient_frozen;
    const isRest = Boolean(state.clock.rest);
    if (isRest !== lastRestFlag) {
      lastRestFlag = isRest;
      restBtn.setAttribute('aria-pressed', isRest ? 'true' : 'false');
      restLabel.textContent = isRest ? 'Still' : 'Rest';
    }
    const nextClockText = `τa ${snap.domains.ambient.toFixed(1)}s${frozen ? ' [STILL]' : ''} · τm ${snap.domains.mathematical.toFixed(2)} · ev ${snap.domains.eventHistory} · rs ${snap.domains.resynthesis}`;
    if (nextClockText !== lastClockBarText) {
      lastClockBarText = nextClockText;
      clockBarEl.textContent = nextClockText;
    }
    typoEngine.sync(state, snap, { stateChanged });
    registerJewel.sync(state, snap);
    guideGlyph.sync(state, snap);
  }

  controller.subscribe((st, reason) => {
    const isOrbitTick = reason === 'AMBIENT_ORBIT';
    if (!isOrbitTick) syncBrand();
    if (reason === 'SPEC_APPLIED') {
      buildNav();
      for (const [id, btn] of navButtons) btn.setAttribute('aria-current', id === activeRoomId ? 'page' : 'false');
    }
    if (reason === 'ROOM_CHANGED' || st.activeRoom !== activeRoomId) mountRoom(st.activeRoom);
    else if (activeInstance) activeInstance.onState(st, reason);
    updateChrome(st.clock.snapshot(), !isOrbitTick);
  });

  state.clock.subscribe((snap, reason) => {
    updateChrome(snap, reason !== 'AMBIENT_FRAME');
    if (activeInstance) activeInstance.onClock(snap, state, reason);
  });

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        state.clock.stop();
      } else if (!state.clock.rest && !prefersReduced) {
        state.clock.start();
      }
    });
  }

  restBtn.addEventListener('click', () => controller.toggleRest());
  regBtn.addEventListener('click', () => controller.cycleRegister());
  guideBtn?.addEventListener('click', () => {
    if (!instrumentModal.hidden) closeInstrument();
    exhibitionGuide.toggle(guideBtn);
  });

  const selectTab = (tabId) => {
    for (const tb of tabBtns) tb.setAttribute('aria-selected', tb.dataset.tab === tabId ? 'true' : 'false');
    for (const p of tabPanels) p.hidden = p.dataset.panel !== tabId;
    if (tabId === 'acquire') renderAcquireTab();
    if (tabId === 'compile') updatePairStatus();
    if (tabId === 'provenance') {
      provStatus.textContent = state.lastSelfWitness
        ? JSON.stringify(state.lastSelfWitness, null, 2)
        : 'Press "Run Self-Application Witness" to test exact closed-loop floor return and Open-Form F6.';
      if (licenseBox) {
        const lic = (typeof window !== 'undefined' && window.__TSFT_LICENSES__) ? window.__TSFT_LICENSES__ : null;
        licenseBox.textContent = lic
          ? `${lic.third_party_notices || ''}\n\n${lic.ofl_1_1 || ''}`.trim()
          : 'Running unbundled ES modules: see bundled src/fonts/OFL-1.1.txt and THIRD_PARTY_LICENSES.md.';
      }
    }
  };
  for (const tb of tabBtns) tb.addEventListener('click', () => selectTab(tb.dataset.tab));

  let instrumentOrigin = null;
  const openInstrument = (tabId = 'acquire') => {
    if(!specStatus.textContent)specStatus.textContent = 'Ready. Paste a specification or deliberately load an example before adapting.';
    instrumentOrigin = document.activeElement;
    selectTab(tabId);
    instrumentModal.hidden = false;
    instrumentBtn.setAttribute('aria-expanded', 'true');
    tabBtns.find(tb=>tb.dataset.tab===tabId)?.focus();
  };
  const closeInstrument = () => {
    instrumentModal.hidden = true;
    instrumentBtn.setAttribute('aria-expanded', 'false');
    instrumentOrigin?.focus({ preventScroll: true });
  };
  instrumentBtn.addEventListener('click', () => (instrumentModal.hidden ? openInstrument('acquire') : closeInstrument()));
  mountEl.querySelector('[data-act="closeInstrument"]').addEventListener('click', closeInstrument);
  instrumentModal.addEventListener('click', (e) => { if (e.target === instrumentModal) closeInstrument(); });
  mountEl.querySelector('[data-act="jumpToCompile"]').addEventListener('click', () => selectTab('compile'));
  function triggerJsonDownload(obj, filename) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined') return;
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const a = domEl('a', { href, download: filename });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(href), 1500);
  }
  mountEl.querySelector('[data-act="downloadRealizationSnapshot"]').addEventListener('click', () => {
    triggerJsonDownload(controller.exportRealizationSnapshot(), 'the-same-floor-twice-realization-snapshot.json');
  });
  mountEl.querySelector('[data-act="downloadCurrentSpec"]').addEventListener('click', () => {
    triggerJsonDownload(controller.exportAuthoredSpec(), 'the-same-floor-twice-spec.json');
  });
  mountEl.querySelector('[data-act="downloadHistoryReceipt"]').addEventListener('click', () => {
    triggerJsonDownload(controller.exportHistoryReceipt(), 'the-same-floor-twice-history-receipt.json');
  });

  specEditor.addEventListener('input',()=>{markIndependentDraft();specStatus.textContent='Editor changed. No operation has run on this edit.';});
  compareEditor.addEventListener('input',()=>{chooseComparison(activeAdaptScope?'EDITOR_AFTER_TRANSFER':'EDITOR');specStatus.textContent='Comparison edited. No operation has run on this edit.';});
  mountEl.querySelector('[data-act="chooseComparison"]').addEventListener('click',()=>{
    chooseComparison(activeAdaptScope?'EXPLICIT_CHOICE_AFTER_TRANSFER':'EXPLICIT_CHOICE');
    specStatus.textContent='Comparison chosen. No operation has run on this choice.';
  });
  mountEl.querySelector('[data-act="removeComparison"]').addEventListener('click',()=>{
    compareEditor.value='';comparisonChoice=null;markIndependentDraft();updatePairStatus();
    specStatus.textContent='Comparison removed. Apply to compile without it.';
  });
  restoreDraftPair.addEventListener('click',()=>{
    if(!parkedDraftPairs.length)return;
    if(hasDraftPair()&&!globalThis.confirm('Restore the previous draft pair and replace the currently displayed pair?'))return;
    recoverDraftPair();specStatus.textContent='Previous draft pair restored. No operation has run.';
  });
  mountEl.querySelector('[data-ex="written"]').addEventListener('click', () => {
    replaceIndependentPair(AIX_DRAFT_EXAMPLES.writtenSpec);
    specStatus.textContent = 'Loaded written Markdown spec example.';
  });
  mountEl.querySelector('[data-ex="htmlPair"]').addEventListener('click', () => {
    replaceIndependentPair(AIX_DRAFT_EXAMPLES.renderedHtml,AIX_DRAFT_EXAMPLES.earlierHtmlDraft,'EXPLICIT_SAMPLE_PAIR');
    specStatus.textContent = 'Loaded rendered HTML copy-draft pair (v1 → v2).';
  });
  mountEl.querySelector('[data-ex="json"]').addEventListener('click', () => {
    replaceIndependentPair(JSON.stringify(controller.exportRealizationSnapshot(), null, 2));
    specStatus.textContent = 'Loaded current Realization Snapshot JSON (TSFT-12 lossless state).';
  });
  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const version=++draftVersion;
    const text=await file.text();
    if(version!==draftVersion)return; // later editor action supersedes this asynchronous load
    replaceIndependentPair(text);
    specStatus.textContent = `Loaded local file "${file.name}".`;
  });

  mountEl.querySelector('[data-act="applySpec"]').addEventListener('click', () => {
    try {
      if(activeAdaptScope)authorizeEffect(activeAdaptScope,{adaptation:true});
      if(!specEditor.value.trim())throw new Error('Blank material preserved; choose a specification or explicitly load an example before adaptation.');
      const chosen=activeComparison();
      const primary=specEditor.value;
      const compiled = controller.ingestWrittenOrHtml(primary, { compareTo: chosen?chosen.value:null });
      const effective=compiled.spec.sourceDraft?.compare;
      const externalApplied=Boolean(chosen&&compiled.detectedFormat!=='JSON_EXHIBITION_SPEC'&&effective);
      const historicalOnly=['REALIZATION_SNAPSHOT','HISTORY_RECEIPT'].includes(compiled.sourceKind);
      const comparison={
        chosen:!!chosen, choice:chosen?.source??null,
        raw_sha256:chosen?TG.sha256Hex(chosen.value):null,
        raw_bytes:chosen?new TextEncoder().encode(chosen.value).length:null,
        applied:externalApplied,
        effective_source:externalApplied?'CHOSEN_EDITOR':effective?(historicalOnly?'EMBEDDED_HISTORICAL_ONLY':'EMBEDDED_SOURCE_DRAFT'):'NONE',
        effective_transition:!!effective?.sigmaActual&&!historicalOnly,
        effective_raw_sha256:effective?.sourceCustody?.raw_sha256??null
      };
      specStatus.textContent = JSON.stringify({
        status: 'COMPILED_AND_LIVE',
        commission_mode:'tsft_reproduction_or_adaptation',
        presentation:'CONFIGURATION_ONLY',
        comparison,primary_raw_sha256:TG.sha256Hex(primary),
        start_floor_sha256:state.startFloor.digest,terminal_floor_sha256:state.floor.digest,
        detectedFormat: compiled.detectedFormat,
        sourceKind: compiled.sourceKind || 'AUTHORED_SPEC',
        title: compiled.spec.title,
        sigmaActual: state.floor ? TG.sigmaActual(state.sigma).map((n) => +n.toFixed(6)) : compiled.spec.floor.initialSigmaActual,
        optic: state.layers.underlightOptic,
        floor_sha256: state.floor.digest.slice(0, 16),
        cupola_sha256: state.cupola.digest.slice(0, 16),
        realization_verification: state.realizationVerification,
        flips_from_compare_draft: state.cumulativeFlips
      }, null, 2);
    } catch (err) {
      specStatus.textContent = `COMPILE ERROR: ${err.message}`;
    }
  });
  mountEl.querySelector('[data-act="runSelfInSpec"]').addEventListener('click', () => {
    const receipt = controller.runSelfWitness();
    specStatus.textContent = JSON.stringify(receipt, null, 2);
  });
  mountEl.querySelector('[data-act="runSelfInProv"]').addEventListener('click', () => {
    const receipt = controller.runSelfWitness();
    provStatus.textContent = JSON.stringify(receipt, null, 2);
  });
  mountEl.querySelector('[data-act="resetSpec"]').addEventListener('click', () => {
    const defaults = { ...DEFAULT_EXHIBITION_SPEC, register: state.register };
    controller.applySpec(defaults);
    replaceIndependentPair(JSON.stringify(defaults, null, 2));
    specStatus.textContent = 'Restored DEFAULT_EXHIBITION_SPEC.';
  });

  const stepRoom = (delta) => {
    const rooms = state.spec.rooms;
    const idx = rooms.findIndex((r) => r.id === state.activeRoom);
    const next = rooms[(idx + delta + rooms.length) % rooms.length];
    controller.setRoom(next.id);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (ev) => {
      const tag = ev.target?.tagName;
      if (ev.key === 'Escape' && exhibitionGuide.isOpen()) { exhibitionGuide.close(); return; }
      if (ev.key === 'Escape' && !instrumentModal.hidden) { closeInstrument(); return; }
      if (ev.key === 'Escape' && activeInstance?.closeDrawer?.()) return;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || ev.target?.isContentEditable) return;
      if (ev.key === ' ' && ev.target?.closest?.('button, a, [role="button"]')) return;
      if (ev.key === '?' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        ev.preventDefault();
        if (!instrumentModal.hidden) closeInstrument();
        exhibitionGuide.toggle(guideBtn);
      } else if (ev.key === ' ' && state.activeRoom === 'featured' && instrumentModal.hidden && !exhibitionGuide.isOpen()) {
        ev.preventDefault();
        controller.triggerSingularityBurst();
      } else if (ev.key >= '1' && ev.key <= '7' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !exhibitionGuide.isOpen()) {
        const room = state.spec.rooms[Number(ev.key) - 1];
        if (room) controller.setRoom(room.id);
      } else if ((ev.key === 'r' || ev.key === 'R') && !ev.ctrlKey && !ev.metaKey) {
        controller.toggleRest();
      } else if (ev.altKey && ev.key === 'ArrowRight') {
        ev.preventDefault(); stepRoom(1);
      } else if (ev.altKey && ev.key === 'ArrowLeft') {
        ev.preventDefault(); stepRoom(-1);
      }
    });
  }

  syncBrand();
  buildNav();
  mountRoom('featured');
  updateChrome(state.clock.snapshot(), true);
  if (!prefersReduced) state.clock.start();

  if (typeof window !== 'undefined') {
    window.__THE_SAME_FLOOR_TWICE__ = Object.freeze({
      schema: 'wildfield.same-floor.exhibition/v6',
      edition: window.__TSFT_EDITION__ || null,
      tauGate: TG,
      cupola6d: TG.cupola6d,
      astrariumAxes: getIcosahedralSymmetryAxes(),
      bodyOfLight,
      typography: typoEngine,
      registerJewel,
      guide: exhibitionGuide,
      guideGlyph,
      apparatus,
      controller,
      getActiveRoomView: () => activeInstance,
      getRealizationVerification: () => controller.getRealizationVerification(),
      defaultSpec: DEFAULT_EXHIBITION_SPEC,
      compileFromInput,
      applySpec: (raw) => controller.applySpec(raw),
      exportAuthoredSpec: () => controller.exportAuthoredSpec(),
      exportRealizationSnapshot: () => controller.exportRealizationSnapshot(),
      exportHistoryReceipt: () => controller.exportHistoryReceipt(),
      ingestDraft: (textOrHtml, opts) => controller.ingestWrittenOrHtml(textOrHtml, opts),
      runSelfWitness: () => controller.runSelfWitness(),
      rooms: state.spec.rooms,
      empirical_credit: 0
    });
  }

  return controller;
}
