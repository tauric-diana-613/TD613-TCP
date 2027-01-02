import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

test('unpacked TSFT source-of-truth builds byte-for-byte identical publication artifacts', () => {
  const out = execFileSync(process.execPath, [path.join(repoRoot, 'scripts', 'check-tsft-sync.mjs')], {
    cwd: repoRoot,
    encoding: 'utf8'
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.status, 'PASS');
  assert.equal(parsed.edition, 'v6.2.0');
});

test('sovereign candidate matches independent authority and artifact reference', () => {
  const result = JSON.parse(execFileSync('python3', [path.join(repoRoot,'scripts/check-tsft-aix-sr31.py')], {cwd:repoRoot,encoding:'utf8'}));
  assert.equal(result.positive_pair,'PASS');
  assert.ok(result.negative_controls.effective_default_unchanged_policy_strings);
  assert.ok(result.preflight_negative_controls.top_credit);
});

test('wrist study measures real 3D convergence without changing the bone lengths or other sources', async () => {
  const {approachWristStudy,wristSeparation}=await import('../packages/the-same-floor-twice/src/rooms/room-tawanna-amari.mjs');
  const {DEFAULT_BODY_STATE,POSE_PRESETS,applyPosePreset,evaluateManikinFK,measureBoneLengthInvariantError}=await import('../packages/the-same-floor-twice/src/app/body-of-light.mjs');
  for (const preset of Object.keys(POSE_PRESETS)) {
    const initial=applyPosePreset(DEFAULT_BODY_STATE,preset);
    const original=JSON.stringify(initial);
    const result=approachWristStudy(initial);
    assert.equal(result.before,wristSeparation(initial));
    assert.equal(result.after,wristSeparation(result.state));
    assert.ok(result.after<result.before,preset);
    assert.ok(measureBoneLengthInvariantError(evaluateManikinFK(result.state.pose)).maxAbsError<1e-9,preset);
    assert.deepEqual(result.state.resonators,initial.resonators);
    assert.deepEqual(result.state.emitters,initial.emitters);
    assert.equal(result.state.mirrorSymmetry,initial.mirrorSymmetry);
    assert.equal(JSON.stringify(initial),original);
  }
  const neutral=approachWristStudy(applyPosePreset(DEFAULT_BODY_STATE,'ANATOMICAL_NEUTRAL'));
  assert.ok(neutral.after<neutral.before/4);
});
