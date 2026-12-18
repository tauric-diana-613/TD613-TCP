import assert from 'assert';
import fs from 'fs';

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const gitignore = fs.readFileSync('.gitignore', 'utf8');
// Vercel CLI 66.6.0 --prebuilt preserves Python traced-source symlinks
// inside .vercel/output. Excluding their targets from the *upload* causes
// ENOENT even after an otherwise successful local production build.
const vercelignore = fs.readFileSync('.vercelignore', 'utf8');
const prebuiltUploadIgnoreRules = vercelignore.split(/\r?\n/)
  .map(line => line.trim())
  .filter(line => line && !line.startsWith('#'));
assert.deepEqual(prebuiltUploadIgnoreRules, ['.venv-dome/', '**/__pycache__/'],
  'Keep prebuilt Python source targets uploadable; prune Lambda bundles through the per-function vercel.json excludeFiles law instead');
assert.ok(fs.existsSync('packages/dome_world_exact/bridge/__init__.py'),
  'The exact Python bridge file referenced by the production prebuilt trace must exist in source');
const configuredFunctions = Object.keys(vercel.functions || {}).sort();
const deployedApiFiles = [];
function collectApiFiles(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = `${directory}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name === '__pycache__' || entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
      collectApiFiles(full, relative);
    } else if (!entry.name.startsWith('_') && !entry.name.startsWith('.') && !entry.name.endsWith('.d.ts') && !entry.name.endsWith('.pyc')) {
      deployedApiFiles.push(relative);
    }
  }
}
collectApiFiles('api');
deployedApiFiles.sort();

function findRewrite(source) { return (vercel.rewrites || []).find(entry => entry.source === source); }
function findHeader(source) { return (vercel.headers || []).find(entry => entry.source === source); }
function cacheControlValue(source) {
  const entry = findHeader(source);
  return (entry?.headers || []).find(item => String(item.key || '').toLowerCase() === 'cache-control')?.value || '';
}
function headerValue(source, key) {
  const entry = findHeader(source);
  return (entry?.headers || []).find(item => String(item.key || '').toLowerCase() === key.toLowerCase())?.value || '';
}
function assertRewrite(source, destination) {
  assert.equal(findRewrite(source)?.destination, destination, `missing Vercel rewrite: ${source} -> ${destination}`);
}
function assertRewriteBefore(earlier, later) {
  const rewrites = vercel.rewrites || [];
  const earlierIndex = rewrites.findIndex(entry => entry.source === earlier);
  const laterIndex = rewrites.findIndex(entry => entry.source === later);
  assert.ok(earlierIndex >= 0, `missing exact rewrite: ${earlier}`);
  assert.ok(laterIndex >= 0, `missing fallback rewrite: ${later}`);
  assert.ok(earlierIndex < laterIndex, `${earlier} must precede ${later}`);
}
function assertNoStore(source) {
  const value = cacheControlValue(source);
  assert.match(value, /\bno-store\b/i, `missing no-store cache policy for ${source}`);
  assert.match(value, /\bmax-age=0\b/i, `missing max-age=0 cache policy for ${source}`);
}
function assertRevalidatingStatic(source) {
  const value = cacheControlValue(source);
  assert.doesNotMatch(value, /\bno-store\b/i, `static asset should not force no-store: ${source}`);
  assert.match(value, /\bpublic\b/i, `static asset should be publicly cacheable with validation: ${source}`);
  assert.match(value, /\bmax-age=0\b/i, `static asset should require freshness validation: ${source}`);
  assert.match(value, /\bmust-revalidate\b/i, `static asset should revalidate instead of going stale: ${source}`);
}

assert.equal(vercel.version, 2);
assert.equal(vercel.git?.deploymentEnabled, false, 'Vercel Git deployments must remain globally disabled; merge is not deployment consent');
assert.equal(typeof vercel.git?.deploymentEnabled, 'boolean', 'branch maps are forbidden because they can silently re-enable main deployments');
assert.ok(configuredFunctions.length <= 10, `configured Vercel function override budget exceeded: ${configuredFunctions.length}/10 — ${configuredFunctions.join(', ')}`);
assert.equal(deployedApiFiles.length, 11, `deployed Vercel function operating budget must remain exactly 11: ${deployedApiFiles.length}/11 — ${deployedApiFiles.join(', ')}`);
assert.ok(deployedApiFiles.includes('giving.js'), 'Giving must occupy the consciously authorized eleventh function');
assert.ok(!deployedApiFiles.includes('gemini-readiness.js'), 'Gemini readiness must share the Kʰonapolit dispatcher');
assert.ok(!deployedApiFiles.includes('hush-generate-strict-pr124.js'), 'retired PR124 function must remain absent');
assert.ok(!deployedApiFiles.includes('hush-generate.js'), 'rewritten Hush alias must not allocate a function');
assert.ok(!deployedApiFiles.includes('hush-generate-budgeted.js'), 'budgeted Hush implementation must remain outside /api');
assert.ok(!deployedApiFiles.includes('hush-generate-review-map-guard.js'), 'review-map helper must remain outside /api');
assert.ok(!deployedApiFiles.includes('hush-strict-receipt-meta.js'), 'strict receipt helper must remain outside /api');
assert.ok(!deployedApiFiles.includes('khonapolit-quality.js'), 'Kʰonapolit quality implementation must remain outside /api');
assert.ok(!configuredFunctions.includes('api/aperture-bridge.py'), 'Phase IV must share the guarded Dome-World function');
assert.ok(!configuredFunctions.includes('api/aperture-bridge.js'), 'Phase IV must not allocate a new JavaScript function');
assert.ok(!configuredFunctions.includes('api/ash-keep-shell.js'), 'Ash Keep HTML must share the Dome shell function');
assert.ok(!configuredFunctions.includes('api/ash-keep-js-shell.js'), 'Ash Keep JavaScript must share the Dome shell function');
assert.equal(vercel.functions?.['api/hush-generate-strict.js']?.maxDuration, 60);
assert.equal(vercel.functions?.['api/giving.js']?.maxDuration, 30);
assert.ok(!vercel.functions?.['api/gemini-readiness.js']);
assert.equal(vercel.functions?.['api/dome-world-shell.js']?.maxDuration, 10);
assert.equal(vercel.functions?.['api/dome-world-shell.js']?.includeFiles, 'app/dome-world/{index.html,ash-keep.html,ash-keep.js}');
assert.equal(vercel.functions?.['api/dome-world-engine.py']?.maxDuration, 60);
assert.equal(vercel.functions?.['api/dome-world-engine-guard.py']?.maxDuration, 60);
assert.equal(vercel.functions?.['api/ash-local-commitment.py']?.maxDuration, 60);
assert.equal(vercel.functions?.['api/ash-local-commitment-guard.py']?.maxDuration, 60);
// Production Python bundle hygiene: the separately qualified Vixen preview uses
// these exact exclusions. Guard all four entry points against 225 MB regressions.
const pythonBundleExcludes = '{packages/dome_world_exact/{bridge,fixtures,schemas,tests,verification}/**,docs/**,reports/**,tmp/**,.codex-temp/**,tests/**}';
for (const entry of [
  'api/dome-world-engine.py',
  'api/dome-world-engine-guard.py',
  'api/ash-local-commitment.py',
  'api/ash-local-commitment-guard.py'
]) {
  assert.equal(vercel.functions?.[entry]?.excludeFiles, pythonBundleExcludes,
    `${entry}: preserve preview-parity Python bundle exclusions for production`);
}
for (const [name, config] of Object.entries(vercel.functions || {})) {
  if ('includeFiles' in config) assert.equal(typeof config.includeFiles, 'string', `${name}.includeFiles must be a string`);
  if ('includeFiles' in config) assert.ok(config.includeFiles.length<=256, `${name}.includeFiles must not exceed Vercel's 256-character schema ceiling`);
  if ('excludeFiles' in config) assert.equal(typeof config.excludeFiles, 'string', `${name}.excludeFiles must be a string`);
}
assert.match(vercel.functions['api/ash-local-commitment.py'].includeFiles, /ash_\*\.py/);
assert.match(vercel.functions['api/ash-local-commitment-guard.py'].includeFiles, /ash_\*\.py/);
assert.ok(!vercel.functions?.['api/dome-world-engine-v07.py']);

assertRewrite('/api/dome-world/ash-custody-register', '/api/ash-local-commitment-guard');
assertRewrite('/api/dome-world/ash-custody-replay', '/api/ash-local-commitment-guard');
assertRewrite('/api/dome-world/ash-custody-migrate', '/api/ash-local-commitment-guard');
assertRewrite('/api/ash-local-commitment', '/api/ash-local-commitment-guard');
assertRewrite('/api/dome-world-engine', '/api/dome-world-engine-guard');
assertRewrite('/api/hush-generate-strict-pr124', '/api/hush-generate-strict');
assertRewrite('/api/khonapolit-quality', '/api/khonapolit');
assertRewrite('/api/gemini-readiness', '/api/khonapolit?operation=gemini-readiness');
assertRewrite('/api/recon-salon-session', '/api/khonapolit?operation=recon-salon-session');
assertRewrite('/api/flowcore-context', '/api/dome-world-engine-guard?operation=flowcore-context');
assertRewrite('/api/dome-world/flowcore-context', '/api/dome-world-engine-guard?operation=flowcore-context');
assertRewrite('/api/aperture-bridge', '/api/dome-world-engine-guard?operation=aperture-bridge-readiness');
assertRewrite('/api/dome-world/aperture-bridge', '/api/dome-world-engine-guard?operation=aperture-bridge-readiness');
assertRewrite('/api/dome-world/ping', '/api/dome-world-engine-guard?operation=ping');
assertRewrite('/api/dome-world/readiness', '/api/dome-world-engine-guard?operation=readiness');
assertRewrite('/api/dome-world/step2-readiness', '/api/dome-world-engine-guard?operation=step2-readiness');
assertRewrite('/api/dome-world/(.*)', '/api/dome-world-engine-guard?operation=$1');
assertRewrite('/dome-world', '/api/dome-world-shell');
assertRewrite('/dome-world/', '/api/dome-world-shell');
assertRewrite('/dome-world/index.html', '/api/dome-world-shell');
assertRewrite('/app/dome-world/index.html', '/api/dome-world-shell');
assertRewrite('/dome-world/ash-threshold.html', '/api/dome-world-shell?surface=ash-keep-html');
assertRewrite('/app/dome-world/ash-threshold.html', '/api/dome-world-shell?surface=ash-keep-html');
assertRewrite('/dome-world/ash-keep.html', '/api/dome-world-shell?surface=ash-keep-html');
assertRewrite('/app/dome-world/ash-keep.html', '/api/dome-world-shell?surface=ash-keep-html');
assertRewrite('/dome-world/ash-keep.js', '/api/dome-world-shell?surface=ash-keep-js');
assertRewrite('/app/dome-world/ash-keep.js', '/api/dome-world-shell?surface=ash-keep-js');
assertRewrite('/dome-world/ash-custody.html', '/app/dome-world/ash-custody-v08.html');
assertRewrite('/app/dome-world/ash-custody.html', '/app/dome-world/ash-custody-v08.html');
assertRewrite('/dome-world/flow-core-context.html', '/app/dome-world/flow-core-context.html');
assertRewrite('/dome-world/reciprocal-bridge.html', '/app/dome-world/reciprocal-bridge.html');
assertRewrite('/dome-world/(.*)', '/app/dome-world/$1');
assertRewrite('/api/(.*)', '/api/$1');
assertRewrite('/safe-harbor/td613-flight.html', '/api/flight-html');
assertRewrite('/app/safe-harbor/td613-flight.html', '/api/flight-html');
assertRewrite('/giving/history', '/app/giving/history/index.html');
assertRewrite('/giving/history/', '/app/giving/history/index.html');
assertRewrite('/giving/history/(.*)', '/app/giving/history/$1');
assertRewrite('/app/(.*)', '/app/$1');
assertRewrite('/(.*)', '/app/$1');

for (const exact of [
  '/api/dome-world/ash-custody-register',
  '/api/dome-world/ash-custody-replay',
  '/api/dome-world/ash-custody-migrate',
  '/api/dome-world/flowcore-context',
  '/api/dome-world/aperture-bridge'
]) assertRewriteBefore(exact, '/api/dome-world/(.*)');
assertRewriteBefore('/api/ash-local-commitment', '/api/(.*)');
assertRewriteBefore('/api/dome-world-engine', '/api/(.*)');
assertRewriteBefore('/api/hush-generate-strict-pr124', '/api/(.*)');
assertRewriteBefore('/api/khonapolit-quality', '/api/(.*)');
assertRewriteBefore('/api/gemini-readiness', '/api/(.*)');
assertRewriteBefore('/api/recon-salon-session', '/api/(.*)');
assertRewriteBefore('/api/flowcore-context', '/api/(.*)');
assertRewriteBefore('/api/aperture-bridge', '/api/(.*)');
assertRewriteBefore('/dome-world', '/dome-world/(.*)');
assertRewriteBefore('/dome-world/', '/dome-world/(.*)');
assertRewriteBefore('/dome-world/index.html', '/dome-world/(.*)');
assertRewriteBefore('/dome-world/ash-keep.html', '/dome-world/(.*)');
assertRewriteBefore('/dome-world/ash-keep.js', '/dome-world/(.*)');
assertRewriteBefore('/dome-world/reciprocal-bridge.html', '/dome-world/(.*)');
assertRewriteBefore('/app/dome-world/index.html', '/app/(.*)');
assertRewriteBefore('/app/dome-world/ash-keep.html', '/app/(.*)');
assertRewriteBefore('/app/dome-world/ash-keep.js', '/app/(.*)');
assertRewriteBefore('/giving/history', '/(.*)');
assertRewriteBefore('/giving/history/', '/(.*)');
assertRewriteBefore('/giving/history/(.*)', '/(.*)');

for (const givingSurface of ['/giving/history', '/giving/history/(.*)', '/app/giving/history/(.*)', '/api/giving']) {
  assertNoStore(givingSurface);
  assert.match(headerValue(givingSurface, 'X-Robots-Tag'), /\bnoindex\b/i, `missing noindex for ${givingSurface}`);
  assert.match(headerValue(givingSurface, 'X-Robots-Tag'), /\bnoarchive\b/i, `missing noarchive for ${givingSurface}`);
}
assert.match(headerValue('/giving/history', 'Content-Security-Policy'), /frame-ancestors 'none'/i);

[
  '/adversarial-bench.html', '/app/adversarial-bench.html',
  '/safe-harbor/td613-flight.html', '/app/safe-harbor/td613-flight.html',
  '/asset-versions.js', '/app/asset-versions.js',
  '/dome-world', '/dome-world/', '/app/dome-world/index.html',
  '/dome-world/ash-threshold.html', '/dome-world/ash-keep.html', '/dome-world/ash-keep.js', '/dome-world/ash-lifecycle.js',
  '/dome-world/ash-custody.html', '/app/dome-world/ash-custody-v07.html', '/app/dome-world/ash-custody-v08.html',
  '/dome-world/flow-core-context.html', '/app/dome-world/flow-core-context.html',
  '/dome-world/reciprocal-bridge.html', '/app/dome-world/reciprocal-bridge.html',
  '/dome-world/ash/local-commitment.js', '/app/dome-world/ash/local-commitment.js',
  '/dome-world/ash/canonical-json.js', '/app/dome-world/ash/canonical-json.js',
  '/api/aperture-bridge', '/api/dome-world/aperture-bridge',
  '/api/dome-world-engine', '/api/ash-local-commitment',
  '/api/recon-salon-session',
  '/api/flowcore-context', '/api/dome-world/flowcore-context',
  '/api/dome-world-engine-guard', '/api/ash-local-commitment-guard'
].forEach(assertNoStore);

[
  '/app/safe-harbor/td613-flight-android-scroll-fix.js',
  '/safe-harbor/td613-flight-android-scroll-fix.js',
  '/safe-harbor/app/safe-harbor-housekeeping.css',
  '/safe-harbor/app/safe-harbor-housekeeping.js',
  '/app/safe-harbor/app/safe-harbor-housekeeping.css',
  '/app/safe-harbor/app/safe-harbor-housekeeping.js',
  '/gateway-housekeeping.css', '/app/gateway-housekeeping.css',
  '/styles.css', '/app/styles.css',
  '/adversarial-bench.js', '/app/adversarial-bench.js',
  '/adversarial-bench-light.js', '/app/adversarial-bench-light.js',
  '/adversarial-bench.mjs', '/app/adversarial-bench.mjs',
  '/hush-(.*)', '/app/hush-(.*)', '/engine/(.*)', '/app/engine/(.*)', '/dome-world/(.*)'
].forEach(assertRevalidatingStatic);

assert.match(gitignore, /(^|\r?\n)\.env(\r?\n|$)/, '.env must remain ignored');
assert.doesNotMatch(gitignore, /(^|\r?\n)!\.env(\r?\n|$)/, '.env must not be negated');

console.log(`vercel-deploy-hygiene.test.mjs passed with ${deployedApiFiles.length}/11 deployed functions and ${configuredFunctions.length} configured overrides`);

// Exercise the independent TSFT staging validator in the existing release suite.
{
  const { execFileSync: runTsftValidator } = await import('node:child_process');
  const python = process.env.PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
  const args = !process.env.PYTHON && process.platform === 'win32' ? ['-3'] : [];
  // -B is defense in depth: no untracked bytecode before the exact-head witness.
  runTsftValidator(python, [...args, '-B', 'tests/tsft-publication.test.py'], { stdio: 'inherit' });
}

// The universal browser reset and Flight glyph contract run in both PR CI and #405's release-critical checks.
await import('./sitewide-browser-epoch.test.mjs');
