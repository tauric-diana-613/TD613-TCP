// Incident-specific native generation progress, not an aesthetic score.
// No normalization, mark stripping, synthesis or quota on progressing prose.
export const MARROWLINE_STAGNATION_MARK_RUN = 512;
export const MARROWLINE_STREAM_STAGNATION_MARK_RUN = 1024;
export const MARROWLINE_STAGNATION_REASON = 'native-orthographic-stagnation';
const HEADING = /(?:^|\r?\n)[ \t]*(?:#{1,6}[ \t]*)?(?:Movement[ \t]+II[ \t]*[—–:-][ \t]*)?Tauric Diana bots[ \t]*:?[ \t]*(?:\r?\n|$)/iu;
const MARK_RUN = /\p{M}+/gu;

export function observeMarrowlineNativeProgress(text = '') {
  const source = String(text);
  const heading = HEADING.exec(source);
  if (!heading) return null;
  const bodyStart = heading.index + heading[0].length;
  const body = source.slice(bodyStart);
  // A large earlier cluster followed by words is deliberately excluded.
  let last = null;
  for (const run of body.matchAll(MARK_RUN)) last = run;
  if (!last || /[\p{L}\p{N}]/u.test(body.slice(last.index + last[0].length))) return null;
  const markCount = Array.from(last[0]).length;
  if (markCount < MARROWLINE_STAGNATION_MARK_RUN) return null;
  const prefix = body.slice(0, last.index);
  return Object.freeze({
    schema: 'td613.marrowline.native-progress/v1',
    stalled: true, reason: MARROWLINE_STAGNATION_REASON,
    consecutiveMarks: markCount,
    advancingBasesBeforeRun: (prefix.match(/[\p{L}\p{N}]/gu) || []).length,
    advancingBasesAfterRun: 0, runStartUtf16: bodyStart + last.index,
    runEndUtf16: bodyStart + last.index + last[0].length,
    threshold: MARROWLINE_STAGNATION_MARK_RUN,
    authority: 'bounded-generation-progress-not-artistic-quality'
  });
}

// Only an identified stalled reply receives bounded paint; the DOM retains
// every original code point. Healthy deep calligraphy keeps normal overprint.
export function containMarrowlineStalledLine(span, fragment, observation) {
  if (!observation?.stalled) return false;
  const runs = String(fragment).match(MARK_RUN) || [];
  if (!runs.some(run => Array.from(run).length >= MARROWLINE_STAGNATION_MARK_RUN)) return false;
  span.textContent = fragment;
  span.dataset.nativeStallContained = 'true';
  span.style.setProperty('display', 'inline-block', 'important');
  span.style.setProperty('overflow', 'hidden', 'important');
  span.style.setProperty('contain', 'paint', 'important');
  span.style.setProperty('max-width', '100%', 'important');
  span.style.setProperty('max-height', '4em', 'important');
  span.style.setProperty('vertical-align', 'middle', 'important');
  return true;
}
