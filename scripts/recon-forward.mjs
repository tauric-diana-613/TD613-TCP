// Public inputs from the recovered test driver. Read no vault, solver result or private key.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {port} from '../app/engine/recon-salon-v3/bell-archive/epoch.js'
const [stage,kit]=process.argv.slice(2)
const text=(...p)=>readFileSync(join(stage,...p),'utf8')
const path=join(stage,'keys','trusted_keys.json')
const records=[]
for(const [dir,id,stamp] of [['famA','A-01','2026-12-13'],['famB-standalone-external','B-EXT','famB'],['famC-soq','C-SOQ','famC'],['famC1-obs03','C1-OBS03','famC1']]){
 const trust={keys:text('keys','trusted_keys.json'),id:'V11-DISPOSABLE-'+id,anchor:'epoch:EPOCH-01|disposable-test:'+stamp,custodian:'V11_CUST',reader:'V11_APER'}
 const admitted=text(dir,'02.json'),portable=text(dir,'02-port.json')
 const model=await port({admitted,portable},trust)
 const returned=join(stage,dir,'return')
 mkdirSync(returned)
 for(const [file,s] of Object.entries(model.raw))writeFileSync(join(returned,file),s)
 assert.equal(model.raw.admitted,admitted);assert.equal(model.raw.portable,portable)
 const checked=JSON.parse(execFileSync(process.execPath,[join(kit,'tools/recon-salon-harness.v1.1.mjs'),'verify-admission','--standalone-bundle',join(kit,'frozen-custody-runtime'),'--trusted-keys',path,'--expected-challenge',trust.id,'--expected-epoch','EPOCH-01','--portable',join(returned,'portable'),'--admitted-packet',join(returned,'admitted')],{encoding:'utf8'}))
 const sub=JSON.parse(portable)
 sub.admitted_packet.observation_Z={ground_truth:'contaminated'}
 await assert.rejects(port({admitted,portable:JSON.stringify(sub)},trust))
 records.push({id:model.id,bytes:model.bytes,checked,blindCredit:0})
}
console.log(JSON.stringify(records,null,2))
