// A local finite factor model. The solver has no latent draw or adjudication key.
import {check,range,unique,total,entropy,partition} from './field.js'
import {roots} from './archive.js'
const validKey=k=>typeof k==='string'&&/^[a-zA-Z][\w -]{0,48}$/.test(k)&&!(k in Object.prototype)
const vector=(v,n,what)=>check(Array.isArray(v)&&v.length===n&&v.every(x=>Number.isFinite(x)&&x>=0)&&Math.abs(total(v)-1)<1e-9,what)
const normalize=p=>{const s=total(p);return s?p.map(v=>v/s):null}
export function compile(spec) {
  const {variables,channels,prior,budget,target}=spec
  const keys=Object.keys(variables)
  check(keys.length&&keys.every(k=>validKey(k)&&Array.isArray(variables[k])&&variables[k].length>=2&&variables[k].every(l=>typeof l==='string'&&l.length<=80)&&new Set(variables[k]).size===variables[k].length),'Invalid latent coordinates')
  check(keys.reduce((n,k)=>n*variables[k].length,1)<=4096,'Maximum 4096 joint states')
  check((target===null||keys.includes(target))&&Number.isInteger(budget)&&budget>=0&&budget<=50,'Unknown target or budget')
  let worlds=[{}]
  for(const k of keys)worlds=worlds.flatMap(w=>variables[k].map(v=>({...w,[k]:v})))
  const weights=prior??worlds.map(()=>1/worlds.length)
  vector(weights,worlds.length,'Prior mass must sum to 1')
  check(Array.isArray(channels)&&channels.length&&channels.length<=36&&unique(channels.map(c=>c.key)).length===channels.length,'Duplicate or missing channel')
  const compiled=channels.map((c,i)=>{
    check(validKey(c.key)&&Number.isInteger(c.cost)&&c.cost>=1&&['authorized','held'].includes(c.access)&&Array.isArray(c.scope)&&c.scope.every(k=>keys.includes(k))&&unique(c.scope).length===c.scope.length,'Invalid channel or authority')
    check(!c.after||channels.slice(0,i).some(a=>a.key===c.after),'Prerequisite must be earlier')
    check(Array.isArray(c.labels)&&c.labels.length>=1&&c.labels.length<=16&&c.labels.every(x=>typeof x==='string'&&x.length<=80)&&unique(c.labels).length===c.labels.length,'Invalid labels')
    check(c.table.length===c.scope.reduce((n,k)=>n*variables[k].length,1),'Factor size mismatch')
    for(const p of c.table)vector(p,c.labels.length,'Invalid likelihood')
    const rows=worlds.map(w=>c.table[c.scope.reduce((j,k)=>j*variables[k].length+variables[k].indexOf(w[k]),0)])
    return {...c,rows}
  })
  return {worlds,weights,channels:compiled,variables,budget,target}
}
export function marginal(model,p,key=model.target){
  if(!p)return []
  if(key===null)return p
  const out=model.variables[key].map(()=>0)
  model.worlds.forEach((w,i)=>{out[model.variables[key].indexOf(w[key])]+=p[i]})
  return out
}
function update(p,likelihood){
  return normalize(p.map((a,i)=>a*likelihood[i]))
}
// Each validated derivative consumes its acquisition cost, even when it supplies no new likelihood.
// Conflicting candidate copies branch over which witness is retained. Silent independence is disallowed.
export function fuse(m,entries,prefix=entries.length) {
  check(Number.isInteger(prefix)&&prefix>=0&&prefix<=entries.length,'Invalid knowledge time')
  let left=m.budget
  const ids=[],used=[],links=[],evidence=entries.slice(0,prefix)
  const factors=evidence.map((e,k)=>{
    const c=m.channels.find(a=>a.key===e.key)
    check(c&&c.access==='authorized'&&(!c.after||used.includes(c.after))&&left>=c.cost&&!used.includes(e.key),'Channel closed, repeated or unauthorized')
    check(validKey(e.id)&&!ids.includes(e.id)&&e.sequence===k&&typeof e.source==='string'&&e.source.length<=64000&&Array.isArray(e.parents)&&e.parents.every(id=>ids.includes(id)),'Invalid, future or circular provenance')
    check(Object.keys(e).every(key=>['id','key','sequence','source','parents','value','observed','artifact'].includes(key)),'Undeclared data, label or answer field')
    const v=c.labels.indexOf(e.value)
    check(v>=0,'Unregistered observation')
    for(const id of e.parents)links.push([ids.indexOf(id),k])
    ids.push(e.id);used.push(e.key);left-=c.cost
    return c.rows.map(row=>row[v])
  })
  const discovered=roots(evidence.map(e=>e.source))
  // A derivative of two records does not fuse the two independent ancestors into one measurement.
  const originals=range(prefix).filter(i=>!evidence[i].parents.length)
  const originalsOnly=roots(originals.map(i=>evidence[i].source))
  const blocks=partition(range(originals.length),k=>originalsOnly.labels[k]).map(([,arr])=>arr.map(k=>originals[k]))
  const retained=blocks.map(block=>partition(block,i=>JSON.stringify(factors[i])).map(([,g])=>g[0]))
  const size=retained.reduce((a,g)=>a*g.length,1)
  check(size<=256&&size*m.worlds.length<=262144,'Ambiguous roots exceed the enumeration limit. Narrow the record.')
  const branches=retained.reduce((a,g)=>a.flatMap(old=>g.map(i=>[...old,i])),[[]])
  function posterior(indices) {
    const logs=m.weights.map((p,i)=>Math.log(p)+total(indices.map(k=>Math.log(factors[k][i]))))
    const top=Math.max(...logs)
    return Number.isFinite(top)?normalize(logs.map(x=>Math.exp(x-top))):null
  }
  const distributions=branches.map(posterior).filter(Boolean)
  const naive=posterior(range(prefix))
  const mixture=distributions.length?normalize(m.worlds.map((_,i)=>total(distributions.map(p=>p[i])))):null
  const bounds={}
  for(const k of Object.keys(m.variables)){
    const ps=distributions.map(p=>marginal(m,p,k))
    bounds[k]=m.variables[k].map((label,i)=>({label,range:ps.length?[Math.min(...ps.map(p=>p[i])),Math.max(...ps.map(p=>p[i]))]:null}))
  }
  const influence=retained.map((g,j)=>{
    const p=posterior(retained.filter((_,k)=>k!==j).map(b=>b[0]))
    const ref=posterior(retained.map(b=>b[0]))
    return {source:ids[g[0]],shift:p&&ref?total(ref.map((v,i)=>Math.abs(v-p[i])))/2:null}
  })
  const available=m.channels.filter(c=>c.access==='authorized'&&!used.includes(c.key)&&(!c.after||used.includes(c.after))&&c.cost<=left).map(c=>c.key)
  return {left,used,available,distributions,mixture,bounds,influence,roots:blocks.map(b=>b.map(i=>ids[i])),links,association:discovered.edges,
    contradictoryBranches:size-distributions.length,status:!mixture?'inconsistent':size>1?'source ambiguity':'conditional',
    bits:mixture?entropy(marginal(m,mixture)):null,naiveBits:naive?entropy(marginal(m,naive)):null}
}

// Conditional experiment design on noisy factors. Maximizes guaranteed reduction across
// admissible root selections, conditional on the path. Tie break by expected spend.
export function design(m,state,{depth=2,penalty=0,loss='entropy'}={}){
  check([1,2,3].includes(depth)&&Number.isFinite(penalty)&&penalty>=0,'Invalid planning horizon')
  if(!state.mixture||state.contradictoryBranches)return {choice:null,reason:'Resolve conflicting receipts first',visits:0}
  const risk=p=>loss==='decision'?1-Math.max(...marginal(m,p)):entropy(marginal(m,p))
  let visits=0,work=0
  const extend=(ps,left,used,h)=>{
    visits++
    const initial=ps.map(risk)
    const stop={choice:null,risks:initial,costs:ps.map(()=>0),value:0,branches:[]}
    if(!h||!left||initial.every(x=>x<1e-13))return stop
    const options=[]
    for(const c of m.channels){
      if(used.includes(c.key)||c.access!=='authorized'||c.cost>left||(c.after&&!used.includes(c.after)))continue
      work+=m.worlds.length*ps.length*c.labels.length
      check(work<=12000000,'Planning work limit reached. Reduce depth or number of actions.')
      const risks=ps.map(()=>0),costs=ps.map(()=>c.cost),branches=[]
      for(let v=0;v<c.labels.length;v++){
        const likelihood=c.rows.map(row=>row[v])
        const mass=ps.map(p=>total(p.map((x,i)=>x*likelihood[i])))
        const live=range(ps.length).filter(i=>mass[i]>0)
        if(!live.length)continue
        const post=live.map(i=>update(ps[i],likelihood))
        const sub=extend(post,left-c.cost,[...used,c.key],h-1)
        live.forEach((idx,j)=>{risks[idx]+=mass[idx]*sub.risks[j];costs[idx]+=mass[idx]*sub.costs[j]})
        branches.push({label:c.labels[v],probability:[Math.min(...mass),Math.max(...mass)],next:sub.choice,branches:sub.branches})
      }
      const value=Math.min(...risks.map((r,j)=>initial[j]-r-penalty*costs[j]))
      options.push({choice:c.key,risks,costs,value,branches})
    }
    options.sort((a,b)=>Math.abs(a.value-b.value)>1e-12?b.value-a.value:total(a.costs)-total(b.costs))
    const best=options[0]?.value>1e-12?options[0]:stop
    return {...best,options:options.map(({choice,value})=>({choice,value}))}
  }
  return {...extend(state.distributions,state.left,state.used,depth),visits,work}
}

// The channel law is conditional on a specified error rate. An actual receipt is operator-entered.
export function factor(key,scope,shape,truth,accuracy=1,cost=1,after=''){
  const table=[]
  function expand(args){
    if(args.length===shape.length){
      const p=truth(...args)?accuracy:1-accuracy
      table.push([1-p,p]);return
    }
    for(let i=0;i<shape[args.length];i++)expand([...args,i])
  }
  expand([])
  return {key,scope,labels:['0','1'],access:'authorized',cost,after,table}
}
export function tideModel(){
  const variables={berth:['West','East'],clock:['Aligned','Late'],lens:['Direct','Reversed'],entry:['Original','Copied']}
  return {variables,target:'berth',budget:6,channels:[
    factor('plate',['berth','lens'],[2,2],(x,z)=>x^z,.96),
    factor('bell',['berth','clock'],[2,2],(x,y)=>x^y,.91),
    factor('ledger',['berth'],[2],x=>x,.74),
    factor('reprint',['berth'],[2],x=>x,.74),
    factor('clock',['clock'],[2],x=>x,.95),
    factor('seal',['lens','entry'],[2,2],(x,y)=>x^y,.94),
    factor('folio',['entry'],[2],x=>x,.98),
    factor('lens',['lens'],[2],x=>x,.99,2),
    {...factor('unreleased',['berth'],[2],x=>x),access:'held'}
  ]}
}

export function aiintSourceModel(){
  const variables={
    origin:['Internal','External'],
    clock:['Aligned','Skewed'],
    relay:['Direct','Inverted'],
    provenance:['Primary','Derivative'],
  }
  return {variables,target:'origin',budget:6,channels:[
    factor('optical_sensor',['origin','relay'],[2,2],(x,z)=>x^z,.96),
    factor('acoustic_sensor',['origin','clock'],[2,2],(x,y)=>x^y,.91),
    factor('primary_feed',['origin'],[2],x=>x,.74),
    factor('echo_reprint',['origin'],[2],x=>x,.74),
    factor('timing_audit',['clock'],[2],x=>x,.95),
    factor('chain_seal',['relay','provenance'],[2,2],(x,y)=>x^y,.94),
    factor('provenance_log',['provenance'],[2],x=>x,.98),
    factor('relay_audit',['relay'],[2],x=>x,.99,2),
    {...factor('sealed_vault',['origin'],[2],x=>x),access:'held'}
  ]}
}

// The first coordinate of the casebook varies fastest. A prefix carries only paid
// observations, never the opening, the player's finding or a future observation.
export function fromSurvey(q,events,through=events.length,accuracy=1) {
  check(Number.isInteger(through)&&through>=0&&through<=events.length&&accuracy>=0&&accuracy<=1,'Invalid transfer')
  const scope=q.axes.map((a,j)=>'Axis '+(j+1)).reverse()
  const variables=Object.fromEntries(scope.map(k=>[k,['0','1']]))
  const channels=q.ops.map(o=>({
    key:o.key,labels:o.labels,scope,access:'authorized',after:o.after,cost:o.cost,
    table:o.values.map(v=>o.labels.map((_,j)=>o.suspect?1/o.labels.length:o.labels.length===1?1:j===v?accuracy:(1-accuracy)/(o.labels.length-1)))
  }))
  const spec={variables,channels,target:null,prior:q.prior.map(x=>x/total(q.prior)),budget:q.budget,axisNames:q.axes,accuracy}
  const entries=events.slice(0,through).map(({key,value},sequence)=>{
    const o=q.ops.find(o=>o.key===key)
    check(o?.values.includes(value),'Invalid transfer')
    return {key,id:'r'+sequence,sequence,value:o.labels[value],source:key.startsWith('slip')?o.note:'',parents:[]}
  })
  fuse(compile(spec),entries)
  return {spec,entries,name:q.title+' · turn '+through}
}
