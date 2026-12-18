// Ephemeral instructional chain with actual signed local state transitions.
// Deliberately not EVM bytecode or a public network.
const CHAIN = 'TD613-HMA-LOCAL-APPROVAL-1';
const MAX_AMOUNT = 1000000n;
const MAX_BLOCKS = 64;
const encoder = new TextEncoder();
const hex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
const encode = value => encoder.encode(JSON.stringify(value));
const digest = async (subtle, value) => hex(await subtle.digest('SHA-256', encode(value)));

function parseAmount(value) {
  if (typeof value !== 'string' || !/^(0|[1-9][0-9]{0,6})$/.test(value) || BigInt(value) > MAX_AMOUNT) {
    throw new Error('AMOUNT_OUT_OF_RANGE');
  }
  return value;
}

export async function createLocalApprovalChain() {
  const crypto = globalThis.crypto;
  if (!crypto?.subtle) throw new Error('LOCAL_CRYPTO_UNAVAILABLE');
  const { subtle } = crypto;
  const keys = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  const session = hex(crypto.getRandomValues(new Uint8Array(16)));
  const publicKey = hex(await subtle.exportKey('raw', keys.publicKey));
  const owner = await digest(subtle, publicKey);
  const contract = 'LOCAL_TOKEN';
  const spender = 'LOCAL_SPENDER';
  const genesis = await digest(subtle, [CHAIN, session, owner, contract, spender]);
  let allowance = '0';
  let head = genesis;
  const blocks = [];
  let queue = Promise.resolve();

  const snapshot = () => ({
    chain: CHAIN, session, owner, public_key: publicKey, contract, spender, allowance,
    block_height: blocks.length, head, genesis,
    receipts: blocks.map(block => ({ ...block, tx: { ...block.tx } })),
    protocol: 'TD613_LOCAL_INSTRUCTIONAL_CHAIN', external_network: false,
  });

  async function apply(rawAmount) {
    const amount = parseAmount(rawAmount);
    if (blocks.length >= MAX_BLOCKS) throw new Error('LOCAL_CHAIN_LIMIT_REACHED');
    const tx = { chain: CHAIN, session, owner, contract, spender,
      nonce: blocks.length, operation: 'approve', amount, previous: head };
    const body = encode(tx);
    const signature = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keys.privateKey, body);
    if (!(await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, keys.publicKey, signature, body))) {
      throw new Error('LOCAL_SIGNATURE_INVALID');
    }
    const block = { tx, signature: hex(signature), before: allowance, after: amount, height: blocks.length + 1 };
    const blockHash = await digest(subtle, block);
    const receipt = { ...block, block_hash: blockHash, signature_verified: true, status: 'COMMITTED_LOCAL' };
    allowance = amount;
    head = blockHash;
    blocks.push(receipt);
    return snapshot();
  }

  return Object.freeze({
    snapshot,
    approve(amount) {
      const task = queue.then(() => apply(amount));
      queue = task.catch(() => {});
      return task;
    },
    async verifyHistory() {
      let previous = genesis;
      let expectedAllowance = '0';
      for (let i = 0; i < blocks.length; i += 1) {
        const { tx, signature, before, after, height, block_hash } = blocks[i];
        const bytes = Uint8Array.from(signature.match(/../g), x => parseInt(x, 16));
        if (tx.chain !== CHAIN || tx.session !== session || tx.owner !== owner || tx.contract !== contract
          || tx.spender !== spender || tx.operation !== 'approve' || tx.nonce !== i || tx.previous !== previous
          || height !== i + 1 || before !== expectedAllowance || after !== tx.amount
          || !(await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, keys.publicKey, bytes, encode(tx)))
          || block_hash !== await digest(subtle, { tx, signature, before, after, height })) return false;
        expectedAllowance = after;
        previous = block_hash;
      }
      return previous === head && expectedAllowance === allowance;
    },
  });
}
