import {sha256Hex,canonicalizeLabJson} from '../../reconstruction-lab/types-and-custody.js'
import {check} from './field.js'
import {bind,hex,token,exact,same} from './contract.js'
import {authentic} from './exchange.js'
import {blind,reveal,score,law} from './foundry.js'
import {voyage} from './voyage.js'
export const forms=['Cooperative fusion','Reciprocal challenges','Counterfeit','Rival accounts','Instrument trial','Sword & Shield','Custody rehearsal']
const suite={name:'ECDSA',namedCurve:'P-256'}
const hash=b=>sha256Hex({domain:'salon.table/2',body:b})
const other=s=>s==='A'?'B':'A'
export const fingerprint=k=>sha256Hex({crv:k.crv,x:k.x,y:k.y})
export async function identity(){
  const k=await crypto.subtle.generateKey(suite,false,['sign','verify'])
  return {secret:k.privateKey,pub:await crypto.subtle.exportKey('jwk',k.publicKey)}
}
async function sign(k,body){
  const data=new TextEncoder().encode(canonicalizeLabJson(body))
  const signature=[...new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k.secret,data))]
  return {body,pub:k.pub,signature}
}
function validOffer(mode,seat,o){
  const need=mode===1||seat==='A'&&mode!==0
  if(!need){check(o===null,'Only the designated author can offer this case');return}
  const s=blind(o),f=s.frames
  check(f.length,'Release evidence before inviting')
  if(mode===2)check(f.some(e=>e.quality==='suspect')&&f.some(e=>e.quality==='original'),'Release a suspect and a reference')
  if(mode===4)check(f.some(e=>e.tool==='Observer'),'An observer trial needs calibration evidence')
  if(mode===5)check(f.some(e=>e.tool==='Shield')&&o.case.axes[0]==='Mark','Use a ribbon release')
}
export async function offer(k,seat,mode,deadline,book=null,first=null){
  const pub=book?.public??null
  if(pub)await reveal(pub,book.opening)
  validOffer(mode,seat,pub)
  const body={phase:'offer',version:2,law,seat,mode,deadline,nonce:token(),reply:first?await hash(first.body):null,pub}
  const packet=await sign(k,body)
  await examine(packet,seat,await fingerprint(k.pub),first)
  return packet
}
export async function examine(packet,seat,pin,first=null,opts={live:true}){
  check(hex(pin)&&pin===await fingerprint(packet.pub),'Independently compare the full public fingerprint')
  const b=await authentic(packet,packet.pub)
  const live=opts?.live!==false
  check(exact(b,'phase version law seat mode deadline nonce reply pub')&&b.phase==='offer'&&b.version===2&&b.law===law&&b.seat===seat&&['A','B'].includes(seat)&&hex(b.nonce)&&Number.isInteger(b.mode)&&forms[b.mode]&&Number.isSafeInteger(b.deadline)&&(!live||b.deadline>Date.now()),'Invalid or expired offer')
  check(seat==='A'?b.reply===null:first&&b.mode===first.body.mode&&b.deadline===first.body.deadline&&b.reply===await hash(first.body)&&pin!==await fingerprint(first.pub),'Wrong reply or roster')
  validOffer(b.mode,seat,b.pub)
  return b
}
export async function roster(first,reply,pins,opts={live:true}){
  await examine(first,'A',pins.A,null,opts)
  await examine(reply,'B',pins.B,first,opts)
  const id=await hash({first,reply})
  return {id,offers:{A:first,B:reply},mode:first.body.mode,deadline:first.body.deadline}
}
export function assignment(r,seat){
  if(r.mode===0)return {case:voyage(0),events:[]}
  return r.offers[r.mode===1?other(seat):'A'].body.pub
}
function validAnswer(r,seat,answer){
  check(exact(answer,'report share')&& (r.mode===0?[0,1].includes(answer.share):answer.share===null),'Invalid private share')
  const p=assignment(r,seat)
  if(r.mode===0){
    const i=seat==='A'?0:1
    return score(p.case,[{id:p.case.probes[i].id,value:answer.share}],answer.report)
  }
  return score(p.case,p.events,answer.report)
}
export async function move(r,k,log,phase,data){
  const seat=same(k.pub,r.offers.A.pub)?'A':'B'
  let opening=null,payload=data
  if(phase==='seal'){
    validAnswer(r,seat,data)
    opening={salt:token(),answer:data,seat}
    payload=await bind('table-answer',r.id,opening)
  }
  const body={table:r.id,seat,phase,at:Date.now(),payload,previous:await prefix(r,log,phase)}
  const packet=await sign(k,body)
  await accept(r,log,packet)
  return {packet,opening}
}
const order=['seal','disclose','gold']
async function prefix(r,log,phase){
  if(phase==='invalidate')return hash([r.id,...log])
  const prior=phase==='review'?3:order.indexOf(phase)
  return hash([r.id,...order.slice(0,prior).flatMap(step=>['A','B'].map(s=>log.find(p=>p.body.phase===step&&p.body.seat===s)??null))])
}
export async function accept(r,log,packet,opts={live:true}){
  check(log.length<50&&!log.some(x=>x.body.phase==='invalidate'),'Withdrawn or closed session')
  const seat=packet.body.seat
  const live=opts?.live!==false
  check(['A','B'].includes(seat),'Unknown seat')
  const b=await authentic(packet,r.offers[seat].pub)
  if(r.mode===6&&b.phase!=='invalidate'){
    const stamp=await anchor(r,r.witness?.packet,r.witness?.pin,opts)
    check(stamp.packet.body.at<=b.at,'Witness must precede sealing')
  }
  const {phase,payload}=b
  check(exact(b,'table seat phase at payload previous')&&b.table===r.id&&Number.isSafeInteger(b.at)&&b.at>0&&(!live||b.at<=Date.now()+60000)&&b.previous===await prefix(r,log,phase),'Wrong table or transcript')
  const find=(step,s=seat)=>log.find(x=>x.body.phase===step&&x.body.seat===s)
  const both=step=>find(step,'A')&&find(step,'B')
  if(phase==='invalidate'){
    check(!both('disclose'),'Cannot retroactively invalidate after disclosure; record a signed custody dispute in review')
    check(typeof payload==='string'&&payload.trim()&&payload.length<=1500&&!log.some(x=>same(x.body,b)),'Unbound invalidation or missing reason')
    return [...log,packet]
  }
  if(phase==='review'){
    check(both('gold')&&typeof payload==='string'&&payload.trim()&&payload.length<=1500&&!log.some(x=>same(x.body,b)),'Unbound review or missing reason')
    return [...log,packet]
  }
  check(order.includes(phase)&&!find(phase),'Stale or unknown phase')
  if(phase==='seal')check(hex(payload)&&b.at<=r.deadline&&(!live||Date.now()<=r.deadline),'Invalid seal or deadline passed')
  else{
    const prev=order[order.indexOf(phase)-1]
    check(both(prev)&&find(prev).body.at<=b.at,'Wait for both '+prev+' records')
    if(phase==='disclose'){
      check(exact(payload,'salt answer seat')&&payload.seat===seat&&await bind('table-answer',r.id,payload)===find('seal').body.payload,'Commitment mismatch')
      validAnswer(r,seat,payload.answer)
    }else{
      const pub=r.offers[seat].body.pub
      if(pub)await reveal(pub,payload)
      else check(payload===null,'This seat has no gold')
    }
  }
  return [...log,packet]
}
export function outcome(r,log){
  const get=(seat,phase)=>log.find(p=>p.body.seat===seat&&p.body.phase===phase)?.body.payload
  check(!log.some(p=>p.body.phase==='invalidate')&&['A','B'].every(s=>get(s,'gold')!==undefined),'Incomplete or invalidated')
  const a=get('A','disclose').answer,b=get('B','disclose').answer
  const marks={A:validAnswer(r,'A',a),B:validAnswer(r,'B',b)}
  const fusion=r.mode===0?marks.A.ids.filter(i=>marks.B.ids.includes(i)):null
  const claim=seat=>{
    if(r.mode===0)return null
    const p=assignment(r,seat),origin=r.mode===1?other(seat):'A',world=get(origin,'gold').world
    const report=get(seat,'disclose').answer.report
    const q=score(p.case,p.events,report,world)
    return {covered:q.covered,informationalRole:seat==='A'&&r.mode!==1?'informed author':'investigator',
      firstCoordinate:[...new Set(q.ids.map(i=>p.case.worlds[i].state[0]))]}
  }
  return {marks,fusion,coverage:{A:claim('A'),B:claim('B')},method:[a.report.method,b.report.method],crypto:'two signed seats',scientific:r.mode===0?'Complementary self-declared shares':r.mode===1?'Independent designs possible':r.mode===5?'Compare residual mark support':'Author performance excluded',chronology:'external witness unverified',blindCredit:0}
}
// Signed outside-witness receipt. A third independent public key and matching clock
// declaration are necessary for the rehearsal to reach sealing. Neither proves independence.
export async function witness(k,id){
  return sign(k,{domain:'salon.witness/2',id,at:Date.now()})
}
export async function anchor(r,packet,pin,opts={live:true}){
  const b=await authentic(packet,packet.pub)
  const live=opts?.live!==false
  check(pin===await fingerprint(packet.pub)&&!(await Promise.all(Object.values(r.offers).map(x=>fingerprint(x.pub)))).includes(pin)&&exact(b,'domain id at')&&b.domain==='salon.witness/2'&&b.id===r.id&&Number.isSafeInteger(b.at)&&b.at>0&&(!live||b.at<=Date.now())&&b.at<r.deadline,'Invalid witness')
  return {packet,pin}
}
