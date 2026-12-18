/**
 * ◆ SUCCESSOR · Shared Zero-Reflow Canvas Sizing, Sprite Bank & Renderer Helpers (`TSFT-15`)
 */

export function detectSoftwareRasterizer(gl) {
  if (!gl) return false;
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const ren = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    return /swiftshader|llvmpipe|software|subzero/i.test(String(ren || ''));
  } catch {
    return false;
  }
}

/**
 * Observes a canvas via `ResizeObserver` (with `window.resize` fallback), caching physical/CSS
 * dimensions and resizing backing stores ONLY when metrics actually change — eliminating forced
 * synchronous `getBoundingClientRect()` layout reflows inside 60fps animation loops.
 */
export function observeCanvasSize(canvas, {
  maxDpr = 2,
  minDpr = 0.75,
  maxPixels = 2200000,
  minWidth = 300,
  minHeight = 240,
  onResize = null
} = {}) {
  const metrics = {
    width: Math.max(minWidth, canvas.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280)),
    height: Math.max(minHeight, canvas.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 720)),
    dpr: 1,
    backingW: 1280,
    backingH: 720
  };

  function recompute(rectW, rectH) {
    const rawW = Math.max(minWidth, Math.round(rectW || canvas.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280)));
    const rawH = Math.max(minHeight, Math.round(rectH || canvas.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 720)));
    const cap = typeof maxPixels === 'function' ? maxPixels() : maxPixels;
    let dpr = Math.min(maxDpr, (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1);
    const total = rawW * dpr * rawH * dpr;
    if (cap > 0 && total > cap) {
      dpr = Math.max(minDpr, Math.min(dpr, Math.sqrt(cap / Math.max(1, rawW * rawH))));
    }
    dpr = +dpr.toFixed(3);
    const bw = Math.max(1, Math.round(rawW * dpr));
    const bh = Math.max(1, Math.round(rawH * dpr));
    const changed = bw !== metrics.backingW || bh !== metrics.backingH || rawW !== metrics.width || rawH !== metrics.height;
    metrics.width = rawW;
    metrics.height = rawH;
    metrics.dpr = dpr;
    metrics.backingW = bw;
    metrics.backingH = bh;
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    if (changed && typeof onResize === 'function') onResize(metrics);
    return metrics;
  }

  recompute();

  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        if (e.target === canvas) recompute(e.contentRect?.width, e.contentRect?.height);
      }
    });
    ro.observe(canvas);
  }
  const onWinResize = () => recompute();
  if (typeof window !== 'undefined') window.addEventListener('resize', onWinResize);

  return {
    get: () => metrics,
    syncNow: () => recompute(),
    dispose: () => {
      if (ro) ro.disconnect();
      if (typeof window !== 'undefined') window.removeEventListener('resize', onWinResize);
    }
  };
}

/** Pre-bakes reusable radial glow sprite canvases (zero per-frame gradient allocations). */
export function createGlowSpriteBank(rgbList, size = 64) {
  if (typeof document === 'undefined') return [];
  return rgbList.map((rgb) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    if (!g || typeof g.createRadialGradient !== 'function') return c;
    const h = size * 0.5;
    const grad = g.createRadialGradient(h, h, 0, h, h, h);
    grad.addColorStop(0, 'rgba(255, 252, 244, 1.0)');
    grad.addColorStop(0.28, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.74)`);
    grad.addColorStop(0.68, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.16)`);
    grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  });
}

export function drawGlowSprite(ctx, sprite, x, y, radius, alpha = 1) {
  if (!sprite || alpha <= 0.01 || radius <= 0.4) return;
  ctx.globalAlpha = Math.min(1, alpha);
  const d = radius * 2;
  ctx.drawImage(sprite, x - radius, y - radius, d, d);
}
