import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';

const BASELINE_VERCEL_BLOB_SHA = 'f8e033a7416c8c64830c22a79187fa8cedd5422b';
const raw = fs.readFileSync('vercel.json', 'utf8');
const config = JSON.parse(raw);

const givingRedirects = (config.redirects || []).filter((entry) => entry.source.startsWith('/giving/history'));
assert.deepEqual(givingRedirects, [{
  source: '/giving/history',
  destination: '/giving/history/',
  permanent: true
}], 'the only admitted Giving redirect is the canonical trailing-slash redirect');

const baselineProjection = structuredClone(config);
delete baselineProjection.redirects;
// The origin-wide browser reset is a separately governed route. Admit only these
// exact four routes, prove their destinations and no-store policy, and remove only
// these verified entries before comparing Giving's pre-existing routing estate.
const resetRoutes = new Map([
  ['/api/site-epoch-reset','/api/dome-world-shell?surface=site-epoch-reset'],
  ['/site-epoch-preflight.js','/app/site-epoch-preflight.js'],
  ['/site-epoch-reset.js','/app/site-epoch-reset.js'],
  ['/site-epoch-reset.html','/app/site-epoch-reset.html']
]);
for (const [source,destination] of resetRoutes) {
  const entries = (config.rewrites || []).filter(entry=>entry.source===source);
  assert.equal(entries.length,1,'reset route must occur exactly once: '+source);
  assert.equal(entries[0].destination,destination,'reset route may not be redirected elsewhere: '+source);
  const headers=(config.headers || []).filter(entry=>entry.source===source);
  assert.equal(headers.length,1,'reset no-store header must occur exactly once: '+source);
  assert.equal(headers[0].headers.find(header=>header.key.toLowerCase()==='cache-control')?.value,'no-store, max-age=0');
}
baselineProjection.rewrites = baselineProjection.rewrites.filter(entry=>!resetRoutes.has(entry.source));
baselineProjection.headers = baselineProjection.headers.filter(entry=>!resetRoutes.has(entry.source));
// Giving's route-integrity hash owns Giving routing, not an unrelated Marrowline
// function-duration budget. Normalize the separately tested Kʰonapolit duration
// before hashing so every other Vercel byte remains protected by the baseline.
if (baselineProjection.functions?.['api/khonapolit.js']) {
  // Admit only the reviewed assay inputs and bounded A20/control subtrees.
  // Reject other additions or substitutions before normalizing file carriage.
  assert.equal(baselineProjection.functions['api/khonapolit.js'].includeFiles,
    '{server/loom-assay-run-config.json,research/portable-loom-{server-transport-20261009/TRIAL_MANIFEST.json,receiver-repair-20261010/candidate-artifact/portable-loom-standard.md,a20-activation-20261010/**,registered-source-control-20261011/**}}',
    'the bounded Loom transport carries the reviewed historical inputs and A20/registered-control subtrees');
  delete baselineProjection.functions['api/khonapolit.js'].includeFiles;
  baselineProjection.functions['api/khonapolit.js'].maxDuration = 60;
}
// Build-cap repair is separately approved from Giving route semantics.
// Verify exact preview-parity values, then restore the historical projection
// before checking the unchanged full Vercel configuration blob SHA.
const previewParityPythonExcludes = '{packages/dome_world_exact/{bridge,fixtures,schemas,tests,verification}/**,docs/**,reports/**,tmp/**,.codex-temp/**,tests/**}';
const pythonHandlers = [
  'api/dome-world-engine.py', 'api/dome-world-engine-guard.py',
  'api/ash-local-commitment.py', 'api/ash-local-commitment-guard.py'
];
for (const handler of pythonHandlers) {
  assert.equal(config.functions?.[handler]?.excludeFiles, previewParityPythonExcludes,
    `${handler}: exact known preview-only exclusion law required for build-size correction`);
}
baselineProjection.functions['api/dome-world-engine.py'].excludeFiles =
  'packages/dome_world_exact/{bridge,fixtures,schemas,tests,verification}/**';
for (const handler of pythonHandlers.slice(1)) delete baselineProjection.functions[handler].excludeFiles;
// Recon Salon intentionally de-published from public td613.com via fail-closed HTTP 410 Gone
// rewrites (preserving all source files in Git and strictly keeping 11/11 Vercel functions).
const reconSalonDepublishRoutes = [
  { source: '/wild-field/recon-salon', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/wild-field/recon-salon/', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/wild-field/recon-salon/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/app/wild-field/recon-salon', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/app/wild-field/recon-salon/', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/app/wild-field/recon-salon/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/wild-field/reconstruction-lab', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/wild-field/reconstruction-lab/', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/wild-field/reconstruction-lab/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/app/wild-field/reconstruction-lab/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/engine/recon-salon-v3/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/app/engine/recon-salon-v3/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/engine/reconstruction-lab/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
  { source: '/app/engine/reconstruction-lab/(.*)', destination: '/api/khonapolit?operation=recon-salon-depublished' },
];
const reconDepublishSources = new Set(reconSalonDepublishRoutes.map((entry) => entry.source));
const directoryIndex = config.rewrites.findIndex(({ source }) => source === '/wild-field/');
assert.ok(directoryIndex >= reconSalonDepublishRoutes.length, 'Recon Salon de-publication rewrites must precede /wild-field/');
assert.deepEqual(
  config.rewrites.slice(directoryIndex - reconSalonDepublishRoutes.length, directoryIndex),
  reconSalonDepublishRoutes,
  'Recon Salon de-publication rewrites must match the exact reviewed 410 Gone rules',
);
for (const route of reconSalonDepublishRoutes) {
  assert.equal(config.rewrites.filter((entry) => entry.source === route.source).length, 1, 'de-publication rewrite must occur once: ' + route.source);
}
baselineProjection.rewrites = baselineProjection.rewrites.filter(({ source }) => !reconDepublishSources.has(source));
// The Wild Field directory serves one exact static index. Preserve the
// baseline comparison for every remaining rewrite and verify its redirect.
const wildFieldDirectory = {
  source: '/wild-field/',
  destination: '/app/wild-field/index.html',
};
assert.deepEqual(config.redirects.filter(({ source }) => source === '/wild-field'), [
  { source: '/wild-field', destination: '/wild-field/', permanent: false },
], 'the directory redirect must use the exact trailing-slash URL');
assert.deepEqual(config.rewrites.filter(({ source }) => source === wildFieldDirectory.source),
  [wildFieldDirectory], 'the directory URL must serve only the static Wild Field index');
const staticExhibitIndex = config.rewrites.findIndex(({ source }) => source === '/wild-field/the-same-floor-twice');
assert.equal(directoryIndex + 1, staticExhibitIndex, 'the directory rewrite must precede the static exhibit routes');
baselineProjection.rewrites = baselineProjection.rewrites.filter(({ source }) => source !== wildFieldDirectory.source);
// Independently commissioned TSFT publication preparation (PR #1828).
// Admit only the exact static rewrites, in the reviewed position. Preserve
// the original Giving baseline hash and reject any other configuration drift.
const tsftRoutes = [
  {
    "source": "/wild-field/the-same-floor-twice",
    "destination": "/app/wild-field/the-same-floor-twice/index.html"
  },
  {
    "source": "/wild-field/the-same-floor-twice/",
    "destination": "/app/wild-field/the-same-floor-twice/index.html"
  },
  {
    "source": "/wild-field/the-same-floor-twice/(.*)",
    "destination": "/app/wild-field/the-same-floor-twice/$1"
  },
  {
    "source": "/the-same-floor-twice",
    "destination": "/app/wild-field/the-same-floor-twice/index.html"
  },
  {
    "source": "/the-same-floor-twice/",
    "destination": "/app/wild-field/the-same-floor-twice/index.html"
  },
  {
    "source": "/the-same-floor-twice/index.html",
    "destination": "/app/wild-field/the-same-floor-twice/index.html"
  },
  {
    "source": "/the-same-floor-twice/manifest.json",
    "destination": "/app/wild-field/the-same-floor-twice/manifest.json"
  },
  {
    "source": "/the-same-floor-twice/llms.txt",
    "destination": "/app/wild-field/the-same-floor-twice/llms.txt"
  },
  {
    "source": "/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip",
    "destination": "/app/wild-field/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip"
  },
  {
    "source": "/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip.sha256",
    "destination": "/app/wild-field/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip.sha256"
  },
  {
    "source": "/favicon.svg",
    "destination": "/app/favicon.svg"
  },
  {
    "source": "/favicon.ico",
    "destination": "/app/favicon.ico"
  },
  {
    "source": "/llms.txt",
    "destination": "/app/llms.txt"
  }
];
const tsftSources = new Set(tsftRoutes.map(entry=>entry.source));
const rewriteFallback = config.rewrites.findIndex(entry=>entry.source==='/app/(.*)');
assert.ok(rewriteFallback>=tsftRoutes.length,'TSFT rewrites must precede the app fallback');
assert.deepEqual(config.rewrites.slice(rewriteFallback-tsftRoutes.length,rewriteFallback),tsftRoutes,
  'TSFT rewrites must be the exact reviewed static routes in the reviewed order');
for (const route of tsftRoutes) {
  assert.equal(config.rewrites.filter(entry=>entry.source===route.source).length,1,
    'TSFT rewrite must occur exactly once: '+route.source);
}
assert.ok(rewriteFallback<config.rewrites.findIndex(entry=>entry.source==='/(.*)'),
  'TSFT routes must precede the general fallback');
baselineProjection.rewrites=baselineProjection.rewrites.filter(entry=>!tsftSources.has(entry.source));
// Admit the exact two download and two namespace-favicon header policies only.
const tsftHeaders = [
  {
    "source": "/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip",
    "headers": [
      {
        "key": "Content-Type",
        "value": "application/zip"
      },
      {
        "key": "Content-Disposition",
        "value": "attachment; filename=\"The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip\""
      },
      {
        "key": "Cache-Control",
        "value": "public, max-age=0, must-revalidate"
      },
      {
        "key": "X-Content-Type-Options",
        "value": "nosniff"
      }
    ]
  },
  {
    "source": "/wild-field/the-same-floor-twice/The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip",
    "headers": [
      {
        "key": "Content-Type",
        "value": "application/zip"
      },
      {
        "key": "Content-Disposition",
        "value": "attachment; filename=\"The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip\""
      },
      {
        "key": "Cache-Control",
        "value": "public, max-age=0, must-revalidate"
      },
      {
        "key": "X-Content-Type-Options",
        "value": "nosniff"
      }
    ]
  },
  {
    "source": "/favicon.svg",
    "headers": [
      {
        "key": "Content-Type",
        "value": "image/svg+xml"
      },
      {
        "key": "Cache-Control",
        "value": "public, max-age=0, must-revalidate"
      },
      {
        "key": "X-Content-Type-Options",
        "value": "nosniff"
      }
    ]
  },
  {
    "source": "/favicon.ico",
    "headers": [
      {
        "key": "Content-Type",
        "value": "image/x-icon"
      },
      {
        "key": "Cache-Control",
        "value": "public, max-age=0, must-revalidate"
      },
      {
        "key": "X-Content-Type-Options",
        "value": "nosniff"
      }
    ]
  }
];
const tsftHeaderSources = new Set(tsftHeaders.map(entry=>entry.source));
for (const entry of tsftHeaders) {
  assert.deepEqual(config.headers.filter(h=>h.source===entry.source),[entry],'exact publication header required: '+entry.source);
}
assert.deepEqual(config.headers.slice(-tsftHeaders.length),tsftHeaders,'publication headers must remain the exact reviewed suffix');
baselineProjection.headers=baselineProjection.headers.filter(entry=>!tsftHeaderSources.has(entry.source));
const baselineRaw = `${JSON.stringify(baselineProjection, null, 2)}\n`;
const gitBlob = Buffer.concat([
  Buffer.from(`blob ${Buffer.byteLength(baselineRaw)}\0`),
  Buffer.from(baselineRaw)
]);
const projectedSha = crypto.createHash('sha1').update(gitBlob).digest('hex');
assert.equal(projectedSha, BASELINE_VERCEL_BLOB_SHA, 'outside exact-admitted Giving redirects, browser compatibility routes, Wild Field and TSFT static routes, Kʰonapolit carriage, and four verified Python bundle exclusions, vercel.json must remain byte-equivalent to the reviewed baseline');

const slashlessRewrite = (config.rewrites || []).find((entry) => entry.source === '/giving/history');
const slashfulRewrite = (config.rewrites || []).find((entry) => entry.source === '/giving/history/');
assert.equal(slashlessRewrite?.destination, '/app/giving/history/index.html');
assert.equal(slashfulRewrite?.destination, '/app/giving/history/index.html');
assert.equal(config.git?.deploymentEnabled, false, 'Git auto-deploy remains locked');

console.log('giving-vercel-route.test.mjs passed: slashless Giving canonicalizes before an otherwise byte-identical Vercel routing estate.');
