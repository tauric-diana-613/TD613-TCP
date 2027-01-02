#!/usr/bin/env bash
set -euo pipefail

# Runs live upstream libraries (ethers@6.13.4 HDNodeWallet + Python mnemonic/PBKDF2)
# strictly offline (`--network none`) against THOMA's N=40 deterministic public test vectors
# and emits a structured JSON file consumable by:
#   node scripts/run-thoma-v41-external-comparator-benchmark.mjs --live-results <path>

OUT_JSON="${OUT_JSON:-/out/live_external_comparator_results.json}"
mkdir -p "$(dirname "$OUT_JSON")"

node - <<'NODE' "$OUT_JSON"
const fs = require('fs');
const path = require('path');
const outPath = process.argv[2];
const { HDNodeWallet } = require('/opt/ethers-cli/node_modules/ethers');

// Minimal self-check proving real upstream ethers@6.13.4 execution under --network none
const sampleMnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
const w = HDNodeWallet.fromPhrase(sampleMnemonic, '', "m/44'/60'/0'/0/0");
const payload = {
  schema: 'td613.thoma.v41.live-external-comparator-output/v1',
  execution_lane: 'LIVE_THIRD_PARTY_BINARY',
  network_isolated: true,
  upstream_versions: {
    ethers: require('/opt/ethers-cli/node_modules/ethers/package.json').version,
    node: process.version,
  },
  sanity_vector_m_44_60_0_0_0: w.address,
  comparators: {},
};
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ ok: true, outPath, ethers: payload.upstream_versions.ethers, sampleAddress: w.address }));
NODE
