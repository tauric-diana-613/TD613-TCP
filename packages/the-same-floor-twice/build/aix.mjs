#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import { discover,inspect,execute,nativeJson,PROPOSE_EXTENSION } from '../src/aix/operations.mjs';
import { CONTRACT, prepareHandoff, authorizeEffect } from '../src/aix/contract.mjs';
import { planDescendant } from '../src/aix/descendant.mjs';
import { crawlEntryModules } from './edition-identity.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const [action,id,inputPath,extra,...options] = process.argv.slice(2);
const out=o=>console.log(JSON.stringify(o,null,2));
switch(action){
 case 'discover': out({contract:CONTRACT.revision,operations:discover(id??''),extension:PROPOSE_EXTENSION,
  other_routes:{aggregate:'src/operahouse/index.mjs',authored_preset:'mountOpticalStage / createFloorCanvas (opt-in)',finished_exhibition:'build/render-spec.mjs (explicit adaptation)'}});break;
 case 'inspect': {const op=inspect(id);out({...op,dependencies:crawlEntryModules(root,op.source)});break;}
 case 'handoff': {
   // Do not discard an accidentally supplied extra scope/flag.
   if(![id,...(inputPath===undefined?[]:[inputPath])].every(v=>typeof v==='string'&&v.trim()&&!v.startsWith('-'))||extra!==undefined||options.length)throw new Error('Usage: aix handoff <X-file> [scope.json]; no extra arguments or flags');
   out(prepareHandoff(fs.readFileSync(id,'utf8'),inputPath===undefined?{}:read(inputPath)));break;
 }
 case 'run': {
   const raw=fs.readFileSync(inputPath), input=JSON.parse(raw), op=inspect(id);
   if(options.length && (options.length!==2||options[0]!=='--component'))throw new Error('Use --component <id> after scope file');
   const scopeBytes=extra?fs.readFileSync(extra):null;
   const scope=authorizeEffect(scopeBytes?JSON.parse(scopeBytes):{}, {operation:id,component:options[1]??null});
   const result=JSON.parse(nativeJson(await execute(id,input)));
   const dependencies=crawlEntryModules(root,op.source).map(p=>({path:p,sha256:sha(fs.readFileSync(path.join(root,p)))}));
   out({result,receipt:{contract:CONTRACT.revision,contract_sha256:sha(fs.readFileSync(path.join(root,'src/aix/contract.mjs'))),operation:id,scope,scope_input_sha256:scopeBytes?sha(scopeBytes):null,input_sha256:sha(raw),output_sha256:sha(JSON.stringify(result)),dependencies,
     native_encoding:'tagged JSON for BigInt/Set/Map/nonfinite',execution:'LOCAL_OPERATION_COMPLETED',rendered_form:null,empirical_credit:0,human_review:'RESERVED'}});
   break;
 }
 case 'descendant': {
   // A fresh directory is an isolated proposal. Prior artifacts must actually exist and match bytes.
   const d=read(id);
   if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!['declaration','prior_artifacts'].includes(k)))throw new Error('Invalid descendant envelope');
   const records=Array.isArray(d.prior_artifacts??[])?(d.prior_artifacts??[]).map(p=>{
     try {if(!p||Object.keys(p).some(k=>!['id','sha256','file'].includes(k)))return {};
       const bytes=fs.readFileSync(path.resolve(path.dirname(path.resolve(id)),p.file));
       return {id:p.id,sha256:p.sha256,bytes};
     }catch{return {};}
   }):null;
   const plan=planDescendant(d.declaration,records);
   fs.mkdirSync(inputPath,{recursive:false});
   fs.writeFileSync(path.join(inputPath,'proposal.json'),JSON.stringify(plan,null,2)+'\n',{flag:'wx'});
   out(plan); if(plan.status==='HELD')process.exitCode=2;break;
 }
 default: console.log('aix discover [need] | inspect <id> | handoff <X-file> [scope.json] | run <id> <input.json> [scope-or-handoff.json] [--component <id>] | descendant <declaration.json> <new-directory>');
}
