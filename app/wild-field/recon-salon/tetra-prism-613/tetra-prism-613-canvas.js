// TETRA-PRISM 613 · Live D_3 / phi Phasonic Interference Canvas Renderer
// Driven directly by live Quadridirectional Matrix state (held cells, fault injectors, twist angle).
// Respects Quiet Mode (`Q`) and prefers-reduced-motion cleanly (freezes to still optical frame).

const PHI = (1 + Math.sqrt(5)) / 2;
const SQRT3_HALF = Math.sqrt(3) / 2;

// Normalized tetrahedral projection coordinates in [0, 1] x [0, 1] matching SVG viewBox 400x335
export const SIMPLEX_COORDS = Object.freeze({
  '01': { x: 0.5, y: 0.14, color: '#df9154', label: '01 · Recon/THOMA' },
  '02': { x: 0.14, y: 0.80, color: '#3ec1ae', label: '02 · ZETA-BO' },
  '03': { x: 0.86, y: 0.80, color: '#9082f7', label: '03 · Unbraided' },
  '04': { x: 0.5, y: 0.57, color: '#e06680', label: '04 · JANUS Airlock' },
  K_1234: { x: 0.5, y: 0.45, color: '#e3eaf5', label: 'K_1234 · Interior' },
});

export function createTetraPrismCanvas(canvasEl) {
  const ctx = canvasEl?.getContext?.('2d');
  let rafId = null;
  let phase = 0;
  let state = {
    quiet: false,
    heldCount: 0,
    sybilActive: false,
    stage1Deficit: false,
    stage2Deficit: false,
    twistRad: 0.409, // arccos(563/613) ≈ 0.4066 rad
    selectedLocus: 'K_1234',
  };

  function drawFrame(t) {
    if (!ctx || !canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width || 400));
    const h = Math.max(220, Math.round(rect.height || 335));
    if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Deep obsidian optical bed
    ctx.fillStyle = '#0d121b';
    ctx.fillRect(0, 0, w, h);

    // 1. Periodic D_3 Eisenstein lattice (T_Delta) + phi quasiperiodic moire overlay (Q_phi)
    const spacing = 22;
    const strain = state.heldCount > 0 ? 0.36 + Math.min(0.45, state.heldCount * 0.04) : 0.14;
    const cosT = Math.cos(state.twistRad);
    const sinT = Math.sin(state.twistRad);

    ctx.lineWidth = 0.7;
    // Periodic triangular guide rails
    ctx.strokeStyle = 'rgba(236, 230, 218, 0.055)';
    ctx.beginPath();
    for (let y = -h; y < h * 2; y += spacing * SQRT3_HALF) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    for (let x = -w; x < w * 2; x += spacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h / Math.sqrt(3), h);
      ctx.moveTo(x, 0);
      ctx.lineTo(x - h / Math.sqrt(3), h);
    }
    ctx.stroke();

    // Quasiperiodic interference points H(x,t) = ||grad T_Delta - lambda grad Q_phi||
    const step = 18;
    const cx = w * 0.5;
    const cy = h * 0.52;
    for (let gx = step / 2; gx < w; gx += step) {
      for (let gy = step / 2; gy < h; gy += step) {
        const dx = (gx - cx) / 56;
        const dy = (gy - cy) / 56;
        const rx = cosT * dx - sinT * dy;
        const ry = sinT * dx + cosT * dy;
        const tVal = Math.cos(dx * 2.1 + t * 0.35) + Math.cos((-0.5 * dx + SQRT3_HALF * dy) * 2.1);
        const qVal = Math.cos(rx * 2.1 * PHI - t * 0.25) + Math.cos(ry * 2.1 * PHI);
        const interference = Math.abs(tVal - (1 + strain) * qVal) / 4;
        if (interference > 0.42) {
          const alpha = Math.min(0.42, (interference - 0.38) * 0.55);
          ctx.fillStyle = state.heldCount > 0
            ? `rgba(232, 122, 100, ${alpha.toFixed(3)})`
            : `rgba(144, 130, 247, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(gx, gy, 1.3 + interference * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 2. Subtle chromatic refraction halo around active vertex/locus
    const focus = SIMPLEX_COORDS[state.selectedLocus] || SIMPLEX_COORDS.K_1234;
    const fx = focus.x * w;
    const fy = focus.y * h;
    const grad = ctx.createRadialGradient(fx, fy, 4, fx, fy, Math.min(w, h) * 0.44);
    grad.addColorStop(0, state.heldCount > 0 ? 'rgba(232, 122, 100, 0.20)' : 'rgba(227, 234, 245, 0.16)');
    grad.addColorStop(1, 'rgba(13, 18, 27, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function tick() {
    const prefersReduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (state.quiet || prefersReduced) {
      drawFrame(phase);
      rafId = null;
      return;
    }
    phase += 0.015;
    drawFrame(phase);
    rafId = requestAnimationFrame(tick);
  }

  function update(nextState = {}) {
    state = { ...state, ...nextState };
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    drawFrame(phase);
    const prefersReduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!state.quiet && !prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function destroy() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return Object.freeze({ update, destroy });
}
