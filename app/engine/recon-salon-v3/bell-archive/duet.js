import {survey,replay,bit,unique,check} from './field.js'
import {sha256Hex,generateCommitmentSaltHex} from '../../reconstruction-lab/types-and-custody.js'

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
  const context={kind,variant,events}
  const opening={world,salt:generateCommitmentSaltHex()}
  return {publication:{...context,commitment:await sha256Hex({context,opening})},opening}
}
export function support(publication,secretOnly=false) {
  const {kind,variant,events,commitment}=publication
  const q=survey(kind,variant)
  check(!secretOnly||kind==='veil','Expected a veil')
  check(Object.keys(publication).length===4&&/^[a-f0-9]{64}$/.test(commitment)&&Array.isArray(events)&&events.length>0&&events.every(e=>Object.keys(e).length===2&&q.ops.some(o=>o.key===e.key&&!o.suspect)),'Invalid public case')
  const {ids}=replay(q,events)
  check(ids.length,'Impossible publication')
  return secretOnly?unique(ids.map(i=>bit(i,0))).sort():ids
}
export async function verifyDeal(publication,opening){
  const {kind,variant,events,commitment}=publication
  check(support(publication).includes(opening.world)&&await sha256Hex({context:{kind,variant,events},opening})===commitment,'Opening conflicts with case')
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
