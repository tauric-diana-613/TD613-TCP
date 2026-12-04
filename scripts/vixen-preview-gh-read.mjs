import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);
export class GithubReadError extends Error {}
export function transientReadFailure(s) {
 return /\bHTTP (?:408|429|500|502|503|504)\b|rate limit exceeded|secondary rate limit|ETIMEDOUT|ECONNRESET|EAI_AGAIN|connection reset|connection refused|context deadline exceeded|TLS handshake timeout|i\/o timeout|unexpected EOF|temporary failure|network is unreachable/i.test(s);
}
// Only GET reads. Never repeat dispatch, deployment or alias writes.
export function readGithub(path,{invoke=()=>spawnSync('gh',['api','--method','GET',path],{encoding:'utf8',timeout:20000,maxBuffer:16*1024*1024}),pause=sleep,attempts=6,log=console.error}={}) {
 for(let i=0;i<attempts;i++){
  const r=invoke();
  if(r.status===0){
   try{return JSON.parse(r.stdout);}catch{throw new GithubReadError('Invalid JSON from GitHub GET: '+path);}
  }
  const detail=String(r.stderr||'')+' '+String(r.error?.code||'');
  if(!transientReadFailure(detail)||i===attempts-1)throw new GithubReadError('GitHub GET failed: '+path+' (attempt '+(i+1)+'): '+detail.trim());
  const ms=Math.min(16000,1000*2**i);
  log('Transient GitHub GET failure; retry '+(i+2)+'/'+attempts+' in '+ms+'ms: '+path);
  pause(ms);
 }
 throw new GithubReadError('GitHub GET retry budget exhausted: '+path);
}
export function waitForQualification({repository,id,sha,branch,read=readGithub,pause=sleep,now=Date.now,budgetMs=100*60*1000}){
 if(!/^\d+$/.test(String(id))||! /^[a-f0-9]{40}$/.test(sha))throw Error('Invalid qualification identity');
 const deadline=now()+budgetMs;
 while(now()<deadline){
  let run;
  try{run=read('repos/'+repository+'/actions/runs/'+id);}catch(e){
   if(!(e instanceof GithubReadError)||!transientReadFailure(e.message))throw e;
   pause(Math.min(30000,Math.max(0,deadline-now())));continue;
  }
  if(String(run.id)!==String(id)||run.head_sha!==sha||run.head_branch!==branch||run.repository?.full_name!==repository||run.path!=='.github/workflows/td613-ci.yml'||run.event!=='workflow_dispatch')throw Error('Qualification run identity mismatch');
  if(run.status==='completed')return run; // Trusted named-witness verifier decides eligibility.
  pause(Math.min(30000,Math.max(0,deadline-now())));
 }
 throw Error('Qualification monitoring deadline exceeded; release HELD');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [mode,...args]=process.argv.slice(2);
  if(mode==='read'&&args.length===1)process.stdout.write(JSON.stringify(readGithub(args[0]))+'\n');
  else if(mode==='wait'&&args.length===4)process.stdout.write(JSON.stringify(waitForQualification({repository:args[0],id:args[1],sha:args[2],branch:args[3]}))+'\n');
  else throw Error('Invalid read-only GitHub operation');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
