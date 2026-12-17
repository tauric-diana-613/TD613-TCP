import {exact,hex,bind} from './contract.js'
import {support,verifyDeal} from './duet.js'
import {check} from './field.js'
import {sha256Hex,generateCommitmentSaltHex,canonicalizeLabJson} from '../../reconstruction-lab/types-and-custody.js'

export const modes=['Asymmetric fusion','Host / investigator','Parallel reconstruction','Reciprocal challenge','Sword / Shield']
const encoder=new TextEncoder()
const algorithm={name:'ECDSA',hash:'SHA-256'}
const params={name:'ECDSA',namedCurve:'P-256'}
export async function keyring() {
  const pair=await crypto.subtle.generateKey(params,false,['sign','verify'])
  const pub=await crypto.subtle.exportKey('jwk',pair.publicKey)
  async function sign(body) {
    const bytes=encoder.encode(canonicalizeLabJson(body))
    return {body,pub,signature:[...new Uint8Array(await crypto.subtle.sign(algorithm,pair.privateKey,bytes))]}
  }
  return {pub,sign}
}
export async function authentic(packet,anchor) {
  check(exact(packet,'body signature pub')&&Array.isArray(packet.signature)&&packet.signature.length===64&&packet.signature.every(x=>Number.isInteger(x)&&x>=0&&x<=255)&&anchor&&canonicalizeLabJson(packet.pub)===canonicalizeLabJson(anchor),'Unexpected signing key')
  const key=await crypto.subtle.importKey('jwk',anchor,params,false,['verify'])
  const ok=await crypto.subtle.verify(algorithm,key,new Uint8Array(packet.signature),encoder.encode(canonicalizeLabJson(packet.body)))
  check(ok,'Altered signature')
  return packet.body
}
export async function createSeat(invite=null,mode=modes[0],puzzle='',book=null) {
  const keys=await keyring(),seat=invite?'B':'A',peer=invite?'A':'B'
  const intro=invite?await authentic(invite,invite.pub):{type:'invite',id:generateCommitmentSaltHex(),mode,puzzle,...(book?{publication:book.publication}:{})}
  check(hex(intro.id)&&intro.type==='invite'&&modes.includes(intro.mode)&&typeof intro.puzzle==='string'&&intro.puzzle.length<=6000,'Invalid invitation')
  const typed=!!intro.publication,reciprocal=intro.mode===modes[3]
  if(typed){
    check(intro.mode!==modes[0],'Incompatible game')
    support(intro.publication,intro.mode===modes[4])
    if(!invite||reciprocal)await verifyDeal(book.publication,book.opening)
  }
  const id=await sha256Hex({intro,a:invite?invite.pub:keys.pub})
  let reply=invite&&typed&&reciprocal?book.publication:null
  const welcome=await keys.sign(invite?{type:'accept',id,...(reply?{reply}:{})}:intro)
  let invitation=invite??welcome,acceptance=invite?welcome:null
  let remote=invite?.pub,commit=null,theirs=null,opened=null,other=null,secret,roster=null
  const reviews=[]
  async function pair(packet) {
    check(!roster,'Seats already bound')
    if(seat==='A'){
      const ack=await authentic(packet,packet.pub)
      check(ack.type==='accept'&&ack.id===id,'Different invitation')
      if(typed&&reciprocal){support(ack.reply);reply=ack.reply}
      acceptance=packet
      remote=packet.pub
    }
    roster=await sha256Hex({id,[seat]:keys.pub,[peer]:remote,...(reply?{reply}:{})})
    return roster
  }
  if(invite) await pair()
  function status(){
    return {intro,id,invitation,acceptance,reply,seat,roster,commit,theirs,opened,other,reviews:[...reviews]}
  }
  let busy=false
  async function act(type,data) {
    check(roster&&!busy,'Complete pairing first')
    busy=true
    try {
      const header={roster,seat}
      if(type==='lock'){
        check(!commit&&typeof data.guess==='string'&&data.guess.trim().length&&data.guess.length<=4000&&typeof data.share==='string'&&data.share.length<=4000,'Give one fresh submission')
        if(intro.mode===modes[0])check(/^[01]$/.test(data.share),'Share one observation bit')
        if(typed){
          check(Array.isArray(data.finding)&&data.finding.every(Number.isInteger)&&new Set(data.finding).size===data.finding.length,'Invalid finding')
          data={...data,opening:seat==='A'||reciprocal?book.opening:null}
        }
        secret={...header,answer:structuredClone(data),salt:generateCommitmentSaltHex()}
        commit=await keys.sign({...header,type,digest:await bind('lock',roster,secret)})
        return commit
      }
      if(type==='open'){
        check(commit&&theirs&&!opened,'Both signed locks required before opening')
        opened=await keys.sign({...header,type,secret,locks:{[seat]:commit.body.digest,[peer]:theirs.body.digest}})
        return opened
      }
      if(type==='review'){
        check(opened&&other&&String(data).trim(),'Exchange openings before review')
        const packet=await keys.sign({...header,type,locks:opened.body.locks,review:data})
        reviews.push(packet)
        return packet
      }
      check(type==='receive','Unknown operation')
      const b=await authentic(data,remote)
      check(b.roster===roster&&b.seat===peer,'Different session')
      if(b.type==='lock'){
        check(!theirs&&exact(b,'type roster seat digest')&&hex(b.digest),'Stale lock')
        theirs=data
      } else if(b.type==='open'){
        check(commit&&theirs&&!other&&b.locks[seat]===commit.body.digest&&b.locks[peer]===theirs.body.digest&&exact(b,'type roster seat locks secret')&&exact(b.locks,'A B')&&exact(b.secret,'roster seat answer salt')&&hex(b.secret.salt)&&b.secret.seat===peer&&b.secret.roster===roster&&await bind('lock',roster,b.secret)===theirs.body.digest,'Opening mismatch')
        const a=b.secret.answer
        check(a&&typeof a.guess==='string'&&a.guess.trim()&&a.guess.length<=4000&&typeof a.share==='string'&&a.share.length<=4000&&Object.keys(a).every(k=>['guess','share','finding','participation',...(typed?['opening']:[])].includes(k)),'Invalid answer envelope')
        if(intro.mode===modes[0])check(/^[01]$/.test(b.secret.answer.share),'Invalid share')
        if(typed){
          const answer=b.secret.answer
          check(Array.isArray(answer.finding)&&answer.finding.every(Number.isInteger)&&new Set(answer.finding).size===answer.finding.length,'Invalid peer finding')
          if(peer==='A'||reciprocal)await verifyDeal(peer==='A'?intro.publication:reply,answer.opening)
          else check(answer.opening===null,'Unexpected opening')
        }
        other=data
      } else {
        check(b.type==='review'&&other&&opened&&canonicalizeLabJson(b.locks)===canonicalizeLabJson(opened.body.locks)&&!reviews.some(r=>r.signature.join()===data.signature.join()),'Unbound or repeated review')
        reviews.push(data)
      }
      return b.type
    } finally {busy=false}
  }
  function fusion(){
    check(other&&opened&&intro.mode===modes[0],'Two observations required')
    const bits={[seat]:opened.body.secret.answer.share,[peer]:other.body.secret.answer.share}
    return 2*Number(bits.B)+Number(bits.A)
  }
  return {welcome,pair,act,status,fusion}
}
