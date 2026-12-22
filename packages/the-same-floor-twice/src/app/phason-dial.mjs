/**
 * ◆ SUCCESSOR · Engraved Phason Astrolabe (Internal Space E_perp)
 *
 * Interactive internal-space compass for dragging σ within the Parseval-certified
 * domain ‖σ‖ ≤ 1.53. Adapts cleanly between OBSIDIAN_CAUSTIC and VELLUM_FOLIO.
 */
import * as TG from '../tau-gate/index.mjs';

export function createPhasonDial(canvas, controller) {
  const ctx = canvas.getContext('2d');
  let dragging = false;
  let metrics = { size: 224, dpr: 1, cx: 112, cy: 112, scale: 62 };

  function maxR() {
    return controller.state.field.phasonDomainRadius;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(64, Math.min(280, Math.round(rect.width || 224)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    metrics = { size, dpr, cx: size * 0.5, cy: size * 0.5, scale: (size * 0.43) / maxR() };
    return metrics;
  }

  function clientToSigma(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    // Rotation can change the dial's CSS size between paints.
    const sx = (clientX - rect.left) * metrics.size / Math.max(1, rect.width);
    const sy = (clientY - rect.top) * metrics.size / Math.max(1, rect.height);
    let x = (sx - metrics.cx) / metrics.scale;
    let y = (metrics.cy - sy) / metrics.scale;
    const r = Math.hypot(x, y), lim = maxR();
    if (r > lim) { x = (x / r) * lim; y = (y / r) * lim; }
    if (Math.hypot(sx - metrics.cx, sy - metrics.cy) < 6) return TG.SIGMA_CENTER;
    return TG.sigmaFromActual(x, y);
  }

  canvas.addEventListener('pointerdown', (ev) => {
    dragging = true;
    canvas.setPointerCapture(ev.pointerId);
    controller.moveSigma(clientToSigma(ev.clientX, ev.clientY), { tag: 'PHASON_DRAG' });
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    controller.moveSigma(clientToSigma(ev.clientX, ev.clientY), { tag: 'PHASON_DRAG' });
  });
  const endDrag = (ev) => {
    if (!dragging) return;
    dragging = false;
    try { canvas.releasePointerCapture(ev.pointerId); } catch {}
    controller.state.clock.recordEvent('PHASON_RELEASE');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'slider');
  canvas.setAttribute('aria-label', 'Phason internal space astrolabe dial (arrow keys nudge sigma, 0 snaps to singular center)');
  canvas.addEventListener('keydown', (ev) => {
    const step = ev.shiftKey ? 0.14 : 0.04;
    const [x, y] = TG.sigmaActual(controller.state.sigma);
    let nx = x, ny = y, handled = true;
    if (ev.key === 'ArrowRight') nx += step;
    else if (ev.key === 'ArrowLeft') nx -= step;
    else if (ev.key === 'ArrowUp') ny += step;
    else if (ev.key === 'ArrowDown') ny -= step;
    else if (ev.key === '0') { controller.snapToCenter(); ev.preventDefault(); return; }
    else handled = false;
    if (handled) {
      ev.preventDefault();
      const r = Math.hypot(nx, ny), lim = maxR();
      if (r > lim) { nx = (nx / r) * lim; ny = (ny / r) * lim; }
      controller.moveSigma(TG.sigmaFromActual(nx, ny), { tag: 'PHASON_KEY_STEP' });
    }
  });

  function paint(state) {
    const { size: S, dpr, cx, cy, scale } = resize();
    const toPx = (ax, ay) => [cx + ax * scale, cy - ay * scale];
    const outerR = maxR() * scale;
    const raven = state.register === 'OBSIDIAN_CAUSTIC';
    const dark = state.register !== 'VELLUM_FOLIO';

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S, S);

    // Astrolabe face
    if (dark) {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, outerR + 6);
      g.addColorStop(0, raven ? '#423565' : '#161d2b');
      g.addColorStop(1, '#0b0f17');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#f8f4eb';
    }
    ctx.beginPath(); ctx.arc(cx, cy, outerR + 5, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.clip();

    // 1. Delicate engraved singular spiderweb
    const segs = state.singularWeb.segments;
    ctx.strokeStyle = dark ? 'rgba(224, 179, 84, 0.085)' : 'rgba(169, 119, 29, 0.085)';
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let i = 0; i < segs.length; i += 4) {
      const [x1, y1] = toPx(segs[i], segs[i + 1]);
      const [x2, y2] = toPx(segs[i + 2], segs[i + 3]);
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    }
    ctx.stroke();

    // 2. Nested reference acceptance pentagons W_1..W_4
    for (const k of [1, 2, 3, 4]) {
      const W = TG.WINDOWS[k];
      ctx.beginPath();
      W.vertices.forEach((v, idx) => {
        const [px, py] = toPx(v.xf * 0.5, v.yf * TG.SIN72 * 0.5);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = dark
        ? (k === 1 || k === 4 ? 'rgba(239, 233, 220, 0.32)' : 'rgba(224, 179, 84, 0.24)')
        : (k === 1 || k === 4 ? 'rgba(26, 37, 56, 0.34)' : 'rgba(26, 37, 56, 0.18)');
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    // 3. Recorded phason journey trail (luminous verdigris-teal thread)
    if (state.trail.length > 1) {
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      state.trail.forEach(([tx, ty], idx) => {
        const [px, py] = toPx(tx, ty);
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = dark ? 'rgba(79, 209, 197, 0.28)' : 'rgba(248, 244, 235, 0.85)';
      ctx.lineWidth = 4.6;
      ctx.stroke();
      ctx.strokeStyle = raven ? '#c5cfdf' : dark ? '#5eead4' : 'rgba(35, 99, 110, 0.92)';
      ctx.lineWidth = 2.0;
      ctx.stroke();
    }

    ctx.restore();

    // Calibrated outer brass ring + 10-sector meridian ticks
    ctx.strokeStyle = dark ? 'rgba(224, 179, 84, 0.52)' : 'rgba(26, 37, 56, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.stroke();

    for (let s = 0; s < 10; s++) {
      const a = (s * Math.PI) / 5;
      ctx.strokeStyle = dark ? 'rgba(224, 179, 84, 0.45)' : 'rgba(26, 37, 56, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * outerR, cy - Math.sin(a) * outerR);
      ctx.lineTo(cx + Math.cos(a) * (outerR + 5), cy - Math.sin(a) * (outerR + 5));
      ctx.stroke();
    }

    // Singular origin crosshair (0,0)
    ctx.strokeStyle = dark ? 'rgba(243, 201, 105, 0.9)' : 'rgba(184, 134, 40, 0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy);
    ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5);
    ctx.stroke();

    // Home anchor σ₀ (hollow diamond/square)
    const [hx, hy] = toPx(...TG.sigmaActual(state.startSigma));
    ctx.strokeStyle = dark ? '#efe9dc' : '#1a2538';
    ctx.fillStyle = dark ? '#0b0f17' : '#f8f4eb';
    ctx.lineWidth = 1.5;
    ctx.fillRect(hx - 4, hy - 4, 8, 8);
    ctx.strokeRect(hx - 4, hy - 4, 8, 8);

    // Current phason cursor σ (burnished gold jewel, cinnabar when on singular center)
    const [px, py] = toPx(...TG.sigmaActual(state.sigma));
    ctx.fillStyle = TG.sigmaIsCenter(state.sigma) ? '#e55d47' : '#e0b354';
    ctx.strokeStyle = dark ? '#090c12' : '#1a2538';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, py, 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  return { paint, resize };
}
