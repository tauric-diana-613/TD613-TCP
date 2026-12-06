#!/usr/bin/env node
import { normalizeCliPath, writeStage } from './lib/aperture-sync-lane.mjs';

const candidatePath = normalizeCliPath(process.argv[2] || process.env.APERTURE_CANDIDATE_PATH || '');

if (!candidatePath) {
  console.error('Usage: npm run aperture:stage -- "<path-to-Aperture_vX_Y-alpha.html>"');
  process.exit(1);
}

const manifest = await writeStage(candidatePath);

console.log('Aperture candidate staged without mutating the live repo.');
console.log(JSON.stringify({
  stagedPath: manifest.stagedPath,
  report: '.aperture-staging/report.md',
  status: manifest.comparison.status,
  recommendation: manifest.comparison.recommendation,
  candidateVersion: manifest.candidate.version,
  candidateExperimental: manifest.candidate.experimental,
  candidateSha256: manifest.candidate.sha256,
  repoVersion: manifest.repo.version,
  repoBaselineSha256: manifest.repo.sha256
}, null, 2));
