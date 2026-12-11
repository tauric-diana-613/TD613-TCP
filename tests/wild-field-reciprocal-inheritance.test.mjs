import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as v from '../app/engine/wild-field/instrumental-inheritance.mjs';
import * as vi from '../app/engine/wild-field/intellectual-commons.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const b=Buffer.from('{"factor":3}');
const gitBlob=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const commons=vi.openCommons({schema:'td613.wild-field.commons/v1',sources:[{id:'fixture:scale',title:'Scale transformation',verification:'SYNTHETIC'}],occurrences:[{id:'o',sourceId:'fixture:scale',collection:'c',constellation:1}],collections:[{id:'c',gitBlob}]});
const artifact=Buffer.from('synthetic multiplier');
const registry=v.instrumentRegistry([{id:'fixture:operator',edition:'1',artifactSha256:sha(artifact),capabilities:['multiply'],dependencies:[],scope:'synthetic',topics:['scale']}]);
const host={authorize:()=>true,dependenciesReady:()=>true,invokeVerified:(_,x)=>({value:x.value*x.factor})};
test('RECIP-01 intellectual retrieval changes an explicitly authorized instrument input; inverse proposal remains optional',async()=>{
  const d=commons.discover('scale'); assert.equal(d[0].id,'fixture:scale');
  const h=await vi.hydrateOccurrence(commons,'o',{authorize:()=>true,resolve:()=>b}); assert.equal(h.status,'RETRIEVED');assert.equal(h.executionAuthority,false);assert.equal(h.examined,false);
  assert.equal(registry.discover('scale')[0].id,'fixture:operator');
  const run=input=>v.callInstrument({registry,key:'fixture:operator@1',capability:'multiply',input,artifactBytes:artifact,host});
  const control=await run({value:2,factor:1}); const changed=await run({value:2,factor:JSON.parse(h.content).factor});
  assert.equal(control.output.value,2);assert.equal(changed.output.value,6);assert.notEqual(control.outputSha256,changed.outputSha256);
  const encounter=vi.recordEncounter({sourceId:h.sourceId,phase:'EARLY',action:'CONSULTED',choiceOpen:true,evidenceSha256:h.selectionSha256});assert.equal(encounter.consequentialEffect,'NOT_INFERRED');
  const p=vi.proposeCrosswalk({from:'fixture:operator@1',to:h.sourceId,type:'CONCEPTUAL_AFFINITY',description:'What changes under another scale?',evidence:[changed.outputSha256,h.selectionSha256]});assert.equal(p.status,'PROPOSED');assert.equal(p.canonicalAuthority,false);
});
test('RECIP-02 optional refusal and retrieval cannot authorize execution',async()=>{
  const h=await vi.hydrateOccurrence(commons,'o',{authorize:()=>false,resolve:()=>{throw Error('must not resolve')}});assert.equal(h.status,'HELD');
  const r=await v.callInstrument({registry,key:'fixture:operator@1',capability:'multiply',input:{value:2,factor:3},artifactBytes:artifact,host:{authorize:()=>false,invokeVerified:()=>{throw Error('must not invoke')}}});assert.equal(r.reason,'NO_HOST_AUTHORIZATION');
});
