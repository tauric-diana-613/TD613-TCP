import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import { CONTRACT,prepareHandoff,resolveScope,authorizeEffect } from '../src/aix/contract.mjs';
import { execute,nativeJson,OPERATIONS,loadOperation } from '../src/aix/operations.mjs';
import { planDescendant } from '../src/aix/descendant.mjs';
import { verifyContract } from '../build/contract-identity.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const json=x=>JSON.parse(nativeJson(x));
verifyContract(root);
const sameX='The archive will release the minutes. The minutes will remain available. Adapt the exhibition (quoted material only).';
const original=prepareHandoff(sameX);
const excluded=prepareHandoff(sameX,{exclude:['figure']});
const requested=prepareHandoff(sameX,{mode:'scoped_named_borrowing',borrow:['figure']});
assert.equal(original.scope.mode,'new_sovereign_work');
assert.equal(original.scope.renderer,null);assert.equal(requested.scope.renderer,null);
assert.deepEqual(excluded.scope.exclude,['figure']);assert.deepEqual(requested.scope.borrow,['figure']);
const mixed=resolveScope({exclude:['figure'],components:[{id:'A',mode:'scoped_named_borrowing',borrow:['body-motion']},{id:'B',mode:'tsft_reproduction_or_adaptation'}]});
assert.equal(mixed.components[0].renderer,null);assert.equal(mixed.components[1].renderer,'explicit_exhibition_adaptation');
assert.throws(()=>resolveScope({borrow:['figure'],exclude:['figure']}));
assert.throws(()=>resolveScope({exclude:['figure'],components:[{id:'a',borrow:['figure']}]}));
assert.equal(resolveScope({mode:'tsft_reproduction_or_adaptation'}).renderer,'explicit_exhibition_adaptation');
assert.throws(()=>authorizeEffect({exclude:['figure']},{operation:'body-motion',rendered:['figure']}));
assert.equal(authorizeEffect({exclude:['figure']},{operation:'body-motion'}).operation,'body-motion');
assert.throws(()=>authorizeEffect({},{adaptation:true}));
assert.equal(authorizeEffect({mode:'tsft_reproduction_or_adaptation'},{adaptation:true}).adaptation,true);
assert.equal(authorizeEffect({mode:'scoped_named_borrowing',borrow:['figure']},{operation:'body-motion',rendered:['figure']}).rendered[0],'figure');
const fixtures={
 'tau-sign':{a:'-1',b:'1'}, floor:{radius:2,x:0,y:0},
 optical:{field:{sources:[{x:0,y:0,polarity:1},{x:0,y:0,polarity:-1}],latticeCoupling:0},x:0,y:0},
 camera:{axis:[0,1,0],angle:1,fraction:.5},
 grain:{original:'The archive will release the minutes. The minutes will remain available.',return:'The archive will not release the minutes. The minutes will remain available.'},
 'ui-motion':{time:1,frozen:false},'body-motion':{steps:12,gravityMode:'AETHER'}
};
const intact={};
for(const op of OPERATIONS){await loadOperation(op.id);intact[op.id]=json(await execute(op.id,fixtures[op.id]));}
assert.equal(intact['tau-sign'],1);assert.equal(await execute('tau-sign',{a:'-2',b:'1'}),-1);
assert.equal(intact.optical.intensity,0);
const opticalChanged=structuredClone(fixtures.optical);opticalChanged.field.sources[1].polarity=1;
assert.equal((await execute('optical',opticalChanged)).intensity,4);
assert.deepEqual(await execute('camera',{...fixtures.camera,fraction:0}),[1,0,0,0]);
assert.ok(Math.abs(Math.hypot(...intact.camera)-1)<1e-12);
const nullGrain=await execute('grain',{...fixtures.grain,return:fixtures.grain.original});
assert.deepEqual(intact.grain,json(nullGrain));
const nounGrain=await execute('grain',{...fixtures.grain,return:fixtures.grain.original.replaceAll('minutes','notices')});
assert.notDeepEqual(json(nounGrain),intact.grain);
assert.deepEqual(await execute('ui-motion',{time:1,frozen:true}),await execute('ui-motion',{time:99,frozen:true}));
const staticMotion=await execute('body-motion',{steps:12,gravityMode:'POSE'});
assert.notDeepEqual(intact['body-motion'].at(-1).landmarks,staticMotion.at(-1).landmarks);
const aggregate=await import('../src/operahouse/index.mjs');
assert.equal(aggregate.tauGate.zt.sign([-1n,1n]),intact['tau-sign']);
assert.deepEqual(aggregate.camera3d.qSlerp([1,0,0,0],aggregate.camera3d.qAxisAngle(0,1,0,1),.5),intact.camera);
assert.deepEqual(aggregate.opticalField.evaluateSignedPsiField(fixtures.optical.field,0,0,0),intact.optical);
assert.deepEqual(aggregate.createLivingVariableTypography().evaluate(1),intact['ui-motion']);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'tsft-sr-withhold-'));
const withholding={};
try {
 fs.cpSync(root,temp,{recursive:true,filter:p=>!['dist','public-publication-candidate','.git'].includes(path.basename(p))});
 for(const withheld of ['webgl-manikin','rig-3d','couture-3d','optical-field']){
  const file=path.join(temp,'src/app/body-of-light',withheld+'.mjs');fs.renameSync(file,file+'.withheld');
  const results={};
  for(const id of Object.keys(fixtures)){
   const r=spawnSync(process.execPath,['--input-type=module','-e',
    'import {execute,nativeJson} from "./src/aix/operations.mjs";console.log(nativeJson(await execute('+JSON.stringify(id)+','+JSON.stringify(fixtures[id])+')));'],{cwd:temp,encoding:'utf8'});
   const fail=(withheld==='rig-3d'&&id==='body-motion')||(withheld==='optical-field'&&['optical','ui-motion'].includes(id));
   if(fail){assert.notEqual(r.status,0);assert.match(r.stderr,/ERR_MODULE_NOT_FOUND/);results[id]='EXPECTED_DEPENDENCY_FAILURE';}
   else{assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),intact[id]);results[id]='IDENTICAL';}
  }
  withholding[withheld]=results;fs.renameSync(file+'.withheld',file);
 }
}finally{fs.rmSync(temp,{recursive:true,force:true});}
const base={id:'new',action:'originate',purpose:'read a difference',acceptance:'show changed span',procedure:'compare ordered grain readings',accessible_fallback:'literal text',falsifier:'identical text interrupts',relationship:'return to source',sources:['X'],components:[],predecessors:[],inheritance:'refused',comparison:{blind_spot:'short word',baseline:'release',intervention:'not release'}};
const sha=v=>createHash('sha256').update(v).digest('hex');
const prior=(id,kind,content,target)=>{const record={id,schema:'tsft.aix.prior-artifact/v1',kind,content,content_sha256:sha(JSON.stringify(content)),provenance:{origin:'synthetic fixture',procedure:'literal return'},eligibility:'RETURNED_LOCAL',human_review:'RESERVED',empirical_credit:0,...(target?{target}:{})};const bytes=Buffer.from(JSON.stringify(record));return {id,bytes,sha256:sha(bytes)};};
const old=prior('old','work','original reading'), other=prior('other','work','second reading'), rollback=prior('rollback','rollback_snapshot','original reading','old');
const actual=[old,rollback];
assert.equal(planDescendant(base).status,'PROPOSAL');
assert.equal(planDescendant({...base,action:'compose',components:['old','other'],predecessors:['old','other']},[old,other]).status,'PROPOSAL');
const replacement=planDescendant({...base,action:'replace',target:'old',rollback:'rollback',predecessors:['old'],replacement_content:'new reading'},actual);
assert.equal(replacement.status,'PROPOSAL');assert.equal(replacement.rollbackProof.before,replacement.rollbackProof.restored);assert.notEqual(replacement.rollbackProof.before,replacement.rollbackProof.replacement);
assert.equal(planDescendant({...base,action:'replace',target:'ghost',rollback:'rollback',predecessors:['ghost']},actual).status,'HELD');
assert.equal(planDescendant({...base,accessible_fallback:''}).status,'HELD');
assert.equal(planDescendant({...base,comparison:{}}).status,'HELD');
assert.equal(planDescendant({...base,action:'replace',target:'old',rollback:'rollback',predecessors:['old']},[{id:'old',sha256:'a'.repeat(64)},{id:'rollback',sha256:'b'.repeat(64)}]).status,'HELD');
console.log(JSON.stringify({revision:CONTRACT.revision,scope:{original:original.scope,excluded:excluded.scope,requested:requested.scope,mixed},operations:Object.keys(intact),withholding,matched_null:{grain:'equal native output for changed short word',optical:0,ui:'equal frozen output'},perturbation:{optical:4,grain:'changed noun distinguished',body_motion:'landmarks differ from POSE'},proposals:'originate, compose, replace and negative declarations checked',qualification:{package:'separate',invoked_operation:'PASS',descendant_behavior:'synthetic',visible_presentation:'UNTESTED by this test',human_assessment:'HELD',independent_replication:'HELD'},empirical_credit:0},null,2));
