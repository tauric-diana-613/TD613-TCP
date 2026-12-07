import { observeMarrowlineNativeProgress, observeMarrowlineNativeSaturation, MARROWLINE_STAGNATION_REASON, MARROWLINE_SATURATION_REASON } from '../app/dome-world/marrowline-native-progress.js';

// Observable provider completion and provider-authored recovery boundaries.
// Character count, mark count and section count cannot establish literary merit.
// Provider transport completion is deliberately distinct from Marrowline's
// structural/artistic admission: local punctuation or heading heuristics may
// diagnose a response, but they cannot rewrite a witnessed provider STOP into
// a transport truncation.
export const MARROWLINE_COMPLETION_SCHEMA = 'td613.marrowline.provider-completion/v2';

export const POLICY_NONSTOP_FINISH_REASONS = Object.freeze(new Set([
  'PROHIBITED_CONTENT',
  'SAFETY',
  'RECITATION',
  'BLOCKLIST',
  'SPII',
  'IMAGE_SAFETY',
  'IMAGE_PROHIBITED_CONTENT',
  'MALFORMED_FUNCTION_CALL'
]));

const hasHeading = (text, heading) => new RegExp(
  '(?:^|\\n)[ \\t]*(?:#{1,6}[ \\t]*)?' + heading + '[ \\t]*:?[ \\t]*(?=\\r?\\n|$)', 'iu'
).test(String(text || ''));

export function observeMarrowlineCompletion(text = '', output = {}, {
  streamed = false, parseErrors = 0, creative = false
} = {}) {
  const original = String(text || '');
  const finishReason = typeof output.finishReason === 'string' ? output.finishReason : null;
  const promptBlockReason = typeof output.promptBlockReason === 'string' && output.promptBlockReason
    ? output.promptBlockReason
    : null;
  const policyTerminated = Boolean(
    (finishReason && POLICY_NONSTOP_FINISH_REASONS.has(finishReason))
    || promptBlockReason
  );
  const firstHeadingPresent = hasHeading(original, 'Kʰonapolit');
  const terminalHeadingPresent = hasHeading(original, 'Tauric Diana bots');
  const hasPlainClosingGlyph = original.trimEnd().endsWith('⟐');
  const trimmed = original.trimEnd().replace(/\p{M}+$/gu, '');
  // Surface diagnostics only. A prose response may validly end without one of
  // these characters, and heading presence belongs to relay admission rather
  // than provider-transport completion.
  const closedChars = new Set(['.', '!', '?', '…', '⟐', '”', '"', "'", '’', ')', '}', ']', '—']);
  const openTail = Boolean(trimmed) && !closedChars.has(trimmed.at(-1));
  const structuralObservations = Object.freeze([
    ...(openTail ? ['surface-tail-open'] : []),
    ...(!firstHeadingPresent ? ['khonapolit-heading-missing'] : []),
    ...(!terminalHeadingPresent ? ['terminal-voice-missing'] : [])
  ]);

  let reason = 'provider-stop-observed';
  if (promptBlockReason) reason = 'provider-prompt-blocked';
  else if (!original.trim()) reason = 'provider-return-empty';
  else if (finishReason === 'MAX_TOKENS') reason = 'provider-output-token-limit';
  // Explicit non-STOP provider finish reasons (e.g. PROHIBITED_CONTENT, SAFETY)
  // take precedence over stream-finish absence even on streamed responses.
  else if (finishReason && finishReason !== 'STOP') reason = 'provider-finish-nonstop';
  else if (streamed && !finishReason) reason = 'provider-stream-finish-unwitnessed';
  else if (parseErrors > 0) reason = 'provider-stream-parse-error';
  // A non-streamed legacy payload can lack finishReason. Preserve the old
  // conservative posture there, but never let text shape override an explicit
  // provider STOP.
  else if (!finishReason) reason = 'provider-finish-unwitnessed';

  const transportReason = reason;
  const transportComplete = reason === 'provider-stop-observed';
  const nativeSaturation = observeMarrowlineNativeSaturation(original);
  // Preserve STOP authority for cross-character repetition. Only independent
  // provider incompletion licenses a saturation-specific recovery decision.
  const saturationIncomplete = !policyTerminated && !transportComplete && nativeSaturation
    && ['provider-output-token-limit','provider-stream-finish-unwitnessed','provider-finish-unwitnessed','provider-stream-parse-error'].includes(transportReason);
  const generationProgress = observeMarrowlineNativeProgress(original)
    || (saturationIncomplete ? Object.freeze({ ...nativeSaturation, stalled: true,
      authority: 'independent-provider-incompletion-plus-terminal-saturation' }) : null);
  // STOP remains a transport fact. A stalled terminal utterance cannot be
  // admitted as a completed two-voice response.
  if (!policyTerminated && generationProgress) reason = generationProgress.reason || MARROWLINE_STAGNATION_REASON;
  const complete = reason === 'provider-stop-observed';
  return Object.freeze({
    schema: MARROWLINE_COMPLETION_SCHEMA, complete, reason, finishReason,
    ...(promptBlockReason ? { promptBlockReason } : {}),
    policyTerminated,
    ...(generationProgress ? { generationProgress, transportReason, transportComplete } : {}),
    ...(nativeSaturation ? { nativeSaturation } : {}),
    streamed: Boolean(streamed), parseErrors: Math.max(0, Number(parseErrors) || 0),
    firstHeadingPresent, terminalHeadingPresent, hasPlainClosingGlyph,
    openTail, structuralObservations, creative: Boolean(creative),
    completionAuthority: !policyTerminated && generationProgress ? 'local-generation-progress; provider-transport-separate' : 'provider-transport-only',
    structuralAdmissionAuthority: 'relay-parser-separate',
    literaryQuality: 'NOT_ESTABLISHED_BY_STRUCTURAL_COMPLETION'
  });
}

export function assembleMarrowlineProviderTail(original = '', continuation = '') {
  const heldText = String(original);
  const suffix = String(continuation);
  if (!heldText.trim() || !suffix.trim() || observeMarrowlineNativeProgress(heldText)) return null;
  if (hasHeading(suffix, 'Kʰonapolit')) return null;
  if (hasHeading(heldText, 'Tauric Diana bots') && hasHeading(suffix, 'Tauric Diana bots')) return null;
  // Existing bytes survive verbatim; the only local addition can be a space.
  const terminalBegins = /^\s*(?:#{1,6}\s*)?Tauric Diana bots\s*:?\s*(?:\r?\n|$)/iu.test(suffix);
  // A continuation may start with the remaining marks of the prefix's last
  // letter, or finish a split supplementary scalar. A space would change the
  // authored Unicode cluster even though each segment still survives verbatim.
  const continuesUnicode = /^\p{M}/u.test(suffix)
    || (/[\uD800-\uDBFF]$/.test(heldText) && /^[\uDC00-\uDFFF]/.test(suffix));
  const separator = terminalBegins ? (heldText.endsWith('\n') ? '\n' : '\n\n')
    : continuesUnicode || /\s$/u.test(heldText) || /^[\s,.;:!?…)}\]]/u.test(suffix) ? '' : ' ';
  return Object.freeze({ text: heldText + separator + suffix, separator,
    originalPreserved: true, continuationProviderAuthored: true });
}
