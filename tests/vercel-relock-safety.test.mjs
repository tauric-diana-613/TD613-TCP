import assert from 'node:assert/strict';
import fs from 'node:fs';

const safety = fs.readFileSync('.github/workflows/vercel-relock-safety.yml', 'utf8').replace(/\r\n/g, '\n');
const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));

assert.equal(config.git?.deploymentEnabled, false, 'Vercel Git auto-deploy lock must be closed at rest');
assert.match(safety, /^\s{2}issue_comment:\s*$/m);
assert.match(safety, /github\.event\.issue\.number == 405/);
assert.match(safety, /github\.event\.comment\.user\.login == github\.repository_owner/);
assert.match(safety, /github\.event\.comment\.user\.login == 'chatgpt-codex-connector\[bot\]'/);
assert.match(safety, /startsWith\(github\.event\.comment\.body, '\/td613-vercel-relock '\)/);
assert.doesNotMatch(safety, /startsWith\(github\.event\.comment\.body, '\/td613-vercel-release '\)/,
  'relock safety must never race the ordinary production-release gesture');
assert.match(safety, /\[\[ "\$COMMAND" == '\/td613-vercel-relock' \]\]/);
assert.match(safety, /group: td613-vercel-production-release/);
assert.doesNotMatch(safety, /^concurrency:\s*$/m,
  'relock safety must not reserve release concurrency at workflow-dispatch time');
assert.match(safety, /relock-safety:[\s\S]*?concurrency:\n\s+group: td613-vercel-production-release/,
  'only the authorized relock job may enter the shared release concurrency group');
assert.match(safety, /cancel-in-progress: false/);
assert.match(safety, /git fetch origin main/);
assert.match(safety, /git reset --hard origin\/main/);
assert.match(safety, /git merge-base --is-ancestor/);
assert.match(safety, /deploymentEnabled: false/);
assert.match(safety, /safety-relock Vercel/);
assert.match(safety, /deployment_count = 0/);
assert.match(safety, /git_auto_deploy = disabled/);
assert.doesNotMatch(safety, /vercel@latest deploy|deploymentEnabled = true/);
assert.doesNotMatch(safety, /confirm-production-practice|td613-vercel-confirm|td613-production-reobserve|td613-marrowline-dollhouse-trial/,
  'Recovery/research listener must not resurrect retired confirmation or provider-observation gates.');


// Issue #1744 is an ACTUAL GitHub issue_comment gate, not a memory-only note.
// Original PR #1730 comment triggers remain valid for both bounded jobs.
for (const [job, mode] of [
  ['vixen-preview-prepare:', 'PREPARE'],
  ['vixen-preview-deploy:', 'DEPLOY'],
]) {
  const part = safety.split('  ' + job)[1]?.split(/(?=\n  [a-z][a-z0-9-]+:\n)/)[0] || '';
  assert.ok(part, 'Missing Vixen preview job: ' + job);
  assert.match(part, /github\.event\.issue\.number == 1730 && github\.event\.issue\.pull_request != null/,
    'Existing PR #1730 listener was lost in ' + job);
  assert.match(part, /github\.event\.issue\.number == 1744 && github\.event\.issue\.pull_request == null/,
    'Issue #1744 must have an executable non-PR listener in ' + job);
  assert.match(part, /github\.ref == 'refs\/heads\/main'/);
  assert.ok(part.includes("startsWith(github.event.comment.body, '/td613-vixen-preview " + mode + " ')"),
    'Gesture is not bound to correct PREPARE/DEPLOY action in ' + job);
  assert.doesNotMatch(part, /github\.event\.issue\.number == 405|\/td613-vercel-release/,
    'Vixen preview must remain separate from production issue #405');
}
const prepare = safety.split('  vixen-preview-prepare:')[1].split('  vixen-preview-deploy:')[0];
const deploy = safety.split('  vixen-preview-deploy:')[1];
assert.match(prepare, /github\.event\.comment\.user\.login == 'chatgpt-codex-connector\[bot\]'/,
  'Connector relay can PREPARE without deployment authority');
assert.match(deploy, /github\.event\.comment\.user\.login == github\.repository_owner/,
  'DEPLOY must remain owner-only');
const deployCondition=deploy.split('    concurrency:')[0];
assert.match(deployCondition,/\(github\.event\.comment\.user\.login == github\.repository_owner &&\s+startsWith\(github\.event\.comment\.body, '\/td613-vixen-preview DEPLOY '\)\)/,
  'Legacy DEPLOY remains owner-only');
assert.match(deployCondition,/github\.event\.issue\.number == 1744 &&\s+\(github\.event\.comment\.user\.login == github\.repository_owner \|\|\s+github\.event\.comment\.user\.login == 'chatgpt-codex-connector\[bot\]'\) &&\s+startsWith\(github\.event\.comment\.body, '\/td613-vixen-preview RELEASE '\) &&\s+needs\.vixen-preview-prepare\.result == 'success'/,
  'Connector authority applies only to the explicit issue 1744 RELEASE with successful preparation');
assert.match(deploy, /environment: vixen-preview/);
assert.match(deploy, /vixen-preview-prepared-\$APPROVED_SHA/);
assert.match(deploy, /vercel inspect "\$PREVIEW_URL" --wait/);
assert.match(deploy, /vercel alias set "\$PREVIEW_URL" "\$VERCEL_PREVIEW_ALIAS"/);
assert.match(deploy, /git\?\.deploymentEnabled !== false/);
assert.doesNotMatch(deploy, /git\.deploymentEnabled\s*=\s*true|git\.deploymentEnabled:\s*true/,
  'Preview DEPLOY must never unlock Git auto-deploy');

// Preview-only Neon branch-routing regression: detached SHA checkouts must
// regain the exact GitHub PR branch identity without changing source bytes.
assert.match(deploy, /Restore verified Git branch identity for Neon preview check/);
assert.match(deploy, /git switch -c "\$EXPECTED_BRANCH" "\$INPUT_SHA"/);
assert.match(deploy, /git rev-parse --abbrev-ref HEAD/);
assert.match(deploy, /Local branch restoration modified source bytes/);

// Issue #1744 email notifications: both gesture gate and Vercel preview release gate
// must post issue #1744 status comments on both success() and failure().
for (const [jobName, section] of [['vixen-preview-prepare', prepare], ['vixen-preview-deploy', deploy]]) {
  assert.match(section, /^\s{6}issues:\s*write\s*$/m,
    jobName + ' must request issues: write to post #1744 status notifications');
  assert.match(section, /if:\s*success\(\)\s*&&\s*github\.event\.issue\.number == 1744/,
    jobName + ' must post a #1744 notification on success()');
  assert.match(section, /if:\s*failure\(\)\s*&&\s*github\.event\.issue\.number == 1744/,
    jobName + ' must post a #1744 notification on failure()');
  // Count terminal steps, not all calls: nonterminal admission and CI progress
  // notices do not substitute for either terminal notification.
  const steps = section.split(/\n      - name: /).slice(1);
  for (const status of ['success', 'failure']) {
    const terminal = steps.filter(step =>
      step.includes('if: ' + status + '() && github.event.issue.number == 1744 && github.event.issue.pull_request == null'));
    assert.equal(terminal.length, 1, jobName + ' must have exactly one ' + status + ' terminal notification');
    assert.match(terminal[0], /gh api "repos\/\$GITHUB_REPOSITORY\/issues\/1744\/comments"/,
      jobName + ' terminal notification must actually post to #1744');
    assert.match(terminal[0], status === 'success' ? /status = PASS/ : /status = FAILED_HELD/);
  }
  const posts = (section.match(/repos\/\$GITHUB_REPOSITORY\/issues\/1744\/comments/g) || []).length;
  assert.equal(posts, jobName === 'vixen-preview-prepare' ? 4 : 2,
    jobName + ' must retain its reviewed terminal and progress notification census');
  if (jobName === 'vixen-preview-prepare') {
    assert.match(section, /Vixen gesture admitted; exact-source qualification verification is running/);
    assert.match(section, /Exact-source qualification running:/);
    assert.match(section, /Nonblocking progress notification could not be posted/);
    assert.match(section, /Nonblocking qualification notification could not be posted/);
  }
}
console.log('vercel-relock-safety.test.mjs passed');