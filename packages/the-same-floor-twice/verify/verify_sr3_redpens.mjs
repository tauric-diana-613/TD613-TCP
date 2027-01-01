import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {CONTRACT,prepareHandoff,authorizeEffect} from '../src/aix/contract.mjs';
import {planDescendant} from '../src/aix/descendant.mjs';
import {domEl,clearEl} from '../src/app/safe-dom.mjs';
import {AIX_DRAFT_EXAMPLES} from '../src/app/aix-ingestor.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),temp=fs.mkdtempSync(path.join(os.tmpdir(),'tsft-sr3-'));
const sha=v=>createHash('sha256').update(v).digest('hex');
const put=(name,v)=>{const p=path.join(temp,name);fs.writeFileSync(p,typeof v==='string'?v:JSON.stringify(v));return p;};
const invoke=(script,...args)=>spawnSync(process.execPath,[script,...args],{cwd:root,encoding:'utf8'});
const success=r=>{assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
const reject=(r,reason)=>{assert.notEqual(r.status,0);assert.equal(r.stdout,'');assert.match(r.stderr,reason);};
const mode='tsft_reproduction_or_adaptation',x='# Last ferry\nThe ferry sails at 18:10.';
const raw={mode},excluded={mode,exclude:['figure']},mixed={mode,components:[{id:'A',mode},{id:'B',mode,exclude:['figure']}]};
const observations={RP05:{},RP06:{},RP07:{}};
try{
 const input=put('x.md',x),allow=put('allow.json',raw),hold=put('hold.json',excluded);
 const full=put('full.json',prepareHandoff(x,raw)),fullHold=put('full-hold.json',prepareHandoff(x,excluded));
 const mix=put('mixed.json',mixed),mixFull=put('mixed-full.json',prepareHandoff(x,mixed));
 const output=put('sentinel.html','SENTINEL');const before=fs.statSync(output).mtimeMs;
 const dist=path.join(root,'dist','The_Same_Floor_Twice_v6.2.0.html');
 const stamp=()=>fs.existsSync(dist)?[fs.statSync(dist).mtimeMs,sha(fs.readFileSync(dist))]:null;
 const original=stamp();
 const bad=[
 ['scope_equals',['--scope='+hold],/Equals/],['full_equals',['--scope='+fullHold],/Equals/],['scope_misspelling',['--scpoe',hold],/Unknown/],
 ['scope_repeat',['--scope',allow,'--scope',hold],/Duplicate/],['component_repeat',['--scope',mix,'--component','A','--component','B'],/Duplicate/],
 ['component_without_scope',['--component','A'],/requires --scope/],['component_missing',['--scope',mix],/component selection/],
 ['scope_missing',['--scope'],/Missing/],['scope_empty',['--scope',''],/Missing/],['scope_whitespace',['--scope','  '],/Missing/],
 ['scope_option_as_value',['--scope','--no-rebuild'],/Missing/],
 ['out_duplicate',['--out',path.join(temp,'other.html')],/Duplicate/],['register_invalid',['--register','NOPE'],/INVALID_REGISTER/],
 ['register_missing',['--register'],/Missing/],['compare_missing',['--compare'],/Missing/],['no_rebuild_duplicate',['--no-rebuild','--no-rebuild'],/Duplicate/],
 ['stray_positional',['other.md'],/stray/],['help_with_invocation',['--help'],/Unknown/],
 ['raw_exclusion',['--scope',hold],/HELD before rendering/],['handoff_exclusion',['--scope',fullHold],/HELD before rendering/],
 ['raw_component_B',['--scope',mix,'--component','B'],/HELD before rendering/],['handoff_component_B_reverse',['--component','B','--scope',mixFull],/HELD before rendering/],
 ['unknown_component',['--scope',mix,'--component','C'],/component selection/],
 ['equals_out',['--out='+output],/Equals/],['equals_register',['--register=WILD_RAVE'],/Equals/]
 ];
 for(const [label,opts,reason] of bad){
  reject(invoke('build/render-spec.mjs',input,'--out',output,...opts),reason);
  assert.equal(fs.readFileSync(output,'utf8'),'SENTINEL');assert.equal(fs.statSync(output).mtimeMs,before);assert.deepEqual(stamp(),original);
  observations.RP05[label]='REJECTED_SENTINEL_AND_BUILD_UNCHANGED';
 }
 const uncreated=path.join(temp,'not-created.html');
 reject(invoke('build/render-spec.mjs',input,'--out',uncreated,'--scope='+fullHold),/Equals/);assert.ok(!fs.existsSync(uncreated));
 for(const [label,file,opts,component] of [['bare',null,[],null],['raw',allow,['--scope',allow],null],['handoff',full,['--scope',full],null],['raw_A',mix,['--scope',mix,'--component','A'],'A'],['full_A_reverse',mixFull,['--component','A','--scope',mixFull],'A']]){
  const dest=path.join(temp,label+'.html');
  const args=label==='full_A_reverse'?[...opts,input,'--out',dest]:[input,'--out',dest,...opts];
  const r=success(invoke('build/render-spec.mjs',...args));
  assert.equal(r.scope_input_sha256,file?sha(fs.readFileSync(file)):null);assert.equal(r.scope.component,component);assert.equal(r.scope.mode,mode);assert.deepEqual(r.scope.exclude,[]);
  assert.equal(r.presentation_effects.seven_rooms,7);assert.equal(r.presentation_effects.figure,true);assert.equal(r.presentation_effects.qualification,'CONFIGURATION_ONLY');
  const html=fs.readFileSync(dest,'utf8'),spec=JSON.parse(html.match(/window\.__PREBAKED_SPEC__\s*=\s*(\{[^\n]+\});/)[1]);assert.equal(spec.rooms.length,7);assert.equal(spec.roomsState.foundry.showManikin,true);assert.equal(sha(html),r.sha256);
  observations.RP05[label]={scope:r.scope,scope_digest:r.scope_input_sha256,configuration:r.presentation_effects};
 }
 const legitimate=success(invoke('build/render-spec.mjs',input,'--compare',input,'--register','VELLUM_FOLIO','--no-rebuild','--out',path.join(temp,'opts.html')));
 assert.equal(legitimate.register,'VELLUM_FOLIO');assert.equal(legitimate.compare,'x.md');
 for(const [label,args] of [['extra',[input,allow,hold]],['empty',[input,'']],['flag',[input,'--scope']],['missing',[]]]){
  reject(invoke('build/aix.mjs','handoff',...args),/Usage/);observations.RP05['native_'+label]='REJECTED';
 }
 for(const [label,material] of [['empty',''],['whitespace','  '],['literal',x]]){
  const f=put('native-'+label,material);assert.equal(success(invoke('build/aix.mjs','handoff',f,allow)).material,material);
  if(!material.trim())reject(invoke('build/render-spec.mjs',f,'--scope',full,'--out',uncreated),/Blank scoped material/);
 }
 assert.ok(!fs.existsSync(uncreated));
 const artifact=(id,kind,content,target)=>({id,schema:'tsft.aix.prior-artifact/v1',kind,content,content_sha256:sha(JSON.stringify(content)),provenance:{origin:'synthetic',procedure:'literal comparison'},eligibility:'RETURNED_LOCAL',human_review:'RESERVED',empirical_credit:0,...(target?{target}:{})});
 const ref=rec=>{const bytes=Buffer.from(JSON.stringify(rec));return {id:rec.id,bytes,sha256:sha(bytes)};};
 const a=artifact('old','work',{status:'HELD',errors:['words in artwork']});const b=artifact('copy','rollback_snapshot',a.content,'old');
 const base={id:'new',purpose:'Revise',procedure:'literal replacement',acceptance:'literal',accessible_fallback:'text',falsifier:'different words',relationship:'revise',sources:['X'],components:[],predecessors:['old'],inheritance:'executed',action:'replace',target:'old',rollback:'copy',replacement_content:'changed'};
 const check=(d,rs,status)=>{const r=planDescendant(d,rs.map(ref));assert.equal(r.status,status,JSON.stringify(r));assert.equal(r.registration,'NONE');return r;};
 const valid=check(base,[a,b],'PROPOSAL');assert.equal(valid.rollbackProof.before,valid.rollbackProof.restored);
 observations.RP06.opaque_content_and_rollback='PROPOSAL_NO_REGISTRATION';
 for(const [label,change] of [['eligibility_HELD',{eligibility:'HELD'}],['status_HELD',{status:'HELD'}],['status_and_errors',{status:'HELD',errors:['unresolved']}],['errors',{errors:[]}],['review',{human_review:'ACCEPTED'}],['unknown_authority',{ratified:true}],['nested_authority',{provenance:{...a.provenance,status:'HELD'}}],['work_target',{target:'other'}]]){
  check(base,[{...a,...change},b],'HELD');observations.RP06[label]='HELD_DIGEST_CORRECT';
 }
 for(const [label,change] of [['rollback_status',{status:'HELD'}],['rollback_errors',{errors:['unresolved']}],['rollback_wrong_target',{target:'other'}],['rollback_missing_target',{target:null}]]){
  check(base,[a,{...b,...change}],'HELD');observations.RP06[label]='HELD_DIGEST_CORRECT';
 }
 // Actual CLI resolution and files: malicious metadata remains held even when correctly rehashed.
 const rec={...a,status:'HELD',errors:['unresolved']},refs=[rec,b].map(r=>{const f=put(r.id+'.json',r);return {id:r.id,file:f,sha256:sha(fs.readFileSync(f))};});
 const cli=invoke('build/aix.mjs','descendant',put('declaration.json',{declaration:base,prior_artifacts:refs}),path.join(temp,'proposal'));
 assert.equal(cli.status,2);assert.equal(JSON.parse(cli.stdout).status,'HELD');assert.equal(JSON.parse(cli.stdout).registration,'NONE');
 observations.RP06.cli='HELD';
 // Execute actual source handlers, including open/close and explicit sample/input events.
 const src=fs.readFileSync(path.join(root,'src/app/main.mjs'),'utf8');
 class Element{
  children=[];attrs={};value='';listeners={};textContent='';hidden=false;dataset={};
  get firstChild(){return this.children[0];}appendChild(c){this.children.push(c);}append(...cs){this.children.push(...cs);}removeChild(c){this.children.splice(this.children.indexOf(c),1);}
  setAttribute(k,v){this.attrs[k]=v;}addEventListener(k,f){this.listeners[k]=f;}focus(){globalThis.document.activeElement=this;}click(){this.listeners.click?.();}
 }
 globalThis.confirm=()=>true;
 globalThis.document={createElement:()=>new Element(),createTextNode:v=>v,activeElement:null};
 const host=new Element(),editor=new Element(),downloads=[],status=new Element(),compare=new Element(),modal=new Element(),instrument=new Element(),els=new Map();
 const mountEl={querySelector:k=>{if(!els.has(k))els.set(k,new Element());return els.get(k);}};
 const native=new Function('CONTRACT','prepareHandoff','authorizeEffect','domEl','clearEl','AIX_DRAFT_EXAMPLES','acquireHostCard','specEditor','specStatus','compareEditor','instrumentModal','instrumentBtn','mountEl','triggerJsonDownload',
  'const acquireHashActions=null,acquireHashLine=null,acquireQuickstart={},tabBtns=[],tabPanels=[],fileInput=mountEl.querySelector("file");const state={};const controller={ingestWrittenOrHtml:()=>{throw Error("UNEXPECTED_EXECUTION")}};'+
  src.slice(src.indexOf('  let acquireInitialized'),src.indexOf('  function syncBrand()'))+
  src.slice(src.indexOf('  const selectTab ='),src.indexOf('  function triggerJsonDownload'))+
  src.slice(src.indexOf("  specEditor.addEventListener('input'"),src.indexOf("  mountEl.querySelector('[data-act=\"runSelfInSpec\"]')"))+
  ';return {selectTab,openInstrument,closeInstrument};');
 const ui=native(CONTRACT,prepareHandoff,authorizeEffect,domEl,clearEl,AIX_DRAFT_EXAMPLES,host,editor,status,compare,modal,instrument,mountEl,(obj,name)=>downloads.push({obj,name}));
 ui.openInstrument();const fields=()=>host.children.filter(c=>c.attrs?.['aria-label']);const button=text=>host.children.find(e=>e.textContent===text);
 const adapt=button('Adapt this exhibition · seven rooms'),clear=button('Clear local handoff');
 for(const material of ['', '  ',x]){
  fields()[0].value=material;fields()[0].listeners.input();adapt.click();
  assert.equal(downloads.at(-1).obj.material,material);assert.equal(editor.value,material);
  assert.equal(downloads.at(-1).obj.execution,'NOT_STARTED');assert.match(status.textContent,/No operation has run/);
  ui.selectTab('acquire');ui.selectTab('compile');ui.closeInstrument();ui.openInstrument('compile');assert.equal(editor.value,material);
  if(!material.trim()){mountEl.querySelector('[data-act="applySpec"]').click();assert.match(status.textContent,/Blank material preserved/);}
  clear.click();assert.equal(editor.value,'');
  observations.RP07[material===x?'literal':material.length?'whitespace':'empty']='EXACT_TRANSFER_RESELECT_REOPEN_CLEAR';
 }
 editor.value='unsaved original';editor.listeners.input();ui.selectTab('compile');ui.closeInstrument();ui.openInstrument('compile');clear.click();assert.equal(editor.value,'unsaved original');
 fields()[0].value=x;adapt.click();editor.value='later independent edit';editor.listeners.input();clear.click();assert.equal(editor.value,'later independent edit');
 fields()[0].value=x;adapt.click();editor.listeners.input();clear.click();assert.equal(editor.value,x); // even identical bytes after a deliberate editor event
 mountEl.querySelector('[data-ex="written"]').click();assert.equal(editor.value,AIX_DRAFT_EXAMPLES.writtenSpec);clear.click();assert.equal(editor.value,AIX_DRAFT_EXAMPLES.writtenSpec);
 editor.value='  ';editor.listeners.input();ui.selectTab('compile');ui.closeInstrument();ui.openInstrument('compile');clear.click();assert.equal(editor.value,'  ');
 observations.RP07.independent_edit_and_example='PRESERVED; explicit sample only';
 console.log(JSON.stringify({overall:'PASS',revision:CONTRACT.revision,observations,qualification:'source handler / CLI / configuration; browser display unobserved',empirical_credit:0},null,2));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
