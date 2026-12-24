import {createHash} from 'node:crypto';
const sha = x => createHash('sha256').update(x).digest('hex');
const check = (ok,msg)=>{if(!ok)throw new TypeError(msg)};
const hex = x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const tokens = s=>String(s).normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
export function openCommons(catalog) {
  check(catalog?.schema==='td613.wild-field.commons/v1','catalog schema');
  const by=new Map(),occ=new Map(),cols=new Map();
  for(const [entries,map] of [[catalog.sources,by],[catalog.occurrences,occ],[catalog.collections,cols]])for(const e of entries){check(typeof e.id==='string'&&!map.has(e.id),'duplicate identity');map.set(e.id,structuredClone(e));}
  for(const e of occ.values()){check(by.has(e.sourceId),'orphan occurrence');if(e.collection)check(cols.has(e.collection),'orphan collection');}
  return Object.freeze({
    discover(query='',{constellation,limit=20}={}){
      check(Number.isSafeInteger(limit)&&limit>=1&&limit<=100,'bounded limit');const q=tokens(query);
      const found=[];
      for(const source of by.values()){
        const links=[...occ.values()].filter(e=>e.sourceId===source.id&&(constellation==null||e.constellation===constellation));
        if(!links.length)continue;
        const hay=new Set(tokens(JSON.stringify([source.title,source.id,...links.map(({label,topics,crosswalk,kind})=>({label,topics,crosswalk,kind}))])));
        const score=q.filter(t=>hay.has(t)).length;if(q.length&&!score)continue;
        found.push({id:source.id,title:source.title,verification:source.verification,score,occurrenceIds:links.map(x=>x.id)});
      }
      return found.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,limit);
    },
    source(id){return by.has(id)?structuredClone(by.get(id)):null;},
    occurrence(id){return occ.has(id)?structuredClone(occ.get(id)):null;},
    collection(id){return cols.has(id)?structuredClone(cols.get(id)):null;},
    counterpoint(ids){check(new Set(ids).size===ids.length,'duplicate counterpoint');return ids.map(id=>{check(by.has(id),'unknown source');return {source:structuredClone(by.get(id)),stance:'OPEN',synthesis:'NOT_REQUIRED'};});}
  });
}
// Trusted resolver only. Retrieval is a byte-level event, never evidence of comprehension.
export async function hydrateOccurrence(commons,id,{resolve,authorize,maxBytes=128000}={}){
  const o=commons.occurrence(id);if(!o)return {status:'HELD',reason:'UNKNOWN_OCCURRENCE'};
  const s=commons.source(o.sourceId), c=o.collection?commons.collection(o.collection):null;
  if(!c||!c.gitBlob)return {status:'HELD',reason:'NO_LOCAL_BOUND_SOURCE',source:s};
  if(typeof authorize!=='function'||await authorize({sourceId:s.id,occurrenceId:id,collection:c.id,gitBlob:c.gitBlob})!==true)return {status:'HELD',reason:'NO_HOST_AUTHORIZATION'};
  if(typeof resolve!=='function')return {status:'HELD',reason:'NO_RESOLVER'};
  check(Number.isSafeInteger(maxBytes)&&maxBytes>0,'invalid byte budget');
  const b=await resolve(structuredClone(c),maxBytes);
  if(!(b instanceof Uint8Array))return {status:'HELD',reason:'UNAVAILABLE'};
  if(b.length>maxBytes)return {status:'HELD',reason:'BYTE_BUDGET',bytes:b.length};
  const actual=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
  if(actual!==c.gitBlob)return {status:'HELD',reason:'BLOB_MISMATCH'};
  const text=new TextDecoder('utf-8',{fatal:true}).decode(b);let selected=text;
  if(o.selector?.cardId){const cards=JSON.parse(text).cards.filter(x=>x.card_id===o.selector.cardId);if(cards.length!==1)return {status:'HELD',reason:'CARD_MISMATCH'};selected=JSON.stringify(cards[0]);}
  return {status:'RETRIEVED',sourceId:s.id,occurrenceId:id,collectionId:c.id,content:selected,sha256:sha(b),selectionSha256:sha(selected),metrics:{retrievedBytes:b.length,selectedBytes:Buffer.byteLength(selected),operations:1},examined:false,executionAuthority:false};
}
export function recordEncounter({sourceId,phase,action,evidenceSha256,choiceOpen,priorDecisionSha256=null}){
  check(typeof sourceId==='string'&&['EARLY','DURING','LATE'].includes(phase)&&['AVAILABLE','CONSULTED','REFUSED','TRANSFORMED','UNCERTAIN'].includes(action)&&typeof choiceOpen==='boolean','encounter contract');
  if(['CONSULTED','TRANSFORMED'].includes(action))check(hex(evidenceSha256),'observed evidence required');
  return {sourceId,phase,action,evidenceSha256:evidenceSha256??null,choiceOpen,priorDecisionSha256,planningCredit:'NOT_INFERRED',consequentialEffect:'NOT_INFERRED'};
}
const relationships=new Set(['BIBLIOGRAPHIC','CONCEPTUAL_AFFINITY','METHODOLOGICAL_BORROWING','ARTISTIC_TRANSFORMATION','STRUCTURAL_ANALOGY','MATHEMATICAL_CORRESPONDENCE','EQUIVALENCE','COUNTEREXAMPLE','INCOMPATIBILITY','REFUSAL','SUPERSESSION']);
export function proposeCrosswalk({from,to,type,description,evidence=[]}){
  check(typeof from==='string'&&typeof to==='string'&&from!==to&&relationships.has(type)&&typeof description==='string'&&description.trim()&&Array.isArray(evidence)&&evidence.every(hex),'relationship contract');
  return {from,to,type,description,evidence:[...evidence],status:'PROPOSED',proofObligation:['MATHEMATICAL_CORRESPONDENCE','EQUIVALENCE','COUNTEREXAMPLE','INCOMPATIBILITY'].includes(type)?'FORMAL_EXAMINATION_REQUIRED':'CLAIM_RELATIVE',canonicalAuthority:false};
}
export function proposeSource({id,locator,author,description,predecessor=null}){
  check([id,locator,author,description].every(x=>typeof x==='string'&&x.trim()),'source proposal contract');
  return {schema:'td613.wild-field.intellectual-proposal/v1',id,locator,author,description,predecessor,status:'PROPOSED',canonicalAuthority:false};
}
