#!/usr/bin/env node
import {
  defaultDownloadsDir,
  exportRepoApertureToDownloads,
  normalizeCliPath
} from './lib/aperture-sync-lane.mjs';

const args = process.argv.slice(2);
const overwriteVersioned = args.includes('--overwrite-versioned');
const noCanonicalAlias = args.includes('--no-canonical-alias');
const positional = args.filter((a) => !a.startsWith('--'));
const requestedOutputDir = normalizeCliPath(positional[0] || '');
const outputDir = requestedOutputDir || defaultDownloadsDir();

const manifest = await exportRepoApertureToDownloads({
  outputDir,
  overwriteVersioned,
  writeCanonicalAlias: !noCanonicalAlias
});

console.log('Repo-approved Aperture exported with the Pedagogue surface and Counter-Tool discovery card inlined.');
console.log(JSON.stringify({
  version: manifest.artifact.version,
  schema: manifest.artifact.schema,
  outputs: manifest.outputs,
  packaged: manifest.packaged
}, null, 2));
