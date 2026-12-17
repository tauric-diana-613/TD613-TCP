// A finite, total language. An instrument reads one coordinate, then composes up to
// six bounded integer operations. Memory is explicit in the admitted history.
import {check,range,unique,total,partition,H} from './field.js'
import {hex,token,bind,exact,same} from './contract.js'
export const tools=['Fusion','Observer','Editions','Clocks','Shield']
const text=(s,n=96)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[\u0000-\u001f]/.test(s)
const int=(x,n=255)=>Number.isSafeInteger(x)&&x>=0&&x<=n
const label=k=>typeof k==='string'&&/^[a-z][a-z0-9_-]{0,23}$/.test(k)
const schema='salon.foundry/2'
export const law='support/2 · full compatible set · overreach charged · abstention distinct · truth after lock · zero exterior credit'
const ops=['add','mul','xor','mod','power','lag','edge','flip','fold','past','equal']
function read(w,p,history){
  let x=w.state[p.slot]
  for(const [op,k] of p.steps){
    switch(op){
      case 'add':x+=k;break
      case 'mul':x*=w.state[k];break
      case 'xor':x^=w.state[k];break
      case 'mod':x%=k;break
      case 'power':x=x**k;break
      case 'lag':x+=history.at(-1)?.value??k;break
      case 'edge':x=Number(w.edges.some(([a,b])=>a===x&&b===k));break
      case 'flip':x=Number(x!==k);break
      case 'equal':x=Number(x===k);break
      case 'fold':for(const y of w.path)x=(k*x+y)%256;break
      case 'past':x=w.path[k];break
    }
    check(int(x,65535),'Integer overflow or missing state')
  }
  return x
}
export function validate(c){
  check(exact(c,'schema title brief budget worlds axes probes')&&c.schema===schema&&text(c.title)&&text(c.brief,600)&&int(c.budget,7)&&c.budget,'Case schema or budget (1–7)')
  const {axes,worlds,probes}=c
  check(Array.isArray(axes)&&axes.length&&axes.length<=12&&axes.every(a=>text(a,40))&&unique(axes).length===axes.length,'Provide 1–12 distinct coordinates')
  check(Array.isArray(worlds)&&worlds.length>=2&&worlds.length<=32&&unique(worlds.map(w=>w.name)).length===worlds.length,'Provide 2–32 distinct worlds')
  for(const w of worlds){
    check(exact(w,'name state edges path weight')&&text(w.name)&&int(w.weight,10000)&&w.weight&&Array.isArray(w.state)&&w.state.length===axes.length&&w.state.every(x=>int(x)),'World fields, positive weight and coordinates required')
    check(Array.isArray(w.edges)&&w.edges.length<=16&&w.edges.every(e=>Array.isArray(e)&&e.length===2&&e.every(k=>int(k)))&&Array.isArray(w.path)&&w.path.length<=16&&w.path.every(k=>int(k)),'Invalid edges or causal path')
  }
  check(Array.isArray(probes)&&probes.length&&probes.length<=9,'Provide 1–9 readings')
  const seen=new Set()
  for(const p of probes){
    check(exact(p,'id title tool slot steps cost after quality labels')&&text(p.title)&&label(p.id)&&!seen.has(p.id)&&tools.includes(p.tool)&&int(p.slot,axes.length-1)&&int(p.cost,7)&&p.cost&&(p.after===''||seen.has(p.after))&&['original','copy','suspect','closed'].includes(p.quality),'Check names, dependencies, access and costs')
    seen.add(p.id)
    check(Array.isArray(p.labels)&&p.labels.length<=64&&p.labels.every(v=>text(v,180))&&Array.isArray(p.steps)&&p.steps.length<=6,'Bounded labels and instructions required')
    let upper=Math.max(...worlds.map(w=>w.state[p.slot]))
    for(const a of p.steps){
      check(Array.isArray(a)&&a.length===2&&ops.includes(a[0])&&int(a[1]),'Unsupported instruction')
      const [o,k]=a
      if(['mul','xor'].includes(o))check(k<axes.length,'Unknown coordinate')
      if(o==='mod')check(k>0,'Empty modulus')
      if(o==='power')check([2,3].includes(k),'Use exponent 2 or 3')
      if(o==='past')check(worlds.every(w=>w.path.length>k),'Missing history')
      upper=({add:()=>upper+k,mul:()=>upper*Math.max(...worlds.map(w=>w.state[k])),xor:()=>2**Math.ceil(Math.log2(Math.max(upper,...worlds.map(w=>w.state[k]))+1))-1,mod:()=>k-1,power:()=>upper**k,lag:()=>upper+255,edge:()=>1,equal:()=>1,flip:()=>1,fold:()=>Math.max(upper,255),past:()=>255})[o]()
      check(upper<=65535,'Unbounded operator')
    }
    check(upper<=255,'Reduce output modulo 256 or less')
    if(p.quality==='copy'){
      const parent=probes.find(t=>t.id===p.after)
      check(parent&&parent!==p&&parent.quality==='original'&&p.slot===parent.slot&&same(p.steps,parent.steps)&&!p.steps.some(a=>a[0]==='lag'),'A copy needs an identical static original')
    }
  }
  return c
}
const permitted=(p,events,left)=>p.quality!=='closed'&&left>=p.cost&&!events.some(e=>e.id===p.id)&&(!p.after||events.some(e=>e.id===p.after))
function branches(c,ids,p,events){
  return partition(ids,i=>read(c.worlds[i],p,events))
}
export function inspect(c,events=[],prefix=events.length){
  validate(c)
  check(Array.isArray(events)&&int(prefix,events.length)&&prefix<=c.probes.length,'Invalid observation boundary')
  let ids=range(c.worlds.length),left=c.budget
  const weights=c.worlds.map(w=>w.weight),log=[],trustedLog=[],frames=[]
  for(const e of events.slice(0,prefix)){
    const p=c.probes.find(t=>t.id===e.id)
    check(exact(e,'id value')&&int(e.value)&&p&&permitted(p,log,left),'Stale, restricted or unaffordable observation')
    const before=ids,part=branches(c,ids,p,trustedLog),g=part.find(([x])=>x===e.value)
    check(g,'Contradiction. Quarantine the record')
    if(p.quality!=='suspect'){
      ids=g[1]
      trustedLog.push(e)
    }
    left-=p.cost
    frames.push({...e,time:log.length+1,tool:p.tool,source:p.quality==='copy'?p.after:e.id,quality:p.quality,reading:p.labels[e.value]??String(e.value),before,ids,left,entropy:H(ids,weights),excluded:before.filter(i=>!ids.includes(i))})
    log.push(e)
  }
  const menu=c.probes.filter(p=>permitted(p,log,left)).map(p=>{
    const groups=branches(c,ids,p,trustedLog),gain=p.quality==='suspect'?0:H(ids,weights,i=>read(c.worlds[i],p,trustedLog))
    return {p,groups,gain}
  })
  return {ids,frames,left,log,trustedLog,menu,bits:H(ids,weights),weights}
}
export function sample(c,events,id,world){
  const {menu}=inspect(c,events)
  const match=menu.find(x=>x.p.id===id)?.groups.find(([,g])=>g.includes(world))
  check(match,'Unavailable reading')
  return {id,value:match[0]}
}
// Cache the purchased set, posterior support and immediately preceding trusted value.
// Quarantined suspect readings are excluded from both strategy planning and lag priming.
export function strategy(c,events=[],target=-1){
  const s=inspect(c,events),memo=new Map(),project=i=>target<0?i:c.worlds[i].state[target]
  check(target===-1||int(target,c.axes.length-1),'Unknown target')
  let nodes=0
  function solve(ids,left,log,trusted){
    const key=[ids.join('.'),left,log.map(e=>e.id).sort().join('.'),trusted.at(-1)?.value].join('/')
    if(memo.has(key))return memo.get(key)
    check(++nodes<=20000,'Policy exceeds 20,000 states. Narrow the scope')
    const span=unique(ids.map(project)).length
    let best={worst:span,cost:0,id:null}
    if(span>1&&left)for(const p of c.probes)if(permitted(p,log,left)&&p.quality!=='suspect'){
      const children=branches(c,ids,p,trusted).map(([value,g])=>{
        const ev={id:p.id,value}
        return solve(g,left-p.cost,[...log,ev],[...trusted,ev])
      })
      const worst=Math.max(...children.map(v=>v.worst)),cost=p.cost+Math.max(...children.map(v=>v.cost))
      if(worst<best.worst||worst===best.worst&&cost<best.cost)best={worst,cost,id:p.id}
    }
    memo.set(key,best)
    return best
  }
  return {...solve(s.ids,s.left,s.log,s.trustedLog),nodes}
}
export function twins(c,s,a,b){
  check(a!==b&&[a,b].every(i=>s.ids.includes(i)),'Select two surviving alternatives')
  // Find a cheapest permitted distinguishing word, including zero-gain calibration steps.
  const startTrusted=s.trustedLog??s.log.filter(e=>c.probes.find(t=>t.id===e.id)?.quality!=='suspect')
  const q=[{log:s.log,trusted:startTrusted,left:s.left}],seen=new Set()
  while(q.length){
    q.sort((u,v)=>v.left-u.left)
    const {log,trusted,left,answer}=q.shift()
    if(answer)return {price:s.left-left,path:log.slice(s.log.length).map(e=>e.id),predictions:answer}
    const key=[log.map(e=>e.id).sort().join('.'),trusted.at(-1)?.value].join('/')
    if(seen.has(key))continue
    seen.add(key)
    for(const p of c.probes)if(permitted(p,log,left)&&p.quality!=='suspect'){
      const [x,y]=[a,b].map(i=>read(c.worlds[i],p,trusted))
      const ev={id:p.id,value:x}
      q.push({log:[...log,ev],trusted:[...trusted,ev],left:left-p.cost,answer:x===y?null:[x,y]})
    }
  }
  return null
}
export function score(c,events,answer,truth=null){
  const {ids,weights}=inspect(c,events),n=weights.length
  check(exact(answer,'set method confidence reason')&&text(answer.method,120)&&text(answer.reason,1000)&&int(answer.confidence,100),'Give a method, reasoning and confidence from 0 to 100')
  const a=answer.set
  check(Array.isArray(a)&&a.every(i=>int(i,n-1))&&unique(a).length===a.length,'Supply distinct world indices')
  const omitted=ids.filter(i=>!a.includes(i)),excess=a.filter(i=>!ids.includes(i)),hit=ids.length-omitted.length
  const complete=!excess.length&&!omitted.length
  check(truth===null||ids.includes(truth),'Truth conflicts with observation history')
  return {ids,complete,abstained:!a.length,unsupported:excess,omitted,overreach:a.length===1&&ids.length>1,precision:a.length?hit/a.length:null,recall:hit/ids.length,
    covered:truth===null?null:a.includes(truth),excessBits:Math.log2(1+excess.length/ids.length),brier:(answer.confidence/100-Number(complete))**2,
    posterior:weights.map((x,i)=>ids.includes(i)?x/total(ids.map(j=>weights[j])):0),blindCredit:0}
}
export async function publish(c,events,world){
  const session=token(),opening={world,salt:token()}
  check(events.every((e,i)=>same(sample(c,events.slice(0,i),e.id,world),e))&&inspect(c,events).ids.includes(world),'Invalid gold')
  const body={session,law,case:c,events}
  return {public:{...body,digest:await bind('foundry',session,{...opening,body})},opening}
}
export function blind(pub){
  check(exact(pub,'session law case events digest')&&hex(pub.session)&&hex(pub.digest)&&pub.law===law,'Unsupported public contract')
  return inspect(pub.case,pub.events)
}
export async function reveal(pub,opening){
  const {digest,...body}=pub
  check(exact(opening,'world salt')&&blind(pub).ids.includes(opening.world)&&await bind('foundry',pub.session,{...opening,body})===digest,'Invalid opening')
  check(pub.events.every((e,i)=>same(sample(pub.case,pub.events.slice(0,i),e.id,opening.world),e)),'Inconsistent release')
  return true
}

// Dataset-relative oscillation of the *next* reading on every current fiber.
// max-min is for ordered numeric observations only. A categorical split uses
// cardinality and pair counts regardless of the arbitrary code assignment.
export function closure(c,events=[]){
  const {menu,ids,log}=inspect(c,events)
  return menu.filter(({p})=>p.quality==='original').map(({p,groups})=>{
    let separated=0
    for(const [,g] of groups)separated+=g.length*(ids.length-g.length)
    const outcomes=groups.map(([v])=>v)
    const lo=Math.min(...outcomes),hi=Math.max(...outcomes)
    const pair=[lo,hi].map(x=>groups.find(([v])=>v===x)[1][0])
    const values=ids.map(i=>read(c.worlds[i],p,log))
    return {id:p.id,closed:groups.length===1,diameter:hi-lo,separatedPairs:separated/2,
      witness:lo===hi?null:pair,firstPairOnly:Math.abs(values[0]-values[1]||0)}
  })
}

// Compare protection for the named coordinate, including *every* possible
// follow-up release. Return concrete retained channels, ambiguity and cost.
export function exposures(c,events=[],target=0){
  const {ids,weights,menu}=inspect(c,events),coord=i=>c.worlds[i].state[target]
  const prior=H(ids,weights,coord)
  return menu.filter(x=>x.p.quality==='original').map(({p,groups})=>{
    const denom=total(ids.map(i=>weights[i]))
    const joint=groups.map(([value,g])=>{
      const support=unique(g.map(coord))
      return {value,support,probability:total(g.map(i=>weights[i]))/denom,bits:H(g,weights,coord)}
    })
    return {id:p.id,prior,increment:prior-total(joint.map(x=>x.probability*x.bits)),
      minimum:Math.min(...joint.map(x=>x.support.length)),joint}
  })
}
