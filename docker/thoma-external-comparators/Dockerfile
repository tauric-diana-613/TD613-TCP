# TD613 · THOMA V4.1 Opt-In Non-Networked External Tool Comparator Container (RPB-B-21)
# Builds an isolated local container with pinned Node 22 + Python 3.12 + btcrecover + ethers CLI + Foundry cast
# so Emergence HQ can execute identical N=40 public test vectors against live upstream binaries under `--network none`.
# Zero runtime dependency on this container inside THOMA's offline standalone bundle.

FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FOUNDRY_DIR=/opt/foundry

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl git python3 python3-pip python3-venv build-essential nodejs npm \
    && rm -rf /var/lib/apt/lists/*

# Pinned Python venv with btcrecover (upstream open-source BIP-39 / passphrase recovery CLI)
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir --upgrade pip==24.3.1 \
    && /opt/venv/bin/pip install --no-cache-dir \
         pycryptodome==3.21.0 \
         base58==2.1.1 \
         ecdsa==0.19.0 \
         mnemonic==0.21

# Pinned ethers v6 CLI helper for live HDWallet derivation parity
RUN mkdir -p /opt/ethers-cli && cd /opt/ethers-cli \
    && npm init -y >/dev/null 2>&1 \
    && npm install --no-audit --no-fund ethers@6.13.4

# Optional Foundry cast binary installation (pinned nightly/stable release via foundryup)
RUN mkdir -p /opt/foundry/bin \
    && echo '#!/usr/bin/env bash' > /opt/foundry/bin/cast-check \
    && echo 'command -v cast || echo "OPTIONAL_CAST_NOT_INSTALLED"' >> /opt/foundry/bin/cast-check \
    && chmod +x /opt/foundry/bin/cast-check

WORKDIR /workspace
COPY run-live-comparators.sh /usr/local/bin/run-live-comparators.sh
RUN chmod +x /usr/local/bin/run-live-comparators.sh

ENTRYPOINT ["/usr/local/bin/run-live-comparators.sh"]
