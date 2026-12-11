import { createHash } from 'node:crypto';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const hex = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const required = (ok, message) => { if (!ok) throw new TypeError(message); };
export function canonical(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') { required(Number.isFinite(value), 'nonfinite scalar must be typed'); return JSON.stringify(value); }
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  required(value && Object.getPrototypeOf(value) === Object.prototype, 'plain JSON required; encode exact scalars explicitly');
  const keys = Object.keys(value).sort();
  required(keys.every(k => !['__proto__','constructor','prototype'].includes(k)), 'unsafe key');
  return '{' + keys.map(k => JSON.stringify(k)+':'+canonical(value[k])).join(',') + '}';
}
export const identity = value => sha(canonical(value));
export function instrumentRegistry(entries) {
  const by = new Map();
  for (const e of entries) {
    required(typeof e.id === 'string' && typeof e.edition === 'string' && hex(e.artifactSha256), 'invalid instrument identity');
    required(Array.isArray(e.capabilities) && e.capabilities.length && Array.isArray(e.dependencies) && typeof e.scope === 'string', 'incomplete contract');
    const key = e.id+'@'+e.edition; required(!by.has(key), 'duplicate edition');
    by.set(key, JSON.parse(canonical(e)));
  }
  return Object.freeze({ discover(terms = '') { const q = String(terms).toLowerCase().split(/\s+/).filter(Boolean); return [...by.values()].filter(e => q.every(t=>canonical(e).toLowerCase().includes(t))).map(e=>structuredClone(e)); }, get(key) { return by.has(key)?structuredClone(by.get(key)):null; } });
}
// Host callbacks are trusted local integration inputs; retrieved material and caller JSON are not authority.
export async function callInstrument({registry,key,capability,input,artifactBytes,host}) {
  const e=registry.get(key); if(!e) return {status:'HELD',reason:'UNKNOWN_EDITION'};
  if (!e.capabilities.includes(capability)) return {status:'HELD',reason:'UNKNOWN_CAPABILITY'};
  if (!(artifactBytes instanceof Uint8Array) || sha(artifactBytes)!==e.artifactSha256) return {status:'HELD',reason:'ARTIFACT_MISMATCH'};
  const safeInput=JSON.parse(canonical(input)); const safeBytes=Uint8Array.from(artifactBytes);
  const request=Object.freeze({key,capability,artifactSha256:e.artifactSha256,inputSha256:identity(safeInput)});
  if(typeof host?.authorize!=='function'||await host.authorize(request)!==true) return {status:'HELD',reason:'NO_HOST_AUTHORIZATION'};
  if(typeof host?.dependenciesReady!=='function'||await host.dependenciesReady(e.dependencies)!==true) return {status:'HELD',reason:'MISSING_DEPENDENCY'};
  if(typeof host?.invokeVerified!=='function') return {status:'HELD',reason:'NO_VERIFIED_LOADER'};
  const output=await host.invokeVerified(request,safeInput,safeBytes);
  return {status:'CALLED',request,output,outputSha256:identity(output),qualification:'NOT_INFERRED'};
}
export function composeContracts(from,to,bridge=null) {
  const fields=['type','units','coordinates','domain','precision','invariants'];
  required(fields.every(k=>Object.hasOwn(from,k)&&Object.hasOwn(to,k)), 'incomplete semantic contract');
  const differences=fields.filter(k=>canonical(from[k])!==canonical(to[k]));
  if(!differences.length) return {status:'COMPATIBLE_DECLARED',differences,losses:[]};
  if(!bridge||!hex(bridge.evidenceSha256)||!Array.isArray(bridge.losses)||!bridge.losses.length||!Array.isArray(bridge.covers)||!differences.every(k=>bridge.covers.includes(k))) return {status:'REFUSED',differences};
  return {status:'BRIDGE_CANDIDATE',differences,losses:structuredClone(bridge.losses),evidenceSha256:bridge.evidenceSha256};
}
export function realizationSnapshot({instrument,specification,realization,history,presentation,artisticEdition}) {
  required(instrument && specification && realization && Array.isArray(history) && presentation && artisticEdition, 'all six realization coordinates required');
  const body=JSON.parse(canonical({instrument,specification,realization,history,presentation,artisticEdition}));
  return {schema:'td613.wild-field.realization/v1',body,digest:identity(body)};
}
export async function reopenRealization(snapshot,recompute) {
  const stable=structuredClone(snapshot);
  required(stable?.schema==='td613.wild-field.realization/v1'&&identity(stable.body)===stable.digest,'snapshot integrity');
  if(typeof recompute!=='function') return {status:'HELD',reason:'RECOMPUTE_REQUIRED'};
  const actual=await recompute(structuredClone(stable.body.specification),structuredClone(stable.body.instrument));
  if(identity(actual)!==identity(stable.body.realization)) return {status:'HELD',reason:'REALIZATION_MISMATCH'};
  return {status:'RECOMPUTED',snapshot:stable};
}
const kinds=new Set(['ARTISTIC_WORK','CONFIGURATION','OPERATOR_COMPOSITION','REPRESENTATIONAL_BRIDGE','MATHEMATICAL_EXTENSION','NEW_OPERATOR','REUSABLE_INSTRUMENT','UNREALIZED_CAPABILITY']);
export function proposeInstrument({kind,author,predecessors=[],evidence=[],description}) {
  required(kinds.has(kind)&&typeof author==='string'&&author.trim()&&typeof description==='string'&&description.trim(),'candidate classification');
  required(evidence.every(hex)&&predecessors.every(hex),'source digests required');
  const body={kind,author,predecessors,evidence,description};
  return {schema:'td613.wild-field.instrument-proposal/v1',id:identity(body),body,status:'PROPOSED',accessionAuthority:false};
}
export function encounterEvent({phase,action,subject,evidenceSha256,choiceOpen}) {
  required(['EARLY','DURING','LATE'].includes(phase)&&['AVAILABLE','CONSULTED','CALLED','REFUSED','PROPOSED'].includes(action)&&typeof subject==='string','event contract');
  required(typeof choiceOpen==='boolean','choice status required');
  if(!['AVAILABLE','REFUSED'].includes(action)) required(hex(evidenceSha256),'observed event evidence required');
  return {phase,action,subject,evidenceSha256:evidenceSha256??null,choiceOpen,consequentialEffect:'NOT_INFERRED'};
}
export function buildAixManifest(entries) {
  const paths=new Set(); const files=[];
  for(const {path,bytes} of entries){
    required(typeof path==='string'&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(path)&&!path.split('/').some(p=>p==='.'||p==='..'||p.endsWith('.')||/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(p))&&!/\.zip$/i.test(path)&&path.toLowerCase()!=='aix_manifest.json','unsafe or recursive path');
    required(!paths.has(path.toLowerCase())&&bytes instanceof Uint8Array,'duplicate path or invalid bytes'); paths.add(path.toLowerCase()); files.push({path,bytes:bytes.length,sha256:sha(bytes)});
  }
  required([...paths].every(p=>!p.split('/').slice(0,-1).some((_,i)=>paths.has(p.split('/').slice(0,i+1).join('/')))),'file/directory collision');
  files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  return {schema:'td613.wild-field.aix-manifest/v1',files,digest:identity(files),permission:'NOT_INFERRED'};
}
