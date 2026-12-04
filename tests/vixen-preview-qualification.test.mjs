import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifyQualification,REQUIRED_WITNESSES,PRODUCT_BRANCH} from '../scripts/verify-vixen-preview-qualification.mjs';
const sha='a'.repeat(40),repository='tauric-diana-613/TD613-TCP';
const fixture=()=>({sha,repository,pr:{number:1730,state:'open',merged:false,head:{sha,ref:PRODUCT_BRANCH,repo:{full_name:repository}},base:{ref:'main'}},run:{id:7,head_sha:sha,head_branch:PRODUCT_BRANCH,repository:{full_name:repository},path:'.github/workflows/td613-ci.yml',status:'completed',conclusion:'success',event:'pull_request',pull_requests:[{number:1730,head:{sha,ref:PRODUCT_BRANCH}}]},jobs:[{id:8,run_id:7,name:'Vixen source-bound engineering qualification',status:'completed',conclusion:'success',steps:REQUIRED_WITNESSES.map(name=>({name,status:'completed',conclusion:'success',started_at:'2026-11-21T00:00:00Z',completed_at:'2026-11-21T00:01:00Z'}))}]});
const reject=(name,mutate)=>test(name,()=>{const f=fixture();mutate(f);assert.throws(()=>verifyQualification(f));});
reject('five unrelated successes',f=>f.jobs=Array.from({length:5},()=>({conclusion:'success'})));
reject('five successes without geometry',f=>{f.jobs[0].steps=f.jobs[0].steps.filter(s=>s.name!=='Source-first desktop geometry');});
reject('successful static parent with historical step skipped',f=>f.jobs[0].steps[1].conclusion='skipped');
reject('historical qualifier held',f=>f.jobs[0].steps[1].conclusion='failure');
reject('G8 success with iPhone skipped',f=>f.jobs[0].steps[3].conclusion='skipped');
reject('older exact source run',f=>f.run.head_sha='b'.repeat(40));
reject('different PR',f=>f.run.pull_requests[0].number=1762);
reject('different branch',f=>f.run.head_branch='research/g8');
reject('forged job names without execution',f=>delete f.jobs[0].steps);
reject('cross-run forged job',f=>f.jobs[0].run_id=99);
reject('standard dispatch without equivalent scope',f=>{f.run.event='workflow_dispatch';f.jobs=[];});
test('fully executed fixture accepts engineering scope and preserves human HOLD',()=>{const r=verifyQualification(fixture());assert.equal(r.human_acceptance,'HELD');assert.equal(r.production_authorized,false);});
test('equivalent exact product dispatch requires all executions',()=>{const f=fixture();f.run.event='workflow_dispatch';assert.equal(verifyQualification(f).source_sha,sha);});

const galleryFailure=()=>{const f=fixture();f.run.conclusion='failure';f.jobs[0].conclusion='failure';f.jobs[0].steps.push({name:'Historical before/after manuscript gallery (explicit qualification)',status:'completed',conclusion:'failure',started_at:'2026-11-21T00:02:00Z',completed_at:'2026-11-21T00:03:00Z'});return f;};
test('exact-head engineering passes with only optional historical gallery RED',()=>{const r=verifyQualification(galleryFailure());assert.equal(r.ci_conclusion,'failure');assert.equal(r.optional_gallery_failures.length,1);assert.equal(r.human_acceptance,'HELD');assert.equal(r.production_authorized,false);});
test('gallery exception cannot mask a required engineering failure',()=>{const f=galleryFailure();f.jobs[0].steps[1].conclusion='failure';assert.throws(()=>verifyQualification(f));});
test('gallery exception cannot mask another failed job',()=>{const f=galleryFailure();f.jobs.push({id:9,run_id:7,status:'completed',conclusion:'failure'});assert.throws(()=>verifyQualification(f));});
test('gallery exception cannot mask cancellation',()=>{const f=galleryFailure();f.jobs[0].steps.push({name:'Other step',status:'completed',conclusion:'cancelled'});assert.throws(()=>verifyQualification(f));});

import {readGithub,transientReadFailure,waitForQualification,GithubReadError} from '../scripts/vixen-preview-gh-read.mjs';
import {qualifyLive} from '../scripts/verify-vixen-preview-qualification.mjs';
test('bounded transient GET retries recover 502, 503, timeout, then success',()=>{
 const responses=[{status:1,stderr:'HTTP 502'},{status:1,stderr:'HTTP 503'},{status:null,error:{code:'ETIMEDOUT'}},{status:0,stdout:'{"ok":true}'}];
 const delays=[];assert.deepEqual(readGithub('fixture',{invoke:()=>responses.shift(),pause:x=>delays.push(x),log:()=>{}}),{ok:true});assert.deepEqual(delays,[1000,2000,4000]);
});
test('persistent 504 exhausts budget and permission failure never retries',()=>{
 let calls=0;assert.throws(()=>readGithub('fixture',{invoke:()=>{calls++;return {status:1,stderr:'HTTP 504'}},pause:()=>{},log:()=>{},attempts:3}),GithubReadError);assert.equal(calls,3);
 calls=0;assert.throws(()=>readGithub('fixture',{invoke:()=>{calls++;return {status:1,stderr:'HTTP 403 Forbidden'}},pause:()=>{},log:()=>{}}),GithubReadError);assert.equal(calls,1);assert.equal(transientReadFailure('HTTP 403 Forbidden'),false);
});
test('monitor survives exhausted transient read without querying jobs and rejects wrong SHA',()=>{
 let time=0,calls=0;const f=fixture();f.run.event='workflow_dispatch';
 const opts={repository,id:7,sha,branch:PRODUCT_BRANCH,now:()=>time,pause:ms=>time+=ms,budgetMs:90000,read:path=>{assert.match(path,/actions\/runs\/7$/);if(++calls===1)throw new GithubReadError('HTTP 502');return f.run;}};
 assert.equal(waitForQualification(opts).id,7);assert.equal(calls,2);
 f.run.head_sha='b'.repeat(40);assert.throws(()=>waitForQualification(opts),/identity mismatch/);
});
test('live verifier skips irrelevant jobs and recovers another eligible exact run',()=>{
 const f=fixture();const calls=[];
 const runs=[{...f.run,id:5,status:'in_progress'},{...f.run,id:6},{...f.run}];
 const receipt=qualifyLive(sha,repository,path=>{calls.push(path);if(path.includes('/pulls/'))return f.pr;if(path.includes('/workflows/'))return {workflow_runs:runs};if(path.includes('/runs/6/'))throw new GithubReadError('HTTP 502');if(path.includes('/runs/7/'))return {jobs:f.jobs};throw Error('unexpected read');});
 assert.equal(receipt.run_id,7);assert.ok(!calls.some(p=>p.includes('/runs/5/')));
});

test('completed run with stale pending step metadata is re-read, never promoted',()=>{
 const f=fixture(),pending=structuredClone(f.jobs);pending[0].steps[1].status='pending';pending[0].steps[1].conclusion=null;pending[0].steps[1].completed_at=null;
 let reads=0;const delays=[];
 const read=path=>{if(path.includes('/pulls/'))return f.pr;if(path.includes('/workflows/'))return {workflow_runs:[f.run]};assert.match(path,/per_page=10/);return {jobs:++reads===1?pending:f.jobs};};
 assert.equal(qualifyLive(sha,repository,read,{pause:x=>delays.push(x)}).run_id,7);assert.equal(reads,2);assert.deepEqual(delays,[5000]);
 assert.throws(()=>qualifyLive(sha,repository,path=>path.includes('/pulls/')?f.pr:path.includes('/workflows/')?{workflow_runs:[f.run]}:{jobs:pending},{pause:()=>{},consistencyAttempts:2}),GithubReadError);
});

import {verifyReceipt,qualifyFromReceipt,RECEIPT_SCHEMA,WITNESS_IDS,receiptName} from '../scripts/vixen-preview-witness-receipt.mjs';
const outcomeFixture=()=>{
 const f=fixture();f.run.run_attempt=1;f.run.repository.id=123;f.run.event='workflow_dispatch';
 const artifact={id:77,name:receiptName(sha,f.run),expired:false,size_in_bytes:200,digest:'sha256:'+'a'.repeat(64),workflow_run:{id:7,head_sha:sha,head_branch:PRODUCT_BRANCH,repository_id:123,head_repository_id:123}};
 const receipt={schema:RECEIPT_SCHEMA,repository,source_sha:sha,run_id:'7',run_attempt:'1',job_key:'vixen_qualification',workflow_path:'.github/workflows/td613-ci.yml',outcomes:Object.fromEntries(Object.values(WITNESS_IDS).map(id=>[id,'success']))};
 return {...f,job:f.jobs[0],artifact,receipt,branch:PRODUCT_BRANCH};
};
test('runner receipt establishes named outcomes with stale pending step metadata',()=>{
 const f=outcomeFixture();f.job.steps[1].status='pending';f.job.steps[1].conclusion=null;f.job.steps[1].completed_at=null;
 const r=verifyReceipt(f);assert.equal(r.evidence_mode,'RUNNER_STEP_OUTCOMES_ARTIFACT');assert.equal(r.human_acceptance,'HELD');assert.equal(r.production_authorized,false);
});
for(const [label,mutate] of [
 ['wrong run attempt',f=>f.receipt.run_attempt='2'],['wrong source',f=>f.receipt.source_sha='b'.repeat(40)],['failed outcome',f=>f.receipt.outcomes.desktop_geometry='failure'],['missing outcome',f=>delete f.receipt.outcomes.iphone_first_frame],['conflicting terminal step',f=>f.job.steps[1].conclusion='failure'],['failed job',f=>f.job.conclusion='failure'],['failed run',f=>f.run.conclusion='failure'],['foreign artifact',f=>f.artifact.workflow_run.head_repository_id=456],['expired artifact',f=>f.artifact.expired=true],['wrong job',f=>f.receipt.job_key='static']
])test('runner receipt rejects '+label,()=>{const f=outcomeFixture();mutate(f);assert.throws(()=>verifyReceipt(f));});
test('fresh receipt route needs only narrow named job read',()=>{
 const f=outcomeFixture();f.job.steps=[];const calls=[];
 const r=qualifyFromReceipt({...f,read:path=>{calls.push(path);if(path.includes('/artifacts?'))return {artifacts:[f.artifact]};assert.match(path,/attempts\/1\/jobs\?per_page=1&page=1$/);return {jobs:[f.job]};},readArchive:()=>f.receipt});
 assert.equal(r.run_id,7);assert.equal(calls.length,2);
});
