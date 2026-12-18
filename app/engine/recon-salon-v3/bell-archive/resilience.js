import {range,unique,check,replay,bit,partition} from './field.js'
import {roots} from './archive.js'

// A corrupted root may change any of its admitted readings. A disagreement with a
// prediction costs one fault on that root however often the root is sampled.
// The two possible worlds may assign the faults to different sets of roots.
export function resilience(q,history=[],faults=1,target=null,sourceText={}) {
  check(Number.isInteger(faults)&&faults>=0&&faults<=3&&q.ops.length<=9&&q.prior.length<=16,'Use 0–3 faulty roots and a casebook survey')
  check(target===null||Number.isInteger(target)&&target>=0&&target<q.axes.length,'Unknown coordinate')
  const tx=q.ops.map(o=>sourceText[o.key]??(q.kind==='echo'&&o.key.startsWith('slip')?o.note:''))
  const labels=roots(tx).labels
  const root=o=>labels[q.ops.indexOf(o)]
  const state=replay(q,history)
  const trusted=q.ops.filter(o=>o.authority==='fiction'&&!o.suspect)
  const coord=i=>target===null?i:bit(i,target)
  function advance(candidates,o,v) {
    const next=[]
    for(const c of candidates) {
      if(o.values[c.i]===v||c.bad.includes(root(o)))next.push(c)
      else if(c.bad.length<faults)next.push({i:c.i,bad:[...c.bad,root(o)].sort()})
    }
    return next
  }
  let initial=range(q.prior.length).map(i=>({i,bad:[]}))
  for(const e of history){
    const o=trusted.find(o=>o.key===e.key)
    if(o)initial=advance(initial,o,e.value)
  }
  const available=trusted.filter(o=>!state.used.includes(o.key))
  // An all-channel collision defeats every adaptive order. The converse can
  // require paying for the whole table, including prerequisite observations.
  let obstruction=null,distance=null
  for(const a of initial)for(const b of initial)if(a.i<b.i&&coord(a.i)!==coord(b.i)){
    const differences=available.filter(o=>o.values[a.i]!==o.values[b.i])
    const fresh=unique(differences.map(root)).filter(k=>!a.bad.includes(k)&&!b.bad.includes(k))
    const slack=fresh.length-(2*faults-a.bad.length-b.bad.length)
    if(distance!==null&&distance<=slack)continue
    distance=slack
    if(slack<=0){
      const A=[...a.bad,...fresh.slice(0,faults-a.bad.length)]
      const B=[...b.bad,...fresh.slice(faults-a.bad.length)]
      const common=available.map(o=>({key:o.key,value:o.values[A.includes(root(o))?b.i:a.i]}))
      obstruction={pair:[a.i,b.i],bad:[A,B],common}
    }
  }
  const memo=new Map()
  function solve(candidates,left,ops){
    const k=JSON.stringify([candidates,left,ops.map(o=>o.key)])
    if(memo.has(k))return memo.get(k)
    const size=unique(candidates.map(c=>coord(c.i))).length
    let best={worst:size,cost:0,key:null}
    if(size>1&&left>0)for(const o of ops){
      if(o.cost>left||o.after&&ops.some(v=>v.key===o.after))continue
      const branches=[]
      // Include a valid output even when no currently viable world predicts it.
      for(const [v] of partition(range(o.values.length),i=>o.values[i])){
        const issued=advance(candidates,o,v)
        if(!issued.length)continue
        const sub=solve(issued,left-o.cost,ops.filter(x=>x!==o))
        branches.push({value:v,count:issued.length,next:sub.key,worst:sub.worst,cost:sub.cost})
      }
      const worst=Math.max(...branches.map(b=>b.worst)),cost=o.cost+Math.max(...branches.map(b=>b.cost))
      if(worst<best.worst||worst===best.worst&&cost<best.cost)best={key:o.key,worst,cost,branches}
    }
    memo.set(k,best)
    return best
  }
  const plan=solve(initial,state.budget,available)
  return {roots:labels,candidates:initial,margin:distance,obstruction,plan,nodes:memo.size}
}
