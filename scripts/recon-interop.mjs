// Synthetic round trip with the unmodified, digest-pinned kit. No private key or vault in returns.
import {execFileSync} from 'node:child_process'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [kit,d]=process.argv.slice(2).map(p=>resolve(p))
mkdirSync(d,{recursive:true,mode:0o700})
const tool=join(kit,'tools/recon-salon-harness.v1.1.mjs')
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
assert.equal(digest(read(tool)),'200ed325827c9f0b63608613c2411ef6238a933326b82a722d75164fe6c2abb4')
function run(command,args){
  const flags=Object.entries(args).flatMap(([k,v])=>['--'+k,v])
  return JSON.parse(execFileSync(process.execPath,[tool,command,'--standalone-bundle',join(kit,'frozen-custody-runtime'),...flags],{cwd:d,encoding:'utf8',stdio:'pipe'}))
}
const get=n=>read(join(d,n+'.json'),'utf8'),put=(n,x)=>write(join(d,n+'.json'),JSON.stringify(x,null,2)+'\n')
const sample=name=>JSON.parse(read(join(kit,'examples',name+'.example.json')))
const spec=sample('family-B-author-spec'),obs=sample('family-B-observation')
const a=spec.custodian_collaborator,b=obs.aperture_controller,operator='EXAMPLE_OP_1'
const keys={}
for(const participant of [a,b,operator]){
  const entry=run('keygen',{participant,'out-dir':d})
  keys[participant]=JSON.parse(read(entry.public_path)).public_key_jwk
}
put('keys',keys)
spec.external_witness_anchor='disposable|clock:local-only'
spec.expected_operator_roster=[operator]
put('spec',spec);put('obs',obs)
const key=n=>n+'.PRIVATE_LOCAL_ONLY.json'
run('create-commit',{spec:'spec.json','custodian-key':key(a),'out-packet':'committed.json','out-vault':'vault.json'})
run('admit',{packet:'committed.json',observation:'obs.json','aperture-key':key(b),'out-packet':'admitted.json','out-portable':'portable.json'})
const flags={'admitted-packet':'admitted.json','trusted-keys':'keys.json','expected-challenge':spec.challenge_id,'expected-epoch':spec.epoch_id}
run('verify-admission',{...flags,portable:'portable.json'})
put('external',sample('external-submission'))
const convert=(src,dest)=>run('import-external-submission',{...flags,'submission-json':src+'.json','out-receipt':dest+'.json'})
convert('external','receipt')
const {port,submission}=await import('../app/engine/recon-salon-v3/bell-archive/epoch.js')
const raw={admitted:get('admitted'),portable:get('portable')}
const trust={keys:get('keys'),id:spec.challenge_id,custodian:a,reader:b,anchor:'epoch:EPOCH-01|'+spec.external_witness_anchor}
const bridge=await port(raw,trust)
const ids=['admitted','portable','external','receipt']
for(const id of ids){
  const bytes=bridge.raw[id]??(await submission(bridge,get(id))).raw
  write(join(d,'returned-'+id+'.json'),bytes)
  assert.equal(get(id),get('returned-'+id))
}
flags['admitted-packet']='returned-admitted.json'
run('verify-admission',{...flags,portable:'returned-portable.json'})
convert('returned-external','repeat')
assert.deepEqual(JSON.parse(get('receipt')),JSON.parse(get('repeat')))
const attacks=[
  [{...raw,portable:raw.portable.replace('compressor','device')},trust],
  [raw,{...trust,id:'other'}],
  [{...raw,admitted:raw.admitted.replace('EPOCH-01|','EPOCH-010|')},trust],
  [raw,{...trust,keys:JSON.stringify({...keys,[a]:keys[operator]})}],
  [{...raw,admitted:raw.admitted.replace('"state": "ADMITTED"','"state": "REVEALED"')},trust],
  [{...raw,portable:raw.portable.replace('observation/v1','observation/v2')},trust],
  [{...raw,admitted:raw.admitted+' '},{...trust,pinned:bridge.bytes}]
]
for(const x of attacks)await assert.rejects(port(...x))
put('shadow',{...JSON.parse(get('external')),admitted_evidence:{challenge_id:'DIFFERENT'}})
convert('shadow','shadow-receipt')
assert.equal(JSON.parse(get('shadow-receipt')).admitted_evidence.challenge_id,'DIFFERENT')
await assert.rejects(submission(bridge,get('shadow')))
await assert.rejects(submission(bridge,get('shadow-receipt')))
run('seal-submission',{packet:'returned-admitted.json',receipt:'returned-receipt.json',collaborator:operator,'operator-key':key(operator),'out-packet':'locked.json','out-opening':'opening.json'})
const disclosure={packet:'locked.json',receipt:'returned-receipt.json',opening:'opening.json',collaborator:operator,'out-packet':'disclosed.json'}
assert.throws(()=>run('disclose-submission',{...disclosure,'expected-operators':operator+',OTHER'}))
run('disclose-submission',{...disclosure,'expected-operators':operator})
run('reveal',{packet:'disclosed.json',vault:'vault.json','out-packet':'revealed.json'})
run('score-archive',{packet:'revealed.json',evaluator:a,family:'B','out-packet':'archived.json'})
const verify=run('verify',{packet:'archived.json','trusted-keys':'keys.json','require-archived':'true'})
console.log(JSON.stringify({model:bridge.adapter,contract:bridge.contract,id:bridge.id,anchor:bridge.anchor,files:Object.fromEntries(ids.map(id=>[id,digest(get(id))])),forward:'verified',backward:'verified',deliberateRejections:attacks.length+2,semantic:'identical receipt',override:'historical wrapper accepted changed challenge id in output metadata · rejected in bridge',state:JSON.parse(get('archived')).state,verify,blindCredit:0},null,2))
