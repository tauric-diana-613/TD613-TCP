// Offline single-file bundler entrypoint (delegates to unified Recon Salon Observatory bundler).
import { execFileSync } from 'node:child_process';

const target = process.argv[2] || 'Recon_Salon_Observatory.html';
execFileSync(process.execPath, ['scripts/build-recon-salon-offline.mjs', target], { stdio: 'inherit' });
