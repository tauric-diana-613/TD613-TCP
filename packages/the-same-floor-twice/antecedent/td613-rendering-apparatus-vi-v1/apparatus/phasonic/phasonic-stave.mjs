/**
 * Decoupled pure phasonic counterpoint stave SVG emitter.
 * Extracted from fcb52958c:app/encyclopedia/vixen-estate/vixen-phoenix-opera.mjs (L130–196)
 * with ZERO dependency on external browser session infrastructure or DOM.
 */
import { computePhasonicInterference } from './design-grammar.mjs';

const r2 = (n) => Math.round(Number(n || 0) * 100) / 100;
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : lo));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

/**
 * Generates an SVG Phasonic Counterpoint stave (D3 periodic + phi quasiperiodic + H envelope).
 */
export function renderPhasonicStaveSVG({
  width = 360,
  height = 38,
  gamma = 0.62,
  phaseOffset = 0.12,
  slippage = 0.24,
  parataxis = 0.55
} = {}) {
  const W = Math.max(180, Math.round(width));
  const H = Math.max(28, Math.round(height));
  const midY = H * 0.52;
  const amp = H * 0.28;
  const N = 72;
  const ptsD3 = [];
  const ptsPhi = [];
  const ptsInterf = [];

  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = 8 + t * (W - 16);
    const sample = computePhasonicInterference(t + phaseOffset, gamma);
    const yD3 = midY - sample.periodic_d3 * amp * 0.52;
    const yPhi = midY - sample.quasiperiodic_phi * amp * 0.64 * clamp(gamma / 0.8, 0, 1.35);
    const yH = midY - clamp(sample.interference, -1.6, 1.6) * amp * 0.58;
    ptsD3.push(`${i === 0 ? 'M' : 'L'}${r2(x)} ${r2(yD3)}`);
    ptsPhi.push(`${i === 0 ? 'M' : 'L'}${r2(x)} ${r2(yPhi)}`);
    ptsInterf.push(`${i === 0 ? 'M' : 'L'}${r2(x)} ${r2(yH)}`);
  }

  // Butlerian logarithmic citation ticks + Sedgwickian beside-ness rails
  const ticks = [];
  const railGap = r2(2.5 + parataxis * 5.5);
  for (let n = 0; n < 9; n++) {
    const slip = slippage * Math.log(1 + n) * 9.5;
    const tx = clamp(14 + (n / 8) * (W - 28) + slip, 8, W - 8);
    const gold = n % 3 === 0;
    ticks.push(
      `<line x1="${r2(tx)}" y1="${r2(midY - railGap - 4)}" x2="${r2(tx)}" y2="${r2(midY + railGap + 4)}" stroke="${gold ? '#fff2a9' : '#c9ccd1'}" stroke-width="${gold ? 1.15 : 0.7}" stroke-opacity="${gold ? 0.72 : 0.34}"/>`
    );
  }

  return `<svg class="vx-phx-stave-svg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" aria-hidden="true" preserveAspectRatio="none">
    <line x1="6" y1="${r2(midY - railGap)}" x2="${W - 6}" y2="${r2(midY - railGap)}" stroke="#f4f1ea" stroke-opacity="0.22" stroke-width="0.8"/>
    <line x1="6" y1="${r2(midY + railGap)}" x2="${W - 6}" y2="${r2(midY + railGap)}" stroke="#e8d7a8" stroke-opacity="0.22" stroke-width="0.8" stroke-dasharray="4 3"/>
    ${ticks.join('')}
    <path d="${ptsD3.join(' ')}" fill="none" stroke="#c9ccd1" stroke-opacity="0.45" stroke-width="1"/>
    <path d="${ptsPhi.join(' ')}" fill="none" stroke="#fff2a9" stroke-opacity="${gamma > 0.001 ? 0.68 : 0.14}" stroke-width="1.15"/>
    <path d="${ptsInterf.join(' ')}" fill="none" stroke="#ff91af" stroke-opacity="0.95" stroke-width="1.65"/>
  </svg>`;
}

export function classifyClauseSyntax(H) {
  const absH = Math.abs(Number(H) || 0);
  if (absH >= 0.95) return 'SEMICOLON_EQUIPOLLENCE';
  if (absH >= 0.55) return 'EM_DASH_SHEAR';
  if (absH >= 0.20) return 'COLON_SUSPENSION';
  return 'PERIODIC_BASELINE';
}
