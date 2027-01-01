import { createHash } from 'node:crypto';
// Data-only local proposals. A returned artifact may be eligible for comparison without accession or approval.
const str=v=>typeof v==='string'&&v.trim().length>0;
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const array=v=>Array.isArray(v)&&v.every(str)&&new Set(v).size===v.length;
const sha=v=>createHash('sha256').update(v).digest('hex');
const content=v=>str(v)||object(v)&&Object.keys(v).length>0||Array.isArray(v)&&v.length>0;
const allowed=['id','purpose','acceptance','procedure','accessible_fallback','falsifier','relationship','sources','components','predecessors','inheritance','action','comparison','translation','target','rollback','replacement_content'];
const canonical=v=>JSON.stringify(v);
// Closed authority envelope; artistic content itself is deliberately opaque.
const priorKeys=['id','schema','kind','content','content_sha256','provenance','eligibility','human_review','empirical_credit'];
const exactKeys=(v,keys)=>object(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
function validPriorShape(record){
  if(!object(record))return false;
  const keys=record.kind==='rollback_snapshot'?[...priorKeys,'target']:priorKeys;
  return exactKeys(record,keys)&&exactKeys(record.provenance,['origin','procedure'])&&
    (record.kind!=='rollback_snapshot'||str(record.target));
}
export function planDescendant(declaration, predecessors = []) {
  const d=declaration??{},errors=[];
  if(!object(d)||Object.keys(d).some(k=>!allowed.includes(k)))errors.push('unknown declaration field');
  if(!['originate','compose','replace'].includes(d.action))errors.push('action');
  for(const key of ['id','purpose','acceptance','procedure','accessible_fallback','falsifier','relationship'])if(!str(d[key]))errors.push(key);
  if(!array(d.sources)||!d.sources.length)errors.push('sources');
  if(!array(d.components))errors.push('components');
  if(!array(d.predecessors))errors.push('predecessors');
  if(!['executed','translated','refused','none'].includes(d.inheritance))errors.push('inheritance');
  if(d.inheritance==='refused'&&(!object(d.comparison)||!str(d.comparison.blind_spot)||!content(d.comparison.baseline)||!content(d.comparison.intervention)||canonical(d.comparison.baseline)===canonical(d.comparison.intervention)))errors.push('refusal comparison requires non-null distinguishable samples');
  if(d.inheritance==='translated'&&!str(d.translation))errors.push('translation');
  if(d.inheritance!=='translated'&&d.translation!==undefined)errors.push('translation conflicts with inheritance');
  if(d.action!=='replace'&&['target','rollback','replacement_content'].some(k=>d[k]!==undefined))errors.push('replacement fields conflict with action');
  if(!Array.isArray(predecessors))errors.push('invalid prior records');
  const refs=new Map();
  for(const p of Array.isArray(predecessors)?predecessors:[]){
    try{
      if(!str(p.id)||refs.has(p.id)||!(p.bytes instanceof Uint8Array))throw Error();
      const actual=sha(p.bytes), record=JSON.parse(new TextDecoder().decode(p.bytes));
      if(!validPriorShape(record)||actual!==p.sha256||record.id!==p.id||record.schema!=='tsft.aix.prior-artifact/v1'||
        !['work','rollback_snapshot'].includes(record.kind)||record.eligibility!=='RETURNED_LOCAL'||record.human_review!=='RESERVED'||record.empirical_credit!==0||
        !object(record.provenance)||!str(record.provenance.origin)||!str(record.provenance.procedure)||!content(record.content)||
        record.content_sha256!==sha(canonical(record.content)))throw Error();
      refs.set(p.id,{id:p.id,sha256:actual,kind:record.kind,content:record.content,content_sha256:record.content_sha256,provenance:record.provenance,target:record.target});
    }catch{errors.push('unverified or ineligible prior artifact');}
  }
  const work=id=>refs.get(id)?.kind==='work';
  if(array(d.predecessors)&&d.predecessors.some(id=>!work(id)))errors.push('missing eligible predecessor');
  let rollbackProof=null;
  if(d.action==='originate'&&(d.predecessors?.length!==0||d.components?.length!==0||refs.size))errors.push('origination requires no predecessors or components');
  if(d.action==='compose'&&(!array(d.components)||d.components.length<2||d.components.some(id=>!work(id))||!array(d.predecessors)||d.predecessors.length!==d.components.length||d.components.some(id=>!d.predecessors.includes(id))))errors.push('composition requires distinct eligible components as predecessors');
  if(d.action==='replace'){
    const target=refs.get(d.target),backup=refs.get(d.rollback);
    if(!work(d.target)||backup?.kind!=='rollback_snapshot'||backup.target!==d.target||backup.content_sha256!==target?.content_sha256||
      canonical(backup?.content)!==canonical(target?.content)||d.components?.length!==0||d.predecessors?.length!==1||d.predecessors[0]!==d.target||!content(d.replacement_content)||canonical(d.replacement_content)===canonical(target?.content))errors.push('replacement requires eligible target, distinct replacement and target-bound rollback');
    else {
      const disposable={content:structuredClone(target.content)};
      disposable.content=structuredClone(d.replacement_content);
      const changed=sha(canonical(disposable.content));
      disposable.content=structuredClone(backup.content);
      rollbackProof={target:d.target,rollback:d.rollback,before:target.content_sha256,replacement:changed,restored:sha(canonical(disposable.content)),scope:'DISPOSABLE_DATA_ONLY'};
      if(rollbackProof.before!==rollbackProof.restored)errors.push('rollback failed');
    }
  }
  if(refs.has(d.id))errors.push('id already present');
  const included=[...new Set([...(array(d.predecessors)?d.predecessors:[]),...(array(d.components)?d.components:[]),...(d.action==='replace'?[d.rollback]:[])])];
  if([...refs.keys()].some(id=>!included.includes(id)))errors.push('unrelated prior artifact');
  return {schema:'tsft.aix.descendant-plan/v2',status:errors.length?'HELD':'PROPOSAL',errors,declaration:d,
    predecessors:[...refs.values()].map(({content,...record})=>record),rollbackProof:errors.length?null:rollbackProof,registration:'NONE',human_review:'RESERVED',empirical_credit:0};
}
