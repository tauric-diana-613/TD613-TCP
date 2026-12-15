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
  check(packet&&anchor&&canonicalizeLabJson(packet.pub)===canonicalizeLabJson(anchor),'Unexpected signing key')
  const key=await crypto.subtle.importKey('jwk',anchor,params,false,['verify'])
  const ok=await crypto.subtle.verify(algorithm,key,new Uint8Array(packet.signature),encoder.encode(canonicalizeLabJson(packet.body)))
  check(ok,'Altered signature')
  return packet.body
}
export async function createSeat(invite=null,mode=modes[0],puzzle='') {
  const keys=await keyring(),seat=invite?'B':'A',peer=invite?'A':'B'
  const intro=invite?await authentic(invite,invite.pub):{type:'invite',id:generateCommitmentSaltHex(),mode,puzzle}
  check(intro.type==='invite'&&modes.includes(intro.mode)&&typeof intro.puzzle==='string'&&intro.puzzle.length<=6000,'Invalid invitation')
  const id=await sha256Hex({intro,a:invite?invite.pub:keys.pub})
  const welcome=await keys.sign(invite?{type:'accept',id}:intro)
  let remote=invite?.pub,commit=null,theirs=null,opened=null,other=null,secret,roster=null
  const reviews=[]
  async function pair(packet) {
    check(!roster,'Seats already bound')
    if(seat==='A'){
      const ack=await authentic(packet,packet.pub)
      check(ack.type==='accept'&&ack.id===id,'Different invitation')
      remote=packet.pub
    }
    roster=await sha256Hex({id,[seat]:keys.pub,[peer]:remote})
    return roster
  }
  if(invite) await pair()
  function status(){
    return {intro,id,seat,roster,commit,theirs,opened,other,reviews:[...reviews]}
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
        secret={...header,answer:data,salt:generateCommitmentSaltHex()}
        commit=await keys.sign({...header,type,digest:await sha256Hex(secret)})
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
        check(!theirs&&/^[a-f0-9]{64}$/.test(b.digest),'Stale lock')
        theirs=data
      } else if(b.type==='open'){
        check(commit&&theirs&&!other&&b.locks[seat]===commit.body.digest&&b.locks[peer]===theirs.body.digest&&b.secret.seat===peer&&b.secret.roster===roster&&await sha256Hex(b.secret)===theirs.body.digest,'Opening mismatch')
        if(intro.mode===modes[0])check(/^[01]$/.test(b.secret.answer.share),'Invalid share')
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
