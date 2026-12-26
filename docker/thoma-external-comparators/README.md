# TD613 · THOMA V4.1 Opt-In Non-Networked Live External Comparator Container (`RPB-B-21`)

This directory contains an **opt-in, strictly non-networked (`--network none`)** container recipe enabling Emergence HQ to run live upstream third-party binaries (`ethers@6.13.4`, Python `mnemonic`/`pycryptodome`/`btcrecover`-class PBKDF2/secp256k1 tools, and optional Foundry `cast`) on the identical `N = 40` public test vectors used in `scripts/run-thoma-v41-external-comparator-benchmark.mjs`, without introducing any third-party dependency into THOMA's zero-dependency offline runtime.

## Usage (Offline Execution)

```bash
docker compose -f docker/thoma-external-comparators/docker-compose.yml build
docker compose -f docker/thoma-external-comparators/docker-compose.yml run --rm thoma-live-comparators
node scripts/run-thoma-v41-external-comparator-benchmark.mjs \
  --live-results docker/thoma-external-comparators/out/live_external_comparator_results.json \
  --out ./out-evidence
```

## Epistemic Non-Equivalence Invariant

- Live binary outputs are tagged `LIVE_THIRD_PARTY_BINARY` and audited side-by-side against `SPECIFICATION_FAITHFUL_REFERENCE_MODEL` outputs (`v3-dual-lane`) with exact agreement rate, discordant pairs, and two-sided McNemar binomial p-value.
- Neither container execution nor reference execution grants `Blockchain Supremacy Tiara = EARNED`; Tiara adjudication remains `CANDIDATE_BOUNDED_CLASS_AWAITING_RPB_B0_TRIAL_AND_HUMAN_CLOSURE`.
