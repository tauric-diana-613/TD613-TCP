import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {CONTRACT,prepareHandoff,authorizeEffect,readScope,resolveScope} from '../src/aix/contract.mjs';
import {planDescendant} from '../src/aix/descendant.mjs';
import {domEl,clearEl} from '../src/app/safe-dom.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),temp=fs.mkdtempSync(path.join(os.tmpdir(),'sr2-regression-'));
const x='Synthetic ferry at 18:10.';
const raw={mode:'scoped_named_borrowing',borrow:['grain'],exclude:['body-motion','figure']},h=prepareHandoff(x,raw);
const input=path.join(temp,'input.json');fs.writeFileSync(input,JSON.stringify({steps:1,gravityMode:'POSE'}));
const put=(file,v)=>{const p=path.join(temp,file);fs.writeFileSync(p,JSON.stringify(v));return p;};
const run=(...args)=>spawnSync(process.execPath,['build/aix.mjs',...args],{cwd:root,encoding:'utf8'});
const success=r=>{assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
const reject=(r,reason)=>{assert.notEqual(r.status,0);assert.match(r.stderr,reason);assert.equal(r.stdout,'');};
try{
 for(const [label,scope] of [['raw',raw],['envelope',h],['resolved',h.scope]])reject(run('run','body-motion',input,put(label,scope)),/Excluded effect/);
 const direct=success(run('run','body-motion',input));assert.equal(direct.receipt.scope.mode,'new_sovereign_work');
 const figureOnly=prepareHandoff(x,{exclude:['figure']});
 const figFile=put('fig',figureOnly);
 const allowed=success(run('run','body-motion',input,figFile));assert.deepEqual(allowed.result,direct.result);assert.ok(allowed.receipt.scope_input_sha256);
 assert.equal(allowed.receipt.scope.transport,'versioned_handoff');assert.ok(!JSON.stringify(allowed.receipt).includes(x));
 for(const bad of [{exlude:['body-motion']},{schema:'unknown'},{...h,contract_revision:'SR1'},{...h,execution:'COMPLETED'},null,{components:[{id:'a',components:[{id:'b'}]}]},{mode:null},{...h,scope:{exclude:['body-motion'],typo:true}},{...h,extra:true}]){
  reject(run('run','body-motion',input,put('bad',bad)),/Invalid|Unknown|Expected|Inconsistent/);
 }
 assert.throws(()=>readScope({...h,material:{schema:'fake'}}));
 assert.equal(prepareHandoff(JSON.stringify(h)).scope.mode,'new_sovereign_work');
 const mixed={components:[{id:' A ',mode:'scoped_named_borrowing',borrow:['figure']},{id:'B',mode:'scoped_named_borrowing',borrow:['grain']}]};
 assert.throws(()=>authorizeEffect(mixed,{component:'B',operation:'grain',rendered:['figure']}),/local grant/);
 assert.throws(()=>authorizeEffect(raw,{operation:'grain',rendered:['figure ']}),/Excluded/);
 assert.throws(()=>authorizeEffect({exclude:[' figure ']},{rendered:['figure']}),/Excluded/);
 assert.equal(authorizeEffect(mixed,{component:' A ',rendered:['figure']}).inherited[0].basis,'local_named_grant');
 assert.equal(authorizeEffect(mixed,{component:'B',operation:'grain',invented:['new timeline']}).invented[0],'new timeline');
 assert.throws(()=>authorizeEffect(mixed,{operation:'grain'}),/component selection/);
 const cmp={consequence:'show elapsed time',alternative:'literal transcript',baseline:{time:2},intervention:{time:3}};
 assert.equal(authorizeEffect({}, {rendered:['figure'],comparison:{figure:cmp}}).inherited[0].basis,'documented_comparison_HUMAN_REVIEW');
 assert.throws(()=>authorizeEffect({}, {rendered:['figure'],comparison:{figure:{...cmp,intervention:cmp.baseline}}}));
 assert.throws(()=>authorizeEffect({exclude:['figure'],components:[{id:'C',mode:'tsft_reproduction_or_adaptation'}]},{component:'C',adaptation:true}),/HELD before rendering/);
 const multi=put('mixed',prepareHandoff(x,{components:[{id:'a',exclude:['body-motion']},{id:'b',exclude:['figure']}]}));
 reject(run('run','body-motion',input,multi,'--component','a'),/Excluded/);
 assert.equal(success(run('run','body-motion',input,multi,'--component',' b ')).receipt.scope.component,'b');
 assert.notEqual(h.instruction,prepareHandoff(x,{mode:'tsft_reproduction_or_adaptation'}).instruction);
 assert.match(h.instruction,/local.*explicit request.*inaccessible/);
 const xs=path.join(temp,'X.md');fs.writeFileSync(xs,x);
 const adaptFile=put('adapt',prepareHandoff(x,{mode:'tsft_reproduction_or_adaptation'})),output=path.join(temp,'adapt.html');
 const held=put('held',prepareHandoff(x,{mode:'tsft_reproduction_or_adaptation',exclude:['figure']}));
 const compiler=(scope)=>spawnSync(process.execPath,['build/render-spec.mjs',xs,'--scope',scope,'--out',output],{cwd:root,encoding:'utf8'});
 reject(compiler(held),/HELD before rendering/);assert.ok(!fs.existsSync(output));
 const adapted=success(compiler(adaptFile));assert.equal(adapted.presentation_effects.seven_rooms,7);assert.equal(adapted.presentation_effects.figure,true);
 assert.ok(fs.existsSync(output));
 // Actual source handler in a minimal DOM, not an emulated browser. Captures real JSON download bytes.
 const src=fs.readFileSync(path.join(root,'src/app/main.mjs'),'utf8');
 class Element{
  children=[];attrs={};value='';listeners={};
  get firstChild(){return this.children[0];}
  appendChild(c){this.children.push(c);}
  append(...cs){this.children.push(...cs);}
  removeChild(c){this.children.splice(this.children.indexOf(c),1);}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,f){this.listeners[k]=f;}
  focus(){globalThis.document.activeElement=this;}
  click(){this.listeners.click?.();}
 }
 globalThis.document={createElement:()=>new Element(),createTextNode:v=>v};
 globalThis.confirm=()=>true;
 const host=new Element(),downloads=[],editor={value:'',focus(){}};
 const f=new Function('CONTRACT','prepareHandoff','authorizeEffect','domEl','clearEl','acquireHostCard','specEditor','triggerJsonDownload',
  'const acquireHashActions=null,acquireHashLine=null,acquireQuickstart={},specStatus={},compareEditor={value:""},mountEl={querySelector:()=>({})},tabBtns=[],tabPanels=[],AIX_DRAFT_EXAMPLES={writtenSpec:"example"};'+
  src.slice(src.indexOf('  let acquireInitialized'),src.indexOf('  function syncBrand()'))+
  src.slice(src.indexOf('  const selectTab ='),src.indexOf('  for (const tb of tabBtns) tb.addEventListener'))+';return selectTab');
 const tab=f(CONTRACT,prepareHandoff,authorizeEffect,domEl,clearEl,host,editor,(obj,name)=>downloads.push({bytes:JSON.stringify(obj,null,2),name}));
 tab('acquire');const fields=()=>host.children.filter(c=>c.attrs?.['aria-label']);
 fields().forEach((e,i)=>e.value=[x,'grain','body-motion, figure'][i]);
 const snap=()=>fields().map(e=>e.value);
 tab('acquire');tab('compile');tab('acquire');assert.deepEqual(snap(),[x,'grain','body-motion, figure']);
 const button=text=>host.children.find(e=>e.textContent===text);
 button('Create a new work from X · prepare handoff').click();
 assert.equal(downloads.length,1);
 const download=path.join(temp,'download.json');fs.writeFileSync(download,downloads[0].bytes);
 reject(run('run','body-motion',input,download),/Excluded/);
 fields()[2].value='figure';fields()[2].listeners.input();button('Create a new work from X · prepare handoff').click();
 fs.writeFileSync(download,downloads[1].bytes);success(run('run','body-motion',input,download));
 button('Adapt this exhibition · seven rooms').click();assert.equal(downloads.length,2);
 fields()[2].value='';fields()[2].listeners.input();button('Adapt this exhibition · seven rooms').click();assert.equal(downloads.length,3);assert.equal(editor.value,x);
 button('Clear local handoff').click();assert.deepEqual(snap(),['','','']);
 const digest=v=>createHash('sha256').update(v).digest('hex');
 const prior=(id,data)=>{const bytes=Buffer.from(JSON.stringify({id,...data}));return {id,bytes,sha256:digest(bytes)};};
 const artifact=(kind,content,target)=>({schema:'tsft.aix.prior-artifact/v1',kind,content,content_sha256:digest(JSON.stringify(content)),provenance:{origin:'synthetic',procedure:'literal comparison'},eligibility:'RETURNED_LOCAL',human_review:'RESERVED',empirical_credit:0,...(target?{target}:{})});
 const base={id:'next',purpose:'Locate last ferry',procedure:'Mark changed minute',acceptance:'exact minute',accessible_fallback:'text',relationship:'revise timetable',sources:['X'],falsifier:'wrong minute',inheritance:'executed',action:'replace',components:[],predecessors:['old'],target:'old',rollback:'copy',replacement_content:'18:20'};
 const old=prior('old',artifact('work','18:10')),copy=prior('copy',artifact('rollback_snapshot','18:10','old'));
 assert.equal(planDescendant(base,[prior('old',{}),prior('copy',{})]).status,'HELD');
 assert.equal(planDescendant(base,[prior('old',{...artifact('work','18:10'),eligibility:'HELD'}),copy]).status,'HELD');
 assert.equal(planDescendant(base,[old,prior('copy',artifact('rollback_snapshot','18:10','unrelated'))]).status,'HELD');
 assert.equal(planDescendant({...base,inheritance:'refused',comparison:{baseline:null,intervention:null,blind_spot:'minute'}},[old,copy]).status,'HELD');
 const {target,rollback,replacement_content,...orig}=base;
 assert.equal(planDescendant({...orig,action:'originate',predecessors:[],components:['ghost']},[]).status,'HELD');
 const valid=planDescendant(base,[old,copy]);assert.equal(valid.status,'PROPOSAL');assert.equal(valid.rollbackProof.before,valid.rollbackProof.restored);assert.notEqual(valid.rollbackProof.before,valid.rollbackProof.replacement);
 console.log(JSON.stringify({grade:'PASS',revision:CONTRACT.revision,scope_controls:'raw, resolved, envelope, malformed, component, padded, local comparison, opaque material',ui:'minimal DOM handler and captured handoff; actual browser unmeasured',adaptation:adapted.presentation_effects,rollback:valid.rollbackProof,empirical_credit:0},null,2));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
