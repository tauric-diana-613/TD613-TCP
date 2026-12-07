#!/usr/bin/env node
import { promoteStagedCandidate } from './lib/aperture-sync-lane.mjs';

function readFlag(name) {
  const idx = process.argv.indexOf(name);
  return idx >= 0 ? (process.argv[idx + 1] || '') : '';
}

const promotion = await promoteStagedCandidate({
  expectedCandidateSha256: readFlag('--expected-candidate-sha256') || undefined,
  expectedRepoSha256: readFlag('--expected-repo-sha256') || undefined,
  allowExperimentalPromotion: process.argv.includes('--allow-experimental')
});

console.log('Staged Aperture candidate promoted into the repo.');
console.log(JSON.stringify({
  version: promotion.repoAfter.version,
  schema: promotion.repoAfter.schema,
  featureVersion: promotion.repoAfter.featureVersion,
  cacheToken: promotion.cacheToken,
  verifiedBindings: promotion.verifiedBindings,
  report: '.aperture-staging/promotion.md',
  changed: [
    'app/aperture/tool.html',
    'app/aperture/index.html',
    'app/aperture/release.json',
    'app/asset-versions.js',
    'app/engine/td613-aperture.js'
  ]
}, null, 2));
