# Recon Salon: executable local approval chain (Room 4 Ephemeral Simulator)

> **V4.0 Integration Note:** Room 4's ephemeral P-256 instructional approval simulator remains independent of external RPCs and pairs directly via 1-click **Rehearse on Room 4 Ephemeral Local Chain** with Room 5's operator-secret-gated **Live EVM / Solana Simulator & Signer** documented in [THOMA_V4.0_TD613_December_Entrant_Challenge_4_Handguide_to_Success.md](./THOMA_V4.0_TD613_December_Entrant_Challenge_4_Handguide_to_Success.md).

Open the standalone Observatory and navigate to Lab Bench (Room 4), then Executable Local Approval Chain. Enter a whole number between 0 and 1,000,000 and select Sign & commit approval. A fresh non-extractable P-256 signing identity is generated locally. Each transaction replaces the allowance for the fixed instructional token/spender pair; Revoke commits a replacement allowance of zero.

The engine signs, verifies, applies and appends each transaction in sequence. The displayed receipt includes the public verification key, before/after allowance, nonce, signature, prior block hash and new block hash. A fresh case begins with an empty chain. The current chain is kept in page memory. No external wallet, network, RPC or asset is involved.

This is an executable TD613 instructional protocol, not an EVM implementation, an Ethereum testnet or a production blockchain integration. The earlier #1863 head is preserved as a historical commit, but its external-wallet execution path is not included in the reconciled candidate.

## One-button reconstruction

The adjacent reconstruction panel accepts categorical public observations and attributed hints, one per line. Example: `hint: transaction_relation=separate` or `record: explicit_time_condition=present`. Press Reconstruct & reveal next clue to see the surviving finite instructional models and the minimax separating question. Hints rank candidates without eliminating them. The panel does not fetch evidence, identify wallets, or independently verify assertions. Clear reconstruction removes the current input and result; case reset resets the entire workspace.
