import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {GithubReadError,sleep,transientReadFailure} from './vixen-preview-gh-read.mjs';
const demand=(ok,code)=>{if(!ok)throw Error(code)};
export const RECEIPT_SCHEMA='td613.vixen.named-step-outcomes/v1';
export const JOB_NAME='Vixen source-bound engineering qualification';
export const JOB_KEY='vixen_qualification';
export const WITNESS_IDS=Object.freeze({
 'Source and constitutional contracts':'source_contracts',
 'Historical original source and native route':'historical_original',
 'Source-first desktop geometry':'desktop_geometry',
 'Dedicated iPhone first frame':'iphone_first_frame',
 'G1-G8 integration and portable extracted replay':'integration_replay'
});
export const receiptName=(sha,run)=>`vixen-named-witnesses-${sha}-${run.id}-${run.run_attempt}`;
export function verifyReceipt({pr,run,job,artifact,receipt,sha,repository,branch}){
 demand(/^[a-f0-9]{40}$/.test(sha)&&pr.number===1730&&pr.state==='open'&&!pr.merged&&pr.head.sha===sha&&pr.head.ref===branch&&pr.head.repo.full_name===repository&&pr.base.ref==='main','CURRENT_PRODUCT_PR_REQUIRED');
 demand(run.head_sha===sha&&run.head_branch===branch&&run.repository?.full_name===repository&&run.path==='.github/workflows/td613-ci.yml'&&run.status==='completed'&&run.conclusion==='success'&&Number.isSafeInteger(run.run_attempt)&&run.run_attempt>0,'GREEN_EXACT_SOURCE_RUN_REQUIRED');
 demand(run.event==='workflow_dispatch'||run.event==='pull_request'&&run.pull_requests?.some(p=>p.number===1730&&p.head.sha===sha&&p.head.ref===branch),'PRODUCT_EVENT_SCOPE_REQUIRED');
 demand(job.name===JOB_NAME&&job.run_id===run.id&&job.status==='completed'&&job.conclusion==='success'&&Number.isSafeInteger(job.id)&&(!job.run_attempt||job.run_attempt===run.run_attempt),'SUCCESSFUL_NAMED_JOB_REQUIRED');
 const origin=artifact.workflow_run;
 demand(artifact.name===receiptName(sha,run)&&artifact.expired===false&&Number.isSafeInteger(artifact.id)&&artifact.size_in_bytes>0&&artifact.size_in_bytes<=65536&&/^sha256:[a-f0-9]{64}$/.test(artifact.digest)&&origin?.id===run.id&&origin.head_sha===sha&&origin.head_branch===branch&&origin.repository_id===run.repository.id&&origin.head_repository_id===run.repository.id,'EXACT_ARTIFACT_ORIGIN_REQUIRED');
 demand(receipt.schema===RECEIPT_SCHEMA&&receipt.repository===repository&&receipt.source_sha===sha&&receipt.run_id===String(run.id)&&receipt.run_attempt===String(run.run_attempt)&&receipt.job_key===JOB_KEY&&receipt.workflow_path==='.github/workflows/td613-ci.yml','RECEIPT_IDENTITY_MISMATCH');
 demand(receipt.outcomes&&Object.keys(receipt.outcomes).length===Object.keys(WITNESS_IDS).length,'RECEIPT_OUTCOME_CENSUS_REQUIRED');
 for(const [name,id] of Object.entries(WITNESS_IDS)){
  demand(receipt.outcomes[id]==='success','REQUIRED_EXECUTION_MISSING:'+name);
  const steps=(job.steps||[]).filter(s=>s.name===name);
  demand(steps.length<=1&&steps.every(s=>!s.conclusion||s.conclusion==='success'),'CONTRADICTORY_STEP_METADATA:'+name);
 }
 return Object.freeze({schema:'td613.vixen.preview-qualification/v2',source_sha:sha,run_id:run.id,job_id:job.id,engineering_scope:'NAMED_MACHINE_WITNESSES_ONLY',ci_conclusion:run.conclusion,optional_gallery_failures:[],evidence_mode:'RUNNER_STEP_OUTCOMES_ARTIFACT',witness_artifact_id:artifact.id,witness_artifact_digest:artifact.digest,human_acceptance:'HELD',scientific_closure:'HELD',production_authorized:false});
}
export function readReceiptArchive(repository,artifact){
 const path=`repos/${repository}/actions/artifacts/${artifact.id}/zip`;
 let bytes;
 for(let i=0;i<4;i++){
  const r=spawnSync('gh',['api','--method','GET',path],{timeout:25000,maxBuffer:131072});
  if(r.status===0){bytes=r.stdout;break;}
  const detail=String(r.stderr||'')+' '+String(r.error?.code||'');
  if(i===3||!transientReadFailure(detail))throw new GithubReadError('Witness artifact download failed: '+path+' '+detail);
  sleep(1000*2**i);
 }
 demand(Buffer.isBuffer(bytes)&&bytes.length===artifact.size_in_bytes&&'sha256:'+createHash('sha256').update(bytes).digest('hex')===artifact.digest,'WITNESS_ARTIFACT_DIGEST_MISMATCH');
 const dir=mkdtempSync(join(tmpdir(),'vixen-witness-'));
 try{
  const zip=join(dir,'witness.zip');writeFileSync(zip,bytes);
  demand(execFileSync('unzip',['-Z1',zip],{encoding:'utf8',timeout:5000,maxBuffer:4096}).trim()==='witness.json','WITNESS_ARCHIVE_SHAPE_MISMATCH');
  return JSON.parse(execFileSync('unzip',['-p',zip,'witness.json'],{encoding:'utf8',timeout:5000,maxBuffer:16384}));
 }finally{rmSync(dir,{recursive:true,force:true});}
}
export function qualifyFromReceipt({pr,run,sha,repository,branch,read,readArchive=readReceiptArchive}){
 if(run.conclusion!=='success'||!Number.isSafeInteger(run.run_attempt)||run.run_attempt<1)return null;
 const name=receiptName(sha,run);
 const artifacts=read(`repos/${repository}/actions/runs/${run.id}/artifacts?name=${name}&per_page=10`).artifacts.filter(a=>a.name===name);
 if(!artifacts.length)return null; // Older executions still require the original metadata policy.
 demand(artifacts.length===1,'DUPLICATE_WITNESS_ARTIFACT');
 const artifact=artifacts[0];
 // Check provenance before requesting bytes. The ZIP is never extracted to disk.
 demand(Number.isSafeInteger(artifact.id)&&artifact.expired===false&&artifact.size_in_bytes>0&&artifact.size_in_bytes<=65536&&/^sha256:[a-f0-9]{64}$/.test(artifact.digest),'INVALID_WITNESS_ARTIFACT');
 const receipt=readArchive(repository,artifact);
 // Narrow, attempt-bound job reads avoid the large multi-page jobs responses.
 for(let page=1;page<=100;page++){
  const batch=read(`repos/${repository}/actions/runs/${run.id}/attempts/${run.run_attempt}/jobs?per_page=1&page=${page}`).jobs;
  if(!batch.length)break;
  const job=batch[0];
  if(job.name===JOB_NAME)return verifyReceipt({pr,run,job,artifact,receipt,sha,repository,branch});
 }
 throw new GithubReadError('Named qualification job not observable for receipt run '+run.id);
}
