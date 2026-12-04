#!/usr/bin/env node
/** Trusted default-branch gate. Fixtures test policy; only GitHub API reads authorize a live request. */
import {readGithub as api,GithubReadError,sleep} from './vixen-preview-gh-read.mjs';
import {pathToFileURL} from 'node:url';
import {qualifyFromReceipt} from './vixen-preview-witness-receipt.mjs';
export const PRODUCT_BRANCH='research/vixen-dual-estate-encyclopedia-20261108';
export const REQUIRED_WITNESSES=Object.freeze([
 'Source and constitutional contracts',
 'Historical original source and native route',
 'Source-first desktop geometry',
 'Dedicated iPhone first frame',
 'G1-G8 integration and portable extracted replay'
]);
const demand=(ok,code)=>{if(!ok)throw Error(code)};
export function verifyQualification({pr,run,jobs,sha,repository}){
 demand(/^[a-f0-9]{40}$/.test(sha),'FULL_SHA_REQUIRED');
 demand(pr.number===1730&&pr.state==='open'&&!pr.merged&&pr.head.sha===sha&&pr.head.ref===PRODUCT_BRANCH&&pr.head.repo.full_name===repository&&pr.base.ref==='main','CURRENT_PRODUCT_PR_REQUIRED');
 demand(run.head_sha===sha&&run.head_branch===PRODUCT_BRANCH&&run.repository.full_name===repository&&run.path==='.github/workflows/td613-ci.yml'&&run.status==='completed'&&['success','failure'].includes(run.conclusion),'EXACT_SOURCE_CI_REQUIRED');
 demand(run.event==='pull_request'&&run.pull_requests?.some(p=>p.number===1730&&p.head.sha===sha&&p.head.ref===PRODUCT_BRANCH)||run.event==='workflow_dispatch','PRODUCT_EVENT_SCOPE_REQUIRED');
 // Dispatch is equivalent only when every substantive step below actually executed
 // on the product ref; a successful standard dispatch has no such job.
 const matches=jobs.filter(j=>j.name==='Vixen source-bound engineering qualification');
 demand(matches.length===1,'NAMED_QUALIFICATION_JOB_REQUIRED');
 const job=matches[0];
 demand(job.run_id===run.id&&job.status==='completed','MATCHING_EXECUTION_REQUIRED');
 // The operator reserved visual inspection. Reuse exact-head engineering
 // observations from a completed run whose ONLY failure is an optional gallery.
 // Never relabel the GitHub run GREEN, accept a failed engineering step,
 // or permit a cancelled/incomplete/foreign job.
 const optionalGalleryNames=new Set([
  'Capture complete desktop and mobile scroll witnesses',
  'Historical before/after manuscript gallery (explicit qualification)'
 ]);
 const optionalGalleryFailures=(job.steps||[]).filter(s=>s.conclusion==='failure');
 if(run.conclusion==='failure'){
  demand(job.conclusion==='failure'&&optionalGalleryFailures.length>0&&
   optionalGalleryFailures.every(s=>optionalGalleryNames.has(s.name)&&s.status==='completed'&&s.started_at&&s.completed_at),
   'NON_GALLERY_FAILURE');
  demand(jobs.every(j=>j.id===job.id||(j.run_id===run.id&&j.status==='completed'&&['success','skipped'].includes(j.conclusion))),
   'OTHER_JOB_NOT_SUCCESSFUL');
  demand((job.steps||[]).every(s=>s.status==='completed'&&
   (['success','skipped'].includes(s.conclusion)||optionalGalleryNames.has(s.name)&&s.conclusion==='failure')),
   'NON_GALLERY_STEP_INCOMPLETE');
 }else demand(job.conclusion==='success','MATCHING_EXECUTION_REQUIRED');
 for(const name of REQUIRED_WITNESSES){
  const steps=job.steps?.filter(s=>s.name===name)||[];
  demand(steps.length===1&&steps[0].status==='completed'&&steps[0].conclusion==='success'&&steps[0].started_at&&steps[0].completed_at,'REQUIRED_EXECUTION_MISSING:'+name);
 }
 return Object.freeze({schema:'td613.vixen.preview-qualification/v2',source_sha:sha,run_id:run.id,job_id:job.id,engineering_scope:'NAMED_MACHINE_WITNESSES_ONLY',ci_conclusion:run.conclusion,optional_gallery_failures:optionalGalleryFailures.map(s=>s.name),human_acceptance:'HELD',scientific_closure:'HELD',production_authorized:false});
}
export function qualifyLive(sha,repository,read=api,{pause=sleep,consistencyAttempts=5,readArchive}={}){
 demand(/^[a-f0-9]{40}$/.test(sha),'FULL_SHA_REQUIRED');
 demand(repository==='tauric-diana-613/TD613-TCP','REPOSITORY_REQUIRED');
 const pr=read(`repos/${repository}/pulls/1730`);
 const runs=read(`repos/${repository}/actions/workflows/td613-ci.yml/runs?head_sha=${sha}&per_page=100`).workflow_runs;
 const failures=[], readErrors=[];
 for(const run of runs){
  // Avoid jobs API entirely for ineligible or still running executions.
  if(!['pull_request','workflow_dispatch'].includes(run.event)||run.event==='pull_request'&&!run.pull_requests?.some(p=>p.number===1730&&p.head.sha===sha&&p.head.ref===PRODUCT_BRANCH)||run.head_sha!==sha||run.head_branch!==PRODUCT_BRANCH||run.repository?.full_name!==repository||run.path!=='.github/workflows/td613-ci.yml'||run.status!=='completed'||!['success','failure'].includes(run.conclusion))continue;
  // Prefer explicit runner-produced outcomes on fresh exact-source successful runs.
  try{
   const receipt=qualifyFromReceipt({pr,run,sha,repository,branch:PRODUCT_BRANCH,read,readArchive});
   if(receipt)return receipt;
  }catch(e){readErrors.push('Named witness receipt held for run '+run.id+': '+e.message);continue;}
  let jobs=[], inconsistent=false;
  try{
   for(let round=0;round<consistencyAttempts;round++){
    jobs=[];
    // Smaller pages avoid oversized jobs responses. Never truncate the job census.
    for(let page=1;;page++){
     const batch=read(`repos/${repository}/actions/runs/${run.id}/jobs?filter=latest&per_page=10&page=${page}`).jobs;
     jobs.push(...batch);if(batch.length<10)break;
    }
    const job=jobs.find(j=>j.name==='Vixen source-bound engineering qualification');
    // Completed run/job with nonterminal named step records is not coherent
    // evidence. Retry the observation, never infer missing success from run status.
    inconsistent=!!job&&(job.status!=='completed'||(job.conclusion==='success'&&REQUIRED_WITNESSES.some(name=>{
     const step=job.steps?.find(s=>s.name===name);
     return !step||step.status!=='completed'||!step.conclusion||!step.started_at||!step.completed_at;
    })));
    if(!inconsistent)break;
    if(round+1<consistencyAttempts)pause(Math.min(20000,5000*2**round));
   }
  }catch(e){if(!(e instanceof GithubReadError))throw e;readErrors.push(e.message);continue;}
  if(inconsistent){readErrors.push('Completed qualification metadata remains inconsistent for run '+run.id);continue;}
  try{return verifyQualification({pr,run,jobs,sha,repository});}catch(e){failures.push({run:run.id,reason:e.message});}
 }
 if(readErrors.length)throw new GithubReadError('HELD_GITHUB_WITNESS_READ '+JSON.stringify(readErrors));
 throw Error('HELD_NO_CURRENT_NAMED_WITNESSES '+JSON.stringify(failures));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const r=qualifyLive(process.argv[2],process.env.GITHUB_REPOSITORY);process.stdout.write(JSON.stringify(r)+'\n');}
 catch(e){console.error(e.message);process.exitCode=e instanceof GithubReadError?3:2;}
}
