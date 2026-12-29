// TETRA-PRISM 613 · Live D_3 / phi Phasonic Interference Canvas Renderer
// Driven directly by live Quadridirectional Matrix state (held cells, fault injectors, twist angle).
// Respects Quiet Mode (`Q`) and prefers-reduced-motion cleanly (freezes to still optical frame).

const THETA_613 = Math.acos(563 / 613);
const SQRT3_HALF = Math.sqrt(3) / 2;

// Exact 3-wavevector D_3 Bragg basis (0°, 120°, 240°)
const D3_K = Object.freeze([
  [1, 0],
  [-0.5, SQRT3_HALF],
  [-0.5, -SQRT3_HALF],
]);

// Normalized tetrahedral projection coordinates in [0, 1] x [0, 1] matching SVG viewBox 400x335
export const SIMPLEX_COORDS = Object.freeze({
  '01': { x: 0.5, y: 0.14, color: '#df9154', label: '01 · Recon/THOMA' },
  '02': { x: 0.14, y: 0.80, color: '#3ec1ae', label: '02 · ZETA-BO' },
  '03': { x: 0.86, y: 0.80, color: '#9082f7', label: '03 · Unbraided' },
  '04': { x: 0.5, y: 0.57, color: '#e06680', label: '04 · JANUS Airlock' },
  K_1234: { x: 0.5, y: 0.45, color: '#e3eaf5', label: 'K_1234 · Interior' },
  FACE_F123: { x: 0.5, y: 0.58, color: '#b7c9e2', label: 'F123 · Public Stack' },
  FACE_F124: { x: 0.38, y: 0.50, color: '#e5a46c', label: 'F124 · Live Rescue' },
  FACE_F134: { x: 0.62, y: 0.50, color: '#b09ef8', label: 'F134 · Airlock & Braid' },
  FACE_F234: { x: 0.5, y: 0.72, color: '#6dd1c2', label: 'F234 · Formal & Coev' },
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
    twistRad: THETA_613, // arccos(563/613) ≈ 0.406623 rad
    selectedLocus: 'K_1234',
    selectedFaceId: 'FACE_F124',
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

    // 1. Periodic D_3 Eisenstein lattice (T_Delta) guide rails
    const spacing = 22;
    const strain = state.heldCount > 0 ? 0.36 + Math.min(0.45, state.heldCount * 0.04) : 0.14;
    const theta = Number.isFinite(state.twistRad) ? state.twistRad : THETA_613;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Second twisted D_3 layer rotated by exact theta = arccos(563/613)
    const D3_K_TWIST = D3_K.map(([kx, ky]) => [
      cosT * kx - sinT * ky,
      sinT * kx + cosT * ky,
    ]);

    ctx.lineWidth = 0.7;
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

    // 2. True 3-wavevector D_3 Bragg bilayer & genuine 2D vector gradient norm ||grad Psi(x,y)||_2 (RP-TP-53.1)
    const step = 16;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const kScale = 2.15;
    const lam = 1 + strain;
    for (let gx = step / 2; gx < w; gx += step) {
      for (let gy = step / 2; gy < h; gy += step) {
        const dx = (gx - cx) / 52;
        const dy = (gy - cy) / 52;
        let gx1 = 0;
        let gy1 = 0;
        let gx2 = 0;
        let gy2 = 0;
        for (let m = 0; m < 3; m += 1) {
          const [kx, ky] = D3_K[m];
          const s1 = -Math.sin(kScale * (kx * dx + ky * dy) + t * 0.30);
          gx1 += s1 * kx;
          gy1 += s1 * ky;

          const [tx, ty] = D3_K_TWIST[m];
          const s2 = -Math.sin(kScale * (tx * dx + ty * dy) - t * 0.22);
          gx2 += s2 * tx;
          gy2 += s2 * ty;
        }
        const gradX = gx1 - lam * gx2;
        const gradY = gy1 - lam * gy2;
        const gradNorm = Math.hypot(gradX, gradY) / 4.2;
        if (gradNorm > 0.36) {
          const alpha = Math.min(0.46, (gradNorm - 0.32) * 0.62);
          ctx.fillStyle = state.heldCount > 0
            ? `rgba(232, 122, 100, ${alpha.toFixed(3)})`
            : `rgba(144, 130, 247, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(gx, gy, 1.2 + gradNorm * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. Chromatic refraction halo targeting exact vertex, K_1234 interior, or selected FACE centroid
    const targetKey = state.selectedLocus === 'FACES'
      ? (state.selectedFaceId || 'FACE_F124')
      : state.selectedLocus;
    const focus = SIMPLEX_COORDS[targetKey] || SIMPLEX_COORDS.K_1234;
    const fx = focus.x * w;
    const fy = focus.y * h;
    const grad = ctx.createRadialGradient(fx, fy, 4, fx, fy, Math.min(w, h) * 0.44);
    grad.addColorStop(0, state.heldCount > 0 ? 'rgba(232, 122, 100, 0.22)' : 'rgba(227, 234, 245, 0.18)');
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
