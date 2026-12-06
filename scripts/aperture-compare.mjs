#!/usr/bin/env node
import {
  APERTURE_TOOL_PATH,
  discoverDownloadsApertures,
  normalizeCliPath,
  readHtmlArtifact,
  selectDownloadsAperture,
  summarizeComparison
} from './lib/aperture-sync-lane.mjs';

const args = process.argv.slice(2);
const discoverOnly = args.includes('--discover');
const includeExperimental = args.includes('--include-experimental');
const positional = args.filter((a) => !a.startsWith('--'));
const requested = normalizeCliPath(positional[0] || process.env.APERTURE_CANDIDATE_PATH || '');

if (discoverOnly) {
  const discovered = await discoverDownloadsApertures();
  console.log(JSON.stringify({
    schema: 'td613.aperture.sync-lane.discovery/v1',
    count: discovered.length,
    candidates: discovered
  }, null, 2));
  process.exit(0);
}

const selection = await selectDownloadsAperture({
  explicitPath: requested,
  includeExperimental
});

if (!selection.selectedPath) {
  if (selection.ambiguous) {
    console.error('Multiple distinct Aperture candidates share the top discovered version. Pass an explicit path.');
    console.error(JSON.stringify(selection.candidates, null, 2));
  } else {
    console.error('No eligible Aperture HTML path supplied or discovered.');
    console.error('Usage: npm run aperture:compare -- "<path-to-Aperture_vX_Y-alpha.html>"');
    console.error('Tip: run `npm run aperture:compare -- --discover` to list all canonical and experimental copies.');
  }
  process.exit(1);
}

const candidate = await readHtmlArtifact(selection.selectedPath);
const repo = await readHtmlArtifact(APERTURE_TOOL_PATH);
const comparison = summarizeComparison(candidate, repo);

console.log(JSON.stringify({
  selectionMode: selection.mode,
  ...comparison
}, null, 2));
