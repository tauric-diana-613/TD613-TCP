// TD613 · Recon Salon · House of Many Addresses (V3 Operator Live Cryptographic Calculator UI)
// Pure browser ESM workbench. Auto-detects the local Operator Cryptographic Bridge on 127.0.0.1
// (`npm run recon:operator-local`) and connects over authenticated loopback API + CSRF to the
// separate-process OS-authenticated native secret daemon (`daemon.mjs`).
//
// Zero browser Web Storage persistence of secrets, zero external CDN dependencies,
// zero node:* imports, and zero mutation of frozen V2.1 apparatus files.

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pretty(obj) {
  return JSON.stringify(
    obj,
    (_, v) => (typeof v === 'bigint' ? v.toString() : v === Infinity ? 'Infinity' : v),
    2,
  );
}

const DEFAULT_PROFILES = [
  { id: 'evm-bip44-standard', label: "EVM BIP-44 (m/44'/60'/0'/0/i)" },
  { id: 'evm-ledger-live', label: "EVM Ledger Live (m/44'/60'/i'/0/0)" },
  { id: 'evm-ledger-legacy', label: "EVM Ledger Legacy (m/44'/60'/0'/i)" },
  { id: 'btc-bip44-p2pkh', label: "BTC BIP-44 Legacy (1...)" },
  { id: 'btc-bip49-p2sh-p2wpkh', label: "BTC BIP-49 Nested SegWit (3...)" },
  { id: 'btc-bip84-p2wpkh', label: "BTC BIP-84 Native SegWit (bc1q...)" },
  { id: 'btc-bip86-p2tr', label: "BTC BIP-86 Taproot (bc1p...)" },
  { id: 'sol-slip0010-standard', label: "Solana Phantom/Solflare (m/44'/501'/i'/0')" },
  { id: 'sol-slip0010-trust', label: "Solana Trust/Standard (m/44'/501'/0')" },
  { id: 'sol-slip0010-ledger-flat', label: "Solana Ledger Flat (m/44'/501'/i')" },
];


export function createLiveOperatorState() {
  return {
    probed: false,
    bridgeAvailable: false,
    authenticated: false,
    role: null,
    csrfToken: null,
    secretSource: null,
    daemonPid: null,
    daemonTransport: null,
    manifestSha256: null,
    vaultSessionActive: false,
    hasMnemonic: false,
    hasWif: false,
    hasRawKey: false,
    custodyGeneration: 0,
    rpcPresets: {},
    canonicalSolanaMints: {
      WIF: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
      USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    },
    expanded: true,
    activeTab: 'vault', // 'vault' | 'matrix' | 'scanner' | 'signer'
    busy: false,
    statusMessage: '',
    errorMessage: '',
    // Loaded session non-secret metadata
    sessionLabel: '',
    cluesNote: '',
    candidatePassphraseLabels: ['EMPTY_PASSPHRASE'],
    // Matrix options & output
    selectedProfiles: DEFAULT_PROFILES.map((p) => p.id),
    accountIndex: 0,
    branchIndex: 0,
    startIndex: 0,
    count: 10,
    extraIndicesText: '37, 613',
    customPathsText: '',
    customSolMint: '',
    matrixResult: null,
    // Scanner state (Order A)
    contractRpcPreset: 'ethereum',
    contractCustomRpc: '',
    contractAddress: '',
    contractAuditResult: null,
    ensName: '',
    ensAuditResult: null,
    scanEvmNetworks: ['ethereum', 'base', 'arbitrum'],
    scanCustomEvmRpc: '',
    scanCustomChainId: '1',
    scanTokenContractsText: '',
    scanBtcEnabled: true,
    scanSolEnabled: true,
    scanEvmAddressesText: '',
    scanBtcAddressesText: '',
    scanSolAddressesText: '',
    harvestResult: null,
    // Signer / Simulator / Broadcast state
    signerSource: 'MNEMONIC',
    signerPath: "m/44'/60'/0'/0/0",
    signerPassLabel: 'EMPTY_PASSPHRASE',
    signerExpectedFrom: '',
    txPreset: 'erc20_approve_zero',
    txRpcPreset: 'anvil',
    txCustomRpc: '',
    txType: '2',
    txChainId: '1',
    txNonce: '0',
    txTo: '',
    txSpender: '',
    txFromArg: '',
    txAmountRaw: '0',
    txValueWei: '0',
    txDataHex: '0x',
    txGasLimit: '100000',
    txMaxPriorityFeeWei: '1500000000',
    txMaxFeeWei: '30000000000',
    txGasPriceWei: '20000000000',
    simResult: null,
    signedTxResult: null,
    broadcastConfirmed: false,
    broadcastResult: null,
    personalMessageText: '',
    personalMessageSigResult: null,
    solSignPath: "m/44'/501'/0'/0'",
    solSignMessageHex: '',
    solSignResult: null,
    vaultExportStatus: '',
  };
}

function ensureLiveOp(state) {
  if (!state.liveOp) state.liveOp = createLiveOperatorState();
  return state.liveOp;
}

function isLoopbackHost() {
  if (typeof window === 'undefined') return false;
  const host = String(window.location?.hostname || '').toLowerCase();
  return (window.location?.protocol === 'http:' || window.location?.protocol === 'https:')
    && (host === '127.0.0.1' || host === 'localhost');
}

async function localApi(liveOp, method, route, body = null) {
  if (liveOp.standalone) return liveOp.standalone.handle(method, route, body || {});
  const headers = {};
  if (method !== 'GET') headers['Content-Type'] = 'application/json';
  if (liveOp.csrfToken) headers['X-TD613-Local-Csrf'] = liveOp.csrfToken;
  const resp = await fetch(route, {
    method,
    credentials: 'same-origin',
    headers,
    body: method === 'GET' ? undefined : JSON.stringify(body || {}),
  });
  const json = await resp.json().catch(() => ({ ok: false, error_code: `HTTP_${resp.status}` }));
  return { status: resp.status, json };
}

function syncSignalBarBoundaryState(state, liveOp) {
  if (!state) return;
  if (!liveOp?.bridgeAvailable) {
    state.localSecretBoundaryState = 'NO_LOCAL_BRIDGE';
  } else if (!liveOp.authenticated) {
    state.localSecretBoundaryState = 'LOCAL_BRIDGE_LOCKED';
  } else if (liveOp.vaultSessionActive) {
    state.localSecretBoundaryState = 'LOCAL_BRIDGE_RAM_ACTIVE';
  } else {
    state.localSecretBoundaryState = 'LOCAL_BRIDGE_AUTHENTICATED';
  }
}

export async function probeLocalOperatorBridge(state, onUpdate) {
  const liveOp = ensureLiveOp(state);
  if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
    try {
      const mod = await import('./standalone/standalone-engine.js');
      liveOp.standalone = mod.createStandaloneEngine();
      liveOp.probed = true;
      liveOp.bridgeAvailable = true;
      liveOp.authenticated = true;
      liveOp.role = 'STANDALONE';
      liveOp.daemonTransport = 'IN_PAGE_MEMORY';
      liveOp.rpcPresets = (await liveOp.standalone.handle('GET', '/local-api/status')).json.rpc_presets;
      syncSignalBarBoundaryState(state, liveOp);
      if (typeof onUpdate === 'function') onUpdate();
    } catch {
      liveOp.probed = true;
      liveOp.bridgeAvailable = false;
    }
    return liveOp;
  }
  if (!isLoopbackHost() || typeof fetch !== 'function') {
    liveOp.probed = true;
    liveOp.bridgeAvailable = false;
    syncSignalBarBoundaryState(state, liveOp);
    return liveOp;
  }
  try {
    const { status, json } = await localApi(liveOp, 'GET', '/local-api/status');
    liveOp.probed = true;
    if (status === 200 && json?.local_operator_bridge === true) {
      liveOp.bridgeAvailable = true;
      liveOp.authenticated = Boolean(json.authenticated);
      liveOp.role = json.role || null;
      liveOp.csrfToken = json.csrf_token || null;
      liveOp.secretSource = json.secret_source || null;
      liveOp.daemonPid = json.daemon_pid || null;
      liveOp.daemonTransport = json.daemon_transport || null;
      liveOp.manifestSha256 = json.manifest_sha256 || null;
      liveOp.vaultSessionActive = Boolean(json.vault_session_active);
      liveOp.hasMnemonic = Boolean(json.vault_session_has_mnemonic);
      liveOp.hasWif = Boolean(json.vault_session_has_wif);
      liveOp.hasRawKey = Boolean(json.vault_session_has_raw_key);
      liveOp.custodyGeneration = Number(json.custody_generation || 0);
      if (json.rpc_presets) liveOp.rpcPresets = json.rpc_presets;
      if (json.canonical_solana_mints) liveOp.canonicalSolanaMints = json.canonical_solana_mints;
      syncSignalBarBoundaryState(state, liveOp);
      if (typeof onUpdate === 'function') onUpdate();
    }
  } catch {
    liveOp.probed = true;
    liveOp.bridgeAvailable = false;
    syncSignalBarBoundaryState(state, liveOp);
  }
  return liveOp;
}

export async function terminateLocalOperatorBridgeSession(state) {
  const liveOp = state?.liveOp;
  if (!liveOp || !liveOp.bridgeAvailable) return { attempted: false, zeroized: false };
  if (liveOp.standalone) {
    const z = liveOp.standalone.wipe();
    const fresh = createLiveOperatorState();
    Object.assign(fresh, { probed: true, bridgeAvailable: true, authenticated: true, role: 'STANDALONE', standalone: liveOp.standalone, daemonTransport: 'IN_PAGE_MEMORY', rpcPresets: liveOp.rpcPresets });
    state.liveOp = fresh;
    return { attempted: true, zeroized: z };
  }
  try {
    if (liveOp.authenticated && liveOp.csrfToken) {
      const { json } = await localApi(liveOp, 'POST', '/local-api/auth/logout', {});
      const fresh = createLiveOperatorState();
      fresh.probed = true;
      fresh.bridgeAvailable = true;
      fresh.daemonPid = liveOp.daemonPid;
      fresh.daemonTransport = liveOp.daemonTransport;
      fresh.manifestSha256 = liveOp.manifestSha256;
      fresh.rpcPresets = liveOp.rpcPresets;
      state.liveOp = fresh;
      return { attempted: true, zeroized: Boolean(json?.ok) };
    }
  } catch {
    // best-effort local teardown
  }
  return { attempted: true, zeroized: false };
}

function resolveRpcUrl(liveOp, presetKey, customUrl) {
  const custom = String(customUrl || '').trim();
  if (custom) return custom;
  return liveOp.rpcPresets?.[presetKey]?.rpcUrl || 'https://ethereum-rpc.publicnode.com';
}

function downloadJsonFile(filename, obj) {
  const blob = new Blob([`${JSON.stringify(obj, null, 2)}\n`], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderInactiveBridgeNotice(state) {
  const shouldShow = state.room === 'spyglass' || state.room === 'bridge';
  if (!shouldShow) return '';
  return `
    <section class="card live-op-shell" data-testid="live-op-offline-notice" style="margin-bottom:16px;border-left:3px solid var(--accent-gold, #c99d4a);">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <span class="badge">V3 OPERATOR CRYPTOGRAPHIC CALCULATOR · LOCALHOST MODE</span>
          <h3 style="margin:6px 0 4px;">Private Multi-Chain Derivation, Encrypted Vaults &amp; On-Chain Operations</h3>
          <p class="muted" style="margin:0;max-width:74ch;">
            Live keys need a private local process, which a hosted page or a saved file cannot start. Run the local bridge (same Operator Secret as the hosted Salon) to unlock the full operator-secret-gated cryptographic workbench (12/24-word derivation across EVM / Bitcoin / Taproot / WIF / Solana + <code>$WIF</code> ATAs, password-protected <code>.td613vault</code> files, live bytecode/proxy/ENS forensics, <code>eth_call</code> simulation, and RFC-6979 local signing &amp; broadcast inside an isolated OS daemon), start the local bridge:
          </p>
          <pre class="output-box" style="margin:8px 0 0;padding:8px 10px;">npm run recon:operator-local
# Then open http://127.0.0.1:6133/wild-field/recon-salon/ and unlock with your Operator Secret</pre>
        </div>
      </div>
    </section>
  `;
}

function renderAuthGate(liveOp) {
  return `
    <div class="card" style="margin-top:12px;">
      <h4>Operator Secret Authentication Required</h4>
      <p class="muted" style="margin-top:0;">
        Connected to strict loopback bridge (<code>127.0.0.1</code>) · Isolated secret daemon PID <code>${esc(liveOp.daemonPid)}</code> via <code>${esc(liveOp.daemonTransport)}</code> ·
        Secret source: <strong>${esc(liveOp.secretSource === 'OPERATOR_ENV_SECRET' ? 'TD613_RECON_SALON_ACCESS_SECRET' : 'Ephemeral Terminal Token')}</strong>.
      </p>
      <div class="grid-2" style="align-items:end;">
        <div>
          <label class="field-label" for="live-op-secret-input">Operator Secret</label>
          <input type="password" id="live-op-secret-input" autocomplete="off" spellcheck="false" placeholder="Enter your Recon Salon Operator Secret">
        </div>
        <div class="btn-row" style="margin-top:0;">
          <button type="button" class="btn-primary" id="btn-live-op-login" ${liveOp.busy ? 'disabled' : ''}>Unlock Operator Cryptographic Console</button>
        </div>
      </div>
    </div>
  `;
}

function renderVaultTab(liveOp) {
  return `
    <div class="grid-2" style="margin-top:12px;">
      <div class="card">
        <h4>A · Load Key Material Directly into Isolated Daemon RAM</h4>
        <p class="muted" style="margin-top:0;">
          All fields clear from the browser DOM immediately on load. Material resides strictly in volatile RAM inside the separate OS daemon (<code>${esc(liveOp.daemonTransport)}</code>) and is zeroized on Lock, Logout, or Verified Exit.
        </p>
        <label class="field-label" for="live-op-mnemonic">12 or 24-Word Recovery Phrase (optional)</label>
        <textarea id="live-op-mnemonic" rows="2" autocomplete="off" spellcheck="false" placeholder="word1 word2 ... word12"></textarea>

        <label class="field-label" for="live-op-passphrases">Candidate Passphrases (one per line; empty passphrase always included)</label>
        <textarea id="live-op-passphrases" rows="2" autocomplete="off" spellcheck="false" placeholder="Leave blank for standard empty passphrase, or list clue candidates"></textarea>

        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-wif">Bitcoin WIF Key (5 / K / L, optional)</label>
            <input type="password" id="live-op-wif" autocomplete="off" spellcheck="false" placeholder="K... / L... / 5...">
          </div>
          <div>
            <label class="field-label" for="live-op-raw-hex">Raw 32-Byte Hex Key (optional)</label>
            <input type="password" id="live-op-raw-hex" autocomplete="off" spellcheck="false" placeholder="0x... (64 hex chars)">
          </div>
        </div>

        <label class="field-label" for="live-op-label">Workspace Case Label</label>
        <input type="text" id="live-op-label" value="${esc(liveOp.sessionLabel || 'Puzzle Investigation')}" autocomplete="off">

        <label class="field-label" for="live-op-clues">Puzzle Clues &amp; Observations (stored in encrypted vault if exported)</label>
        <textarea id="live-op-clues" rows="2" autocomplete="off" placeholder="Clues, suspected networks, contract hints, or time-window notes">${esc(liveOp.cluesNote)}</textarea>

        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-live-op-open-session" ${liveOp.busy ? 'disabled' : ''}>Load into Daemon RAM</button>
        </div>
      </div>

      <div class="card">
        <h4>B · Password-Protected <code>.td613vault</code> Document (scrypt + AES-256-GCM)</h4>
        <p class="muted" style="margin-top:0;">
          Save your current daemon RAM session + puzzle clues as an encrypted local document only you can unlock, OR drop an existing <code>.td613vault</code> file to decrypt directly inside daemon RAM without ever placing plaintext words in the browser.
        </p>

        <div style="border-top:1px solid var(--border-subtle, rgba(255,255,255,0.12));padding-top:10px;margin-top:8px;">
          <strong>1. Unlock Existing <code>.td613vault</code> Directly into RAM</strong>
          <label class="field-label" for="live-op-vault-file">Select <code>.td613vault</code> File</label>
          <input type="file" id="live-op-vault-file" accept=".td613vault,.json">
          <label class="field-label" for="live-op-vault-decrypt-pw">Vault Decryption Password</label>
          <input type="password" id="live-op-vault-decrypt-pw" autocomplete="off" placeholder="Vault password">
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-live-op-vault-decrypt" ${liveOp.busy ? 'disabled' : ''}>Decrypt &amp; Unlock in Daemon RAM</button>
          </div>
        </div>

        <div style="border-top:1px solid var(--border-subtle, rgba(255,255,255,0.12));padding-top:10px;margin-top:12px;">
          <strong>2. Encrypt Active Session → Download <code>.td613vault</code></strong>
          <label class="field-label" for="live-op-vault-encrypt-pw">New Vault Password (min 8 characters)</label>
          <input type="password" id="live-op-vault-encrypt-pw" autocomplete="off" placeholder="Strong vault password">
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-live-op-vault-encrypt" ${liveOp.busy || !liveOp.vaultSessionActive ? 'disabled' : ''}>Encrypt Active Session &amp; Download</button>
          </div>
          ${liveOp.vaultExportStatus ? `<p class="muted" style="margin-top:6px;">${esc(liveOp.vaultExportStatus)}</p>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderMatrixTab(liveOp) {
  const mat = liveOp.matrixResult;
  const rowsHtml = mat ? (mat.identifiers || []).slice(0, 120).map((item, idx) => {
    const firstProv = item.provenance_paths?.[0] || {};
    const provSummary = (item.provenance_paths || []).map((p) => {
      if (p.source === 'WIF') return `WIF (${p.format})`;
      if (p.source === 'RAW_HEX') return `RAW_HEX (${p.format})`;
      return `${p.path} [${p.passphrase_label}]`;
    }).join(' | ');
    const ataSummary = (item.solana_atas || []).map((a) => `${a.symbol}: ${a.ata_spl}`).join('\n');
    const canSign = item.family === 'EVM' || item.family === 'SOL';
    return `
      <tr>
        <td><span class="badge">${esc(item.family)}</span></td>
        <td style="font-family:monospace;font-size:0.78rem;word-break:break-all;">${esc(item.address)}</td>
        <td style="font-size:0.78rem;word-break:break-word;">${esc(provSummary)}${ataSummary ? `<div class="muted" style="font-family:monospace;font-size:0.72rem;margin-top:3px;">ATAs: ${esc(ataSummary)}</div>` : ''}</td>
        <td>
          ${canSign ? `<button type="button" class="btn-secondary btn-live-send-signer" data-idx="${idx}" data-family="${esc(item.family)}" data-addr="${esc(item.address)}" data-source="${esc(firstProv.source || 'MNEMONIC')}" data-path="${esc(firstProv.path || '')}" data-passlabel="${esc(firstProv.passphrase_label || 'EMPTY_PASSPHRASE')}" style="padding:3px 7px;font-size:0.75rem;">Use in Signer</button>` : '<span class="muted">BTC</span>'}
        </td>
      </tr>
    `;
  }).join('') : '';

  return `
    <div class="card" style="margin-top:12px;">
      <h4>Multi-Chain Derivation Matrix (EVM · BTC · Taproot · WIF · Solana + $WIF ATAs)</h4>
      ${!liveOp.vaultSessionActive ? '<p class="muted">Unlock key material in Tab 1 (Keys &amp; Vault) first.</p>' : ''}
      <div class="grid-2">
        <div>
          <label class="field-label">Derivation Profiles</label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px;">
            ${DEFAULT_PROFILES.map((p) => `
              <label style="display:flex;align-items:center;gap:6px;font-size:0.8rem;">
                <input type="checkbox" class="live-op-profile-chk" value="${esc(p.id)}" ${liveOp.selectedProfiles.includes(p.id) ? 'checked' : ''}>
                <span>${esc(p.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="grid-2">
            <div>
              <label class="field-label" for="live-op-account">Account</label>
              <input type="number" id="live-op-account" min="0" max="100" value="${esc(liveOp.accountIndex)}">
            </div>
            <div>
              <label class="field-label" for="live-op-branch">Branch (0=Ext, 1=Chg)</label>
              <input type="number" id="live-op-branch" min="0" max="1" value="${esc(liveOp.branchIndex)}">
            </div>
            <div>
              <label class="field-label" for="live-op-start">Start Index</label>
              <input type="number" id="live-op-start" min="0" max="10000" value="${esc(liveOp.startIndex)}">
            </div>
            <div>
              <label class="field-label" for="live-op-count">Sequential Count</label>
              <input type="number" id="live-op-count" min="1" max="50" value="${esc(liveOp.count)}">
            </div>
          </div>
          <label class="field-label" for="live-op-extra-indices">High-Gap / Clue Indices (comma-separated)</label>
          <input type="text" id="live-op-extra-indices" value="${esc(liveOp.extraIndicesText)}" placeholder="37, 613, 1337">
          <label class="field-label" for="live-op-custom-paths">Custom Derivation Paths (one per line, e.g. m/44'/60'/0'/0/613)</label>
          <textarea id="live-op-custom-paths" rows="2" placeholder="m/44'/60'/0'/0/613">${esc(liveOp.customPathsText)}</textarea>
          <label class="field-label" for="live-op-custom-mint">Additional Solana SPL Mint (canonical $WIF &amp; USDC always derived)</label>
          <input type="text" id="live-op-custom-mint" value="${esc(liveOp.customSolMint)}" placeholder="Optional Solana token mint address">
        </div>
      </div>

      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-live-op-derive" ${liveOp.busy || !liveOp.vaultSessionActive ? 'disabled' : ''}>Derive Full Multi-Chain Matrix</button>
        ${mat ? '<button type="button" class="btn-secondary" id="btn-live-op-pipe-scanner">Pipe All Addresses → Live Chain Scanner</button>' : ''}
      </div>

      ${mat ? `
        <div class="signal-kpis" style="margin:10px 0;">
          <span class="kpi-pill">Unique Addresses: <strong>${esc(mat.unique_identifier_count)}</strong></span>
          <span class="kpi-pill">Multi-Profile Collisions: <strong>${esc(mat.multi_profile_collisions)}</strong></span>
          <span class="kpi-pill">Derivations Executed: <strong>${esc(mat.total_derivations_executed)}</strong></span>
          <span class="kpi-pill">Private Keys Exported: <strong>${esc(String(mat.private_keys_exported))}</strong></span>
        </div>
        <div style="overflow-x:auto;max-height:360px;overflow-y:auto;">
          <table class="data-table" style="width:100%;border-collapse:collapse;">
            <thead>
              <tr><th>Family</th><th>Public Address</th><th>Derivation Provenance / Solana ATAs</th><th>Action</th></tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      ` : ''}
    </div>
  `;
}

function renderScannerTab(liveOp) {
  const rpcOptions = Object.entries(liveOp.rpcPresets || {})
    .filter(([k]) => !['solana', 'bitcoin'].includes(k))
    .map(([k, v]) => `<option value="${esc(k)}" ${liveOp.contractRpcPreset === k ? 'selected' : ''}>${esc(v.name)} (Chain ${esc(v.chainId)})</option>`)
    .join('');

  const evmNetBoxes = Object.entries(liveOp.rpcPresets || {})
    .filter(([k]) => !['solana', 'bitcoin'].includes(k))
    .map(([k, v]) => `
      <label style="display:inline-flex;align-items:center;gap:5px;margin-right:10px;font-size:0.8rem;">
        <input type="checkbox" class="live-op-scan-net-chk" value="${esc(k)}" ${liveOp.scanEvmNetworks.includes(k) ? 'checked' : ''}>
        <span>${esc(v.name)}</span>
      </label>
    `).join('');

  return `
    <div class="grid-2" style="margin-top:12px;">
      <div class="card">
        <h4>Order A · Blinded-Contract Bytecode, Proxy &amp; Selector Inspector</h4>
        <p class="muted" style="margin-top:0;">Inspect any contract before interacting: resolves EIP-1967/1822/1167 proxies, extracts <code>PUSH4</code> selectors, flags <code>TIMESTAMP</code>/<code>NUMBER</code>/<code>TX.ORIGIN</code>/<code>DELEGATECALL</code>/<code>SELFDESTRUCT</code>, and probes ERC-20 metadata.</p>
        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-contract-rpc-preset">Network Preset</label>
            <select id="live-op-contract-rpc-preset">${rpcOptions}</select>
          </div>
          <div>
            <label class="field-label" for="live-op-contract-custom-rpc">Or Custom RPC URL</label>
            <input type="text" id="live-op-contract-custom-rpc" value="${esc(liveOp.contractCustomRpc)}" placeholder="https://... or http://127.0.0.1:8545">
          </div>
        </div>
        <label class="field-label" for="live-op-contract-addr">Contract Address (0x...)</label>
        <input type="text" id="live-op-contract-addr" value="${esc(liveOp.contractAddress)}" placeholder="0x...">
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-live-op-inspect-contract" ${liveOp.busy ? 'disabled' : ''}>Inspect Contract Live</button>
        </div>
        ${liveOp.contractAuditResult ? `<pre class="output-box" data-testid="live-op-contract-out">${esc(pretty(liveOp.contractAuditResult))}</pre>` : ''}

        <div style="border-top:1px solid var(--border-subtle, rgba(255,255,255,0.12));margin-top:12px;padding-top:10px;">
          <h4>EIP-137 ENS Registry &amp; Resolver Inspector</h4>
          <label class="field-label" for="live-op-ens-name">ENS Name</label>
          <input type="text" id="live-op-ens-name" value="${esc(liveOp.ensName)}" placeholder="example.eth">
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-live-op-inspect-ens" ${liveOp.busy ? 'disabled' : ''}>Inspect ENS Name</button>
          </div>
          ${liveOp.ensAuditResult ? `<pre class="output-box">${esc(pretty(liveOp.ensAuditResult))}</pre>` : ''}
        </div>
      </div>

      <div class="card">
        <h4>Live Multi-Chain Address Harvester &amp; Puzzle Synthesis</h4>
        <p class="muted" style="margin-top:0;">Scans derived public addresses across selected EVM RPCs (including zero-balance-with-prior-activity &amp; ERC-20 <code>balanceOf</code>), Bitcoin Esplora, and Solana Mainnet (SPL + Token-2022 + canonical <code>$WIF</code>).</p>
        <div style="margin-bottom:8px;">${evmNetBoxes}</div>
        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-scan-custom-rpc">Extra Custom EVM RPC (optional)</label>
            <input type="text" id="live-op-scan-custom-rpc" value="${esc(liveOp.scanCustomEvmRpc)}" placeholder="http://127.0.0.1:8545">
          </div>
          <div>
            <label class="field-label" for="live-op-scan-custom-cid">Custom Chain ID</label>
            <input type="number" id="live-op-scan-custom-cid" value="${esc(liveOp.scanCustomChainId)}">
          </div>
        </div>
        <label class="field-label" for="live-op-scan-tokens">ERC-20 Token Contracts to Check balanceOf (one 0x... per line)</label>
        <textarea id="live-op-scan-tokens" rows="2" placeholder="0x...">${esc(liveOp.scanTokenContractsText)}</textarea>
        <div class="btn-row" style="margin-top:6px;">
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.8rem;">
            <input type="checkbox" id="live-op-scan-btc-chk" ${liveOp.scanBtcEnabled ? 'checked' : ''}> Scan Bitcoin (Mempool Esplora)
          </label>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.8rem;">
            <input type="checkbox" id="live-op-scan-sol-chk" ${liveOp.scanSolEnabled ? 'checked' : ''}> Scan Solana (SPL / Token-2022 / $WIF)
          </label>
        </div>
        <label class="field-label" for="live-op-scan-evm-addrs">EVM Addresses (one per line)</label>
        <textarea id="live-op-scan-evm-addrs" rows="2">${esc(liveOp.scanEvmAddressesText)}</textarea>
        <label class="field-label" for="live-op-scan-btc-addrs">Bitcoin Addresses (one per line)</label>
        <textarea id="live-op-scan-btc-addrs" rows="2">${esc(liveOp.scanBtcAddressesText)}</textarea>
        <label class="field-label" for="live-op-scan-sol-addrs">Solana Addresses (one per line)</label>
        <textarea id="live-op-scan-sol-addrs" rows="2">${esc(liveOp.scanSolAddressesText)}</textarea>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-live-op-run-harvest" ${liveOp.busy ? 'disabled' : ''}>Run Live Multi-Chain Harvest &amp; Synthesize</button>
        </div>
        ${liveOp.harvestResult ? `<pre class="output-box" data-testid="live-op-harvest-out">${esc(pretty(liveOp.harvestResult.synthesis))}</pre>` : ''}
      </div>
    </div>
  `;
}

function renderSignerTab(liveOp) {
  const rpcOptions = Object.entries(liveOp.rpcPresets || {})
    .filter(([k]) => !['solana', 'bitcoin'].includes(k))
    .map(([k, v]) => `<option value="${esc(k)}" ${liveOp.txRpcPreset === k ? 'selected' : ''}>${esc(v.name)} (Chain ${esc(v.chainId)})</option>`)
    .join('');

  return `
    <div class="grid-2" style="margin-top:12px;">
      <div class="card">
        <h4>1 · Transaction Builder &amp; Live <code>eth_call</code> Simulator</h4>
        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-signer-source">Daemon Signing Key Source</label>
            <select id="live-op-signer-source">
              <option value="MNEMONIC" ${liveOp.signerSource === 'MNEMONIC' ? 'selected' : ''}>Derived from Mnemonic Path</option>
              <option value="WIF" ${liveOp.signerSource === 'WIF' ? 'selected' : ''}>Loaded WIF Key</option>
              <option value="RAW_HEX" ${liveOp.signerSource === 'RAW_HEX' ? 'selected' : ''}>Loaded Raw Hex Key</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="live-op-signer-pass-label">Passphrase Label</label>
            <select id="live-op-signer-pass-label">
              ${(liveOp.candidatePassphraseLabels || ['EMPTY_PASSPHRASE']).map((lbl) => `<option value="${esc(lbl)}" ${liveOp.signerPassLabel === lbl ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-signer-path">Derivation Path</label>
            <input type="text" id="live-op-signer-path" value="${esc(liveOp.signerPath)}">
          </div>
          <div>
            <label class="field-label" for="live-op-signer-from">Expected From Address (verified in daemon)</label>
            <input type="text" id="live-op-signer-from" value="${esc(liveOp.signerExpectedFrom)}" placeholder="0x...">
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-tx-rpc-preset">Target RPC Preset</label>
            <select id="live-op-tx-rpc-preset">${rpcOptions}</select>
          </div>
          <div>
            <label class="field-label" for="live-op-tx-custom-rpc">Or Custom RPC URL</label>
            <input type="text" id="live-op-tx-custom-rpc" value="${esc(liveOp.txCustomRpc)}" placeholder="http://127.0.0.1:8545">
          </div>
        </div>

        <label class="field-label" for="live-op-tx-preset">Calldata Preset</label>
        <select id="live-op-tx-preset">
          <option value="erc20_approve_zero" ${liveOp.txPreset === 'erc20_approve_zero' ? 'selected' : ''}>ERC-20 approve(spender, 0) — Revoke</option>
          <option value="erc20_approve" ${liveOp.txPreset === 'erc20_approve' ? 'selected' : ''}>ERC-20 approve(spender, amount)</option>
          <option value="erc20_transfer" ${liveOp.txPreset === 'erc20_transfer' ? 'selected' : ''}>ERC-20 transfer(recipient, amount)</option>
          <option value="erc20_transferFrom" ${liveOp.txPreset === 'erc20_transferFrom' ? 'selected' : ''}>ERC-20 transferFrom(from, to, amount)</option>
          <option value="eth_transfer" ${liveOp.txPreset === 'eth_transfer' ? 'selected' : ''}>Native ETH Transfer</option>
          <option value="custom_calldata" ${liveOp.txPreset === 'custom_calldata' ? 'selected' : ''}>Custom Calldata (0x...)</option>
        </select>

        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-tx-to">To / Token Contract Address</label>
            <input type="text" id="live-op-tx-to" value="${esc(liveOp.txTo)}" placeholder="0x...">
          </div>
          <div>
            <label class="field-label" for="live-op-tx-spender">Spender / Recipient Arg (0x...)</label>
            <input type="text" id="live-op-tx-spender" value="${esc(liveOp.txSpender)}" placeholder="0x...">
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-tx-from-arg">transferFrom Owner Arg (0x..., if transferFrom)</label>
            <input type="text" id="live-op-tx-from-arg" value="${esc(liveOp.txFromArg)}" placeholder="0x...">
          </div>
          <div>
            <label class="field-label" for="live-op-tx-amount">Token Raw Amount (uint256) / ETH Value (wei)</label>
            <input type="text" id="live-op-tx-amount" value="${esc(liveOp.txPreset === 'eth_transfer' ? liveOp.txValueWei : liveOp.txAmountRaw)}">
          </div>
        </div>

        <label class="field-label" for="live-op-tx-data">Encoded / Custom Calldata (0x...)</label>
        <input type="text" id="live-op-tx-data" value="${esc(liveOp.txDataHex)}" style="font-family:monospace;">

        <div class="grid-2">
          <div>
            <label class="field-label" for="live-op-tx-type">Tx Envelope Type</label>
            <select id="live-op-tx-type">
              <option value="2" ${liveOp.txType === '2' ? 'selected' : ''}>EIP-1559 (Type 2)</option>
              <option value="0" ${liveOp.txType === '0' ? 'selected' : ''}>Legacy EIP-155 (Type 0)</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="live-op-tx-chainid">Chain ID</label>
            <input type="number" id="live-op-tx-chainid" value="${esc(liveOp.txChainId)}">
          </div>
          <div>
            <label class="field-label" for="live-op-tx-nonce">Nonce</label>
            <input type="number" id="live-op-tx-nonce" value="${esc(liveOp.txNonce)}">
          </div>
          <div>
            <label class="field-label" for="live-op-tx-gas">Gas Limit</label>
            <input type="text" id="live-op-tx-gas" value="${esc(liveOp.txGasLimit)}">
          </div>
          <div>
            <label class="field-label" for="live-op-tx-prio">Max Priority Fee (wei)</label>
            <input type="text" id="live-op-tx-prio" value="${esc(liveOp.txMaxPriorityFeeWei)}">
          </div>
          <div>
            <label class="field-label" for="live-op-tx-maxfee">Max Fee / Gas Price (wei)</label>
            <input type="text" id="live-op-tx-maxfee" value="${esc(liveOp.txMaxFeeWei)}">
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn-secondary" id="btn-live-op-encode-calldata" ${liveOp.busy ? 'disabled' : ''}>Encode Calldata</button>
          <button type="button" class="btn-primary" id="btn-live-op-simulate" ${liveOp.busy ? 'disabled' : ''}>Step 1 · Simulate (eth_call)</button>
        </div>
        ${liveOp.simResult ? `<pre class="output-box" data-testid="live-op-sim-out">${esc(pretty(liveOp.simResult))}</pre>` : ''}
      </div>

      <div class="card">
        <h4>2 · Local RFC-6979 Signing &amp; Controlled Broadcast</h4>
        <p class="muted" style="margin-top:0;">
          Signing executes strictly inside the isolated daemon RAM and zeroizes the derived key buffer immediately after computing <code>rawTransactionHex</code>. Nothing leaves your machine until you explicitly confirm Step 3.
        </p>
        <div class="btn-row">
          <button type="button" class="btn-primary" id="btn-live-op-sign-tx" ${liveOp.busy || !liveOp.vaultSessionActive ? 'disabled' : ''}>Step 2 · Sign Locally in Daemon</button>
        </div>
        ${liveOp.signedTxResult ? `
          <pre class="output-box" data-testid="live-op-signed-out">${esc(pretty(liveOp.signedTxResult))}</pre>
          <label style="display:flex;align-items:flex-start;gap:8px;margin-top:10px;font-size:0.82rem;">
            <input type="checkbox" id="live-op-confirm-broadcast" ${liveOp.broadcastConfirmed ? 'checked' : ''}>
            <span>I have verified target address, chain ID, calldata, gas parameters, and simulation output and explicitly authorize live <code>eth_sendRawTransaction</code> broadcast.</span>
          </label>
          <div class="btn-row">
            <button type="button" class="btn-primary" id="btn-live-op-broadcast" ${liveOp.busy || !liveOp.broadcastConfirmed ? 'disabled' : ''}>Step 3 · Broadcast Signed Transaction</button>
          </div>
        ` : ''}
        ${liveOp.broadcastResult ? `<pre class="output-box" data-testid="live-op-broadcast-out">${esc(pretty(liveOp.broadcastResult))}</pre>` : ''}

        <div style="border-top:1px solid var(--border-subtle, rgba(255,255,255,0.12));margin-top:14px;padding-top:10px;">
          <h4>EIP-191 Personal Message &amp; Solana Ed25519 Signers</h4>
          <label class="field-label" for="live-op-personal-msg">EVM Personal Message (UTF-8)</label>
          <input type="text" id="live-op-personal-msg" value="${esc(liveOp.personalMessageText)}" placeholder="Challenge message to sign">
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-live-op-sign-msg" ${liveOp.busy || !liveOp.vaultSessionActive ? 'disabled' : ''}>Sign EVM Personal Message</button>
          </div>
          ${liveOp.personalMessageSigResult ? `<pre class="output-box">${esc(pretty(liveOp.personalMessageSigResult))}</pre>` : ''}

          <div class="grid-2" style="margin-top:8px;">
            <div>
              <label class="field-label" for="live-op-sol-path">Solana SLIP-0010 Path</label>
              <input type="text" id="live-op-sol-path" value="${esc(liveOp.solSignPath)}">
            </div>
            <div>
              <label class="field-label" for="live-op-sol-msg-hex">Solana Message Bytes (Hex)</label>
              <input type="text" id="live-op-sol-msg-hex" value="${esc(liveOp.solSignMessageHex)}" placeholder="0x...">
            </div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn-secondary" id="btn-live-op-sign-sol" ${liveOp.busy || !liveOp.vaultSessionActive ? 'disabled' : ''}>Sign Solana Ed25519 Bytes</button>
          </div>
          ${liveOp.solSignResult ? `<pre class="output-box">${esc(pretty(liveOp.solSignResult))}</pre>` : ''}
        </div>
      </div>
    </div>
  `;
}

export function renderLiveOperatorWorkbench(stage, state, { onUpdate } = {}) {
  if (!stage) return;
  const liveOp = ensureLiveOp(state);
  syncSignalBarBoundaryState(state, liveOp);

  // Remove prior mount if re-rendering in place
  const prev = stage.querySelector('#live-operator-workbench-root');
  if (prev) prev.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'live-operator-workbench-root';

  if (!liveOp.bridgeAvailable) {
    const noticeHtml = renderInactiveBridgeNotice(state);
    if (!noticeHtml) return;
    wrapper.innerHTML = noticeHtml;
    stage.prepend(wrapper);
    return;
  }

  const keyBadges = [
    liveOp.hasMnemonic ? 'MNEMONIC' : null,
    liveOp.hasWif ? 'WIF' : null,
    liveOp.hasRawKey ? 'RAW_HEX' : null,
  ].filter(Boolean).join(' + ') || 'EMPTY';

  let bodyHtml = '';
  if (liveOp.expanded) {
    if (!liveOp.authenticated) {
      bodyHtml = renderAuthGate(liveOp);
    } else {
      bodyHtml = `
        <div class="subnav-row" role="tablist" style="margin-top:10px;">
          <button type="button" class="subtab-btn live-op-tab" aria-selected="${liveOp.activeTab === 'vault'}" data-live-tab="vault">1. Keys &amp; .td613vault</button>
          <button type="button" class="subtab-btn live-op-tab" aria-selected="${liveOp.activeTab === 'matrix'}" data-live-tab="matrix">2. Multi-Chain Matrix</button>
          <button type="button" class="subtab-btn live-op-tab" aria-selected="${liveOp.activeTab === 'scanner'}" data-live-tab="scanner">3. Contract, ENS &amp; Chain Scan</button>
          <button type="button" class="subtab-btn live-op-tab" aria-selected="${liveOp.activeTab === 'signer'}" data-live-tab="signer">4. Simulate, Sign &amp; Broadcast</button>
        </div>
        ${liveOp.activeTab === 'vault' ? renderVaultTab(liveOp) : ''}
        ${liveOp.activeTab === 'matrix' ? renderMatrixTab(liveOp) : ''}
        ${liveOp.activeTab === 'scanner' ? renderScannerTab(liveOp) : ''}
        ${liveOp.activeTab === 'signer' ? renderSignerTab(liveOp) : ''}
      `;
    }
  }

  wrapper.innerHTML = `
    <section class="card live-op-shell" data-testid="live-operator-workbench" style="margin-bottom:18px;border:1px solid var(--accent-gold, #c99d4a);">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <span class="badge badge-ok">${liveOp.standalone ? 'STANDALONE OFFLINE ENGINE · IN-PAGE MEMORY' : 'LOCAL OPERATOR CRYPTOGRAPHIC BRIDGE · 127.0.0.1'}</span>
          <span class="badge">${liveOp.authenticated ? `AUTH: ${esc(liveOp.role)}` : 'LOCKED'}</span>
          <span class="badge">${liveOp.vaultSessionActive ? `RAM: ${esc(keyBadges)}` : 'RAM: EMPTY'}</span>
          <h3 style="margin:6px 0 2px;">The House of Many Addresses — Operator Cryptographic Calculator</h3>
        </div>
        <div class="btn-row" style="margin-top:0;">
          ${liveOp.authenticated && liveOp.vaultSessionActive ? '<button type="button" class="btn-secondary" id="btn-live-op-lock-ram">Lock &amp; Zeroize RAM</button>' : ''}
          ${liveOp.authenticated ? '<button type="button" class="btn-secondary" id="btn-live-op-logout">Logout &amp; Wipe</button>' : ''}
          <button type="button" class="btn-secondary" id="btn-live-op-toggle">${liveOp.expanded ? 'Minimize' : 'Open Calculator'}</button>
        </div>
      </div>
      ${liveOp.statusMessage ? `<div class="muted" data-testid="live-op-status" style="margin-top:6px;color:var(--accent-mint, #7fe0b6);">${esc(liveOp.statusMessage)}</div>` : ''}
      ${liveOp.errorMessage ? `<div class="muted" data-testid="live-op-error" style="margin-top:6px;color:var(--accent-crimson, #f27c7c);">Error: ${esc(liveOp.errorMessage)}</div>` : ''}
      ${bodyHtml}
    </section>
  `;

  stage.prepend(wrapper);
  bindLiveOperatorEvents(wrapper, state, liveOp, onUpdate);
}

function bindLiveOperatorEvents(root, state, liveOp, onUpdate) {
  const rerender = () => {
    syncSignalBarBoundaryState(state, liveOp);
    if (typeof onUpdate === 'function') onUpdate();
  };

  root.querySelector('#btn-live-op-toggle')?.addEventListener('click', () => {
    liveOp.expanded = !liveOp.expanded;
    rerender();
  });

  root.querySelectorAll('.live-op-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      liveOp.activeTab = btn.getAttribute('data-live-tab');
      liveOp.errorMessage = '';
      rerender();
    });
  });

  // Auth login
  root.querySelector('#btn-live-op-login')?.addEventListener('click', async () => {
    const inp = root.querySelector('#live-op-secret-input');
    const secret = inp ? inp.value : '';
    if (inp) inp.value = '';
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/auth/login', { operator_secret: secret });
      if (status === 200 && json.ok) {
        liveOp.authenticated = true;
        liveOp.role = json.role;
        liveOp.csrfToken = json.csrf_token;
        liveOp.statusMessage = `Authenticated (${json.role}). Ready to load keys or unlock a .td613vault file.`;
      } else {
        liveOp.errorMessage = json.error_code || 'INVALID_OPERATOR_SECRET';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'LOGIN_FAILED';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Lock RAM
  root.querySelector('#btn-live-op-lock-ram')?.addEventListener('click', async () => {
    liveOp.busy = true;
    rerender();
    try {
      await localApi(liveOp, 'POST', '/local-api/session/close', {});
      liveOp.vaultSessionActive = false;
      liveOp.hasMnemonic = false;
      liveOp.hasWif = false;
      liveOp.hasRawKey = false;
      liveOp.matrixResult = null;
      liveOp.signedTxResult = null;
      liveOp.statusMessage = 'Isolated daemon RAM zeroized cleanly.';
      liveOp.errorMessage = '';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Logout & Wipe
  root.querySelector('#btn-live-op-logout')?.addEventListener('click', async () => {
    await terminateLocalOperatorBridgeSession(state);
    rerender();
  });

  // Tab 1: Fill Official Published Test Vector
  // Tab 1: Open Session in Daemon RAM
  root.querySelector('#btn-live-op-open-session')?.addEventListener('click', async () => {
    const mEl = root.querySelector('#live-op-mnemonic');
    const pEl = root.querySelector('#live-op-passphrases');
    const wEl = root.querySelector('#live-op-wif');
    const rEl = root.querySelector('#live-op-raw-hex');
    const lEl = root.querySelector('#live-op-label');
    const cEl = root.querySelector('#live-op-clues');

    const mnemonic = mEl?.value?.trim() || '';
    const passLines = (pEl?.value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const wif = wEl?.value?.trim() || '';
    const rawHex = rEl?.value?.trim() || '';
    const label = lEl?.value?.trim() || 'Puzzle Investigation';
    const cluesNote = cEl?.value || '';

    // Scrub DOM secret fields immediately
    if (mEl) mEl.value = '';
    if (pEl) pEl.value = '';
    if (wEl) wEl.value = '';
    if (rEl) rEl.value = '';

    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/session/open', {
        mnemonic,
        wif,
        raw_private_key_hex: rawHex,
        candidate_passphrases: ['', ...passLines],
        label,
        clues_note: cluesNote,
      });
      if (status === 200 && json.ok) {
        liveOp.vaultSessionActive = true;
        liveOp.hasMnemonic = Boolean(json.data.has_mnemonic);
        liveOp.hasWif = Boolean(json.data.has_wif);
        liveOp.hasRawKey = Boolean(json.data.has_raw_key);
        liveOp.custodyGeneration = json.data.custody_generation;
        liveOp.candidatePassphraseLabels = json.data.candidate_passphrase_labels || ['EMPTY_PASSPHRASE'];
        liveOp.sessionLabel = json.data.label || label;
        liveOp.cluesNote = json.data.clues_note || cluesNote;
        liveOp.statusMessage = `Loaded into isolated daemon RAM (generation ${liveOp.custodyGeneration}). DOM inputs scrubbed.`;
        liveOp.activeTab = 'matrix';
      } else {
        liveOp.errorMessage = json.error_code || 'SESSION_OPEN_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'SESSION_OPEN_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 1: Encrypt active session -> download .td613vault
  root.querySelector('#btn-live-op-vault-encrypt')?.addEventListener('click', async () => {
    const pwEl = root.querySelector('#live-op-vault-encrypt-pw');
    const pw = pwEl?.value || '';
    if (pwEl) pwEl.value = '';
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/vault/encrypt', {
        password: pw,
        use_active_session: true,
        label: liveOp.sessionLabel,
        clues_note: liveOp.cluesNote,
      });
      if (status === 200 && json.ok && json.data?.vault_document) {
        const slug = (liveOp.sessionLabel || 'td613-puzzle').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'td613-puzzle';
        downloadJsonFile(`${slug}.td613vault`, json.data.vault_document);
        liveOp.vaultExportStatus = `Encrypted .td613vault downloaded (AES-256-GCM + scrypt).`;
        liveOp.statusMessage = liveOp.vaultExportStatus;
      } else {
        liveOp.errorMessage = json.error_code || 'VAULT_ENCRYPT_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'VAULT_ENCRYPT_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 1: Upload & decrypt .td613vault directly in daemon RAM
  root.querySelector('#btn-live-op-vault-decrypt')?.addEventListener('click', async () => {
    const fileEl = root.querySelector('#live-op-vault-file');
    const pwEl = root.querySelector('#live-op-vault-decrypt-pw');
    const file = fileEl?.files?.[0];
    const pw = pwEl?.value || '';
    if (pwEl) pwEl.value = '';
    if (!file) {
      liveOp.errorMessage = 'Select a .td613vault file first.';
      rerender();
      return;
    }
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const text = await file.text();
      const vaultDoc = JSON.parse(text);
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/vault/decrypt', {
        vault_document: vaultDoc,
        password: pw,
      });
      if (status === 200 && json.ok) {
        liveOp.vaultSessionActive = true;
        liveOp.hasMnemonic = Boolean(json.data.has_mnemonic);
        liveOp.hasWif = Boolean(json.data.has_wif);
        liveOp.hasRawKey = Boolean(json.data.has_raw_key);
        liveOp.custodyGeneration = json.data.custody_generation;
        liveOp.candidatePassphraseLabels = json.data.candidate_passphrase_labels || ['EMPTY_PASSPHRASE'];
        liveOp.sessionLabel = json.data.label || '';
        liveOp.cluesNote = json.data.clues_note || '';
        liveOp.statusMessage = `Vault decrypted directly inside daemon RAM (zero plaintext returned to browser).`;
        liveOp.activeTab = 'matrix';
      } else {
        liveOp.errorMessage = json.error_code || 'VAULT_DECRYPT_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'VAULT_FILE_PARSE_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 2: Derive Multi-Chain Matrix
  root.querySelector('#btn-live-op-derive')?.addEventListener('click', async () => {
    liveOp.selectedProfiles = [...root.querySelectorAll('.live-op-profile-chk:checked')].map((el) => el.value);
    liveOp.accountIndex = Number(root.querySelector('#live-op-account')?.value || 0);
    liveOp.branchIndex = Number(root.querySelector('#live-op-branch')?.value || 0);
    liveOp.startIndex = Number(root.querySelector('#live-op-start')?.value || 0);
    liveOp.count = Number(root.querySelector('#live-op-count')?.value || 10);
    liveOp.extraIndicesText = root.querySelector('#live-op-extra-indices')?.value || '';
    liveOp.customPathsText = root.querySelector('#live-op-custom-paths')?.value || '';
    liveOp.customSolMint = root.querySelector('#live-op-custom-mint')?.value?.trim() || '';

    const extraIndices = liveOp.extraIndicesText.split(/[,\s]+/).map((s) => Number(s.trim())).filter((n) => Number.isSafeInteger(n) && n >= 0);
    const customPaths = liveOp.customPathsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const solanaMints = [
      { symbol: 'WIF', mint: liveOp.canonicalSolanaMints.WIF },
      { symbol: 'USDC', mint: liveOp.canonicalSolanaMints.USDC },
    ];
    if (liveOp.customSolMint) solanaMints.push({ symbol: 'CUSTOM', mint: liveOp.customSolMint });

    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/derive-matrix', {
        profile_ids: liveOp.selectedProfiles,
        account: liveOp.accountIndex,
        branch: liveOp.branchIndex,
        start_index: liveOp.startIndex,
        count: liveOp.count,
        extra_indices: extraIndices,
        custom_paths: customPaths,
        solana_mints: solanaMints,
      });
      if (status === 200 && json.ok) {
        liveOp.matrixResult = json.data;
        liveOp.statusMessage = `Derived ${json.data.unique_identifier_count} unique multi-chain addresses (${json.data.multi_profile_collisions} profile collisions).`;
      } else {
        liveOp.errorMessage = json.error_code || 'DERIVE_MATRIX_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'DERIVE_MATRIX_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 2 -> Pipe addresses into Tab 3 Scanner
  root.querySelector('#btn-live-op-pipe-scanner')?.addEventListener('click', () => {
    const ids = liveOp.matrixResult?.identifiers || [];
    liveOp.scanEvmAddressesText = ids.filter((x) => x.family === 'EVM').map((x) => x.address).join('\n');
    liveOp.scanBtcAddressesText = ids.filter((x) => x.family === 'BTC').map((x) => x.address).join('\n');
    liveOp.scanSolAddressesText = ids.filter((x) => x.family === 'SOL').map((x) => x.address).join('\n');
    liveOp.activeTab = 'scanner';
    liveOp.statusMessage = 'Piped derived EVM, Bitcoin, and Solana addresses into Live Scanner.';
    rerender();
  });

  // Tab 2 -> Send single row to Tab 4 Signer
  root.querySelectorAll('.btn-live-send-signer').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fam = btn.getAttribute('data-family');
      const addr = btn.getAttribute('data-addr') || '';
      const src = btn.getAttribute('data-source') || 'MNEMONIC';
      const pth = btn.getAttribute('data-path') || '';
      const plbl = btn.getAttribute('data-passlabel') || 'EMPTY_PASSPHRASE';
      if (fam === 'SOL') {
        liveOp.solSignPath = pth || "m/44'/501'/0'/0'";
      } else {
        liveOp.signerSource = src;
        if (pth) liveOp.signerPath = pth;
        liveOp.signerPassLabel = plbl;
        liveOp.signerExpectedFrom = addr;
      }
      liveOp.activeTab = 'signer';
      liveOp.statusMessage = `Selected ${addr} (${src}${pth ? ` · ${pth}` : ''}) in Signer.`;
      rerender();
    });
  });

  // Tab 3: Inspect Contract
  root.querySelector('#btn-live-op-inspect-contract')?.addEventListener('click', async () => {
    liveOp.contractRpcPreset = root.querySelector('#live-op-contract-rpc-preset')?.value || 'ethereum';
    liveOp.contractCustomRpc = root.querySelector('#live-op-contract-custom-rpc')?.value?.trim() || '';
    liveOp.contractAddress = root.querySelector('#live-op-contract-addr')?.value?.trim() || '';
    const rpcUrl = resolveRpcUrl(liveOp, liveOp.contractRpcPreset, liveOp.contractCustomRpc);
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/contract/inspect', {
        rpc_url: rpcUrl,
        contract_address: liveOp.contractAddress,
      });
      if (status === 200 && json.ok) {
        liveOp.contractAuditResult = json.data;
        liveOp.statusMessage = `Inspected contract ${liveOp.contractAddress}.`;
      } else {
        liveOp.errorMessage = json.error_code || 'CONTRACT_INSPECT_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'CONTRACT_INSPECT_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 3: Inspect ENS
  root.querySelector('#btn-live-op-inspect-ens')?.addEventListener('click', async () => {
    liveOp.ensName = root.querySelector('#live-op-ens-name')?.value?.trim() || '';
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/ens/inspect', {
        ens_name: liveOp.ensName,
      });
      if (status === 200 && json.ok) {
        liveOp.ensAuditResult = json.data;
        liveOp.statusMessage = `Inspected ENS ${liveOp.ensName}.`;
      } else {
        liveOp.errorMessage = json.error_code || 'ENS_INSPECT_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'ENS_INSPECT_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 3: Multi-Chain Harvest
  root.querySelector('#btn-live-op-run-harvest')?.addEventListener('click', async () => {
    liveOp.scanEvmNetworks = [...root.querySelectorAll('.live-op-scan-net-chk:checked')].map((el) => el.value);
    liveOp.scanCustomEvmRpc = root.querySelector('#live-op-scan-custom-rpc')?.value?.trim() || '';
    liveOp.scanCustomChainId = root.querySelector('#live-op-scan-custom-cid')?.value?.trim() || '1';
    liveOp.scanTokenContractsText = root.querySelector('#live-op-scan-tokens')?.value || '';
    liveOp.scanBtcEnabled = Boolean(root.querySelector('#live-op-scan-btc-chk')?.checked);
    liveOp.scanSolEnabled = Boolean(root.querySelector('#live-op-scan-sol-chk')?.checked);
    liveOp.scanEvmAddressesText = root.querySelector('#live-op-scan-evm-addrs')?.value || '';
    liveOp.scanBtcAddressesText = root.querySelector('#live-op-scan-btc-addrs')?.value || '';
    liveOp.scanSolAddressesText = root.querySelector('#live-op-scan-sol-addrs')?.value || '';

    const evmTargets = liveOp.scanEvmNetworks
      .map((k) => liveOp.rpcPresets?.[k])
      .filter(Boolean)
      .map((p) => ({ rpc_url: p.rpcUrl, chain_id: p.chainId }));
    if (liveOp.scanCustomEvmRpc) {
      evmTargets.push({ rpc_url: liveOp.scanCustomEvmRpc, chain_id: Number(liveOp.scanCustomChainId || 1) });
    }
    const splitLines = (t) => String(t || '').split(/[\r\n,\s]+/).map((s) => s.trim()).filter(Boolean);

    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/chain/harvest', {
        evm_targets: evmTargets,
        evm_addresses: splitLines(liveOp.scanEvmAddressesText),
        token_contracts: splitLines(liveOp.scanTokenContractsText),
        btc_addresses: splitLines(liveOp.scanBtcAddressesText),
        sol_addresses: splitLines(liveOp.scanSolAddressesText),
        scan_btc: liveOp.scanBtcEnabled,
        scan_sol: liveOp.scanSolEnabled,
        matrix: liveOp.matrixResult,
        contract_audits: liveOp.contractAuditResult ? [liveOp.contractAuditResult] : [],
        ens_audits: liveOp.ensAuditResult ? [liveOp.ensAuditResult] : [],
        clues_note: liveOp.cluesNote,
      });
      if (status === 200 && json.ok) {
        liveOp.harvestResult = json.data;
        liveOp.statusMessage = `Multi-chain harvest complete: ${json.data.synthesis.active_address_hits_count} active hit(s) found.`;
      } else {
        liveOp.errorMessage = json.error_code || 'HARVEST_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'HARVEST_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  // Tab 4 helpers to read form state
  function readSignerForm() {
    liveOp.signerSource = root.querySelector('#live-op-signer-source')?.value || 'MNEMONIC';
    liveOp.signerPassLabel = root.querySelector('#live-op-signer-pass-label')?.value || 'EMPTY_PASSPHRASE';
    liveOp.signerPath = root.querySelector('#live-op-signer-path')?.value?.trim() || "m/44'/60'/0'/0/0";
    liveOp.signerExpectedFrom = root.querySelector('#live-op-signer-from')?.value?.trim() || '';
    liveOp.txRpcPreset = root.querySelector('#live-op-tx-rpc-preset')?.value || 'anvil';
    liveOp.txCustomRpc = root.querySelector('#live-op-tx-custom-rpc')?.value?.trim() || '';
    liveOp.txPreset = root.querySelector('#live-op-tx-preset')?.value || 'erc20_approve_zero';
    liveOp.txTo = root.querySelector('#live-op-tx-to')?.value?.trim() || '';
    liveOp.txSpender = root.querySelector('#live-op-tx-spender')?.value?.trim() || '';
    liveOp.txFromArg = root.querySelector('#live-op-tx-from-arg')?.value?.trim() || '';
    const amt = root.querySelector('#live-op-tx-amount')?.value?.trim() || '0';
    if (liveOp.txPreset === 'eth_transfer') liveOp.txValueWei = amt;
    else liveOp.txAmountRaw = amt;
    liveOp.txDataHex = root.querySelector('#live-op-tx-data')?.value?.trim() || '0x';
    liveOp.txType = root.querySelector('#live-op-tx-type')?.value || '2';
    liveOp.txChainId = root.querySelector('#live-op-tx-chainid')?.value?.trim() || '1';
    liveOp.txNonce = root.querySelector('#live-op-tx-nonce')?.value?.trim() || '0';
    liveOp.txGasLimit = root.querySelector('#live-op-tx-gas')?.value?.trim() || '100000';
    liveOp.txMaxPriorityFeeWei = root.querySelector('#live-op-tx-prio')?.value?.trim() || '1500000000';
    liveOp.txMaxFeeWei = root.querySelector('#live-op-tx-maxfee')?.value?.trim() || '30000000000';
    liveOp.txGasPriceWei = liveOp.txMaxFeeWei;
  }

  async function encodePresetCalldata() {
    readSignerForm();
    if (liveOp.txPreset === 'eth_transfer' || liveOp.txPreset === 'custom_calldata') {
      if (liveOp.txPreset === 'eth_transfer') liveOp.txDataHex = '0x';
      return true;
    }
    let fn = 'approve';
    let args = {};
    if (liveOp.txPreset === 'erc20_approve_zero') {
      fn = 'approve';
      args = { spender: liveOp.txSpender, amount: '0' };
    } else if (liveOp.txPreset === 'erc20_approve') {
      fn = 'approve';
      args = { spender: liveOp.txSpender, amount: liveOp.txAmountRaw || '0' };
    } else if (liveOp.txPreset === 'erc20_transfer') {
      fn = 'transfer';
      args = { to: liveOp.txSpender, amount: liveOp.txAmountRaw || '0' };
    } else if (liveOp.txPreset === 'erc20_transferFrom') {
      fn = 'transferFrom';
      args = { from: liveOp.txFromArg, to: liveOp.txSpender, amount: liveOp.txAmountRaw || '0' };
    }
    const { status, json } = await localApi(liveOp, 'POST', '/local-api/evm/encode-erc20', { fn, args });
    if (status === 200 && json.ok) {
      liveOp.txDataHex = json.data.calldata;
      return true;
    }
    liveOp.errorMessage = json.error_code || 'CALLDATA_ENCODE_FAILED';
    return false;
  }

  root.querySelector('#btn-live-op-encode-calldata')?.addEventListener('click', async () => {
    liveOp.errorMessage = '';
    const ok = await encodePresetCalldata();
    if (ok) liveOp.statusMessage = `Encoded calldata: ${liveOp.txDataHex.slice(0, 26)}...`;
    rerender();
  });

  root.querySelector('#btn-live-op-simulate')?.addEventListener('click', async () => {
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const ok = await encodePresetCalldata();
      if (!ok) return;
      const rpcUrl = resolveRpcUrl(liveOp, liveOp.txRpcPreset, liveOp.txCustomRpc);
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/evm/simulate', {
        rpc_url: rpcUrl,
        from: liveOp.signerExpectedFrom,
        to: liveOp.txTo,
        data: liveOp.txDataHex,
        value_wei: liveOp.txPreset === 'eth_transfer' ? liveOp.txValueWei : '0',
      });
      if (status === 200 && json.ok) {
        liveOp.simResult = json.data;
        if (json.data.chain_id != null) liveOp.txChainId = String(json.data.chain_id);
        if (json.data.nonce_pending != null) liveOp.txNonce = String(json.data.nonce_pending);
        if (json.data.estimated_gas != null) liveOp.txGasLimit = String(Math.ceil(Number(json.data.estimated_gas) * 1.2));
        if (json.data.gas_price_wei != null) liveOp.txMaxFeeWei = String(json.data.gas_price_wei);
        liveOp.statusMessage = json.data.call_succeeded
          ? `eth_call succeeded (estimated gas: ${json.data.estimated_gas || 'n/a'}).`
          : `eth_call reverted: ${json.data.decoded_revert?.message || json.data.decoded_revert?.kind || 'reverted'}`;
      } else {
        liveOp.errorMessage = json.error_code || 'SIMULATE_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'SIMULATE_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  root.querySelector('#btn-live-op-sign-tx')?.addEventListener('click', async () => {
    liveOp.busy = true;
    liveOp.errorMessage = '';
    liveOp.broadcastConfirmed = false;
    liveOp.broadcastResult = null;
    rerender();
    try {
      const ok = await encodePresetCalldata();
      if (!ok) return;
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
        kind: 'transaction',
        key_selector: {
          source: liveOp.signerSource,
          path: liveOp.signerPath,
          passphrase_label: liveOp.signerPassLabel,
        },
        expected_from: liveOp.signerExpectedFrom || null,
        tx: {
          type: Number(liveOp.txType),
          chainId: Number(liveOp.txChainId),
          nonce: Number(liveOp.txNonce),
          gasLimit: liveOp.txGasLimit,
          maxPriorityFeePerGas: liveOp.txMaxPriorityFeeWei,
          maxFeePerGas: liveOp.txMaxFeeWei,
          gasPrice: liveOp.txMaxFeeWei,
          to: liveOp.txTo,
          value: liveOp.txPreset === 'eth_transfer' ? liveOp.txValueWei : '0',
          data: liveOp.txDataHex,
        },
      });
      if (status === 200 && json.ok) {
        liveOp.signedTxResult = json.data;
        liveOp.statusMessage = `Signed locally in isolated daemon (txHash=${json.data.txHash.slice(0, 18)}...). Review before Step 3 broadcast.`;
      } else {
        liveOp.errorMessage = json.error_code || 'SIGN_TX_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'SIGN_TX_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  root.querySelector('#live-op-confirm-broadcast')?.addEventListener('change', (ev) => {
    liveOp.broadcastConfirmed = Boolean(ev.target.checked);
    rerender();
  });

  root.querySelector('#btn-live-op-broadcast')?.addEventListener('click', async () => {
    if (!liveOp.broadcastConfirmed || !liveOp.signedTxResult?.rawTransactionHex) return;
    const rpcUrl = resolveRpcUrl(liveOp, liveOp.txRpcPreset, liveOp.txCustomRpc);
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/evm/broadcast', {
        operator_confirmed_broadcast: true,
        rpc_url: rpcUrl,
        raw_transaction_hex: liveOp.signedTxResult.rawTransactionHex,
      });
      if (status === 200 && json.ok) {
        liveOp.broadcastResult = json.data;
        liveOp.broadcastConfirmed = false;
        liveOp.statusMessage = `Broadcast accepted by RPC! txHash=${json.data.tx_hash}`;
      } else {
        liveOp.errorMessage = json.error_code || 'BROADCAST_FAILED';
      }
    } catch (err) {
      liveOp.errorMessage = err?.message || 'BROADCAST_ERROR';
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  root.querySelector('#btn-live-op-sign-msg')?.addEventListener('click', async () => {
    readSignerForm();
    liveOp.personalMessageText = root.querySelector('#live-op-personal-msg')?.value || '';
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/evm/sign', {
        kind: 'personal_message',
        key_selector: {
          source: liveOp.signerSource,
          path: liveOp.signerPath,
          passphrase_label: liveOp.signerPassLabel,
        },
        expected_from: liveOp.signerExpectedFrom || null,
        message: liveOp.personalMessageText,
      });
      if (status === 200 && json.ok) {
        liveOp.personalMessageSigResult = json.data;
        liveOp.statusMessage = `Signed EIP-191 personal message for ${json.data.signer}.`;
      } else {
        liveOp.errorMessage = json.error_code || 'SIGN_MSG_FAILED';
      }
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });

  root.querySelector('#btn-live-op-sign-sol')?.addEventListener('click', async () => {
    liveOp.solSignPath = root.querySelector('#live-op-sol-path')?.value?.trim() || "m/44'/501'/0'/0'";
    liveOp.solSignMessageHex = root.querySelector('#live-op-sol-msg-hex')?.value?.trim() || '';
    liveOp.busy = true;
    liveOp.errorMessage = '';
    rerender();
    try {
      const { status, json } = await localApi(liveOp, 'POST', '/local-api/solana/sign', {
        key_selector: {
          path: liveOp.solSignPath,
          passphrase_label: liveOp.signerPassLabel,
        },
        message_hex: liveOp.solSignMessageHex,
      });
      if (status === 200 && json.ok) {
        liveOp.solSignResult = json.data;
        liveOp.statusMessage = `Signed Solana Ed25519 bytes for ${json.data.signer}.`;
      } else {
        liveOp.errorMessage = json.error_code || 'SIGN_SOL_FAILED';
      }
    } finally {
      liveOp.busy = false;
      rerender();
    }
  });
}
