/**
 * ◆ V5 · THE LIVING EXHIBITION GUIDE (`wildfield.same-floor.exhibition-guide/v2`, `TSFT-26`, `TSFT-34`–`TSFT-41`)
 *
 * Pedagogue-inspired progressive-disclosure visitor guide:
 *   - Opens with an immediate, jargon-free First Encounter (3 tactile invitations).
 *   - Offers 11 expandable chapters covering rooms, math vs ambient breathing,
 *     phason & singularity, 6D Cupola & Astrarium, Room III Body of Light,
 *     registers, Rest & Pace, snapshots/history/verification, and AIx Companion sharing.
 *   - Preserves active room, clock, and realization state identically across open/close.
 *   - Full focus trapping, keyboard `Esc` dismissal, reduced-motion safety, and 390px layout.
 */
import { clearEl, domEl } from './safe-dom.mjs';

const GUIDE_CHAPTERS = Object.freeze([
  {
    id: 'available',
    lead: '1. What The Same Floor Twice makes available',
    plain: 'An interactive seven-room mathematical sculpture and portable instrument: exact quasicrystal tilings paired with living caustics, articulated optical fields, and inspectable proofs.',
    deep: 'Unlike an ordinary web animation, every stone vertex and tie boundary on the Floor is decided in exact BigInt Z[τ] arithmetic (no silent Float64 tie drift). You can explore intuitively with your hands first, inspect underlying algebra whenever curious, or download the editable AIx Companion workspace for yourself or another intelligence.'
  },
  {
    id: 'begin',
    lead: '2. How to begin exploring right now',
    plain: 'Drag open space in Room I to tilt and orbit the golden Penrose floor and hovering 6D Cupola. Drag the circular crystal in the bottom-right corner to slide across tilings without lifting a brush.',
    deep: 'Notice the glowing seam lines left behind when tiles flip: even if you return to your exact starting coordinate and identical SHA-256 floor, your path scars stay visible ("The Same Floor Twice · History Retained"). Approach resolves ties by direction. Supernova accepts them all. Abyss refuses them all. Each visits (0,0), making winding undefined. Tap again to replay the light. Use Room II to compare rules in place. Verify Return takes five steps and returns to the current floor, retaining journey history.'
  },
  {
    id: 'rooms',
    lead: '3. What each of the seven rooms (I–VII) lets you do',
    plain: 'I–VII across the top-right jump between seven lenses on the same mathematical world: gallery floor, algebraic proof chamber, optical sculpture, rhythmic orbits, draft comparison seams, float errors, and quiet rest.',
    deep: 'Room I (The Same Floor Twice): full 5D floor + 6D Cupola stage & Astrarium. Room II (τ-Gate Chamber): exact Z[τ] accept/reject inequality proof per tile. Room III (The Body of Light): poseable optical figure driving interference fields. Room IV (Phasonic Orrery): 10-fold cadence & order-sensitivity lenses. Room V (Bilateral Seam): lexical diff bridges between specification drafts. Room VI (Proof Against Float): where exact math refuses Float64 catastrophe. Room VII (Annex & Still Floor): holonomy planetarium & intentional stillness.'
  },
  {
    id: 'ambient_vs_math',
    lead: '4. Ambient breathing vs. mathematical transformation',
    plain: 'Soft surface shimmer, continuous floating Cupola breath, and slow camera drift never change the underlying mathematics or record fake steps in your history.',
    deep: 'The clock whisper at the top-right separates τa (ambient visual time) from τm (mathematical phason displacement), ev (explicit events), and rs (structural resynthesis). Cupola breathing modulates projection scale softly with incommensurable golden-ratio waves; it never edits vertices, triggers tie flips, or stamps resynthesis epochs.'
  },
  {
    id: 'phason_singular',
    lead: '5. Phason coordinates, singular crossings & history',
    plain: 'Sliding the phason crystal shifts the 5D cut window. Whenever tiles flip as you cross a boundary line, turquoise and magenta kintsugi veins remember the crossing even after you return home.',
    deep: 'At the singular center (0, 0), ten distinct limit tilings touch along 36° sectors. Loops circling around (0, 0) carry integer winding numbers (+1, -1); retraced out-and-back excursions return with zero geometric winding while still preserving non-zero flip history; paths crossing (0, 0) hold undefined winding rather than inventing a fake integer.'
  },
  {
    id: 'cupola_astrarium',
    lead: '6. The 6D Cupola & Icosahedral Astrarium (E∥ Camera vs. E⊥ Projection)',
    plain: 'The hovering crystal dome is a 6D-to-3D icosahedral quasicrystal. Use the compact Astrarium jewel on the right to fly smoothly around it or snap onto true 5-fold, 3-fold, and 2-fold star symmetries.',
    deep: 'Moving the physical camera (joystick velocity, outer roll ring, zoom, pan, or saved viewpoint slots) only orbits your viewpoint in parallel space E∥ — it never mutates the Cupola digest. Expanding the Astrarium (⤢) also exposes internal perpendicular space E⊥ sliders (w₁, w₂, w₃, W, Sphere/Box) that genuinely add or carve crystal struts in Z⁶.'
  },
  {
    id: 'room3_body',
    lead: '7. Room III — The Body of Light, Aether & Reciprocal Optics',
    plain: 'The figure floats in Aether — Buoyant Suspension. Drag a wrist, ankle, torso or another anatomical surface; release to let it drift. Use the existing Rest / Still control to pause or resume ambient motion. Choose 39-Swarm, Opaline, Mesh or Cuirass on the material edge. Open Light, Armoire or Studio directly. Light guide and Try two wrists are visible beside the figure. A blank tap never plants a light; choose Place light and a sign first. Tap the living 𝌋‌ jewel floating at the lower left to shuffle the optical background without changing the figure or camera.',
    deep: 'The existing reduced-coordinate articulated dynamics solver applies distributed buoyant forces and a material-point constraint; the stylized suspension is not a physical gas simulation. Pose presets remain available while live; deliberate static articulation remains available under global Rest. V3 Caustic, V2 Baseline, and Signed Ψ share exact stage-UV registration across desktop and mobile. Use Undo / Clear free lights / Reset Pose / Reset Room, compare poses, or click Acquire → Floor σ to project static Ψ(t=0) field moments into Room I without altering Floor digests during casual play.'
  },
  {
    id: 'registers',
    lead: '8. Material & typographic registers (Rave · Obsidian · Vellum)',
    plain: 'Tap RAVE / OBSIDIAN / VELLUM top-right to shift light, contrast, ink, and letterforms across luminous midnight, warm obsidian glass, or daylight archival paper.',
    deep: 'All embedded Open Font License variable typefaces (Syne, Cormorant Garamond, Space Grotesk, JetBrains Mono) participate in "The Same Floor Twice": tile boundary flips leave subtle kintsugi ticks under letterforms, and impossible regimes echo double-exposed or hollow-outlined glyphs.'
  },
  {
    id: 'rest_pace',
    lead: '9. Rest (𝄐) & Performance Pace controls',
    plain: 'Press R or tap "𝄐 Rest" anytime to enter complete stillness immediately without losing your floor, scars, or open tools. In Room VII, the Ⅱ / ▷ pause and play control stays on the dancefloor even after closing the Sanctuary. Inside Room I Instrument ⌃, Pace lets you tune detail (Auto / Full / Fluid / Calm).',
    deep: 'Rest holds HostClockScheduler ambient time at its current phase without mutating coordinates or penalizing navigation (keyboard camera inspection and modal tools remain responsive).'
  },
  {
    id: 'snapshots_identity',
    lead: '10. Realization snapshots, authored specs & optional history',
    plain: 'Download your exact mathematical configuration as a portable JSON file (either Snapshot alone or with full journey History) and reopen it anytime in a browser or CLI build.',
    deep: 'Realization Snapshots restore exact Penrose σ, approach vector, Cupola E⊥ controls, and Room III Body of Light coordinates without replaying historical drafts over them. Upon import, the exhibition independently recomputes floor and Cupola SHA-256 digests and distinguishes VERIFIED_EXACT_MATCH from unverified or mismatched caller digests.'
  },
  {
    id: 'aix_companion',
    lead: '11. Acquiring & sharing the AIx Companion archive',
    plain: 'Open "Take Instrument ↓" top-right to download the self-contained AIx Companion ZIP — create a new work from your material by default, or deliberately adapt this exhibition.',
    deep: 'The companion archive includes editable ES modules, zero-dependency Node verifiers (verify_capabilities.mjs vs build/stage-publication.mjs), and clear Sovereign Descendant rights: the receiver can discover and run selected operations, retain named borrowings, or explicitly reproduce the seven rooms. Downloading an archive keeps acquisition cleanly separate from automatic code execution.'
  }
]);

export function createExhibitionGuide({ onOpenChange } = {}) {
  let backdrop = null;
  let closeBtn = null;
  let returnFocusEl = null;

  function ensureDom() {
    if (backdrop) return;
    backdrop = domEl('div', {
      className: 'colophon-backdrop guide-backdrop',
      hidden: true
    });

    const sheet = domEl('div', {
      className: 'colophon-sheet guide-sheet',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'tsftGuideTitle'
    });

    closeBtn = domEl('button', {
      type: 'button',
      className: 'pill',
      'aria-label': 'Close exhibition guide',
      textContent: 'Close ✕'
    });
    const head = domEl('div', { className: 'colophon-head' },
      domEl('div', {},
        domEl('div', { className: 'brand-eyebrow mono', textContent: '𝌋‌⟐ · PEDAGOGUE PROGRESSIVE GUIDE' }),
        domEl('h2', { id: 'tsftGuideTitle', style: 'margin-top:4px', textContent: 'How to Explore The Same Floor Twice' })
      ),
      closeBtn
    );

    const intro = domEl('div', { className: 'guide-first-encounter' },
      domEl('p', {
        style: 'margin:0 0 8px',
        textContent: 'Begin anywhere — you do not need mathematics to inhabit this instrument. Try three gestures first:'
      }),
      domEl('ul', { className: 'guide-gesture-list' },
        domEl('li', {}, domEl('strong', { textContent: 'Drag empty space' }), ' in Room I to tilt and orbit the golden floor and floating 6D Cupola.'),
        domEl('li', {}, domEl('strong', { textContent: 'Steer the Astrarium jewel' }), ' on the right (center orb to glide, outer ring to roll, or 5f / 3f / 2f to align crystal symmetries).'),
        domEl('li', {}, domEl('strong', { textContent: 'Visit Room III · Body of Light' }), ' to drag glowing joints, use Light guide or Try two wrists, and deliberately acquire waves back onto Room I.')
      )
    );

    const chaptersWrap = domEl('div', { className: 'guide-chapters' });
    GUIDE_CHAPTERS.forEach((ch, idx) => {
      const det = domEl('details', {
        className: 'guide-chapter',
        ...(idx === 0 ? { open: '' } : {})
      });
      const sum = domEl('summary', { className: 'guide-chapter-summary' },
        domEl('span', { className: 'guide-chapter-title', textContent: ch.lead }),
        domEl('span', { className: 'guide-chapter-toggle mono', 'aria-hidden': 'true', textContent: '＋' })
      );
      const body = domEl('div', { className: 'guide-chapter-body' },
        domEl('p', { className: 'guide-plain', textContent: ch.plain }),
        domEl('p', { className: 'guide-deep', textContent: ch.deep })
      );
      det.addEventListener('toggle', () => {
        const icon = sum.querySelector('.guide-chapter-toggle');
        if (icon) icon.textContent = det.open ? '－' : '＋';
      });
      if (idx === 0) {
        const icon = sum.querySelector('.guide-chapter-toggle');
        if (icon) icon.textContent = '－';
      }
      det.append(sum, body);
      chaptersWrap.appendChild(det);
    });

    const footerActions = domEl('div', { className: 'action-row', style: 'justify-content:space-between;margin-top:14px;padding-top:10px;border-top:1px solid var(--hairline)' },
      domEl('span', { className: 'mono micro-sub', textContent: 'Keys: ? toggle guide · 1–7 rooms · R Rest · Esc close' }),
      domEl('button', { type: 'button', className: 'pill pill-gold', textContent: 'Return to Exhibition →' })
    );
    footerActions.lastChild.addEventListener('click', () => close());

    sheet.append(head, intro, chaptersWrap, footerActions);
    backdrop.appendChild(sheet);
    document.body.appendChild(backdrop);

    closeBtn.addEventListener('click', () => close());
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) close();
    });
    sheet.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        close();
        return;
      }
      if (ev.key === 'Tab') {
        const focusables = Array.from(sheet.querySelectorAll('button, summary, a[href], [tabindex]:not([tabindex="-1"])'))
          .filter((el) => !el.disabled && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    });
  }

  function open(triggerEl = null) {
    ensureDom();
    returnFocusEl = triggerEl || document.activeElement || null;
    backdrop.hidden = false;
    if (typeof onOpenChange === 'function') onOpenChange(true);
    setTimeout(() => closeBtn?.focus?.(), 0);
  }

  function close() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    if (typeof onOpenChange === 'function') onOpenChange(false);
    if (returnFocusEl && typeof returnFocusEl.focus === 'function') {
      try { returnFocusEl.focus(); } catch {}
    }
    returnFocusEl = null;
  }

  function isOpen() {
    return Boolean(backdrop && !backdrop.hidden);
  }

  function dispose() {
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    backdrop = null;
    closeBtn = null;
  }

  return {
    open,
    close,
    toggle: (triggerEl = null) => (isOpen() ? close() : open(triggerEl)),
    isOpen,
    dispose,
    chapterCount: GUIDE_CHAPTERS.length
  };
}
