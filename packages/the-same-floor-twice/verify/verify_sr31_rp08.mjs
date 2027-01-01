import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {CONTRACT,prepareHandoff,authorizeEffect} from '../src/aix/contract.mjs';
import {domEl,clearEl} from '../src/app/safe-dom.mjs';
import {AIX_DRAFT_EXAMPLES} from '../src/app/aix-ingestor.mjs';
import {createExhibitionState} from '../src/app/state.mjs';
import * as TG from '../src/tau-gate/index.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),src=fs.readFileSync(path.join(root,'src/app/main.mjs'),'utf8');
const X='# Ferry\nThe last crossing is at 18:10.',P='# Another project\nSynthetic line 207',D='Unsent independent draft';
const sha=x=>createHash('sha256').update(x).digest('hex');
const terminal='1c0905ddcd5b869ea9aabf196190bf13b16cce9d664dad232e934400d9b07f4d';
const intentionalStart='c23c1a400887e2ce29deccc529158c04fa1da8325c522efa17917854bd159ff0';
class Element{
 children=[];attrs={};value='';listeners={};textContent='';hidden=false;dataset={};
 get firstChild(){return this.children[0];}appendChild(c){this.children.push(c);}append(...cs){this.children.push(...cs);}removeChild(c){this.children.splice(this.children.indexOf(c),1);}
 setAttribute(k,v){this.attrs[k]=v;}addEventListener(k,f){this.listeners[k]=f;}focus(){globalThis.document.activeElement=this;}click(){return this.listeners.click?.();}
}
function fixture(){
 const ctl=createExhibitionState({reducedMotion:true});
 const host=new Element(),editor=new Element(),compare=new Element(),status=new Element(),modal=new Element(),instrument=new Element(),els=new Map(),downloads=[];
 globalThis.document={createElement:()=>new Element(),createTextNode:v=>v,activeElement:null};
 let approved=true,confirmCount=0;
 globalThis.confirm=()=>{confirmCount++;return approved;};
 const mountEl={querySelector:k=>{if(!els.has(k))els.set(k,new Element());return els.get(k);}};
 // Actual changed source handlers and actual in-memory state controller; no simulated mathematical output.
 const make=new Function('CONTRACT','prepareHandoff','authorizeEffect','domEl','clearEl','AIX_DRAFT_EXAMPLES','acquireHostCard','specEditor','specStatus','compareEditor','instrumentModal','instrumentBtn','mountEl','triggerJsonDownload','controller','state','TG',
  'const acquireHashActions=null,acquireHashLine=null,acquireQuickstart={},tabBtns=[],tabPanels=[],fileInput=mountEl.querySelector("file");'+
  src.slice(src.indexOf('  let acquireInitialized'),src.indexOf('  function syncBrand()'))+
  src.slice(src.indexOf('  const selectTab ='),src.indexOf('  function triggerJsonDownload'))+
  src.slice(src.indexOf("  mountEl.querySelector('[data-act=\"downloadRealizationSnapshot\"]')"),src.indexOf("  mountEl.querySelector('[data-act=\"runSelfInSpec\"]')"))+
  ';return {selectTab,openInstrument,closeInstrument,pair:()=>({primary:specEditor.value,earlier:compareEditor.value,scope:activeAdaptScope,choice:activeComparison(),transferred:transferredAdaptDraft,parked:parkedDraftPairs.length})};');
 const ui=make(CONTRACT,prepareHandoff,authorizeEffect,domEl,clearEl,AIX_DRAFT_EXAMPLES,host,editor,status,compare,modal,instrument,mountEl,(obj,name)=>downloads.push({obj,name}),ctl,ctl.state,TG);
 ui.openInstrument();
 const button=text=>host.children.find(e=>e.textContent===text),fields=()=>host.children.filter(c=>c.attrs?.['aria-label']);
 const action=name=>mountEl.querySelector('[data-act="'+name+'"]').click();
 return {ctl,editor,compare,status,downloads,ui,action,button,fields,mountEl,
  editPrimary:v=>{editor.value=v;editor.listeners.input();},editComparison:v=>{compare.value=v;compare.listeners.input();},
  transfer:(v=X)=>{fields()[0].value=v;fields()[0].listeners.input();button('Adapt this exhibition · seven rooms').click();},
  clear:()=>{ui.selectTab('acquire');button('Clear local handoff').click();},
  approve:v=>{approved=v;},confirmCount:()=>confirmCount,
  apply:()=>{action('applySpec');const r=JSON.parse(status.textContent);assert.equal(r.status,'COMPILED_AND_LIVE');return r;},
  exportPair:()=>{action('downloadCurrentSpec');action('downloadRealizationSnapshot');return downloads.slice(-2).map(d=>d.obj);}};
}
function result(f,r){
 const [spec,snapshot]=f.exportPair();
 const comp=spec.sourceDraft?.compare??null, snapComp=snapshot.sourceDraft?.compare??null;
 assert.equal(r.start_floor_sha256,f.ctl.state.startFloor.digest);assert.equal(r.terminal_floor_sha256,f.ctl.state.floor.digest);
 assert.equal(r.flips_from_compare_draft,f.ctl.state.cumulativeFlips);
 assert.equal(r.primary_raw_sha256,sha(f.editor.value));assert.ok(!JSON.stringify(r).includes('Synthetic line 207'));
 return {start:f.ctl.state.startFloor.digest,finish:f.ctl.state.floor.digest,flips:f.ctl.state.cumulativeFlips,comparison:r.comparison,label:comp?.label??null,snapshotLabel:snapComp?.label??null,exportIncludesPriorText:JSON.stringify(spec).includes('Synthetic line 207'),snapshotIncludesPriorText:JSON.stringify(snapshot).includes('Synthetic line 207'),hasSpecComparison:!!comp,hasSnapshotComparison:!!snapComp};
}
const rows={};let handoff=null;
for(const label of ['clean','sample','personal','intentional','cleared']){
 const f=fixture();
 if(label==='sample')f.mountEl.querySelector('[data-ex="htmlPair"]').click();
 if(label==='personal'||label==='cleared'){f.editPrimary(D);f.editComparison(P);}
 const before=f.ui.pair();f.transfer();
 const download=f.downloads.at(-1);
 assert.equal(download.obj.material,X);assert.equal(download.obj.execution,'NOT_STARTED');assert.equal(download.name,'TSFT_AIx_Adaptation_Handoff.json');assert.ok(!JSON.stringify(download.obj).includes('Synthetic line 207'));
 if(handoff===null)handoff=JSON.stringify(download.obj);else assert.equal(JSON.stringify(download.obj),handoff);
 assert.equal(f.editor.value,X);assert.equal(f.compare.value,'');assert.equal(f.ui.pair().choice,null);
 if(label==='intentional')f.editComparison(P);
 if(label==='cleared'){f.editComparison(P);f.action('removeComparison');}
 f.ui.selectTab('acquire');f.ui.selectTab('compile');f.ui.closeInstrument();f.ui.openInstrument('compile');
 const r=f.apply(),row=result(f,r);
 assert.equal(row.finish,terminal);
 if(label==='intentional'){
  assert.equal(row.start,intentionalStart);assert.equal(row.flips,398);
  assert.equal(row.comparison.chosen,true);assert.equal(row.comparison.choice,'EDITOR_AFTER_TRANSFER');assert.equal(row.comparison.raw_sha256,sha(P));assert.equal(row.comparison.effective_raw_sha256,sha(P));
  assert.equal(row.comparison.applied,true);assert.equal(row.exportIncludesPriorText,true);assert.equal(row.snapshotIncludesPriorText,true);
 }else {
  assert.equal(row.start,terminal);assert.equal(row.flips,0);assert.equal(row.comparison.chosen,false);assert.equal(row.comparison.raw_sha256,null);
  assert.equal(row.hasSpecComparison,false);assert.equal(row.hasSnapshotComparison,false);assert.equal(row.exportIncludesPriorText,false);assert.equal(row.snapshotIncludesPriorText,false);
 }
 // clear untouched transfer returns original pair; deliberate comparison edit/removal preserves active independent pair until restore.
 const stateBeforeClear=JSON.stringify(f.ctl.exportRealizationSnapshot());f.clear();assert.equal(JSON.stringify(f.ctl.exportRealizationSnapshot()),stateBeforeClear);
 if(['clean','sample','personal'].includes(label)){
  assert.equal(f.editor.value,before.primary);assert.equal(f.compare.value,before.earlier);assert.deepEqual(f.ui.pair().choice,before.choice);assert.deepEqual(f.ui.pair().scope,before.scope);
 }else{
  assert.equal(f.editor.value,X);assert.equal(f.compare.value,label==='intentional'?P:'');assert.equal(f.ui.pair().scope,null);
  f.action('restoreDraftPair');assert.equal(f.editor.value,before.primary);assert.equal(f.compare.value,before.earlier);assert.deepEqual(f.ui.pair().choice,before.choice);
 }
 rows[label]={...row,restoredPair:true,noCompileOnClear:true};
}
const f=fixture();f.editPrimary('');f.editComparison('  ');const blankBefore=f.ui.pair();f.transfer();assert.equal(f.compare.value,'');f.clear();assert.deepEqual(f.ui.pair(),blankBefore);rows.independentBlank={preserved:true};
const g=fixture();g.transfer();g.editComparison(P);const applied=result(g,g.apply());const priorPair=g.ui.pair(),prev=JSON.stringify(g.ctl.exportRealizationSnapshot()),count=g.downloads.length,prevStatus=g.status.textContent;
g.approve(false);g.transfer('Another X');assert.deepEqual(g.ui.pair(),priorPair);assert.equal(JSON.stringify(g.ctl.exportRealizationSnapshot()),prev);assert.equal(g.downloads.length,count);assert.equal(g.status.textContent,prevStatus);assert.ok(g.confirmCount()>0);rows.cancellation={pairScopeOutputAndDownloadUnchanged:true};
g.approve(true);g.action('removeComparison');const removed=result(g,g.apply());assert.equal(removed.flips,0);assert.equal(removed.hasSpecComparison,false);assert.equal(removed.hasSnapshotComparison,false);rows.removedAfter398=removed;
for(const comparison of ['', '  ', X]){
 const h=fixture();h.transfer();h.editComparison(comparison);const r=result(h,h.apply());
 assert.equal(r.comparison.chosen,true);assert.equal(r.comparison.raw_sha256,sha(comparison));assert.equal(r.comparison.raw_bytes,Buffer.byteLength(comparison));assert.equal(r.flips,0);
 assert.equal(r.comparison.applied,Boolean(comparison.trim()));assert.equal(r.hasSpecComparison,Boolean(comparison.trim()));assert.equal(r.start,terminal);assert.equal(r.finish,terminal);
 rows['chosen_'+(comparison===X?'identical':comparison.length?'spaces':'empty')]=r;
}
const h=fixture();h.transfer();h.compare.value=P;const unchosen=result(h,h.apply());assert.equal(unchosen.hasSpecComparison,false);
h.action('chooseComparison');const chosen=result(h,h.apply());assert.equal(chosen.flips,398);assert.equal(chosen.comparison.choice,'EXPLICIT_CHOICE_AFTER_TRANSFER');
rows.explicitButton={unchosen,chosen};
const sample=fixture();sample.mountEl.querySelector('[data-ex="htmlPair"]').click();const sampleReceipt=sample.apply();assert.equal(sampleReceipt.comparison.choice,'EXPLICIT_SAMPLE_PAIR');assert.equal(sampleReceipt.comparison.applied,true);
assert.ok(sample.ctl.exportAuthoredSpec().sourceDraft.compare);rows.examplePair={chosen:true,applied:true};
const files=fixture();files.editPrimary(D);files.editComparison(P);
await files.mountEl.querySelector('file').listeners.change({target:{files:[{name:'x.md',text:async()=>X}]}});
assert.equal(files.editor.value,X);assert.equal(files.compare.value,'');assert.equal(files.ui.pair().choice,null);files.action('restoreDraftPair');assert.equal(files.editor.value,D);assert.equal(files.compare.value,P);
let finishRead;const pending=files.mountEl.querySelector('file').listeners.change({target:{files:[{name:'slow.md',text:()=>new Promise(r=>{finishRead=r;})}]}});
files.transfer();finishRead('stale async value');await pending;assert.equal(files.editor.value,X);assert.equal(files.compare.value,'');
rows.fileLoad={isolated:true,recoverable:true,staleReadIgnored:true};
console.log(JSON.stringify({overall:'PASS',revision:CONTRACT.revision,rows,qualification:'actual source handlers and mathematical controller; browser display unobserved',empirical_credit:0},null,2));
