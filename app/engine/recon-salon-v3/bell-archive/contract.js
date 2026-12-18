import {canonicalizeLabJson,generateCommitmentSaltHex,sha256Hex} from '../../reconstruction-lab/types-and-custody.js'
import {check} from './field.js'

export const token=()=>generateCommitmentSaltHex(32)
export const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
export const same=(a,b)=>canonicalizeLabJson(a)===canonicalizeLabJson(b)
export const exact=(v,names)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&same(Object.keys(v).sort(),names.split(' ').sort())
export const bind=(domain,session,value)=> {
  check(hex(session)&&hex(value?.salt),'Invalid session or opening salt')
  return sha256Hex({domain:'recon-salon/2/'+domain,session,value})
}
// Reject ambiguous JSON before signing or displaying it, including escaped duplicate keys.
export function readJSON(raw,limit=512000){
  check(typeof raw==='string'&&raw.length<=limit,'Packet too large')
  const stack=[]
  for(const match of raw.matchAll(/"(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|[{}\[\]]/g)){
    const item=match[0]
    if(item==='{'||item==='['){
      check(stack.length<36,'Excessive nesting')
      stack.push(new Set())
    }else if(item[0]!=='"')stack.pop()
    else if(raw[match.index+item.length]===':'||/^\s+:/.test(raw.slice(match.index+item.length))){
      const key=JSON.parse(item),keys=stack.at(-1)
      check(keys&&!keys.has(key)&&!['__proto__','prototype','constructor'].includes(key),'Ambiguous key')
      keys.add(key)
    }
  }
  return JSON.parse(raw,(k,v)=>{
    check(typeof v!=='number'||Number.isFinite(v)&&!Object.is(v,-0)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER,'Unsafe number')
    return v
  })
}
