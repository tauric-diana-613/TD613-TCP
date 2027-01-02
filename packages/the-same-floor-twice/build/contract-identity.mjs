import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { CONTRACT } from '../src/aix/contract.mjs';
import { OPERATIONS,loadOperation } from '../src/aix/operations.mjs';
const sha = v=>crypto.createHash('sha256').update(v).digest('hex');
export function contractIdentity(root) {
  return {revision:CONTRACT.revision, base_commit:CONTRACT.base_commit, authority:CONTRACT.authority,
    authority_sha256:sha(fs.readFileSync(path.join(root,CONTRACT.authority))),
    contract_sha256:sha(fs.readFileSync(path.join(root,'src/aix/contract.mjs'))),
    annex_sha256:sha(fs.readFileSync(path.join(root,CONTRACT.technical_annex))),
    default_mode:CONTRACT.default_mode, acquisition:CONTRACT.acquisition, invocation:CONTRACT.invocation,
    human_review:'RESERVED',empirical_credit:0};
}
export function verifyContract(root) {
  const expected=contractIdentity(root);
  const m=JSON.parse(fs.readFileSync(path.join(root,'CAPABILITY_MANIFEST.json'),'utf8'));
  assert.deepEqual(m.work.aix_contract,expected,'Contradictory contract summary');
  assert.equal(m.work.commission_modes.default,CONTRACT.default_mode);
  assert.equal(m.work.empirical_credit,0);
  assert.equal(m.work.edition,'v6.2.0');
  assert.equal(m.work.candidate_status,'CANDIDATE_UNPUBLISHED');
  assert.equal(m.work.human_review,'RESERVED');
  function claims(v){if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(k==='empirical_credit')assert.equal(x,0);if(k==='human_review')assert.equal(x,'RESERVED');claims(x);}}
  claims(m);
  const start=fs.readFileSync(path.join(root,'START_HERE.md'),'utf8');
  assert.ok(start.includes(CONTRACT.acquisition)&&start.includes(CONTRACT.invocation),'Missing positive entry policy');
  assert.equal(m.work.independent_source_entry,'src/aix/operations.mjs');
  assert.deepEqual(m.operation_index,OPERATIONS);
  return expected;
}
export async function regenerateContract(root) {
  for(const op of OPERATIONS)await loadOperation(op.id);
  const p=path.join(root,'CAPABILITY_MANIFEST.json');
  const m=JSON.parse(fs.readFileSync(p,'utf8'));
  m.work.aix_contract=contractIdentity(root);
  m.work.candidate_status='CANDIDATE_UNPUBLISHED';
  m.work.human_review='RESERVED';
  m.work.source_entry='src/aix/operations.mjs';
  m.work.independent_source_entry='src/aix/operations.mjs';
  m.work.compatibility_entry='src/operahouse/index.mjs';
  m.work.commission_modes.default=CONTRACT.default_mode;
  m.work.commission_modes.new_sovereign_work.entry='src/aix/operations.mjs';
  m.work.commission_modes.new_sovereign_work.note=CONTRACT.acquisition;
  m.work.commission_modes.scoped_named_borrowing.entry='src/aix/operations.mjs';
  m.work.aix_cli='node build/aix.mjs discover';
  m.operation_index=OPERATIONS;
  const startPath=path.join(root,'START_HERE.md');
  const start=fs.readFileSync(startPath,'utf8');
  const header='# The Same Floor Twice · V6.2.0 · AIx Companion\n\n<!-- Generated entry policy: see src/aix/contract.mjs -->\n**'+CONTRACT.acquisition+'**\n\n'+CONTRACT.invocation+'\n\nRead [AIx Constitution (draft)](AIx_Constitution_v1_DRAFT.md), with [technical annex](AIX_COLLABORATOR_CHARTER.md). Candidate '+CONTRACT.revision+'; human ratification reserved.\n\n';
  fs.writeFileSync(startPath,header+start.slice(start.indexOf('## Start making locally')));
  fs.writeFileSync(p,JSON.stringify(m,null,2)+'\n');
}
