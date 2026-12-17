import {survey,replay,bit,unique,check} from './field.js'
import {token,hex,bind,exact} from './contract.js'

// The commitment preimage remains in its author's tab until the opening.
// A public case can be replayed and solved without the preimage.
export async function deal(kind,variant,keys,world) {
  const q=survey(kind,variant)
  check(Number.isInteger(world)&&world>=0&&world<q.prior.length&&keys.length,'Provide a world and at least one acquisition')
  const events=keys.map(key=>{
    const o=q.ops.find(o=>o.key===key)
    check(o&&!o.suspect,'Release only calibrated channels')
    return {key,value:o.values[world]}
  })
  replay(q,events)
  const context={kind,variant,events,session:token()}
  const opening={world,salt:token()}
  return {publication:{...context,commitment:await bind('case',context.session,{...opening,context})},opening}
}
export function support(publication,secretOnly=false) {
  const {kind,variant,events,commitment}=publication
  const q=survey(kind,variant)
  check(!secretOnly||kind==='veil','Expected a veil')
  check(exact(publication,'kind variant events session commitment')&&hex(publication.session)&&hex(commitment)&&Number.isSafeInteger(variant)&&Array.isArray(events)&&events.length>0&&events.every(e=>exact(e,'key value')&&Number.isSafeInteger(e.value)&&q.ops.some(o=>o.key===e.key&&!o.suspect)),'Invalid public case')
  const {ids}=replay(q,events)
  check(ids.length,'Impossible publication')
  return secretOnly?unique(ids.map(i=>bit(i,0))).sort():ids
}
export async function verifyDeal(publication,opening){
  const {kind,variant,events,commitment}=publication
  const {session}=publication
  check(exact(opening,'world salt')&&Number.isSafeInteger(opening.world)&&support(publication).includes(opening.world)&&await bind('case',session,{...opening,context:{kind,variant,events,session}})===commitment,'Opening conflicts with case')
  return true
}
// Grade the entire epistemic claim. Never reward guessing the latent key.
export function grade(expected,answer){
  check(Array.isArray(expected)&&expected.length&&Array.isArray(answer)&&answer.every(Number.isInteger)&&answer.length===unique(answer).length,'Submit distinct integer hypotheses')
  const omitted=expected.filter(i=>!answer.includes(i)),unsupported=answer.filter(i=>!expected.includes(i))
  return {expected,omitted,unsupported,complete:!omitted.length&&!unsupported.length}
}
export function jointCase(id){
  return {kind:'pilot',variant:0,events:[{key:'plate',value:id&1},{key:'bell',value:id>>1}]}
}
