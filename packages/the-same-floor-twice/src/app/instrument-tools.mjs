// A tablet with a paired mouse retains its touch edition. Orientation is CSS-only.
export function watchInput(root, changed) {
  const coarse = globalThis.matchMedia?.('(pointer: coarse)');
  function sync() {
    const nav = globalThis.navigator;
    const touch = !!coarse?.matches || (nav?.maxTouchPoints > 0 &&
      (/Android|iP(ad|hone|od)|Mobile/.test(nav.userAgent) || nav.platform === 'MacIntel' || nav.userAgentData?.mobile));
    const next = touch ? 'touch' : 'desktop';
    if (root.dataset.input === next) return;
    root.dataset.input = next;
    changed?.(!!touch);
  }
  sync();
  coarse?.addEventListener?.('change', sync);
  return () => coarse?.removeEventListener?.('change', sync);
}

// Four foils, one host clock. Only the exposed drawer subscribes through its room.
export const shuffleJewel = '<span class="foundry-shuffle-glyph" aria-hidden="true">' +
  '<span class="foundry-shuffle-stratum">𝌋‌</span>'.repeat(4) + '</span>';

export function lightJewel(button, snap) {
  if (!button) return;
  const tick = snap.ambient_frozen ? 0 : Math.floor(snap.domains.ambient * 12);
  if (button._jewelTick === tick) return;
  button._jewelTick = tick;
  button.style.setProperty('--turn', (tick * 4 % 360) + 'deg');
  button.style.setProperty('--lift', (Math.sin(tick / 5) * 1.6).toFixed(1) + 'px');
}
